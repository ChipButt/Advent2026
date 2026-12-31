-- A completed water-cooler simulation is an in-app action, not evidence of
-- drinking water in real life. The client never asserts a sensor measurement.
begin;
alter table elf_resolution_private.catalog drop constraint catalog_evidence_kind_check;
alter table elf_resolution_private.catalog add constraint catalog_evidence_kind_check check(evidence_kind in ('visit','own-care','gift','shot','guest-care','wellness','gym','sauna','kitchen','new-visit','gym-run','gym-lift','hydration'));
insert into elf_resolution_private.catalog(key,title,evidence_kind,metric,ready) values
 ('hydration-water','Drink more water','hydration','count',true);
do $patch$
declare f text;old text:='(p_kind=''kitchen'' and p_action=''recipe'' and p_target is null)) then return;end if;';
begin
 f:=pg_get_functiondef('elf_resolution_private.record_at(uuid,text,text,text,uuid,timestamptz)'::regprocedure);
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Hydration evidence receiver changed';end if;
 execute replace(f,old,'(p_kind=''kitchen'' and p_action=''recipe'' and p_target is null) or (p_kind=''hydration'' and p_action=''water'' and p_target is null)) then return;end if;');
end $patch$;
create table elf_resolution_private.hydration_sessions(
 id uuid primary key default gen_random_uuid(),player_id uuid not null references public.profiles(id) on delete cascade,
 season text not null,uk_day date not null,started_at timestamptz not null,finished_at timestamptz,
 status text not null default 'active' check(status in ('active','complete','closed')),
 check(status<>'complete' or (finished_at>=started_at+interval '8 seconds' and finished_at<=started_at+interval '120 seconds'))
);
create unique index resolution_hydration_active on elf_resolution_private.hydration_sessions(player_id) where status='active';
create index resolution_hydration_daily on elf_resolution_private.hydration_sessions(player_id,uk_day);
alter table elf_resolution_private.hydration_sessions enable row level security;
revoke all on elf_resolution_private.hydration_sessions from public,anon,authenticated,service_role;

create function elf_resolution_private.hydration_start_at(p_actor uuid,p_at timestamptz)
returns jsonb language plpgsql security definer set search_path='' as $$
declare id uuid;
begin
 if p_actor is null then return jsonb_build_object('accepted',false,'reason','unavailable');end if;
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));
 if not elf_resolution_private.wellness_available(p_actor,'hydration',p_at) then return jsonb_build_object('accepted',false,'reason','unavailable');end if;
 if (select count(*) from elf_resolution_private.hydration_sessions where player_id=p_actor and uk_day=(p_at at time zone 'Europe/London')::date)>=120 then return jsonb_build_object('accepted',false,'reason','session-limit');end if;
 update elf_resolution_private.wellness_sessions set status='closed' where player_id=p_actor and status='active';
 update elf_resolution_private.kitchen_sessions set status='closed',trace='[]' where player_id=p_actor and status='active';
 update elf_resolution_private.hydration_sessions set status='closed' where player_id=p_actor and status='active';
 insert into elf_resolution_private.hydration_sessions(player_id,season,uk_day,started_at)
 select p_actor,season,(p_at at time zone 'Europe/London')::date,p_at from elf_resolution_private.config where singleton
 returning hydration_sessions.id into id;
 return jsonb_build_object('accepted',true,'session_id',id);
end $$;

create function elf_resolution_private.hydration_finish_at(p_actor uuid,p_id uuid,p_op text,p_at timestamptz)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s elf_resolution_private.hydration_sessions; newly boolean;
begin
 if p_actor is null or p_id is null or p_op is null or p_op not in ('finish','cancel') then return jsonb_build_object('accepted',false,'reason','invalid');end if;
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));
 select * into s from elf_resolution_private.hydration_sessions where id=p_id and player_id=p_actor;
 if not found then return jsonb_build_object('accepted',false,'reason','unknown');end if;
 if s.status='complete' then return jsonb_build_object('accepted',true,'complete',true,'newly_complete',false);end if;
 if s.status<>'active' then return jsonb_build_object('accepted',false,'reason','closed');end if;
 if p_op='cancel' then update elf_resolution_private.hydration_sessions set status='closed' where id=p_id;return jsonb_build_object('accepted',true,'complete',false);end if;
 if not elf_resolution_private.wellness_available(p_actor,'hydration',p_at) or s.season<>(select season from elf_resolution_private.config where singleton)
  or s.uk_day<>(p_at at time zone 'Europe/London')::date or p_at<s.started_at+interval '8 seconds' or p_at>s.started_at+interval '120 seconds' then
  update elf_resolution_private.hydration_sessions set status='closed' where id=p_id;
  return jsonb_build_object('accepted',false,'reason','invalid-proof');
 end if;
 update elf_resolution_private.hydration_sessions set status='complete',finished_at=p_at where id=p_id;
 perform elf_resolution_private.record_at(p_actor,'hydration',p_id::text,'water',null,p_at);
 select exists(select 1 from elf_resolution_private.completions c where c.player_id=p_actor and c.season=s.season and c.key='hydration-water' and c.uk_day=s.uk_day and c.completed_at=p_at) into newly;
 return jsonb_build_object('accepted',true,'complete',true,'newly_complete',newly);
end $$;
create function public.elf_hydration_start()
returns jsonb language sql security definer set search_path='' as $$
 select elf_resolution_private.hydration_start_at(elf_arcade_private.actor(),clock_timestamp())
$$;
create function public.elf_hydration_finish(p_id uuid,p_op text)
returns jsonb language sql security definer set search_path='' as $$
 select elf_resolution_private.hydration_finish_at(elf_arcade_private.actor(),p_id,p_op,clock_timestamp())
$$;

-- Starting another Wellness activity closes hydration, just as those sessions
-- already close one another. No concurrent activity can grant multiple credits.
do $patch$
declare f text;old text:='update elf_resolution_private.wellness_sessions set status=''closed'' where player_id=p_actor and status=''active'';';
begin
 f:=pg_get_functiondef('elf_resolution_private.wellness_start_at(uuid,text,timestamptz)'::regprocedure);
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Hydration Wellness start anchor changed';end if;
 execute replace(f,old,'update elf_resolution_private.hydration_sessions set status=''closed'' where player_id=p_actor and status=''active''; '||old);
 f:=pg_get_functiondef('elf_resolution_private.kitchen_start_at(uuid,text,text,text,int[],timestamptz)'::regprocedure);
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Hydration Kitchen start anchor changed';end if;
 execute replace(f,old,'update elf_resolution_private.hydration_sessions set status=''closed'' where player_id=p_actor and status=''active''; '||old);
end $patch$;
revoke all on function elf_resolution_private.hydration_start_at(uuid,timestamptz),elf_resolution_private.hydration_finish_at(uuid,uuid,text,timestamptz),public.elf_hydration_start(),public.elf_hydration_finish(uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.elf_hydration_start(),public.elf_hydration_finish(uuid,text) to authenticated;
commit;
