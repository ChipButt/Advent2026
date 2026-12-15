-- Rotate on first access each UTC hour. UK hour boundaries coincide year round.
alter table elf_village_private.adoption_calendar add column if not exists rotation_hour timestamptz;

CREATE OR REPLACE FUNCTION elf_village_private.refill_adoptions()
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare slot timestamptz; n int; i int; s text; c text[]; e text[]:=array['natural','blue','brown','green','amber','grey','violet']; sizes text[]:=array['mini','small','regular','large','giant']; textures text[]; eye text; eye2 text; nm text; names text[]:=array['Flurry','Mistletoe','Pippin','Biscuit','Snowdrop','Juniper','Frost','Cocoa','Sprout','Twinkle','Pebble','Holly','Waffle','Noodle','Mochi','Cloud','Pudding','Crumpet','Pepper','Marshmallow']; species_list text[]:=array['husky','deer','penguin','fox','polar','owl','hare'];
begin
 perform pg_advisory_xact_lock(715,1);
 slot:=date_trunc('hour',clock_timestamp(),'UTC');
 if not exists(select 1 from elf_village_private.adoption_calendar where singleton and rotation_hour=slot) then
  delete from elf_village_private.adoption_residents r
   where not exists(select 1 from elf_village_private.companions c where c.resident_id=r.id);
  insert into elf_village_private.adoption_calendar(singleton,refreshed_on,rotation_hour)
   values(true,(slot at time zone 'Europe/London')::date,slot)
   on conflict(singleton) do update set refreshed_on=excluded.refreshed_on,rotation_hour=excluded.rotation_hour;
 end if;
 select greatest(0,10-count(*))::int into n from elf_village_private.adoption_residents r where not exists(select 1 from elf_village_private.companions o where o.resident_id=r.id);
 if n=0 then return;end if;
 for i in 1..n loop
  -- Prioritise species absent from the current selection before adding duplicates.
  select kind into s from unnest(species_list) as choices(kind)
   where not exists(select 1 from elf_village_private.adoption_residents r
    where r.species=kind and not exists(select 1 from elf_village_private.companions c where c.resident_id=r.id))
   order by random() limit 1;
  if s is null then s:=species_list[1+floor(random()*7)::int];end if;
  c:=case s when 'husky' then array['snow','ginger','charcoal','cream'] when 'deer' then array['chestnut','golden','snow','dark'] when 'penguin' then array['midnight','slate','cocoa','iceblue'] when 'fox' then array['silver','ginger','charcoal','cream'] when 'polar' then array['snow','cream','silver','cocoa'] when 'owl' then array['snow','silver','tawny','dusky'] else array['silver','cream','brown','charcoal'] end;
  textures:=case when s in ('owl','penguin') then array['natural','neat','fluffy'] else array['natural','neat','fluffy','shaggy'] end;
  eye:=e[1+floor(random()*7)::int];eye2:=case when random()<.18 then e[1+floor(random()*7)::int] else eye end;
  select candidate into nm from unnest(names || array['Bramble','Tinsel','Cinnamon','Maple','Puddle','Pickle','Toffee','Poppy','Fig','Pip','Clover','Robin','Chester','Nutmeg','Fable','Buttons','Smudge','Bumble','Truffle','Bean','Finch','Crispin','Patches','Puffin','Teddy','Skye','Bubbles','Hazel','Doodle','Muffin','Socks','Aspen','Whisper','Fern','Pancake','Dumpling','Oreo','Rolo','Fudge','Taffy','Nugget','Pesto','Porridge','Treacle','Pecan','Caramel','Tundra','Glacier','Sable','Puck','Nimbus','Solstice','Hush','Comet','Wren','Flicker','Ivy','Sorrel','Acorn','Birch']) candidate where not exists(select 1 from elf_village_private.adoption_residents r where lower(r.appearance->>'name')=lower(candidate)) order by random() limit 1;
  if nm is null then loop nm:='Flurry-'||substr(replace(gen_random_uuid()::text,'-',''),1,6); exit when not exists(select 1 from elf_village_private.adoption_residents r where lower(r.appearance->>'name')=lower(nm)); end loop; end if;
  insert into elf_village_private.adoption_residents(species,appearance) values(s,jsonb_build_object('name',nm,'size',sizes[1+floor(random()*5)::int],'coat',c[1+floor(random()*4)::int],'texture',textures[1+floor(random()*array_length(textures,1))::int],'eyeMode',case when eye=eye2 then 'both' else 'individual' end,'eyeL',eye,'eyeR',eye2,'lashes',case when random()<.35 then 'on' else 'off' end,'ears',(array['small','regular','large'])[1+floor(random()*3)::int],'neck','none','dress','none','eyewear','none','bodywear','none'));
 end loop;
end $function$
;