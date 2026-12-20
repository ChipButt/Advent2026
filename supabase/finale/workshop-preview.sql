-- Shared production finale endpoint. No score, gift or award records are modified.
create or replace function elf_admin_private.elf_workshop_finale_summary()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
 actor uuid;
 cutoff timestamptz := now();
 payload jsonb;
begin
 if auth.uid() is null then raise exception 'Sign in first' using errcode='42501'; end if;
 actor := elf_admin_private.winter_actor();
 -- Workshop-only preview: never install this endpoint in production.
 with ranked as materialized (
   select * from public.overall_standings where events_finished > 0
 ), eligible as materialized (
   select p.id, p.display_name, p.avatar_config from public.profiles p
   where elf_admin_private.moderation_eligible(p.id)
     and elf_admin_private.moderation_state(p.id)->>'status'='active'
 ), metrics as (
   select e.id, 'dedication'::text as kind, r.events_finished::bigint as value
   from eligible e join ranked r on r.player_id=e.id where r.events_finished=24
   union all
   select e.id, 'spirit', count(*) from eligible e join elf_village_private.player_gifts g on g.sender=e.id and g.created_at<cutoff group by e.id
   union all
   select e.id, 'snowball', count(*) from eligible e join elf_admin_private.snowball_shot_report s on s.sender=e.id and s.outcome='hit' and s.resolved_at<cutoff group by e.id
   union all
   select e.id, 'personal', count(*) from eligible e join elf_admin_private.winter_earned w on w.player_id=e.id and w.earned_at<cutoff group by e.id
 ), maxima as (select kind, max(value) value from metrics group by kind),
 winners as (
   select m.kind,m.value,e.id as player_id,e.display_name,e.avatar_config
   from metrics m join maxima x using(kind,value) join eligible e on e.id=m.id where m.value>0
 )
 select jsonb_build_object(
   'owner',actor,
   'medals',coalesce((select jsonb_agg(jsonb_build_object(
     'player_id',r.player_id,'position',r.position,'display_name',r.display_name,
     'total_points',r.total_points,'total_points_display',r.total_points_display,
     'events_finished',r.events_finished,'avatar_config',r.avatar_config,'team_flag',r.team_flag,
     'companion',case when c.player_id is null then null else jsonb_build_object('species',c.species,'appearance',c.appearance,'name',c.appearance->>'name') end
   ) order by r.position,r.display_name,r.player_id) from ranked r left join elf_village_private.companions c on c.player_id=r.player_id where r.position<=3),'[]'::jsonb),
   'awards',coalesce((select jsonb_agg(to_jsonb(w) order by w.kind,w.display_name,w.player_id) from winners w),'[]'::jsonb),
   'me',(select jsonb_build_object('display_name',p.display_name,'avatar_config',p.avatar_config,
    'team_flag',r.team_flag,'position',r.position,'total_points',coalesce(r.total_points,0),'total_points_display',coalesce(r.total_points_display,'0'),
    'events_finished',coalesce(r.events_finished,0),
    'podiums',(select count(*) from public.event_standings e where e.player_id=actor and e.position<=3),
    'personal_awards',(select count(*) from elf_admin_private.winter_earned w where w.player_id=actor and w.earned_at<cutoff))
    from public.profiles p left join ranked r on r.player_id=p.id where p.id=actor)
 ) into payload;
 return payload;
end $$;
revoke all on function elf_admin_private.elf_workshop_finale_summary() from public, anon, authenticated;
grant execute on function elf_admin_private.elf_workshop_finale_summary() to authenticated;
create or replace function public.elf_workshop_finale_summary() returns jsonb language sql stable security invoker set search_path='' as $$ select elf_admin_private.elf_workshop_finale_summary() $$;
revoke all on function public.elf_workshop_finale_summary() from public, anon, authenticated;
grant execute on function public.elf_workshop_finale_summary() to authenticated;
