-- January resolutions: disabled until the exact choice pool, thresholds and tier
-- ladder are approved. No historical receipt or score is rewritten.
begin;
create schema elf_resolution_private;
revoke all on schema elf_resolution_private from public,anon,authenticated,service_role;
create table elf_resolution_private.config(
 singleton boolean primary key check(singleton),
 enabled boolean not null default false,
 season text not null default '2027-01' check(length(season) between 1 and 32),
 starts_at timestamptz not null default '2027-01-01 00:00:00 Europe/London',
 ends_at timestamptz not null default '2027-02-01 00:00:00 Europe/London',
 tier_bps integer[],
 streak_step_bps integer check(streak_step_bps between 0 and 10000),
 streak_cap_bps integer check(streak_cap_bps between 10000 and 100000),
 check(starts_at<ends_at),
 check(not enabled or tier_bps is not null),
 check(tier_bps is null or (
 array_ndims(tier_bps)=1 and array_lower(tier_bps,1)=1 and cardinality(tier_bps)=6
 and array_position(tier_bps,null) is null
 and tier_bps[1]=10000 and tier_bps[1]<=tier_bps[2] and tier_bps[2]<=tier_bps[3]
 and tier_bps[3]<=tier_bps[4] and tier_bps[4]<=tier_bps[5] and tier_bps[5]<=tier_bps[6]
 and tier_bps[6]<=100000))
);
insert into elf_resolution_private.config(singleton) values(true);
create table elf_resolution_private.catalog(
 key text primary key check(key~'^[a-z][a-z0-9-]{1,47}$'),
 title text not null, evidence_kind text not null check(evidence_kind in ('visit','own-care','gift','shot','guest-care','wellness')),
 metric text not null check(metric in ('distinct-target','count','own-all','hit-count')),
 threshold int check(threshold between 1 and 1000),
 eligible boolean not null default false, ready boolean not null default false,
 check(not eligible or (ready and threshold is not null)),
 check(metric<>'own-all' or threshold is null or threshold=3)
);
-- Candidate evidence capabilities, NOT final choices or thresholds. Guest care
-- and Wellness explicitly absent from eligible data until genuine proof exists.
insert into elf_resolution_private.catalog(key,title,evidence_kind,metric,ready) values
 ('visit-players','Stay in touch','visit','distinct-target',true),
 ('own-companion-care','Be a better companion owner','own-care','own-all',true),
 ('give-gift','Be more generous','gift','count',true),
 ('snowball-throw','Have fun with friends','shot','count',true),
 ('snowball-hit','Practise my aim','shot','hit-count',true),
 ('guest-companion-care','Care for another player’s companion','guest-care','distinct-target',false),
 ('wellness','Wellness activity','wellness','count',false);
create table elf_resolution_private.selections(
 player_id uuid not null references public.profiles(id) on delete cascade,
 season text not null, chosen_at timestamptz not null,
 keys text[] not null check(array_ndims(keys)=1 and cardinality(keys)=5 and array_position(keys,null) is null),
 primary key(player_id,season)
);
create table elf_resolution_private.evidence(
 player_id uuid not null references public.profiles(id) on delete cascade,
 season text not null, source_kind text not null, source_id text not null check(length(source_id) between 1 and 100),
 action text not null, target uuid, occurred_at timestamptz not null, uk_day date not null,
 primary key(player_id,season,source_kind,source_id)
);
create index resolution_evidence_day on elf_resolution_private.evidence(player_id,season,uk_day,source_kind);
create table elf_resolution_private.completions(
 player_id uuid not null references public.profiles(id) on delete cascade,
 season text not null, key text not null references elf_resolution_private.catalog(key),
 uk_day date not null, completed_at timestamptz not null, expires_at timestamptz not null,
 primary key(player_id,season,key,uk_day),
 check(expires_at=completed_at+interval '2 hours')
);
create index resolution_active_windows on elf_resolution_private.completions(player_id,season,expires_at);
create table elf_resolution_private.ticket_receipts(
 attempt_id uuid primary key references elf_arcade_private.attempts(id) on delete cascade,
 player_id uuid not null references public.profiles(id) on delete cascade,
 settled_at timestamptz not null, base_tickets integer not null check(base_tickets>=0),
 total_tickets integer not null check(total_tickets>=base_tickets),
 active_count integer not null check(active_count between 1 and 5),
 multiplier_bps integer not null check(multiplier_bps>=10000),
 season text not null
);
alter table elf_resolution_private.config enable row level security;
alter table elf_resolution_private.catalog enable row level security;
alter table elf_resolution_private.selections enable row level security;
alter table elf_resolution_private.evidence enable row level security;
alter table elf_resolution_private.completions enable row level security;
alter table elf_resolution_private.ticket_receipts enable row level security;
revoke all on all tables in schema elf_resolution_private from public,anon,authenticated,service_role;

create function elf_resolution_private.running(p_at timestamptz)
returns boolean language sql stable security definer set search_path='' as $$
 select coalesce((select enabled and tier_bps is not null and p_at>=starts_at and p_at<ends_at and (select count(*) from elf_resolution_private.catalog where eligible and ready)>=5 from elf_resolution_private.config where singleton),false)
$$;
create function elf_resolution_private.progress(p_actor uuid,p_season text,p_key text,p_day date,p_from timestamptz,p_through timestamptz)
returns integer language sql stable security definer set search_path='' as $$
 with c as (select * from elf_resolution_private.catalog where key=p_key),
 e as (select v.* from elf_resolution_private.evidence v,c
  where v.player_id=p_actor and v.season=p_season and v.uk_day=p_day
    and v.source_kind=c.evidence_kind and v.occurred_at>=p_from and v.occurred_at<=p_through)
 select case c.metric when 'distinct-target' then (select count(distinct target) from e)
 when 'count' then (select count(*) from e)
 when 'hit-count' then (select count(*) from e where action='hit')
 -- A companion may be rehomed; the three distinct actions must be for one resident.
 when 'own-all' then coalesce((select max(n) from (select count(distinct action) n from e
   where target is not null and action in ('pet','eat','play') group by target) q),0)
 else 0 end::int from c
$$;
-- Private trusted evidence receiver. All public endpoints below derive their actor
-- and timestamp on the server. The supplied timestamp is internal only for replay tests.
create function elf_resolution_private.record_at(p_actor uuid,p_kind text,p_id text,p_action text,p_target uuid,p_at timestamptz)
returns void language plpgsql security definer set search_path='' as $$
declare cfg elf_resolution_private.config; sel elf_resolution_private.selections; c elf_resolution_private.catalog; d date:=(p_at at time zone 'Europe/London')::date;
begin
 if p_actor is null or not elf_resolution_private.running(p_at) then return;end if;
 -- Only the existing validated visit, gift, owned companion, and spent-ammo hooks call this.
 if not ((p_kind='visit' and p_action='visit' and p_target is not null and p_actor<>p_target)
  or (p_kind='own-care' and p_action in ('pet','eat','play') and p_target is not null)
  or (p_kind='gift' and p_action='sent' and p_target is not null and p_actor<>p_target)
  or (p_kind='shot' and p_action in ('hit','miss') and p_target is not null and p_actor<>p_target)) then return;end if;
 select * into cfg from elf_resolution_private.config where singleton;
 select * into sel from elf_resolution_private.selections where player_id=p_actor and season=cfg.season;
 if not found or p_at<sel.chosen_at then return;end if;
 if not exists(select 1 from elf_resolution_private.catalog where key=any(sel.keys) and eligible and ready and evidence_kind=p_kind) then return;end if;
 -- Existing producers already hold the same actor advisory lock. This also
 -- serializes concurrent trusted activity and ticket settlement.
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));
 insert into elf_resolution_private.evidence values(p_actor,cfg.season,p_kind,p_id,p_action,p_target,p_at,d) on conflict do nothing;
 if not found then return;end if;
 for c in select * from elf_resolution_private.catalog where key=any(sel.keys) and eligible and ready and evidence_kind=p_kind loop
  if elf_resolution_private.progress(p_actor,cfg.season,c.key,d,sel.chosen_at,p_at)>=c.threshold then
   insert into elf_resolution_private.completions values(p_actor,cfg.season,c.key,d,p_at,p_at+interval '2 hours') on conflict do nothing;
  end if;
 end loop;
end $$;
create function elf_resolution_private.record_owned_care(p_actor uuid,p_action text,p_id uuid)
returns void language plpgsql security definer set search_path='' as $$
declare resident uuid;
begin
 if not elf_resolution_private.running(clock_timestamp()) or p_id is null or p_action not in ('pet','eat','play') then return;end if;
 select resident_id into resident from elf_village_private.companions where player_id=p_actor;
 if resident is not null then perform elf_resolution_private.record_at(p_actor,'own-care',p_id::text,p_action,resident,clock_timestamp());end if;
end $$;
create function elf_resolution_private.visit_evidence()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.kind='visit' then perform elf_resolution_private.record_at(new.player_id,'visit',new.activity_key,'visit',new.target,clock_timestamp());end if;
 return new;
end $$;
create trigger resolution_visit_evidence after insert on elf_village_private.award_activity
 for each row when(new.kind='visit') execute function elf_resolution_private.visit_evidence();
create function elf_resolution_private.gift_evidence()
returns trigger language plpgsql security definer set search_path='' as $$
begin perform elf_resolution_private.record_at(new.sender,'gift',new.id::text,'sent',new.recipient,clock_timestamp());return new;end $$;
create trigger resolution_gift_evidence after insert on elf_village_private.player_gifts
 for each row execute function elf_resolution_private.gift_evidence();
-- Atomic source-level hook: do not count refunded/expired reservations. An
-- explicit successful resolution of a funded ammo shot is required.
-- Patch exact validated RPCs rather than introduce a forgeable public completion endpoint.
do $patch$
declare f text; old text; new text;
begin
 f:=pg_get_functiondef('elf_village_private.award_action(text,text,uuid,uuid)'::regprocedure);
 old:='perform elf_village_private.award_care_day(a);if p_action=';
 new:='perform elf_village_private.award_care_day(a);perform elf_resolution_private.record_owned_care(a,p_action,p_id);if p_action=';
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Owned-care resolution hook no longer matches; review actual RPC';end if;
 execute replace(f,old,new);
 f:=pg_get_functiondef('elf_admin_private.winter_resolve(uuid,jsonb)'::regprocedure);
 old:='update elf_admin_private.winter_shots set resolved_at=now(),hit=h where id=p_id;';
 new:=old||' if r.funding=''ammo'' then perform elf_resolution_private.record_at(a,''shot'',p_id::text,case when h is null then ''miss'' else ''hit'' end,r.target,clock_timestamp());end if;';
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Funded-shot resolution hook no longer matches; review actual RPC';end if;
 execute replace(f,old,new);
end $patch$;

create function elf_resolution_private.active_count(p_actor uuid,p_season text,p_at timestamptz)
returns integer language sql stable security definer set search_path='' as $$
 select count(distinct r.key)::int from elf_resolution_private.completions r
 join elf_resolution_private.selections s on s.player_id=r.player_id and s.season=r.season and r.key=any(s.keys)
 join elf_resolution_private.catalog c on c.key=r.key and c.ready and c.eligible
 where r.player_id=p_actor and r.season=p_season and r.completed_at<=p_at and p_at<r.expires_at
$$;

-- A daily completion is the unit of consecutive-day progress. Historical dates
-- are authoritative; no browser clock, duplicate activity or missing day can
-- increase this count. A window crossing midnight uses its own completion day.
create function elf_resolution_private.streak(p_actor uuid,p_season text,p_key text,p_day date)
returns int language sql stable security definer set search_path='' as $$
 with recursive days(d,n) as (
 select p_day,1 where exists(select 1 from elf_resolution_private.completions r where r.player_id=p_actor and r.season=p_season and r.key=p_key and r.uk_day=p_day)
 union all select days.d-1,days.n+1 from days where days.n<366 and exists(select 1 from elf_resolution_private.completions r where r.player_id=p_actor and r.season=p_season and r.key=p_key and r.uk_day=days.d-1)
 )
 select coalesce(max(n),0)::int from days
$$;
-- Step/cap are deliberately NULL until approved, independently of the
-- simultaneous-task ladder. Existing active windows are counted by key once.
create function elf_resolution_private.multiplier(p_actor uuid,p_season text,p_at timestamptz)
returns integer language sql stable security definer set search_path='' as $$
 with a as (select r.key,max(r.uk_day) as day from elf_resolution_private.completions r
 join elf_resolution_private.selections s on s.player_id=r.player_id and s.season=r.season and r.key=any(s.keys)
 join elf_resolution_private.catalog c on c.key=r.key and c.ready and c.eligible
 where r.player_id=p_actor and r.season=p_season and r.completed_at<=p_at and p_at<r.expires_at group by r.key),
 x as (select count(*)::int n,coalesce(sum(greatest(0,elf_resolution_private.streak(p_actor,p_season,a.key,a.day)-1)),0)::int prior_days from a)
 select least(coalesce(cfg.streak_cap_bps,100000),cfg.tier_bps[x.n+1]+coalesce(cfg.streak_step_bps,0)*x.prior_days)::int from x,elf_resolution_private.config cfg where cfg.singleton
$$;
create function elf_resolution_private.state_for(p_actor uuid,p_at timestamptz)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare cfg elf_resolution_private.config; sel elf_resolution_private.selections; day date:=(p_at at time zone 'Europe/London')::date; n int;
begin
 if not elf_resolution_private.running(p_at) then return jsonb_build_object('enabled',false,'server_now',p_at);end if;
 select * into cfg from elf_resolution_private.config where singleton;
 select * into sel from elf_resolution_private.selections where player_id=p_actor and season=cfg.season;
 n:=elf_resolution_private.active_count(p_actor,cfg.season,p_at);
 return jsonb_build_object('enabled',true,'season',cfg.season,'server_now',p_at,'uk_day',day,
  'choose_exactly',5,'selection',coalesce(to_jsonb(sel.keys),'[]'::jsonb),
  'catalog',coalesce((select jsonb_agg(jsonb_build_object('key',c.key,'title',c.title,'threshold',c.threshold,'metric',c.metric) order by c.key) from elf_resolution_private.catalog c where c.eligible and c.ready),'[]'::jsonb),
  'active_count',n,'multiplier_bps',elf_resolution_private.multiplier(p_actor,cfg.season,p_at),'tier_bps',cfg.tier_bps,'streak_step_bps',cfg.streak_step_bps,'streak_cap_bps',cfg.streak_cap_bps,
  'progress',coalesce((select jsonb_agg(jsonb_build_object('key',c.key,'title',c.title,'target',c.threshold,
    'progress',least(c.threshold,elf_resolution_private.progress(p_actor,cfg.season,c.key,day,sel.chosen_at,p_at)),
    'completed_today',exists(select 1 from elf_resolution_private.completions r where r.player_id=p_actor and r.season=cfg.season and r.key=c.key and r.uk_day=day),
    'streak',greatest(elf_resolution_private.streak(p_actor,cfg.season,c.key,day),elf_resolution_private.streak(p_actor,cfg.season,c.key,day-1)),
    'active_until',(select max(r.expires_at) from elf_resolution_private.completions r where r.player_id=p_actor and r.season=cfg.season and r.key=c.key and r.completed_at<=p_at and r.expires_at>p_at)) order by c.key)
    from elf_resolution_private.catalog c where c.key=any(sel.keys) and c.eligible and c.ready),'[]'::jsonb));
end $$;
create function public.elf_resolutions_state()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();
begin return elf_resolution_private.state_for(a,statement_timestamp());end $$;
create function public.elf_resolutions_choose(p_keys text[])
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor(); cfg elf_resolution_private.config; chosen text[]; prior text[]; ts timestamptz;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715)); ts:=clock_timestamp();
 if not elf_resolution_private.running(ts) then raise exception 'Resolutions are not available' using errcode='42501';end if;
 select * into cfg from elf_resolution_private.config where singleton;
 if p_keys is null or array_ndims(p_keys)<>1 or cardinality(p_keys)<>5 or array_position(p_keys,null) is not null then raise exception 'Choose exactly five resolutions';end if;
 select array_agg(distinct v order by v) into chosen from unnest(p_keys) v;
 if cardinality(chosen)<>5 or (select count(*) from elf_resolution_private.catalog where key=any(chosen) and eligible and ready)<>5 then raise exception 'Choose five different available resolutions';end if;
 select keys into prior from elf_resolution_private.selections where player_id=a and season=cfg.season;
 if found then
   if prior is distinct from chosen then raise exception 'Your January resolutions have already been chosen';end if;
 else insert into elf_resolution_private.selections values(a,cfg.season,ts,chosen);end if;
 return elf_resolution_private.state_for(a,ts);
end $$;

-- Settlement uses the active count at the authoritative completion timestamp.
-- No bonus on zero-ticket play; integer tickets rounded down, bounded by wallet.
-- The exact tier ladder remains null until approved. One immutable bonus receipt
-- per settled Arcade attempt ensures later queries never recalculate it.
create function elf_resolution_private.settle(p_attempt uuid,p_actor uuid,p_base int,p_at timestamptz)
returns integer language plpgsql security definer set search_path='' as $$
declare cfg elf_resolution_private.config; n int; bps int; total int; prior int;
begin
 if p_base<=0 or not elf_resolution_private.running(p_at) then return p_base;end if;
 select total_tickets into prior from elf_resolution_private.ticket_receipts where attempt_id=p_attempt and player_id=p_actor;
 if found then return prior;end if;
 select * into cfg from elf_resolution_private.config where singleton;
 n:=elf_resolution_private.active_count(p_actor,cfg.season,p_at);
 if n<1 then return p_base;end if;
 bps:=elf_resolution_private.multiplier(p_actor,cfg.season,p_at);
 total:=greatest(p_base,least((p_base::bigint*bps/10000)::int,1000000-coalesce((select balance from elf_admin_private.snowball_wallets where player_id=p_actor),0)));
 insert into elf_resolution_private.ticket_receipts values(p_attempt,p_actor,p_at,p_base,total,n,bps,cfg.season);
 return total;
end $$;
create function elf_resolution_private.receipt(p_attempt uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce((select jsonb_build_object('resolution_bonus',jsonb_build_object('base_tickets',base_tickets,'bonus_tickets',total_tickets-base_tickets,'active_count',active_count,'multiplier_bps',multiplier_bps,'settled_at',settled_at)) from elf_resolution_private.ticket_receipts where attempt_id=p_attempt),'{}'::jsonb)
$$;
-- Insert hook AFTER weekly snowball calculation, so only the ticket amount changes.
-- The original central transaction retains its credit, leaderboard score, receipt,
-- idempotency and cap. Older receipts receive no added JSON property.
do $patch$
declare f text; old text; new text;
begin
 f:=pg_get_functiondef('elf_arcade_private.complete_ranked(elf_arcade_private.attempts,integer,jsonb,timestamptz,boolean)'::regprocedure);
 old:='insert into elf_arcade_private.receipts(attempt_id,player_id,awarded_at,uk_day,kind,amount)';
 new:='if not r.weekly_exclusive then n:=elf_resolution_private.settle(r.id,a,n,ts);end if; '||old;
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Arcade settlement hook no longer matches; review actual ledger';end if;
 execute replace(f,old,new);
 f:=pg_get_functiondef('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)'::regprocedure);
 old:='||elf_arcade_private.balance(r.player_id)';
 new:='||elf_resolution_private.receipt(r.id)||elf_arcade_private.balance(r.player_id)';
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Arcade receipt hook no longer matches; review actual receipt';end if;
 execute replace(f,old,new);
end $patch$;
revoke all on all functions in schema elf_resolution_private from public,anon,authenticated,service_role;
revoke all on function public.elf_resolutions_state(),public.elf_resolutions_choose(text[]) from public,anon,authenticated,service_role;
grant execute on function public.elf_resolutions_state(),public.elf_resolutions_choose(text[]) to authenticated;
commit;
