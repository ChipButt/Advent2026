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
