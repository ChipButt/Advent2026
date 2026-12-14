-- Additive stock, existing decoration IDs remain unchanged.
insert into elf_village_private.shop_catalog(item,price,category,reusable) values
('tree:baubleClassicGreen',3,'tree',false),
('tree:baubleClassicSilver',3,'tree',false),
('tree:baubleClassicPurple',3,'tree',false),
('tree:baubleTeardropRed',3,'tree',false),
('tree:baubleTeardropGold',3,'tree',false),
('tree:baubleTeardropBlue',3,'tree',false),
('tree:baubleTeardropPink',3,'tree',false),
('tree:baubleTeardropGreen',3,'tree',false),
('tree:baubleTeardropSilver',3,'tree',false),
('tree:baubleTeardropPurple',3,'tree',false),
('tree:baubleStarRed',3,'tree',false),
('tree:baubleStarGold',3,'tree',false),
('tree:baubleStarBlue',3,'tree',false),
('tree:baubleStarPink',3,'tree',false),
('tree:baubleStarGreen',3,'tree',false),
('tree:baubleStarSilver',3,'tree',false),
('tree:baubleStarPurple',3,'tree',false),
('tree:treeLightClassicRed',8,'tree',false),
('tree:treeLightClassicGreen',8,'tree',false),
('tree:treeLightClassicBlue',8,'tree',false),
('tree:treeLightClassicPink',8,'tree',false),
('tree:treeLightClassicIce',8,'tree',false),
('tree:treeLightStarWarm',8,'tree',false),
('tree:treeLightStarMulti',8,'tree',false),
('tree:treeLightStarRed',8,'tree',false),
('tree:treeLightStarGreen',8,'tree',false),
('tree:treeLightStarBlue',8,'tree',false),
('tree:treeLightStarPink',8,'tree',false),
('tree:treeLightStarIce',8,'tree',false),
('tree:treeLightIcicleWarm',8,'tree',false),
('tree:treeLightIcicleMulti',8,'tree',false),
('tree:treeLightIcicleRed',8,'tree',false),
('tree:treeLightIcicleGreen',8,'tree',false),
('tree:treeLightIcicleBlue',8,'tree',false),
('tree:treeLightIciclePink',8,'tree',false),
('tree:treeLightIcicleIce',8,'tree',false)
on conflict do nothing;
CREATE OR REPLACE FUNCTION public.elf_village_save_cottage(p_design jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;d jsonb;pt jsonb;points jsonb;rec record;n integer;used integer:=0;style text;keyname text;lastx numeric;lasty numeric;len numeric;x numeric;y numeric;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if p_design is null or jsonb_typeof(p_design)<>'object' or octet_length(p_design::text)>300000 then raise exception 'Invalid cottage';end if;
 for k,v in select key,value from jsonb_each_text(p_design - 'decorations' - 'houseStyles' - 'houseLighting') loop
 if not ((k='roof' and v in ('0','1','2','3')) or (k='wall' and v in ('0','1','2','3','4')) or (k='door' and v in ('0','1','2','3')) or (k='wallStyle' and v in ('plain','panels','vertical','brick','stone','logs','planks','shingles'))) then raise exception 'Invalid cottage setting';end if;end loop;
 if p_design?'decorations' then
 if jsonb_typeof(p_design->'decorations')<>'array' or jsonb_array_length(p_design->'decorations')>500 then raise exception 'Invalid decorations';end if;
 for rec in select elem->>'key' as item,count(*) as qty from jsonb_array_elements(p_design->'decorations') elem group by 1 loop
 if not exists(select 1 from elf_village_private.shop_inventory i join elf_village_private.shop_catalog c using(item) where i.player_id=a and i.item='tree:'||rec.item and c.category='tree' and i.quantity>=rec.qty) then raise exception 'Decoration not owned';end if;end loop;
 if (select count(*) from jsonb_array_elements(p_design->'decorations') as elem(value) where elem.value->>'key' in ('star','bow','fairy','angel'))>1 then raise exception 'Only one tree topper';end if;
 for d in select value from jsonb_array_elements(p_design->'decorations') loop
 if d->>'key' in ('treeWarm','treeMulti','tinselGold','tinselSilver','tinselRed','tinselGreen','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') then
 points:=d->'points';if jsonb_typeof(points) is distinct from 'array' or jsonb_array_length(points) not between 2 and 200 then raise exception 'Invalid strand';end if;
 lastx:=null;lasty:=null;len:=0;
 for pt in select value from jsonb_array_elements(points) loop
 if jsonb_typeof(pt->'x') is distinct from 'number' or jsonb_typeof(pt->'y') is distinct from 'number' then raise exception 'Invalid strand point';end if;
 x:=(pt->>'x')::numeric;y:=(pt->>'y')::numeric;if x not between 226 and 382 or y not between 136 and 325 then raise exception 'Outside tree';end if;
 if lastx is not null then len:=len+sqrt((x-lastx)^2+(y-lasty)^2);end if;lastx:=x;lasty:=y;
 end loop;
 if len not between 104 and 106 then raise exception 'Invalid strand length';end if;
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
 if k not in ('eaves','roof','windows','edges','door') or v not in ('warm','multi','ice','icicles','redgreen') then raise exception 'Invalid lighting position';end if;
 used:=used+case when k='door' then 1 else 2 end;end loop;
 if used>coalesce((select quantity from elf_village_private.shop_inventory where player_id=a and item='houseStrings'),0) then raise exception 'Not enough light strings';end if;end if;
 insert into elf_village_private.cottages(player_id,design) values(a,p_design) on conflict(player_id) do update set design=excluded.design,updated_at=now();
 return p_design;
end $function$
;
