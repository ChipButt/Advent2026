-- Workshop: exact colour purchases; existing paid items retain one variant.
create or replace function elf_village_private.companion_item_colour_field(p text)
returns text language sql immutable set search_path='' as $$ select case p when 'neck' then 'collar' when 'dress' then 'dressColor' when 'eyewear' then 'glassesColor' when 'bodywear' then 'bodyColor' end $$;
create or replace function elf_village_private.companion_variant(p text,v text,c text)
returns text language sql immutable set search_path='' as $$
 select p||':'||v||':'||case when p='dress' and v in ('holly','lights','baubles') then 'fixed'
 when p='eyewear' and c in ('black','red','green','blue','gold','purple','pink','ice') then c
 when p<>'eyewear' and c in ('red','green','blue','gold','purple','pink','ice') then c
 when p='eyewear' then 'black' when p='bodywear' then 'green' else 'red' end
$$;
insert into elf_village_private.wardrobe(player_id,item)
select w.player_id,elf_village_private.companion_variant(split_part(w.item,':',1),split_part(w.item,':',2),
case when c.appearance->>split_part(w.item,':',1)=split_part(w.item,':',2) then c.appearance->>elf_village_private.companion_item_colour_field(split_part(w.item,':',1)) end)
from elf_village_private.wardrobe w left join elf_village_private.companions c on c.player_id=w.player_id
where split_part(w.item,':',3)='' on conflict do nothing;
insert into elf_village_private.wardrobe(player_id,item) select player_id,'neck:plain:red' from elf_village_private.companions on conflict do nothing;
create or replace function elf_village_private.grant_starter_collar()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
 insert into elf_village_private.wardrobe(player_id,item) values(new.player_id,'neck:plain:red') on conflict do nothing;
 if coalesce(new.appearance->>'neck','none')='none' then new.appearance:=coalesce(new.appearance,'{}'::jsonb)||'{"neck":"plain","collar":"red"}'::jsonb;end if;
 return new;
end $$;
insert into elf_village_private.shop_catalog(item,price,category,reusable)
select s.item||':'||g.i,s.price,s.category,s.reusable from elf_village_private.shop_catalog s
cross join lateral generate_series(0,case when split_part(s.item,':',2)='boots' then 8 else 6 end) g(i)
where s.category='clothes' and split_part(s.item,':',4)='' on conflict do nothing;
create or replace function elf_village_private.elf_colour_field(p text)
returns text language sql immutable set search_path='' as $$ select case p when 'hat' then 'hatColor' when 'outfit' then 'outfitColor' when 'boots' then 'shoeColor' end $$;
insert into elf_village_private.shop_inventory(player_id,item,quantity)
select i.player_id,i.item||':'||case when p.avatar_config->>split_part(i.item,':',2)=split_part(i.item,':',3) and coalesce(p.avatar_config->>elf_village_private.elf_colour_field(split_part(i.item,':',2)),'') ~ '^[0-8]$' then least((p.avatar_config->>elf_village_private.elf_colour_field(split_part(i.item,':',2)))::int,case when split_part(i.item,':',2)='boots' then 8 else 6 end) else case when split_part(i.item,':',2)='outfit' then 1 else 0 end end,1
from elf_village_private.shop_inventory i join elf_village_private.shop_catalog s using(item) join public.profiles p on p.id=i.player_id
where s.category='clothes' and split_part(i.item,':',4)='' on conflict do nothing;
insert into elf_village_private.shop_inventory(player_id,item,quantity)
select p.id,s.item,1 from public.profiles p join elf_village_private.shop_catalog s on s.category='clothes' and split_part(s.item,':',4)<>'' and p.avatar_config->>split_part(s.item,':',2)=split_part(s.item,':',3) and coalesce(p.avatar_config->>elf_village_private.elf_colour_field(split_part(s.item,':',2)),case when split_part(s.item,':',2)='outfit' then '1' else '0' end)=split_part(s.item,':',4) on conflict do nothing;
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
 if p_kind='adopt' then insert into elf_village_private.companions(player_id,species,appearance,resident_id) values(a,r.species,r.appearance,r.id);else insert into elf_village_private.wardrobe(player_id,item) values(a,p_item);end if;
 return elf_village_private.store_state(a);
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

CREATE OR REPLACE FUNCTION public.elf_village_checkout(p_items jsonb, p_request uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor(); r record; total integer:=0; balance_after integer; existing integer; qty integer; begin
 if p_request is null or jsonb_typeof(p_items) is distinct from 'object' or p_items='{}'::jsonb or octet_length(p_items::text)>6000 then raise exception 'Invalid basket';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if exists(select 1 from elf_village_private.shop_receipts where player_id=a and request_id=p_request) then return elf_village_private.shop_state(a);end if;
 for r in select j.key,j.value,c.price,c.reusable from jsonb_each(p_items) j left join elf_village_private.shop_catalog c on c.item=j.key and (c.category<>'clothes' or split_part(c.item,':',4)<>'') loop
 if r.price is null or jsonb_typeof(r.value)<>'number' or r.value::text !~ '^[0-9]{1,2}$' then raise exception 'Invalid item';end if;
 qty:=r.value::text::integer;
 if qty<1 or qty>20 or (r.reusable and qty<>1) then raise exception 'Invalid quantity';end if;
 select coalesce((select quantity from elf_village_private.shop_inventory where player_id=a and item=r.key),0) into existing;
 if r.reusable and existing>0 then raise exception 'An item is already owned. Refresh your basket.';end if;
 if existing+qty>500 then raise exception 'Inventory limit reached';end if;
 total:=total+r.price*qty;
 end loop;
 update elf_admin_private.snowball_wallets set balance=balance-total,updated_at=now() where player_id=a and balance>=total returning balance into balance_after;
 if not found then raise exception 'Not enough snowballs';end if;
 insert into elf_village_private.shop_inventory(player_id,item,quantity) select a,j.key,j.value::text::integer from jsonb_each(p_items) j on conflict(player_id,item) do update set quantity=elf_village_private.shop_inventory.quantity+excluded.quantity;
 insert into elf_village_private.shop_receipts(player_id,request_id,item) values(a,p_request,'basket');
 return elf_village_private.shop_state(a);
end $function$;

CREATE OR REPLACE FUNCTION public.elf_village_shop_buy(p_item text, p_request uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor(); s elf_village_private.shop_catalog%rowtype; b integer;begin
 if p_request is null then raise exception 'Missing purchase reference';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if exists(select 1 from elf_village_private.shop_receipts where player_id=a and request_id=p_request) then return elf_village_private.shop_state(a);end if;
 select * into s from elf_village_private.shop_catalog where item=p_item and (category<>'clothes' or split_part(item,':',4)<>'');
 if not found then raise exception 'Unknown shop item';end if;
 if s.reusable and exists(select 1 from elf_village_private.shop_inventory where player_id=a and item=p_item) then return elf_village_private.shop_state(a);end if;
 update elf_admin_private.snowball_wallets set balance=balance-s.price,updated_at=now() where player_id=a and balance>=s.price returning balance into b;
 if not found then raise exception 'Not enough snowballs';end if;
 insert into elf_village_private.shop_inventory(player_id,item,quantity) values(a,p_item,1) on conflict(player_id,item) do update set quantity=elf_village_private.shop_inventory.quantity+1;
 insert into elf_village_private.shop_receipts values(a,p_request,p_item);
 return elf_village_private.shop_state(a);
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
 update public.profiles set avatar_config=coalesce(avatar_config,'{}'::jsonb)||jsonb_build_object(field,val,elf_village_private.elf_colour_field(field),split_part(p_item,':',4)::int)||case when field='outfit' then '{"fullOutfit":0}'::jsonb else '{}'::jsonb end where id=a;
 return elf_village_private.shop_state(a);
end $function$;
create or replace function elf_village_private.check_elf_clothing_variant()
returns trigger language plpgsql security definer set search_path='' as $$
declare f text; v text; c text; base text; begin
 if new.avatar_config is not distinct from old.avatar_config then return new;end if;
 foreach f in array array['hat','outfit','boots'] loop
  v:=new.avatar_config->>f;c:=coalesce(new.avatar_config->>elf_village_private.elf_colour_field(f),case when f='outfit' then '1' else '0' end);base:='clothing:'||f||':'||v;
  if exists(select 1 from elf_village_private.shop_catalog where item=base and category='clothes')
   and not exists(select 1 from elf_village_private.shop_inventory where player_id=new.id and item=base||':'||c)
   then raise exception 'You do not own that colour of this clothing item';end if;
 end loop;
 return new;
end $$;
revoke all on function elf_village_private.check_elf_clothing_variant() from public,anon,authenticated;
drop trigger if exists check_elf_clothing_variant on public.profiles;
create trigger check_elf_clothing_variant before update of avatar_config on public.profiles for each row execute function elf_village_private.check_elf_clothing_variant();
