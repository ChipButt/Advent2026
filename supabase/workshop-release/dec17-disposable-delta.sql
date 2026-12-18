-- Disposable CI-only reconciliation; not a Live release package.
BEGIN;
DO $$ BEGIN IF current_database() <> 'elf_rehearsal_dec15' THEN RAISE EXCEPTION 'Disposable database required'; END IF; END $$;
CREATE TEMP TABLE delta_before AS SELECT 'public.profiles' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM public.profiles t
UNION ALL
SELECT 'elf_admin_private.snowball_wallets' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.snowball_wallets t
UNION ALL
SELECT 'elf_village_private.player_gifts' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.player_gifts t
UNION ALL
SELECT 'elf_village_private.shop_inventory' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.shop_inventory t
UNION ALL
SELECT 'elf_village_private.companions' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.companions t
UNION ALL
SELECT 'public.race_attempts' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM public.race_attempts t
UNION ALL
SELECT 'public.events' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM public.events t
UNION ALL
SELECT 'public.elf_family_members' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM public.elf_family_members t
UNION ALL
SELECT 'public.elf_family_devices' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM public.elf_family_devices t
UNION ALL
SELECT 'public.elf_family_pins' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM public.elf_family_pins t
UNION ALL
SELECT 'public.elf_family_play_sessions' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM public.elf_family_play_sessions t
UNION ALL
SELECT 'elf_admin_private.winter_credits' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.winter_credits t
UNION ALL
SELECT 'elf_admin_private.winter_earned' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.winter_earned t
UNION ALL
SELECT 'elf_admin_private.winter_shots' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.winter_shots t
UNION ALL
SELECT 'elf_admin_private.winter_visits' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.winter_visits t
UNION ALL
SELECT 'elf_admin_private.winter_outfits' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.winter_outfits t
UNION ALL
SELECT 'elf_admin_private.winter_collection_reveals' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.winter_collection_reveals t
UNION ALL
SELECT 'elf_admin_private.winter_practices' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.winter_practices t
UNION ALL
SELECT 'elf_admin_private.practice_plays' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.practice_plays t
UNION ALL
SELECT 'elf_village_private.wardrobe' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.wardrobe t
UNION ALL
SELECT 'elf_village_private.cottages' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.cottages t
UNION ALL
SELECT 'elf_village_private.shop_receipts' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.shop_receipts t
UNION ALL
SELECT 'elf_village_private.award_activity' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.award_activity t
UNION ALL
SELECT 'elf_village_private.award_editor_sessions' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.award_editor_sessions t
UNION ALL
SELECT 'elf_village_private.starter_decoration_grants' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.starter_decoration_grants t
UNION ALL
SELECT 'auth.users' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM auth.users t
UNION ALL
SELECT 'elf_admin_private.humbug_reports' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.humbug_reports t;
-- 20261217013656 village_gift_thank_you_cards

create table if not exists elf_village_private.gift_thanks (
 gift_id uuid primary key references elf_village_private.player_gifts(id) on delete cascade,
 sent_at timestamptz not null default now(),
 usage_zone text check (usage_zone in ('elf','pet','house','tree')),
 companion_name text,
 read_at timestamptz,
 announced_at timestamptz
);
alter table elf_village_private.gift_thanks enable row level security;
revoke all on elf_village_private.gift_thanks from public, anon, authenticated;
create or replace function elf_village_private.gift_thanks_usage(a uuid, i text) returns text
language plpgsql stable set search_path='' as $$
declare av jsonb; d jsonb; pet jsonb; f text:=split_part(i,':',2); v text:=split_part(i,':',3); col text:=split_part(i,':',4); k text;
begin
 if i like 'clothing:%' then
  select avatar_config into av from public.profiles where id=a;
  if av->>f=v and (f='held' or av->>elf_village_private.elf_colour_field(f)=col) and (f not in ('outfit','trousers') or coalesce(av->>'fullOutfit','0')='0') then return 'elf'; end if;
 elsif split_part(i,':',1) in ('neck','dress','eyewear','bodywear') then
  k:=split_part(i,':',1);
  select appearance into pet from elf_village_private.companions where player_id=a;
  if pet->>k=f and elf_village_private.companion_variant(k,f,pet->>elf_village_private.companion_item_colour_field(k))=i then return 'pet'; end if;
 elsif i like 'house:%' or i like 'tree:%' or i='houseStrings' then
  select design into d from elf_village_private.cottages where player_id=a;
  if i like 'house:%' and d->'houseStyles'->>f=v then return 'house'; end if;
  if i like 'tree:%' then
   if exists(select 1 from jsonb_array_elements(coalesce(d->'decorations','[]'::jsonb)) e where e->>'key'=f) then return 'tree'; end if;
   if exists(select 1 from jsonb_each_text(coalesce(d->'houseLighting','{}'::jsonb)) e where (case e.value when 'warm' then 'treeWarm' when 'multi' then 'treeMulti' when 'ice' then 'treeLightClassicIce' when 'icicles' then 'treeLightIcicleIce' else e.value end)=f) then return 'house'; end if;
  end if;
 end if;
 return null;
end $$;
revoke all on function elf_village_private.gift_thanks_usage(uuid,text) from public, anon, authenticated;
create or replace function public.elf_village_thanks_list() returns jsonb
language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();
begin
 return jsonb_build_object(
 'received',coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'sender_id',g.recipient,'sender',p.display_name,'item',g.item,'contents',g.contents,'sent_at',t.sent_at,'read',t.read_at is not null,'announced',t.announced_at is not null,'usage_zone',t.usage_zone,'companion_name',t.companion_name) order by t.sent_at desc) from elf_village_private.gift_thanks t join elf_village_private.player_gifts g on g.id=t.gift_id join public.profiles p on p.id=g.recipient where g.sender=a),'[]'::jsonb),
 'eligible',coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'sender_id',g.sender,'sender',p.display_name,'item',g.item,'contents',g.contents,'opened_at',g.opened_at,'sent',t.gift_id is not null,'usage_zone',case when t.gift_id is null then elf_village_private.gift_thanks_usage(a,g.item) else t.usage_zone end) order by g.opened_at desc) from elf_village_private.player_gifts g join public.profiles p on p.id=g.sender left join elf_village_private.gift_thanks t on t.gift_id=g.id where g.recipient=a and g.opened_at is not null),'[]'::jsonb));
end $$;
create or replace function public.elf_village_thanks_send(p_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor(); g elf_village_private.player_gifts%rowtype; z text; n text;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into g from elf_village_private.player_gifts where id=p_id and recipient=a and opened_at is not null for update;
 if not found then raise exception 'Collected gift not found' using errcode='42501'; end if;
 z:=elf_village_private.gift_thanks_usage(a,g.item);
 if z='pet' then select nullif(appearance->>'name','') into n from elf_village_private.companions where player_id=a; end if;
 insert into elf_village_private.gift_thanks(gift_id,usage_zone,companion_name) values(g.id,z,n) on conflict(gift_id) do nothing;
 return (select jsonb_build_object('id',gift_id,'sent_at',sent_at,'usage_zone',usage_zone,'companion_name',companion_name) from elf_village_private.gift_thanks where gift_id=g.id);
end $$;
create or replace function public.elf_village_thanks_read(p_id uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();
begin
 update elf_village_private.gift_thanks t set read_at=coalesce(t.read_at,now()),announced_at=coalesce(t.announced_at,now()) from elf_village_private.player_gifts g where t.gift_id=g.id and g.id=p_id and g.sender=a;
 if not found then raise exception 'Card not found' using errcode='42501'; end if; return true;
end $$;
create or replace function public.elf_village_thanks_announce(p_ids uuid[]) returns integer
language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor(); n integer;
begin
 update elf_village_private.gift_thanks t set announced_at=now() from elf_village_private.player_gifts g where t.gift_id=g.id and g.sender=a and g.id=any(p_ids) and t.announced_at is null;
 get diagnostics n=row_count; return n;
end $$;
revoke all on function public.elf_village_thanks_list(),public.elf_village_thanks_send(uuid),public.elf_village_thanks_read(uuid),public.elf_village_thanks_announce(uuid[]) from public, anon, authenticated;
grant execute on function public.elf_village_thanks_list(),public.elf_village_thanks_send(uuid),public.elf_village_thanks_read(uuid),public.elf_village_thanks_announce(uuid[]) to authenticated;


-- 20261217031406 companion_ball_skins
CREATE OR REPLACE FUNCTION elf_village_private.companion_checkout_price(p_item text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select case p_item when 'toy:tennis:fixed' then 3 when 'toy:football:fixed' then 5 when 'toy:candy:fixed' then 5 when 'toy:basketball:fixed' then 5 when 'toy:pudding:fixed' then 8 when 'toy:gold:fixed' then 10 when 'toy:championship:fixed' then 15 else (select v.cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('neck:hollyTag',7),('neck:pawTag',6),('neck:candyTag',6),('neck:giftTag',7),('neck:treeTag',7),('neck:bellDuo',8),('neck:crystalTag',8),('neck:gemTag',8),('neck:cookieTag',7),('neck:ribbonTag',8),('neck:flowerTag',7),('neck:crownTag',8),('neck:compassTag',8),('neck:knitScarf',9),('neck:tartanBandana',9),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost)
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
 if p_appearance is null or jsonb_typeof(p_appearance)<>'object' or octet_length(p_appearance::text)>4000 then raise exception 'Invalid companion appearance';end if;
 if not exists(select 1 from elf_village_private.companions where player_id=a and species=p_species) then raise exception 'Companion not adopted';end if;
 for k,v in select key,value from jsonb_each_text(p_appearance) loop
  if k not in ('name','size','manual','eyeMode','eyeL','eyeR','lashes','ears','eyewear','glassesColor','coat','texture','neck','collar','dress','dressColor','bodywear','bodyColor','ballSkin') or char_length(coalesce(v,''))>80 then raise exception 'Invalid companion setting';end if;
  if k='ballSkin' and (v is null or (v<>'classic' and (elf_village_private.companion_checkout_price('toy:'||v||':fixed') is null or not exists(select 1 from elf_village_private.wardrobe where player_id=a and item='toy:'||v||':fixed')))) then raise exception 'Toy not owned';end if;
  if k in ('neck','dress','eyewear','bodywear') and coalesce(v,'none')<>'none' and not exists(select 1 from elf_village_private.wardrobe where player_id=a and item=elf_village_private.companion_variant(k,v,p_appearance->>elf_village_private.companion_item_colour_field(k))) then raise exception 'Accessory not owned';end if;
 end loop;
 update elf_village_private.companions set appearance=p_appearance where player_id=a and species=p_species;
 return elf_village_private.store_state(a);
end $function$;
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
  update elf_village_private.adoption_residents set appearance=own.appearance||'{"neck":"none","dress":"none","eyewear":"none","bodywear":"none","ballSkin":"classic"}'::jsonb,arrived_at=now() where id=own.resident_id;
  delete from elf_village_private.companions where player_id=a and resident_id=own.resident_id;
  return elf_village_private.store_state(a);
 elsif p_kind='buy' then
  select v.cost into cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('neck:hollyTag',7),('neck:pawTag',6),('neck:candyTag',6),('neck:giftTag',7),('neck:treeTag',7),('neck:bellDuo',8),('neck:crystalTag',8),('neck:gemTag',8),('neck:cookieTag',7),('neck:ribbonTag',8),('neck:flowerTag',7),('neck:crownTag',8),('neck:compassTag',8),('neck:knitScarf',9),('neck:tartanBandana',9),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost) where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2) and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3));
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

-- 20261217031831 companion_ball_skin_gift_safety
CREATE OR REPLACE FUNCTION elf_village_private.gift_owned_available(a uuid, p_item text)
 RETURNS integer
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c elf_village_private.shop_catalog%rowtype; q integer; cfg jsonb; f text; d jsonb; used integer:=0; item_key text; 
begin
 if p_item is null or p_item like 'bundle:%' then return 0;end if;
 select * into c from elf_village_private.shop_catalog where item=p_item and price>0 and (category<>'clothes' or split_part(item,':',4)<>'');
 if not found then
  if elf_village_private.companion_checkout_price(p_item) is null then return 0;end if;
  if not exists(select 1 from elf_village_private.wardrobe where player_id=a and item=p_item) then return 0;end if;
  f:=split_part(p_item,':',1);
  select appearance into cfg from elf_village_private.companions where player_id=a;
  if f='toy' and cfg->>'ballSkin'=split_part(p_item,':',2) then return 0;end if;
  if cfg is not null and elf_village_private.companion_variant(f,cfg->>f,cfg->>elf_village_private.companion_item_colour_field(f))=p_item then return 0;end if;
  return 1;
 end if;
 select quantity into q from elf_village_private.shop_inventory where player_id=a and item=p_item;
 if coalesce(q,0)<1 then return 0;end if;
 if c.category='clothes' then
  f:=split_part(p_item,':',2);
  select avatar_config into cfg from public.profiles where id=a;
  if cfg->>f=split_part(p_item,':',3) and (f='held' or cfg->>elf_village_private.elf_colour_field(f)=split_part(p_item,':',4)) then return 0;end if;
 elsif c.category='house' then
  select design into d from elf_village_private.cottages where player_id=a;
  if d->'houseStyles'->>split_part(p_item,':',2)=split_part(p_item,':',3) then used:=1;end if;
 elsif c.category='tree' then
  select design into d from elf_village_private.cottages where player_id=a;
  item_key:=split_part(p_item,':',2);
  select count(*) into used from jsonb_array_elements(coalesce(d->'decorations','[]'::jsonb)) x where x->>'key'=item_key;
  select used+coalesce(sum(case when key in ('door','roof') then 1 else 2 end),0) into used from jsonb_each_text(coalesce(d->'houseLighting','{}'::jsonb)) where (case value when 'warm' then 'treeWarm' when 'multi' then 'treeMulti' when 'ice' then 'treeLightClassicIce' when 'icicles' then 'treeLightIcicleIce' else value end)=item_key;
 else
  -- Shared lighting stock is reserved for the cottage/tree placement system.
  return 0;
 end if;
 return greatest(0,q-used);
end $function$;
CREATE OR REPLACE FUNCTION elf_village_private.gift_thanks_usage(a uuid, i text)
 RETURNS text
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare av jsonb; d jsonb; pet jsonb; f text:=split_part(i,':',2); v text:=split_part(i,':',3); col text:=split_part(i,':',4); k text;
begin
 if i like 'clothing:%' then
  select avatar_config into av from public.profiles where id=a;
  if av->>f=v and (f='held' or av->>elf_village_private.elf_colour_field(f)=col) and (f not in ('outfit','trousers') or coalesce(av->>'fullOutfit','0')='0') then return 'elf'; end if;
 elsif i like 'toy:%' then
  select appearance into pet from elf_village_private.companions where player_id=a;
  if pet->>'ballSkin'=f then return 'pet';end if;
 elsif split_part(i,':',1) in ('neck','dress','eyewear','bodywear') then
  k:=split_part(i,':',1);
  select appearance into pet from elf_village_private.companions where player_id=a;
  if pet->>k=f and elf_village_private.companion_variant(k,f,pet->>elf_village_private.companion_item_colour_field(k))=i then return 'pet'; end if;
 elsif i like 'house:%' or i like 'tree:%' or i='houseStrings' then
  select design into d from elf_village_private.cottages where player_id=a;
  if i like 'house:%' and d->'houseStyles'->>f=v then return 'house'; end if;
  if i like 'tree:%' then
   if exists(select 1 from jsonb_array_elements(coalesce(d->'decorations','[]'::jsonb)) e where e->>'key'=f) then return 'tree'; end if;
   if exists(select 1 from jsonb_each_text(coalesce(d->'houseLighting','{}'::jsonb)) e where (case e.value when 'warm' then 'treeWarm' when 'multi' then 'treeMulti' when 'ice' then 'treeLightClassicIce' when 'icicles' then 'treeLightIcicleIce' else e.value end)=f) then return 'house'; end if;
  end if;
 end if;
 return null;
end $function$;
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
  if k in ('neck','dress','eyewear','bodywear') and coalesce(v,'none')<>'none' and not exists(select 1 from elf_village_private.wardrobe where player_id=a and item=elf_village_private.companion_variant(k,v,p_appearance->>elf_village_private.companion_item_colour_field(k))) then raise exception 'Accessory not owned';end if;
 end loop;
 update elf_village_private.companions set appearance=p_appearance where player_id=a and species=p_species;
 return elf_village_private.store_state(a);
end $function$;

-- 20261217045718 companion_ball_collection_expansion
CREATE OR REPLACE FUNCTION elf_village_private.companion_checkout_price(p_item text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select case p_item when 'toy:tennis:fixed' then 3 when 'toy:football:fixed' then 5 when 'toy:candy:fixed' then 5 when 'toy:basketball:fixed' then 5 when 'toy:pudding:fixed' then 8 when 'toy:gold:fixed' then 10 when 'toy:championship:fixed' then 15 when 'toy:snow:fixed' then 2 when 'toy:beach:fixed' then 4 when 'toy:golf:fixed' then 4 when 'toy:eight:fixed' then 5 when 'toy:rainbow:fixed' then 5 when 'toy:watermelon:fixed' then 5 when 'toy:ladybird:fixed' then 5 when 'toy:ginger:fixed' then 6 when 'toy:flake:fixed' then 6 when 'toy:bauble:fixed' then 7 when 'toy:present:fixed' then 7 when 'toy:disco:fixed' then 8 when 'toy:earth:fixed' then 8 when 'toy:moon:fixed' then 8 when 'toy:crystal:fixed' then 10 when 'toy:galaxy:fixed' then 12 else (select v.cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('neck:hollyTag',7),('neck:pawTag',6),('neck:candyTag',6),('neck:giftTag',7),('neck:treeTag',7),('neck:bellDuo',8),('neck:crystalTag',8),('neck:gemTag',8),('neck:cookieTag',7),('neck:ribbonTag',8),('neck:flowerTag',7),('neck:crownTag',8),('neck:compassTag',8),('neck:knitScarf',9),('neck:tartanBandana',9),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost)
 where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2)
 and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3))
 and p_item<>'neck:plain:red') end
$function$;

-- 20261217103852 shared_companion_coats_v1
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
 select case p_item when 'toy:tennis:fixed' then 3 when 'toy:football:fixed' then 5 when 'toy:candy:fixed' then 5 when 'toy:basketball:fixed' then 5 when 'toy:pudding:fixed' then 8 when 'toy:gold:fixed' then 10 when 'toy:championship:fixed' then 15 when 'toy:snow:fixed' then 2 when 'toy:beach:fixed' then 4 when 'toy:golf:fixed' then 4 when 'toy:eight:fixed' then 5 when 'toy:rainbow:fixed' then 5 when 'toy:watermelon:fixed' then 5 when 'toy:ladybird:fixed' then 5 when 'toy:ginger:fixed' then 6 when 'toy:flake:fixed' then 6 when 'toy:bauble:fixed' then 7 when 'toy:present:fixed' then 7 when 'toy:disco:fixed' then 8 when 'toy:earth:fixed' then 8 when 'toy:moon:fixed' then 8 when 'toy:crystal:fixed' then 10 when 'toy:galaxy:fixed' then 12 else (select v.cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('neck:hollyTag',7),('neck:pawTag',6),('neck:candyTag',6),('neck:giftTag',7),('neck:treeTag',7),('neck:bellDuo',8),('neck:crystalTag',8),('neck:gemTag',8),('neck:cookieTag',7),('neck:ribbonTag',8),('neck:flowerTag',7),('neck:crownTag',8),('neck:compassTag',8),('neck:knitScarf',9),('neck:tartanBandana',9),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12),('bodywear:C01',10),('bodywear:C02',10),('bodywear:C03',10),('bodywear:C04',10),('bodywear:C05',10),('bodywear:C06',10),('bodywear:C07',10),('bodywear:C08',10),('bodywear:C09',10),('bodywear:C10',10),('bodywear:C11',12),('bodywear:C12',12),('bodywear:C13',12),('bodywear:C14',12),('bodywear:C15',12),('bodywear:C16',12),('bodywear:C17',12),('bodywear:C18',12),('bodywear:C19',12),('bodywear:C20',12)) v(item,cost)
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
  cost:=20;
 elsif p_kind='rehome' then
  perform elf_village_private.refill_adoptions();
  select * into own from elf_village_private.companions where player_id=a for update;
  if not found or own.resident_id::text is distinct from p_item then raise exception 'Companion has changed';end if;
  update elf_village_private.adoption_residents set appearance=own.appearance||'{"neck":"none","dress":"none","eyewear":"none","bodywear":"none","ballSkin":"classic"}'::jsonb,arrived_at=now() where id=own.resident_id;
  delete from elf_village_private.companions where player_id=a and resident_id=own.resident_id;
  return elf_village_private.store_state(a);
 elsif p_kind='buy' then
  select v.cost into cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('neck:hollyTag',7),('neck:pawTag',6),('neck:candyTag',6),('neck:giftTag',7),('neck:treeTag',7),('neck:bellDuo',8),('neck:crystalTag',8),('neck:gemTag',8),('neck:cookieTag',7),('neck:ribbonTag',8),('neck:flowerTag',7),('neck:crownTag',8),('neck:compassTag',8),('neck:knitScarf',9),('neck:tartanBandana',9),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost) where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2) and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3));
  if cost is null and p_item like 'bodywear:C%' then cost:=elf_village_private.companion_checkout_price(p_item);end if;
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

-- 20261217111631 workshop_shop_prices_dec17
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


DO $$ BEGIN IF EXISTS(SELECT 1 FROM delta_before b JOIN (SELECT 'public.profiles' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM public.profiles t
UNION ALL
SELECT 'elf_admin_private.snowball_wallets' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.snowball_wallets t
UNION ALL
SELECT 'elf_village_private.player_gifts' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.player_gifts t
UNION ALL
SELECT 'elf_village_private.shop_inventory' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.shop_inventory t
UNION ALL
SELECT 'elf_village_private.companions' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.companions t
UNION ALL
SELECT 'public.race_attempts' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM public.race_attempts t
UNION ALL
SELECT 'public.events' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM public.events t
UNION ALL
SELECT 'public.elf_family_members' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM public.elf_family_members t
UNION ALL
SELECT 'public.elf_family_devices' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM public.elf_family_devices t
UNION ALL
SELECT 'public.elf_family_pins' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM public.elf_family_pins t
UNION ALL
SELECT 'public.elf_family_play_sessions' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM public.elf_family_play_sessions t
UNION ALL
SELECT 'elf_admin_private.winter_credits' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.winter_credits t
UNION ALL
SELECT 'elf_admin_private.winter_earned' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.winter_earned t
UNION ALL
SELECT 'elf_admin_private.winter_shots' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.winter_shots t
UNION ALL
SELECT 'elf_admin_private.winter_visits' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.winter_visits t
UNION ALL
SELECT 'elf_admin_private.winter_outfits' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.winter_outfits t
UNION ALL
SELECT 'elf_admin_private.winter_collection_reveals' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.winter_collection_reveals t
UNION ALL
SELECT 'elf_admin_private.winter_practices' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.winter_practices t
UNION ALL
SELECT 'elf_admin_private.practice_plays' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.practice_plays t
UNION ALL
SELECT 'elf_village_private.wardrobe' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.wardrobe t
UNION ALL
SELECT 'elf_village_private.cottages' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.cottages t
UNION ALL
SELECT 'elf_village_private.shop_receipts' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.shop_receipts t
UNION ALL
SELECT 'elf_village_private.award_activity' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.award_activity t
UNION ALL
SELECT 'elf_village_private.award_editor_sessions' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.award_editor_sessions t
UNION ALL
SELECT 'elf_village_private.starter_decoration_grants' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_village_private.starter_decoration_grants t
UNION ALL
SELECT 'auth.users' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM auth.users t
UNION ALL
SELECT 'elf_admin_private.humbug_reports' AS name, md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS fingerprint FROM elf_admin_private.humbug_reports t) a USING(name) WHERE a.fingerprint IS DISTINCT FROM b.fingerprint) THEN RAISE EXCEPTION 'December 17 delta changed protected records'; END IF; RAISE NOTICE 'PASS: six December 17 migrations and 27 protected fingerprints'; END $$;

-- Verify current delta pricing, ownership enforcement and persistence using only synthetic fixtures.
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
SELECT set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000002","session_id":"00000000-0000-4000-8000-000000000010","role":"authenticated"}',true);
INSERT INTO elf_admin_private.snowball_wallets(player_id,balance) VALUES ('00000000-0000-4000-8000-000000000002',1000) ON CONFLICT(player_id) DO UPDATE SET balance=1000;
-- Align synthetic fixture with the hourly adoption rotation before inserting the known resident.
SELECT elf_village_private.refill_adoptions();
INSERT INTO elf_village_private.adoption_residents(id,species,appearance) VALUES ('00000000-0000-4000-8000-000000000098','husky','{"name":"Fixture Pup"}');
SET LOCAL ROLE authenticated;
DO $delta_test$
DECLARE denied boolean:=false;
BEGIN
 PERFORM public.elf_village_purchase('adopt','00000000-0000-4000-8000-000000000098');
 BEGIN PERFORM public.elf_village_save_look('husky','{"name":"Fixture Pup","ballSkin":"galaxy"}'); EXCEPTION WHEN raise_exception THEN IF SQLERRM='Toy not owned' THEN denied:=true; ELSE RAISE; END IF; END;
 IF NOT denied THEN RAISE EXCEPTION 'Unowned toy accepted'; END IF;
 PERFORM public.elf_village_purchase('buy','toy:galaxy:fixed');
 PERFORM public.elf_village_purchase('buy','toy:galaxy:fixed');
 PERFORM public.elf_village_purchase('buy','bodywear:C11:fixed');
 PERFORM public.elf_village_save_look('husky','{"name":"Fixture Pup","ballSkin":"galaxy","bodywear":"C11"}');
END $delta_test$;
RESET ROLE;
DO $delta_verify$
BEGIN
 IF (SELECT balance FROM elf_admin_private.snowball_wallets WHERE player_id='00000000-0000-4000-8000-000000000002') IS DISTINCT FROM 942 THEN RAISE EXCEPTION 'Delta adoption/toy/coat price or replay mismatch'; END IF;
 IF NOT EXISTS(SELECT 1 FROM elf_village_private.companions WHERE player_id='00000000-0000-4000-8000-000000000002' AND appearance->>'ballSkin'='galaxy' AND appearance->>'bodywear'='C11') THEN RAISE EXCEPTION 'Delta appearance persistence failed'; END IF;
 IF elf_village_private.gift_owned_available('00000000-0000-4000-8000-000000000002','toy:galaxy:fixed') IS DISTINCT FROM 0 THEN RAISE EXCEPTION 'Equipped toy can be gifted'; END IF;
 RAISE NOTICE 'PASS: December 17 authenticated adoption pricing, toy ownership/replay, coat and equipped gift safety';
END $delta_verify$;

-- Thank-you cards: unopened gifts cannot be thanked; collected gifts can be thanked once.
UPDATE elf_village_private.player_gifts SET item='toy:galaxy:fixed',contents='{"toy:galaxy:fixed":1}',opened_at=NULL WHERE id='00000000-0000-4000-8000-000000000013';
SET LOCAL ROLE authenticated;
DO $thanks$
DECLARE g uuid:='00000000-0000-4000-8000-000000000013'; denied boolean:=false; d jsonb; replay jsonb;
BEGIN
 BEGIN PERFORM public.elf_village_thanks_send(g); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Unopened gift thank accepted'; END IF;
END $thanks$;
RESET ROLE;
UPDATE elf_village_private.player_gifts SET opened_at=now() WHERE id='00000000-0000-4000-8000-000000000013';
SET LOCAL ROLE authenticated;
DO $thanks$
DECLARE g uuid:='00000000-0000-4000-8000-000000000013'; denied boolean:=false; d jsonb; replay jsonb;
BEGIN
 d:=public.elf_village_thanks_list();
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(d->'eligible') e WHERE e->>'id'=g::text AND e->>'sent'='false' AND e->>'usage_zone'='pet') THEN RAISE EXCEPTION 'Eligible equipped gift missing'; END IF;
 d:=public.elf_village_thanks_send(g);
 replay:=public.elf_village_thanks_send(g);
 IF d IS DISTINCT FROM replay OR d->>'usage_zone' IS DISTINCT FROM 'pet' OR d->>'companion_name' IS DISTINCT FROM 'Fixture Pup' THEN RAISE EXCEPTION 'Thank card usage or replay mismatch'; END IF;
 BEGIN PERFORM public.elf_village_thanks_read(g); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Recipient could mark sender card read'; END IF;
 IF public.elf_village_thanks_announce(ARRAY[g]) IS DISTINCT FROM 0 THEN RAISE EXCEPTION 'Recipient could announce sender card'; END IF;
END $thanks$;
RESET ROLE;
DO $$ BEGIN
 IF (SELECT count(*) FROM elf_village_private.gift_thanks WHERE gift_id='00000000-0000-4000-8000-000000000013' AND read_at IS NULL AND announced_at IS NULL)<>1 THEN RAISE EXCEPTION 'Card replay or privacy failure'; END IF;
 RAISE NOTICE 'PASS: authenticated thank-you eligibility, usage, replay and sender-only acknowledgement';
END $$;
-- Verify the actual sender can receive, announce and read the card exactly once.
INSERT INTO auth.sessions(id,user_id) VALUES ('00000000-0000-4000-8000-000000000096','00000000-0000-4000-8000-000000000001');
-- Switching competitor on the same synthetic family device replaces its active play session.
DELETE FROM public.elf_family_play_sessions WHERE device_hash=repeat('b',64) AND player_id='00000000-0000-4000-8000-000000000002';
INSERT INTO public.elf_family_play_sessions(session_id,player_id,device_hash) VALUES ('00000000-0000-4000-8000-000000000096','00000000-0000-4000-8000-000000000001',repeat('b',64));
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
SELECT set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000001","session_id":"00000000-0000-4000-8000-000000000096","role":"authenticated"}',true);
SET LOCAL ROLE authenticated;
DO $sender$
DECLARE g uuid:='00000000-0000-4000-8000-000000000013'; d jsonb;
BEGIN
 d:=public.elf_village_thanks_list();
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(d->'received') e WHERE e->>'id'=g::text AND e->>'read'='false' AND e->>'announced'='false' AND e->>'usage_zone'='pet') THEN RAISE EXCEPTION 'Sender card missing'; END IF;
 IF public.elf_village_thanks_announce(ARRAY[g]) IS DISTINCT FROM 1 OR public.elf_village_thanks_announce(ARRAY[g]) IS DISTINCT FROM 0 THEN RAISE EXCEPTION 'Sender announcement replay mismatch'; END IF;
 IF public.elf_village_thanks_read(g) IS DISTINCT FROM true THEN RAISE EXCEPTION 'Sender read failed'; END IF;
 d:=public.elf_village_thanks_list();
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(d->'received') e WHERE e->>'id'=g::text AND e->>'read'='true' AND e->>'announced'='true') THEN RAISE EXCEPTION 'Sender read not persisted'; END IF;
 RAISE NOTICE 'PASS: sender thank-you receipt, announcement deduplication and read';
END $sender$;
RESET ROLE;
-- Confirm the previous competitor's stale family session cannot read or send cards after switching.
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
SELECT set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000002","session_id":"00000000-0000-4000-8000-000000000010","role":"authenticated"}',true);
SET LOCAL ROLE authenticated;
DO $stale$
DECLARE denied boolean:=false;
BEGIN
 BEGIN PERFORM public.elf_village_thanks_list(); EXCEPTION WHEN raise_exception OR insufficient_privilege THEN IF SQLERRM LIKE '%PIN%' THEN denied:=true; ELSE RAISE; END IF; END;
 IF NOT denied THEN RAISE EXCEPTION 'Stale family session could read thank-you cards'; END IF;
 denied:=false;
 BEGIN PERFORM public.elf_village_thanks_send('00000000-0000-4000-8000-000000000013'); EXCEPTION WHEN raise_exception OR insufficient_privilege THEN IF SQLERRM LIKE '%PIN%' THEN denied:=true; ELSE RAISE; END IF; END;
 IF NOT denied THEN RAISE EXCEPTION 'Stale family session could send thank-you cards'; END IF;
 denied:=false;
 BEGIN PERFORM public.elf_village_thanks_read('00000000-0000-4000-8000-000000000013'); EXCEPTION WHEN raise_exception OR insufficient_privilege THEN IF SQLERRM LIKE '%PIN%' THEN denied:=true; ELSE RAISE; END IF; END;
 IF NOT denied THEN RAISE EXCEPTION 'Stale family session could mark cards read'; END IF;
 denied:=false;
 BEGIN PERFORM public.elf_village_thanks_announce(ARRAY['00000000-0000-4000-8000-000000000013'::uuid]); EXCEPTION WHEN raise_exception OR insufficient_privilege THEN IF SQLERRM LIKE '%PIN%' THEN denied:=true; ELSE RAISE; END IF; END;
 IF NOT denied THEN RAISE EXCEPTION 'Stale family session could announce cards'; END IF;
 RAISE NOTICE 'PASS: stale family session denied all four thank-you RPCs after competitor switch';
END $stale$;
RESET ROLE;
-- Ensure anonymous callers cannot invoke the new thank-you endpoints.
SET LOCAL ROLE anon;
DO $anonymous$
DECLARE denied boolean;
BEGIN
 denied:=false;
 BEGIN PERFORM public.elf_village_thanks_list(); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Anonymous thank-you list allowed'; END IF;
 denied:=false;
 BEGIN PERFORM public.elf_village_thanks_send('00000000-0000-4000-8000-000000000013'); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Anonymous thank-you send allowed'; END IF;
 denied:=false;
 BEGIN PERFORM public.elf_village_thanks_read('00000000-0000-4000-8000-000000000013'); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Anonymous thank-you read allowed'; END IF;
 denied:=false;
 BEGIN PERFORM public.elf_village_thanks_announce(ARRAY['00000000-0000-4000-8000-000000000013'::uuid]); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Anonymous thank-you announcement allowed'; END IF;
 RAISE NOTICE 'PASS: anonymous role denied all four thank-you RPCs';
END $anonymous$;
RESET ROLE;
-- Anonymous callers must also be denied the companion mutation endpoints.
SET LOCAL ROLE anon;
DO $anonymous_companion$
DECLARE denied boolean;
BEGIN
 denied:=false;
 BEGIN PERFORM public.elf_village_purchase('buy','toy:galaxy:fixed'); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Anonymous companion purchase allowed'; END IF;
 denied:=false;
 BEGIN PERFORM public.elf_village_save_look('husky','{"ballSkin":"galaxy"}'); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Anonymous companion appearance mutation allowed'; END IF;
 RAISE NOTICE 'PASS: anonymous companion purchase and appearance mutation denied';
END $anonymous_companion$;
RESET ROLE;
ROLLBACK;
