-- Approved specific exercise goals, one credited resolution per workout.
begin;
alter table elf_resolution_private.catalog drop constraint catalog_evidence_kind_check;
alter table elf_resolution_private.catalog add constraint catalog_evidence_kind_check check(evidence_kind in ('visit','own-care','gift','shot','guest-care','wellness','gym','sauna','kitchen','new-visit','gym-run','gym-lift'));
insert into elf_resolution_private.catalog(key,title,evidence_kind,metric,ready) values
 ('gym-stamina','Improve my stamina','gym-run','count',true),
 ('gym-strength','Improve my strength','gym-lift','count',true);
create or replace function elf_resolution_private.record_at(p_actor uuid,p_kind text,p_id text,p_action text,p_target uuid,p_at timestamptz)
returns void language plpgsql security definer set search_path='' as $$
declare cfg elf_resolution_private.config; sel elf_resolution_private.selections; c elf_resolution_private.catalog; d date:=(p_at at time zone 'Europe/London')::date;
begin
 if p_actor is null or not elf_resolution_private.running(p_at) then return;end if;
 -- Only the existing validated visit, gift, owned companion, and spent-ammo hooks call this.
 if not ((p_kind='visit' and p_action='visit' and p_target is not null and p_actor<>p_target)
  or (p_kind='own-care' and p_action in ('pet','eat','play') and p_target is not null)
  or (p_kind='gift' and p_action='sent' and p_target is not null and p_actor<>p_target)
  or (p_kind='new-visit' and p_action='visit' and p_target is not null and p_actor<>p_target)
  or (p_kind='guest-care' and p_action in ('pet','eat','play') and p_target is not null and p_actor<>p_target)
  or (p_kind='shot' and p_action in ('hit','miss') and p_target is not null and p_actor<>p_target) or (p_kind='gym' and p_action in ('run','lift','jump') and p_target is null) or (p_kind='sauna' and p_action='relax' and p_target is null) or (p_kind='kitchen' and p_action='recipe' and p_target is null)) then return;end if;
 select * into cfg from elf_resolution_private.config where singleton;
 select * into sel from elf_resolution_private.selections where player_id=p_actor and season=cfg.season;
 if not found or p_at<sel.chosen_at then return;end if;
 -- Existing producers already hold the same actor advisory lock. Reserve one
 -- destination per physical workout. Specific selected incomplete goals take
 -- priority, then a later separate workout can satisfy the general goal.
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));
 if p_kind='gym' then
  if exists(select 1 from elf_resolution_private.evidence where player_id=p_actor and season=cfg.season and source_id=p_id and source_kind in ('gym','gym-run','gym-lift')) then return;end if;
  select cat.evidence_kind into p_kind from elf_resolution_private.catalog cat
   where cat.key=any(sel.keys) and cat.eligible and cat.ready and cat.threshold=1
     and cat.evidence_kind in ('gym',case p_action when 'run' then 'gym-run' when 'lift' then 'gym-lift' else 'gym' end)
     and not exists(select 1 from elf_resolution_private.completions x where x.player_id=p_actor and x.season=cfg.season and x.key=cat.key and x.uk_day=d)
   order by (cat.evidence_kind<>'gym') desc,cat.key limit 1;
  if not found then return;end if;
 end if;
 if not exists(select 1 from elf_resolution_private.catalog where key=any(sel.keys) and eligible and ready and evidence_kind=p_kind) then return;end if;
 insert into elf_resolution_private.evidence values(p_actor,cfg.season,p_kind,p_id,p_action,p_target,p_at,d) on conflict do nothing;
 if not found then return;end if;
 for c in select * from elf_resolution_private.catalog where key=any(sel.keys) and eligible and ready and evidence_kind=p_kind loop
  if elf_resolution_private.progress(p_actor,cfg.season,c.key,d,sel.chosen_at,p_at)>=c.threshold then
   insert into elf_resolution_private.completions values(p_actor,cfg.season,c.key,d,p_at,p_at+interval '2 hours') on conflict do nothing;
  end if;
 end loop;
end $$;


create function elf_resolution_private.wellness_station_available(p_actor uuid,p_kind text,p_activity text,p_at timestamptz)
returns boolean language sql stable security definer set search_path='' as $$
 select case when p_kind<>'gym' then elf_resolution_private.wellness_available(p_actor,p_kind,p_at) else
 elf_resolution_private.running(p_at) and exists(
 select 1 from elf_resolution_private.config cfg
 join elf_resolution_private.selections s on s.season=cfg.season and s.player_id=p_actor
 join elf_resolution_private.catalog c on c.key=any(s.keys)
 where cfg.singleton and c.evidence_kind in ('gym',case p_activity when 'run' then 'gym-run' when 'lift' then 'gym-lift' else 'gym' end)
 and c.eligible and c.ready and c.threshold=1 and s.chosen_at<=p_at
 and not exists(select 1 from elf_resolution_private.completions x where x.player_id=p_actor and x.season=cfg.season and x.key=c.key and x.uk_day=(p_at at time zone 'Europe/London')::date)) end
$$;
do $patch$
declare f text;old text;
begin
 f:=pg_get_functiondef('elf_resolution_private.wellness_start_at(uuid,text,timestamptz)'::regprocedure);old:='elf_resolution_private.wellness_available(p_actor,k,p_at)';
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Wellness start availability anchor changed';end if;
 execute replace(f,old,'elf_resolution_private.wellness_station_available(p_actor,k,p_activity,p_at)');
 f:=pg_get_functiondef('elf_resolution_private.wellness_step_at(uuid,uuid,int,int[],text,timestamptz)'::regprocedure);old:='elf_resolution_private.wellness_available(p_actor,s.kind,p_at)';
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Wellness step availability anchor changed';end if;
 execute replace(f,old,'elf_resolution_private.wellness_station_available(p_actor,s.kind,s.activity,p_at)');
end $patch$;
revoke all on function elf_resolution_private.wellness_station_available(uuid,text,text,timestamptz) from public,anon,authenticated,service_role;
commit;
