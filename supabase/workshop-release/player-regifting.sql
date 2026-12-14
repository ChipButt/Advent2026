-- Transfer existing stock, without buying a duplicate or changing either wallet.
create or replace function elf_village_private.gift_owned_available(a uuid,p_item text)
returns integer language plpgsql stable security definer set search_path='' as $$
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
  select used+coalesce(sum(case when key='door' then 1 else 2 end),0) into used from jsonb_each_text(coalesce(d->'houseLighting','{}'::jsonb)) where (case value when 'warm' then 'treeWarm' when 'multi' then 'treeMulti' when 'ice' then 'treeLightClassicIce' when 'icicles' then 'treeLightIcicleIce' else value end)=item_key;
 else
  -- Shared lighting stock is reserved for the cottage/tree placement system.
  return 0;
 end if;
 return greatest(0,q-used);
end $$;
revoke all on function elf_village_private.gift_owned_available(uuid,text) from public,anon,authenticated;

create or replace function public.elf_village_gift_inventory()
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();
begin
 return coalesce((select jsonb_object_agg(item,qty) from (
  select item,elf_village_private.gift_owned_available(a,item) as qty
  from (select item from elf_village_private.shop_inventory where player_id=a union select item from elf_village_private.wardrobe where player_id=a) i
 ) s where qty>0),'{}'::jsonb);
end $$;

create or replace function public.elf_village_gift_transfer_quote(p_recipient uuid,p_item text,p_qty integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor(); q jsonb;
begin
 if p_recipient is null or p_recipient=a or p_qty is null or p_qty not between 1 and 20 then raise exception 'Invalid gift';end if;
 if elf_village_private.gift_owned_available(a,p_item)<p_qty then raise exception 'Item unavailable to gift. Remove it from your elf, companion or decorations first.';end if;
 q:=elf_village_private.gift_quote(p_recipient,p_item,p_qty);
 return q||jsonb_build_object('price',0);
end $$;

create or replace function public.elf_village_gift_transfer(p_recipient uuid,p_item text,p_qty integer,p_request uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor(); q jsonb; g elf_village_private.player_gifts%rowtype; owned integer;
begin
 if p_recipient is null or p_recipient=a or p_request is null or p_qty is null or p_qty not between 1 and 20 then raise exception 'Invalid gift';end if;
 perform pg_advisory_xact_lock(hashtextextended(least(a,p_recipient)::text,715));
 perform pg_advisory_xact_lock(hashtextextended(greatest(a,p_recipient)::text,715));
 select * into g from elf_village_private.player_gifts where id=p_request;
 if found then
  if g.sender<>a or g.recipient<>p_recipient or g.item<>p_item or g.cost<>0 or g.contents<>jsonb_build_object(p_item,p_qty) then raise exception 'Request already used';end if;
  return elf_village_private.shop_state(a);
 end if;
 -- Prevent a concurrent profile or companion update while checking equipped stock.
 perform 1 from public.profiles where id=a for update;
 perform 1 from elf_village_private.companions where player_id=a for update;
 if elf_village_private.gift_owned_available(a,p_item)<p_qty then raise exception 'Item unavailable to gift. Remove it from your elf, companion or decorations first.';end if;
 q:=elf_village_private.gift_quote(p_recipient,p_item,p_qty);
 if elf_village_private.companion_checkout_price(p_item) is not null then
  delete from elf_village_private.wardrobe where player_id=a and item=p_item;
  if not found then raise exception 'Item no longer owned';end if;
 else
  select quantity into owned from elf_village_private.shop_inventory where player_id=a and item=p_item for update;
  if coalesce(owned,0)<p_qty then raise exception 'Item no longer owned';end if;
  if owned=p_qty then delete from elf_village_private.shop_inventory where player_id=a and item=p_item;
  else update elf_village_private.shop_inventory set quantity=quantity-p_qty where player_id=a and item=p_item;end if;
 end if;
 insert into elf_village_private.player_gifts(id,sender,recipient,item,contents,cost)
 values(p_request,a,p_recipient,p_item,q->'contents',0);
 update elf_village_private.player_gifts set viewed_items=viewed_items||jsonb_build_array(p_item)
 where recipient=a and opened_at is not null and contents?p_item and not(viewed_items?p_item);
 return elf_village_private.shop_state(a);
end $$;

revoke all on function public.elf_village_gift_inventory(),public.elf_village_gift_transfer_quote(uuid,text,integer),public.elf_village_gift_transfer(uuid,text,integer,uuid) from public,anon;
grant execute on function public.elf_village_gift_inventory(),public.elf_village_gift_transfer_quote(uuid,text,integer),public.elf_village_gift_transfer(uuid,text,integer,uuid) to authenticated;
