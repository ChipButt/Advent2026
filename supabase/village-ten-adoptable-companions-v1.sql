CREATE OR REPLACE FUNCTION elf_village_private.refill_adoptions()
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare today date:=(now() at time zone 'Europe/London')::date; n int; i int; s text; c text[]; e text[]:=array['natural','blue','brown','green','amber','grey','violet']; sizes text[]:=array['mini','small','regular','large','giant']; textures text[]; eye text; eye2 text; nm text; names text[]:=array['Flurry','Mistletoe','Pippin','Biscuit','Snowdrop','Juniper','Frost','Cocoa','Sprout','Twinkle','Pebble','Holly','Waffle','Noodle','Mochi','Cloud','Pudding','Crumpet','Pepper','Marshmallow']; species_list text[]:=array['husky','deer','penguin','fox','polar','owl','hare'];
begin
 perform pg_advisory_xact_lock(715,1);
 select greatest(0,10-count(*))::int into n from elf_village_private.adoption_residents r where not exists(select 1 from elf_village_private.companions o where o.resident_id=r.id);
 if n=0 then return;end if;
 for i in 1..n loop
  s:=case when not exists(select 1 from elf_village_private.adoption_calendar) then species_list[1+((i-1)%7)] else species_list[1+floor(random()*7)::int] end;
  c:=case s when 'husky' then array['snow','ginger','charcoal','cream'] when 'deer' then array['chestnut','golden','snow','dark'] when 'penguin' then array['midnight','slate','cocoa','iceblue'] when 'fox' then array['silver','ginger','charcoal','cream'] when 'polar' then array['snow','cream','silver','cocoa'] when 'owl' then array['snow','silver','tawny','dusky'] else array['silver','cream','brown','charcoal'] end;
  textures:=case when s in ('owl','penguin') then array['natural','neat','fluffy'] else array['natural','neat','fluffy','shaggy'] end;
  eye:=e[1+floor(random()*7)::int];eye2:=case when random()<.18 then e[1+floor(random()*7)::int] else eye end;
  select candidate into nm from unnest(names || array['Bramble','Tinsel','Cinnamon','Maple','Puddle','Pickle','Toffee','Poppy','Fig','Pip','Clover','Robin','Chester','Nutmeg','Fable','Buttons','Smudge','Bumble','Truffle','Bean','Finch','Crispin','Patches','Puffin','Teddy','Skye','Bubbles','Hazel','Doodle','Muffin','Socks','Aspen','Whisper','Fern','Pancake','Dumpling','Oreo','Rolo','Fudge','Taffy','Nugget','Pesto','Porridge','Treacle','Pecan','Caramel','Tundra','Glacier','Sable','Puck','Nimbus','Solstice','Hush','Comet','Wren','Flicker','Ivy','Sorrel','Acorn','Birch']) candidate where not exists(select 1 from elf_village_private.adoption_residents r where lower(r.appearance->>'name')=lower(candidate)) order by random() limit 1;
  if nm is null then loop nm:='Flurry-'||substr(replace(gen_random_uuid()::text,'-',''),1,6); exit when not exists(select 1 from elf_village_private.adoption_residents r where lower(r.appearance->>'name')=lower(nm)); end loop; end if;
  insert into elf_village_private.adoption_residents(species,appearance) values(s,jsonb_build_object('name',nm,'size',sizes[1+floor(random()*5)::int],'coat',c[1+floor(random()*4)::int],'texture',textures[1+floor(random()*array_length(textures,1))::int],'eyeMode',case when eye=eye2 then 'both' else 'individual' end,'eyeL',eye,'eyeR',eye2,'lashes',case when random()<.35 then 'on' else 'off' end,'ears',(array['small','regular','large'])[1+floor(random()*3)::int],'neck','none','dress','none','eyewear','none','bodywear','none'));
 end loop;
 insert into elf_village_private.adoption_calendar(singleton,refreshed_on) values(true,today) on conflict(singleton) do update set refreshed_on=excluded.refreshed_on;
end $function$
;
CREATE OR REPLACE FUNCTION elf_village_private.store_state(a uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select jsonb_build_object('balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'adopted',coalesce((select jsonb_agg(species order by adopted_at) from elf_village_private.companions where player_id=a),'[]'::jsonb),'owned',coalesce((select jsonb_agg(item order by item) from elf_village_private.wardrobe where player_id=a),'[]'::jsonb),'looks',coalesce((select jsonb_object_agg(species,appearance) from elf_village_private.companions where player_id=a),'{}'::jsonb),'residents',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'species',r.species,'appearance',r.appearance,'price',20) order by r.arrived_at,r.id) from (select r.* from elf_village_private.adoption_residents r where not exists(select 1 from elf_village_private.companions o where o.resident_id=r.id) order by r.arrived_at,r.id limit 10) r),'[]'::jsonb),'companionId',(select resident_id from elf_village_private.companions where player_id=a));
$function$
;
CREATE OR REPLACE FUNCTION public.elf_village_purchase(p_kind text, p_item text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();cost integer; b integer; r elf_village_private.adoption_residents%rowtype; own elf_village_private.companions%rowtype;begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if p_kind='adopt' then
  perform elf_village_private.refill_adoptions();
  if exists(select 1 from elf_village_private.companions where player_id=a) then raise exception 'Rehome your current companion before adopting another';end if;
  select * into r from elf_village_private.adoption_residents where id::text=p_item for update;
  if not found or exists(select 1 from elf_village_private.companions where resident_id=r.id) then raise exception 'This animal has already found a home. Refresh the centre.';end if;
  cost:=20;
 elsif p_kind='rehome' then
  perform elf_village_private.refill_adoptions();
  select * into own from elf_village_private.companions where player_id=a for update;
  if not found or own.resident_id::text is distinct from p_item then raise exception 'Companion has changed';end if;
  update elf_village_private.adoption_residents set appearance=own.appearance||'{"neck":"none","dress":"none","eyewear":"none","bodywear":"none"}'::jsonb,arrived_at=now() where id=own.resident_id;
  delete from elf_village_private.companions where player_id=a and resident_id=own.resident_id;
  return elf_village_private.store_state(a);
 elsif p_kind='buy' then
  select v.cost into cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost) where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2) and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3));
  if cost is null then raise exception 'Unknown accessory';end if;
  if p_item='neck:plain:red' and exists(select 1 from elf_village_private.companions where player_id=a) then insert into elf_village_private.wardrobe(player_id,item) values(a,p_item) on conflict do nothing;return elf_village_private.store_state(a);end if;
  if exists(select 1 from elf_village_private.wardrobe where player_id=a and item=p_item) then return elf_village_private.store_state(a);end if;
 else raise exception 'Unknown purchase';end if;
 update elf_admin_private.snowball_wallets set balance=balance-cost,updated_at=now() where player_id=a and balance>=cost returning balance into b;
 if not found then raise exception 'Not enough snowballs';end if;
 if p_kind='adopt' then insert into elf_village_private.companions(player_id,species,appearance,resident_id) values(a,r.species,r.appearance,r.id);perform elf_village_private.refill_adoptions();else insert into elf_village_private.wardrobe(player_id,item) values(a,p_item);end if;
 return elf_village_private.store_state(a);
end $function$
;
select elf_village_private.refill_adoptions();