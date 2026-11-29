-- Approved calendar order; execute only during the pre-release production setup.
-- Preserve publication and existing scoring direction per game, not per date.
-- Jigsaw points are higher-is-better. Do not publish previously unpublished games.
begin;
lock table public.events in share row exclusive mode;
lock table public.race_attempts in share row exclusive mode;
do $$
begin
 if exists (select 1 from public.race_attempts) then
   raise exception 'Existing event attempts: stop and review before reassigning calendar dates';
 end if;
 if (select count(*) from public.events) <> 24 then
   raise exception 'Expected 24 event rows';
 end if;
end $$;
with schedule(day,game_key) as (values
  (1, 'north-pole-pizzeria'),
  (2, 'jigsaw'),
  (3, 'tiny-ski-run'),
  (4, 'word-salad'),
  (5, 'santa-invaders'),
  (6, 'christmas-potion-sort'),
  (7, 'snowy-sweets'),
  (8, 'workshop-watch'),
  (9, 'christmas-dash'),
  (10, 'ice-links'),
  (11, 'snowball-knockdown'),
  (12, 'festive-blocks'),
  (13, 'santas-sorting-shift'),
  (14, 'fourfold'),
  (15, 'snowy-crossing'),
  (16, 'santas-arrow-escape'),
  (17, 'block-breaker'),
  (18, 'snow-shoveller'),
  (19, 'gift-bubble-shooter'),
  (20, 'santa-letter-sort'),
  (21, 'chimney-drop-in'),
  (22, 'present-stack'),
  (23, 'shift-in-maze'),
  (24, 'christmas-village-hunt')
), prior as (
 select game_key, bool_or(is_published) as is_published, bool_and(higher_is_better) as higher_is_better
 from public.events where game_key is not null group by game_key
)
update public.events e
set game_key=s.game_key,
    opens_on=make_date(2026,12,s.day),
    is_published=coalesce(p.is_published,false),
    higher_is_better=case when s.game_key='jigsaw' then true else coalesce(p.higher_is_better,true) end
from schedule s left join prior p on p.game_key=s.game_key
where e.day=s.day;
commit;
select day,game_key,opens_on,is_published,higher_is_better from public.events order by day;
