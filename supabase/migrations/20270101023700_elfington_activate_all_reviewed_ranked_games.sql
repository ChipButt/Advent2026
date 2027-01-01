-- Promote exactly the reviewed Workshop catalogue to production.
-- All gameplay validators, reward settings, old attempts and scores are untouched.
begin;
create or replace function elf_arcade_private.official_arcade_open_at(t timestamptz)
returns boolean language sql immutable set search_path='' as $$
 select t>='2027-01-01 06:00:00+00'::timestamptz
$$;
with approved(id,validator) as (values
  ('block-breaker','block-breaker-replay-v2'),
  ('chimney-drop-in','chimney-endurance-replay-v2'),
  ('christmas-dash','dash-endurance-replay-v3'),
  ('christmas-potion-sort','potion-sort-endurance-v4'),
  ('christmas-village-hunt','village-endurance-replay-v2'),
  ('connect-four','connect-four-v1'),
  ('festive-blocks','block-fit-endurance-v2'),
  ('fleet-battle','fleet-v1'),
  ('fourfold','fourfold-v1'),
  ('gift-bubble-shooter','bubble-replay-v3'),
  ('ice-links','ice-endurance-replay-v2'),
  ('jigsaw','jigsaw-v1'),
  ('mahjong','mahjong-v1'),
  ('north-pole-pizzeria','cookie-co-replay-v1'),
  ('present-stack','stack-replay-v1'),
  ('santa-invaders','invaders-replay-v4'),
  ('santa-letter-sort','letter-sort-v1'),
  ('santas-arrow-escape','arrow-endurance-replay-v2'),
  ('santas-sorting-shift','sorting-shift-replay-v2'),
  ('shift-in-maze','shift-maze-v1'),
  ('snow-shoveller','snow-campaign-replay-v2'),
  ('snowball-knockdown','knockdown-endurance-replay-v2'),
  ('snowy-crossing','crossing-endurance-replay-v2'),
  ('snowy-sweets','sweets-endurance-replay-v2'),
  ('solitaire','solitaire-v1'),
  ('star-battle','star-endurance-replay-v2'),
  ('tiny-ski-run','ski-endurance-replay-v2'),
  ('word-salad','word-salad-v1'),
  ('word-tiles','word-tiles-ai-v2'),
  ('workshop-watch','workshop-watch-endurance-v2')
)
update elf_arcade_private.games g set ranked_enabled=true
from approved a where g.id=a.id and g.validator=a.validator and g.active;
do $$ begin
 if (select count(*) from elf_arcade_private.games where elf_arcade_private.game_ranked(games))<>30 then
  raise exception 'Expected exactly 30 reviewed ranked arcade games';
 end if;
 if exists (select 1 from (values
  ('block-breaker','block-breaker-replay-v2'),
  ('chimney-drop-in','chimney-endurance-replay-v2'),
  ('christmas-dash','dash-endurance-replay-v3'),
  ('christmas-potion-sort','potion-sort-endurance-v4'),
  ('christmas-village-hunt','village-endurance-replay-v2'),
  ('connect-four','connect-four-v1'),
  ('festive-blocks','block-fit-endurance-v2'),
  ('fleet-battle','fleet-v1'),
  ('fourfold','fourfold-v1'),
  ('gift-bubble-shooter','bubble-replay-v3'),
  ('ice-links','ice-endurance-replay-v2'),
  ('jigsaw','jigsaw-v1'),
  ('mahjong','mahjong-v1'),
  ('north-pole-pizzeria','cookie-co-replay-v1'),
  ('present-stack','stack-replay-v1'),
  ('santa-invaders','invaders-replay-v4'),
  ('santa-letter-sort','letter-sort-v1'),
  ('santas-arrow-escape','arrow-endurance-replay-v2'),
  ('santas-sorting-shift','sorting-shift-replay-v2'),
  ('shift-in-maze','shift-maze-v1'),
  ('snow-shoveller','snow-campaign-replay-v2'),
  ('snowball-knockdown','knockdown-endurance-replay-v2'),
  ('snowy-crossing','crossing-endurance-replay-v2'),
  ('snowy-sweets','sweets-endurance-replay-v2'),
  ('solitaire','solitaire-v1'),
  ('star-battle','star-endurance-replay-v2'),
  ('tiny-ski-run','ski-endurance-replay-v2'),
  ('word-salad','word-salad-v1'),
  ('word-tiles','word-tiles-ai-v2'),
  ('workshop-watch','workshop-watch-endurance-v2')
 ) a(id,validator) left join elf_arcade_private.games g on g.id=a.id and g.validator=a.validator
 where g.id is null or not elf_arcade_private.game_ranked(g)) then
  raise exception 'Approved Arcade catalogue does not match reviewed validator roster';
 end if;
end $$;
-- Align the catalogue's advertised opening time with its real gate.
do $schedule$ declare d text:=pg_get_functiondef('public.elf_arcade_catalog()'::regprocedure); old text:=$o$'opens_at','2027-01-01T00:00:00Z'$o$;
begin
 if (length(d)-length(replace(d,old,'')))/length(old)<>1 then raise exception 'Arcade opening metadata prerequisite differs';end if;
 execute replace(d,old,$n$'opens_at','2027-01-01T06:00:00Z'$n$);
end $schedule$;
commit;
