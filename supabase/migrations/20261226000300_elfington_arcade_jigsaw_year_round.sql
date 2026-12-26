-- Arcade-only versioned art catalogue. Historical Elflympics picture IDs, assets,
-- score rows and validation routines remain untouched.
begin;
create or replace function elf_arcade_private.jigsaw_challenge() returns jsonb language sql volatile set search_path='' as $$
 select jsonb_build_object('version',2,'art_version','arcade-year-round-v1','grid',6,'picture',(array['arcade-01','arcade-02','arcade-03','arcade-04','arcade-05','arcade-06','arcade-07','arcade-08','arcade-09','arcade-10','arcade-11','arcade-12','arcade-13','arcade-14','arcade-15','arcade-16','arcade-17','arcade-18','arcade-19','arcade-20','arcade-21','arcade-22','arcade-23','arcade-24'])[1+floor(random()*24)::int],'seed',gen_random_uuid()::text,'tokens',(select jsonb_agg(gen_random_uuid()::text) from generate_series(1,36)))
$$;
create or replace function elf_arcade_private.jigsaw_validate(c jsonb,t jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare p jsonb;id int;rr int;cc int;x int;y int;used int[]:='{}';token text;
begin
 if (c->>'version')='2' then
  if c->>'art_version' is distinct from 'arcade-year-round-v1' or not coalesce(c->>'picture'=any(array['arcade-01','arcade-02','arcade-03','arcade-04','arcade-05','arcade-06','arcade-07','arcade-08','arcade-09','arcade-10','arcade-11','arcade-12','arcade-13','arcade-14','arcade-15','arcade-16','arcade-17','arcade-18','arcade-19','arcade-20','arcade-21','arcade-22','arcade-23','arcade-24']),false) or c->>'grid' is distinct from '6' or jsonb_typeof(c->'tokens') is distinct from 'array' or jsonb_array_length(c->'tokens')<>36 then return false;end if;
 elsif c->>'version' is distinct from '1' then return false;end if;
 if jsonb_array_length(t)<>36 then return false;end if;
 for p in select value from jsonb_array_elements(t) loop
  if jsonb_typeof(p) is distinct from 'array' or jsonb_array_length(p)<>5 or jsonb_typeof(p->0) is distinct from 'string' then return false;end if;
  token:=p->>0;
  if length(token)<>36 or not elf_arcade_private.valid_int(p->1,0,5) or not elf_arcade_private.valid_int(p->2,0,5) then return false;end if;
  if jsonb_typeof(p->3) is distinct from 'number' or jsonb_typeof(p->4) is distinct from 'number' or (p->>3)!~'^-?[0-9]{1,3}$' or (p->>4)!~'^-?[0-9]{1,3}$' then return false;end if;
  rr:=(p->>1)::int;cc:=(p->>2)::int;x:=(p->>3)::int;y:=(p->>4)::int;id:=rr*6+cc;
  if id=any(used) or c->'tokens'->>id is distinct from token or x*x+y*y>241*241 then return false;end if;
  used:=array_append(used,id);
 end loop;
 return cardinality(used)=36;
end $$;

revoke all on function elf_arcade_private.jigsaw_challenge(),elf_arcade_private.jigsaw_validate(jsonb,jsonb) from public,anon,authenticated,service_role;
-- Genuine new arcade display names are separate from historic event labels.
update elf_arcade_private.games set label=case id when 'christmas-dash' then 'Village Dash' when 'christmas-potion-sort' then 'Syrup Sort' when 'festive-blocks' then 'Block Fit' when 'santas-sorting-shift' then 'Sorting Shift' when 'santas-arrow-escape' then 'Arrow Escape' when 'gift-bubble-shooter' then 'Bubble Burst' when 'santa-letter-sort' then 'Letter Sort' when 'chimney-drop-in' then 'Tunnel Drop' when 'present-stack' then 'Parcel Stack' when 'christmas-village-hunt' then 'Village Hunt' else label end where id in ('christmas-dash','christmas-potion-sort','festive-blocks','santas-sorting-shift','santas-arrow-escape','gift-bubble-shooter','santa-letter-sort','chimney-drop-in','present-stack','christmas-village-hunt');
commit;
