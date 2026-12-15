CREATE OR REPLACE FUNCTION elf_admin_private.winter_awards(a uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare m jsonb; begin
 insert into elf_admin_private.winter_placements(player_id,day,best_position) select a,day,position::integer from public.event_standings where player_id=a and position<=3 on conflict(player_id,day) do update set best_position=excluded.best_position where excluded.best_position<elf_admin_private.winter_placements.best_position;
 m:=elf_admin_private.winter_metrics(a)||elf_village_private.award_metrics(a);
 insert into elf_admin_private.winter_earned(player_id,collection,milestone)
 select a,c,n from (values ('events',array[5,10,15,20,24]),('fashion',array[1,3,5,10,15,20,25,30,40,50,75,100]),('practice',array[10,25,50,100,150,200]),('magnet',array[10,20,30,40,50,60,70,80,90,100,250,500]),('sniper',array[10,20,30,40,50,60,70,80,90,100,250,500]),('streak',array[3,5,7,14,20,24]),('podium',array[1,3,5,10,15]),('gold',array[1,3,5,10])) t(c,ns) cross join lateral unnest(ns) n where (m->>c)::integer>=n on conflict do nothing;
 insert into elf_admin_private.winter_earned(player_id,collection,milestone)
 select a,c,n from (values ('tree',array[5,15,30,50,100]),('house',array[5,15,30,50,100]),('social',array[10,25,50,100,250]),('spender',array[100,250,500,1000,2000]),('care',array[3,7,12,18,24]),('petfashion',array[5,15,30,50,100]),('explore',array[5,10,20,35,50])) t(c,ns) cross join lateral unnest(ns) n where (m->>c)::bigint>=n on conflict do nothing;
 insert into elf_admin_private.winter_earned(player_id,collection,milestone) select a,'firsts',value::integer from jsonb_array_elements_text(m->'firsts') where value::integer between 1 and 10 on conflict do nothing;
 return jsonb_build_object('metrics',m,'earned',coalesce((select jsonb_agg(jsonb_build_object('collection',collection,'milestone',milestone,'earned_at',earned_at,'shown_at',shown_at) order by collection,milestone) from elf_admin_private.winter_earned where player_id=a),'[]'::jsonb),'featured',(select jsonb_build_object('collection',collection,'milestone',milestone) from elf_admin_private.winter_featured where player_id=a));
end $function$
;
