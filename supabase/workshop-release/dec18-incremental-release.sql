-- Incremental migration for Live after the Dec 15 release. Do not replay the original full release.
-- Run only after release approval, backup and a full disposable-baseline rehearsal.
BEGIN;
SET LOCAL lock_timeout='10s';
DO $guard$ BEGIN
 IF current_setting('elflympics.release_approved',true) IS DISTINCT FROM 'dec18' THEN RAISE EXCEPTION 'Release approval missing'; END IF;
 IF to_regclass('elf_village_private.gift_thanks') IS NOT NULL THEN RAISE EXCEPTION 'Partial/already applied schema'; END IF;
END $guard$;
DO $guard$
DECLARE f record; actual text;
BEGIN
 FOR f IN SELECT * FROM (VALUES ('elf_village_private.check_elf_clothing_variant()','be2c740c26b96c9fcbf7caf92d5fba86'),
('elf_village_private.companion_checkout_price(p_item text)','c3329bf55f3eb496ad603a92cd115914'),
('elf_village_private.companion_variant(p text, v text, c text)','8ca85195c9da4d9404affb4ef2dfed69'),
('elf_village_private.gift_owned_available(a uuid, p_item text)','d026e62f2105f69f2b23aa1c1293b336'),
('elf_village_private.store_state(a uuid)','33b8f55bfb550b97973b62b422e1b4bd'),
('public.elf_village_purchase(p_kind text, p_item text)','4a10c54974d140bfdbe130e786ffabe6'),
('public.elf_village_save_cottage(p_design jsonb)','478221c5c8ab25fe4023c1ed226d1e93'),
('public.elf_village_save_look(p_species text, p_appearance jsonb)','d908b08922f59063954fc4bbaa857dfc'),
('public.elf_village_shop_equip(p_item text)','ca5b1cd5cc762aa9ff76dee6c542e921')) AS expected(name,hash) LOOP
  SELECT md5(pg_get_functiondef(p.oid)) INTO actual FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
   WHERE n.nspname||'.'||p.proname||'('||pg_get_function_identity_arguments(p.oid)||')'=f.name;
  IF actual IS DISTINCT FROM f.hash THEN RAISE EXCEPTION 'Preflight function mismatch: %',f.name; END IF;
 END LOOP;
END $guard$;
LOCK TABLE auth.users, public.profiles, public.events, public.race_attempts, elf_admin_private.snowball_wallets, elf_village_private.companions, elf_village_private.cottages, elf_village_private.player_gifts IN SHARE MODE;
CREATE TEMP TABLE dec18_preservation ON COMMIT DROP AS SELECT (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from auth.users t) AS t0, (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from public.profiles t) AS t1, (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from public.events t) AS t2, (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from public.race_attempts t) AS t3, (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_admin_private.snowball_wallets t) AS t4, (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_village_private.companions t) AS t5, (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_village_private.cottages t) AS t6, (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_village_private.player_gifts t) AS t7;

-- 20261215081545-dec15_merchandise_expansion.sql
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

-- 20261215082746-dec15_merchandise_premium.sql
-- Workshop catalogue expansion, append-only style IDs.
alter table public.profiles drop constraint profiles_avatar_config_valid;
alter table public.profiles add constraint profiles_avatar_config_valid CHECK (((avatar_config IS NULL) OR ((jsonb_typeof(avatar_config) = 'object'::text) AND (avatar_config ?& ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) AND ((avatar_config - ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) = '{}'::jsonb) AND (jsonb_typeof((avatar_config -> 'skin'::text)) = 'number'::text) AND ((avatar_config ->> 'skin'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'face'::text)) = 'number'::text) AND ((avatar_config ->> 'face'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'hair'::text)) = 'number'::text) AND ((avatar_config ->> 'hair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text])) AND (jsonb_typeof((avatar_config -> 'hairColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hairColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'eyes'::text)) = 'number'::text) AND ((avatar_config ->> 'eyes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'eyeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'eyeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'mouth'::text)) = 'number'::text) AND ((avatar_config ->> 'mouth'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'hat'::text)) = 'number'::text) AND ((avatar_config ->> 'hat'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'hatColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hatColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'outfit'::text)) = 'number'::text) AND ((avatar_config ->> 'outfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text, '24'::text, '25'::text, '26'::text, '27'::text, '28'::text, '29'::text, '30'::text, '31'::text, '32'::text])) AND (jsonb_typeof((avatar_config -> 'outfitColor'::text)) = 'number'::text) AND ((avatar_config ->> 'outfitColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'eyewear'::text)) = 'number'::text) AND ((avatar_config ->> 'eyewear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text])) AND (jsonb_typeof((avatar_config -> 'facialHair'::text)) = 'number'::text) AND ((avatar_config ->> 'facialHair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'freckles'::text)) = 'number'::text) AND ((avatar_config ->> 'freckles'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'earrings'::text)) = 'number'::text) AND ((avatar_config ->> 'earrings'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text])) AND (jsonb_typeof((avatar_config -> 'held'::text)) = 'number'::text) AND ((avatar_config ->> 'held'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text, '24'::text, '25'::text, '26'::text, '27'::text, '28'::text, '29'::text, '30'::text, '31'::text, '32'::text, '33'::text, '34'::text, '35'::text, '36'::text, '37'::text, '38'::text])) AND (jsonb_typeof((avatar_config -> 'silhouette'::text)) = 'number'::text) AND ((avatar_config ->> 'silhouette'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lashes'::text)) = 'number'::text) AND ((avatar_config ->> 'lashes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lips'::text)) = 'number'::text) AND ((avatar_config ->> 'lips'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'fullOutfit'::text)) = 'number'::text) AND ((avatar_config ->> 'fullOutfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'fullColor'::text)) = 'number'::text) AND ((avatar_config ->> 'fullColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'bottomColor'::text)) = 'number'::text) AND ((avatar_config ->> 'bottomColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'shoeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'shoeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text])) AND (jsonb_typeof((avatar_config -> 'height'::text)) = 'number'::text) AND ((avatar_config ->> 'height'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'build'::text)) = 'number'::text) AND ((avatar_config ->> 'build'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'ear'::text)) = 'number'::text) AND ((avatar_config ->> 'ear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'trousers'::text)) = 'number'::text) AND ((avatar_config ->> 'trousers'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'boots'::text)) = 'number'::text) AND ((avatar_config ->> 'boots'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'bg'::text)) = 'number'::text) AND ((avatar_config ->> 'bg'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])))));
CREATE OR REPLACE FUNCTION public.elf_village_save_cottage(p_design jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;d jsonb;pt jsonb;points jsonb;rec record;n integer;used integer:=0;style text;keyname text;lastx numeric;lasty numeric;len numeric;x numeric;y numeric;point_index integer;breaks jsonb;break_index integer;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if p_design is null or jsonb_typeof(p_design)<>'object' or octet_length(p_design::text)>300000 then raise exception 'Invalid cottage';end if;
 for k,v in select key,value from jsonb_each_text(p_design - 'decorations' - 'houseStyles' - 'houseLighting') loop
 if not ((k='treeStyle' and v in ('frosted','fir','spruce','golden','snow')) or (k='roof' and v in ('0','1','2','3')) or (k='wall' and v in ('0','1','2','3','4')) or (k='door' and v in ('0','1','2','3')) or (k='wallStyle' and v in ('plain','panels','vertical','brick','stone','logs','planks','shingles'))) then raise exception 'Invalid cottage setting';end if;end loop;
 if p_design?'decorations' then
 if jsonb_typeof(p_design->'decorations')<>'array' or jsonb_array_length(p_design->'decorations')>500 then raise exception 'Invalid decorations';end if;
 for rec in select elem->>'key' as item,count(*) as qty from jsonb_array_elements(p_design->'decorations') elem group by 1 loop
 if rec.item not in ('treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') and not exists(select 1 from elf_village_private.shop_inventory i join elf_village_private.shop_catalog c using(item) where i.player_id=a and i.item='tree:'||rec.item and c.category='tree' and i.quantity>=rec.qty) then raise exception 'Decoration not owned';end if;end loop;
 if (select count(*) from jsonb_array_elements(p_design->'decorations') as elem(value) where elem.value->>'key' in ('star','bow','fairy','angel','starRed','starBlue','starPink','starGreen','starSilver','starPurple','bowGold','bowBlue','bowPink','bowGreen','bowSilver','bowPurple','fairyRed','fairyGold','fairyBlue','fairyPink','fairyGreen','fairySilver','angelRed','angelGold','angelBlue','angelPink','angelGreen','angelSilver','angelPurple','topperCrystalGold','topperCrystalSilver','topperCrystalRed','topperCrystalGreen','topperCrystalBlue','topperCrystalPink','topperCrystalPurple','topperBurstGold','topperBurstSilver','topperBurstRed','topperBurstGreen','topperBurstBlue','topperBurstPink','topperBurstPurple','topperCrownGold','topperCrownSilver','topperCrownRed','topperCrownGreen','topperCrownBlue','topperCrownPink','topperCrownPurple','topperDoveGold','topperDoveSilver','topperDoveRed','topperDoveGreen','topperDoveBlue','topperDovePink','topperDovePurple','topperBellGold','topperBellSilver','topperBellRed','topperBellGreen','topperBellBlue','topperBellPink','topperBellPurple','topperSnowmanGold','topperSnowmanSilver','topperSnowmanRed','topperSnowmanGreen','topperSnowmanBlue','topperSnowmanPink','topperSnowmanPurple','topperNutcrackerGold','topperNutcrackerSilver','topperNutcrackerRed','topperNutcrackerGreen','topperNutcrackerBlue','topperNutcrackerPink','topperNutcrackerPurple','topperFinialGold','topperFinialSilver','topperFinialRed','topperFinialGreen','topperFinialBlue','topperFinialPink','topperFinialPurple'))>1 then raise exception 'Only one tree topper';end if;
 for d in select value from jsonb_array_elements(p_design->'decorations') loop
 if d->>'key' in ('treeWarm','treeMulti','tinselGold','tinselSilver','tinselRed','tinselGreen','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce','garlandPearlGold','garlandPearlSilver','garlandPearlRed','garlandPearlGreen','garlandRibbonGold','garlandRibbonSilver','garlandRibbonRed','garlandRibbonGreen','garlandCranberryGold','garlandCranberrySilver','garlandCranberryRed','garlandCranberryGreen') then
 points:=d->'points';if jsonb_typeof(points) is distinct from 'array' or jsonb_array_length(points) not between 2 and 600 then raise exception 'Invalid strand';end if;
 breaks:=coalesce(d->'breaks','[]'::jsonb);if jsonb_typeof(breaks)<>'array' or jsonb_array_length(breaks)>300 then raise exception 'Invalid strand breaks';end if;
 for break_index in select (value#>>'{}')::integer from jsonb_array_elements(breaks) loop if break_index<2 or break_index>jsonb_array_length(points)-2 or not (breaks @> to_jsonb(array[break_index])) or breaks @> to_jsonb(array[break_index-1]) then raise exception 'Invalid strand break';end if;end loop;
 lastx:=null;lasty:=null;len:=0;point_index:=0;
 for pt in select value from jsonb_array_elements(points) loop
 if jsonb_typeof(pt->'x') is distinct from 'number' or jsonb_typeof(pt->'y') is distinct from 'number' then raise exception 'Invalid strand point';end if;
 x:=(pt->>'x')::numeric;y:=(pt->>'y')::numeric;if x not between 226 and 382 or y not between 136 and 325 then raise exception 'Outside tree';end if;
 if lastx is not null and not (breaks @> to_jsonb(array[point_index])) then len:=len+sqrt((x-lastx)^2+(y-lasty)^2);end if;lastx:=x;lasty:=y;point_index:=point_index+1;
 end loop;
 if len not between .1 and 301 then raise exception 'Invalid strand length';end if;
 else
 if jsonb_typeof(d->'x') is distinct from 'number' or jsonb_typeof(d->'y') is distinct from 'number' then raise exception 'Invalid decoration position';end if;
 x:=(d->>'x')::numeric;y:=(d->>'y')::numeric;
 if x not between 226 and 382 or y not between 128 and 325 then raise exception 'Outside tree';end if;
 end if;end loop;end if;
 if p_design?'houseStyles' then
 if jsonb_typeof(p_design->'houseStyles')<>'object' then raise exception 'Invalid house styles';end if;
 for k,v in select key,value from jsonb_each_text(p_design->'houseStyles') loop
 if k not in ('wreath','boxes','mat','stickers') then raise exception 'Invalid house decoration';end if;
 if v<>'none' and not exists(select 1 from elf_village_private.shop_inventory where player_id=a and item='house:'||k||':'||v) then raise exception 'House decoration not owned';end if;end loop;end if;
 if p_design?'houseLighting' then
 if jsonb_typeof(p_design->'houseLighting')<>'object' then raise exception 'Invalid lighting';end if;
 for k,v in select key,value from jsonb_each_text(p_design->'houseLighting') loop
 if k not in ('eaves','roof','windows','edges','door') or v not in ('warm','multi','ice','icicles','redgreen','treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') then raise exception 'Invalid lighting position';end if;
 used:=used+case when k in ('door','roof') then 1 else 2 end;end loop;
 end if;
 with placements as (select elem->>'key' as item,1 as qty from jsonb_array_elements(coalesce(p_design->'decorations','[]'::jsonb)) elem where elem->>'key' in ('treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') union all select case value when 'warm' then 'treeWarm' when 'multi' then 'treeMulti' when 'ice' then 'treeLightClassicIce' when 'icicles' then 'treeLightIcicleIce' else value end, case when key in ('door','roof') then 1 else 2 end from jsonb_each_text(coalesce(p_design->'houseLighting','{}'::jsonb))), totals as (select item,sum(qty) qty from placements group by item) select coalesce(sum(greatest(t.qty-coalesce(i.quantity,0),0)),0) into used from totals t left join elf_village_private.shop_inventory i on i.player_id=a and i.item='tree:'||t.item;
 if used>coalesce((select quantity from elf_village_private.shop_inventory where player_id=a and item='houseStrings'),0) then raise exception 'Not enough shared light strings';end if;
 insert into elf_village_private.cottages(player_id,design) values(a,p_design) on conflict(player_id) do update set design=excluded.design,updated_at=now();
 return p_design;
end $function$
;
CREATE OR REPLACE FUNCTION elf_village_private.companion_checkout_price(p_item text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select v.cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('neck:hollyTag',7),('neck:pawTag',6),('neck:candyTag',6),('neck:giftTag',7),('neck:treeTag',7),('neck:bellDuo',8),('neck:crystalTag',8),('neck:gemTag',8),('neck:cookieTag',7),('neck:ribbonTag',8),('neck:flowerTag',7),('neck:crownTag',8),('neck:compassTag',8),('neck:knitScarf',9),('neck:tartanBandana',9),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost)
 where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2)
 and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3))
 and p_item<>'neck:plain:red'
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
  select v.cost into cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('neck:hollyTag',7),('neck:pawTag',6),('neck:candyTag',6),('neck:giftTag',7),('neck:treeTag',7),('neck:bellDuo',8),('neck:crystalTag',8),('neck:gemTag',8),('neck:cookieTag',7),('neck:ribbonTag',8),('neck:flowerTag',7),('neck:crownTag',8),('neck:compassTag',8),('neck:knitScarf',9),('neck:tartanBandana',9),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost) where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2) and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3));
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
('clothing:outfit:18',9,'clothes',true),
('clothing:outfit:18:0',9,'clothes',true),
('clothing:outfit:18:1',9,'clothes',true),
('clothing:outfit:18:2',9,'clothes',true),
('clothing:outfit:18:3',9,'clothes',true),
('clothing:outfit:18:4',9,'clothes',true),
('clothing:outfit:18:5',9,'clothes',true),
('clothing:outfit:18:6',9,'clothes',true),
('clothing:outfit:19',10,'clothes',true),
('clothing:outfit:19:0',10,'clothes',true),
('clothing:outfit:19:1',10,'clothes',true),
('clothing:outfit:19:2',10,'clothes',true),
('clothing:outfit:19:3',10,'clothes',true),
('clothing:outfit:19:4',10,'clothes',true),
('clothing:outfit:19:5',10,'clothes',true),
('clothing:outfit:19:6',10,'clothes',true),
('clothing:outfit:20',11,'clothes',true),
('clothing:outfit:20:0',11,'clothes',true),
('clothing:outfit:20:1',11,'clothes',true),
('clothing:outfit:20:2',11,'clothes',true),
('clothing:outfit:20:3',11,'clothes',true),
('clothing:outfit:20:4',11,'clothes',true),
('clothing:outfit:20:5',11,'clothes',true),
('clothing:outfit:20:6',11,'clothes',true),
('clothing:outfit:21',9,'clothes',true),
('clothing:outfit:21:0',9,'clothes',true),
('clothing:outfit:21:1',9,'clothes',true),
('clothing:outfit:21:2',9,'clothes',true),
('clothing:outfit:21:3',9,'clothes',true),
('clothing:outfit:21:4',9,'clothes',true),
('clothing:outfit:21:5',9,'clothes',true),
('clothing:outfit:21:6',9,'clothes',true),
('clothing:outfit:22',10,'clothes',true),
('clothing:outfit:22:0',10,'clothes',true),
('clothing:outfit:22:1',10,'clothes',true),
('clothing:outfit:22:2',10,'clothes',true),
('clothing:outfit:22:3',10,'clothes',true),
('clothing:outfit:22:4',10,'clothes',true),
('clothing:outfit:22:5',10,'clothes',true),
('clothing:outfit:22:6',10,'clothes',true),
('clothing:outfit:23',11,'clothes',true),
('clothing:outfit:23:0',11,'clothes',true),
('clothing:outfit:23:1',11,'clothes',true),
('clothing:outfit:23:2',11,'clothes',true),
('clothing:outfit:23:3',11,'clothes',true),
('clothing:outfit:23:4',11,'clothes',true),
('clothing:outfit:23:5',11,'clothes',true),
('clothing:outfit:23:6',11,'clothes',true),
('clothing:outfit:24',9,'clothes',true),
('clothing:outfit:24:0',9,'clothes',true),
('clothing:outfit:24:1',9,'clothes',true),
('clothing:outfit:24:2',9,'clothes',true),
('clothing:outfit:24:3',9,'clothes',true),
('clothing:outfit:24:4',9,'clothes',true),
('clothing:outfit:24:5',9,'clothes',true),
('clothing:outfit:24:6',9,'clothes',true),
('clothing:outfit:25',10,'clothes',true),
('clothing:outfit:25:0',10,'clothes',true),
('clothing:outfit:25:1',10,'clothes',true),
('clothing:outfit:25:2',10,'clothes',true),
('clothing:outfit:25:3',10,'clothes',true),
('clothing:outfit:25:4',10,'clothes',true),
('clothing:outfit:25:5',10,'clothes',true),
('clothing:outfit:25:6',10,'clothes',true),
('clothing:outfit:26',11,'clothes',true),
('clothing:outfit:26:0',11,'clothes',true),
('clothing:outfit:26:1',11,'clothes',true),
('clothing:outfit:26:2',11,'clothes',true),
('clothing:outfit:26:3',11,'clothes',true),
('clothing:outfit:26:4',11,'clothes',true),
('clothing:outfit:26:5',11,'clothes',true),
('clothing:outfit:26:6',11,'clothes',true),
('clothing:outfit:27',9,'clothes',true),
('clothing:outfit:27:0',9,'clothes',true),
('clothing:outfit:27:1',9,'clothes',true),
('clothing:outfit:27:2',9,'clothes',true),
('clothing:outfit:27:3',9,'clothes',true),
('clothing:outfit:27:4',9,'clothes',true),
('clothing:outfit:27:5',9,'clothes',true),
('clothing:outfit:27:6',9,'clothes',true),
('clothing:outfit:28',10,'clothes',true),
('clothing:outfit:28:0',10,'clothes',true),
('clothing:outfit:28:1',10,'clothes',true),
('clothing:outfit:28:2',10,'clothes',true),
('clothing:outfit:28:3',10,'clothes',true),
('clothing:outfit:28:4',10,'clothes',true),
('clothing:outfit:28:5',10,'clothes',true),
('clothing:outfit:28:6',10,'clothes',true),
('clothing:outfit:29',11,'clothes',true),
('clothing:outfit:29:0',11,'clothes',true),
('clothing:outfit:29:1',11,'clothes',true),
('clothing:outfit:29:2',11,'clothes',true),
('clothing:outfit:29:3',11,'clothes',true),
('clothing:outfit:29:4',11,'clothes',true),
('clothing:outfit:29:5',11,'clothes',true),
('clothing:outfit:29:6',11,'clothes',true),
('clothing:outfit:30',9,'clothes',true),
('clothing:outfit:30:0',9,'clothes',true),
('clothing:outfit:30:1',9,'clothes',true),
('clothing:outfit:30:2',9,'clothes',true),
('clothing:outfit:30:3',9,'clothes',true),
('clothing:outfit:30:4',9,'clothes',true),
('clothing:outfit:30:5',9,'clothes',true),
('clothing:outfit:30:6',9,'clothes',true),
('clothing:outfit:31',10,'clothes',true),
('clothing:outfit:31:0',10,'clothes',true),
('clothing:outfit:31:1',10,'clothes',true),
('clothing:outfit:31:2',10,'clothes',true),
('clothing:outfit:31:3',10,'clothes',true),
('clothing:outfit:31:4',10,'clothes',true),
('clothing:outfit:31:5',10,'clothes',true),
('clothing:outfit:31:6',10,'clothes',true),
('clothing:outfit:32',11,'clothes',true),
('clothing:outfit:32:0',11,'clothes',true),
('clothing:outfit:32:1',11,'clothes',true),
('clothing:outfit:32:2',11,'clothes',true),
('clothing:outfit:32:3',11,'clothes',true),
('clothing:outfit:32:4',11,'clothes',true),
('clothing:outfit:32:5',11,'clothes',true),
('clothing:outfit:32:6',11,'clothes',true),
('clothing:held:24',5,'clothes',true),
('clothing:held:24:0',5,'clothes',true),
('clothing:held:25',6,'clothes',true),
('clothing:held:25:0',6,'clothes',true),
('clothing:held:26',7,'clothes',true),
('clothing:held:26:0',7,'clothes',true),
('clothing:held:27',8,'clothes',true),
('clothing:held:27:0',8,'clothes',true),
('clothing:held:28',5,'clothes',true),
('clothing:held:28:0',5,'clothes',true),
('clothing:held:29',6,'clothes',true),
('clothing:held:29:0',6,'clothes',true),
('clothing:held:30',7,'clothes',true),
('clothing:held:30:0',7,'clothes',true),
('clothing:held:31',8,'clothes',true),
('clothing:held:31:0',8,'clothes',true),
('clothing:held:32',5,'clothes',true),
('clothing:held:32:0',5,'clothes',true),
('clothing:held:33',6,'clothes',true),
('clothing:held:33:0',6,'clothes',true),
('clothing:held:34',7,'clothes',true),
('clothing:held:34:0',7,'clothes',true),
('clothing:held:35',8,'clothes',true),
('clothing:held:35:0',8,'clothes',true),
('clothing:held:36',5,'clothes',true),
('clothing:held:36:0',5,'clothes',true),
('clothing:held:37',6,'clothes',true),
('clothing:held:37:0',6,'clothes',true),
('clothing:held:38',7,'clothes',true),
('clothing:held:38:0',7,'clothes',true),
('tree:topperCrystalGold',4,'tree',false),
('tree:topperCrystalSilver',4,'tree',false),
('tree:topperCrystalRed',4,'tree',false),
('tree:topperCrystalGreen',4,'tree',false),
('tree:topperCrystalBlue',4,'tree',false),
('tree:topperCrystalPink',4,'tree',false),
('tree:topperCrystalPurple',4,'tree',false),
('tree:topperBurstGold',4,'tree',false),
('tree:topperBurstSilver',4,'tree',false),
('tree:topperBurstRed',4,'tree',false),
('tree:topperBurstGreen',4,'tree',false),
('tree:topperBurstBlue',4,'tree',false),
('tree:topperBurstPink',4,'tree',false),
('tree:topperBurstPurple',4,'tree',false),
('tree:topperCrownGold',4,'tree',false),
('tree:topperCrownSilver',4,'tree',false),
('tree:topperCrownRed',4,'tree',false),
('tree:topperCrownGreen',4,'tree',false),
('tree:topperCrownBlue',4,'tree',false),
('tree:topperCrownPink',4,'tree',false),
('tree:topperCrownPurple',4,'tree',false),
('tree:topperDoveGold',4,'tree',false),
('tree:topperDoveSilver',4,'tree',false),
('tree:topperDoveRed',4,'tree',false),
('tree:topperDoveGreen',4,'tree',false),
('tree:topperDoveBlue',4,'tree',false),
('tree:topperDovePink',4,'tree',false),
('tree:topperDovePurple',4,'tree',false),
('tree:topperBellGold',4,'tree',false),
('tree:topperBellSilver',4,'tree',false),
('tree:topperBellRed',4,'tree',false),
('tree:topperBellGreen',4,'tree',false),
('tree:topperBellBlue',4,'tree',false),
('tree:topperBellPink',4,'tree',false),
('tree:topperBellPurple',4,'tree',false),
('tree:topperSnowmanGold',4,'tree',false),
('tree:topperSnowmanSilver',4,'tree',false),
('tree:topperSnowmanRed',4,'tree',false),
('tree:topperSnowmanGreen',4,'tree',false),
('tree:topperSnowmanBlue',4,'tree',false),
('tree:topperSnowmanPink',4,'tree',false),
('tree:topperSnowmanPurple',4,'tree',false),
('tree:topperNutcrackerGold',4,'tree',false),
('tree:topperNutcrackerSilver',4,'tree',false),
('tree:topperNutcrackerRed',4,'tree',false),
('tree:topperNutcrackerGreen',4,'tree',false),
('tree:topperNutcrackerBlue',4,'tree',false),
('tree:topperNutcrackerPink',4,'tree',false),
('tree:topperNutcrackerPurple',4,'tree',false),
('tree:topperFinialGold',4,'tree',false),
('tree:topperFinialSilver',4,'tree',false),
('tree:topperFinialRed',4,'tree',false),
('tree:topperFinialGreen',4,'tree',false),
('tree:topperFinialBlue',4,'tree',false),
('tree:topperFinialPink',4,'tree',false),
('tree:topperFinialPurple',4,'tree',false)
on conflict(item) do nothing;

-- 20261217013656-village_gift_thank_you_cards.sql

create table if not exists elf_village_private.gift_thanks (
 gift_id uuid primary key references elf_village_private.player_gifts(id) on delete cascade,
 sent_at timestamptz not null default now(),
 usage_zone text check (usage_zone in ('elf','pet','house','tree')),
 companion_name text,
 read_at timestamptz,
 announced_at timestamptz
);
alter table elf_village_private.gift_thanks enable row level security;
revoke all on elf_village_private.gift_thanks from public, anon, authenticated;
create or replace function elf_village_private.gift_thanks_usage(a uuid, i text) returns text
language plpgsql stable set search_path='' as $$
declare av jsonb; d jsonb; pet jsonb; f text:=split_part(i,':',2); v text:=split_part(i,':',3); col text:=split_part(i,':',4); k text;
begin
 if i like 'clothing:%' then
  select avatar_config into av from public.profiles where id=a;
  if av->>f=v and (f='held' or av->>elf_village_private.elf_colour_field(f)=col) and (f not in ('outfit','trousers') or coalesce(av->>'fullOutfit','0')='0') then return 'elf'; end if;
 elsif split_part(i,':',1) in ('neck','dress','eyewear','bodywear') then
  k:=split_part(i,':',1);
  select appearance into pet from elf_village_private.companions where player_id=a;
  if pet->>k=f and elf_village_private.companion_variant(k,f,pet->>elf_village_private.companion_item_colour_field(k))=i then return 'pet'; end if;
 elsif i like 'house:%' or i like 'tree:%' or i='houseStrings' then
  select design into d from elf_village_private.cottages where player_id=a;
  if i like 'house:%' and d->'houseStyles'->>f=v then return 'house'; end if;
  if i like 'tree:%' then
   if exists(select 1 from jsonb_array_elements(coalesce(d->'decorations','[]'::jsonb)) e where e->>'key'=f) then return 'tree'; end if;
   if exists(select 1 from jsonb_each_text(coalesce(d->'houseLighting','{}'::jsonb)) e where (case e.value when 'warm' then 'treeWarm' when 'multi' then 'treeMulti' when 'ice' then 'treeLightClassicIce' when 'icicles' then 'treeLightIcicleIce' else e.value end)=f) then return 'house'; end if;
  end if;
 end if;
 return null;
end $$;
revoke all on function elf_village_private.gift_thanks_usage(uuid,text) from public, anon, authenticated;
create or replace function public.elf_village_thanks_list() returns jsonb
language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();
begin
 return jsonb_build_object(
 'received',coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'sender_id',g.recipient,'sender',p.display_name,'item',g.item,'contents',g.contents,'sent_at',t.sent_at,'read',t.read_at is not null,'announced',t.announced_at is not null,'usage_zone',t.usage_zone,'companion_name',t.companion_name) order by t.sent_at desc) from elf_village_private.gift_thanks t join elf_village_private.player_gifts g on g.id=t.gift_id join public.profiles p on p.id=g.recipient where g.sender=a),'[]'::jsonb),
 'eligible',coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'sender_id',g.sender,'sender',p.display_name,'item',g.item,'contents',g.contents,'opened_at',g.opened_at,'sent',t.gift_id is not null,'usage_zone',case when t.gift_id is null then elf_village_private.gift_thanks_usage(a,g.item) else t.usage_zone end) order by g.opened_at desc) from elf_village_private.player_gifts g join public.profiles p on p.id=g.sender left join elf_village_private.gift_thanks t on t.gift_id=g.id where g.recipient=a and g.opened_at is not null),'[]'::jsonb));
end $$;
create or replace function public.elf_village_thanks_send(p_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor(); g elf_village_private.player_gifts%rowtype; z text; n text;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into g from elf_village_private.player_gifts where id=p_id and recipient=a and opened_at is not null for update;
 if not found then raise exception 'Collected gift not found' using errcode='42501'; end if;
 z:=elf_village_private.gift_thanks_usage(a,g.item);
 if z='pet' then select nullif(appearance->>'name','') into n from elf_village_private.companions where player_id=a; end if;
 insert into elf_village_private.gift_thanks(gift_id,usage_zone,companion_name) values(g.id,z,n) on conflict(gift_id) do nothing;
 return (select jsonb_build_object('id',gift_id,'sent_at',sent_at,'usage_zone',usage_zone,'companion_name',companion_name) from elf_village_private.gift_thanks where gift_id=g.id);
end $$;
create or replace function public.elf_village_thanks_read(p_id uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();
begin
 update elf_village_private.gift_thanks t set read_at=coalesce(t.read_at,now()),announced_at=coalesce(t.announced_at,now()) from elf_village_private.player_gifts g where t.gift_id=g.id and g.id=p_id and g.sender=a;
 if not found then raise exception 'Card not found' using errcode='42501'; end if; return true;
end $$;
create or replace function public.elf_village_thanks_announce(p_ids uuid[]) returns integer
language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor(); n integer;
begin
 update elf_village_private.gift_thanks t set announced_at=now() from elf_village_private.player_gifts g where t.gift_id=g.id and g.sender=a and g.id=any(p_ids) and t.announced_at is null;
 get diagnostics n=row_count; return n;
end $$;
revoke all on function public.elf_village_thanks_list(),public.elf_village_thanks_send(uuid),public.elf_village_thanks_read(uuid),public.elf_village_thanks_announce(uuid[]) from public, anon, authenticated;
grant execute on function public.elf_village_thanks_list(),public.elf_village_thanks_send(uuid),public.elf_village_thanks_read(uuid),public.elf_village_thanks_announce(uuid[]) to authenticated;

-- 20261217031406-companion_ball_skins.sql
CREATE OR REPLACE FUNCTION elf_village_private.companion_checkout_price(p_item text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select case p_item when 'toy:tennis:fixed' then 3 when 'toy:football:fixed' then 5 when 'toy:candy:fixed' then 5 when 'toy:basketball:fixed' then 5 when 'toy:pudding:fixed' then 8 when 'toy:gold:fixed' then 10 when 'toy:championship:fixed' then 15 else (select v.cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('neck:hollyTag',7),('neck:pawTag',6),('neck:candyTag',6),('neck:giftTag',7),('neck:treeTag',7),('neck:bellDuo',8),('neck:crystalTag',8),('neck:gemTag',8),('neck:cookieTag',7),('neck:ribbonTag',8),('neck:flowerTag',7),('neck:crownTag',8),('neck:compassTag',8),('neck:knitScarf',9),('neck:tartanBandana',9),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost)
 where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2)
 and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3))
 and p_item<>'neck:plain:red') end
$function$;
CREATE OR REPLACE FUNCTION public.elf_village_save_look(p_species text, p_appearance jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;begin
 if p_appearance is null or jsonb_typeof(p_appearance)<>'object' or octet_length(p_appearance::text)>4000 then raise exception 'Invalid companion appearance';end if;
 if not exists(select 1 from elf_village_private.companions where player_id=a and species=p_species) then raise exception 'Companion not adopted';end if;
 for k,v in select key,value from jsonb_each_text(p_appearance) loop
  if k not in ('name','size','manual','eyeMode','eyeL','eyeR','lashes','ears','eyewear','glassesColor','coat','texture','neck','collar','dress','dressColor','bodywear','bodyColor','ballSkin') or char_length(coalesce(v,''))>80 then raise exception 'Invalid companion setting';end if;
  if k='ballSkin' and (v is null or (v<>'classic' and (elf_village_private.companion_checkout_price('toy:'||v||':fixed') is null or not exists(select 1 from elf_village_private.wardrobe where player_id=a and item='toy:'||v||':fixed')))) then raise exception 'Toy not owned';end if;
  if k in ('neck','dress','eyewear','bodywear') and coalesce(v,'none')<>'none' and not exists(select 1 from elf_village_private.wardrobe where player_id=a and item=elf_village_private.companion_variant(k,v,p_appearance->>elf_village_private.companion_item_colour_field(k))) then raise exception 'Accessory not owned';end if;
 end loop;
 update elf_village_private.companions set appearance=p_appearance where player_id=a and species=p_species;
 return elf_village_private.store_state(a);
end $function$;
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
  update elf_village_private.adoption_residents set appearance=own.appearance||'{"neck":"none","dress":"none","eyewear":"none","bodywear":"none","ballSkin":"classic"}'::jsonb,arrived_at=now() where id=own.resident_id;
  delete from elf_village_private.companions where player_id=a and resident_id=own.resident_id;
  return elf_village_private.store_state(a);
 elsif p_kind='buy' then
  select v.cost into cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('neck:hollyTag',7),('neck:pawTag',6),('neck:candyTag',6),('neck:giftTag',7),('neck:treeTag',7),('neck:bellDuo',8),('neck:crystalTag',8),('neck:gemTag',8),('neck:cookieTag',7),('neck:ribbonTag',8),('neck:flowerTag',7),('neck:crownTag',8),('neck:compassTag',8),('neck:knitScarf',9),('neck:tartanBandana',9),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost) where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2) and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3));
  if cost is null then raise exception 'Unknown accessory';end if;
  if p_item='neck:plain:red' and exists(select 1 from elf_village_private.companions where player_id=a) then insert into elf_village_private.wardrobe(player_id,item) values(a,p_item) on conflict do nothing;return elf_village_private.store_state(a);end if;
  if exists(select 1 from elf_village_private.wardrobe where player_id=a and item=p_item) then return elf_village_private.store_state(a);end if;
 else raise exception 'Unknown purchase';end if;
 update elf_admin_private.snowball_wallets set balance=balance-cost,updated_at=now() where player_id=a and balance>=cost returning balance into b;
 if not found then raise exception 'Not enough snowballs';end if;
 perform elf_village_private.award_spend(a,cost,p_kind<>'adopt');
 if p_kind='adopt' then insert into elf_village_private.companions(player_id,species,appearance,resident_id) values(a,r.species,r.appearance,r.id);perform elf_village_private.refill_adoptions();else insert into elf_village_private.wardrobe(player_id,item) values(a,p_item);end if;
 return elf_village_private.store_state(a);
end $function$;

-- 20261217031831-companion_ball_skin_gift_safety.sql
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
  if f='toy' and cfg->>'ballSkin'=split_part(p_item,':',2) then return 0;end if;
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
end $function$;
CREATE OR REPLACE FUNCTION elf_village_private.gift_thanks_usage(a uuid, i text)
 RETURNS text
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare av jsonb; d jsonb; pet jsonb; f text:=split_part(i,':',2); v text:=split_part(i,':',3); col text:=split_part(i,':',4); k text;
begin
 if i like 'clothing:%' then
  select avatar_config into av from public.profiles where id=a;
  if av->>f=v and (f='held' or av->>elf_village_private.elf_colour_field(f)=col) and (f not in ('outfit','trousers') or coalesce(av->>'fullOutfit','0')='0') then return 'elf'; end if;
 elsif i like 'toy:%' then
  select appearance into pet from elf_village_private.companions where player_id=a;
  if pet->>'ballSkin'=f then return 'pet';end if;
 elsif split_part(i,':',1) in ('neck','dress','eyewear','bodywear') then
  k:=split_part(i,':',1);
  select appearance into pet from elf_village_private.companions where player_id=a;
  if pet->>k=f and elf_village_private.companion_variant(k,f,pet->>elf_village_private.companion_item_colour_field(k))=i then return 'pet'; end if;
 elsif i like 'house:%' or i like 'tree:%' or i='houseStrings' then
  select design into d from elf_village_private.cottages where player_id=a;
  if i like 'house:%' and d->'houseStyles'->>f=v then return 'house'; end if;
  if i like 'tree:%' then
   if exists(select 1 from jsonb_array_elements(coalesce(d->'decorations','[]'::jsonb)) e where e->>'key'=f) then return 'tree'; end if;
   if exists(select 1 from jsonb_each_text(coalesce(d->'houseLighting','{}'::jsonb)) e where (case e.value when 'warm' then 'treeWarm' when 'multi' then 'treeMulti' when 'ice' then 'treeLightClassicIce' when 'icicles' then 'treeLightIcicleIce' else e.value end)=f) then return 'house'; end if;
  end if;
 end if;
 return null;
end $function$;
CREATE OR REPLACE FUNCTION public.elf_village_save_look(p_species text, p_appearance jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if p_appearance is null or jsonb_typeof(p_appearance)<>'object' or octet_length(p_appearance::text)>4000 then raise exception 'Invalid companion appearance';end if;
 if not exists(select 1 from elf_village_private.companions where player_id=a and species=p_species) then raise exception 'Companion not adopted';end if;
 for k,v in select key,value from jsonb_each_text(p_appearance) loop
  if k not in ('name','size','manual','eyeMode','eyeL','eyeR','lashes','ears','eyewear','glassesColor','coat','texture','neck','collar','dress','dressColor','bodywear','bodyColor','ballSkin') or char_length(coalesce(v,''))>80 then raise exception 'Invalid companion setting';end if;
  if k='ballSkin' and (v is null or (v<>'classic' and (elf_village_private.companion_checkout_price('toy:'||v||':fixed') is null or not exists(select 1 from elf_village_private.wardrobe where player_id=a and item='toy:'||v||':fixed')))) then raise exception 'Toy not owned';end if;
  if k in ('neck','dress','eyewear','bodywear') and coalesce(v,'none')<>'none' and not exists(select 1 from elf_village_private.wardrobe where player_id=a and item=elf_village_private.companion_variant(k,v,p_appearance->>elf_village_private.companion_item_colour_field(k))) then raise exception 'Accessory not owned';end if;
 end loop;
 update elf_village_private.companions set appearance=p_appearance where player_id=a and species=p_species;
 return elf_village_private.store_state(a);
end $function$;

-- 20261217045718-companion_ball_collection_expansion.sql
CREATE OR REPLACE FUNCTION elf_village_private.companion_checkout_price(p_item text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select case p_item when 'toy:tennis:fixed' then 3 when 'toy:football:fixed' then 5 when 'toy:candy:fixed' then 5 when 'toy:basketball:fixed' then 5 when 'toy:pudding:fixed' then 8 when 'toy:gold:fixed' then 10 when 'toy:championship:fixed' then 15 when 'toy:snow:fixed' then 2 when 'toy:beach:fixed' then 4 when 'toy:golf:fixed' then 4 when 'toy:eight:fixed' then 5 when 'toy:rainbow:fixed' then 5 when 'toy:watermelon:fixed' then 5 when 'toy:ladybird:fixed' then 5 when 'toy:ginger:fixed' then 6 when 'toy:flake:fixed' then 6 when 'toy:bauble:fixed' then 7 when 'toy:present:fixed' then 7 when 'toy:disco:fixed' then 8 when 'toy:earth:fixed' then 8 when 'toy:moon:fixed' then 8 when 'toy:crystal:fixed' then 10 when 'toy:galaxy:fixed' then 12 else (select v.cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('neck:hollyTag',7),('neck:pawTag',6),('neck:candyTag',6),('neck:giftTag',7),('neck:treeTag',7),('neck:bellDuo',8),('neck:crystalTag',8),('neck:gemTag',8),('neck:cookieTag',7),('neck:ribbonTag',8),('neck:flowerTag',7),('neck:crownTag',8),('neck:compassTag',8),('neck:knitScarf',9),('neck:tartanBandana',9),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost)
 where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2)
 and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3))
 and p_item<>'neck:plain:red') end
$function$;

-- 20261217103852-shared_companion_coats_v1.sql
CREATE OR REPLACE FUNCTION elf_village_private.companion_variant(p text, v text, c text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select p||':'||v||':'||case when p='bodywear' and v ~ '^C(0[1-9]|1[0-9]|20)$' then 'fixed'
 when p='dress' and v in ('holly','lights','baubles') then 'fixed'
 when p='eyewear' and c in ('black','red','green','blue','gold','purple','pink','ice') then c
 when p<>'eyewear' and c in ('red','green','blue','gold','purple','pink','ice') then c
 when p='eyewear' then 'black' when p='bodywear' then 'green' else 'red' end
$function$;

CREATE OR REPLACE FUNCTION elf_village_private.companion_checkout_price(p_item text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select case p_item when 'toy:tennis:fixed' then 3 when 'toy:football:fixed' then 5 when 'toy:candy:fixed' then 5 when 'toy:basketball:fixed' then 5 when 'toy:pudding:fixed' then 8 when 'toy:gold:fixed' then 10 when 'toy:championship:fixed' then 15 when 'toy:snow:fixed' then 2 when 'toy:beach:fixed' then 4 when 'toy:golf:fixed' then 4 when 'toy:eight:fixed' then 5 when 'toy:rainbow:fixed' then 5 when 'toy:watermelon:fixed' then 5 when 'toy:ladybird:fixed' then 5 when 'toy:ginger:fixed' then 6 when 'toy:flake:fixed' then 6 when 'toy:bauble:fixed' then 7 when 'toy:present:fixed' then 7 when 'toy:disco:fixed' then 8 when 'toy:earth:fixed' then 8 when 'toy:moon:fixed' then 8 when 'toy:crystal:fixed' then 10 when 'toy:galaxy:fixed' then 12 else (select v.cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('neck:hollyTag',7),('neck:pawTag',6),('neck:candyTag',6),('neck:giftTag',7),('neck:treeTag',7),('neck:bellDuo',8),('neck:crystalTag',8),('neck:gemTag',8),('neck:cookieTag',7),('neck:ribbonTag',8),('neck:flowerTag',7),('neck:crownTag',8),('neck:compassTag',8),('neck:knitScarf',9),('neck:tartanBandana',9),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12),('bodywear:C01',10),('bodywear:C02',10),('bodywear:C03',10),('bodywear:C04',10),('bodywear:C05',10),('bodywear:C06',10),('bodywear:C07',10),('bodywear:C08',10),('bodywear:C09',10),('bodywear:C10',10),('bodywear:C11',12),('bodywear:C12',12),('bodywear:C13',12),('bodywear:C14',12),('bodywear:C15',12),('bodywear:C16',12),('bodywear:C17',12),('bodywear:C18',12),('bodywear:C19',12),('bodywear:C20',12)) v(item,cost)
 where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2)
 and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3))
 and p_item<>'neck:plain:red') end
$function$;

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
  update elf_village_private.adoption_residents set appearance=own.appearance||'{"neck":"none","dress":"none","eyewear":"none","bodywear":"none","ballSkin":"classic"}'::jsonb,arrived_at=now() where id=own.resident_id;
  delete from elf_village_private.companions where player_id=a and resident_id=own.resident_id;
  return elf_village_private.store_state(a);
 elsif p_kind='buy' then
  select v.cost into cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('neck:hollyTag',7),('neck:pawTag',6),('neck:candyTag',6),('neck:giftTag',7),('neck:treeTag',7),('neck:bellDuo',8),('neck:crystalTag',8),('neck:gemTag',8),('neck:cookieTag',7),('neck:ribbonTag',8),('neck:flowerTag',7),('neck:crownTag',8),('neck:compassTag',8),('neck:knitScarf',9),('neck:tartanBandana',9),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost) where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2) and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3));
  if cost is null and p_item like 'bodywear:C%' then cost:=elf_village_private.companion_checkout_price(p_item);end if;
  if cost is null then raise exception 'Unknown accessory';end if;
  if p_item='neck:plain:red' and exists(select 1 from elf_village_private.companions where player_id=a) then insert into elf_village_private.wardrobe(player_id,item) values(a,p_item) on conflict do nothing;return elf_village_private.store_state(a);end if;
  if exists(select 1 from elf_village_private.wardrobe where player_id=a and item=p_item) then return elf_village_private.store_state(a);end if;
 else raise exception 'Unknown purchase';end if;
 update elf_admin_private.snowball_wallets set balance=balance-cost,updated_at=now() where player_id=a and balance>=cost returning balance into b;
 if not found then raise exception 'Not enough snowballs';end if;
 perform elf_village_private.award_spend(a,cost,p_kind<>'adopt');
 if p_kind='adopt' then insert into elf_village_private.companions(player_id,species,appearance,resident_id) values(a,r.species,r.appearance,r.id);perform elf_village_private.refill_adoptions();else insert into elf_village_private.wardrobe(player_id,item) values(a,p_item);end if;
 return elf_village_private.store_state(a);
end $function$;

-- 20261217111631-workshop_shop_prices_dec17.sql
-- Workshop shop price revision and shared coat compatibility.
-- Retain all ownership, receipts, balances and pending gifts.
update elf_village_private.shop_catalog set price=case when category='tree' then case price when 1 then 2 when 3 then 4 when 4 then 6 else price end when category='house' then 6 when category='clothes' then case split_part(item,':',1)||':'||split_part(item,':',2)||':'||split_part(item,':',3) when 'clothing:hat:3' then 8
when 'clothing:hat:5' then 10
when 'clothing:hat:6' then 10
when 'clothing:hat:9' then 10
when 'clothing:outfit:2' then 10
when 'clothing:outfit:3' then 10
when 'clothing:outfit:5' then 13
when 'clothing:outfit:6' then 10
when 'clothing:outfit:9' then 10
when 'clothing:outfit:10' then 10
when 'clothing:outfit:11' then 13
when 'clothing:outfit:12' then 13
when 'clothing:trousers:4' then 8
when 'clothing:trousers:5' then 8
when 'clothing:trousers:7' then 8
when 'clothing:trousers:8' then 8
when 'clothing:trousers:9' then 8
when 'clothing:boots:1' then 8
when 'clothing:boots:4' then 12
when 'clothing:boots:7' then 12
when 'clothing:outfit:13' then 12
when 'clothing:outfit:14' then 13
when 'clothing:outfit:15' then 12
when 'clothing:outfit:16' then 13
when 'clothing:outfit:17' then 12
when 'clothing:held:16' then 7
when 'clothing:held:17' then 8
when 'clothing:held:18' then 9
when 'clothing:held:19' then 7
when 'clothing:held:20' then 8
when 'clothing:held:21' then 9
when 'clothing:held:22' then 7
when 'clothing:held:23' then 8
when 'clothing:outfit:18' then 12
when 'clothing:outfit:19' then 13
when 'clothing:outfit:20' then 15
when 'clothing:outfit:21' then 12
when 'clothing:outfit:22' then 13
when 'clothing:outfit:23' then 15
when 'clothing:outfit:24' then 12
when 'clothing:outfit:25' then 13
when 'clothing:outfit:26' then 15
when 'clothing:outfit:27' then 12
when 'clothing:outfit:28' then 13
when 'clothing:outfit:29' then 15
when 'clothing:outfit:30' then 12
when 'clothing:outfit:31' then 13
when 'clothing:outfit:32' then 15
when 'clothing:held:24' then 7
when 'clothing:held:25' then 8
when 'clothing:held:26' then 9
when 'clothing:held:27' then 10
when 'clothing:held:28' then 7
when 'clothing:held:29' then 8
when 'clothing:held:30' then 9
when 'clothing:held:31' then 10
when 'clothing:held:32' then 7
when 'clothing:held:33' then 8
when 'clothing:held:34' then 9
when 'clothing:held:35' then 10
when 'clothing:held:36' then 7
when 'clothing:held:37' then 8
when 'clothing:held:38' then 9
else price end else price end where category in ('tree','house','clothes');
CREATE OR REPLACE FUNCTION elf_village_private.companion_variant(p text, v text, c text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select p||':'||v||':'||case when p='bodywear' and v ~ '^C(0[1-9]|1[0-9]|20)$' then 'fixed'
 when p='dress' and v in ('holly','lights','baubles') then 'fixed'
 when p='eyewear' and c in ('black','red','green','blue','gold','purple','pink','ice') then c
 when p<>'eyewear' and c in ('red','green','blue','gold','purple','pink','ice') then c
 when p='eyewear' then 'black' when p='bodywear' then 'green' else 'red' end
$function$;

CREATE OR REPLACE FUNCTION elf_village_private.companion_checkout_price(p_item text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select case p_item when 'toy:tennis:fixed' then 4 when 'toy:football:fixed' then 7 when 'toy:candy:fixed' then 7 when 'toy:basketball:fixed' then 7 when 'toy:pudding:fixed' then 10 when 'toy:gold:fixed' then 15 when 'toy:championship:fixed' then 25 when 'toy:snow:fixed' then 3 when 'toy:beach:fixed' then 5 when 'toy:golf:fixed' then 5 when 'toy:eight:fixed' then 7 when 'toy:rainbow:fixed' then 7 when 'toy:watermelon:fixed' then 7 when 'toy:ladybird:fixed' then 7 when 'toy:ginger:fixed' then 8 when 'toy:flake:fixed' then 8 when 'toy:bauble:fixed' then 9 when 'toy:present:fixed' then 9 when 'toy:disco:fixed' then 10 when 'toy:earth:fixed' then 10 when 'toy:moon:fixed' then 10 when 'toy:crystal:fixed' then 15 when 'toy:galaxy:fixed' then 18 else (select v.cost from (values ('neck:plain',5),('neck:bell',7),('neck:star',8),('neck:bow',7),('neck:scarf',9),('neck:tie',9),('neck:heart',8),('neck:moon',8),('neck:snowflake',9),('neck:medal',9),('neck:bandana',10),('neck:hollyTag',9),('neck:pawTag',8),('neck:candyTag',8),('neck:giftTag',9),('neck:treeTag',9),('neck:bellDuo',10),('neck:crystalTag',10),('neck:gemTag',10),('neck:cookieTag',9),('neck:ribbonTag',10),('neck:flowerTag',9),('neck:crownTag',10),('neck:compassTag',10),('neck:knitScarf',12),('neck:tartanBandana',12),('dress:santa',10),('dress:beanie',9),('dress:bobble',10),('dress:headbow',7),('dress:holly',6),('dress:lights',12),('dress:baubles',10),('eyewear:round',8),('eyewear:square',8),('eyewear:sunglasses',10),('bodywear:jumper',12),('bodywear:coat',15),('bodywear:C01',12),('bodywear:C02',12),('bodywear:C03',12),('bodywear:C04',12),('bodywear:C05',12),('bodywear:C06',12),('bodywear:C07',12),('bodywear:C08',12),('bodywear:C09',12),('bodywear:C10',12),('bodywear:C11',15),('bodywear:C12',15),('bodywear:C13',15),('bodywear:C14',15),('bodywear:C15',15),('bodywear:C16',15),('bodywear:C17',15),('bodywear:C18',15),('bodywear:C19',15),('bodywear:C20',15)) v(item,cost)
 where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2)
 and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3))
 and p_item<>'neck:plain:red') end
$function$;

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
  cost:=25;
 elsif p_kind='rehome' then
  perform elf_village_private.refill_adoptions();
  select * into own from elf_village_private.companions where player_id=a for update;
  if not found or own.resident_id::text is distinct from p_item then raise exception 'Companion has changed';end if;
  update elf_village_private.adoption_residents set appearance=own.appearance||'{"neck":"none","dress":"none","eyewear":"none","bodywear":"none","ballSkin":"classic"}'::jsonb,arrived_at=now() where id=own.resident_id;
  delete from elf_village_private.companions where player_id=a and resident_id=own.resident_id;
  return elf_village_private.store_state(a);
 elsif p_kind='buy' then
  select v.cost into cost from (values ('neck:plain',5),('neck:bell',7),('neck:star',8),('neck:bow',7),('neck:scarf',9),('neck:tie',9),('neck:heart',8),('neck:moon',8),('neck:snowflake',9),('neck:medal',9),('neck:bandana',10),('neck:hollyTag',9),('neck:pawTag',8),('neck:candyTag',8),('neck:giftTag',9),('neck:treeTag',9),('neck:bellDuo',10),('neck:crystalTag',10),('neck:gemTag',10),('neck:cookieTag',9),('neck:ribbonTag',10),('neck:flowerTag',9),('neck:crownTag',10),('neck:compassTag',10),('neck:knitScarf',12),('neck:tartanBandana',12),('dress:santa',10),('dress:beanie',9),('dress:bobble',10),('dress:headbow',7),('dress:holly',6),('dress:lights',12),('dress:baubles',10),('eyewear:round',8),('eyewear:square',8),('eyewear:sunglasses',10),('bodywear:jumper',12),('bodywear:coat',15)) v(item,cost) where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2) and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3));
  if cost is null then cost:=elf_village_private.companion_checkout_price(p_item);end if;
  if cost is null then raise exception 'Unknown accessory';end if;
  if p_item='neck:plain:red' and exists(select 1 from elf_village_private.companions where player_id=a) then insert into elf_village_private.wardrobe(player_id,item) values(a,p_item) on conflict do nothing;return elf_village_private.store_state(a);end if;
  if exists(select 1 from elf_village_private.wardrobe where player_id=a and item=p_item) then return elf_village_private.store_state(a);end if;
 else raise exception 'Unknown purchase';end if;
 update elf_admin_private.snowball_wallets set balance=balance-cost,updated_at=now() where player_id=a and balance>=cost returning balance into b;
 if not found then raise exception 'Not enough snowballs';end if;
 perform elf_village_private.award_spend(a,cost,p_kind<>'adopt');
 if p_kind='adopt' then insert into elf_village_private.companions(player_id,species,appearance,resident_id) values(a,r.species,r.appearance,r.id);perform elf_village_private.refill_adoptions();else insert into elf_village_private.wardrobe(player_id,item) values(a,p_item);end if;
 return elf_village_private.store_state(a);
end $function$;

CREATE OR REPLACE FUNCTION elf_village_private.store_state(a uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select jsonb_build_object('balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'adopted',coalesce((select jsonb_agg(species order by adopted_at) from elf_village_private.companions where player_id=a),'[]'::jsonb),'owned',coalesce((select jsonb_agg(item order by item) from elf_village_private.wardrobe where player_id=a),'[]'::jsonb),'looks',coalesce((select jsonb_object_agg(species,appearance) from elf_village_private.companions where player_id=a),'{}'::jsonb),'residents',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'species',r.species,'appearance',r.appearance,'price',25) order by r.arrived_at,r.id) from (select r.* from elf_village_private.adoption_residents r where not exists(select 1 from elf_village_private.companions o where o.resident_id=r.id) order by r.arrived_at,r.id limit 10) r),'[]'::jsonb),'companionId',(select resident_id from elf_village_private.companions where player_id=a));
$function$;

-- dec18-approved-bottoms-toppers.sql
-- Add-only approved legwear and tree topper catalogue. Existing item IDs and ownership are unchanged.
ALTER TABLE public.profiles DROP CONSTRAINT profiles_avatar_config_valid;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_avatar_config_valid CHECK (((avatar_config IS NULL) OR ((jsonb_typeof(avatar_config) = 'object'::text) AND (avatar_config ?& ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) AND ((avatar_config - ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) = '{}'::jsonb) AND (jsonb_typeof((avatar_config -> 'skin'::text)) = 'number'::text) AND ((avatar_config ->> 'skin'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'face'::text)) = 'number'::text) AND ((avatar_config ->> 'face'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'hair'::text)) = 'number'::text) AND ((avatar_config ->> 'hair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text])) AND (jsonb_typeof((avatar_config -> 'hairColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hairColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'eyes'::text)) = 'number'::text) AND ((avatar_config ->> 'eyes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'eyeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'eyeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'mouth'::text)) = 'number'::text) AND ((avatar_config ->> 'mouth'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'hat'::text)) = 'number'::text) AND ((avatar_config ->> 'hat'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'hatColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hatColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'outfit'::text)) = 'number'::text) AND ((avatar_config ->> 'outfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text, '24'::text, '25'::text, '26'::text, '27'::text, '28'::text, '29'::text, '30'::text, '31'::text, '32'::text])) AND (jsonb_typeof((avatar_config -> 'outfitColor'::text)) = 'number'::text) AND ((avatar_config ->> 'outfitColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'eyewear'::text)) = 'number'::text) AND ((avatar_config ->> 'eyewear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text])) AND (jsonb_typeof((avatar_config -> 'facialHair'::text)) = 'number'::text) AND ((avatar_config ->> 'facialHair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'freckles'::text)) = 'number'::text) AND ((avatar_config ->> 'freckles'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'earrings'::text)) = 'number'::text) AND ((avatar_config ->> 'earrings'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text])) AND (jsonb_typeof((avatar_config -> 'held'::text)) = 'number'::text) AND ((avatar_config ->> 'held'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text, '24'::text, '25'::text, '26'::text, '27'::text, '28'::text, '29'::text, '30'::text, '31'::text, '32'::text, '33'::text, '34'::text, '35'::text, '36'::text, '37'::text, '38'::text])) AND (jsonb_typeof((avatar_config -> 'silhouette'::text)) = 'number'::text) AND ((avatar_config ->> 'silhouette'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lashes'::text)) = 'number'::text) AND ((avatar_config ->> 'lashes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lips'::text)) = 'number'::text) AND ((avatar_config ->> 'lips'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'fullOutfit'::text)) = 'number'::text) AND ((avatar_config ->> 'fullOutfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'fullColor'::text)) = 'number'::text) AND ((avatar_config ->> 'fullColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'bottomColor'::text)) = 'number'::text) AND ((avatar_config ->> 'bottomColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'shoeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'shoeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text])) AND (jsonb_typeof((avatar_config -> 'height'::text)) = 'number'::text) AND ((avatar_config ->> 'height'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'build'::text)) = 'number'::text) AND ((avatar_config ->> 'build'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'ear'::text)) = 'number'::text) AND ((avatar_config ->> 'ear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'trousers'::text)) = 'number'::text) AND ((avatar_config ->> 'trousers'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text, '24'::text, '25'::text, '26'::text, '27'::text, '28'::text, '29'::text])) AND (jsonb_typeof((avatar_config -> 'boots'::text)) = 'number'::text) AND ((avatar_config ->> 'boots'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'bg'::text)) = 'number'::text) AND ((avatar_config ->> 'bg'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])))));
CREATE OR REPLACE FUNCTION public.elf_village_save_cottage(p_design jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;d jsonb;pt jsonb;points jsonb;rec record;n integer;used integer:=0;style text;keyname text;lastx numeric;lasty numeric;len numeric;x numeric;y numeric;point_index integer;breaks jsonb;break_index integer;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if p_design is null or jsonb_typeof(p_design)<>'object' or octet_length(p_design::text)>300000 then raise exception 'Invalid cottage';end if;
 for k,v in select key,value from jsonb_each_text(p_design - 'decorations' - 'houseStyles' - 'houseLighting') loop
 if not ((k='treeStyle' and v in ('frosted','fir','spruce','golden','snow')) or (k='roof' and v in ('0','1','2','3')) or (k='wall' and v in ('0','1','2','3','4')) or (k='door' and v in ('0','1','2','3')) or (k='wallStyle' and v in ('plain','panels','vertical','brick','stone','logs','planks','shingles'))) then raise exception 'Invalid cottage setting';end if;end loop;
 if p_design?'decorations' then
 if jsonb_typeof(p_design->'decorations')<>'array' or jsonb_array_length(p_design->'decorations')>500 then raise exception 'Invalid decorations';end if;
 for rec in select elem->>'key' as item,count(*) as qty from jsonb_array_elements(p_design->'decorations') elem group by 1 loop
 if rec.item not in ('treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') and not exists(select 1 from elf_village_private.shop_inventory i join elf_village_private.shop_catalog c using(item) where i.player_id=a and i.item='tree:'||rec.item and c.category='tree' and i.quantity>=rec.qty) then raise exception 'Decoration not owned';end if;end loop;
 if (select count(*) from jsonb_array_elements(p_design->'decorations') as elem(value) where elem.value->>'key' in ('star','bow','fairy','angel','starRed','starBlue','starPink','starGreen','starSilver','starPurple','bowGold','bowBlue','bowPink','bowGreen','bowSilver','bowPurple','fairyRed','fairyGold','fairyBlue','fairyPink','fairyGreen','fairySilver','angelRed','angelGold','angelBlue','angelPink','angelGreen','angelSilver','angelPurple','topperCrystalGold','topperCrystalSilver','topperCrystalRed','topperCrystalGreen','topperCrystalBlue','topperCrystalPink','topperCrystalPurple','topperBurstGold','topperBurstSilver','topperBurstRed','topperBurstGreen','topperBurstBlue','topperBurstPink','topperBurstPurple','topperCrownGold','topperCrownSilver','topperCrownRed','topperCrownGreen','topperCrownBlue','topperCrownPink','topperCrownPurple','topperDoveGold','topperDoveSilver','topperDoveRed','topperDoveGreen','topperDoveBlue','topperDovePink','topperDovePurple','topperBellGold','topperBellSilver','topperBellRed','topperBellGreen','topperBellBlue','topperBellPink','topperBellPurple','topperSnowmanGold','topperSnowmanSilver','topperSnowmanRed','topperSnowmanGreen','topperSnowmanBlue','topperSnowmanPink','topperSnowmanPurple','topperNutcrackerGold','topperNutcrackerSilver','topperNutcrackerRed','topperNutcrackerGreen','topperNutcrackerBlue','topperNutcrackerPink','topperNutcrackerPurple','topperFinialGold','topperFinialSilver','topperFinialRed','topperFinialGreen','topperFinialBlue','topperFinialPink','topperFinialPurple','topperT01Gold','topperT01Silver','topperT01Red','topperT01Green','topperT01Blue','topperT01Pink','topperT01Purple','topperT02Gold','topperT02Silver','topperT02Red','topperT02Green','topperT02Blue','topperT02Pink','topperT02Purple','topperT03Gold','topperT03Silver','topperT03Red','topperT03Green','topperT03Blue','topperT03Pink','topperT03Purple','topperT04Gold','topperT04Silver','topperT04Red','topperT04Green','topperT04Blue','topperT04Pink','topperT04Purple','topperT05Gold','topperT05Silver','topperT05Red','topperT05Green','topperT05Blue','topperT05Pink','topperT05Purple','topperT06Gold','topperT06Silver','topperT06Red','topperT06Green','topperT06Blue','topperT06Pink','topperT06Purple','topperT07Gold','topperT07Silver','topperT07Red','topperT07Green','topperT07Blue','topperT07Pink','topperT07Purple','topperT08Gold','topperT08Silver','topperT08Red','topperT08Green','topperT08Blue','topperT08Pink','topperT08Purple','topperT09Gold','topperT09Silver','topperT09Red','topperT09Green','topperT09Blue','topperT09Pink','topperT09Purple','topperT10Gold','topperT10Silver','topperT10Red','topperT10Green','topperT10Blue','topperT10Pink','topperT10Purple','topperT11Gold','topperT11Silver','topperT11Red','topperT11Green','topperT11Blue','topperT11Pink','topperT11Purple','topperT12Gold','topperT12Silver','topperT12Red','topperT12Green','topperT12Blue','topperT12Pink','topperT12Purple','topperT13Gold','topperT13Silver','topperT13Red','topperT13Green','topperT13Blue','topperT13Pink','topperT13Purple','topperT14Gold','topperT14Silver','topperT14Red','topperT14Green','topperT14Blue','topperT14Pink','topperT14Purple','topperT15Gold','topperT15Silver','topperT15Red','topperT15Green','topperT15Blue','topperT15Pink','topperT15Purple','topperT16Gold','topperT16Silver','topperT16Red','topperT16Green','topperT16Blue','topperT16Pink','topperT16Purple','topperT17Gold','topperT17Silver','topperT17Red','topperT17Green','topperT17Blue','topperT17Pink','topperT17Purple','topperT18Gold','topperT18Silver','topperT18Red','topperT18Green','topperT18Blue','topperT18Pink','topperT18Purple','topperT19Gold','topperT19Silver','topperT19Red','topperT19Green','topperT19Blue','topperT19Pink','topperT19Purple','topperT20Gold','topperT20Silver','topperT20Red','topperT20Green','topperT20Blue','topperT20Pink','topperT20Purple'))>1 then raise exception 'Only one tree topper';end if;
 for d in select value from jsonb_array_elements(p_design->'decorations') loop
 if d->>'key' in ('treeWarm','treeMulti','tinselGold','tinselSilver','tinselRed','tinselGreen','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce','garlandPearlGold','garlandPearlSilver','garlandPearlRed','garlandPearlGreen','garlandRibbonGold','garlandRibbonSilver','garlandRibbonRed','garlandRibbonGreen','garlandCranberryGold','garlandCranberrySilver','garlandCranberryRed','garlandCranberryGreen') then
 points:=d->'points';if jsonb_typeof(points) is distinct from 'array' or jsonb_array_length(points) not between 2 and 600 then raise exception 'Invalid strand';end if;
 breaks:=coalesce(d->'breaks','[]'::jsonb);if jsonb_typeof(breaks)<>'array' or jsonb_array_length(breaks)>300 then raise exception 'Invalid strand breaks';end if;
 for break_index in select (value#>>'{}')::integer from jsonb_array_elements(breaks) loop if break_index<2 or break_index>jsonb_array_length(points)-2 or not (breaks @> to_jsonb(array[break_index])) or breaks @> to_jsonb(array[break_index-1]) then raise exception 'Invalid strand break';end if;end loop;
 lastx:=null;lasty:=null;len:=0;point_index:=0;
 for pt in select value from jsonb_array_elements(points) loop
 if jsonb_typeof(pt->'x') is distinct from 'number' or jsonb_typeof(pt->'y') is distinct from 'number' then raise exception 'Invalid strand point';end if;
 x:=(pt->>'x')::numeric;y:=(pt->>'y')::numeric;if x not between 226 and 382 or y not between 136 and 325 then raise exception 'Outside tree';end if;
 if lastx is not null and not (breaks @> to_jsonb(array[point_index])) then len:=len+sqrt((x-lastx)^2+(y-lasty)^2);end if;lastx:=x;lasty:=y;point_index:=point_index+1;
 end loop;
 if len not between .1 and 301 then raise exception 'Invalid strand length';end if;
 else
 if jsonb_typeof(d->'x') is distinct from 'number' or jsonb_typeof(d->'y') is distinct from 'number' then raise exception 'Invalid decoration position';end if;
 x:=(d->>'x')::numeric;y:=(d->>'y')::numeric;
 if x not between 226 and 382 or y not between 128 and 325 then raise exception 'Outside tree';end if;
 end if;end loop;end if;
 if p_design?'houseStyles' then
 if jsonb_typeof(p_design->'houseStyles')<>'object' then raise exception 'Invalid house styles';end if;
 for k,v in select key,value from jsonb_each_text(p_design->'houseStyles') loop
 if k not in ('wreath','boxes','mat','stickers') then raise exception 'Invalid house decoration';end if;
 if v<>'none' and not exists(select 1 from elf_village_private.shop_inventory where player_id=a and item='house:'||k||':'||v) then raise exception 'House decoration not owned';end if;end loop;end if;
 if p_design?'houseLighting' then
 if jsonb_typeof(p_design->'houseLighting')<>'object' then raise exception 'Invalid lighting';end if;
 for k,v in select key,value from jsonb_each_text(p_design->'houseLighting') loop
 if k not in ('eaves','roof','windows','edges','door') or v not in ('warm','multi','ice','icicles','redgreen','treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') then raise exception 'Invalid lighting position';end if;
 used:=used+case when k in ('door','roof') then 1 else 2 end;end loop;
 end if;
 with placements as (select elem->>'key' as item,1 as qty from jsonb_array_elements(coalesce(p_design->'decorations','[]'::jsonb)) elem where elem->>'key' in ('treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') union all select case value when 'warm' then 'treeWarm' when 'multi' then 'treeMulti' when 'ice' then 'treeLightClassicIce' when 'icicles' then 'treeLightIcicleIce' else value end, case when key in ('door','roof') then 1 else 2 end from jsonb_each_text(coalesce(p_design->'houseLighting','{}'::jsonb))), totals as (select item,sum(qty) qty from placements group by item) select coalesce(sum(greatest(t.qty-coalesce(i.quantity,0),0)),0) into used from totals t left join elf_village_private.shop_inventory i on i.player_id=a and i.item='tree:'||t.item;
 if used>coalesce((select quantity from elf_village_private.shop_inventory where player_id=a and item='houseStrings'),0) then raise exception 'Not enough shared light strings';end if;
 insert into elf_village_private.cottages(player_id,design) values(a,p_design) on conflict(player_id) do update set design=excluded.design,updated_at=now();
 return p_design;
end $function$;
INSERT INTO elf_village_private.shop_catalog(item,price,category,reusable) VALUES
('clothing:trousers:10',8,'clothes',true),
('clothing:trousers:11',8,'clothes',true),
('clothing:trousers:12',8,'clothes',true),
('clothing:trousers:13',8,'clothes',true),
('clothing:trousers:14',8,'clothes',true),
('clothing:trousers:15',8,'clothes',true),
('clothing:trousers:16',8,'clothes',true),
('clothing:trousers:17',8,'clothes',true),
('clothing:trousers:18',8,'clothes',true),
('clothing:trousers:19',8,'clothes',true),
('clothing:trousers:20',12,'clothes',true),
('clothing:trousers:21',12,'clothes',true),
('clothing:trousers:22',12,'clothes',true),
('clothing:trousers:23',12,'clothes',true),
('clothing:trousers:24',12,'clothes',true),
('clothing:trousers:25',12,'clothes',true),
('clothing:trousers:26',12,'clothes',true),
('clothing:trousers:27',12,'clothes',true),
('clothing:trousers:28',12,'clothes',true),
('clothing:trousers:29',12,'clothes',true),
('tree:topperT01Gold',6,'tree',false),
('tree:topperT01Silver',6,'tree',false),
('tree:topperT01Red',6,'tree',false),
('tree:topperT01Green',6,'tree',false),
('tree:topperT01Blue',6,'tree',false),
('tree:topperT01Pink',6,'tree',false),
('tree:topperT01Purple',6,'tree',false),
('tree:topperT02Gold',6,'tree',false),
('tree:topperT02Silver',6,'tree',false),
('tree:topperT02Red',6,'tree',false),
('tree:topperT02Green',6,'tree',false),
('tree:topperT02Blue',6,'tree',false),
('tree:topperT02Pink',6,'tree',false),
('tree:topperT02Purple',6,'tree',false),
('tree:topperT03Gold',6,'tree',false),
('tree:topperT03Silver',6,'tree',false),
('tree:topperT03Red',6,'tree',false),
('tree:topperT03Green',6,'tree',false),
('tree:topperT03Blue',6,'tree',false),
('tree:topperT03Pink',6,'tree',false),
('tree:topperT03Purple',6,'tree',false),
('tree:topperT04Gold',6,'tree',false),
('tree:topperT04Silver',6,'tree',false),
('tree:topperT04Red',6,'tree',false),
('tree:topperT04Green',6,'tree',false),
('tree:topperT04Blue',6,'tree',false),
('tree:topperT04Pink',6,'tree',false),
('tree:topperT04Purple',6,'tree',false),
('tree:topperT05Gold',6,'tree',false),
('tree:topperT05Silver',6,'tree',false),
('tree:topperT05Red',6,'tree',false),
('tree:topperT05Green',6,'tree',false),
('tree:topperT05Blue',6,'tree',false),
('tree:topperT05Pink',6,'tree',false),
('tree:topperT05Purple',6,'tree',false),
('tree:topperT06Gold',6,'tree',false),
('tree:topperT06Silver',6,'tree',false),
('tree:topperT06Red',6,'tree',false),
('tree:topperT06Green',6,'tree',false),
('tree:topperT06Blue',6,'tree',false),
('tree:topperT06Pink',6,'tree',false),
('tree:topperT06Purple',6,'tree',false),
('tree:topperT07Gold',6,'tree',false),
('tree:topperT07Silver',6,'tree',false),
('tree:topperT07Red',6,'tree',false),
('tree:topperT07Green',6,'tree',false),
('tree:topperT07Blue',6,'tree',false),
('tree:topperT07Pink',6,'tree',false),
('tree:topperT07Purple',6,'tree',false),
('tree:topperT08Gold',6,'tree',false),
('tree:topperT08Silver',6,'tree',false),
('tree:topperT08Red',6,'tree',false),
('tree:topperT08Green',6,'tree',false),
('tree:topperT08Blue',6,'tree',false),
('tree:topperT08Pink',6,'tree',false),
('tree:topperT08Purple',6,'tree',false),
('tree:topperT09Gold',6,'tree',false),
('tree:topperT09Silver',6,'tree',false),
('tree:topperT09Red',6,'tree',false),
('tree:topperT09Green',6,'tree',false),
('tree:topperT09Blue',6,'tree',false),
('tree:topperT09Pink',6,'tree',false),
('tree:topperT09Purple',6,'tree',false),
('tree:topperT10Gold',6,'tree',false),
('tree:topperT10Silver',6,'tree',false),
('tree:topperT10Red',6,'tree',false),
('tree:topperT10Green',6,'tree',false),
('tree:topperT10Blue',6,'tree',false),
('tree:topperT10Pink',6,'tree',false),
('tree:topperT10Purple',6,'tree',false),
('tree:topperT11Gold',10,'tree',false),
('tree:topperT11Silver',10,'tree',false),
('tree:topperT11Red',10,'tree',false),
('tree:topperT11Green',10,'tree',false),
('tree:topperT11Blue',10,'tree',false),
('tree:topperT11Pink',10,'tree',false),
('tree:topperT11Purple',10,'tree',false),
('tree:topperT12Gold',10,'tree',false),
('tree:topperT12Silver',10,'tree',false),
('tree:topperT12Red',10,'tree',false),
('tree:topperT12Green',10,'tree',false),
('tree:topperT12Blue',10,'tree',false),
('tree:topperT12Pink',10,'tree',false),
('tree:topperT12Purple',10,'tree',false),
('tree:topperT13Gold',10,'tree',false),
('tree:topperT13Silver',10,'tree',false),
('tree:topperT13Red',10,'tree',false),
('tree:topperT13Green',10,'tree',false),
('tree:topperT13Blue',10,'tree',false),
('tree:topperT13Pink',10,'tree',false),
('tree:topperT13Purple',10,'tree',false),
('tree:topperT14Gold',10,'tree',false),
('tree:topperT14Silver',10,'tree',false),
('tree:topperT14Red',10,'tree',false),
('tree:topperT14Green',10,'tree',false),
('tree:topperT14Blue',10,'tree',false),
('tree:topperT14Pink',10,'tree',false),
('tree:topperT14Purple',10,'tree',false),
('tree:topperT15Gold',10,'tree',false),
('tree:topperT15Silver',10,'tree',false),
('tree:topperT15Red',10,'tree',false),
('tree:topperT15Green',10,'tree',false),
('tree:topperT15Blue',10,'tree',false),
('tree:topperT15Pink',10,'tree',false),
('tree:topperT15Purple',10,'tree',false),
('tree:topperT16Gold',10,'tree',false),
('tree:topperT16Silver',10,'tree',false),
('tree:topperT16Red',10,'tree',false),
('tree:topperT16Green',10,'tree',false),
('tree:topperT16Blue',10,'tree',false),
('tree:topperT16Pink',10,'tree',false),
('tree:topperT16Purple',10,'tree',false),
('tree:topperT17Gold',10,'tree',false),
('tree:topperT17Silver',10,'tree',false),
('tree:topperT17Red',10,'tree',false),
('tree:topperT17Green',10,'tree',false),
('tree:topperT17Blue',10,'tree',false),
('tree:topperT17Pink',10,'tree',false),
('tree:topperT17Purple',10,'tree',false),
('tree:topperT18Gold',10,'tree',false),
('tree:topperT18Silver',10,'tree',false),
('tree:topperT18Red',10,'tree',false),
('tree:topperT18Green',10,'tree',false),
('tree:topperT18Blue',10,'tree',false),
('tree:topperT18Pink',10,'tree',false),
('tree:topperT18Purple',10,'tree',false),
('tree:topperT19Gold',10,'tree',false),
('tree:topperT19Silver',10,'tree',false),
('tree:topperT19Red',10,'tree',false),
('tree:topperT19Green',10,'tree',false),
('tree:topperT19Blue',10,'tree',false),
('tree:topperT19Pink',10,'tree',false),
('tree:topperT19Purple',10,'tree',false),
('tree:topperT20Gold',10,'tree',false),
('tree:topperT20Silver',10,'tree',false),
('tree:topperT20Red',10,'tree',false),
('tree:topperT20Green',10,'tree',false),
('tree:topperT20Blue',10,'tree',false),
('tree:topperT20Pink',10,'tree',false),
('tree:topperT20Purple',10,'tree',false)
ON CONFLICT (item) DO NOTHING;

-- Each individual paid legwear colour must be purchasable, giftable and equippable.
INSERT INTO elf_village_private.shop_catalog(item,price,category,reusable)
SELECT s.item||':'||c.colour,s.price,s.category,s.reusable
FROM elf_village_private.shop_catalog s CROSS JOIN generate_series(0,9) AS c(colour)
WHERE s.item ~ '^clothing:trousers:(1[0-9]|2[0-9])$'
ON CONFLICT(item) DO NOTHING;
DO $legwear$ BEGIN
 IF (SELECT count(*) FROM elf_village_private.shop_catalog WHERE item ~ '^clothing:trousers:(1[0-9]|2[0-9]):[0-9]$') <> 200 THEN
 RAISE EXCEPTION 'Legwear colour variants incomplete'; END IF;
END $legwear$;


-- Approved companion merchandise: additive SKUs; existing ownership remains intact.
CREATE OR REPLACE FUNCTION elf_village_private.companion_variant(p text, v text, c text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select p||':'||v||':'||case when p='dress' and v in ('H01','H02','H07','H07L','H08','H08L','H13','H13L','H14','H14L','H15','H15L','H16','H16L','H17','H17L','H18','H18L','H19','H19L','H20','H20L','H21','H22','H23','H24','H25','H26','H27','H28','H29','H30','H31','H32','H33','H34','H35','H36','H37','H38','H39','H40') then 'fixed'
 when p='eyewear' and v in ('G01','G02','G03','G04','G05','G06','G07','G08','G09','G10','G11','G12','G13','G14','G15','G16') then 'fixed'
 when p='bodywear' and v ~ '^C(0[1-9]|1[0-9]|20)$' then 'fixed'
 when p='dress' and v in ('holly','lights','baubles') then 'fixed'
 when p='eyewear' and c in ('black','red','green','blue','gold','purple','pink','ice') then c
 when p<>'eyewear' and c in ('red','green','blue','gold','purple','pink','ice') then c
 when p='eyewear' then 'black' when p='bodywear' then 'green' else 'red' end
$function$;

CREATE OR REPLACE FUNCTION elf_village_private.companion_checkout_price(p_item text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select case p_item when 'toy:tennis:fixed' then 4 when 'toy:football:fixed' then 7 when 'toy:candy:fixed' then 7 when 'toy:basketball:fixed' then 7 when 'toy:pudding:fixed' then 10 when 'toy:gold:fixed' then 15 when 'toy:championship:fixed' then 25 when 'toy:snow:fixed' then 3 when 'toy:beach:fixed' then 5 when 'toy:golf:fixed' then 5 when 'toy:eight:fixed' then 7 when 'toy:rainbow:fixed' then 7 when 'toy:watermelon:fixed' then 7 when 'toy:ladybird:fixed' then 7 when 'toy:ginger:fixed' then 8 when 'toy:flake:fixed' then 8 when 'toy:bauble:fixed' then 9 when 'toy:present:fixed' then 9 when 'toy:disco:fixed' then 10 when 'toy:earth:fixed' then 10 when 'toy:moon:fixed' then 10 when 'toy:crystal:fixed' then 15 when 'toy:galaxy:fixed' then 18 when 'dress:H01:fixed' then 10 when 'dress:H02:fixed' then 10 when 'dress:H07:fixed' then 7 when 'dress:H07L:fixed' then 7 when 'dress:H08:fixed' then 7 when 'dress:H08L:fixed' then 7 when 'dress:H13:fixed' then 7 when 'dress:H13L:fixed' then 7 when 'dress:H14:fixed' then 7 when 'dress:H14L:fixed' then 7 when 'dress:H15:fixed' then 7 when 'dress:H15L:fixed' then 7 when 'dress:H16:fixed' then 7 when 'dress:H16L:fixed' then 7 when 'dress:H17:fixed' then 7 when 'dress:H17L:fixed' then 7 when 'dress:H18:fixed' then 7 when 'dress:H18L:fixed' then 7 when 'dress:H19:fixed' then 7 when 'dress:H19L:fixed' then 7 when 'dress:H20:fixed' then 7 when 'dress:H20L:fixed' then 7 when 'dress:H21:fixed' then 9 when 'dress:H22:fixed' then 9 when 'dress:H23:fixed' then 9 when 'dress:H24:fixed' then 9 when 'dress:H25:fixed' then 9 when 'dress:H26:fixed' then 9 when 'dress:H27:fixed' then 9 when 'dress:H28:fixed' then 9 when 'dress:H29:fixed' then 9 when 'dress:H30:fixed' then 9 when 'dress:H31:fixed' then 10 when 'dress:H32:fixed' then 10 when 'dress:H33:fixed' then 10 when 'dress:H34:fixed' then 10 when 'dress:H35:fixed' then 10 when 'dress:H36:fixed' then 10 when 'dress:H37:fixed' then 10 when 'dress:H38:fixed' then 10 when 'dress:H39:fixed' then 10 when 'dress:H40:fixed' then 10 when 'eyewear:G01:fixed' then 8 when 'eyewear:G02:fixed' then 8 when 'eyewear:G03:fixed' then 8 when 'eyewear:G04:fixed' then 8 when 'eyewear:G05:fixed' then 10 when 'eyewear:G06:fixed' then 8 when 'eyewear:G07:fixed' then 10 when 'eyewear:G08:fixed' then 10 when 'eyewear:G09:fixed' then 8 when 'eyewear:G10:fixed' then 8 when 'eyewear:G11:fixed' then 8 when 'eyewear:G12:fixed' then 10 when 'eyewear:G13:fixed' then 10 when 'eyewear:G14:fixed' then 10 when 'eyewear:G15:fixed' then 10 when 'eyewear:G16:fixed' then 10 else (select v.cost from (values ('neck:plain',5),('neck:bell',7),('neck:star',8),('neck:bow',7),('neck:scarf',9),('neck:tie',9),('neck:heart',8),('neck:moon',8),('neck:snowflake',9),('neck:medal',9),('neck:bandana',10),('neck:hollyTag',9),('neck:pawTag',8),('neck:candyTag',8),('neck:giftTag',9),('neck:treeTag',9),('neck:bellDuo',10),('neck:crystalTag',10),('neck:gemTag',10),('neck:cookieTag',9),('neck:ribbonTag',10),('neck:flowerTag',9),('neck:crownTag',10),('neck:compassTag',10),('neck:knitScarf',12),('neck:tartanBandana',12),('dress:santa',10),('dress:beanie',9),('dress:bobble',10),('dress:headbow',7),('dress:holly',6),('dress:lights',12),('dress:baubles',10),('eyewear:round',8),('eyewear:square',8),('eyewear:sunglasses',10),('bodywear:jumper',12),('bodywear:coat',15),('bodywear:C01',12),('bodywear:C02',12),('bodywear:C03',12),('bodywear:C04',12),('bodywear:C05',12),('bodywear:C06',12),('bodywear:C07',12),('bodywear:C08',12),('bodywear:C09',12),('bodywear:C10',12),('bodywear:C11',15),('bodywear:C12',15),('bodywear:C13',15),('bodywear:C14',15),('bodywear:C15',15),('bodywear:C16',15),('bodywear:C17',15),('bodywear:C18',15),('bodywear:C19',15),('bodywear:C20',15)) v(item,cost)
 where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2)
 and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3))
 and p_item<>'neck:plain:red') end
$function$;

CREATE OR REPLACE FUNCTION public.elf_village_save_look(p_species text, p_appearance jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if p_appearance is null or jsonb_typeof(p_appearance)<>'object' or octet_length(p_appearance::text)>4000 then raise exception 'Invalid companion appearance';end if;
 if not exists(select 1 from elf_village_private.companions where player_id=a and species=p_species) then raise exception 'Companion not adopted';end if;
 for k,v in select key,value from jsonb_each_text(p_appearance) loop
  if k not in ('name','size','manual','eyeMode','eyeL','eyeR','lashes','ears','eyewear','glassesColor','coat','texture','neck','collar','dress','dressColor','bodywear','bodyColor','ballSkin') or char_length(coalesce(v,''))>80 then raise exception 'Invalid companion setting';end if;
  if k='ballSkin' and (v is null or (v<>'classic' and (elf_village_private.companion_checkout_price('toy:'||v||':fixed') is null or not exists(select 1 from elf_village_private.wardrobe where player_id=a and item='toy:'||v||':fixed')))) then raise exception 'Toy not owned';end if;
  if k='dress' and p_species='deer' and v in ('H01','H02','H21','H22','H23','H24','H25','H26','H27','H28','H29','H30','H31','H32','H33','H34','H35','H36','H37','H38','H39','H40') then raise exception 'Headwear is not compatible with this companion';end if;
  if k in ('neck','dress','eyewear','bodywear') and coalesce(v,'none')<>'none' and not exists(select 1 from elf_village_private.wardrobe where player_id=a and item=elf_village_private.companion_variant(k,v,p_appearance->>elf_village_private.companion_item_colour_field(k))) then raise exception 'Accessory not owned';end if;
 end loop;
 update elf_village_private.companions set appearance=p_appearance where player_id=a and species=p_species;
 return elf_village_private.store_state(a);
end $function$;


DO $guard$ BEGIN
 IF EXISTS (SELECT 1 FROM (VALUES ('dress','H01',10),
('dress','H02',10),
('dress','H07',7),
('dress','H07L',7),
('dress','H08',7),
('dress','H08L',7),
('dress','H13',7),
('dress','H13L',7),
('dress','H14',7),
('dress','H14L',7),
('dress','H15',7),
('dress','H15L',7),
('dress','H16',7),
('dress','H16L',7),
('dress','H17',7),
('dress','H17L',7),
('dress','H18',7),
('dress','H18L',7),
('dress','H19',7),
('dress','H19L',7),
('dress','H20',7),
('dress','H20L',7),
('dress','H21',9),
('dress','H22',9),
('dress','H23',9),
('dress','H24',9),
('dress','H25',9),
('dress','H26',9),
('dress','H27',9),
('dress','H28',9),
('dress','H29',9),
('dress','H30',9),
('dress','H31',10),
('dress','H32',10),
('dress','H33',10),
('dress','H34',10),
('dress','H35',10),
('dress','H36',10),
('dress','H37',10),
('dress','H38',10),
('dress','H39',10),
('dress','H40',10),
('eyewear','G01',8),
('eyewear','G02',8),
('eyewear','G03',8),
('eyewear','G04',8),
('eyewear','G05',10),
('eyewear','G06',8),
('eyewear','G07',10),
('eyewear','G08',10),
('eyewear','G09',8),
('eyewear','G10',8),
('eyewear','G11',8),
('eyewear','G12',10),
('eyewear','G13',10),
('eyewear','G14',10),
('eyewear','G15',10),
('eyewear','G16',10)) AS x(prop,id,cost) WHERE elf_village_private.companion_checkout_price(x.prop||':'||x.id||':fixed') IS DISTINCT FROM x.cost OR elf_village_private.companion_variant(x.prop,x.id,'red') IS DISTINCT FROM x.prop||':'||x.id||':fixed' OR elf_village_private.companion_checkout_price(x.prop||':'||x.id||':red') IS NOT NULL) THEN RAISE EXCEPTION 'Approved companion catalogue incomplete'; END IF;
END $guard$;
DO $guard$
DECLARE f record; actual text;
BEGIN
 FOR f IN SELECT * FROM (VALUES ('elf_village_private.check_elf_clothing_variant()','2b97c083485e6bcb9706d5a1e9ff6e6a'),
('elf_village_private.companion_checkout_price(p_item text)','663f9069de2044b7ef44303b4a698803'),
('elf_village_private.companion_variant(p text, v text, c text)','a63c5ff944a500a3fd3234803b417386'),
('elf_village_private.gift_owned_available(a uuid, p_item text)','fe1c060b570711d8c60408d8eac99247'),
('elf_village_private.gift_thanks_usage(a uuid, i text)','4a6583135992217dd728f2684bcc49d2'),
('elf_village_private.store_state(a uuid)','22d6cb08fbf14bde21222b76fe137b6c'),
('public.elf_village_purchase(p_kind text, p_item text)','459bffd79196c08635678fc0aa830503'),
('public.elf_village_save_cottage(p_design jsonb)','f67c96049493da83e472cdfabd4445fe'),
('public.elf_village_save_look(p_species text, p_appearance jsonb)','d0fbd02e5845b33d1105561dfd386f85'),
('public.elf_village_shop_equip(p_item text)','e87c83c526c4c56e6d9ce8e33e756b19'),
('public.elf_village_thanks_announce(p_ids uuid[])','4e8c20aaeb899011279354a8c72341a1'),
('public.elf_village_thanks_list()','1c989502bd12c7c5a233ed335ba2f1b2'),
('public.elf_village_thanks_read(p_id uuid)','ef40a85a838b4b4a756ad25ec39d25fc'),
('public.elf_village_thanks_send(p_id uuid)','0c82e13ffc172a7ad3920a8ec0ff3250')) AS expected(name,hash) LOOP
  SELECT md5(pg_get_functiondef(p.oid)) INTO actual FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
   WHERE n.nspname||'.'||p.proname||'('||pg_get_function_identity_arguments(p.oid)||')'=f.name;
  IF actual IS DISTINCT FROM f.hash THEN RAISE EXCEPTION 'Postflight function mismatch: %',f.name; END IF;
 END LOOP;
END $guard$;
DO $guard$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='elf_village_private' AND c.relname='gift_thanks' AND c.relrowsecurity) THEN RAISE EXCEPTION 'Thank-you storage RLS missing'; END IF;
 IF (SELECT count(*) FROM elf_village_private.shop_catalog WHERE item ~ '^tree:topperT(0[1-9]|1[0-9]|20)(Gold|Silver|Red|Green|Blue|Pink|Purple)$') <> 140 THEN RAISE EXCEPTION 'Topper catalogue incomplete'; END IF;
 IF (SELECT count(*) FROM elf_village_private.shop_catalog WHERE item ~ '^clothing:trousers:(1[0-9]|2[0-9])$') <> 20 THEN RAISE EXCEPTION 'Legwear catalogue incomplete'; END IF;
 END $guard$;
DO $guard$ BEGIN IF EXISTS (SELECT 1 FROM dec18_preservation WHERE t0 IS DISTINCT FROM (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from auth.users t) OR t1 IS DISTINCT FROM (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from public.profiles t) OR t2 IS DISTINCT FROM (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from public.events t) OR t3 IS DISTINCT FROM (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from public.race_attempts t) OR t4 IS DISTINCT FROM (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_admin_private.snowball_wallets t) OR t5 IS DISTINCT FROM (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_village_private.companions t) OR t6 IS DISTINCT FROM (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_village_private.cottages t) OR t7 IS DISTINCT FROM (select md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_village_private.player_gifts t)) THEN RAISE EXCEPTION 'Core data changed'; END IF; END $guard$;
COMMIT;
