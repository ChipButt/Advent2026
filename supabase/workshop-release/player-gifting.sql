
create table elf_village_private.player_gifts (
 id uuid primary key, sender uuid not null references public.profiles(id) on delete cascade, recipient uuid not null references public.profiles(id) on delete cascade, item text not null, contents jsonb not null, cost integer not null check(cost>=0), created_at timestamptz not null default now(), announced_at timestamptz, opened_at timestamptz, viewed_items jsonb not null default '[]'::jsonb, check(sender<>recipient)
);
alter table elf_village_private.player_gifts enable row level security;
revoke all on elf_village_private.player_gifts from public,anon,authenticated;
create index player_gifts_recipient on elf_village_private.player_gifts(recipient,created_at);
create function elf_village_private.gift_quote(a uuid,p_item text,p_qty integer) returns jsonb language plpgsql security definer set search_path='' as $$
declare defs constant jsonb:='{"bundle:tree-classic":{"tree:red":5,"tree:gold":5,"tree:baubleStarGold":3,"tree:baubleClassicGreen":3,"tree:treeWarm":2,"tree:tinselGold":1,"tree:star":1},"bundle:tree-frost":{"tree:blue":5,"tree:baubleClassicSilver":5,"tree:baubleSnowflakeSilver":3,"tree:baubleStarBlue":3,"tree:treeLightIcicleIce":2,"tree:garlandPearlSilver":1,"tree:starSilver":1},"bundle:tree-candy":{"tree:red":4,"tree:pink":4,"tree:baubleCandyRed":4,"tree:baubleHeartPink":4,"tree:treeMulti":2,"tree:garlandRibbonRed":1,"tree:bow":1},"bundle:house-classic":{"tree:treeWarm":9,"house:wreath:classic":1,"house:boxes:red":1,"house:mat:red":1,"house:stickers:stars":1},"bundle:house-frost":{"tree:treeLightIcicleIce":9,"house:wreath:frost":1,"house:boxes:white":1,"house:mat:snow":1,"house:stickers:flakes":1},"bundle:clothes-holly":{"clothing:hat:3:0":1,"clothing:outfit:2:0":1,"clothing:boots:1:0":1},"bundle:clothes-ice":{"clothing:hat:3:2":1,"clothing:outfit:5:2":1,"clothing:boots:1:2":1},"bundle:clothes-festive":{"clothing:hat:6:1":1,"clothing:outfit:11:1":1,"clothing:boots:4:1":1},"bundle:clothes-aurora":{"clothing:hat:9:2":1,"clothing:outfit:12:2":1,"clothing:boots:7:2":1}}';
items jsonb; result jsonb:='{}'; r record; cost integer; reusable boolean; n integer; owned integer; pending integer; total integer:=0;
begin
 if p_qty is null or p_qty<1 or p_qty>20 or p_item is null then raise exception 'Invalid gift quantity'; end if;
 if not exists(select 1 from public.profiles where id=a) then raise exception 'Recipient unavailable'; end if;
 perform elf_village_private.grant_starter_decorations(a);
 if p_item like 'bundle:%' then items:=defs->p_item; if items is null or p_qty<>1 then raise exception 'Invalid bundle'; end if;
 else items:=jsonb_build_object(p_item,p_qty); end if;
 for r in select key,value from jsonb_each_text(items) loop
  select c.price,c.reusable into cost,reusable from elf_village_private.shop_catalog c where c.item=r.key and (c.category<>'clothes' or split_part(c.item,':',4)<>'');
  if not found then cost:=elf_village_private.companion_checkout_price(r.key); reusable:=true; end if;
  if cost is null or cost<=0 then raise exception 'Item unavailable'; end if;
  n:=r.value::integer;
  select coalesce((select quantity from elf_village_private.shop_inventory where player_id=a and item=r.key),0)+case when exists(select 1 from elf_village_private.wardrobe where player_id=a and item=r.key) then 1 else 0 end into owned;
  select coalesce(sum((g.contents->>r.key)::integer),0) into pending from elf_village_private.player_gifts g where recipient=a and opened_at is null and g.contents ? r.key;
  if reusable then
   if n<>1 then raise exception 'Only one of this item can be gifted'; end if;
   if owned+pending>0 then if p_item like 'bundle:%' then continue; else raise exception 'This player already owns or is receiving this item'; end if; end if;
  end if;
  if owned+pending+n>500 then raise exception 'Recipient inventory limit reached'; end if;
  result:=result||jsonb_build_object(r.key,n); total:=total+cost*n;
 end loop;
 if total=0 then raise exception 'Recipient already owns the bundle contents'; end if;
 if p_item like 'bundle:%' then total:=total-floor(total*.15)::integer; end if;
 return jsonb_build_object('contents',result,'price',total);
end $$;
revoke all on function elf_village_private.gift_quote(uuid,text,integer) from public,anon,authenticated;
create function public.elf_village_gift_quote(p_recipient uuid,p_item text,p_qty integer) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();
begin if p_recipient is null or p_recipient=a then raise exception 'Select another competitor';end if;
return elf_village_private.gift_quote(p_recipient,p_item,p_qty);end $$;
create function public.elf_village_gift_send(p_recipient uuid,p_item text,p_qty integer,p_request uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor(); q jsonb; cost integer; b integer; g elf_village_private.player_gifts%rowtype;
begin
 if p_recipient is null or p_recipient=a or p_request is null then raise exception 'Invalid gift';end if;
 perform pg_advisory_xact_lock(hashtextextended(least(a,p_recipient)::text,715));
 perform pg_advisory_xact_lock(hashtextextended(greatest(a,p_recipient)::text,715));
 select * into g from elf_village_private.player_gifts where id=p_request;
 if found then if g.sender<>a or g.recipient<>p_recipient or g.item<>p_item then raise exception 'Request already used';end if;return elf_village_private.shop_state(a);end if;
 q:=elf_village_private.gift_quote(p_recipient,p_item,p_qty);cost:=(q->>'price')::integer;
 update elf_admin_private.snowball_wallets set balance=balance-cost,updated_at=now() where player_id=a and balance>=cost returning balance into b;
 if not found then raise exception 'Not enough snowballs';end if;
 insert into elf_village_private.player_gifts(id,sender,recipient,item,contents,cost) values(p_request,a,p_recipient,p_item,q->'contents',cost);
 return elf_village_private.shop_state(a);
end $$;
create function public.elf_village_gift_inbox() returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();
begin return coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'sender',p.display_name,'item',case when g.opened_at is not null then g.item else null end,'contents',case when g.opened_at is not null then g.contents else null end,'announced',g.announced_at is not null,'opened',g.opened_at is not null,'viewed',g.viewed_items) order by g.created_at) from elf_village_private.player_gifts g join public.profiles p on p.id=g.sender where g.recipient=a and (g.opened_at is null or exists(select 1 from jsonb_object_keys(g.contents) k where not(g.viewed_items ? k)))),'[]'::jsonb);end $$;
create function public.elf_village_gift_ack(p_ids uuid[]) returns void language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();
begin update elf_village_private.player_gifts set announced_at=coalesce(announced_at,now()) where recipient=a and id=any(p_ids);end $$;
create function public.elf_village_gift_open(p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();g elf_village_private.player_gifts%rowtype;r record;reusable boolean;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into g from elf_village_private.player_gifts where recipient=a and id=p_id for update;
 if not found then raise exception 'Present not found';end if;
 if g.opened_at is null then
  for r in select key,value from jsonb_each_text(g.contents) loop
   if elf_village_private.companion_checkout_price(r.key) is not null then
    insert into elf_village_private.wardrobe(player_id,item) values(a,r.key) on conflict do nothing;
   else
    select c.reusable into reusable from elf_village_private.shop_catalog c where c.item=r.key;
    if not found then raise exception 'Gift item unavailable';end if;
    insert into elf_village_private.shop_inventory(player_id,item,quantity) values(a,r.key,r.value::integer) on conflict(player_id,item) do update set quantity=case when reusable then greatest(elf_village_private.shop_inventory.quantity,excluded.quantity) else least(500,elf_village_private.shop_inventory.quantity+excluded.quantity) end;
   end if;
  end loop;
  update elf_village_private.player_gifts set opened_at=now(),announced_at=coalesce(announced_at,now()) where id=p_id;
 end if;
 return jsonb_build_object('item',g.item,'contents',g.contents,'shop',elf_village_private.shop_state(a));
end $$;
create function public.elf_village_gift_view(p_item text) returns void language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();
begin update elf_village_private.player_gifts set viewed_items=viewed_items||jsonb_build_array(p_item) where recipient=a and opened_at is not null and contents ? p_item and not(viewed_items ? p_item);end $$;
revoke all on function public.elf_village_gift_quote(uuid,text,integer),public.elf_village_gift_send(uuid,text,integer,uuid),public.elf_village_gift_inbox(),public.elf_village_gift_ack(uuid[]),public.elf_village_gift_open(uuid),public.elf_village_gift_view(text) from public,anon;
grant execute on function public.elf_village_gift_quote(uuid,text,integer),public.elf_village_gift_send(uuid,text,integer,uuid),public.elf_village_gift_inbox(),public.elf_village_gift_ack(uuid[]),public.elf_village_gift_open(uuid),public.elf_village_gift_view(text) to authenticated;
