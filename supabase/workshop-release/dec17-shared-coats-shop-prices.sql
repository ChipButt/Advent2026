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
