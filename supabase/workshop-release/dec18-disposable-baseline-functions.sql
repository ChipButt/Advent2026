-- Disposable CI only. Nine schema-only function definitions from read-only Live metadata, 2026-12-18. No records or credentials.
DO $$ BEGIN IF current_database() <> 'elf_rehearsal_dec18' THEN RAISE EXCEPTION 'Disposable database required'; END IF; END $$;
CREATE OR REPLACE FUNCTION elf_village_private.check_elf_clothing_variant()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare f text; v text; c text; base text; begin
 if new.avatar_config is not distinct from old.avatar_config then return new;end if;
 foreach f in array array['hat','outfit','boots','trousers'] loop
  v:=new.avatar_config->>f;c:=coalesce(new.avatar_config->>elf_village_private.elf_colour_field(f),case when f='outfit' then '1' else '0' end);base:='clothing:'||f||':'||v;
  if exists(select 1 from elf_village_private.shop_catalog where item=base and category='clothes')
   and not exists(select 1 from elf_village_private.shop_inventory where player_id=new.id and item=base||':'||c)
   then raise exception 'You do not own that colour of this clothing item';end if;
 end loop;
 return new;
end $function$;

CREATE OR REPLACE FUNCTION elf_village_private.companion_checkout_price(p_item text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select v.cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost)
 where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2)
 and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3))
 and p_item<>'neck:plain:red'
$function$;

CREATE OR REPLACE FUNCTION elf_village_private.companion_variant(p text, v text, c text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select p||':'||v||':'||case when p='dress' and v in ('holly','lights','baubles') then 'fixed'
 when p='eyewear' and c in ('black','red','green','blue','gold','purple','pink','ice') then c
 when p<>'eyewear' and c in ('red','green','blue','gold','purple','pink','ice') then c
 when p='eyewear' then 'black' when p='bodywear' then 'green' else 'red' end
$function$;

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
  if cfg->>f=split_part(p_item,':',3) and cfg->>elf_village_private.elf_colour_field(f)=split_part(p_item,':',4) then return 0;end if;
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

CREATE OR REPLACE FUNCTION elf_village_private.store_state(a uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select jsonb_build_object('balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'adopted',coalesce((select jsonb_agg(species order by adopted_at) from elf_village_private.companions where player_id=a),'[]'::jsonb),'owned',coalesce((select jsonb_agg(item order by item) from elf_village_private.wardrobe where player_id=a),'[]'::jsonb),'looks',coalesce((select jsonb_object_agg(species,appearance) from elf_village_private.companions where player_id=a),'{}'::jsonb),'residents',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'species',r.species,'appearance',r.appearance,'price',20) order by r.arrived_at,r.id) from (select r.* from elf_village_private.adoption_residents r where not exists(select 1 from elf_village_private.companions o where o.resident_id=r.id) order by r.arrived_at,r.id limit 10) r),'[]'::jsonb),'companionId',(select resident_id from elf_village_private.companions where player_id=a));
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
 perform elf_village_private.award_spend(a,cost,p_kind<>'adopt');
 if p_kind='adopt' then insert into elf_village_private.companions(player_id,species,appearance,resident_id) values(a,r.species,r.appearance,r.id);perform elf_village_private.refill_adoptions();else insert into elf_village_private.wardrobe(player_id,item) values(a,p_item);end if;
 return elf_village_private.store_state(a);
end $function$;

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
 if (select count(*) from jsonb_array_elements(p_design->'decorations') as elem(value) where elem.value->>'key' in ('star','bow','fairy','angel','starRed','starBlue','starPink','starGreen','starSilver','starPurple','bowGold','bowBlue','bowPink','bowGreen','bowSilver','bowPurple','fairyRed','fairyGold','fairyBlue','fairyPink','fairyGreen','fairySilver','angelRed','angelGold','angelBlue','angelPink','angelGreen','angelSilver','angelPurple'))>1 then raise exception 'Only one tree topper';end if;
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
  if k not in ('name','size','manual','eyeMode','eyeL','eyeR','lashes','ears','eyewear','glassesColor','coat','texture','neck','collar','dress','dressColor','bodywear','bodyColor') or char_length(coalesce(v,''))>80 then raise exception 'Invalid companion setting';end if;
  if k in ('neck','dress','eyewear','bodywear') and coalesce(v,'none')<>'none' and not exists(select 1 from elf_village_private.wardrobe where player_id=a and item=elf_village_private.companion_variant(k,v,p_appearance->>elf_village_private.companion_item_colour_field(k))) then raise exception 'Accessory not owned';end if;
 end loop;
 update elf_village_private.companions set appearance=p_appearance where player_id=a and species=p_species;
 return elf_village_private.store_state(a);
end $function$;

CREATE OR REPLACE FUNCTION public.elf_village_shop_equip(p_item text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();field text;val int;begin
 if not exists(select 1 from elf_village_private.shop_inventory i join elf_village_private.shop_catalog s using(item) where i.player_id=a and i.item=p_item and s.category='clothes' and split_part(s.item,':',4)<>'') then raise exception 'Item not owned';end if;
 field:=split_part(p_item,':',2);val:=split_part(p_item,':',3)::int;
 update public.profiles set avatar_config=coalesce(avatar_config,'{}'::jsonb)||jsonb_build_object(field,val,elf_village_private.elf_colour_field(field),split_part(p_item,':',4)::int)||case when field in ('outfit','trousers') then '{"fullOutfit":0}'::jsonb else '{}'::jsonb end where id=a;
 return elf_village_private.shop_state(a);
end $function$;
