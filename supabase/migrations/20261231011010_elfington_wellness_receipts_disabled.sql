-- Private Wellness evidence candidate. No production activation or threshold selection.
begin;
alter table elf_resolution_private.catalog drop constraint catalog_evidence_kind_check;
alter table elf_resolution_private.catalog add constraint catalog_evidence_kind_check check(evidence_kind in ('visit','own-care','gift','shot','guest-care','wellness','gym','sauna','kitchen'));
insert into elf_resolution_private.catalog(key,title,evidence_kind,metric,ready)
 values ('gym-workout','Get a little fitter','gym','count',false),
 ('sauna-relax','Make some time for myself','sauna','count',false),
 ('kitchen-recipe','Eat healthier','kitchen','count',false);
-- Existing receiver remains inaccessible to clients. Only validated terminal
-- Wellness sessions below may produce these kinds.
do $$
declare f text;
begin
 f:=pg_get_functiondef('elf_resolution_private.record_at(uuid,text,text,text,uuid,timestamptz)'::regprocedure);
 if strpos(f,'and p_actor<>p_target)) then return;end if;')=0 then raise exception 'Resolution receiver changed';end if;
 f:=replace(f,'and p_actor<>p_target)) then return;end if;',
 'and p_actor<>p_target) or (p_kind=''gym'' and p_action in (''run'',''lift'',''jump'') and p_target is null) or (p_kind=''sauna'' and p_action=''relax'' and p_target is null)) then return;end if;');
 execute f;
end $$;
create table elf_resolution_private.wellness_sessions(
 id uuid primary key default gen_random_uuid(),
 player_id uuid not null references public.profiles(id) on delete cascade,
 season text not null, kind text not null check(kind in ('gym','sauna')),
 activity text not null check(activity in ('run','lift','jump','relax')),
 uk_day date not null, started_at timestamptz not null, checked_at timestamptz not null,
 last_seq int not null default 0 check(last_seq>=0),
 count int not null default 0 check(count>=0),
 active_ms int not null default 0 check(active_ms>=0),
 last_event_ms int not null default -10000,
 status text not null default 'active' check(status in ('active','closed','complete')),
 check((kind='sauna')=(activity='relax'))
);
alter table elf_resolution_private.wellness_sessions enable row level security;
revoke all on elf_resolution_private.wellness_sessions from public,anon,authenticated,service_role;
create index wellness_actor_day on elf_resolution_private.wellness_sessions(player_id,uk_day);
create unique index wellness_one_active on elf_resolution_private.wellness_sessions(player_id) where status='active';

create function elf_resolution_private.wellness_available(p_actor uuid,p_kind text,p_at timestamptz)
returns boolean language sql stable security definer set search_path='' as $$
 select elf_resolution_private.running(p_at) and exists(
 select 1 from elf_resolution_private.config cfg
 join elf_resolution_private.selections s on s.season=cfg.season and s.player_id=p_actor
 join elf_resolution_private.catalog c on c.key=any(s.keys)
 where cfg.singleton and c.evidence_kind=p_kind and c.eligible and c.ready and c.threshold=1
 and s.chosen_at<=p_at
 and not exists(select 1 from elf_resolution_private.completions x where x.player_id=p_actor and x.season=cfg.season and x.key=c.key and x.uk_day=(p_at at time zone 'Europe/London')::date))
$$;
create function elf_resolution_private.wellness_start_at(p_actor uuid,p_activity text,p_at timestamptz)
returns jsonb language plpgsql security definer set search_path='' as $$
declare k text; id uuid;
begin
 if p_activity is null or p_activity not in ('run','lift','jump','relax') then return jsonb_build_object('accepted',false,'reason','unsupported');end if;
 k:=case when p_activity='relax' then 'sauna' else 'gym' end;
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));
 if p_actor is null or not elf_resolution_private.wellness_available(p_actor,k,p_at) then
 return jsonb_build_object('accepted',false,'reason','unavailable');end if;
 if (select count(*) from elf_resolution_private.wellness_sessions where player_id=p_actor and uk_day=(p_at at time zone 'Europe/London')::date)>=120 then return jsonb_build_object('accepted',false,'reason','session-limit');end if;
 update elf_resolution_private.wellness_sessions set status='closed' where player_id=p_actor and status='active';
 insert into elf_resolution_private.wellness_sessions(player_id,season,kind,activity,uk_day,started_at,checked_at)
 select p_actor,season,k,p_activity,(p_at at time zone 'Europe/London')::date,p_at,p_at from elf_resolution_private.config where singleton
 returning wellness_sessions.id into id;
 return jsonb_build_object('accepted',true,'session_id',id);
end $$;
-- Only internal test fixture can provide p_at. Public endpoints use server clock.
-- Each tick proves a timely checkpoint, with a bounded array of accepted input
-- offsets since session start. Inputs cannot come from a future time or batch.
-- This is rate-limited evidence, not an attestation of human interaction.
create function elf_resolution_private.wellness_step_at(p_actor uuid,p_id uuid,p_seq int,p_events int[],p_op text,p_at timestamptz)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s elf_resolution_private.wellness_sessions; elapsed int; gap int; last_ms int; n int; t int; spacing int; goal int; terminal boolean:=false; bad boolean:=false;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));
 select * into s from elf_resolution_private.wellness_sessions where id=p_id and player_id=p_actor;
 if not found then return jsonb_build_object('accepted',false,'reason','unknown');end if;
 if s.status='complete' then return jsonb_build_object('accepted',true,'complete',true,'count',s.count,'active_ms',s.active_ms);end if;
 if s.status<>'active' then return jsonb_build_object('accepted',false,'reason','closed');end if;
 if p_op='cancel' then update elf_resolution_private.wellness_sessions set status='closed' where id=p_id; return jsonb_build_object('accepted',true,'complete',false);end if;
 if p_seq=s.last_seq then return jsonb_build_object('accepted',true,'complete',false,'count',s.count,'active_ms',s.active_ms);end if;
 if not elf_resolution_private.wellness_available(p_actor,s.kind,p_at) or s.season<>(select season from elf_resolution_private.config where singleton) or s.uk_day<>(p_at at time zone 'Europe/London')::date
 or p_seq is distinct from s.last_seq+1 or p_op is null or (p_op is distinct from 'tick' and not (s.kind='sauna' and p_op='finish')) or p_events is null or cardinality(p_events)>40 or array_position(p_events,null) is not null then bad:=true;end if;
 if p_at<s.started_at or p_at>s.started_at+interval '15 minutes' then update elf_resolution_private.wellness_sessions set status='closed' where id=p_id;return jsonb_build_object('accepted',false,'reason','expired');end if;
 gap:=floor(extract(epoch from (p_at-s.checked_at))*1000)::int;
 elapsed:=floor(extract(epoch from (p_at-s.started_at))*1000)::int;
 if gap<100 or gap>6500 or elapsed>900000 then bad:=true;end if;
 last_ms:=s.last_event_ms;n:=s.count;
 if s.kind='sauna' then
  if cardinality(p_events)<>0 then bad:=true;end if;
  terminal:=p_op='finish' and s.active_ms+gap>=60000;
 else
  goal:=case s.activity when 'run' then 200 when 'lift' then 100 else 22 end;
  spacing:=case s.activity when 'run' then 150 when 'lift' then 250 else 1400 end;
  foreach t in array p_events loop
   if t<0 or t>elapsed or t<elapsed-gap-2000 or t-last_ms<spacing
    or (s.activity='jump' and n=0 and t<1400) or (s.activity='lift' and n>0 and n%10=0 and t-last_ms<420) or (s.activity='lift' and n%10=9 and t-last_ms<460) or n>=goal then bad:=true;end if;
   last_ms:=t;n:=n+1;
  end loop;
  terminal:=n=goal;
 end if;
 if bad then update elf_resolution_private.wellness_sessions set status='closed' where id=p_id;return jsonb_build_object('accepted',false,'reason','invalid-proof');end if;
 update elf_resolution_private.wellness_sessions set checked_at=p_at,last_seq=p_seq,last_event_ms=last_ms,count=n,active_ms=s.active_ms+gap,status=case when terminal then 'complete' else 'active' end where id=p_id;
 if terminal then perform elf_resolution_private.record_at(p_actor,s.kind,p_id::text,s.activity,null,p_at);end if;
 return jsonb_build_object('accepted',true,'complete',terminal,'count',n,'active_ms',s.active_ms+gap);
end $$;
create function public.elf_wellness_start(p_activity text)
returns jsonb language sql security definer set search_path='' as $$
 select elf_resolution_private.wellness_start_at(elf_arcade_private.actor(),p_activity,clock_timestamp())
$$;
create function public.elf_wellness_step(p_session_id uuid,p_seq int,p_events int[],p_op text)
returns jsonb language sql security definer set search_path='' as $$
 select elf_resolution_private.wellness_step_at(elf_arcade_private.actor(),p_session_id,p_seq,p_events,p_op,clock_timestamp())
$$;
revoke all on function elf_resolution_private.wellness_available(uuid,text,timestamptz),elf_resolution_private.wellness_start_at(uuid,text,timestamptz),elf_resolution_private.wellness_step_at(uuid,uuid,int,int[],text,timestamptz),public.elf_wellness_start(text),public.elf_wellness_step(uuid,int,int[],text) from public,anon,authenticated,service_role;
grant execute on function public.elf_wellness_start(text),public.elf_wellness_step(uuid,int,int[],text) to authenticated;
commit;
