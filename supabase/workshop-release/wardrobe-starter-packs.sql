
insert into elf_village_private.shop_catalog(item,price,category,reusable) values ('clothing:hat:9:0',8,'clothes',true),('clothing:hat:9:1',8,'clothes',true),('clothing:hat:9:2',8,'clothes',true),('clothing:hat:9:3',8,'clothes',true),('clothing:hat:9:4',8,'clothes',true),('clothing:hat:9:5',8,'clothes',true),('clothing:hat:9:6',8,'clothes',true),('clothing:hat:9',8,'clothes',true),('clothing:outfit:3:0',8,'clothes',true),('clothing:outfit:3:1',8,'clothes',true),('clothing:outfit:3:2',8,'clothes',true),('clothing:outfit:3:3',8,'clothes',true),('clothing:outfit:3:4',8,'clothes',true),('clothing:outfit:3:5',8,'clothes',true),('clothing:outfit:3:6',8,'clothes',true),('clothing:outfit:3',8,'clothes',true),('clothing:outfit:6:0',8,'clothes',true),('clothing:outfit:6:1',8,'clothes',true),('clothing:outfit:6:2',8,'clothes',true),('clothing:outfit:6:3',8,'clothes',true),('clothing:outfit:6:4',8,'clothes',true),('clothing:outfit:6:5',8,'clothes',true),('clothing:outfit:6:6',8,'clothes',true),('clothing:outfit:6',8,'clothes',true),('clothing:outfit:9:0',8,'clothes',true),('clothing:outfit:9:1',8,'clothes',true),('clothing:outfit:9:2',8,'clothes',true),('clothing:outfit:9:3',8,'clothes',true),('clothing:outfit:9:4',8,'clothes',true),('clothing:outfit:9:5',8,'clothes',true),('clothing:outfit:9:6',8,'clothes',true),('clothing:outfit:9',8,'clothes',true),('clothing:outfit:10:0',8,'clothes',true),('clothing:outfit:10:1',8,'clothes',true),('clothing:outfit:10:2',8,'clothes',true),('clothing:outfit:10:3',8,'clothes',true),('clothing:outfit:10:4',8,'clothes',true),('clothing:outfit:10:5',8,'clothes',true),('clothing:outfit:10:6',8,'clothes',true),('clothing:outfit:10',8,'clothes',true),('clothing:outfit:12:0',10,'clothes',true),('clothing:outfit:12:1',10,'clothes',true),('clothing:outfit:12:2',10,'clothes',true),('clothing:outfit:12:3',10,'clothes',true),('clothing:outfit:12:4',10,'clothes',true),('clothing:outfit:12:5',10,'clothes',true),('clothing:outfit:12:6',10,'clothes',true),('clothing:outfit:12',10,'clothes',true),('clothing:boots:7:0',10,'clothes',true),('clothing:boots:7:1',10,'clothes',true),('clothing:boots:7:2',10,'clothes',true),('clothing:boots:7:3',10,'clothes',true),('clothing:boots:7:4',10,'clothes',true),('clothing:boots:7:5',10,'clothes',true),('clothing:boots:7:6',10,'clothes',true),('clothing:boots:7:7',10,'clothes',true),('clothing:boots:7:8',10,'clothes',true),('clothing:boots:7',10,'clothes',true),('clothing:trousers:4:0',6,'clothes',true),('clothing:trousers:4:1',6,'clothes',true),('clothing:trousers:4:2',6,'clothes',true),('clothing:trousers:4:3',6,'clothes',true),('clothing:trousers:4:4',6,'clothes',true),('clothing:trousers:4:5',6,'clothes',true),('clothing:trousers:4:6',6,'clothes',true),('clothing:trousers:4:7',6,'clothes',true),('clothing:trousers:4:8',6,'clothes',true),('clothing:trousers:4:9',6,'clothes',true),('clothing:trousers:4',6,'clothes',true),('clothing:trousers:5:0',6,'clothes',true),('clothing:trousers:5:1',6,'clothes',true),('clothing:trousers:5:2',6,'clothes',true),('clothing:trousers:5:3',6,'clothes',true),('clothing:trousers:5:4',6,'clothes',true),('clothing:trousers:5:5',6,'clothes',true),('clothing:trousers:5:6',6,'clothes',true),('clothing:trousers:5:7',6,'clothes',true),('clothing:trousers:5:8',6,'clothes',true),('clothing:trousers:5:9',6,'clothes',true),('clothing:trousers:5',6,'clothes',true),('clothing:trousers:7:0',6,'clothes',true),('clothing:trousers:7:1',6,'clothes',true),('clothing:trousers:7:2',6,'clothes',true),('clothing:trousers:7:3',6,'clothes',true),('clothing:trousers:7:4',6,'clothes',true),('clothing:trousers:7:5',6,'clothes',true),('clothing:trousers:7:6',6,'clothes',true),('clothing:trousers:7:7',6,'clothes',true),('clothing:trousers:7:8',6,'clothes',true),('clothing:trousers:7:9',6,'clothes',true),('clothing:trousers:7',6,'clothes',true),('clothing:trousers:8:0',6,'clothes',true),('clothing:trousers:8:1',6,'clothes',true),('clothing:trousers:8:2',6,'clothes',true),('clothing:trousers:8:3',6,'clothes',true),('clothing:trousers:8:4',6,'clothes',true),('clothing:trousers:8:5',6,'clothes',true),('clothing:trousers:8:6',6,'clothes',true),('clothing:trousers:8:7',6,'clothes',true),('clothing:trousers:8:8',6,'clothes',true),('clothing:trousers:8:9',6,'clothes',true),('clothing:trousers:8',6,'clothes',true),('clothing:trousers:9:0',6,'clothes',true),('clothing:trousers:9:1',6,'clothes',true),('clothing:trousers:9:2',6,'clothes',true),('clothing:trousers:9:3',6,'clothes',true),('clothing:trousers:9:4',6,'clothes',true),('clothing:trousers:9:5',6,'clothes',true),('clothing:trousers:9:6',6,'clothes',true),('clothing:trousers:9:7',6,'clothes',true),('clothing:trousers:9:8',6,'clothes',true),('clothing:trousers:9:9',6,'clothes',true),('clothing:trousers:9',6,'clothes',true) on conflict(item) do nothing;
create table if not exists elf_village_private.starter_decoration_grants(player_id uuid primary key references public.profiles(id) on delete cascade,granted_at timestamptz not null default now());
alter table elf_village_private.starter_decoration_grants enable row level security;
revoke all on elf_village_private.starter_decoration_grants from public,anon,authenticated;
create or replace function elf_village_private.grant_starter_decorations(a uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 insert into elf_village_private.starter_decoration_grants(player_id) values(a) on conflict do nothing;
 if not found then return;end if;
 insert into elf_village_private.shop_inventory(player_id,item,quantity)
 select a,key,value::integer from jsonb_each_text('{"tree:red":4,"tree:gold":4,"tree:baubleClassicGreen":4,"tree:treeWarm":5,"tree:tinselGold":1,"tree:star":1,"house:wreath:classic":1,"house:boxes:red":1,"house:mat:classic":1,"house:stickers:flakes":1}'::jsonb)
 on conflict(player_id,item) do update set quantity=case when excluded.item like 'house:%' then greatest(elf_village_private.shop_inventory.quantity,excluded.quantity) else least(500,elf_village_private.shop_inventory.quantity+excluded.quantity) end;
end $$;
revoke execute on function elf_village_private.grant_starter_decorations(uuid) from public,anon,authenticated;
-- Cutover grant: everyone already registered at the time of release owns all formerly free styles and colours now in the paid catalogue. Never grant newly introduced Aurora designs.
insert into elf_village_private.shop_inventory(player_id,item,quantity)
select p.id,c.item,1 from public.profiles p cross join elf_village_private.shop_catalog c where c.category='clothes' and split_part(c.item,':',4)<>'' and split_part(c.item,':',2)||':'||split_part(c.item,':',3) not in ('hat:9','outfit:12','boots:7')
on conflict(player_id,item) do nothing;
select elf_village_private.grant_starter_decorations(id) from public.profiles;
CREATE OR REPLACE FUNCTION elf_village_private.elf_colour_field(p text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select case p when 'hat' then 'hatColor' when 'outfit' then 'outfitColor' when 'boots' then 'shoeColor' when 'trousers' then 'bottomColor' end $function$
;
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
end $function$
;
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
end $function$
;
create or replace function elf_village_private.shop_state(a uuid) returns jsonb language plpgsql volatile security definer set search_path='' as $$
begin
 perform elf_village_private.grant_starter_decorations(a);
 return jsonb_build_object('balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),
 'inventory',coalesce((select jsonb_object_agg(item,quantity) from elf_village_private.shop_inventory where player_id=a),'{}'::jsonb)
 ||coalesce((select jsonb_object_agg(item,1) from elf_village_private.wardrobe where player_id=a and split_part(item,':',3)<>''),'{}'::jsonb),
 'avatar',(select avatar_config from public.profiles where id=a));
end $$;
revoke execute on function elf_village_private.shop_state(uuid) from public,anon,authenticated;
CREATE OR REPLACE FUNCTION public.elf_village_checkout(p_items jsonb, p_request uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor(); r record; component record; itemrow record; total integer:=0; balance_after integer; existing integer; qty integer; bundle_qty integer; subtotal integer; expanded jsonb:='{}'::jsonb; ordinary jsonb; bundle_defs constant jsonb:='{"bundle:tree-classic":{"tree:red":5,"tree:gold":5,"tree:baubleStarGold":3,"tree:baubleClassicGreen":3,"tree:treeWarm":2,"tree:tinselGold":1,"tree:star":1},"bundle:tree-frost":{"tree:blue":5,"tree:baubleClassicSilver":5,"tree:baubleSnowflakeSilver":3,"tree:baubleStarBlue":3,"tree:treeLightIcicleIce":2,"tree:garlandPearlSilver":1,"tree:starSilver":1},"bundle:tree-candy":{"tree:red":4,"tree:pink":4,"tree:baubleCandyRed":4,"tree:baubleHeartPink":4,"tree:treeMulti":2,"tree:garlandRibbonRed":1,"tree:bow":1},"bundle:house-classic":{"tree:treeWarm":9,"house:wreath:classic":1,"house:boxes:red":1,"house:mat:red":1,"house:stickers:stars":1},"bundle:house-frost":{"tree:treeLightIcicleIce":9,"house:wreath:frost":1,"house:boxes:white":1,"house:mat:snow":1,"house:stickers:flakes":1},"bundle:clothes-holly":{"clothing:hat:3:0":1,"clothing:outfit:2:0":1,"clothing:boots:1:0":1},"bundle:clothes-ice":{"clothing:hat:3:2":1,"clothing:outfit:5:2":1,"clothing:boots:1:2":1},"bundle:clothes-festive":{"clothing:hat:6:1":1,"clothing:outfit:11:1":1,"clothing:boots:4:1":1},"bundle:clothes-aurora":{"clothing:hat:9:2":1,"clothing:outfit:12:2":1,"clothing:boots:7:2":1}}'::jsonb;
begin
 if p_request is null or jsonb_typeof(p_items) is distinct from 'object' or p_items='{}'::jsonb or octet_length(p_items::text)>6000 then raise exception 'Invalid basket';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 perform elf_village_private.grant_starter_decorations(a);
 if exists(select 1 from elf_village_private.shop_receipts where player_id=a and request_id=p_request) then return elf_village_private.shop_state(a);end if;
 ordinary:=p_items;
 for r in select j.key,j.value from jsonb_each(p_items) j where j.key like 'bundle:%' order by j.key collate "C" loop
 if not (bundle_defs ? r.key) or jsonb_typeof(r.value)<>'number' or r.value::text !~ '^[0-9]{1,2}$' then raise exception 'Invalid bundle';end if;
 bundle_qty:=r.value::text::integer;
 if bundle_qty not between 1 and 20 then raise exception 'Invalid bundle quantity';end if;
 subtotal:=0;
 for component in select key,value from jsonb_each_text(bundle_defs->r.key) loop
 select * into itemrow from elf_village_private.shop_catalog where item=component.key;
 if not found then raise exception 'Unavailable bundle item';end if;
 qty:=component.value::integer*bundle_qty;
 if itemrow.reusable then
 if coalesce((select quantity from elf_village_private.shop_inventory where player_id=a and item=component.key),0)>0 or expanded ? component.key or ordinary ? component.key then continue;end if;
 qty:=1;
 end if;
 subtotal:=subtotal+qty*itemrow.price;
 expanded:=jsonb_set(expanded,array[component.key],to_jsonb(qty+coalesce((expanded->>component.key)::integer,0)),true);
 end loop;
 if subtotal=0 then raise exception 'All bundle items already owned or in basket';end if;
 total:=total+subtotal-floor(subtotal*.15)::integer;
 ordinary:=ordinary-r.key;
 end loop;
 for r in select j.key,j.value,coalesce(c.price,elf_village_private.companion_checkout_price(j.key)) as price,coalesce(c.reusable,true) as reusable,c.item is null as companion from jsonb_each(ordinary) j left join elf_village_private.shop_catalog c on c.item=j.key and (c.category<>'clothes' or split_part(c.item,':',4)<>'') loop
 if r.price is null or jsonb_typeof(r.value)<>'number' or r.value::text !~ '^[0-9]{1,2}$' then raise exception 'Invalid item';end if;
 qty:=r.value::text::integer;
 if qty<1 or qty>20 or (r.reusable and qty<>1) then raise exception 'Invalid quantity';end if;
 if r.companion then select case when exists(select 1 from elf_village_private.wardrobe where player_id=a and item=r.key) then 1 else 0 end into existing;else select coalesce((select quantity from elf_village_private.shop_inventory where player_id=a and item=r.key),0) into existing;end if;
 if r.reusable and existing>0 then raise exception 'An item is already owned. Refresh your basket.';end if;
 if existing+qty+coalesce((expanded->>r.key)::integer,0)>500 then raise exception 'Inventory limit reached';end if;
 total:=total+r.price*qty;
 end loop;
 for component in select key,value from jsonb_each_text(expanded) loop
 if coalesce((select quantity from elf_village_private.shop_inventory where player_id=a and item=component.key),0)+component.value::integer>500 then raise exception 'Inventory limit reached';end if;
 end loop;
 update elf_admin_private.snowball_wallets set balance=balance-total,updated_at=now() where player_id=a and balance>=total returning balance into balance_after;
 if not found then raise exception 'Not enough snowballs';end if;
 insert into elf_village_private.shop_inventory(player_id,item,quantity) select a,all_items.item,sum(all_items.qty)::integer from (select j.key item,j.value::text::integer qty from jsonb_each(ordinary) j where elf_village_private.companion_checkout_price(j.key) is null union all select j.key,j.value::text::integer from jsonb_each(expanded) j) all_items group by all_items.item on conflict(player_id,item) do update set quantity=elf_village_private.shop_inventory.quantity+excluded.quantity;
 insert into elf_village_private.wardrobe(player_id,item) select a,j.key from jsonb_each(ordinary) j where elf_village_private.companion_checkout_price(j.key) is not null;
 insert into elf_village_private.shop_receipts(player_id,request_id,item) values(a,p_request,'basket');
 return elf_village_private.shop_state(a);
end $function$
;
