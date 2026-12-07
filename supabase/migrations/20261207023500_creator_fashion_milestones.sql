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

create or replace function elf_admin_private.winter_awards(a uuid) returns jsonb language plpgsql security definer set search_path='' as $$ declare m jsonb; begin
 insert into elf_admin_private.winter_placements(player_id,day,best_position) select a,day,position::integer from public.event_standings where player_id=a and position<=3 on conflict(player_id,day) do update set best_position=least(elf_admin_private.winter_placements.best_position,excluded.best_position);
 m:=elf_admin_private.winter_metrics(a);
 insert into elf_admin_private.winter_earned(player_id,collection,milestone)
 select a,c,n from (values ('events',array[5,10,15,20,24]),('fashion',array[1,3,5,10,15,20,25]),('practice',array[10,25,50,100,150,200]),('magnet',array[10,20,30,40,50,60,70,80,90,100]),('sniper',array[10,20,30,40,50,60,70,80,90,100]),('streak',array[3,5,7,14,20,24]),('podium',array[1,3,5,10,15]),('gold',array[1,3,5,10])) t(c,ns) cross join lateral unnest(ns) n where (m->>c)::integer>=n on conflict do nothing;
 return jsonb_build_object('metrics',m,'earned',coalesce((select jsonb_agg(jsonb_build_object('collection',collection,'milestone',milestone,'earned_at',earned_at) order by collection,milestone) from elf_admin_private.winter_earned where player_id=a),'[]'::jsonb),'featured',(select jsonb_build_object('collection',collection,'milestone',milestone) from elf_admin_private.winter_featured where player_id=a));
end $$;
