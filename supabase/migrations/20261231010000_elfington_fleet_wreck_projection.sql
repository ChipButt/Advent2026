-- Only already-confirmed successful shots receive their visual wreck identity.
-- No validator, private game state, CPU selection, score or receipt is changed.
-- The projection safely reconstructs old in-progress hit appearance from the
-- authoritative private hit history. No unshot cells or enemy orientation leave SQL.
begin;
create or replace function elf_arcade_private.fleet_public(s jsonb)
returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object(
  'phase',s->>'phase',
  'own_fleet',s->'own_fleet',
  'own_shots',coalesce((
   select jsonb_agg(
    jsonb_build_object('cell',shot.value->'cell','hit',shot.value->'hit')
    || case when wreck.id is not null then jsonb_build_object('wreck_id',wreck.id) else '{}'::jsonb end
    order by shot.ord)
   from jsonb_array_elements(coalesce(s->'own_shots','[]'::jsonb)) with ordinality shot(value,ord)
   left join lateral (
    select (array['galleon','brig','schooner','sloop','rowboat'])[v.ord::int]
      || '-' || seg.ord::text as id
    from jsonb_array_elements(coalesce(s->'enemy_fleet','[]'::jsonb)) with ordinality v(value,ord)
    cross join lateral jsonb_array_elements(v.value) with ordinality seg(value,ord)
    where shot.value->'hit'='true'::jsonb and seg.value=shot.value->'cell'
      and v.ord between 1 and 5
      and seg.ord<= (array[5,4,3,3,2])[v.ord::int]
    limit 1
   ) wreck on true
  ),'[]'::jsonb),
  'enemy_shots',s->'enemy_shots',
  'enemy_sunk',s->'enemy_sunk','own_sunk',s->'own_sunk',
  'shots',jsonb_array_length(coalesce(s->'own_shots','[]'::jsonb)),
  'wreck_art_version',1
 )
$$;
revoke all on function elf_arcade_private.fleet_public(jsonb) from public,anon,authenticated,service_role;
commit;
