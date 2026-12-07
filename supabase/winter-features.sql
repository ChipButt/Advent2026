
-- Winter feature integration: default OFF. Existing score delivery is untouched.
create table if not exists elf_admin_private.winter_gate (singleton boolean primary key default true check(singleton), enabled boolean not null default false, enabled_at timestamptz);
insert into elf_admin_private.winter_gate(singleton) values(true) on conflict do nothing;
create table if not exists elf_admin_private.winter_credits(player_id uuid not null references public.profiles(id) on delete cascade, kind text not null, source text not null, amount integer not null check(amount>0), created_at timestamptz not null default now(), primary key(player_id,kind,source));
create table if not exists elf_admin_private.winter_visits(player_id uuid not null references public.profiles(id) on delete cascade, day date not null, streak integer not null check(streak>0), primary key(player_id,day));
create table if not exists elf_admin_private.winter_practices(id uuid primary key references elf_admin_private.practice_plays(id) on delete cascade, player_id uuid not null references public.profiles(id) on delete cascade, completed_at timestamptz not null default now());
create table if not exists elf_admin_private.winter_outfits(id bigint generated always as identity primary key, player_id uuid not null references public.profiles(id) on delete cascade, created_at timestamptz not null default now());
create table if not exists elf_admin_private.winter_shots(id uuid primary key, sender uuid not null references public.profiles(id) on delete cascade, target uuid not null references public.profiles(id) on delete cascade, created_at timestamptz not null default now(), resolved_at timestamptz, hit jsonb, wiped_at timestamptz, seen_at timestamptz, check(sender<>target));
create index if not exists winter_shots_target on elf_admin_private.winter_shots(target,created_at);
create index if not exists winter_shots_sender on elf_admin_private.winter_shots(sender,created_at);
create table if not exists elf_admin_private.winter_earned(player_id uuid not null references public.profiles(id) on delete cascade, collection text not null, milestone integer not null, earned_at timestamptz not null default now(), primary key(player_id,collection,milestone));
create table if not exists elf_admin_private.winter_featured(player_id uuid primary key references public.profiles(id) on delete cascade, collection text not null, milestone integer not null, foreign key(player_id,collection,milestone) references elf_admin_private.winter_earned(player_id,collection,milestone) on delete cascade);
create table if not exists elf_admin_private.winter_placements(player_id uuid not null references public.profiles(id) on delete cascade, day integer not null, best_position integer not null, primary key(player_id,day));
alter table elf_admin_private.winter_gate enable row level security;
alter table elf_admin_private.winter_credits enable row level security;
alter table elf_admin_private.winter_visits enable row level security;
alter table elf_admin_private.winter_practices enable row level security;
alter table elf_admin_private.winter_outfits enable row level security;
alter table elf_admin_private.winter_shots enable row level security;
alter table elf_admin_private.winter_earned enable row level security;
alter table elf_admin_private.winter_featured enable row level security;
alter table elf_admin_private.winter_placements enable row level security;
revoke all on elf_admin_private.winter_gate,elf_admin_private.winter_credits,elf_admin_private.winter_visits,elf_admin_private.winter_practices,elf_admin_private.winter_outfits,elf_admin_private.winter_shots,elf_admin_private.winter_earned,elf_admin_private.winter_featured,elf_admin_private.winter_placements from public,anon,authenticated;
create or replace function elf_admin_private.winter_enabled() returns boolean language sql stable security definer set search_path='' as $$ select coalesce((select enabled and enabled_at is not null and enabled_at<=now() from elf_admin_private.winter_gate where singleton),false) $$;
create or replace function elf_admin_private.winter_actor() returns uuid language plpgsql stable security definer set search_path='' as $$ declare a uuid; begin a:=elf_family_private.current_competitor(); if not elf_admin_private.winter_enabled() then raise exception 'Winter features are not released' using errcode='42501'; end if; return a; end $$;
create or replace function elf_admin_private.winter_credit(a uuid,k text,s text,n integer) returns void language plpgsql security definer set search_path='' as $$ begin
 insert into elf_admin_private.winter_credits(player_id,kind,source,amount) values(a,k,s,n) on conflict do nothing;
 if found then insert into elf_admin_private.snowball_wallets(player_id,balance) values(a,n) on conflict(player_id) do update set balance=elf_admin_private.snowball_wallets.balance+excluded.balance,updated_at=now(); end if;
end $$;
create or replace function elf_admin_private.winter_outfit_trigger() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from unnest(array['hat','hatColor','outfit','outfitColor','trousers','bottomColor','fullOutfit','fullColor','boots','shoeColor','scarf','scarfColor','footwear','footwearColor','bottom','shoes']) k
           where old.avatar_config->k is distinct from new.avatar_config->k)
    and (elf_admin_private.winter_enabled() or exists(select 1 from auth.users u where u.id=new.id and u.raw_app_meta_data->'elf_snowball_preview'='true'::jsonb)) then
  insert into elf_admin_private.winter_outfits(player_id) values(new.id);
 end if;
 return new;
end $$;

create or replace function elf_admin_private.fashion_change_count() returns bigint
language plpgsql stable security definer set search_path='' as $$
declare player uuid:=elf_family_private.current_competitor();
begin
 if not exists(select 1 from auth.users where id=player and raw_app_meta_data->'elf_snowball_preview'='true'::jsonb) then
  raise exception 'Preview unavailable' using errcode='42501';
 end if;
 return (select count(*) from elf_admin_private.winter_outfits where player_id=player);
end $$;
create or replace function public.elf_fashion_change_count() returns bigint language sql stable set search_path='' as $$ select elf_admin_private.fashion_change_count() $$;
revoke all on function elf_admin_private.fashion_change_count(),public.elf_fashion_change_count() from public,anon;
grant execute on function elf_admin_private.fashion_change_count(),public.elf_fashion_change_count() to authenticated;
drop trigger if exists winter_outfit_count on public.profiles;
create trigger winter_outfit_count after update of avatar_config on public.profiles for each row execute function elf_admin_private.winter_outfit_trigger();
create or replace function elf_admin_private.winter_metrics(a uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
 'events',(select count(distinct event_day) from public.race_attempts where player_id=a and status='finished' and result is not null),
 'fashion',(select count(*) from elf_admin_private.winter_outfits where player_id=a),
 'practice',(select count(*) from elf_admin_private.winter_practices where player_id=a),
 'magnet',(select count(*) from elf_admin_private.winter_shots where target=a and hit is not null),
 'sniper',(select count(*) from elf_admin_private.winter_shots where sender=a and hit is not null),
 'streak',coalesce((select max(streak) from elf_admin_private.winter_visits where player_id=a),0),
 'podium',(select count(*) from elf_admin_private.winter_placements where player_id=a and best_position<=3),
 'gold',(select count(*) from elf_admin_private.winter_placements where player_id=a and best_position=1))
$$;
alter table elf_admin_private.winter_earned add column if not exists shown_at timestamptz;
create or replace function elf_admin_private.winter_awards(a uuid) returns jsonb language plpgsql security definer set search_path='' as $$ declare m jsonb; begin
 insert into elf_admin_private.winter_placements(player_id,day,best_position) select a,day,position::integer from public.event_standings where player_id=a and position<=3 on conflict(player_id,day) do update set best_position=excluded.best_position where excluded.best_position<elf_admin_private.winter_placements.best_position;
 m:=elf_admin_private.winter_metrics(a);
 insert into elf_admin_private.winter_earned(player_id,collection,milestone)
 select a,c,n from (values ('events',array[5,10,15,20,24]),('fashion',array[1,3,5,10,15,20,25]),('practice',array[10,25,50,100,150,200]),('magnet',array[10,20,30,40,50,60,70,80,90,100]),('sniper',array[10,20,30,40,50,60,70,80,90,100]),('streak',array[3,5,7,14,20,24]),('podium',array[1,3,5,10,15]),('gold',array[1,3,5,10])) t(c,ns) cross join lateral unnest(ns) n where (m->>c)::integer>=n on conflict do nothing;
 return jsonb_build_object('metrics',m,'earned',coalesce((select jsonb_agg(jsonb_build_object('collection',collection,'milestone',milestone,'earned_at',earned_at,'shown_at',shown_at) order by collection,milestone) from elf_admin_private.winter_earned where player_id=a),'[]'::jsonb),'featured',(select jsonb_build_object('collection',collection,'milestone',milestone) from elf_admin_private.winter_featured where player_id=a));
end $$;
-- Daily visit tracking is independent of the public winter feature gate.
create or replace function elf_admin_private.winter_track_visit() returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_family_private.current_competitor(); d date:=(now() at time zone 'Europe/London')::date; st integer;
begin
 if d between date '2026-12-01' and date '2026-12-24' then
  perform pg_advisory_xact_lock(hashtextextended(a::text,715));
  select streak into st from elf_admin_private.winter_visits where player_id=a and day=d;
  if not found then
   st:=coalesce((select streak from elf_admin_private.winter_visits where player_id=a and day=d-1),0)+1;
   insert into elf_admin_private.winter_visits(player_id,day,streak) values(a,d,st) on conflict do nothing;
  end if;
 end if;
 return jsonb_build_object('day',d,'streak',coalesce(st,0),'best_streak',coalesce((select max(streak) from elf_admin_private.winter_visits where player_id=a),0));
end $$;
create or replace function public.elf_winter_track_visit() returns jsonb language sql set search_path='' as $$ select elf_admin_private.winter_track_visit() $$;
revoke all on function elf_admin_private.winter_track_visit(),public.elf_winter_track_visit() from public,anon,authenticated;
grant execute on function elf_admin_private.winter_track_visit(),public.elf_winter_track_visit() to authenticated;
alter table elf_admin_private.winter_credits add column if not exists shown_at timestamptz;
create or replace function elf_admin_private.winter_ack_gift(p_kind text,p_source text) returns boolean language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();
begin
 if p_kind not in ('starter','visit') or p_source is null then return false; end if;
 update elf_admin_private.winter_credits set shown_at=coalesce(shown_at,now()) where player_id=a and kind=p_kind and source=p_source;
 return found;
end $$;
create or replace function public.elf_winter_ack_gift(p_kind text,p_source text) returns boolean language sql set search_path='' as $$ select elf_admin_private.winter_ack_gift(p_kind,p_source) $$;
revoke all on function elf_admin_private.winter_ack_gift(text,text),public.elf_winter_ack_gift(text,text) from public,anon,authenticated;
grant execute on function elf_admin_private.winter_ack_gift(text,text),public.elf_winter_ack_gift(text,text) to authenticated;


create table if not exists elf_admin_private.winter_collection_reveals(
 player_id uuid primary key references public.profiles(id) on delete cascade,
 initial_awards jsonb not null default '[]'::jsonb,
 revealed_at timestamptz
);
alter table elf_admin_private.winter_collection_reveals enable row level security;
revoke all on elf_admin_private.winter_collection_reveals from public,anon,authenticated;
create or replace function elf_admin_private.winter_ack_collection() returns boolean language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor(); initial jsonb;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select initial_awards into initial from elf_admin_private.winter_collection_reveals where player_id=a;
 if not found then return false; end if;
 update elf_admin_private.winter_earned e set shown_at=coalesce(e.shown_at,now()) where e.player_id=a and exists(select 1 from jsonb_array_elements(initial) x where x->>'collection'=e.collection and (x->>'milestone')::int=e.milestone);
 update elf_admin_private.winter_collection_reveals set revealed_at=coalesce(revealed_at,now()) where player_id=a;
 return true;
end $$;
create or replace function public.elf_winter_ack_collection() returns boolean language sql set search_path='' as $$ select elf_admin_private.winter_ack_collection() $$;
revoke all on function elf_admin_private.winter_ack_collection(),public.elf_winter_ack_collection() from public,anon,authenticated;
grant execute on function elf_admin_private.winter_ack_collection(),public.elf_winter_ack_collection() to authenticated;

create or replace function elf_admin_private.winter_sync() returns jsonb language plpgsql security definer set search_path='' as $$ declare a uuid; d date:=(now() at time zone 'Europe/London')::date; st integer; r record; awards jsonb; begin
 a:=elf_family_private.current_competitor();
 if not elf_admin_private.winter_enabled() then return jsonb_build_object('enabled',false); end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 -- Exactly one starter grant per competitor; no preview or pre-release credit.
 perform elf_admin_private.winter_credit(a,'starter','initial',5);
 perform elf_admin_private.winter_refund_expired(a);
 st:=(elf_admin_private.winter_track_visit()->>'streak')::integer;
 if st>0 and d>=(select (enabled_at at time zone 'Europe/London')::date from elf_admin_private.winter_gate where singleton) and d>(select (created_at at time zone 'Europe/London')::date from elf_admin_private.winter_credits where player_id=a and kind='starter' and source='initial') then
 perform elf_admin_private.winter_credit(a,'visit',d::text,least(st,5));
 end if;
 for r in select id from public.race_attempts where player_id=a and status='finished' and result is not null and ended_at >= (select enabled_at from elf_admin_private.winter_gate where singleton) and not exists(select 1 from elf_admin_private.winter_credits where player_id=a and kind='official' and source=race_attempts.id::text) loop perform elf_admin_private.winter_credit(a,'official',r.id::text,5); end loop;
 awards:=elf_admin_private.winter_awards(a);
 insert into elf_admin_private.winter_collection_reveals(player_id,initial_awards,revealed_at)
 values(a,awards->'earned',case when jsonb_array_length(awards->'earned')=0 then now() else null end)
 on conflict(player_id) do nothing;
 return awards||jsonb_build_object('initial_collection',(select initial_awards from elf_admin_private.winter_collection_reveals where player_id=a and revealed_at is null),'enabled',true,'balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'streak',coalesce(st,0),'server_time',now(),'daily_gift',(select jsonb_build_object('kind',kind,'source',source,'amount',amount,'streak',coalesce(st,0)) from elf_admin_private.winter_credits where player_id=a and shown_at is null and ((kind='visit' and source=d::text) or (kind='starter' and (created_at at time zone 'Europe/London')::date=d)) order by case when kind='starter' then 0 else 1 end limit 1),
 'event_rewards',coalesce((select jsonb_agg(jsonb_build_object('kind',kind,'source',source,'amount',amount) order by created_at,kind,source) from elf_admin_private.winter_credits where player_id=a and kind in ('practice','official') and shown_at is null),'[]'::jsonb),
 'hits',coalesce((select jsonb_object_agg(target,splats) from (select target,jsonb_agg(hit order by created_at) splats from (select target,hit,created_at,row_number() over(partition by target order by created_at desc) n from elf_admin_private.winter_shots where hit is not null and wiped_at is null) h where n<=60 group by target) z),'{}'::jsonb),
 'incoming',coalesce((select jsonb_agg(jsonb_build_object('id',sender,'name',display_name,'count',n,'key',latest) order by latest desc) from (select s.sender,p.display_name,count(*) n,max(s.resolved_at) latest from elf_admin_private.winter_shots s join public.profiles p on p.id=s.sender where s.target=a and s.hit is not null and s.seen_at is null and s.wiped_at is null group by s.sender,p.display_name) i),'[]'::jsonb),
 'featured_all',coalesce((select jsonb_object_agg(player_id,jsonb_build_object('collection',collection,'milestone',milestone)) from elf_admin_private.winter_featured),'{}'::jsonb));
end $$;
create or replace function elf_admin_private.winter_complete_practice(p_id uuid,p_details jsonb) returns boolean language plpgsql security definer set search_path='' as $$ declare a uuid:=elf_admin_private.winter_actor(); r record; k text; begin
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
end $$;
create or replace function elf_admin_private.winter_reserve(p_id uuid,p_target uuid) returns integer language plpgsql security definer set search_path='' as $$ declare a uuid:=elf_admin_private.winter_actor(); r elf_admin_private.winter_shots%rowtype; b integer; begin
 if p_id is null or p_target is null or p_target=a or not exists(select 1 from public.profiles where id=p_target) or elf_admin_private.moderation_state(p_target)->>'status'<>'active' then raise exception 'Competitor unavailable'; end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 perform elf_admin_private.winter_refund_expired(a);
 select * into r from elf_admin_private.winter_shots where id=p_id;
 if found then if r.sender<>a or r.target<>p_target then raise exception 'Invalid shot'; end if; return coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0); end if;
 update elf_admin_private.snowball_wallets set balance=balance-1,updated_at=now() where player_id=a and balance>0 returning balance into b;
 if not found then raise exception 'No snowballs left'; end if;
 insert into elf_admin_private.winter_shots(id,sender,target) values(p_id,a,p_target);
 return b;
end $$;
create or replace function elf_admin_private.winter_resolve(p_id uuid,p_hit jsonb default null) returns boolean language plpgsql security definer set search_path='' as $$ declare a uuid:=elf_admin_private.winter_actor(); r elf_admin_private.winter_shots%rowtype; h jsonb; begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 perform elf_admin_private.winter_refund_expired(a);
 select * into r from elf_admin_private.winter_shots where id=p_id and sender=a for update;
 if not found then raise exception 'Shot unavailable'; end if;
 if r.resolved_at is not null then return r.hit is not null; end if;
 if now()-r.created_at>interval '2 minutes' then raise exception 'Shot expired'; end if;
 if p_hit is not null and p_hit<>'null'::jsonb then
  if jsonb_typeof(p_hit)<>'object' or jsonb_typeof(p_hit->'x') is distinct from 'number' or jsonb_typeof(p_hit->'y') is distinct from 'number' or jsonb_typeof(p_hit->'seed') is distinct from 'number' or coalesce(p_hit->>'part','') not in ('body','head','arm','left') or (p_hit->>'x')::numeric not between 0 and 320 or (p_hit->>'y')::numeric not between 0 and 492 or (p_hit->>'seed')::numeric not between 0 and 2147483647 then raise exception 'Invalid snow position'; end if;
  h:=jsonb_build_object('x',p_hit->'x','y',p_hit->'y','seed',p_hit->'seed','part',p_hit->'part');
 end if;
 update elf_admin_private.winter_shots set resolved_at=now(),hit=h where id=p_id;
 return h is not null;
end $$;
create or replace function elf_admin_private.winter_notice(p_wipe boolean,p_through timestamptz) returns boolean language plpgsql security definer set search_path='' as $$ declare a uuid:=elf_admin_private.winter_actor(); begin
 update elf_admin_private.winter_shots set seen_at=coalesce(seen_at,now()),wiped_at=case when p_wipe then coalesce(wiped_at,now()) else wiped_at end where target=a and hit is not null and resolved_at<=least(coalesce(p_through,now()),now());
 return true;
end $$;
create or replace function elf_admin_private.winter_feature(p_collection text,p_milestone integer) returns boolean language plpgsql security definer set search_path='' as $$ declare a uuid:=elf_admin_private.winter_actor(); begin
 if p_collection is null then delete from elf_admin_private.winter_featured where player_id=a; return true; end if;
 perform elf_admin_private.winter_awards(a);
 if not exists(select 1 from elf_admin_private.winter_earned where player_id=a and collection=p_collection and milestone=p_milestone) then raise exception 'Award not earned'; end if;
 insert into elf_admin_private.winter_featured(player_id,collection,milestone) values(a,p_collection,p_milestone) on conflict(player_id) do update set collection=excluded.collection,milestone=excluded.milestone;
 return true;
end $$;
create or replace function public.elf_winter_sync() returns jsonb language sql set search_path='' as $$ select elf_admin_private.winter_sync() $$;
create or replace function public.elf_winter_complete_practice(p_id uuid,p_details jsonb) returns boolean language sql set search_path='' as $$ select elf_admin_private.winter_complete_practice(p_id,p_details) $$;
create or replace function public.elf_winter_reserve(p_id uuid,p_target uuid) returns integer language sql set search_path='' as $$ select elf_admin_private.winter_reserve(p_id,p_target) $$;
create or replace function public.elf_winter_resolve(p_id uuid,p_hit jsonb default null) returns boolean language sql set search_path='' as $$ select elf_admin_private.winter_resolve(p_id,p_hit) $$;
create or replace function public.elf_winter_notice(p_wipe boolean,p_through timestamptz) returns boolean language sql set search_path='' as $$ select elf_admin_private.winter_notice(p_wipe,p_through) $$;
create or replace function public.elf_winter_feature(p_collection text,p_milestone integer) returns boolean language sql set search_path='' as $$ select elf_admin_private.winter_feature(p_collection,p_milestone) $$;
do $$ declare r record; begin
 for r in select p.oid::regprocedure sig, n.nspname ns,p.proname name from pg_proc p join pg_namespace n on n.oid=p.pronamespace where (n.nspname='elf_admin_private' and p.proname like 'winter_%') or (n.nspname='public' and p.proname like 'elf_winter_%') loop
 execute format('revoke all on function %s from public,anon,authenticated',r.sig);
 if r.ns='public' or r.name in ('winter_sync','winter_complete_practice','winter_reserve','winter_resolve','winter_notice','winter_feature','winter_track_visit','winter_ack_award','winter_ack_gift') then execute format('grant execute on function %s to authenticated',r.sig); end if;
 end loop;
end $$;

-- Reconstruct provable activity dates without crediting retrospective snowball rewards.
with evidence(player_id,d) as (
 select player_id,(started_at at time zone 'Europe/London')::date from elf_admin_private.practice_plays
 union select player_id,(begun_at at time zone 'Europe/London')::date from public.race_attempts
 union select player_id,(observed_at at time zone 'Europe/London')::date from elf_admin_private.account_network_observations where action in ('login','signup')
 union select id,(joined_at at time zone 'Europe/London')::date from public.profiles
 union select user_id,(created_at at time zone 'Europe/London')::date from auth.sessions
 union select player_id,day from elf_admin_private.winter_visits
), valid as (
 select e.player_id,e.d from evidence e join public.profiles p on p.id=e.player_id where e.d between date '2026-12-01' and least(date '2026-12-24',(now() at time zone 'Europe/London')::date)
), groups as (
 select player_id,d,d-(row_number() over(partition by player_id order by d))::integer as island from valid
), calculated as (
 select player_id,d,(row_number() over(partition by player_id,island order by d))::integer as streak from groups
)
insert into elf_admin_private.winter_visits(player_id,day,streak) select player_id,d,streak from calculated on conflict(player_id,day) do update set streak=excluded.streak;


-- Capture best placements as results are recorded, even before release.
-- Award tracking is ancillary: a failure cannot prevent an official score being saved.
create or replace function elf_admin_private.winter_capture_placements() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if TG_OP='UPDATE' and new.result is not distinct from old.result and new.status is not distinct from old.status and new.event_day=old.event_day then return new; end if;
 insert into elf_admin_private.winter_placements(player_id,day,best_position)
 select player_id,day,position::integer from public.event_standings where day=new.event_day and position<=3 and result is not null order by player_id
 on conflict(player_id,day) do update set best_position=excluded.best_position where excluded.best_position<elf_admin_private.winter_placements.best_position;
 return new;
 exception when others then raise warning 'Winter placement capture skipped: %',SQLSTATE; return new;
end $$;
drop trigger if exists winter_capture_placements on public.race_attempts;
create trigger winter_capture_placements after insert or update of result,status on public.race_attempts for each row execute function elf_admin_private.winter_capture_placements();
-- Replay the historical leaderboard using recorded attempt start/end times.
with snapshots as (
 select distinct event_day,ended_at as as_of from public.race_attempts where status='finished' and result is not null and ended_at is not null
), latest as (
 select distinct on (s.event_day,s.as_of,a.player_id) s.event_day,s.as_of,a.player_id,a.result,a.status,a.ended_at
 from snapshots s join public.race_attempts a on a.event_day=s.event_day and a.begun_at<=s.as_of
 order by s.event_day,s.as_of,a.player_id,a.begun_at desc,a.id desc
), ranked as (
 select l.event_day,l.player_id,rank() over(partition by l.event_day,l.as_of order by case when e.higher_is_better then l.result end desc nulls last,case when not e.higher_is_better then l.result end) as position
 from latest l join public.events e on e.day=l.event_day
 where l.status='finished' and l.result is not null and l.ended_at<=l.as_of and elf_admin_private.moderation_eligible(l.player_id)
), best as (
 select player_id,event_day,min(position)::integer as best_position from ranked where position<=3 group by player_id,event_day
)
insert into elf_admin_private.winter_placements(player_id,day,best_position)
select player_id,event_day,best_position from best
on conflict(player_id,day) do update set best_position=excluded.best_position where excluded.best_position<elf_admin_private.winter_placements.best_position;

-- Acknowledgements are persisted per competitor, not per browser.
create or replace function elf_admin_private.winter_ack_award(p_collection text,p_milestone integer) returns boolean language plpgsql security definer set search_path='' as $$ declare a uuid:=elf_admin_private.winter_actor(); begin
 update elf_admin_private.winter_earned set shown_at=coalesce(shown_at,now()) where player_id=a and collection=p_collection and milestone=p_milestone;
 return found;
end $$;
create or replace function public.elf_winter_ack_award(p_collection text,p_milestone integer) returns boolean language sql set search_path='' as $$ select elf_admin_private.winter_ack_award(p_collection,p_milestone) $$;
revoke all on function elf_admin_private.winter_capture_placements(),elf_admin_private.winter_ack_award(text,integer),public.elf_winter_ack_award(text,integer) from public,anon,authenticated;
grant execute on function elf_admin_private.winter_ack_award(text,integer),public.elf_winter_ack_award(text,integer) to authenticated;

-- Refund an abandoned reservation once, without counting it as a hit.
create or replace function elf_admin_private.winter_refund_expired(a uuid) returns void language plpgsql security definer set search_path='' as $$ declare r record; begin
 for r in update elf_admin_private.winter_shots set resolved_at=now() where sender=a and resolved_at is null and created_at<now()-interval '2 minutes' returning id loop
  perform elf_admin_private.winter_credit(a,'refund',r.id::text,1);
 end loop;
end $$;
revoke all on function elf_admin_private.winter_refund_expired(uuid) from public,anon,authenticated;

-- Read-only Creator preview of the real first-release collection.
create or replace function elf_admin_private.winter_preview_collection() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_family_private.current_competitor(); m jsonb; d date:=(now() at time zone 'Europe/London')::date;
begin
 if not exists(select 1 from auth.users u where u.id=a and u.raw_app_meta_data->'elf_snowball_preview'='true'::jsonb) then raise exception 'Preview unavailable' using errcode='42501'; end if;
 m:=elf_admin_private.winter_metrics(a);
 return jsonb_build_object('streak',coalesce((select streak from elf_admin_private.winter_visits where player_id=a and day=d),0),
 'earned',coalesce((select jsonb_agg(jsonb_build_object('collection',c,'milestone',n) order by c,n) from (values ('events',array[5,10,15,20,24]),('fashion',array[1,3,5,10,15,20,25]),('practice',array[10,25,50,100,150,200]),('magnet',array[10,20,30,40,50,60,70,80,90,100]),('sniper',array[10,20,30,40,50,60,70,80,90,100]),('streak',array[3,5,7,14,20,24]),('podium',array[1,3,5,10,15]),('gold',array[1,3,5,10])) t(c,ns) cross join lateral unnest(ns) n where coalesce((m->>c)::integer,0)>=n or exists(select 1 from elf_admin_private.winter_earned e where e.player_id=a and e.collection=c and e.milestone=n)),'[]'::jsonb));
end $$;
create or replace function public.elf_winter_preview_collection() returns jsonb language sql stable set search_path='' as $$ select elf_admin_private.winter_preview_collection() $$;
revoke all on function elf_admin_private.winter_preview_collection(),public.elf_winter_preview_collection() from public,anon,authenticated;
grant execute on function elf_admin_private.winter_preview_collection(),public.elf_winter_preview_collection() to authenticated;

-- Acknowledge only the current competitor's already credited practice/official rewards.
create or replace function elf_admin_private.winter_ack_rewards(p_rewards jsonb) returns boolean language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();
begin
 if jsonb_typeof(p_rewards) is distinct from 'array' then return false; end if;
 if jsonb_array_length(p_rewards)>500 then return false; end if;
 update elf_admin_private.winter_credits c set shown_at=coalesce(c.shown_at,now())
 where c.player_id=a and c.kind in ('practice','official') and exists (select 1 from jsonb_array_elements(p_rewards) q where q->>'kind'=c.kind and q->>'source'=c.source);
 return true;
end $$;
create or replace function public.elf_winter_ack_rewards(p_rewards jsonb) returns boolean language sql set search_path='' as $$ select elf_admin_private.winter_ack_rewards(p_rewards) $$;
revoke all on function elf_admin_private.winter_ack_rewards(jsonb),public.elf_winter_ack_rewards(jsonb) from public,anon,authenticated;
grant execute on function elf_admin_private.winter_ack_rewards(jsonb),public.elf_winter_ack_rewards(jsonb) to authenticated;
