-- Elfington separates retail Ticket wallet from throw ammunition without changing wallet balances.
-- Production transition matches canonical UI time. Workshop preview requires a separate operator-only
-- flag enabled on the known isolated Workshop database, never via client input.
begin;
create table if not exists elf_admin_private.elfington_currency_gate (
 singleton boolean primary key default true check(singleton),
 workshop_preview boolean not null default false
);
insert into elf_admin_private.elfington_currency_gate(singleton) values(true) on conflict do nothing;
create table if not exists elf_admin_private.snowball_ammo (
 player_id uuid primary key references public.profiles(id) on delete cascade,
 balance integer not null default 0 check(balance between 0 and 1000000),
 updated_at timestamptz not null default now()
);
create table if not exists elf_admin_private.snowball_ammo_receipts (
 request_id uuid primary key,
 player_id uuid not null references public.profiles(id) on delete cascade,
 quantity integer not null check(quantity between 1 and 1000),
 created_at timestamptz not null default now()
);
alter table elf_admin_private.winter_shots add column if not exists funding text not null default 'wallet' check(funding in ('wallet','ammo'));
alter table elf_admin_private.elfington_currency_gate enable row level security;
alter table elf_admin_private.snowball_ammo enable row level security;
alter table elf_admin_private.snowball_ammo_receipts enable row level security;
revoke all on elf_admin_private.elfington_currency_gate,elf_admin_private.snowball_ammo,elf_admin_private.snowball_ammo_receipts from public,anon,authenticated,service_role;

create or replace function elf_admin_private.elfington_cutover()
returns boolean language sql stable security definer set search_path to '' as $$
 select now() >= '2026-12-25 00:31:46.2+00'::timestamptz
$$;
create or replace function elf_admin_private.elfington_ammo_enabled()
returns boolean language sql stable security definer set search_path to '' as $$
 select elf_admin_private.elfington_cutover() or coalesce((select workshop_preview
 from elf_admin_private.elfington_currency_gate where singleton),false)
$$;
create or replace function elf_admin_private.ammo_balance(a uuid)
returns integer language sql stable security definer set search_path to '' as $$
 select coalesce((select balance from elf_admin_private.snowball_ammo where player_id=a),0)
$$;
create or replace function elf_admin_private.ammo_state(a uuid)
returns jsonb language sql stable security definer set search_path to '' as $$
 select jsonb_build_object('tickets',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),
 'snowballs',case when elf_admin_private.elfington_ammo_enabled() then elf_admin_private.ammo_balance(a)
 else coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0) end,
 'separate',elf_admin_private.elfington_ammo_enabled())
$$;

-- Expired reservations refund to the actual original source even across the boundary.
create or replace function elf_admin_private.winter_refund_expired(a uuid)
returns void language plpgsql security definer set search_path to '' as $$
declare r record; begin
 for r in update elf_admin_private.winter_shots set resolved_at=now()
 where sender=a and resolved_at is null and created_at<now()-interval '2 minutes' returning id,funding loop
  if r.funding='wallet' then
   perform elf_admin_private.winter_credit(a,'refund',r.id::text,1);
  else
   insert into elf_admin_private.snowball_ammo(player_id,balance) values(a,1)
   on conflict(player_id) do update set balance=elf_admin_private.snowball_ammo.balance+1,updated_at=now();
  end if;
 end loop;
end $$;

-- Single guarded, serialized reservation path. No caller can choose wallet funding after cutover.
create or replace function elf_admin_private.winter_reserve_funded(p_id uuid,p_target uuid,p_ammo boolean)
returns integer language plpgsql security definer set search_path to '' as $$
declare a uuid:=elf_admin_private.winter_actor(); r elf_admin_private.winter_shots%rowtype; b integer;
fund text:=case when p_ammo then 'ammo' else 'wallet' end;
begin
 if p_ammo and not elf_admin_private.elfington_ammo_enabled() then raise exception 'Snowball supply is not released' using errcode='42501';end if;
 if not p_ammo and elf_admin_private.elfington_cutover() then raise exception 'Update your app to use snowballs' using errcode='42501';end if;
 if p_id is null or p_target is null or p_target=a or not exists(select 1 from public.profiles where id=p_target)
 or elf_admin_private.moderation_state(p_target)->>'status'<>'active' then raise exception 'Competitor unavailable';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 perform elf_admin_private.winter_refund_expired(a);
 select * into r from elf_admin_private.winter_shots where id=p_id;
 if found then
  if r.sender<>a or r.target<>p_target or r.funding<>fund then raise exception 'Invalid shot';end if;
  return case when p_ammo then elf_admin_private.ammo_balance(a)
    else coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0) end;
 end if;
 if p_ammo then
  update elf_admin_private.snowball_ammo set balance=balance-1,updated_at=now() where player_id=a and balance>0 returning balance into b;
 else
  update elf_admin_private.snowball_wallets set balance=balance-1,updated_at=now() where player_id=a and balance>0 returning balance into b;
 end if;
 if not found then raise exception 'No snowballs left';end if;
 insert into elf_admin_private.winter_shots(id,sender,target,funding) values(p_id,a,p_target,fund);
 return b;
end $$;

create or replace function elf_admin_private.winter_reserve(p_id uuid,p_target uuid)
returns integer language plpgsql security definer set search_path to '' as $$
begin
 return elf_admin_private.winter_reserve_funded(p_id,p_target,elf_admin_private.elfington_cutover());
end $$;

create or replace function public.elf_snowball_supply()
returns jsonb language plpgsql security definer set search_path to '' as $$
declare a uuid:=elf_admin_private.winter_actor();begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 perform elf_admin_private.winter_refund_expired(a);
 return elf_admin_private.ammo_state(a);
end $$;

create or replace function public.elf_snowball_buy(p_quantity integer,p_request uuid)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare a uuid:=elf_admin_private.winter_actor(); old_receipt elf_admin_private.snowball_ammo_receipts%rowtype; pending integer;
begin
 if not elf_admin_private.elfington_ammo_enabled() then raise exception 'Snowball supply is not released' using errcode='42501';end if;
 if p_request is null or p_quantity is null or p_quantity not between 1 and 1000 then raise exception 'Choose 1–1000 snowballs';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 perform elf_admin_private.winter_refund_expired(a);
 select * into old_receipt from elf_admin_private.snowball_ammo_receipts where request_id=p_request;
 if found then
  if old_receipt.player_id<>a or old_receipt.quantity<>p_quantity then raise exception 'Invalid purchase reference';end if;
  return elf_admin_private.ammo_state(a);
 end if;
 select count(*) into pending from elf_admin_private.winter_shots where sender=a and funding='ammo' and resolved_at is null;
 if elf_admin_private.ammo_balance(a)+pending+p_quantity>1000000 then raise exception 'Snowball supply limit reached';end if;
 -- A single transaction debits the unchanged Ticket wallet and credits ammo. The global
 -- request PK also prevents simultaneous duplicate IDs across users; any conflict rolls back.
 update elf_admin_private.snowball_wallets set balance=balance-p_quantity,updated_at=now()
 where player_id=a and balance>=p_quantity;
 if not found then raise exception 'Not enough tickets';end if;
 insert into elf_admin_private.snowball_ammo(player_id,balance) values(a,p_quantity)
 on conflict(player_id) do update set balance=elf_admin_private.snowball_ammo.balance+excluded.balance,updated_at=now();
 insert into elf_admin_private.snowball_ammo_receipts(request_id,player_id,quantity) values(p_request,a,p_quantity);
 return elf_admin_private.ammo_state(a);
end $$;
create or replace function public.elf_snowball_reserve(p_id uuid,p_target uuid)
returns integer language sql security definer set search_path to '' as $$
 select elf_admin_private.winter_reserve_funded(p_id,p_target,true)
$$;

-- Never grant late starter/daily or legacy practice after final transition. Official credits
-- for genuinely completed competition attempts before the existing 00:30 grace are preserved.
CREATE OR REPLACE FUNCTION elf_admin_private.winter_complete_practice(p_id uuid, p_details jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare a uuid:=elf_admin_private.winter_actor(); r record; k text; begin
 if elf_admin_private.elfington_cutover() then return false; end if;
 select p.*,e.game_key into r from elf_admin_private.practice_plays p join public.events e on e.day=p.event_day where p.id=p_id and p.player_id=a for update of p;
 if not found or r.started_at<(select enabled_at from elf_admin_private.winter_gate where singleton) or now()-r.started_at>interval '4 hours' then return false; end if;
 if jsonb_typeof(p_details)<>'object' or octet_length(p_details::text)>4096 then return false; end if;
 k:=r.game_key;
 if k in ('jigsaw','word-salad','ice-links','fourfold','santas-arrow-escape','shift-in-maze') then
  if p_details->>'completed' is distinct from 'true' then return false; end if;
 else
  if now()-r.started_at<interval '10 seconds' or p_details->>'completed' is distinct from 'true' then return false; end if;
 end if;
 insert into elf_admin_private.winter_practices(id,player_id) values(p_id,a) on conflict do nothing;
 perform elf_admin_private.winter_credit(a,'practice',p_id::text,2);
 return true;
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_sync()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare a uuid; d date:=(now() at time zone 'Europe/London')::date; st integer; r record; awards jsonb; begin
 a:=elf_family_private.current_competitor();
 if not elf_admin_private.winter_enabled() then return jsonb_build_object('enabled',false); end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 -- Exactly one starter grant per competitor; no preview or pre-release credit.
 if not elf_admin_private.elfington_cutover() then
 perform elf_admin_private.winter_credit(a,'starter','initial',5);
 end if;
 perform elf_admin_private.winter_refund_expired(a);
 st:=(elf_admin_private.winter_track_visit()->>'streak')::integer;
 if not elf_admin_private.elfington_cutover() and st>0 and d>=(select (enabled_at at time zone 'Europe/London')::date from elf_admin_private.winter_gate where singleton) and d>(select (created_at at time zone 'Europe/London')::date from elf_admin_private.winter_credits where player_id=a and kind='starter' and source='initial') then
 perform elf_admin_private.winter_credit(a,'visit',d::text,least(st,5));
 end if;
 for r in select id from public.race_attempts where player_id=a and status='finished' and result is not null and ended_at >= (select enabled_at from elf_admin_private.winter_gate where singleton) and (not elf_admin_private.elfington_cutover() or ended_at <= '2026-12-25 00:30:00+00'::timestamptz) and not exists(select 1 from elf_admin_private.winter_credits where player_id=a and kind='official' and source=race_attempts.id::text) loop perform elf_admin_private.winter_credit(a,'official',r.id::text,5); end loop;
 awards:=elf_admin_private.winter_awards(a);
 insert into elf_admin_private.winter_collection_reveals(player_id,initial_awards,revealed_at)
 values(a,awards->'earned',case when jsonb_array_length(awards->'earned')=0 then now() else null end)
 on conflict(player_id) do nothing;
 return awards||jsonb_build_object('initial_collection',(select initial_awards from elf_admin_private.winter_collection_reveals where player_id=a and revealed_at is null),'enabled',true,'balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'streak',coalesce(st,0),'server_time',now(),'tickets',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'snowballs',case when elf_admin_private.elfington_cutover() then elf_admin_private.ammo_balance(a) else coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0) end,'separate',elf_admin_private.elfington_cutover(),'daily_gift',(select jsonb_build_object('kind',kind,'source',source,'amount',amount,'streak',coalesce(st,0)) from elf_admin_private.winter_credits where player_id=a and shown_at is null and ((kind='visit' and source=d::text) or (kind='starter' and (created_at at time zone 'Europe/London')::date=d)) order by case when kind='starter' then 0 else 1 end limit 1),
 'event_rewards',coalesce((select jsonb_agg(jsonb_build_object('kind',kind,'source',source,'amount',amount) order by created_at,kind,source) from (select kind,source,amount,created_at from elf_admin_private.winter_credits where player_id=a and kind in ('practice','official') and shown_at is null union all select 'admin'::text,request_id::text,delta,created_at from elf_admin_private.snowball_adjustments where player_id=a and delta>0 and gift_shown_at is null) rewards),'[]'::jsonb),
 'hits',coalesce((select jsonb_object_agg(target,splats) from (select target,jsonb_agg(hit order by created_at) splats from (select target,hit,created_at,row_number() over(partition by target order by created_at desc) n from elf_admin_private.winter_shots where hit is not null and wiped_at is null and hit->>'part' is distinct from 'companion') h where n<=60 group by target) z),'{}'::jsonb),
 'companion_hits',coalesce((select jsonb_object_agg(target,splats) from (select target,jsonb_agg(hit order by created_at) splats from (select s.target,s.hit,s.created_at,row_number() over(partition by s.target order by s.created_at desc) n from elf_admin_private.winter_shots s join elf_village_private.companions c on c.player_id=s.target and s.hit->>'companion_id'=c.resident_id::text where s.hit->>'part'='companion' and s.wiped_at is null) h where n<=60 group by target) z),'{}'::jsonb),
 'incoming',coalesce((select jsonb_agg(jsonb_build_object('id',sender,'name',display_name,'count',n,'key',latest) order by latest desc) from (select s.sender,p.display_name,count(*) n,max(s.resolved_at) latest from elf_admin_private.winter_shots s join public.profiles p on p.id=s.sender where s.target=a and s.hit is not null and s.seen_at is null and s.wiped_at is null group by s.sender,p.display_name) i),'[]'::jsonb),
 'featured_all',coalesce((select jsonb_object_agg(player_id,jsonb_build_object('collection',collection,'milestone',milestone)) from elf_admin_private.winter_featured),'{}'::jsonb));
end $function$
;

revoke all on function elf_admin_private.elfington_cutover(),elf_admin_private.elfington_ammo_enabled(),
 elf_admin_private.ammo_balance(uuid),elf_admin_private.ammo_state(uuid),
 elf_admin_private.winter_reserve_funded(uuid,uuid,boolean)
 from public,anon,authenticated,service_role;
revoke all on function public.elf_snowball_supply(),public.elf_snowball_buy(integer,uuid),
 public.elf_snowball_reserve(uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.elf_snowball_supply(),public.elf_snowball_buy(integer,uuid),public.elf_snowball_reserve(uuid,uuid) to authenticated;
commit;
