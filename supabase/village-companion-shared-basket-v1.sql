-- Companion accessories share the General Store basket, but retain the existing wardrobe.
create or replace function elf_village_private.companion_checkout_price(p_item text)
returns integer language sql immutable set search_path='' as $$
 select v.cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost)
 where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2)
 and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3))
 and p_item<>'neck:plain:red'
$$;
revoke all on function elf_village_private.companion_checkout_price(text) from public,anon,authenticated;
create or replace function elf_village_private.shop_state(a uuid)
returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),
 'inventory',coalesce((select jsonb_object_agg(item,quantity) from elf_village_private.shop_inventory where player_id=a),'{}'::jsonb)
 ||coalesce((select jsonb_object_agg(item,1) from elf_village_private.wardrobe where player_id=a and split_part(item,':',3)<>''),'{}'::jsonb),
 'avatar',(select avatar_config from public.profiles where id=a));
$$;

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
 for r in select j.key,j.value,coalesce(c.price,elf_village_private.companion_checkout_price(j.key)) as price,coalesce(c.reusable,true) as reusable, c.item is null as companion from jsonb_each(p_items) j left join elf_village_private.shop_catalog c on c.item=j.key and (c.category<>'clothes' or split_part(c.item,':',4)<>'') loop
 if r.price is null or jsonb_typeof(r.value)<>'number' or r.value::text !~ '^[0-9]{1,2}$' then raise exception 'Invalid item';end if;
 qty:=r.value::text::integer;
 if qty<1 or qty>20 or (r.reusable and qty<>1) then raise exception 'Invalid quantity';end if;
 if r.companion then select case when exists(select 1 from elf_village_private.wardrobe where player_id=a and item=r.key) then 1 else 0 end into existing; else select coalesce((select quantity from elf_village_private.shop_inventory where player_id=a and item=r.key),0) into existing;end if;
 if r.reusable and existing>0 then raise exception 'An item is already owned. Refresh your basket.';end if;
 if existing+qty>500 then raise exception 'Inventory limit reached';end if;
 total:=total+r.price*qty;
 end loop;
 update elf_admin_private.snowball_wallets set balance=balance-total,updated_at=now() where player_id=a and balance>=total returning balance into balance_after;
 if not found then raise exception 'Not enough snowballs';end if;
 insert into elf_village_private.shop_inventory(player_id,item,quantity) select a,j.key,j.value::text::integer from jsonb_each(p_items) j where elf_village_private.companion_checkout_price(j.key) is null on conflict(player_id,item) do update set quantity=elf_village_private.shop_inventory.quantity+excluded.quantity;
 insert into elf_village_private.wardrobe(player_id,item) select a,j.key from jsonb_each(p_items) j where elf_village_private.companion_checkout_price(j.key) is not null;
 insert into elf_village_private.shop_receipts(player_id,request_id,item) values(a,p_request,'basket');
 return elf_village_private.shop_state(a);
end $function$;

