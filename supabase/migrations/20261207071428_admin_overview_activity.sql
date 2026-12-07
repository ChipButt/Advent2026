create or replace function elf_admin_private.overview_activity(p_players uuid[]) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare out jsonb;
begin
 perform elf_admin_private.require_admin();
 if coalesce(cardinality(p_players),0)>50 then raise exception 'Maximum 50 competitors'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'balance',r.balance,'thrown',r.thrown,'received',r.received,
 'outfits',(select count(*) from elf_admin_private.winter_outfits o where o.player_id=p.id),
 'awards_today',(select count(*) from elf_admin_private.winter_earned a where a.player_id=p.id and (a.earned_at at time zone 'Europe/London')::date=(now() at time zone 'Europe/London')::date),
 'awards_today_detail',coalesce((select jsonb_agg(jsonb_build_object('collection',a.collection,'milestone',a.milestone,'earned_at',a.earned_at) order by a.earned_at) from elf_admin_private.winter_earned a where a.player_id=p.id and (a.earned_at at time zone 'Europe/London')::date=(now() at time zone 'Europe/London')::date),'[]'::jsonb))), '[]'::jsonb)
 into out from public.profiles p left join elf_admin_private.snowball_player_report r on r.id=p.id where p.id=any(p_players);
 return out;
end $$;
create or replace function public.elf_admin_overview_activity(p_players uuid[]) returns jsonb language sql stable set search_path='' as $$ select elf_admin_private.overview_activity(p_players) $$;
revoke all on function elf_admin_private.overview_activity(uuid[]),public.elf_admin_overview_activity(uuid[]) from public,anon,authenticated;
grant execute on function elf_admin_private.overview_activity(uuid[]),public.elf_admin_overview_activity(uuid[]) to authenticated;
