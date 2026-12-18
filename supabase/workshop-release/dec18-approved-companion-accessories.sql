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
