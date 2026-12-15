-- V7 village achievements; keep all existing award keys and history.
create table elf_village_private.award_activity(player_id uuid not null references public.profiles(id) on delete cascade,kind text not null check(kind in ('tree','house','petfashion','visit','care','spend','first')),activity_key text not null,value integer not null default 1 check(value>0),target uuid,day date not null default ((now() at time zone 'Europe/London')::date),created_at timestamptz not null default now(),primary key(player_id,kind,activity_key));
create table elf_village_private.award_editor_sessions(player_id uuid not null references public.profiles(id) on delete cascade,kind text not null check(kind in ('tree','house','petfashion')),visit_id uuid not null,baseline jsonb not null,finished boolean not null default false,counted boolean not null default false,primary key(player_id,kind));
alter table elf_village_private.award_activity enable row level security;
alter table elf_village_private.award_editor_sessions enable row level security;
revoke all on elf_village_private.award_activity,elf_village_private.award_editor_sessions from public,anon,authenticated;
create function elf_village_private.award_first(a uuid,n integer) returns void language sql security definer set search_path='' as $$ insert into elf_village_private.award_activity(player_id,kind,activity_key,value) values(a,'first',n::text,n) on conflict do nothing; $$;
create function elf_village_private.award_care_day(a uuid) returns void language sql security definer set search_path='' as $$ insert into elf_village_private.award_activity(player_id,kind,activity_key) values(a,'care',((now() at time zone 'Europe/London')::date)::text) on conflict do nothing; $$;
create function elf_village_private.award_spend(a uuid,n integer,retail boolean) returns void language plpgsql security definer set search_path='' as $$begin if n<=0 then return;end if; insert into elf_village_private.award_activity(player_id,kind,activity_key,value) values(a,'spend',gen_random_uuid()::text,n);if retail then perform elf_village_private.award_first(a,9);end if;end$$;
create function elf_village_private.award_pet_style(d jsonb) returns jsonb language sql immutable set search_path='' as $$
select jsonb_build_object('neck',coalesce(d->>'neck','none'),'collar',case when coalesce(d->>'neck','none')<>'none' then coalesce(d->>'collar','red') end,'dress',coalesce(d->>'dress','none'),'dressColor',case when coalesce(d->>'dress','none') not in ('none','holly','lights','baubles') then coalesce(d->>'dressColor','red') end,'bodywear',coalesce(d->>'bodywear','none'),'bodyColor',case when coalesce(d->>'bodywear','none')<>'none' then coalesce(d->>'bodyColor','green') end,'eyewear',coalesce(d->>'eyewear','none'),'glassesColor',case when coalesce(d->>'eyewear','none')<>'none' then coalesce(d->>'glassesColor','black') end);$$;
create function elf_village_private.award_cottage_style(d jsonb,k text) returns jsonb language sql immutable set search_path='' as $$
select case when k='tree' then jsonb_build_object('treeStyle',coalesce(d->>'treeStyle','frosted'),'decorations',coalesce(d->'decorations','[]'::jsonb))
else jsonb_build_object('roof',coalesce(d->>'roof','0'),'wall',coalesce(d->>'wall','0'),'door',coalesce(d->>'door','0'),'wallStyle',coalesce(d->>'wallStyle','panels'),'houseStyles',coalesce((select jsonb_object_agg(key,value) from jsonb_each_text(coalesce(d->'houseStyles','{}'::jsonb)) where value<>'none'),'{}'::jsonb),'houseLighting',coalesce(d->'houseLighting','{}'::jsonb)) end;$$;
create function elf_village_private.award_snapshot(a uuid,k text) returns jsonb language sql stable security definer set search_path='' as $$
select case when k='petfashion' then coalesce((select jsonb_build_object('resident',resident_id,'style',elf_village_private.award_pet_style(appearance)) from elf_village_private.companions where player_id=a),'{}'::jsonb) else elf_village_private.award_cottage_style(coalesce((select design from elf_village_private.cottages where player_id=a),'{}'::jsonb),k) end;$$;
create function elf_village_private.award_cottage_firsts(a uuid,d jsonb) returns void language plpgsql security definer set search_path='' as $$begin
if exists(select 1 from jsonb_array_elements(coalesce(d->'decorations','[]'::jsonb)) e where coalesce(e->>'key','')<>'') then perform elf_village_private.award_first(a,5);end if;
if exists(select 1 from jsonb_array_elements(coalesce(d->'decorations','[]'::jsonb)) e where e->>'key' ~ '^(star|bow|fairy|angel)(Red|Gold|Blue|Pink|Green|Silver|Purple)?$') then perform elf_village_private.award_first(a,6);end if;
if exists(select 1 from jsonb_array_elements(coalesce(d->'decorations','[]'::jsonb)) e where e->>'key' ~ '^(treeWarm|treeMulti|treeLight)') or coalesce(d->'houseLighting','{}'::jsonb)<>'{}'::jsonb then perform elf_village_private.award_first(a,7);end if;
if elf_village_private.award_cottage_style(d,'house')<>elf_village_private.award_cottage_style('{}'::jsonb,'house') then perform elf_village_private.award_first(a,8);end if;end$$;
create function elf_village_private.award_cottage_trigger() returns trigger language plpgsql security definer set search_path='' as $$begin if tg_op='INSERT' or new.design is distinct from old.design then perform elf_village_private.award_cottage_firsts(new.player_id,new.design);end if;return new;end$$;
create trigger village_award_cottage_firsts after insert or update of design on elf_village_private.cottages for each row execute function elf_village_private.award_cottage_trigger();
create function elf_village_private.award_pet_trigger() returns trigger language plpgsql security definer set search_path='' as $$begin
if tg_op='INSERT' then perform elf_village_private.award_first(new.player_id,1);
else
if new.appearance->>'texture' is distinct from old.appearance->>'texture' then perform elf_village_private.award_first(new.player_id,2);perform elf_village_private.award_care_day(new.player_id);end if;
if elf_village_private.award_pet_style(new.appearance) is distinct from elf_village_private.award_pet_style(old.appearance) and exists(select 1 from unnest(array['neck','dress','bodywear','eyewear']) k where coalesce(new.appearance->>k,'none')<>'none' and (new.appearance->>k is distinct from old.appearance->>k or new.appearance->>(case k when 'neck' then 'collar' when 'dress' then 'dressColor' when 'bodywear' then 'bodyColor' else 'glassesColor' end) is distinct from old.appearance->>(case k when 'neck' then 'collar' when 'dress' then 'dressColor' when 'bodywear' then 'bodyColor' else 'glassesColor' end))) then perform elf_village_private.award_first(new.player_id,4);end if;
end if;return new;end$$;
create trigger village_award_pet_firsts after insert or update of appearance on elf_village_private.companions for each row execute function elf_village_private.award_pet_trigger();
create function elf_village_private.award_action(p_kind text,p_action text,p_id uuid,p_target uuid default null) returns boolean language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();s elf_village_private.award_editor_sessions%rowtype;current_style jsonb;changed boolean;
begin if p_id is null then raise exception 'Invalid achievement session';end if;perform pg_advisory_xact_lock(hashtextextended(a::text,715));
if p_kind in ('tree','house','petfashion') and p_action in ('begin','finish') then
current_style:=elf_village_private.award_snapshot(a,p_kind);
if p_action='begin' then
if p_kind='petfashion' and current_style='{}'::jsonb then return false;end if;
insert into elf_village_private.award_editor_sessions(player_id,kind,visit_id,baseline) values(a,p_kind,p_id,current_style) on conflict(player_id,kind) do update set visit_id=excluded.visit_id,baseline=excluded.baseline,finished=false,counted=false where elf_village_private.award_editor_sessions.visit_id<>excluded.visit_id;
return true;end if;
select * into s from elf_village_private.award_editor_sessions where player_id=a and kind=p_kind for update;
if not found or s.visit_id<>p_id then return false;end if;if s.finished then return s.counted;end if;
changed:=s.baseline is distinct from current_style and (p_kind<>'petfashion' or (s.baseline->'resident'=current_style->'resident' and current_style<>'{}'::jsonb));
if changed then insert into elf_village_private.award_activity(player_id,kind,activity_key) values(a,p_kind,p_id::text) on conflict do nothing;end if;
update elf_village_private.award_editor_sessions set finished=true,counted=changed where player_id=a and kind=p_kind;return changed;
elsif p_kind='visit' and p_action='record' then
if p_target is null or p_target=a or not exists(select 1 from public.profiles where id=p_target and elf_admin_private.moderation_state(id)->>'status'='active') then return false;end if;
insert into elf_village_private.award_activity(player_id,kind,activity_key,target) values(a,'visit',p_id::text,p_target) on conflict do nothing;perform elf_village_private.award_first(a,10);return true;
elsif p_kind='care' and p_action in ('pet','eat','play') then
if not exists(select 1 from elf_village_private.companions where player_id=a) then return false;end if;perform elf_village_private.award_care_day(a);if p_action='eat' then perform elf_village_private.award_first(a,3);end if;return true;end if;raise exception 'Invalid achievement action';end$$;
create function public.elf_village_award_action(p_kind text,p_action text,p_id uuid,p_target uuid default null) returns boolean language sql security invoker set search_path='' as $$select elf_village_private.award_action(p_kind,p_action,p_id,p_target)$$;
revoke all on function elf_village_private.award_first(uuid,integer),elf_village_private.award_care_day(uuid),elf_village_private.award_spend(uuid,integer,boolean),elf_village_private.award_pet_style(jsonb),elf_village_private.award_cottage_style(jsonb,text),elf_village_private.award_snapshot(uuid,text),elf_village_private.award_cottage_firsts(uuid,jsonb),elf_village_private.award_cottage_trigger(),elf_village_private.award_pet_trigger(),elf_village_private.award_action(text,text,uuid,uuid),public.elf_village_award_action(text,text,uuid,uuid) from public,anon,authenticated;
grant execute on function elf_village_private.award_action(text,text,uuid,uuid),public.elf_village_award_action(text,text,uuid,uuid) to authenticated;
-- Backfill only verifiable current facts; historical editor visits are not available.
select elf_village_private.award_first(player_id,1) from elf_village_private.companions;
select elf_village_private.award_cottage_firsts(player_id,design) from elf_village_private.cottages;
insert into elf_village_private.award_activity(player_id,kind,activity_key,value) select sender,'spend','gift:'||id,cost from elf_village_private.player_gifts where cost>0 on conflict do nothing;
select elf_village_private.award_first(sender,9) from elf_village_private.player_gifts where cost>0;
select elf_village_private.award_first(player_id,9) from elf_village_private.shop_receipts;
create function elf_village_private.award_metrics(a uuid) returns jsonb language sql stable security definer set search_path='' as $$
with logs as (select * from elf_village_private.award_activity where player_id=a),care_days as (select distinct day from logs where kind='care'),islands as (select day,day-row_number() over(order by day)::integer as grp from care_days),streaks as (select count(*) as n from islands group by grp)
select jsonb_build_object('tree',(select count(*) from logs where kind='tree'),'house',(select count(*) from logs where kind='house'),'petfashion',(select count(*) from logs where kind='petfashion'),'social',(select count(*) from logs where kind='visit'),'explore',(select count(distinct target) from logs where kind='visit'),'spender',coalesce((select sum(value) from logs where kind='spend'),0),'care',coalesce((select max(n) from streaks),0),'firsts',coalesce((select jsonb_agg(value order by value) from logs where kind='first'),'[]'::jsonb));$$;
revoke all on function elf_village_private.award_metrics(uuid) from public,anon,authenticated;
CREATE OR REPLACE FUNCTION public.elf_village_gift_send(p_recipient uuid, p_item text, p_qty integer, p_request uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
 perform elf_village_private.award_spend(a,cost,true);
 insert into elf_village_private.player_gifts(id,sender,recipient,item,contents,cost) values(p_request,a,p_recipient,p_item,q->'contents',cost);
 return elf_village_private.shop_state(a);
end $function$
;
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
end $function$
;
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
 perform elf_village_private.award_spend(a,s.price,true);
 insert into elf_village_private.shop_inventory(player_id,item,quantity) values(a,p_item,1) on conflict(player_id,item) do update set quantity=elf_village_private.shop_inventory.quantity+1;
 insert into elf_village_private.shop_receipts values(a,p_request,p_item);
 return elf_village_private.shop_state(a);
end $function$
;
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
 perform elf_village_private.award_spend(a,total,true);
 insert into elf_village_private.shop_inventory(player_id,item,quantity) select a,all_items.item,sum(all_items.qty)::integer from (select j.key item,j.value::text::integer qty from jsonb_each(ordinary) j where elf_village_private.companion_checkout_price(j.key) is null union all select j.key,j.value::text::integer from jsonb_each(expanded) j) all_items group by all_items.item on conflict(player_id,item) do update set quantity=elf_village_private.shop_inventory.quantity+excluded.quantity;
 insert into elf_village_private.wardrobe(player_id,item) select a,j.key from jsonb_each(ordinary) j where elf_village_private.companion_checkout_price(j.key) is not null;
 insert into elf_village_private.shop_receipts(player_id,request_id,item) values(a,p_request,'basket');
 return elf_village_private.shop_state(a);
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_awards(a uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare m jsonb; begin
 insert into elf_admin_private.winter_placements(player_id,day,best_position) select a,day,position::integer from public.event_standings where player_id=a and position<=3 on conflict(player_id,day) do update set best_position=excluded.best_position where excluded.best_position<elf_admin_private.winter_placements.best_position;
 m:=elf_admin_private.winter_metrics(a)||elf_village_private.award_metrics(a);
 insert into elf_admin_private.winter_earned(player_id,collection,milestone)
 select a,c,n from (values ('events',array[5,10,15,20,24]),('fashion',array[1,3,5,10,15,20,25]),('practice',array[10,25,50,100,150,200]),('magnet',array[10,20,30,40,50,60,70,80,90,100]),('sniper',array[10,20,30,40,50,60,70,80,90,100]),('streak',array[3,5,7,14,20,24]),('podium',array[1,3,5,10,15]),('gold',array[1,3,5,10])) t(c,ns) cross join lateral unnest(ns) n where (m->>c)::integer>=n on conflict do nothing;
 insert into elf_admin_private.winter_earned(player_id,collection,milestone)
 select a,c,n from (values ('tree',array[5,15,30,50,100]),('house',array[5,15,30,50,100]),('social',array[10,25,50,100,250]),('spender',array[100,250,500,1000,2000]),('care',array[3,7,12,18,24]),('petfashion',array[5,15,30,50,100]),('explore',array[5,10,20,35,50])) t(c,ns) cross join lateral unnest(ns) n where (m->>c)::bigint>=n on conflict do nothing;
 insert into elf_admin_private.winter_earned(player_id,collection,milestone) select a,'firsts',value::integer from jsonb_array_elements_text(m->'firsts') where value::integer between 1 and 10 on conflict do nothing;
 return jsonb_build_object('metrics',m,'earned',coalesce((select jsonb_agg(jsonb_build_object('collection',collection,'milestone',milestone,'earned_at',earned_at,'shown_at',shown_at) order by collection,milestone) from elf_admin_private.winter_earned where player_id=a),'[]'::jsonb),'featured',(select jsonb_build_object('collection',collection,'milestone',milestone) from elf_admin_private.winter_featured where player_id=a));
end $function$
;
