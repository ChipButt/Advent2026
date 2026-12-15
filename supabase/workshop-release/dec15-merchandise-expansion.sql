-- Additive Workshop merchandise catalogue. Preserve every existing index and price.
alter table public.profiles drop constraint profiles_avatar_config_valid;
alter table public.profiles add constraint profiles_avatar_config_valid CHECK (((avatar_config IS NULL) OR ((jsonb_typeof(avatar_config) = 'object'::text) AND (avatar_config ?& ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) AND ((avatar_config - ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) = '{}'::jsonb) AND (jsonb_typeof((avatar_config -> 'skin'::text)) = 'number'::text) AND ((avatar_config ->> 'skin'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'face'::text)) = 'number'::text) AND ((avatar_config ->> 'face'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'hair'::text)) = 'number'::text) AND ((avatar_config ->> 'hair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text])) AND (jsonb_typeof((avatar_config -> 'hairColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hairColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'eyes'::text)) = 'number'::text) AND ((avatar_config ->> 'eyes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'eyeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'eyeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'mouth'::text)) = 'number'::text) AND ((avatar_config ->> 'mouth'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'hat'::text)) = 'number'::text) AND ((avatar_config ->> 'hat'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'hatColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hatColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'outfit'::text)) = 'number'::text) AND ((avatar_config ->> 'outfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text])) AND (jsonb_typeof((avatar_config -> 'outfitColor'::text)) = 'number'::text) AND ((avatar_config ->> 'outfitColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'eyewear'::text)) = 'number'::text) AND ((avatar_config ->> 'eyewear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text])) AND (jsonb_typeof((avatar_config -> 'facialHair'::text)) = 'number'::text) AND ((avatar_config ->> 'facialHair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'freckles'::text)) = 'number'::text) AND ((avatar_config ->> 'freckles'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'earrings'::text)) = 'number'::text) AND ((avatar_config ->> 'earrings'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text])) AND (jsonb_typeof((avatar_config -> 'held'::text)) = 'number'::text) AND ((avatar_config ->> 'held'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text])) AND (jsonb_typeof((avatar_config -> 'silhouette'::text)) = 'number'::text) AND ((avatar_config ->> 'silhouette'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lashes'::text)) = 'number'::text) AND ((avatar_config ->> 'lashes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lips'::text)) = 'number'::text) AND ((avatar_config ->> 'lips'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'fullOutfit'::text)) = 'number'::text) AND ((avatar_config ->> 'fullOutfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'fullColor'::text)) = 'number'::text) AND ((avatar_config ->> 'fullColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'bottomColor'::text)) = 'number'::text) AND ((avatar_config ->> 'bottomColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'shoeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'shoeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text])) AND (jsonb_typeof((avatar_config -> 'height'::text)) = 'number'::text) AND ((avatar_config ->> 'height'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'build'::text)) = 'number'::text) AND ((avatar_config ->> 'build'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'ear'::text)) = 'number'::text) AND ((avatar_config ->> 'ear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'trousers'::text)) = 'number'::text) AND ((avatar_config ->> 'trousers'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'boots'::text)) = 'number'::text) AND ((avatar_config ->> 'boots'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'bg'::text)) = 'number'::text) AND ((avatar_config ->> 'bg'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])))));
CREATE OR REPLACE FUNCTION public.elf_village_shop_equip(p_item text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();field text;val int;begin
 if not exists(select 1 from elf_village_private.shop_inventory i join elf_village_private.shop_catalog s using(item) where i.player_id=a and i.item=p_item and s.category='clothes' and split_part(s.item,':',4)<>'') then raise exception 'Item not owned';end if;
 field:=split_part(p_item,':',2);val:=split_part(p_item,':',3)::int;
 update public.profiles set avatar_config=coalesce(avatar_config,'{}'::jsonb)||jsonb_build_object(field,val)||case when field='held' then '{}'::jsonb else jsonb_build_object(elf_village_private.elf_colour_field(field),split_part(p_item,':',4)::int) end||case when field in ('outfit','trousers') then '{"fullOutfit":0}'::jsonb else '{}'::jsonb end where id=a;
 return elf_village_private.shop_state(a);
end $function$
;
CREATE OR REPLACE FUNCTION elf_village_private.check_elf_clothing_variant()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare f text; v text; c text; base text; begin
 if new.avatar_config is not distinct from old.avatar_config then return new;end if;
 foreach f in array array['hat','outfit','boots','trousers','held'] loop
  v:=new.avatar_config->>f;c:=coalesce(new.avatar_config->>elf_village_private.elf_colour_field(f),case when f='outfit' then '1' else '0' end);base:='clothing:'||f||':'||v;
  if exists(select 1 from elf_village_private.shop_catalog where item=base and category='clothes')
   and not exists(select 1 from elf_village_private.shop_inventory where player_id=new.id and item=base||':'||c)
   then raise exception 'You do not own that colour of this clothing item';end if;
 end loop;
 return new;
end $function$
;
CREATE OR REPLACE FUNCTION elf_village_private.companion_checkout_price(p_item text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select v.cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost)
 where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2)
 and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3))
 and p_item<>'neck:plain:red'
$function$
;
CREATE OR REPLACE FUNCTION elf_village_private.gift_owned_available(a uuid, p_item text)
 RETURNS integer
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c elf_village_private.shop_catalog%rowtype; q integer; cfg jsonb; f text; d jsonb; used integer:=0; item_key text; 
begin
 if p_item is null or p_item like 'bundle:%' then return 0;end if;
 select * into c from elf_village_private.shop_catalog where item=p_item and price>0 and (category<>'clothes' or split_part(item,':',4)<>'');
 if not found then
  if elf_village_private.companion_checkout_price(p_item) is null then return 0;end if;
  if not exists(select 1 from elf_village_private.wardrobe where player_id=a and item=p_item) then return 0;end if;
  f:=split_part(p_item,':',1);
  select appearance into cfg from elf_village_private.companions where player_id=a;
  if cfg is not null and elf_village_private.companion_variant(f,cfg->>f,cfg->>elf_village_private.companion_item_colour_field(f))=p_item then return 0;end if;
  return 1;
 end if;
 select quantity into q from elf_village_private.shop_inventory where player_id=a and item=p_item;
 if coalesce(q,0)<1 then return 0;end if;
 if c.category='clothes' then
  f:=split_part(p_item,':',2);
  select avatar_config into cfg from public.profiles where id=a;
  if cfg->>f=split_part(p_item,':',3) and (f='held' or cfg->>elf_village_private.elf_colour_field(f)=split_part(p_item,':',4)) then return 0;end if;
 elsif c.category='house' then
  select design into d from elf_village_private.cottages where player_id=a;
  if d->'houseStyles'->>split_part(p_item,':',2)=split_part(p_item,':',3) then used:=1;end if;
 elsif c.category='tree' then
  select design into d from elf_village_private.cottages where player_id=a;
  item_key:=split_part(p_item,':',2);
  select count(*) into used from jsonb_array_elements(coalesce(d->'decorations','[]'::jsonb)) x where x->>'key'=item_key;
  select used+coalesce(sum(case when key in ('door','roof') then 1 else 2 end),0) into used from jsonb_each_text(coalesce(d->'houseLighting','{}'::jsonb)) where (case value when 'warm' then 'treeWarm' when 'multi' then 'treeMulti' when 'ice' then 'treeLightClassicIce' when 'icicles' then 'treeLightIcicleIce' else value end)=item_key;
 else
  -- Shared lighting stock is reserved for the cottage/tree placement system.
  return 0;
 end if;
 return greatest(0,q-used);
end $function$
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
  select v.cost into cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost) where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2) and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3));
  if cost is null then raise exception 'Unknown accessory';end if;
  if p_item='neck:plain:red' and exists(select 1 from elf_village_private.companions where player_id=a) then insert into elf_village_private.wardrobe(player_id,item) values(a,p_item) on conflict do nothing;return elf_village_private.store_state(a);end if;
  if exists(select 1 from elf_village_private.wardrobe where player_id=a and item=p_item) then return elf_village_private.store_state(a);end if;
 else raise exception 'Unknown purchase';end if;
 update elf_admin_private.snowball_wallets set balance=balance-cost,updated_at=now() where player_id=a and balance>=cost returning balance into b;
 if not found then raise exception 'Not enough snowballs';end if;
 perform elf_village_private.award_spend(a,cost,p_kind<>'adopt');
 if p_kind='adopt' then insert into elf_village_private.companions(player_id,species,appearance,resident_id) values(a,r.species,r.appearance,r.id);perform elf_village_private.refill_adoptions();else insert into elf_village_private.wardrobe(player_id,item) values(a,p_item);end if;
 return elf_village_private.store_state(a);
end $function$
;
insert into elf_village_private.shop_catalog(item,price,category,reusable) values
('clothing:outfit:13',9,'clothes',true),
('clothing:outfit:13:0',9,'clothes',true),
('clothing:outfit:13:1',9,'clothes',true),
('clothing:outfit:13:2',9,'clothes',true),
('clothing:outfit:13:3',9,'clothes',true),
('clothing:outfit:13:4',9,'clothes',true),
('clothing:outfit:13:5',9,'clothes',true),
('clothing:outfit:13:6',9,'clothes',true),
('clothing:outfit:14',10,'clothes',true),
('clothing:outfit:14:0',10,'clothes',true),
('clothing:outfit:14:1',10,'clothes',true),
('clothing:outfit:14:2',10,'clothes',true),
('clothing:outfit:14:3',10,'clothes',true),
('clothing:outfit:14:4',10,'clothes',true),
('clothing:outfit:14:5',10,'clothes',true),
('clothing:outfit:14:6',10,'clothes',true),
('clothing:outfit:15',9,'clothes',true),
('clothing:outfit:15:0',9,'clothes',true),
('clothing:outfit:15:1',9,'clothes',true),
('clothing:outfit:15:2',9,'clothes',true),
('clothing:outfit:15:3',9,'clothes',true),
('clothing:outfit:15:4',9,'clothes',true),
('clothing:outfit:15:5',9,'clothes',true),
('clothing:outfit:15:6',9,'clothes',true),
('clothing:outfit:16',10,'clothes',true),
('clothing:outfit:16:0',10,'clothes',true),
('clothing:outfit:16:1',10,'clothes',true),
('clothing:outfit:16:2',10,'clothes',true),
('clothing:outfit:16:3',10,'clothes',true),
('clothing:outfit:16:4',10,'clothes',true),
('clothing:outfit:16:5',10,'clothes',true),
('clothing:outfit:16:6',10,'clothes',true),
('clothing:outfit:17',9,'clothes',true),
('clothing:outfit:17:0',9,'clothes',true),
('clothing:outfit:17:1',9,'clothes',true),
('clothing:outfit:17:2',9,'clothes',true),
('clothing:outfit:17:3',9,'clothes',true),
('clothing:outfit:17:4',9,'clothes',true),
('clothing:outfit:17:5',9,'clothes',true),
('clothing:outfit:17:6',9,'clothes',true),
('clothing:held:16',5,'clothes',true),
('clothing:held:16:0',5,'clothes',true),
('clothing:held:17',6,'clothes',true),
('clothing:held:17:0',6,'clothes',true),
('clothing:held:18',7,'clothes',true),
('clothing:held:18:0',7,'clothes',true),
('clothing:held:19',5,'clothes',true),
('clothing:held:19:0',5,'clothes',true),
('clothing:held:20',6,'clothes',true),
('clothing:held:20:0',6,'clothes',true),
('clothing:held:21',7,'clothes',true),
('clothing:held:21:0',7,'clothes',true),
('clothing:held:22',5,'clothes',true),
('clothing:held:22:0',5,'clothes',true),
('clothing:held:23',6,'clothes',true),
('clothing:held:23:0',6,'clothes',true)
on conflict(item) do nothing;
