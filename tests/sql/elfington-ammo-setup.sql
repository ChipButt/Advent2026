-- Local disposable PostgreSQL fixture, no real account data.
create role anon nologin;create role authenticated nologin;create role service_role nologin;
create schema auth;create schema elf_admin_private;create schema elf_village_private;create schema elf_family_private;
grant usage on schema auth,elf_admin_private,public to authenticated;
create table auth.users(id uuid primary key,raw_app_meta_data jsonb not null default '{}');
create table auth.sessions(id uuid primary key,user_id uuid references auth.users,not_after timestamptz);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('session_id',nullif(current_setting('request.jwt.claim.session_id',true),''))$$;
create table public.profiles(id uuid primary key references auth.users,display_name text);
create table public.elf_family_pins(player_id uuid primary key);
create table public.elf_family_members(parent_id uuid,child_id uuid);
create table public.elf_family_devices(token_hash text primary key,expires_at timestamptz);
create table public.elf_family_play_sessions(session_id uuid,player_id uuid,device_hash text);
create table elf_admin_private.restrictions(player_id uuid primary key,status text);
create function elf_admin_private.moderation_state(a uuid) returns jsonb language sql stable security definer set search_path='' as $$select jsonb_build_object('status',coalesce((select status from elf_admin_private.restrictions where player_id=a),'active'))$$;
create table elf_admin_private.winter_gate(singleton boolean primary key,enabled boolean,enabled_at timestamptz);
insert into elf_admin_private.winter_gate values(true,true,'2000-01-01+00');
create table elf_admin_private.snowball_wallets(player_id uuid primary key references public.profiles, balance integer check(balance>=0) not null default 0,updated_at timestamptz default now());
create table elf_admin_private.winter_shots(id uuid primary key,sender uuid references public.profiles,target uuid references public.profiles,created_at timestamptz not null default now(),resolved_at timestamptz,hit jsonb,wiped_at timestamptz,seen_at timestamptz);
create table elf_admin_private.winter_credits(player_id uuid,kind text,source text,amount integer,created_at timestamptz default now(),shown_at timestamptz,primary key(player_id,kind,source));
-- Exact pre-ammo admin report contract; synthetic service role grant checks replacement preserves ACL.
create view elf_admin_private.snowball_shot_report as
 select s.id,s.sender,s.target,s.created_at,s.resolved_at,s.wiped_at,s.seen_at,s.hit,
 case when s.hit is not null then 'hit'::text when c.player_id is not null then 'refunded'::text
 when s.resolved_at is not null then 'miss'::text else 'pending'::text end as outcome
 from elf_admin_private.winter_shots s left join elf_admin_private.winter_credits c
 on c.player_id=s.sender and c.kind='refund'::text and c.source=s.id::text;
revoke all on elf_admin_private.snowball_shot_report from public,anon,authenticated,service_role;
grant select on elf_admin_private.snowball_shot_report to service_role;
create table elf_admin_private.winter_visits(player_id uuid,day date,streak integer,primary key(player_id,day));
create table elf_admin_private.winter_collection_reveals(player_id uuid primary key,initial_awards jsonb,revealed_at timestamptz);
create table elf_admin_private.winter_practices(id uuid primary key,player_id uuid);
create table elf_admin_private.practice_plays(id uuid primary key,player_id uuid,event_day integer,started_at timestamptz);
create table elf_admin_private.winter_featured(player_id uuid primary key,collection text,milestone integer);
create table elf_admin_private.snowball_adjustments(request_id uuid,player_id uuid,delta integer,created_at timestamptz,gift_shown_at timestamptz);
create table public.events(day integer primary key,game_key text);
create table public.race_attempts(id uuid primary key,player_id uuid,status text,result jsonb,ended_at timestamptz);
create table elf_village_private.companions(player_id uuid primary key,resident_id uuid);
create function elf_admin_private.winter_awards(a uuid) returns jsonb language sql as $$select '{"earned":[]}'::jsonb$$;
CREATE OR REPLACE FUNCTION elf_family_private.current_competitor()
 RETURNS uuid
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_user uuid:=auth.uid(); v_session text:=auth.jwt()->>'session_id';
begin
 if v_user is null or v_session is null or not exists(select 1 from auth.sessions s where s.id::text=v_session and s.user_id=v_user and (s.not_after is null or s.not_after>now())) then raise exception 'Your competitor session has expired. Sign in again.';end if;
 if exists(select 1 from auth.users u where u.id=v_user and u.raw_app_meta_data->>'elf_force_password_change'='true') then raise exception 'Choose a new password before entering the Elflympics.';end if;
 if exists(select 1 from public.elf_family_pins where player_id=v_user)
 or exists(select 1 from public.elf_family_members where parent_id=v_user or child_id=v_user) then
  if not exists(select 1 from public.elf_family_play_sessions p join public.elf_family_devices d on d.token_hash=p.device_hash where p.session_id::text=v_session and p.player_id=v_user and d.expires_at>now()) then
   raise exception 'Unlock your competitor profile with its PIN first.';
  end if;
 end if;
 if elf_admin_private.moderation_state(v_user)->>'status'<>'active' then raise exception 'Your account has a participation restriction. See your account notice.' using errcode='42501';end if;
 return v_user;
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_enabled()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ select coalesce((select enabled and enabled_at is not null and enabled_at<=now() from elf_admin_private.winter_gate where singleton),false) $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_actor()
 RETURNS uuid
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare a uuid; begin a:=elf_family_private.current_competitor(); if not elf_admin_private.winter_enabled() then raise exception 'Winter features are not released' using errcode='42501'; end if; return a; end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_credit(a uuid, k text, s text, n integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ begin
 insert into elf_admin_private.winter_credits(player_id,kind,source,amount) values(a,k,s,n) on conflict do nothing;
 if found then insert into elf_admin_private.snowball_wallets(player_id,balance) values(a,n) on conflict(player_id) do update set balance=elf_admin_private.snowball_wallets.balance+excluded.balance,updated_at=now(); end if;
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_refund_expired(a uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare r record; begin
 for r in update elf_admin_private.winter_shots set resolved_at=now() where sender=a and resolved_at is null and created_at<now()-interval '2 minutes' returning id loop
  perform elf_admin_private.winter_credit(a,'refund',r.id::text,1);
 end loop;
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_reserve(p_id uuid, p_target uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare a uuid:=elf_admin_private.winter_actor(); r elf_admin_private.winter_shots%rowtype; b integer; begin
 if p_id is null or p_target is null or p_target=a or not exists(select 1 from public.profiles where id=p_target) or elf_admin_private.moderation_state(p_target)->>'status'<>'active' then raise exception 'Competitor unavailable'; end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 perform elf_admin_private.winter_refund_expired(a);
 select * into r from elf_admin_private.winter_shots where id=p_id;
 if found then if r.sender<>a or r.target<>p_target then raise exception 'Invalid shot'; end if; return coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0); end if;
 update elf_admin_private.snowball_wallets set balance=balance-1,updated_at=now() where player_id=a and balance>0 returning balance into b;
 if not found then raise exception 'No snowballs left'; end if;
 insert into elf_admin_private.winter_shots(id,sender,target) values(p_id,a,p_target);
 return b;
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_resolve(p_id uuid, p_hit jsonb DEFAULT NULL::jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare a uuid:=elf_admin_private.winter_actor(); r elf_admin_private.winter_shots%rowtype; h jsonb; companion_resident uuid; begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 perform elf_admin_private.winter_refund_expired(a);
 select * into r from elf_admin_private.winter_shots where id=p_id and sender=a for update;
 if not found then raise exception 'Shot unavailable'; end if;
 if r.resolved_at is not null then return r.hit is not null; end if;
 if now()-r.created_at>interval '2 minutes' then raise exception 'Shot expired'; end if;
 if p_hit is not null and p_hit<>'null'::jsonb then
  if jsonb_typeof(p_hit)<>'object' or jsonb_typeof(p_hit->'x') is distinct from 'number' or jsonb_typeof(p_hit->'y') is distinct from 'number' or jsonb_typeof(p_hit->'seed') is distinct from 'number' or coalesce(p_hit->>'part','') not in ('body','head','arm','left','companion') or (p_hit->>'x')::numeric not between 0 and 320 or (p_hit->>'y')::numeric not between 0 and 492 or (p_hit->>'seed')::numeric not between 0 and 2147483647 then raise exception 'Invalid snow position'; end if;
  h:=jsonb_build_object('x',p_hit->'x','y',p_hit->'y','seed',p_hit->'seed','part',p_hit->'part');
  if p_hit->>'part'='companion' then
   select resident_id into companion_resident from elf_village_private.companions where player_id=r.target;
   if companion_resident is null then raise exception 'Companion unavailable'; end if;
   h:=h||jsonb_build_object('companion_id',companion_resident);
  end if;
 end if;
 update elf_admin_private.winter_shots set resolved_at=now(),hit=h where id=p_id;
 return h is not null;
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_track_visit()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_complete_practice(p_id uuid, p_details jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare a uuid:=elf_admin_private.winter_actor(); r record; k text; begin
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
 'event_rewards',coalesce((select jsonb_agg(jsonb_build_object('kind',kind,'source',source,'amount',amount) order by created_at,kind,source) from (select kind,source,amount,created_at from elf_admin_private.winter_credits where player_id=a and kind in ('practice','official') and shown_at is null union all select 'admin'::text,request_id::text,delta,created_at from elf_admin_private.snowball_adjustments where player_id=a and delta>0 and gift_shown_at is null) rewards),'[]'::jsonb),
 'hits',coalesce((select jsonb_object_agg(target,splats) from (select target,jsonb_agg(hit order by created_at) splats from (select target,hit,created_at,row_number() over(partition by target order by created_at desc) n from elf_admin_private.winter_shots where hit is not null and wiped_at is null and hit->>'part' is distinct from 'companion') h where n<=60 group by target) z),'{}'::jsonb),
 'companion_hits',coalesce((select jsonb_object_agg(target,splats) from (select target,jsonb_agg(hit order by created_at) splats from (select s.target,s.hit,s.created_at,row_number() over(partition by s.target order by s.created_at desc) n from elf_admin_private.winter_shots s join elf_village_private.companions c on c.player_id=s.target and s.hit->>'companion_id'=c.resident_id::text where s.hit->>'part'='companion' and s.wiped_at is null) h where n<=60 group by target) z),'{}'::jsonb),
 'incoming',coalesce((select jsonb_agg(jsonb_build_object('id',sender,'name',display_name,'count',n,'key',latest) order by latest desc) from (select s.sender,p.display_name,count(*) n,max(s.resolved_at) latest from elf_admin_private.winter_shots s join public.profiles p on p.id=s.sender where s.target=a and s.hit is not null and s.seen_at is null and s.wiped_at is null group by s.sender,p.display_name) i),'[]'::jsonb),
 'featured_all',coalesce((select jsonb_object_agg(player_id,jsonb_build_object('collection',collection,'milestone',milestone)) from elf_admin_private.winter_featured),'{}'::jsonb));
end $function$
;
CREATE OR REPLACE FUNCTION public.elf_winter_reserve(p_id uuid, p_target uuid)
 RETURNS integer
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select elf_admin_private.winter_reserve(p_id,p_target) $function$
;
CREATE OR REPLACE FUNCTION public.elf_winter_resolve(p_id uuid, p_hit jsonb DEFAULT NULL::jsonb)
 RETURNS boolean
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select elf_admin_private.winter_resolve(p_id,p_hit) $function$
;
create function public.elf_winter_sync() returns jsonb language sql set search_path='' as $$select elf_admin_private.winter_sync()$$;
create function public.elf_winter_complete_practice(p_id uuid,p_details jsonb) returns boolean language sql set search_path='' as $$select elf_admin_private.winter_complete_practice(p_id,p_details)$$;
revoke all on all functions in schema elf_admin_private from public,anon,authenticated;
grant execute on function elf_admin_private.winter_reserve(uuid,uuid),elf_admin_private.winter_resolve(uuid,jsonb),elf_admin_private.winter_sync(),elf_admin_private.winter_complete_practice(uuid,jsonb) to authenticated;
revoke all on function public.elf_winter_reserve(uuid,uuid),public.elf_winter_resolve(uuid,jsonb),public.elf_winter_sync(),public.elf_winter_complete_practice(uuid,jsonb) from public,anon;
grant execute on function public.elf_winter_reserve(uuid,uuid),public.elf_winter_resolve(uuid,jsonb),public.elf_winter_sync(),public.elf_winter_complete_practice(uuid,jsonb) to authenticated;
insert into auth.users(id) values('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002'),('00000000-0000-0000-0000-000000000003');
insert into auth.sessions values('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001',now()+interval '1 day'),('10000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002',now()+interval '1 day'),('10000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000003',now()+interval '1 day');
insert into public.profiles values('00000000-0000-0000-0000-000000000001','Test A'),('00000000-0000-0000-0000-000000000002','Test B'),('00000000-0000-0000-0000-000000000003','Test C');
insert into elf_admin_private.snowball_wallets(player_id,balance) values('00000000-0000-0000-0000-000000000001',20),('00000000-0000-0000-0000-000000000002',3);
insert into public.elf_family_pins values('00000000-0000-0000-0000-000000000003');
insert into public.events values(1,'jigsaw');
insert into elf_admin_private.practice_plays values('30000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001',1,now()-interval '15 seconds');
