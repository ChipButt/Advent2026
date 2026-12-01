-- Approved Elf Creator V5.4. Additive only; existing scores, accounts, and policies remain intact.
alter table public.profiles add column if not exists avatar_config jsonb;
alter table public.profiles add constraint profiles_avatar_config_valid check (
 avatar_config is null or (
 jsonb_typeof(avatar_config)='object'
 and avatar_config ?& array['skin','face','hair','hairColor','eyes','eyeColor','mouth','hat','hatColor','outfit','outfitColor','eyewear','facialHair','freckles','earrings','held','silhouette','lashes','lips','fullOutfit','fullColor','bottomColor','shoeColor','height','build','ear','trousers','boots','bg']
 and avatar_config - array['skin','face','hair','hairColor','eyes','eyeColor','mouth','hat','hatColor','outfit','outfitColor','eyewear','facialHair','freckles','earrings','held','silhouette','lashes','lips','fullOutfit','fullColor','bottomColor','shoeColor','height','build','ear','trousers','boots','bg'] = '{}'::jsonb
 and jsonb_typeof(avatar_config->'skin')='number' AND (avatar_config->>'skin') IN ('0','1','2','3','4','5','6','7')
  AND jsonb_typeof(avatar_config->'face')='number' AND (avatar_config->>'face') IN ('0','1','2','3')
  AND jsonb_typeof(avatar_config->'hair')='number' AND (avatar_config->>'hair') IN ('0','1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20','21','22','23')
  AND jsonb_typeof(avatar_config->'hairColor')='number' AND (avatar_config->>'hairColor') IN ('0','1','2','3','4','5','6','7')
  AND jsonb_typeof(avatar_config->'eyes')='number' AND (avatar_config->>'eyes') IN ('0','1','2','3','4','5')
  AND jsonb_typeof(avatar_config->'eyeColor')='number' AND (avatar_config->>'eyeColor') IN ('0','1','2','3','4','5')
  AND jsonb_typeof(avatar_config->'mouth')='number' AND (avatar_config->>'mouth') IN ('0','1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19')
  AND jsonb_typeof(avatar_config->'hat')='number' AND (avatar_config->>'hat') IN ('0','1','2','3','4','5','6','7','8')
  AND jsonb_typeof(avatar_config->'hatColor')='number' AND (avatar_config->>'hatColor') IN ('0','1','2','3','4','5','6')
  AND jsonb_typeof(avatar_config->'outfit')='number' AND (avatar_config->>'outfit') IN ('0','1','2','3','4','5','6','7','8','9','10','11')
  AND jsonb_typeof(avatar_config->'outfitColor')='number' AND (avatar_config->>'outfitColor') IN ('0','1','2','3','4','5','6')
  AND jsonb_typeof(avatar_config->'eyewear')='number' AND (avatar_config->>'eyewear') IN ('0','1','2','3','4','5')
  AND jsonb_typeof(avatar_config->'facialHair')='number' AND (avatar_config->>'facialHair') IN ('0','1','2','3','4')
  AND jsonb_typeof(avatar_config->'freckles')='number' AND (avatar_config->>'freckles') IN ('0','1','2')
  AND jsonb_typeof(avatar_config->'earrings')='number' AND (avatar_config->>'earrings') IN ('0','1','2','3','4')
  AND jsonb_typeof(avatar_config->'held')='number' AND (avatar_config->>'held') IN ('0','1','2','3','4','5')
  AND jsonb_typeof(avatar_config->'silhouette')='number' AND (avatar_config->>'silhouette') IN ('0','1','2')
  AND jsonb_typeof(avatar_config->'lashes')='number' AND (avatar_config->>'lashes') IN ('0','1','2')
  AND jsonb_typeof(avatar_config->'lips')='number' AND (avatar_config->>'lips') IN ('0','1','2','3')
  AND jsonb_typeof(avatar_config->'fullOutfit')='number' AND (avatar_config->>'fullOutfit') IN ('0','1','2','3','4','5')
  AND jsonb_typeof(avatar_config->'fullColor')='number' AND (avatar_config->>'fullColor') IN ('0','1','2','3','4','5','6')
  AND jsonb_typeof(avatar_config->'bottomColor')='number' AND (avatar_config->>'bottomColor') IN ('0','1','2','3','4','5','6','7','8','9')
  AND jsonb_typeof(avatar_config->'shoeColor')='number' AND (avatar_config->>'shoeColor') IN ('0','1','2','3','4','5','6','7','8')
  AND jsonb_typeof(avatar_config->'height')='number' AND (avatar_config->>'height') IN ('0','1','2','3','4')
  AND jsonb_typeof(avatar_config->'build')='number' AND (avatar_config->>'build') IN ('0','1','2','3','4')
  AND jsonb_typeof(avatar_config->'ear')='number' AND (avatar_config->>'ear') IN ('0','1','2','3')
  AND jsonb_typeof(avatar_config->'trousers')='number' AND (avatar_config->>'trousers') IN ('0','1','2','3','4','5','6','7','8','9')
  AND jsonb_typeof(avatar_config->'boots')='number' AND (avatar_config->>'boots') IN ('0','1','2','3','4','5')
  AND jsonb_typeof(avatar_config->'bg')='number' AND (avatar_config->>'bg') IN ('0','1','2','3','4','5','6','7')
 )
);
grant update (avatar_config) on public.profiles to authenticated;
-- Preserve existing standings calculations, grants and ownership. Only append portrait settings.
create or replace view public.event_standings as
with latest as (
 select distinct on (a.player_id,a.event_day) a.player_id,a.event_day,a.status,a.result,a.begun_at
 from public.race_attempts a order by a.player_id,a.event_day,a.begun_at desc,a.id desc
), ranked as (
 select l.event_day as day,l.player_id,p.display_name,l.result,
 rank() over(partition by l.event_day order by case when e.higher_is_better then l.result else null::numeric end desc nulls last,case when not e.higher_is_better then l.result else null::numeric end) as position,
 count(*) over(partition by l.event_day) as finishers
 from latest l join public.events e on e.day=l.event_day join public.profiles p on p.id=l.player_id
 where l.status='finished'
)
select day,player_id,display_name,result,position,
 case when finishers=1 then 100 else greatest(1,round(100::numeric-99::numeric*(position-1)::numeric/(finishers-1)::numeric)::integer) end as event_points,
 (select p.avatar_config from public.profiles p where p.id=ranked.player_id) as avatar_config
from ranked;
create or replace view public.overall_standings as
with sums as (
 select p.id as player_id,p.display_name,coalesce(sum(e.event_points),0)::integer as total_points,count(e.day)::integer as events_finished
 from public.profiles p left join public.event_standings e on e.player_id=p.id group by p.id,p.display_name
)
select player_id,display_name,total_points,events_finished,rank() over(order by total_points desc) as position,
 (select p.avatar_config from public.profiles p where p.id=sums.player_id) as avatar_config
from sums;
