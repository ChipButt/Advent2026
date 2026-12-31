-- Presentation-only evidence detail for the selected owned-companion task.
-- Return only accepted action names, never resident or other-player identifiers.
begin;
create function elf_resolution_private.care_actions(p_actor uuid,p_season text,p_day date,p_from timestamptz,p_through timestamptz)
returns jsonb language sql stable security definer set search_path='' as $$
 with qualified as (
  select target,array_agg(distinct action order by action) as acts
  from elf_resolution_private.evidence
  where player_id=p_actor and season=p_season and uk_day=p_day and source_kind='own-care'
   and occurred_at>=p_from and occurred_at<=p_through
   and target is not null and action in ('pet','eat','play')
  group by target
 ), best as (select acts from qualified order by cardinality(acts) desc,target::text limit 1)
 select coalesce((select to_jsonb(acts) from best),'[]'::jsonb)
$$;
revoke all on function elf_resolution_private.care_actions(uuid,text,date,timestamptz,timestamptz) from public,anon,authenticated,service_role;
do $patch$
declare f text;old text:='''progress'',least(c.threshold,elf_resolution_private.progress(p_actor,cfg.season,c.key,day,sel.chosen_at,p_at)),';
begin
 f:=pg_get_functiondef('elf_resolution_private.state_for(uuid,timestamptz)'::regprocedure);
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Resolution detail state anchor changed';end if;
 execute replace(f,old,old||'''actions_completed'',case when c.key=''own-companion-care'' then elf_resolution_private.care_actions(p_actor,cfg.season,day,sel.chosen_at,p_at) else null end,');
end $patch$;
commit;
