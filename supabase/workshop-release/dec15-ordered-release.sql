-- Elflympics December 15 release candidate: ordered, guarded migration.
-- DRAFT: do not execute against Live until explicitly approved and rehearsed on a Live-schema clone.
-- Contains schema/catalog definitions only, never Workshop competitor data.
-- To allow execution in an explicitly approved session: SET elflympics.release_approved = 'dec15';
-- For a rehearsal, use a clone and replace final COMMIT with ROLLBACK (or commit to that clone).
BEGIN ISOLATION LEVEL REPEATABLE READ;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';
DO $guard$
BEGIN
 IF current_setting('elflympics.release_approved', true) IS DISTINCT FROM 'dec15' THEN RAISE EXCEPTION 'Release approval missing'; END IF;
 IF NOT EXISTS(SELECT 1 FROM supabase_migrations.schema_migrations WHERE version='20261213183438' AND name='sorting_shift_dec13_grandfathered_retry') THEN RAISE EXCEPTION 'Not the expected Live baseline'; END IF;
 IF EXISTS(SELECT 1 FROM pg_namespace WHERE nspname='elf_village_private') OR to_regclass('elf_admin_private.humbug_reports') IS NOT NULL OR to_regclass('elf_admin_private.app_release_observations') IS NOT NULL THEN RAISE EXCEPTION 'Partial/already applied schema: investigate, never replay'; END IF;
END $guard$;
CREATE TEMP TABLE elf_release_before ON COMMIT DROP AS
select 'auth.users'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from auth.users t
union all
select 'public.profiles'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from public.profiles t
union all
select 'public.events'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from public.events t
union all
select 'public.race_attempts'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from public.race_attempts t
union all
select 'public.elf_family_members'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from public.elf_family_members t
union all
select 'public.elf_family_devices'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from public.elf_family_devices t
union all
select 'public.elf_family_pins'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from public.elf_family_pins t
union all
select 'elf_admin_private.snowball_wallets'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from elf_admin_private.snowball_wallets t
union all
select 'elf_admin_private.winter_credits'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from elf_admin_private.winter_credits t
union all
select 'elf_admin_private.winter_earned'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from elf_admin_private.winter_earned t
union all
select 'elf_admin_private.winter_shots'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from elf_admin_private.winter_shots t
union all
select 'elf_admin_private.winter_visits'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from elf_admin_private.winter_visits t
union all
select 'elf_admin_private.winter_outfits'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from elf_admin_private.winter_outfits t
union all
select 'elf_admin_private.winter_collection_reveals'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from elf_admin_private.winter_collection_reveals t;

-- Workshop 20261212181928 village_companion_store_v1
create schema if not exists elf_village_private;
revoke all on schema elf_village_private from public,anon,authenticated;
create table elf_village_private.companions(
 player_id uuid not null references public.profiles(id) on delete cascade,
 species text not null check(species in ('husky','deer','penguin','fox','polar','owl','hare')),
 appearance jsonb not null default '{}' check(jsonb_typeof(appearance)='object' and octet_length(appearance::text)<=4000),
 adopted_at timestamptz not null default now(),primary key(player_id,species)
);
create table elf_village_private.wardrobe(
 player_id uuid not null references public.profiles(id) on delete cascade,
 item text not null, purchased_at timestamptz not null default now(),primary key(player_id,item)
);
create table elf_village_private.cottages(
 player_id uuid primary key references public.profiles(id) on delete cascade,
 design jsonb not null default '{}' check(jsonb_typeof(design)='object' and octet_length(design::text)<=2000),
 updated_at timestamptz not null default now()
);
alter table elf_village_private.companions enable row level security;
alter table elf_village_private.wardrobe enable row level security;
alter table elf_village_private.cottages enable row level security;
revoke all on all tables in schema elf_village_private from public,anon,authenticated;
create function elf_village_private.store_state(a uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'adopted',coalesce((select jsonb_agg(species order by adopted_at) from elf_village_private.companions where player_id=a),'[]'::jsonb),'owned',coalesce((select jsonb_agg(item order by item) from elf_village_private.wardrobe where player_id=a),'[]'::jsonb),'looks',coalesce((select jsonb_object_agg(species,appearance) from elf_village_private.companions where player_id=a),'{}'::jsonb));
$$;
create function public.elf_village_store() returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();begin return elf_village_private.store_state(a);end $$;
create function public.elf_village_purchase(p_kind text,p_item text) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor(); cost integer; b integer;begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if p_kind='adopt' then
  if p_item not in ('husky','deer','penguin','fox','polar','owl','hare') or p_item is null then raise exception 'Unknown companion';end if;
  if exists(select 1 from elf_village_private.companions where player_id=a and species=p_item) then return elf_village_private.store_state(a);end if;cost:=20;
 elsif p_kind='buy' then
  select v.cost into cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost) where v.item=p_item;
  if cost is null then raise exception 'Unknown accessory';end if;
  if exists(select 1 from elf_village_private.wardrobe where player_id=a and item=p_item) then return elf_village_private.store_state(a);end if;
 else raise exception 'Unknown purchase';end if;
 update elf_admin_private.snowball_wallets set balance=balance-cost,updated_at=now() where player_id=a and balance>=cost returning balance into b;
 if not found then raise exception 'Not enough snowballs';end if;
 if p_kind='adopt' then insert into elf_village_private.companions(player_id,species) values(a,p_item);else insert into elf_village_private.wardrobe(player_id,item) values(a,p_item);end if;
 return elf_village_private.store_state(a);
end $$;
create function public.elf_village_save_look(p_species text,p_appearance jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;begin
 if p_appearance is null or jsonb_typeof(p_appearance)<>'object' or octet_length(p_appearance::text)>4000 then raise exception 'Invalid companion appearance';end if;
 if not exists(select 1 from elf_village_private.companions where player_id=a and species=p_species) then raise exception 'Companion not adopted';end if;
 for k,v in select key,value from jsonb_each_text(p_appearance) loop
  if k not in ('name','size','manual','eyeMode','eyeL','eyeR','lashes','ears','eyewear','glassesColor','coat','texture','neck','collar','dress','dressColor','bodywear','bodyColor') or char_length(coalesce(v,''))>80 then raise exception 'Invalid companion setting';end if;
  if k in ('neck','dress','eyewear','bodywear') and coalesce(v,'none')<>'none' and not exists(select 1 from elf_village_private.wardrobe where player_id=a and item=k||':'||v) then raise exception 'Accessory not owned';end if;
 end loop;
 update elf_village_private.companions set appearance=p_appearance where player_id=a and species=p_species;
 return elf_village_private.store_state(a);
end $$;
create function public.elf_village_directory() returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();begin
 return jsonb_build_object('owner',a,'store',elf_village_private.store_state(a),'players',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'avatar',p.avatar_config,'cottage',coalesce(c.design,'{}'::jsonb)) order by p.display_name) from public.profiles p left join elf_village_private.cottages c on c.player_id=p.id where elf_admin_private.moderation_state(p.id)->>'status'='active'),'[]'::jsonb));
end $$;
create function public.elf_village_save_cottage(p_design jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;begin
 if p_design is null or jsonb_typeof(p_design)<>'object' or octet_length(p_design::text)>2000 then raise exception 'Invalid cottage';end if;
 for k,v in select key,value from jsonb_each_text(p_design) loop
  if not ((k='roof' and v in ('0','1','2','3')) or (k='wall' and v in ('0','1','2','3','4')) or (k='door' and v in ('0','1','2')) or (k='wallStyle' and v in ('plain','panels','brick','stone','logs','planks','shingles'))) then raise exception 'Invalid cottage setting';end if;
 end loop;
 insert into elf_village_private.cottages(player_id,design) values(a,p_design) on conflict(player_id) do update set design=excluded.design,updated_at=now();
 return p_design;
end $$;
revoke all on function elf_village_private.store_state(uuid) from public,anon,authenticated;
revoke all on function public.elf_village_store(),public.elf_village_purchase(text,text),public.elf_village_save_look(text,jsonb),public.elf_village_directory(),public.elf_village_save_cottage(jsonb) from public,anon,authenticated;
grant execute on function public.elf_village_store(),public.elf_village_purchase(text,text),public.elf_village_save_look(text,jsonb),public.elf_village_directory(),public.elf_village_save_cottage(jsonb) to authenticated;

-- Workshop 20261212182156 village_cottage_vertical_panels
CREATE OR REPLACE FUNCTION public.elf_village_save_cottage(p_design jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;begin
 if p_design is null or jsonb_typeof(p_design)<>'object' or octet_length(p_design::text)>2000 then raise exception 'Invalid cottage';end if;
 for k,v in select key,value from jsonb_each_text(p_design) loop
  if not ((k='roof' and v in ('0','1','2','3')) or (k='wall' and v in ('0','1','2','3','4')) or (k='door' and v in ('0','1','2')) or (k='wallStyle' and v in ('plain','panels','vertical','brick','stone','logs','planks','shingles'))) then raise exception 'Invalid cottage setting';end if;
 end loop;
 insert into elf_village_private.cottages(player_id,design) values(a,p_design) on conflict(player_id) do update set design=excluded.design,updated_at=now();
 return p_design;
end $function$;

-- Workshop 20261212200859 village_individual_adoptions
create table elf_village_private.adoption_residents (
 id uuid primary key default gen_random_uuid(),
 species text not null check(species in ('husky','deer','penguin','fox','polar','owl','hare')),
 appearance jsonb not null check(jsonb_typeof(appearance)='object'),
 arrived_at timestamptz not null default now()
);
alter table elf_village_private.adoption_residents enable row level security;
revoke all on elf_village_private.adoption_residents from public,anon,authenticated;
create table elf_village_private.adoption_calendar (singleton boolean primary key default true check(singleton), refreshed_on date not null);
alter table elf_village_private.adoption_calendar enable row level security;
revoke all on elf_village_private.adoption_calendar from public,anon,authenticated;
alter table elf_village_private.companions add column resident_id uuid references elf_village_private.adoption_residents(id);
create unique index elf_one_companion_per_player on elf_village_private.companions(player_id);
create unique index elf_one_home_per_resident on elf_village_private.companions(resident_id);
create function elf_village_private.refill_adoptions() returns void language plpgsql security invoker set search_path='' as $$
declare today date:=(now() at time zone 'Europe/London')::date; n int; i int; s text; c text[]; e text[]:=array['natural','blue','brown','green','amber','grey','violet']; sizes text[]:=array['mini','small','regular','large','giant']; textures text[]; eye text; eye2 text; nm text; names text[]:=array['Flurry','Mistletoe','Pippin','Biscuit','Snowdrop','Juniper','Frost','Cocoa','Sprout','Twinkle','Pebble','Holly','Waffle','Noodle','Mochi','Cloud','Pudding','Crumpet','Pepper','Marshmallow']; species_list text[]:=array['husky','deer','penguin','fox','polar','owl','hare'];
begin
 perform pg_advisory_xact_lock(715,1);
 if exists(select 1 from elf_village_private.adoption_calendar where singleton and refreshed_on>=today) then return;end if;
 select greatest(0,7-count(*))::int into n from elf_village_private.adoption_residents r where not exists(select 1 from elf_village_private.companions o where o.resident_id=r.id);
 for i in 1..n loop
  s:=case when not exists(select 1 from elf_village_private.adoption_calendar) then species_list[i] else species_list[1+floor(random()*7)::int] end;
  c:=case s when 'husky' then array['snow','ginger','charcoal','cream'] when 'deer' then array['chestnut','golden','snow','dark'] when 'penguin' then array['midnight','slate','cocoa','iceblue'] when 'fox' then array['silver','ginger','charcoal','cream'] when 'polar' then array['snow','cream','silver','cocoa'] when 'owl' then array['snow','silver','tawny','dusky'] else array['silver','cream','brown','charcoal'] end;
  textures:=case when s in ('owl','penguin') then array['natural','neat','fluffy'] else array['natural','neat','fluffy','shaggy'] end;
  eye:=e[1+floor(random()*7)::int];eye2:=case when random()<.18 then e[1+floor(random()*7)::int] else eye end;
  nm:=names[1+floor(random()*array_length(names,1))::int];
  insert into elf_village_private.adoption_residents(species,appearance) values(s,jsonb_build_object('name',nm,'size',sizes[1+floor(random()*5)::int],'coat',c[1+floor(random()*4)::int],'texture',textures[1+floor(random()*array_length(textures,1))::int],'eyeMode',case when eye=eye2 then 'both' else 'individual' end,'eyeL',eye,'eyeR',eye2,'lashes',case when random()<.35 then 'on' else 'off' end,'ears',(array['small','regular','large'])[1+floor(random()*3)::int],'neck','none','dress','none','eyewear','none','bodywear','none'));
 end loop;
 insert into elf_village_private.adoption_calendar(singleton,refreshed_on) values(true,today) on conflict(singleton) do update set refreshed_on=excluded.refreshed_on;
end $$;
revoke all on function elf_village_private.refill_adoptions() from public,anon,authenticated;
select elf_village_private.refill_adoptions();
create or replace function elf_village_private.store_state(a uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'adopted',coalesce((select jsonb_agg(species order by adopted_at) from elf_village_private.companions where player_id=a),'[]'::jsonb),'owned',coalesce((select jsonb_agg(item order by item) from elf_village_private.wardrobe where player_id=a),'[]'::jsonb),'looks',coalesce((select jsonb_object_agg(species,appearance) from elf_village_private.companions where player_id=a),'{}'::jsonb),'residents',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'species',r.species,'appearance',r.appearance,'price',20) order by r.arrived_at,r.id) from elf_village_private.adoption_residents r where not exists(select 1 from elf_village_private.companions o where o.resident_id=r.id)),'[]'::jsonb),'companionId',(select resident_id from elf_village_private.companions where player_id=a));
$$;
revoke all on function elf_village_private.store_state(uuid) from public,anon,authenticated;
create or replace function public.elf_village_store() returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();begin perform elf_village_private.refill_adoptions();return elf_village_private.store_state(a);end $$;
create or replace function public.elf_village_purchase(p_kind text,p_item text) returns jsonb language plpgsql security definer set search_path='' as $$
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
  select v.cost into cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost) where v.item=p_item;
  if cost is null then raise exception 'Unknown accessory';end if;
  if exists(select 1 from elf_village_private.wardrobe where player_id=a and item=p_item) then return elf_village_private.store_state(a);end if;
 else raise exception 'Unknown purchase';end if;
 update elf_admin_private.snowball_wallets set balance=balance-cost,updated_at=now() where player_id=a and balance>=cost returning balance into b;
 if not found then raise exception 'Not enough snowballs';end if;
 if p_kind='adopt' then insert into elf_village_private.companions(player_id,species,appearance,resident_id) values(a,r.species,r.appearance,r.id);else insert into elf_village_private.wardrobe(player_id,item) values(a,p_item);end if;
 return elf_village_private.store_state(a);
end $$;
revoke execute on function public.elf_village_purchase(text,text), public.elf_village_store() from public,anon;
grant execute on function public.elf_village_purchase(text,text),public.elf_village_store() to authenticated;

-- Workshop 20261212202520 village_shop_inventory_and_decorations
create table elf_village_private.shop_catalog(item text primary key, price integer not null check(price>0), category text not null check(category in ('tree','house','clothes','lights')), reusable boolean not null default false);
insert into elf_village_private.shop_catalog(item,price,category,reusable) values
('tree:red',3,'tree',false),('tree:gold',3,'tree',false),('tree:blue',3,'tree',false),('tree:pink',3,'tree',false),
('tree:treeWarm',8,'tree',false),('tree:treeMulti',8,'tree',false),('tree:tinselGold',8,'tree',false),('tree:tinselSilver',8,'tree',false),('tree:tinselRed',8,'tree',false),('tree:tinselGreen',8,'tree',false),('tree:star',10,'tree',false),('tree:bow',10,'tree',false),
('houseStrings',6,'lights',false),
('house:wreath:classic',10,'house',true),('house:wreath:gold',10,'house',true),('house:wreath:frost',10,'house',true),
('house:boxes:red',10,'house',true),('house:boxes:white',10,'house',true),('house:boxes:evergreen',10,'house',true),
('house:mat:classic',10,'house',true),('house:mat:red',10,'house',true),('house:mat:snow',10,'house',true),
('house:stickers:flakes',10,'house',true),('house:stickers:stars',10,'house',true),('house:stickers:frost',10,'house',true),
('clothing:hat:3',12,'clothes',true),('clothing:hat:5',15,'clothes',true),('clothing:hat:6',15,'clothes',true),('clothing:outfit:2',15,'clothes',true),('clothing:outfit:5',18,'clothes',true),('clothing:outfit:11',18,'clothes',true),('clothing:boots:1',12,'clothes',true),('clothing:boots:4',18,'clothes',true);
create table elf_village_private.shop_inventory(player_id uuid not null references public.profiles(id) on delete cascade,item text not null references elf_village_private.shop_catalog(item),quantity integer not null check(quantity between 1 and 500),primary key(player_id,item));
create table elf_village_private.shop_receipts(player_id uuid not null references public.profiles(id) on delete cascade,request_id uuid not null,item text not null,primary key(player_id,request_id));
alter table elf_village_private.shop_catalog enable row level security;
alter table elf_village_private.shop_inventory enable row level security;
alter table elf_village_private.shop_receipts enable row level security;
revoke all on elf_village_private.shop_catalog,elf_village_private.shop_inventory,elf_village_private.shop_receipts from public,anon,authenticated;
create function elf_village_private.shop_state(a uuid) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'inventory',coalesce((select jsonb_object_agg(item,quantity) from elf_village_private.shop_inventory where player_id=a),'{}'::jsonb),'avatar',(select avatar_config from public.profiles where id=a));
$$;
revoke all on function elf_village_private.shop_state(uuid) from public,anon,authenticated;
create function public.elf_village_shop() returns jsonb language sql security definer set search_path='' as $$select elf_village_private.shop_state(elf_admin_private.winter_actor());$$;
create function public.elf_village_shop_buy(p_item text,p_request uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor(); s elf_village_private.shop_catalog%rowtype; b integer;begin
 if p_request is null then raise exception 'Missing purchase reference';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if exists(select 1 from elf_village_private.shop_receipts where player_id=a and request_id=p_request) then return elf_village_private.shop_state(a);end if;
 select * into s from elf_village_private.shop_catalog where item=p_item;
 if not found then raise exception 'Unknown shop item';end if;
 if s.reusable and exists(select 1 from elf_village_private.shop_inventory where player_id=a and item=p_item) then return elf_village_private.shop_state(a);end if;
 update elf_admin_private.snowball_wallets set balance=balance-s.price,updated_at=now() where player_id=a and balance>=s.price returning balance into b;
 if not found then raise exception 'Not enough snowballs';end if;
 insert into elf_village_private.shop_inventory(player_id,item,quantity) values(a,p_item,1) on conflict(player_id,item) do update set quantity=elf_village_private.shop_inventory.quantity+1;
 insert into elf_village_private.shop_receipts values(a,p_request,p_item);
 return elf_village_private.shop_state(a);
end $$;
create function public.elf_village_shop_equip(p_item text) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();field text;val int;begin
 if not exists(select 1 from elf_village_private.shop_inventory i join elf_village_private.shop_catalog s using(item) where i.player_id=a and i.item=p_item and s.category='clothes') then raise exception 'Item not owned';end if;
 field:=split_part(p_item,':',2);val:=split_part(p_item,':',3)::int;
 update public.profiles set avatar_config=coalesce(avatar_config,'{}'::jsonb)||jsonb_build_object(field,val,'fullOutfit',0) where id=a;
 return elf_village_private.shop_state(a);
end $$;
create or replace function public.elf_village_save_cottage(p_design jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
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
 if (select count(*) from jsonb_array_elements(p_design->'decorations') d where d->>'key' in ('star','bow'))>1 then raise exception 'Only one tree topper';end if;
 for d in select value from jsonb_array_elements(p_design->'decorations') loop
 if d->>'key' in ('treeWarm','treeMulti','tinselGold','tinselSilver','tinselRed','tinselGreen') then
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
end $$;
revoke execute on function public.elf_village_shop(),public.elf_village_shop_buy(text,uuid),public.elf_village_shop_equip(text),public.elf_village_save_cottage(jsonb) from public,anon;
grant execute on function public.elf_village_shop(),public.elf_village_shop_buy(text,uuid),public.elf_village_shop_equip(text),public.elf_village_save_cottage(jsonb) to authenticated;

-- Workshop 20261212203025 village_cottage_validation_alias_fix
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
 if (select count(*) from jsonb_array_elements(p_design->'decorations') as elem(value) where elem.value->>'key' in ('star','bow'))>1 then raise exception 'Only one tree topper';end if;
 for d in select value from jsonb_array_elements(p_design->'decorations') loop
 if d->>'key' in ('treeWarm','treeMulti','tinselGold','tinselSilver','tinselRed','tinselGreen') then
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
end $function$;

-- Workshop 20261212204356 village_atomic_basket_checkout
create or replace function public.elf_village_checkout(p_items jsonb,p_request uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor(); r record; total integer:=0; balance_after integer; existing integer; qty integer; begin
 if p_request is null or jsonb_typeof(p_items) is distinct from 'object' or p_items='{}'::jsonb or octet_length(p_items::text)>6000 then raise exception 'Invalid basket';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if exists(select 1 from elf_village_private.shop_receipts where player_id=a and request_id=p_request) then return elf_village_private.shop_state(a);end if;
 for r in select j.key,j.value,c.price,c.reusable from jsonb_each(p_items) j left join elf_village_private.shop_catalog c on c.item=j.key loop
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
end $$;
revoke execute on function public.elf_village_checkout(jsonb,uuid) from public,anon;
grant execute on function public.elf_village_checkout(jsonb,uuid) to authenticated;
-- A hat or boots must not change an existing full outfit.
create or replace function public.elf_village_shop_equip(p_item text) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();field text;val int;begin
 if not exists(select 1 from elf_village_private.shop_inventory i join elf_village_private.shop_catalog s using(item) where i.player_id=a and i.item=p_item and s.category='clothes') then raise exception 'Item not owned';end if;
 field:=split_part(p_item,':',2);val:=split_part(p_item,':',3)::int;
 update public.profiles set avatar_config=coalesce(avatar_config,'{}'::jsonb)||jsonb_build_object(field,val)||case when field='outfit' then '{"fullOutfit":0}'::jsonb else '{}'::jsonb end where id=a;
 return elf_village_private.shop_state(a);
end $$;

-- Workshop 20261212205524 adoption_distinct_resident_names
CREATE OR REPLACE FUNCTION elf_village_private.refill_adoptions()
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare today date:=(now() at time zone 'Europe/London')::date; n int; i int; s text; c text[]; e text[]:=array['natural','blue','brown','green','amber','grey','violet']; sizes text[]:=array['mini','small','regular','large','giant']; textures text[]; eye text; eye2 text; nm text; names text[]:=array['Flurry','Mistletoe','Pippin','Biscuit','Snowdrop','Juniper','Frost','Cocoa','Sprout','Twinkle','Pebble','Holly','Waffle','Noodle','Mochi','Cloud','Pudding','Crumpet','Pepper','Marshmallow']; species_list text[]:=array['husky','deer','penguin','fox','polar','owl','hare'];
begin
 perform pg_advisory_xact_lock(715,1);
 if exists(select 1 from elf_village_private.adoption_calendar where singleton and refreshed_on>=today) then return;end if;
 select greatest(0,7-count(*))::int into n from elf_village_private.adoption_residents r where not exists(select 1 from elf_village_private.companions o where o.resident_id=r.id);
 for i in 1..n loop
  s:=case when not exists(select 1 from elf_village_private.adoption_calendar) then species_list[i] else species_list[1+floor(random()*7)::int] end;
  c:=case s when 'husky' then array['snow','ginger','charcoal','cream'] when 'deer' then array['chestnut','golden','snow','dark'] when 'penguin' then array['midnight','slate','cocoa','iceblue'] when 'fox' then array['silver','ginger','charcoal','cream'] when 'polar' then array['snow','cream','silver','cocoa'] when 'owl' then array['snow','silver','tawny','dusky'] else array['silver','cream','brown','charcoal'] end;
  textures:=case when s in ('owl','penguin') then array['natural','neat','fluffy'] else array['natural','neat','fluffy','shaggy'] end;
  eye:=e[1+floor(random()*7)::int];eye2:=case when random()<.18 then e[1+floor(random()*7)::int] else eye end;
  select candidate into nm from unnest(names || array['Bramble','Tinsel','Cinnamon','Maple','Puddle','Pickle','Toffee','Poppy','Fig','Pip','Clover','Robin','Chester','Nutmeg','Fable','Buttons','Smudge','Bumble','Truffle','Bean','Finch','Crispin','Patches','Puffin','Teddy','Skye','Bubbles','Hazel','Doodle','Muffin','Socks','Aspen','Whisper','Fern','Pancake','Dumpling','Oreo','Rolo','Fudge','Taffy','Nugget','Pesto','Porridge','Treacle','Pecan','Caramel','Tundra','Glacier','Sable','Puck','Nimbus','Solstice','Hush','Comet','Wren','Flicker','Ivy','Sorrel','Acorn','Birch']) candidate where not exists(select 1 from elf_village_private.adoption_residents r where lower(r.appearance->>'name')=lower(candidate)) order by random() limit 1;
  if nm is null then loop nm:='Flurry-'||substr(replace(gen_random_uuid()::text,'-',''),1,6); exit when not exists(select 1 from elf_village_private.adoption_residents r where lower(r.appearance->>'name')=lower(nm)); end loop; end if;
  insert into elf_village_private.adoption_residents(species,appearance) values(s,jsonb_build_object('name',nm,'size',sizes[1+floor(random()*5)::int],'coat',c[1+floor(random()*4)::int],'texture',textures[1+floor(random()*array_length(textures,1))::int],'eyeMode',case when eye=eye2 then 'both' else 'individual' end,'eyeL',eye,'eyeR',eye2,'lashes',case when random()<.35 then 'on' else 'off' end,'ears',(array['small','regular','large'])[1+floor(random()*3)::int],'neck','none','dress','none','eyewear','none','bodywear','none'));
 end loop;
 insert into elf_village_private.adoption_calendar(singleton,refreshed_on) values(true,today) on conflict(singleton) do update set refreshed_on=excluded.refreshed_on;
end $function$
;
do $$ declare r record; nm text; begin perform pg_advisory_xact_lock(715,1); for r in select id from (select a.id,row_number() over(partition by lower(a.appearance->>'name') order by exists(select 1 from elf_village_private.companions c where c.resident_id=a.id) desc,a.arrived_at,a.id) rn from elf_village_private.adoption_residents a) ranked where rn>1 and not exists(select 1 from elf_village_private.companions c where c.resident_id=ranked.id) loop select candidate into nm from unnest(array['Bramble','Tinsel','Cinnamon','Maple','Puddle','Pickle','Toffee','Poppy','Fig','Pip','Clover','Robin','Chester','Nutmeg','Fable','Buttons','Smudge','Bumble','Truffle','Bean','Finch','Crispin','Patches','Puffin','Teddy','Skye','Bubbles','Hazel','Doodle','Muffin','Socks','Aspen','Whisper','Fern','Pancake','Dumpling','Oreo','Rolo','Fudge','Taffy']) candidate where not exists(select 1 from elf_village_private.adoption_residents a where lower(a.appearance->>'name')=lower(candidate)) order by random() limit 1; if nm is null then nm:='Flurry-'||substr(replace(gen_random_uuid()::text,'-',''),1,6);end if;update elf_village_private.adoption_residents set appearance=jsonb_set(appearance,'{name}',to_jsonb(nm)) where id=r.id;end loop;end $$;

-- Workshop 20261212213300 align_cottage_design_limit_with_validated_save
alter table elf_village_private.cottages drop constraint cottages_design_check, add constraint cottages_design_check check (jsonb_typeof(design) = 'object' and octet_length(design::text) <= 300000);

-- Workshop 20261213011644 village_companion_starter_collar
-- Every adopted companion receives a basic collar at no extra cost.
-- Existing owners receive the item without changing their chosen appearance.
create or replace function elf_village_private.grant_starter_collar()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  insert into elf_village_private.wardrobe(player_id,item)
  values(new.player_id,'neck:plain') on conflict (player_id,item) do nothing;
  if coalesce(new.appearance->>'neck','none')='none' then
    new.appearance := coalesce(new.appearance,'{}'::jsonb) || '{"neck":"plain","collar":"red"}'::jsonb;
  end if;
  return new;
end;
$$;
revoke all on function elf_village_private.grant_starter_collar() from public,anon,authenticated;
drop trigger if exists companion_starter_collar on elf_village_private.companions;
create trigger companion_starter_collar before insert on elf_village_private.companions
for each row execute function elf_village_private.grant_starter_collar();
insert into elf_village_private.wardrobe(player_id,item)
select distinct player_id,'neck:plain' from elf_village_private.companions
on conflict (player_id,item) do nothing;

-- Workshop 20261213013149 village_colour_specific_items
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

-- Workshop 20261213021438 village_companion_shared_basket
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

-- Workshop 20261213022214 village_ten_adoptable_companions
CREATE OR REPLACE FUNCTION elf_village_private.refill_adoptions()
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare today date:=(now() at time zone 'Europe/London')::date; n int; i int; s text; c text[]; e text[]:=array['natural','blue','brown','green','amber','grey','violet']; sizes text[]:=array['mini','small','regular','large','giant']; textures text[]; eye text; eye2 text; nm text; names text[]:=array['Flurry','Mistletoe','Pippin','Biscuit','Snowdrop','Juniper','Frost','Cocoa','Sprout','Twinkle','Pebble','Holly','Waffle','Noodle','Mochi','Cloud','Pudding','Crumpet','Pepper','Marshmallow']; species_list text[]:=array['husky','deer','penguin','fox','polar','owl','hare'];
begin
 perform pg_advisory_xact_lock(715,1);
 select greatest(0,10-count(*))::int into n from elf_village_private.adoption_residents r where not exists(select 1 from elf_village_private.companions o where o.resident_id=r.id);
 if n=0 then return;end if;
 for i in 1..n loop
  s:=case when not exists(select 1 from elf_village_private.adoption_calendar) then species_list[1+((i-1)%7)] else species_list[1+floor(random()*7)::int] end;
  c:=case s when 'husky' then array['snow','ginger','charcoal','cream'] when 'deer' then array['chestnut','golden','snow','dark'] when 'penguin' then array['midnight','slate','cocoa','iceblue'] when 'fox' then array['silver','ginger','charcoal','cream'] when 'polar' then array['snow','cream','silver','cocoa'] when 'owl' then array['snow','silver','tawny','dusky'] else array['silver','cream','brown','charcoal'] end;
  textures:=case when s in ('owl','penguin') then array['natural','neat','fluffy'] else array['natural','neat','fluffy','shaggy'] end;
  eye:=e[1+floor(random()*7)::int];eye2:=case when random()<.18 then e[1+floor(random()*7)::int] else eye end;
  select candidate into nm from unnest(names || array['Bramble','Tinsel','Cinnamon','Maple','Puddle','Pickle','Toffee','Poppy','Fig','Pip','Clover','Robin','Chester','Nutmeg','Fable','Buttons','Smudge','Bumble','Truffle','Bean','Finch','Crispin','Patches','Puffin','Teddy','Skye','Bubbles','Hazel','Doodle','Muffin','Socks','Aspen','Whisper','Fern','Pancake','Dumpling','Oreo','Rolo','Fudge','Taffy','Nugget','Pesto','Porridge','Treacle','Pecan','Caramel','Tundra','Glacier','Sable','Puck','Nimbus','Solstice','Hush','Comet','Wren','Flicker','Ivy','Sorrel','Acorn','Birch']) candidate where not exists(select 1 from elf_village_private.adoption_residents r where lower(r.appearance->>'name')=lower(candidate)) order by random() limit 1;
  if nm is null then loop nm:='Flurry-'||substr(replace(gen_random_uuid()::text,'-',''),1,6); exit when not exists(select 1 from elf_village_private.adoption_residents r where lower(r.appearance->>'name')=lower(nm)); end loop; end if;
  insert into elf_village_private.adoption_residents(species,appearance) values(s,jsonb_build_object('name',nm,'size',sizes[1+floor(random()*5)::int],'coat',c[1+floor(random()*4)::int],'texture',textures[1+floor(random()*array_length(textures,1))::int],'eyeMode',case when eye=eye2 then 'both' else 'individual' end,'eyeL',eye,'eyeR',eye2,'lashes',case when random()<.35 then 'on' else 'off' end,'ears',(array['small','regular','large'])[1+floor(random()*3)::int],'neck','none','dress','none','eyewear','none','bodywear','none'));
 end loop;
 insert into elf_village_private.adoption_calendar(singleton,refreshed_on) values(true,today) on conflict(singleton) do update set refreshed_on=excluded.refreshed_on;
end $function$
;
CREATE OR REPLACE FUNCTION elf_village_private.store_state(a uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select jsonb_build_object('balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'adopted',coalesce((select jsonb_agg(species order by adopted_at) from elf_village_private.companions where player_id=a),'[]'::jsonb),'owned',coalesce((select jsonb_agg(item order by item) from elf_village_private.wardrobe where player_id=a),'[]'::jsonb),'looks',coalesce((select jsonb_object_agg(species,appearance) from elf_village_private.companions where player_id=a),'{}'::jsonb),'residents',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'species',r.species,'appearance',r.appearance,'price',20) order by r.arrived_at,r.id) from (select r.* from elf_village_private.adoption_residents r where not exists(select 1 from elf_village_private.companions o where o.resident_id=r.id) order by r.arrived_at,r.id limit 10) r),'[]'::jsonb),'companionId',(select resident_id from elf_village_private.companions where player_id=a));
$function$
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
 if p_kind='adopt' then insert into elf_village_private.companions(player_id,species,appearance,resident_id) values(a,r.species,r.appearance,r.id);perform elf_village_private.refill_adoptions();else insert into elf_village_private.wardrobe(player_id,item) values(a,p_item);end if;
 return elf_village_private.store_state(a);
end $function$
;
select elf_village_private.refill_adoptions();

-- Workshop 20261213024452 village_fairy_angel_toppers
insert into elf_village_private.shop_catalog(item,price,category,reusable) values ('tree:fairy',10,'tree',false),('tree:angel',10,'tree',false) on conflict do nothing;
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
 if d->>'key' in ('treeWarm','treeMulti','tinselGold','tinselSilver','tinselRed','tinselGreen') then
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

-- Workshop 20261213034241 fashion_editor_completed_visit
-- Fashion milestones are counted once per completed editor visit, not per profile autosave.
create table if not exists elf_admin_private.winter_fashion_editor_sessions (
 player_id uuid primary key references public.profiles(id) on delete cascade,
 visit_id uuid not null,
 initial_config jsonb not null,
 finished boolean not null default false,
 counted boolean not null default false
);
alter table elf_admin_private.winter_fashion_editor_sessions enable row level security;
revoke all on elf_admin_private.winter_fashion_editor_sessions from public,anon,authenticated;

create or replace function elf_admin_private.winter_outfit_trigger() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 -- Individual profile writes, including editor autosaves and store previews, are not awards.
 return new;
end $$;

create or replace function elf_admin_private.fashion_editor(p_visit uuid,p_finish boolean) returns boolean
language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_family_private.current_competitor(); cfg jsonb; session_row elf_admin_private.winter_fashion_editor_sessions%rowtype; changed boolean;
begin
 if p_visit is null or p_finish is null then raise exception 'Invalid editor visit'; end if;
 if not (elf_admin_private.winter_enabled() or exists(select 1 from auth.users u where u.id=a and u.raw_app_meta_data->'elf_snowball_preview'='true'::jsonb)) then
  return false;
 end if;
 -- Serialize against profile saves and other editor sessions for this competitor.
 select coalesce(avatar_config,'{}'::jsonb) into cfg from public.profiles where id=a for update;
 if not found then raise exception 'Competitor profile unavailable'; end if;
 if not p_finish then
  insert into elf_admin_private.winter_fashion_editor_sessions(player_id,visit_id,initial_config)
  values(a,p_visit,cfg)
  on conflict(player_id) do update set visit_id=excluded.visit_id,initial_config=excluded.initial_config,finished=false,counted=false
  where elf_admin_private.winter_fashion_editor_sessions.visit_id<>excluded.visit_id;
  return false;
 end if;
 select * into session_row from elf_admin_private.winter_fashion_editor_sessions where player_id=a for update;
 if not found or session_row.visit_id<>p_visit then return false;end if;
 if session_row.finished then return session_row.counted;end if;
 changed:=exists(select 1 from unnest(array['hat','hatColor','outfit','outfitColor','trousers','bottomColor','fullOutfit','fullColor','boots','shoeColor','scarf','scarfColor','footwear','footwearColor','bottom','shoes']) k
 where session_row.initial_config->k is distinct from cfg->k);
 if changed then insert into elf_admin_private.winter_outfits(player_id) values(a);end if;
 update elf_admin_private.winter_fashion_editor_sessions set finished=true,counted=changed where player_id=a and visit_id=p_visit;
 return changed;
end $$;
create or replace function public.elf_fashion_editor(p_visit uuid,p_finish boolean) returns boolean
language sql set search_path='' as $$ select elf_admin_private.fashion_editor(p_visit,p_finish) $$;
revoke all on function elf_admin_private.fashion_editor(uuid,boolean),public.elf_fashion_editor(uuid,boolean) from public,anon;
grant execute on function elf_admin_private.fashion_editor(uuid,boolean),public.elf_fashion_editor(uuid,boolean) to authenticated;

-- Workshop 20261213044849 village_public_companion_appearance
CREATE OR REPLACE FUNCTION public.elf_village_directory()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();begin
 return jsonb_build_object('owner',a,'store',elf_village_private.store_state(a),'players',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'avatar',p.avatar_config,'cottage',coalesce(c.design,'{}'::jsonb),'companion',case when pet.player_id is null then null else jsonb_build_object('species',pet.species,'appearance',pet.appearance) end) order by p.display_name) from public.profiles p left join elf_village_private.cottages c on c.player_id=p.id left join elf_village_private.companions pet on pet.player_id=p.id where elf_admin_private.moderation_state(p.id)->>'status'='active'),'[]'::jsonb));
end $function$
;

-- Workshop 20261214000027 workshop_companion_arena_hits
CREATE OR REPLACE FUNCTION elf_admin_private.winter_resolve(p_id uuid, p_hit jsonb DEFAULT NULL::jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare a uuid:=elf_admin_private.winter_actor(); r elf_admin_private.winter_shots%rowtype; h jsonb; companion_resident uuid; begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 perform elf_admin_private.winter_refund_expired(a);
 select * into r from elf_admin_private.winter_shots where id=p_id and sender=a for update;
 if not found then raise exception 'Shot unavailable'; end if;
 if r.resolved_at is not null then return r.hit is not null; end if;
 if now()-r.created_at>interval '2 minutes' then raise exception 'Shot expired'; end if;
 if p_hit is not null and p_hit<>'null'::jsonb then
  if jsonb_typeof(p_hit)<>'object' or jsonb_typeof(p_hit->'x') is distinct from 'number' or jsonb_typeof(p_hit->'y') is distinct from 'number' or jsonb_typeof(p_hit->'seed') is distinct from 'number' or coalesce(p_hit->>'part','') not in ('body','head','arm','left','companion') or (p_hit->>'x')::numeric not between 0 and 320 or (p_hit->>'y')::numeric not between 0 and 492 or (p_hit->>'seed')::numeric not between 0 and 2147483647 then raise exception 'Invalid snow position'; end if;
  h:=jsonb_build_object('x',p_hit->'x','y',p_hit->'y','seed',p_hit->'seed','part',p_hit->'part');
  if p_hit->>'part'='companion' then
   select resident_id into companion_resident from elf_village_private.companions where player_id=r.target;
   if companion_resident is null then raise exception 'Companion unavailable'; end if;
   h:=h||jsonb_build_object('companion_id',companion_resident);
  end if;
 end if;
 update elf_admin_private.winter_shots set resolved_at=now(),hit=h where id=p_id;
 return h is not null;
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_sync()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare a uuid; d date:=(now() at time zone 'Europe/London')::date; st integer; r record; awards jsonb; begin
 a:=elf_family_private.current_competitor();
 if not elf_admin_private.winter_enabled() then return jsonb_build_object('enabled',false); end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 -- Exactly one starter grant per competitor; no preview or pre-release credit.
 perform elf_admin_private.winter_credit(a,'starter','initial',5);
 perform elf_admin_private.winter_refund_expired(a);
 st:=(elf_admin_private.winter_track_visit()->>'streak')::integer;
 if st>0 and d>=(select (enabled_at at time zone 'Europe/London')::date from elf_admin_private.winter_gate where singleton) and d>(select (created_at at time zone 'Europe/London')::date from elf_admin_private.winter_credits where player_id=a and kind='starter' and source='initial') then
 perform elf_admin_private.winter_credit(a,'visit',d::text,least(st,5));
 end if;
 for r in select id from public.race_attempts where player_id=a and status='finished' and result is not null and ended_at >= (select enabled_at from elf_admin_private.winter_gate where singleton) and not exists(select 1 from elf_admin_private.winter_credits where player_id=a and kind='official' and source=race_attempts.id::text) loop perform elf_admin_private.winter_credit(a,'official',r.id::text,5); end loop;
 awards:=elf_admin_private.winter_awards(a);
 insert into elf_admin_private.winter_collection_reveals(player_id,initial_awards,revealed_at)
 values(a,awards->'earned',case when jsonb_array_length(awards->'earned')=0 then now() else null end)
 on conflict(player_id) do nothing;
 return awards||jsonb_build_object('initial_collection',(select initial_awards from elf_admin_private.winter_collection_reveals where player_id=a and revealed_at is null),'enabled',true,'balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'streak',coalesce(st,0),'server_time',now(),'daily_gift',(select jsonb_build_object('kind',kind,'source',source,'amount',amount,'streak',coalesce(st,0)) from elf_admin_private.winter_credits where player_id=a and shown_at is null and ((kind='visit' and source=d::text) or (kind='starter' and (created_at at time zone 'Europe/London')::date=d)) order by case when kind='starter' then 0 else 1 end limit 1),
 'event_rewards',coalesce((select jsonb_agg(jsonb_build_object('kind',kind,'source',source,'amount',amount) order by created_at,kind,source) from (select kind,source,amount,created_at from elf_admin_private.winter_credits where player_id=a and kind in ('practice','official') and shown_at is null union all select 'admin'::text,request_id::text,delta,created_at from elf_admin_private.snowball_adjustments where player_id=a and delta>0 and gift_shown_at is null) rewards),'[]'::jsonb),
 'hits',coalesce((select jsonb_object_agg(target,splats) from (select target,jsonb_agg(hit order by created_at) splats from (select target,hit,created_at,row_number() over(partition by target order by created_at desc) n from elf_admin_private.winter_shots where hit is not null and wiped_at is null and hit->>'part' is distinct from 'companion') h where n<=60 group by target) z),'{}'::jsonb),
 'companion_hits',coalesce((select jsonb_object_agg(target,splats) from (select target,jsonb_agg(hit order by created_at) splats from (select s.target,s.hit,s.created_at,row_number() over(partition by s.target order by s.created_at desc) n from elf_admin_private.winter_shots s join elf_village_private.companions c on c.player_id=s.target and s.hit->>'companion_id'=c.resident_id::text where s.hit->>'part'='companion' and s.wiped_at is null) h where n<=60 group by target) z),'{}'::jsonb),
 'incoming',coalesce((select jsonb_agg(jsonb_build_object('id',sender,'name',display_name,'count',n,'key',latest) order by latest desc) from (select s.sender,p.display_name,count(*) n,max(s.resolved_at) latest from elf_admin_private.winter_shots s join public.profiles p on p.id=s.sender where s.target=a and s.hit is not null and s.seen_at is null and s.wiped_at is null group by s.sender,p.display_name) i),'[]'::jsonb),
 'featured_all',coalesce((select jsonb_object_agg(player_id,jsonb_build_object('collection',collection,'milestone',milestone)) from elf_admin_private.winter_featured),'{}'::jsonb));
end $function$
;

-- Workshop 20261214005933 village_tree_decoration_variants_v1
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

-- Workshop 20261214013355 village_topper_colours_v1
-- Add colour-specific topper stock while retaining original item IDs and one-topper limit.
insert into elf_village_private.shop_catalog(item,price,category,reusable) values
('tree:starRed',10,'tree',false),
('tree:starBlue',10,'tree',false),
('tree:starPink',10,'tree',false),
('tree:starGreen',10,'tree',false),
('tree:starSilver',10,'tree',false),
('tree:starPurple',10,'tree',false),
('tree:bowGold',10,'tree',false),
('tree:bowBlue',10,'tree',false),
('tree:bowPink',10,'tree',false),
('tree:bowGreen',10,'tree',false),
('tree:bowSilver',10,'tree',false),
('tree:bowPurple',10,'tree',false),
('tree:fairyRed',10,'tree',false),
('tree:fairyGold',10,'tree',false),
('tree:fairyBlue',10,'tree',false),
('tree:fairyPink',10,'tree',false),
('tree:fairyGreen',10,'tree',false),
('tree:fairySilver',10,'tree',false),
('tree:angelRed',10,'tree',false),
('tree:angelGold',10,'tree',false),
('tree:angelBlue',10,'tree',false),
('tree:angelPink',10,'tree',false),
('tree:angelGreen',10,'tree',false),
('tree:angelSilver',10,'tree',false),
('tree:angelPurple',10,'tree',false)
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
 if (select count(*) from jsonb_array_elements(p_design->'decorations') as elem(value) where elem.value->>'key' in ('star','bow','fairy','angel','starRed','starBlue','starPink','starGreen','starSilver','starPurple','bowGold','bowBlue','bowPink','bowGreen','bowSilver','bowPurple','fairyRed','fairyGold','fairyBlue','fairyPink','fairyGreen','fairySilver','angelRed','angelGold','angelBlue','angelPink','angelGreen','angelSilver','angelPurple'))>1 then raise exception 'Only one tree topper';end if;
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

-- Workshop 20261214015625 village_long_tree_strands_v1
-- Longer flexible tree strands; retain existing 105-unit decorations and inventory rules.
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
 if (select count(*) from jsonb_array_elements(p_design->'decorations') as elem(value) where elem.value->>'key' in ('star','bow','fairy','angel','starRed','starBlue','starPink','starGreen','starSilver','starPurple','bowGold','bowBlue','bowPink','bowGreen','bowSilver','bowPurple','fairyRed','fairyGold','fairyBlue','fairyPink','fairyGreen','fairySilver','angelRed','angelGold','angelBlue','angelPink','angelGreen','angelSilver','angelPurple'))>1 then raise exception 'Only one tree topper';end if;
 for d in select value from jsonb_array_elements(p_design->'decorations') loop
 if d->>'key' in ('treeWarm','treeMulti','tinselGold','tinselSilver','tinselRed','tinselGreen','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') then
 points:=d->'points';if jsonb_typeof(points) is distinct from 'array' or jsonb_array_length(points) not between 2 and 600 then raise exception 'Invalid strand';end if;
 lastx:=null;lasty:=null;len:=0;
 for pt in select value from jsonb_array_elements(points) loop
 if jsonb_typeof(pt->'x') is distinct from 'number' or jsonb_typeof(pt->'y') is distinct from 'number' then raise exception 'Invalid strand point';end if;
 x:=(pt->>'x')::numeric;y:=(pt->>'y')::numeric;if x not between 226 and 382 or y not between 136 and 325 then raise exception 'Outside tree';end if;
 if lastx is not null then len:=len+sqrt((x-lastx)^2+(y-lasty)^2);end if;lastx:=x;lasty:=y;
 end loop;
 if len not between 10 and 301 then raise exception 'Invalid strand length';end if;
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

-- Workshop 20261214023304 workshop_tree_decorator_styles_and_decoration_catalog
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
 if not ((k='treeStyle' and v in ('frosted','fir','spruce','golden','snow')) or (k='roof' and v in ('0','1','2','3')) or (k='wall' and v in ('0','1','2','3','4')) or (k='door' and v in ('0','1','2','3')) or (k='wallStyle' and v in ('plain','panels','vertical','brick','stone','logs','planks','shingles'))) then raise exception 'Invalid cottage setting';end if;end loop;
 if p_design?'decorations' then
 if jsonb_typeof(p_design->'decorations')<>'array' or jsonb_array_length(p_design->'decorations')>500 then raise exception 'Invalid decorations';end if;
 for rec in select elem->>'key' as item,count(*) as qty from jsonb_array_elements(p_design->'decorations') elem group by 1 loop
 if not exists(select 1 from elf_village_private.shop_inventory i join elf_village_private.shop_catalog c using(item) where i.player_id=a and i.item='tree:'||rec.item and c.category='tree' and i.quantity>=rec.qty) then raise exception 'Decoration not owned';end if;end loop;
 if (select count(*) from jsonb_array_elements(p_design->'decorations') as elem(value) where elem.value->>'key' in ('star','bow','fairy','angel','starRed','starBlue','starPink','starGreen','starSilver','starPurple','bowGold','bowBlue','bowPink','bowGreen','bowSilver','bowPurple','fairyRed','fairyGold','fairyBlue','fairyPink','fairyGreen','fairySilver','angelRed','angelGold','angelBlue','angelPink','angelGreen','angelSilver','angelPurple'))>1 then raise exception 'Only one tree topper';end if;
 for d in select value from jsonb_array_elements(p_design->'decorations') loop
 if d->>'key' in ('treeWarm','treeMulti','tinselGold','tinselSilver','tinselRed','tinselGreen','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce','garlandPearlGold','garlandPearlSilver','garlandPearlRed','garlandPearlGreen','garlandRibbonGold','garlandRibbonSilver','garlandRibbonRed','garlandRibbonGreen','garlandCranberryGold','garlandCranberrySilver','garlandCranberryRed','garlandCranberryGreen') then
 points:=d->'points';if jsonb_typeof(points) is distinct from 'array' or jsonb_array_length(points) not between 2 and 600 then raise exception 'Invalid strand';end if;
 lastx:=null;lasty:=null;len:=0;
 for pt in select value from jsonb_array_elements(points) loop
 if jsonb_typeof(pt->'x') is distinct from 'number' or jsonb_typeof(pt->'y') is distinct from 'number' then raise exception 'Invalid strand point';end if;
 x:=(pt->>'x')::numeric;y:=(pt->>'y')::numeric;if x not between 226 and 382 or y not between 136 and 325 then raise exception 'Outside tree';end if;
 if lastx is not null then len:=len+sqrt((x-lastx)^2+(y-lasty)^2);end if;lastx:=x;lasty:=y;
 end loop;
 if len not between 10 and 301 then raise exception 'Invalid strand length';end if;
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
insert into elf_village_private.shop_catalog(item,price,category,reusable) values ('tree:baubleCandyRed',3,'tree',false),('tree:baubleCandyGold',3,'tree',false),('tree:baubleCandyBlue',3,'tree',false),('tree:baubleCandyPink',3,'tree',false),('tree:baubleCandyGreen',3,'tree',false),('tree:baubleCandySilver',3,'tree',false),('tree:baubleCandyPurple',3,'tree',false),('tree:baubleSnowflakeRed',3,'tree',false),('tree:baubleSnowflakeGold',3,'tree',false),('tree:baubleSnowflakeBlue',3,'tree',false),('tree:baubleSnowflakePink',3,'tree',false),('tree:baubleSnowflakeGreen',3,'tree',false),('tree:baubleSnowflakeSilver',3,'tree',false),('tree:baubleSnowflakePurple',3,'tree',false),('tree:baubleBellRed',3,'tree',false),('tree:baubleBellGold',3,'tree',false),('tree:baubleBellBlue',3,'tree',false),('tree:baubleBellPink',3,'tree',false),('tree:baubleBellGreen',3,'tree',false),('tree:baubleBellSilver',3,'tree',false),('tree:baubleBellPurple',3,'tree',false),('tree:baubleHeartRed',3,'tree',false),('tree:baubleHeartGold',3,'tree',false),('tree:baubleHeartBlue',3,'tree',false),('tree:baubleHeartPink',3,'tree',false),('tree:baubleHeartGreen',3,'tree',false),('tree:baubleHeartSilver',3,'tree',false),('tree:baubleHeartPurple',3,'tree',false),('tree:garlandPearlGold',8,'tree',false),('tree:garlandPearlSilver',8,'tree',false),('tree:garlandPearlRed',8,'tree',false),('tree:garlandPearlGreen',8,'tree',false),('tree:garlandRibbonGold',8,'tree',false),('tree:garlandRibbonSilver',8,'tree',false),('tree:garlandRibbonRed',8,'tree',false),('tree:garlandRibbonGreen',8,'tree',false),('tree:garlandCranberryGold',8,'tree',false),('tree:garlandCranberrySilver',8,'tree',false),('tree:garlandCranberryRed',8,'tree',false),('tree:garlandCranberryGreen',8,'tree',false)
on conflict(item) do nothing;

-- Workshop 20261214024614 workshop_continuous_tree_decoration_ink
CREATE OR REPLACE FUNCTION public.elf_village_save_cottage(p_design jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;d jsonb;pt jsonb;points jsonb;rec record;n integer;used integer:=0;style text;keyname text;lastx numeric;lasty numeric;len numeric;x numeric;y numeric;point_index integer;breaks jsonb;break_index integer;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if p_design is null or jsonb_typeof(p_design)<>'object' or octet_length(p_design::text)>300000 then raise exception 'Invalid cottage';end if;
 for k,v in select key,value from jsonb_each_text(p_design - 'decorations' - 'houseStyles' - 'houseLighting') loop
 if not ((k='treeStyle' and v in ('frosted','fir','spruce','golden','snow')) or (k='roof' and v in ('0','1','2','3')) or (k='wall' and v in ('0','1','2','3','4')) or (k='door' and v in ('0','1','2','3')) or (k='wallStyle' and v in ('plain','panels','vertical','brick','stone','logs','planks','shingles'))) then raise exception 'Invalid cottage setting';end if;end loop;
 if p_design?'decorations' then
 if jsonb_typeof(p_design->'decorations')<>'array' or jsonb_array_length(p_design->'decorations')>500 then raise exception 'Invalid decorations';end if;
 for rec in select elem->>'key' as item,count(*) as qty from jsonb_array_elements(p_design->'decorations') elem group by 1 loop
 if not exists(select 1 from elf_village_private.shop_inventory i join elf_village_private.shop_catalog c using(item) where i.player_id=a and i.item='tree:'||rec.item and c.category='tree' and i.quantity>=rec.qty) then raise exception 'Decoration not owned';end if;end loop;
 if (select count(*) from jsonb_array_elements(p_design->'decorations') as elem(value) where elem.value->>'key' in ('star','bow','fairy','angel','starRed','starBlue','starPink','starGreen','starSilver','starPurple','bowGold','bowBlue','bowPink','bowGreen','bowSilver','bowPurple','fairyRed','fairyGold','fairyBlue','fairyPink','fairyGreen','fairySilver','angelRed','angelGold','angelBlue','angelPink','angelGreen','angelSilver','angelPurple'))>1 then raise exception 'Only one tree topper';end if;
 for d in select value from jsonb_array_elements(p_design->'decorations') loop
 if d->>'key' in ('treeWarm','treeMulti','tinselGold','tinselSilver','tinselRed','tinselGreen','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce','garlandPearlGold','garlandPearlSilver','garlandPearlRed','garlandPearlGreen','garlandRibbonGold','garlandRibbonSilver','garlandRibbonRed','garlandRibbonGreen','garlandCranberryGold','garlandCranberrySilver','garlandCranberryRed','garlandCranberryGreen') then
 points:=d->'points';if jsonb_typeof(points) is distinct from 'array' or jsonb_array_length(points) not between 2 and 600 then raise exception 'Invalid strand';end if;
 breaks:=coalesce(d->'breaks','[]'::jsonb);if jsonb_typeof(breaks)<>'array' or jsonb_array_length(breaks)>300 then raise exception 'Invalid strand breaks';end if;
 for break_index in select (value#>>'{}')::integer from jsonb_array_elements(breaks) loop if break_index<2 or break_index>jsonb_array_length(points)-2 or not (breaks @> to_jsonb(array[break_index])) or breaks @> to_jsonb(array[break_index-1]) then raise exception 'Invalid strand break';end if;end loop;
 lastx:=null;lasty:=null;len:=0;point_index:=0;
 for pt in select value from jsonb_array_elements(points) loop
 if jsonb_typeof(pt->'x') is distinct from 'number' or jsonb_typeof(pt->'y') is distinct from 'number' then raise exception 'Invalid strand point';end if;
 x:=(pt->>'x')::numeric;y:=(pt->>'y')::numeric;if x not between 226 and 382 or y not between 136 and 325 then raise exception 'Outside tree';end if;
 if lastx is not null and not (breaks @> to_jsonb(array[point_index])) then len:=len+sqrt((x-lastx)^2+(y-lasty)^2);end if;lastx:=x;lasty:=y;point_index:=point_index+1;
 end loop;
 if len not between .1 and 301 then raise exception 'Invalid strand length';end if;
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

-- Workshop 20261214033933 workshop_share_lights_between_cottage_and_tree
CREATE OR REPLACE FUNCTION public.elf_village_save_cottage(p_design jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;d jsonb;pt jsonb;points jsonb;rec record;n integer;used integer:=0;style text;keyname text;lastx numeric;lasty numeric;len numeric;x numeric;y numeric;point_index integer;breaks jsonb;break_index integer;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if p_design is null or jsonb_typeof(p_design)<>'object' or octet_length(p_design::text)>300000 then raise exception 'Invalid cottage';end if;
 for k,v in select key,value from jsonb_each_text(p_design - 'decorations' - 'houseStyles' - 'houseLighting') loop
 if not ((k='treeStyle' and v in ('frosted','fir','spruce','golden','snow')) or (k='roof' and v in ('0','1','2','3')) or (k='wall' and v in ('0','1','2','3','4')) or (k='door' and v in ('0','1','2','3')) or (k='wallStyle' and v in ('plain','panels','vertical','brick','stone','logs','planks','shingles'))) then raise exception 'Invalid cottage setting';end if;end loop;
 if p_design?'decorations' then
 if jsonb_typeof(p_design->'decorations')<>'array' or jsonb_array_length(p_design->'decorations')>500 then raise exception 'Invalid decorations';end if;
 for rec in select elem->>'key' as item,count(*) as qty from jsonb_array_elements(p_design->'decorations') elem group by 1 loop
 if rec.item not in ('treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') and not exists(select 1 from elf_village_private.shop_inventory i join elf_village_private.shop_catalog c using(item) where i.player_id=a and i.item='tree:'||rec.item and c.category='tree' and i.quantity>=rec.qty) then raise exception 'Decoration not owned';end if;end loop;
 if (select count(*) from jsonb_array_elements(p_design->'decorations') as elem(value) where elem.value->>'key' in ('star','bow','fairy','angel','starRed','starBlue','starPink','starGreen','starSilver','starPurple','bowGold','bowBlue','bowPink','bowGreen','bowSilver','bowPurple','fairyRed','fairyGold','fairyBlue','fairyPink','fairyGreen','fairySilver','angelRed','angelGold','angelBlue','angelPink','angelGreen','angelSilver','angelPurple'))>1 then raise exception 'Only one tree topper';end if;
 for d in select value from jsonb_array_elements(p_design->'decorations') loop
 if d->>'key' in ('treeWarm','treeMulti','tinselGold','tinselSilver','tinselRed','tinselGreen','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce','garlandPearlGold','garlandPearlSilver','garlandPearlRed','garlandPearlGreen','garlandRibbonGold','garlandRibbonSilver','garlandRibbonRed','garlandRibbonGreen','garlandCranberryGold','garlandCranberrySilver','garlandCranberryRed','garlandCranberryGreen') then
 points:=d->'points';if jsonb_typeof(points) is distinct from 'array' or jsonb_array_length(points) not between 2 and 600 then raise exception 'Invalid strand';end if;
 breaks:=coalesce(d->'breaks','[]'::jsonb);if jsonb_typeof(breaks)<>'array' or jsonb_array_length(breaks)>300 then raise exception 'Invalid strand breaks';end if;
 for break_index in select (value#>>'{}')::integer from jsonb_array_elements(breaks) loop if break_index<2 or break_index>jsonb_array_length(points)-2 or not (breaks @> to_jsonb(array[break_index])) or breaks @> to_jsonb(array[break_index-1]) then raise exception 'Invalid strand break';end if;end loop;
 lastx:=null;lasty:=null;len:=0;point_index:=0;
 for pt in select value from jsonb_array_elements(points) loop
 if jsonb_typeof(pt->'x') is distinct from 'number' or jsonb_typeof(pt->'y') is distinct from 'number' then raise exception 'Invalid strand point';end if;
 x:=(pt->>'x')::numeric;y:=(pt->>'y')::numeric;if x not between 226 and 382 or y not between 136 and 325 then raise exception 'Outside tree';end if;
 if lastx is not null and not (breaks @> to_jsonb(array[point_index])) then len:=len+sqrt((x-lastx)^2+(y-lasty)^2);end if;lastx:=x;lasty:=y;point_index:=point_index+1;
 end loop;
 if len not between .1 and 301 then raise exception 'Invalid strand length';end if;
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
 if k not in ('eaves','roof','windows','edges','door') or v not in ('warm','multi','ice','icicles','redgreen','treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') then raise exception 'Invalid lighting position';end if;
 used:=used+case when k='door' then 1 else 2 end;end loop;
 end if;
 with placements as (select elem->>'key' as item,1 as qty from jsonb_array_elements(coalesce(p_design->'decorations','[]'::jsonb)) elem where elem->>'key' in ('treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') union all select case value when 'warm' then 'treeWarm' when 'multi' then 'treeMulti' when 'ice' then 'treeLightClassicIce' when 'icicles' then 'treeLightIcicleIce' else value end, case when key='door' then 1 else 2 end from jsonb_each_text(coalesce(p_design->'houseLighting','{}'::jsonb))), totals as (select item,sum(qty) qty from placements group by item) select coalesce(sum(greatest(t.qty-coalesce(i.quantity,0),0)),0) into used from totals t left join elf_village_private.shop_inventory i on i.player_id=a and i.item='tree:'||t.item;
 if used>coalesce((select quantity from elf_village_private.shop_inventory where player_id=a and item='houseStrings'),0) then raise exception 'Not enough shared light strings';end if;
 insert into elf_village_private.cottages(player_id,design) values(a,p_design) on conflict(player_id) do update set design=excluded.design,updated_at=now();
 return p_design;
end $function$
;

-- Workshop 20261214040834 workshop_reduced_prices_and_discounted_shop_bundles
update elf_village_private.shop_catalog set price=case when category='tree' then case price when 3 then 1 when 8 then 3 when 10 then 4 else price end when category='house' then 4 when category='clothes' then case price when 12 then 6 when 15 then 8 when 18 then 10 else price end else price end where category in ('tree','house','clothes');
CREATE OR REPLACE FUNCTION public.elf_village_checkout(p_items jsonb,p_request uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $function$
declare a uuid:=elf_admin_private.winter_actor(); r record; component record; itemrow record; total integer:=0; balance_after integer; existing integer; qty integer; bundle_qty integer; subtotal integer; expanded jsonb:='{}'::jsonb; ordinary jsonb; bundle_defs constant jsonb:='{"bundle:tree-classic":{"tree:red":5,"tree:gold":5,"tree:baubleStarGold":3,"tree:baubleClassicGreen":3,"tree:treeWarm":2,"tree:tinselGold":1,"tree:star":1},"bundle:tree-frost":{"tree:blue":5,"tree:baubleClassicSilver":5,"tree:baubleSnowflakeSilver":3,"tree:baubleStarBlue":3,"tree:treeLightIcicleIce":2,"tree:garlandPearlSilver":1,"tree:starSilver":1},"bundle:tree-candy":{"tree:red":4,"tree:pink":4,"tree:baubleCandyRed":4,"tree:baubleHeartPink":4,"tree:treeMulti":2,"tree:garlandRibbonRed":1,"tree:bow":1},"bundle:house-classic":{"tree:treeWarm":9,"house:wreath:classic":1,"house:boxes:red":1,"house:mat:red":1,"house:stickers:stars":1},"bundle:house-frost":{"tree:treeLightIcicleIce":9,"house:wreath:frost":1,"house:boxes:white":1,"house:mat:snow":1,"house:stickers:flakes":1},"bundle:clothes-holly":{"clothing:hat:3:0":1,"clothing:outfit:2:0":1,"clothing:boots:1:0":1},"bundle:clothes-ice":{"clothing:hat:3:2":1,"clothing:outfit:5:2":1,"clothing:boots:1:2":1},"bundle:clothes-festive":{"clothing:hat:6:1":1,"clothing:outfit:11:1":1,"clothing:boots:4:1":1}}'::jsonb;
begin
 if p_request is null or jsonb_typeof(p_items) is distinct from 'object' or p_items='{}'::jsonb or octet_length(p_items::text)>6000 then raise exception 'Invalid basket';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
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
 insert into elf_village_private.shop_inventory(player_id,item,quantity) select a,item,sum(qty)::integer from (select j.key item,j.value::text::integer qty from jsonb_each(ordinary) j where elf_village_private.companion_checkout_price(j.key) is null union all select j.key,j.value::text::integer from jsonb_each(expanded) j) all_items group by item on conflict(player_id,item) do update set quantity=elf_village_private.shop_inventory.quantity+excluded.quantity;
 insert into elf_village_private.wardrobe(player_id,item) select a,j.key from jsonb_each(ordinary) j where elf_village_private.companion_checkout_price(j.key) is not null;
 insert into elf_village_private.shop_receipts(player_id,request_id,item) values(a,p_request,'basket');
 return elf_village_private.shop_state(a);
end $function$;

-- Workshop 20261214041020 workshop_bundle_checkout_qualify_expanded_quantities
CREATE OR REPLACE FUNCTION public.elf_village_checkout(p_items jsonb, p_request uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor(); r record; component record; itemrow record; total integer:=0; balance_after integer; existing integer; qty integer; bundle_qty integer; subtotal integer; expanded jsonb:='{}'::jsonb; ordinary jsonb; bundle_defs constant jsonb:='{"bundle:tree-classic":{"tree:red":5,"tree:gold":5,"tree:baubleStarGold":3,"tree:baubleClassicGreen":3,"tree:treeWarm":2,"tree:tinselGold":1,"tree:star":1},"bundle:tree-frost":{"tree:blue":5,"tree:baubleClassicSilver":5,"tree:baubleSnowflakeSilver":3,"tree:baubleStarBlue":3,"tree:treeLightIcicleIce":2,"tree:garlandPearlSilver":1,"tree:starSilver":1},"bundle:tree-candy":{"tree:red":4,"tree:pink":4,"tree:baubleCandyRed":4,"tree:baubleHeartPink":4,"tree:treeMulti":2,"tree:garlandRibbonRed":1,"tree:bow":1},"bundle:house-classic":{"tree:treeWarm":9,"house:wreath:classic":1,"house:boxes:red":1,"house:mat:red":1,"house:stickers:stars":1},"bundle:house-frost":{"tree:treeLightIcicleIce":9,"house:wreath:frost":1,"house:boxes:white":1,"house:mat:snow":1,"house:stickers:flakes":1},"bundle:clothes-holly":{"clothing:hat:3:0":1,"clothing:outfit:2:0":1,"clothing:boots:1:0":1},"bundle:clothes-ice":{"clothing:hat:3:2":1,"clothing:outfit:5:2":1,"clothing:boots:1:2":1},"bundle:clothes-festive":{"clothing:hat:6:1":1,"clothing:outfit:11:1":1,"clothing:boots:4:1":1}}'::jsonb;
begin
 if p_request is null or jsonb_typeof(p_items) is distinct from 'object' or p_items='{}'::jsonb or octet_length(p_items::text)>6000 then raise exception 'Invalid basket';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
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

-- Workshop 20261214044927 workshop_legacy_wardrobe_starter_decorations_aurora_collection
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

-- Workshop 20261214155322 workshop_player_gifting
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

-- Workshop 20261214161824 align_avatar_config_with_workshop_catalog
ALTER TABLE public.profiles DROP CONSTRAINT profiles_avatar_config_valid, ADD CONSTRAINT profiles_avatar_config_valid CHECK (avatar_config IS NULL OR (jsonb_typeof(avatar_config)='object' AND avatar_config ?& ARRAY['skin','face','hair','hairColor','eyes','eyeColor','mouth','hat','hatColor','outfit','outfitColor','eyewear','facialHair','freckles','earrings','held','silhouette','lashes','lips','fullOutfit','fullColor','bottomColor','shoeColor','height','build','ear','trousers','boots','bg']::text[] AND avatar_config - ARRAY['skin','face','hair','hairColor','eyes','eyeColor','mouth','hat','hatColor','outfit','outfitColor','eyewear','facialHair','freckles','earrings','held','silhouette','lashes','lips','fullOutfit','fullColor','bottomColor','shoeColor','height','build','ear','trousers','boots','bg']::text[] = '{}'::jsonb AND jsonb_typeof(avatar_config->'skin')='number' AND avatar_config->>'skin' IN ('0','1','2','3','4','5','6','7')
 AND jsonb_typeof(avatar_config->'face')='number' AND avatar_config->>'face' IN ('0','1','2','3')
 AND jsonb_typeof(avatar_config->'hair')='number' AND avatar_config->>'hair' IN ('0','1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20','21','22','23')
 AND jsonb_typeof(avatar_config->'hairColor')='number' AND avatar_config->>'hairColor' IN ('0','1','2','3','4','5','6','7')
 AND jsonb_typeof(avatar_config->'eyes')='number' AND avatar_config->>'eyes' IN ('0','1','2','3','4','5')
 AND jsonb_typeof(avatar_config->'eyeColor')='number' AND avatar_config->>'eyeColor' IN ('0','1','2','3','4','5')
 AND jsonb_typeof(avatar_config->'mouth')='number' AND avatar_config->>'mouth' IN ('0','1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19')
 AND jsonb_typeof(avatar_config->'hat')='number' AND avatar_config->>'hat' IN ('0','1','2','3','4','5','6','7','8','9')
 AND jsonb_typeof(avatar_config->'hatColor')='number' AND avatar_config->>'hatColor' IN ('0','1','2','3','4','5','6')
 AND jsonb_typeof(avatar_config->'outfit')='number' AND avatar_config->>'outfit' IN ('0','1','2','3','4','5','6','7','8','9','10','11','12')
 AND jsonb_typeof(avatar_config->'outfitColor')='number' AND avatar_config->>'outfitColor' IN ('0','1','2','3','4','5','6')
 AND jsonb_typeof(avatar_config->'eyewear')='number' AND avatar_config->>'eyewear' IN ('0','1','2','3','4','5','6','7','8','9','10','11','12','13')
 AND jsonb_typeof(avatar_config->'facialHair')='number' AND avatar_config->>'facialHair' IN ('0','1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19')
 AND jsonb_typeof(avatar_config->'freckles')='number' AND avatar_config->>'freckles' IN ('0','1','2')
 AND jsonb_typeof(avatar_config->'earrings')='number' AND avatar_config->>'earrings' IN ('0','1','2','3','4','5','6','7','8','9','10','11','12')
 AND jsonb_typeof(avatar_config->'held')='number' AND avatar_config->>'held' IN ('0','1','2','3','4','5','6','7','8','9','10','11','12','13','14','15')
 AND jsonb_typeof(avatar_config->'silhouette')='number' AND avatar_config->>'silhouette' IN ('0','1','2')
 AND jsonb_typeof(avatar_config->'lashes')='number' AND avatar_config->>'lashes' IN ('0','1','2')
 AND jsonb_typeof(avatar_config->'lips')='number' AND avatar_config->>'lips' IN ('0','1','2','3')
 AND jsonb_typeof(avatar_config->'fullOutfit')='number' AND avatar_config->>'fullOutfit' IN ('0','1','2','3','4','5')
 AND jsonb_typeof(avatar_config->'fullColor')='number' AND avatar_config->>'fullColor' IN ('0','1','2','3','4','5','6')
 AND jsonb_typeof(avatar_config->'bottomColor')='number' AND avatar_config->>'bottomColor' IN ('0','1','2','3','4','5','6','7','8','9')
 AND jsonb_typeof(avatar_config->'shoeColor')='number' AND avatar_config->>'shoeColor' IN ('0','1','2','3','4','5','6','7','8')
 AND jsonb_typeof(avatar_config->'height')='number' AND avatar_config->>'height' IN ('0','1','2','3','4')
 AND jsonb_typeof(avatar_config->'build')='number' AND avatar_config->>'build' IN ('0','1','2','3','4')
 AND jsonb_typeof(avatar_config->'ear')='number' AND avatar_config->>'ear' IN ('0','1','2','3')
 AND jsonb_typeof(avatar_config->'trousers')='number' AND avatar_config->>'trousers' IN ('0','1','2','3','4','5','6','7','8','9')
 AND jsonb_typeof(avatar_config->'boots')='number' AND avatar_config->>'boots' IN ('0','1','2','3','4','5','6','7')
 AND jsonb_typeof(avatar_config->'bg')='number' AND avatar_config->>'bg' IN ('0','1','2','3','4','5','6','7')));

-- Workshop 20261214170023 workshop_inventory_gift_transfer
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

-- Workshop 20261215003155 village_wall_top_one_string
CREATE OR REPLACE FUNCTION public.elf_village_save_cottage(p_design jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;d jsonb;pt jsonb;points jsonb;rec record;n integer;used integer:=0;style text;keyname text;lastx numeric;lasty numeric;len numeric;x numeric;y numeric;point_index integer;breaks jsonb;break_index integer;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if p_design is null or jsonb_typeof(p_design)<>'object' or octet_length(p_design::text)>300000 then raise exception 'Invalid cottage';end if;
 for k,v in select key,value from jsonb_each_text(p_design - 'decorations' - 'houseStyles' - 'houseLighting') loop
 if not ((k='treeStyle' and v in ('frosted','fir','spruce','golden','snow')) or (k='roof' and v in ('0','1','2','3')) or (k='wall' and v in ('0','1','2','3','4')) or (k='door' and v in ('0','1','2','3')) or (k='wallStyle' and v in ('plain','panels','vertical','brick','stone','logs','planks','shingles'))) then raise exception 'Invalid cottage setting';end if;end loop;
 if p_design?'decorations' then
 if jsonb_typeof(p_design->'decorations')<>'array' or jsonb_array_length(p_design->'decorations')>500 then raise exception 'Invalid decorations';end if;
 for rec in select elem->>'key' as item,count(*) as qty from jsonb_array_elements(p_design->'decorations') elem group by 1 loop
 if rec.item not in ('treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') and not exists(select 1 from elf_village_private.shop_inventory i join elf_village_private.shop_catalog c using(item) where i.player_id=a and i.item='tree:'||rec.item and c.category='tree' and i.quantity>=rec.qty) then raise exception 'Decoration not owned';end if;end loop;
 if (select count(*) from jsonb_array_elements(p_design->'decorations') as elem(value) where elem.value->>'key' in ('star','bow','fairy','angel','starRed','starBlue','starPink','starGreen','starSilver','starPurple','bowGold','bowBlue','bowPink','bowGreen','bowSilver','bowPurple','fairyRed','fairyGold','fairyBlue','fairyPink','fairyGreen','fairySilver','angelRed','angelGold','angelBlue','angelPink','angelGreen','angelSilver','angelPurple'))>1 then raise exception 'Only one tree topper';end if;
 for d in select value from jsonb_array_elements(p_design->'decorations') loop
 if d->>'key' in ('treeWarm','treeMulti','tinselGold','tinselSilver','tinselRed','tinselGreen','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce','garlandPearlGold','garlandPearlSilver','garlandPearlRed','garlandPearlGreen','garlandRibbonGold','garlandRibbonSilver','garlandRibbonRed','garlandRibbonGreen','garlandCranberryGold','garlandCranberrySilver','garlandCranberryRed','garlandCranberryGreen') then
 points:=d->'points';if jsonb_typeof(points) is distinct from 'array' or jsonb_array_length(points) not between 2 and 600 then raise exception 'Invalid strand';end if;
 breaks:=coalesce(d->'breaks','[]'::jsonb);if jsonb_typeof(breaks)<>'array' or jsonb_array_length(breaks)>300 then raise exception 'Invalid strand breaks';end if;
 for break_index in select (value#>>'{}')::integer from jsonb_array_elements(breaks) loop if break_index<2 or break_index>jsonb_array_length(points)-2 or not (breaks @> to_jsonb(array[break_index])) or breaks @> to_jsonb(array[break_index-1]) then raise exception 'Invalid strand break';end if;end loop;
 lastx:=null;lasty:=null;len:=0;point_index:=0;
 for pt in select value from jsonb_array_elements(points) loop
 if jsonb_typeof(pt->'x') is distinct from 'number' or jsonb_typeof(pt->'y') is distinct from 'number' then raise exception 'Invalid strand point';end if;
 x:=(pt->>'x')::numeric;y:=(pt->>'y')::numeric;if x not between 226 and 382 or y not between 136 and 325 then raise exception 'Outside tree';end if;
 if lastx is not null and not (breaks @> to_jsonb(array[point_index])) then len:=len+sqrt((x-lastx)^2+(y-lasty)^2);end if;lastx:=x;lasty:=y;point_index:=point_index+1;
 end loop;
 if len not between .1 and 301 then raise exception 'Invalid strand length';end if;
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
 if k not in ('eaves','roof','windows','edges','door') or v not in ('warm','multi','ice','icicles','redgreen','treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') then raise exception 'Invalid lighting position';end if;
 used:=used+case when k in ('door','roof') then 1 else 2 end;end loop;
 end if;
 with placements as (select elem->>'key' as item,1 as qty from jsonb_array_elements(coalesce(p_design->'decorations','[]'::jsonb)) elem where elem->>'key' in ('treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') union all select case value when 'warm' then 'treeWarm' when 'multi' then 'treeMulti' when 'ice' then 'treeLightClassicIce' when 'icicles' then 'treeLightIcicleIce' else value end, case when key in ('door','roof') then 1 else 2 end from jsonb_each_text(coalesce(p_design->'houseLighting','{}'::jsonb))), totals as (select item,sum(qty) qty from placements group by item) select coalesce(sum(greatest(t.qty-coalesce(i.quantity,0),0)),0) into used from totals t left join elf_village_private.shop_inventory i on i.player_id=a and i.item='tree:'||t.item;
 if used>coalesce((select quantity from elf_village_private.shop_inventory where player_id=a and item='houseStrings'),0) then raise exception 'Not enough shared light strings';end if;
 insert into elf_village_private.cottages(player_id,design) values(a,p_design) on conflict(player_id) do update set design=excluded.design,updated_at=now();
 return p_design;
end $function$;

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
  select used+coalesce(sum(case when key in ('door','roof') then 1 else 2 end),0) into used from jsonb_each_text(coalesce(d->'houseLighting','{}'::jsonb)) where (case value when 'warm' then 'treeWarm' when 'multi' then 'treeMulti' when 'ice' then 'treeLightClassicIce' when 'icicles' then 'treeLightIcicleIce' else value end)=item_key;
 else
  -- Shared lighting stock is reserved for the cottage/tree placement system.
  return 0;
 end if;
 return greatest(0,q-used);
end $function$;

-- Workshop 20261215004843 companion_snow_care
-- Companion care only: leave elf splats, balances and award records intact.
create or replace function elf_admin_private.companion_snow(p_target uuid,p_clear boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor(); resident uuid; result jsonb;
begin
 if auth.uid() is null or a is null then raise exception 'Sign in required' using errcode='42501'; end if;
 select resident_id into resident from elf_village_private.companions where player_id=p_target;
 if resident is null then return '[]'::jsonb; end if;
 if p_clear then
  update elf_admin_private.winter_shots set wiped_at=now()
  where target=p_target and wiped_at is null and hit->>'part'='companion'
  and hit->>'companion_id'=resident::text and resolved_at<=statement_timestamp();
 end if;
 select coalesce(jsonb_agg(h.hit order by h.created_at),'[]'::jsonb) into result
 from (select hit,created_at from elf_admin_private.winter_shots
 where target=p_target and wiped_at is null and hit->>'part'='companion'
 and hit->>'companion_id'=resident::text order by created_at desc limit 60) h;
 return result;
end $$;
create or replace function public.elf_winter_companion_snow(p_target uuid,p_clear boolean default false)
returns jsonb language sql security invoker set search_path='' as $$
 select elf_admin_private.companion_snow(p_target,p_clear)
$$;
revoke execute on function elf_admin_private.companion_snow(uuid,boolean) from public,anon;
revoke execute on function public.elf_winter_companion_snow(uuid,boolean) from public,anon;
grant execute on function elf_admin_private.companion_snow(uuid,boolean) to authenticated;
grant execute on function public.elf_winter_companion_snow(uuid,boolean) to authenticated;

-- Humbug reports: repository patch, not in recorded Workshop migration history.
-- One-way reports; no player access to report rows or screenshots.
create table if not exists elf_admin_private.humbug_reports(
 id uuid primary key, player_id uuid not null, competitor_name text not null,
 created_at timestamptz not null default now(), message text not null check(char_length(message) between 5 and 2000),
 context jsonb not null default '{}'::jsonb check(octet_length(context::text)<=4096),
 screenshot text check(screenshot is null or (char_length(screenshot)<=400000 and screenshot like 'data:image/jpeg;base64,%')),
 status text not null default 'new' check(status in ('new','investigating','testing','fixed','resolved','dismissed')),
 updated_at timestamptz not null default now(), monitor_seen_at timestamptz
);
alter table elf_admin_private.humbug_reports enable row level security;
revoke all on elf_admin_private.humbug_reports from public, anon, authenticated;
create index if not exists humbug_reports_player_time on elf_admin_private.humbug_reports(player_id,created_at desc);
create index if not exists humbug_reports_monitor on elf_admin_private.humbug_reports(created_at) where monitor_seen_at is null;
create or replace function elf_admin_private.humbug_submit(p_id uuid,p_message text,p_context jsonb,p_screenshot text)
returns uuid language plpgsql security definer set search_path='' as $$
declare owner_id uuid; competitor text; n integer;
begin
 owner_id:=elf_admin_private.push_competitor();
 if auth.uid() is null or owner_id is null then raise exception 'Sign in to report a Humbug' using errcode='42501'; end if;
 select display_name into competitor from public.profiles where id=owner_id;
 if competitor is null then raise exception 'Competitor unavailable'; end if;
 if p_id is null or p_message is null or char_length(trim(p_message)) not between 5 and 2000 or p_context is null or jsonb_typeof(p_context)<>'object' or octet_length(p_context::text)>4096 then raise exception 'Invalid report'; end if;
 if p_screenshot is not null and (char_length(p_screenshot)>400000 or p_screenshot !~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$') then raise exception 'Invalid screenshot'; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner_id::text,13));
 if exists(select 1 from elf_admin_private.humbug_reports where id=p_id and player_id=owner_id) then return p_id; end if;
 select count(*) into n from elf_admin_private.humbug_reports where player_id=owner_id and created_at>now()-interval '1 hour';
 if n>=5 then raise exception 'Too many reports. Try again later.'; end if;
 select count(*) into n from elf_admin_private.humbug_reports where player_id=owner_id and created_at>now()-interval '24 hours';
 if n>=15 then raise exception 'Daily report limit reached'; end if;
 insert into elf_admin_private.humbug_reports(id,player_id,competitor_name,message,context,screenshot) values(p_id,owner_id,competitor,trim(p_message),p_context,p_screenshot);
 return p_id;
end$$;
create or replace function elf_admin_private.humbug_list()
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform elf_admin_private.require_admin();
 return coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at desc) from (select id,competitor_name,created_at,message,context,status,updated_at,(screenshot is not null) as has_screenshot from elf_admin_private.humbug_reports order by created_at desc limit 100) r),'[]'::jsonb);
end$$;
create or replace function elf_admin_private.humbug_image(p_id uuid)
returns text language plpgsql security definer set search_path='' as $$
begin perform elf_admin_private.require_admin();return (select screenshot from elf_admin_private.humbug_reports where id=p_id);end$$;
create or replace function elf_admin_private.humbug_status(p_id uuid,p_status text)
returns boolean language plpgsql security definer set search_path='' as $$
begin perform elf_admin_private.require_admin();if p_status is null or p_status not in ('new','investigating','testing','fixed','resolved','dismissed') then raise exception 'Invalid status';end if;
 update elf_admin_private.humbug_reports set status=p_status,updated_at=now() where id=p_id;return found;end$$;
create or replace function public.elf_humbug_submit(p_id uuid,p_message text,p_context jsonb,p_screenshot text) returns uuid language sql set search_path='' as $$select elf_admin_private.humbug_submit(p_id,p_message,p_context,p_screenshot)$$;
create or replace function public.elf_admin_humbug_list() returns jsonb language sql set search_path='' as $$select elf_admin_private.humbug_list()$$;
create or replace function public.elf_admin_humbug_image(p_id uuid) returns text language sql set search_path='' as $$select elf_admin_private.humbug_image(p_id)$$;
create or replace function public.elf_admin_humbug_status(p_id uuid,p_status text) returns boolean language sql set search_path='' as $$select elf_admin_private.humbug_status(p_id,p_status)$$;
revoke all on function elf_admin_private.humbug_submit(uuid,text,jsonb,text),elf_admin_private.humbug_list(),elf_admin_private.humbug_image(uuid),elf_admin_private.humbug_status(uuid,text),public.elf_humbug_submit(uuid,text,jsonb,text),public.elf_admin_humbug_list(),public.elf_admin_humbug_image(uuid),public.elf_admin_humbug_status(uuid,text) from public,anon,authenticated;
grant execute on function elf_admin_private.humbug_submit(uuid,text,jsonb,text),elf_admin_private.humbug_list(),elf_admin_private.humbug_image(uuid),elf_admin_private.humbug_status(uuid,text),public.elf_humbug_submit(uuid,text,jsonb,text),public.elf_admin_humbug_list(),public.elf_admin_humbug_image(uuid),public.elf_admin_humbug_status(uuid,text) to authenticated;

-- Workshop 20261215034058 admin_hq_v2_isolated
-- Admin HQ V2. Run only after the Village schema is installed.
-- No player data is migrated or copied. Each project owns its own records.
create table if not exists elf_admin_private.app_release_observations (
 player_id uuid not null references public.profiles(id) on delete cascade,
 session_id uuid not null,
 release text not null check (length(release) between 1 and 160),
 device_mode text not null check(device_mode in ('installed','browser')),
 seen_at timestamptz not null default now(),
 primary key(player_id,session_id)
);
alter table elf_admin_private.app_release_observations enable row level security;
revoke all on elf_admin_private.app_release_observations from public,anon,authenticated;
create index if not exists app_release_observations_seen on elf_admin_private.app_release_observations(player_id,seen_at desc);
create or replace function elf_admin_private.report_release(p_release text,p_mode text)
returns boolean language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid(); s uuid;
begin
 if a is null or auth.jwt()->>'session_id' is null then raise exception 'Sign in required' using errcode='42501'; end if;
 s:=(auth.jwt()->>'session_id')::uuid;
 if not exists(select 1 from auth.sessions x where x.id=s and x.user_id=a and (x.not_after is null or x.not_after>now())) or not exists(select 1 from public.profiles where id=a) then raise exception 'Session unavailable' using errcode='42501';end if;
 if p_release is null or length(p_release) not between 1 and 160 or p_release !~ '^[A-Za-z0-9._:+-]+$' or p_mode is null or p_mode not in ('installed','browser') then raise exception 'Invalid release'; end if;
 insert into elf_admin_private.app_release_observations(player_id,session_id,release,device_mode,seen_at) values(a,s,p_release,p_mode,now())
 on conflict(player_id,session_id) do update set release=excluded.release,device_mode=excluded.device_mode,seen_at=excluded.seen_at
 where app_release_observations.release is distinct from excluded.release or app_release_observations.device_mode is distinct from excluded.device_mode or app_release_observations.seen_at<now()-interval '4 minutes';
 return true;
end $$;
create or replace function public.elf_report_app_release(p_release text,p_mode text) returns boolean language sql security invoker set search_path='' as $$select elf_admin_private.report_release(p_release,p_mode)$$;
create or replace function elf_admin_private.hq_v2_profile(p_player uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform elf_admin_private.require_admin();
 if not exists(select 1 from public.profiles where id=p_player) then raise exception 'Competitor unavailable';end if;
 return jsonb_build_object(
 'avatar',(select avatar_config from public.profiles where id=p_player),
 'companion',(select jsonb_build_object('species',species,'appearance',appearance,'adopted_at',adopted_at) from elf_village_private.companions where player_id=p_player),
 'cottage',(select jsonb_build_object('design',design,'updated_at',updated_at) from elf_village_private.cottages where player_id=p_player),
 'inventory',coalesce((select jsonb_agg(jsonb_build_object('item',i.item,'quantity',i.quantity,'category',c.category) order by c.category,i.item) from elf_village_private.shop_inventory i join elf_village_private.shop_catalog c using(item) where i.player_id=p_player),'[]'::jsonb),
 'companion_wardrobe',coalesce((select jsonb_agg(jsonb_build_object('item',item,'purchased_at',purchased_at) order by item) from elf_village_private.wardrobe where player_id=p_player),'[]'::jsonb),
 'gifts',coalesce((select jsonb_agg(to_jsonb(g) order by g.created_at desc) from (select item,contents,cost,created_at,opened_at from elf_village_private.player_gifts where recipient=p_player order by created_at desc limit 50) g),'[]'::jsonb),
 'versions',coalesce((select jsonb_agg(to_jsonb(v) order by v.seen_at desc) from (select release,device_mode,seen_at from elf_admin_private.app_release_observations where player_id=p_player order by seen_at desc limit 30) v),'[]'::jsonb),
 'catalog',coalesce((select jsonb_agg(jsonb_build_object('item',item,'category',category,'reusable',reusable) order by category,item) from elf_village_private.shop_catalog where price>0 and (category<>'clothes' or split_part(item,':',4)<>'')),'[]'::jsonb)
 );
end $$;
create or replace function public.elf_admin_hq_v2_profile(p_player uuid) returns jsonb language sql security invoker set search_path='' as $$select elf_admin_private.hq_v2_profile(p_player)$$;
create or replace function elf_admin_private.hq_v2_versions()
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform elf_admin_private.require_admin();
 return coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'sessions',coalesce(v.sessions,'[]'::jsonb)) order by p.display_name) from public.profiles p left join lateral (select jsonb_agg(jsonb_build_object('release',x.release,'mode',x.device_mode,'seen_at',x.seen_at) order by x.seen_at desc) sessions from (select release,device_mode,seen_at from elf_admin_private.app_release_observations where player_id=p.id order by seen_at desc limit 30) x) v on true),'[]'::jsonb);
end $$;
create or replace function public.elf_admin_hq_v2_versions() returns jsonb language sql security invoker set search_path='' as $$select elf_admin_private.hq_v2_versions()$$;
create or replace function elf_admin_private.hq_v2_gift(p_player uuid,p_item text,p_qty integer,p_request uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.require_admin(); q jsonb; g elf_village_private.player_gifts%rowtype;
begin
 if p_player is null or p_player=a or p_request is null or p_item is null or length(p_item)>150 or p_qty is null or p_qty not between 1 and 20 then raise exception 'Invalid gift';end if;
 if not exists(select 1 from public.profiles where id=a) then raise exception 'Organiser profile unavailable';end if;
 perform pg_advisory_xact_lock(hashtextextended(least(a,p_player)::text,715));
 perform pg_advisory_xact_lock(hashtextextended(greatest(a,p_player)::text,715));
 select * into g from elf_village_private.player_gifts where id=p_request;
 if found then
   if g.sender is distinct from a or g.recipient is distinct from p_player or g.item is distinct from p_item or g.contents is distinct from jsonb_build_object(p_item,p_qty) or g.cost<>0 then raise exception 'Request already used';end if;
   return true;
 end if;
 -- Single item gifts only; use the same validation as the player gift system.
 if p_item like 'bundle:%' then raise exception 'Select individual items';end if;
 q:=elf_village_private.gift_quote(p_player,p_item,p_qty);
 insert into elf_village_private.player_gifts(id,sender,recipient,item,contents,cost) values(p_request,a,p_player,p_item,q->'contents',0);
 return true;
end $$;
create or replace function public.elf_admin_hq_v2_gift(p_player uuid,p_item text,p_qty integer,p_request uuid) returns boolean language sql security invoker set search_path='' as $$select elf_admin_private.hq_v2_gift(p_player,p_item,p_qty,p_request)$$;
revoke all on function elf_admin_private.report_release(text,text),elf_admin_private.hq_v2_profile(uuid),elf_admin_private.hq_v2_versions(),elf_admin_private.hq_v2_gift(uuid,text,integer,uuid),public.elf_report_app_release(text,text),public.elf_admin_hq_v2_profile(uuid),public.elf_admin_hq_v2_versions(),public.elf_admin_hq_v2_gift(uuid,text,integer,uuid) from public,anon,authenticated;
grant execute on function elf_admin_private.report_release(text,text),elf_admin_private.hq_v2_profile(uuid),elf_admin_private.hq_v2_versions(),elf_admin_private.hq_v2_gift(uuid,text,integer,uuid),public.elf_report_app_release(text,text),public.elf_admin_hq_v2_profile(uuid),public.elf_admin_hq_v2_versions(),public.elf_admin_hq_v2_gift(uuid,text,integer,uuid) to authenticated;

-- V7 award collections and village activity tracking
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
create function public.elf_village_award_action(p_kind text,p_action text,p_id uuid,p_target uuid default null) returns boolean language sql security definer set search_path='' as $$select elf_village_private.award_action(p_kind,p_action,p_id,p_target)$$;
revoke all on function elf_village_private.award_first(uuid,integer),elf_village_private.award_care_day(uuid),elf_village_private.award_spend(uuid,integer,boolean),elf_village_private.award_pet_style(jsonb),elf_village_private.award_cottage_style(jsonb,text),elf_village_private.award_snapshot(uuid,text),elf_village_private.award_cottage_firsts(uuid,jsonb),elf_village_private.award_cottage_trigger(),elf_village_private.award_pet_trigger(),elf_village_private.award_action(text,text,uuid,uuid),public.elf_village_award_action(text,text,uuid,uuid) from public,anon,authenticated;
grant execute on function public.elf_village_award_action(text,text,uuid,uuid) to authenticated;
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


-- Release verification: all intended new/updated functions must equal the audited Workshop definitions.
-- Workshop extension: nine additional personal award milestones
CREATE OR REPLACE FUNCTION elf_admin_private.winter_awards(a uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare m jsonb; begin
 insert into elf_admin_private.winter_placements(player_id,day,best_position) select a,day,position::integer from public.event_standings where player_id=a and position<=3 on conflict(player_id,day) do update set best_position=excluded.best_position where excluded.best_position<elf_admin_private.winter_placements.best_position;
 m:=elf_admin_private.winter_metrics(a)||elf_village_private.award_metrics(a);
 insert into elf_admin_private.winter_earned(player_id,collection,milestone)
 select a,c,n from (values ('events',array[5,10,15,20,24]),('fashion',array[1,3,5,10,15,20,25,30,40,50,75,100]),('practice',array[10,25,50,100,150,200]),('magnet',array[10,20,30,40,50,60,70,80,90,100,250,500]),('sniper',array[10,20,30,40,50,60,70,80,90,100,250,500]),('streak',array[3,5,7,14,20,24]),('podium',array[1,3,5,10,15]),('gold',array[1,3,5,10])) t(c,ns) cross join lateral unnest(ns) n where (m->>c)::integer>=n on conflict do nothing;
 insert into elf_admin_private.winter_earned(player_id,collection,milestone)
 select a,c,n from (values ('tree',array[5,15,30,50,100]),('house',array[5,15,30,50,100]),('social',array[10,25,50,100,250]),('spender',array[100,250,500,1000,2000]),('care',array[3,7,12,18,24]),('petfashion',array[5,15,30,50,100]),('explore',array[5,10,20,35,50])) t(c,ns) cross join lateral unnest(ns) n where (m->>c)::bigint>=n on conflict do nothing;
 insert into elf_admin_private.winter_earned(player_id,collection,milestone) select a,'firsts',value::integer from jsonb_array_elements_text(m->'firsts') where value::integer between 1 and 10 on conflict do nothing;
 return jsonb_build_object('metrics',m,'earned',coalesce((select jsonb_agg(jsonb_build_object('collection',collection,'milestone',milestone,'earned_at',earned_at,'shown_at',shown_at) order by collection,milestone) from elf_admin_private.winter_earned where player_id=a),'[]'::jsonb),'featured',(select jsonb_build_object('collection',collection,'milestone',milestone) from elf_admin_private.winter_featured where player_id=a));
end $function$
;

-- Companion name protection (Workshop verified trigger definitions).
-- Companion name protection, shared by adopted companions and Adoption Center residents.
-- No player data changes; existing names are audited separately.
create or replace function elf_village_private.validate_companion_name(p_name text)
returns text language plpgsql immutable set search_path=pg_catalog as $fn$
declare v_name text; v_check text; v_joined text;
begin
 v_name:=btrim(normalize(coalesce(p_name,''), NFKC));
 if char_length(v_name) not between 1 and 16 or v_name !~ '^[[:alnum:]]([[:alnum:] ._''’-]*[[:alnum:]])?$' then
  raise exception 'Choose a companion name of 1–16 characters using letters, numbers, spaces, apostrophes, dots, underscores or hyphens.' using errcode='22023';
 end if;
 v_check:=translate(lower(regexp_replace(normalize(v_name,NFKD),'[̀-ͯ]','','g')),'01345789аесорхуіјѕԁɡαεορτυχικνкмнвтпβμη','oieastbgaecopxyijsdgaeoptuxiknkmhbtnbmn');
 v_check:=regexp_replace(v_check,'[^a-z0-9]+',' ','g');
 v_joined:=regexp_replace(v_check,'[^a-z0-9]','','g');
 if v_check ~ '(^| )(fuck[a-z]*|fuk|fucc|shit[a-z]*|bitch[a-z]*|cunt[a-z]*|ass|asshole[a-z]*|arse|arsehole[a-z]*|wank[a-z]*|twat[a-z]*|dick|dickhead|cock|piss[a-z]*|bastard[a-z]*|slut[a-z]*|whore[a-z]*|nigg[a-z]*|fagg[a-z]*|retard[a-z]*|nazi[a-z]*|pedo[a-z]*|paedo[a-z]*|bollocks|prick|tosser|penis|vagina|porn[a-z]*|cum|jizz|rapist|rape|slag)( |$)' or v_joined ~ '(f+u+c+k+|motherf[a-z]*cker|s+h+i+t+|bitch|asshole|arsehole|dickhead|wanker|nigger|nigga|faggot|paedophile|pedophile|bollocks|retard|rapist)' or v_joined ~ '(^|[0-9])(cunt|twat|slut|whore|nazi|piss|porn|jizz)([a-z0-9]*$)|^(mr|mrs|miss|dr|sir|lord|lady)(cunt|twat|slut|whore|nazi|dick|cock|ass|arse|prick)[a-z0-9]*$|^(cunt|twat|slut|whore|nazi|piss|porn|jizz)[a-z0-9]*$|^(cock|dick|ass|arse|cum|prick)[0-9]*$'
 then raise exception 'Please choose a different companion name. Offensive or inappropriate names are not allowed.' using errcode='22023'; end if;
 return v_name;
end $fn$;
revoke all on function elf_village_private.validate_companion_name(text) from public,anon,authenticated;
create or replace function elf_village_private.guard_companion_name()
returns trigger language plpgsql set search_path=pg_catalog,elf_village_private as $fn$
begin
 if TG_OP='UPDATE' and new.appearance->'name' is not distinct from old.appearance->'name' then return new;end if;
 if jsonb_typeof(new.appearance->'name') is distinct from 'string' then raise exception 'Choose a companion name of 1–16 characters using letters, numbers, spaces, apostrophes, dots, underscores or hyphens.' using errcode='22023';end if;
 new.appearance:=jsonb_set(new.appearance,'{name}',to_jsonb(elf_village_private.validate_companion_name(new.appearance->>'name')),true);
 return new;
end $fn$;
revoke all on function elf_village_private.guard_companion_name() from public,anon,authenticated;
drop trigger if exists guard_companion_name on elf_village_private.companions;
create trigger guard_companion_name before insert or update of appearance on elf_village_private.companions for each row execute function elf_village_private.guard_companion_name();
drop trigger if exists guard_companion_name on elf_village_private.adoption_residents;
create trigger guard_companion_name before insert or update of appearance on elf_village_private.adoption_residents for each row execute function elf_village_private.guard_companion_name();


-- dec15-cottage-names
alter table elf_village_private.cottages add column if not exists cottage_name text;
CREATE OR REPLACE FUNCTION elf_village_private.validate_cottage_name(p_name text)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'pg_catalog'
AS $function$
declare v_name text; v_check text; v_joined text;
begin
 v_name:=btrim(normalize(coalesce(p_name,''), NFKC));
 if char_length(v_name) not between 1 and 28 or v_name !~ '^[[:alnum:]]([[:alnum:] ._''’-]*[[:alnum:]])?$' then
  raise exception 'Choose a cottage name of 1–28 characters using letters, numbers, spaces, apostrophes, dots, underscores or hyphens.' using errcode='22023';
 end if;
 v_check:=translate(lower(regexp_replace(normalize(v_name,NFKD),'[̀-ͯ]','','g')),'01345789аесорхуіјѕԁɡαεορτυχικνкмнвтпβμη','oieastbgaecopxyijsdgaeoptuxiknkmhbtnbmn');
 v_check:=regexp_replace(v_check,'[^a-z0-9]+',' ','g');
 v_joined:=regexp_replace(v_check,'[^a-z0-9]','','g');
 if v_check ~ '(^| )(fuck[a-z]*|fuk|fucc|shit[a-z]*|bitch[a-z]*|cunt[a-z]*|ass|asshole[a-z]*|arse|arsehole[a-z]*|wank[a-z]*|twat[a-z]*|dick|dickhead|cock|piss[a-z]*|bastard[a-z]*|slut[a-z]*|whore[a-z]*|nigg[a-z]*|fagg[a-z]*|retard[a-z]*|nazi[a-z]*|pedo[a-z]*|paedo[a-z]*|bollocks|prick|tosser|penis|vagina|porn[a-z]*|cum|jizz|rapist|rape|slag)( |$)' or v_joined ~ '(f+u+c+k+|motherf[a-z]*cker|s+h+i+t+|bitch|asshole|arsehole|dickhead|wanker|nigger|nigga|faggot|paedophile|pedophile|bollocks|retard|rapist)' or v_joined ~ '(^|[0-9])(cunt|twat|slut|whore|nazi|piss|porn|jizz)([a-z0-9]*$)|^(mr|mrs|miss|dr|sir|lord|lady)(cunt|twat|slut|whore|nazi|dick|cock|ass|arse|prick)[a-z0-9]*$|^(cunt|twat|slut|whore|nazi|piss|porn|jizz)[a-z0-9]*$|^(cock|dick|ass|arse|cum|prick)[0-9]*$'
 then raise exception 'Please choose a different cottage name. Offensive or inappropriate names are not allowed.' using errcode='22023'; end if;
 return v_name;
end $function$
;
revoke all on function elf_village_private.validate_cottage_name(text) from public,anon,authenticated;
create or replace function elf_village_private.guard_cottage_name() returns trigger language plpgsql set search_path=pg_catalog as $fn$
begin if new.cottage_name is not null then new.cottage_name:=elf_village_private.validate_cottage_name(new.cottage_name);end if;return new;end $fn$;
revoke all on function elf_village_private.guard_cottage_name() from public,anon,authenticated;
drop trigger if exists guard_cottage_name on elf_village_private.cottages;
create trigger guard_cottage_name before insert or update of cottage_name on elf_village_private.cottages for each row execute function elf_village_private.guard_cottage_name();
create or replace function public.elf_village_rename_cottage(p_name text) returns text language plpgsql security definer set search_path='' as $fn$
declare a uuid:=elf_admin_private.winter_actor();nm text;
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,715));
 if p_name is null or pg_catalog.btrim(p_name)='' then nm:=null;else nm:=elf_village_private.validate_cottage_name(p_name);end if;
 insert into elf_village_private.cottages(player_id,cottage_name) values(a,nm) on conflict(player_id) do update set cottage_name=excluded.cottage_name;
 return nm;
end $fn$;
revoke all on function public.elf_village_rename_cottage(text) from public,anon;
grant execute on function public.elf_village_rename_cottage(text) to authenticated;
CREATE OR REPLACE FUNCTION public.elf_village_directory()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();begin
 return jsonb_build_object('owner',a,'store',elf_village_private.store_state(a),'players',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'avatar',p.avatar_config,'cottage_name',c.cottage_name,'cottage',coalesce(c.design,'{}'::jsonb),'companion',case when pet.player_id is null then null else jsonb_build_object('species',pet.species,'appearance',pet.appearance) end) order by p.display_name) from public.profiles p left join elf_village_private.cottages c on c.player_id=p.id left join elf_village_private.companions pet on pet.player_id=p.id where elf_admin_private.moderation_state(p.id)->>'status'='active'),'[]'::jsonb));
end $function$
;


-- dec15-merchandise-expansion
-- Additive Workshop merchandise catalogue. Preserve every existing index and price.
alter table public.profiles drop constraint profiles_avatar_config_valid;
alter table public.profiles add constraint profiles_avatar_config_valid CHECK (((avatar_config IS NULL) OR ((jsonb_typeof(avatar_config) = 'object'::text) AND (avatar_config ?& ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) AND ((avatar_config - ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) = '{}'::jsonb) AND (jsonb_typeof((avatar_config -> 'skin'::text)) = 'number'::text) AND ((avatar_config ->> 'skin'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'face'::text)) = 'number'::text) AND ((avatar_config ->> 'face'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'hair'::text)) = 'number'::text) AND ((avatar_config ->> 'hair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text])) AND (jsonb_typeof((avatar_config -> 'hairColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hairColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'eyes'::text)) = 'number'::text) AND ((avatar_config ->> 'eyes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'eyeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'eyeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'mouth'::text)) = 'number'::text) AND ((avatar_config ->> 'mouth'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'hat'::text)) = 'number'::text) AND ((avatar_config ->> 'hat'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'hatColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hatColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'outfit'::text)) = 'number'::text) AND ((avatar_config ->> 'outfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text])) AND (jsonb_typeof((avatar_config -> 'outfitColor'::text)) = 'number'::text) AND ((avatar_config ->> 'outfitColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'eyewear'::text)) = 'number'::text) AND ((avatar_config ->> 'eyewear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text])) AND (jsonb_typeof((avatar_config -> 'facialHair'::text)) = 'number'::text) AND ((avatar_config ->> 'facialHair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'freckles'::text)) = 'number'::text) AND ((avatar_config ->> 'freckles'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'earrings'::text)) = 'number'::text) AND ((avatar_config ->> 'earrings'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text])) AND (jsonb_typeof((avatar_config -> 'held'::text)) = 'number'::text) AND ((avatar_config ->> 'held'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text])) AND (jsonb_typeof((avatar_config -> 'silhouette'::text)) = 'number'::text) AND ((avatar_config ->> 'silhouette'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lashes'::text)) = 'number'::text) AND ((avatar_config ->> 'lashes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lips'::text)) = 'number'::text) AND ((avatar_config ->> 'lips'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'fullOutfit'::text)) = 'number'::text) AND ((avatar_config ->> 'fullOutfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'fullColor'::text)) = 'number'::text) AND ((avatar_config ->> 'fullColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'bottomColor'::text)) = 'number'::text) AND ((avatar_config ->> 'bottomColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'shoeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'shoeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text])) AND (jsonb_typeof((avatar_config -> 'height'::text)) = 'number'::text) AND ((avatar_config ->> 'height'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'build'::text)) = 'number'::text) AND ((avatar_config ->> 'build'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'ear'::text)) = 'number'::text) AND ((avatar_config ->> 'ear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'trousers'::text)) = 'number'::text) AND ((avatar_config ->> 'trousers'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'boots'::text)) = 'number'::text) AND ((avatar_config ->> 'boots'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'bg'::text)) = 'number'::text) AND ((avatar_config ->> 'bg'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])))));
CREATE OR REPLACE FUNCTION public.elf_village_shop_equip(p_item text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();field text;val int;begin
 if not exists(select 1 from elf_village_private.shop_inventory i join elf_village_private.shop_catalog s using(item) where i.player_id=a and i.item=p_item and s.category='clothes' and split_part(s.item,':',4)<>'') then raise exception 'Item not owned';end if;
 field:=split_part(p_item,':',2);val:=split_part(p_item,':',3)::int;
 update public.profiles set avatar_config=coalesce(avatar_config,'{}'::jsonb)||jsonb_build_object(field,val)||case when field='held' then '{}'::jsonb else jsonb_build_object(elf_village_private.elf_colour_field(field),split_part(p_item,':',4)::int) end||case when field in ('outfit','trousers') then '{"fullOutfit":0}'::jsonb else '{}'::jsonb end where id=a;
 return elf_village_private.shop_state(a);
end $function$
;
CREATE OR REPLACE FUNCTION elf_village_private.check_elf_clothing_variant()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare f text; v text; c text; base text; begin
 if new.avatar_config is not distinct from old.avatar_config then return new;end if;
 foreach f in array array['hat','outfit','boots','trousers','held'] loop
  v:=new.avatar_config->>f;c:=coalesce(new.avatar_config->>elf_village_private.elf_colour_field(f),case when f='outfit' then '1' else '0' end);base:='clothing:'||f||':'||v;
  if exists(select 1 from elf_village_private.shop_catalog where item=base and category='clothes')
   and not exists(select 1 from elf_village_private.shop_inventory where player_id=new.id and item=base||':'||c)
   then raise exception 'You do not own that colour of this clothing item';end if;
 end loop;
 return new;
end $function$
;
CREATE OR REPLACE FUNCTION elf_village_private.companion_checkout_price(p_item text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select v.cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost)
 where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2)
 and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3))
 and p_item<>'neck:plain:red'
$function$
;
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
  select v.cost into cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost) where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2) and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3));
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
insert into elf_village_private.shop_catalog(item,price,category,reusable) values
('clothing:outfit:13',9,'clothes',true),
('clothing:outfit:13:0',9,'clothes',true),
('clothing:outfit:13:1',9,'clothes',true),
('clothing:outfit:13:2',9,'clothes',true),
('clothing:outfit:13:3',9,'clothes',true),
('clothing:outfit:13:4',9,'clothes',true),
('clothing:outfit:13:5',9,'clothes',true),
('clothing:outfit:13:6',9,'clothes',true),
('clothing:outfit:14',10,'clothes',true),
('clothing:outfit:14:0',10,'clothes',true),
('clothing:outfit:14:1',10,'clothes',true),
('clothing:outfit:14:2',10,'clothes',true),
('clothing:outfit:14:3',10,'clothes',true),
('clothing:outfit:14:4',10,'clothes',true),
('clothing:outfit:14:5',10,'clothes',true),
('clothing:outfit:14:6',10,'clothes',true),
('clothing:outfit:15',9,'clothes',true),
('clothing:outfit:15:0',9,'clothes',true),
('clothing:outfit:15:1',9,'clothes',true),
('clothing:outfit:15:2',9,'clothes',true),
('clothing:outfit:15:3',9,'clothes',true),
('clothing:outfit:15:4',9,'clothes',true),
('clothing:outfit:15:5',9,'clothes',true),
('clothing:outfit:15:6',9,'clothes',true),
('clothing:outfit:16',10,'clothes',true),
('clothing:outfit:16:0',10,'clothes',true),
('clothing:outfit:16:1',10,'clothes',true),
('clothing:outfit:16:2',10,'clothes',true),
('clothing:outfit:16:3',10,'clothes',true),
('clothing:outfit:16:4',10,'clothes',true),
('clothing:outfit:16:5',10,'clothes',true),
('clothing:outfit:16:6',10,'clothes',true),
('clothing:outfit:17',9,'clothes',true),
('clothing:outfit:17:0',9,'clothes',true),
('clothing:outfit:17:1',9,'clothes',true),
('clothing:outfit:17:2',9,'clothes',true),
('clothing:outfit:17:3',9,'clothes',true),
('clothing:outfit:17:4',9,'clothes',true),
('clothing:outfit:17:5',9,'clothes',true),
('clothing:outfit:17:6',9,'clothes',true),
('clothing:held:16',5,'clothes',true),
('clothing:held:16:0',5,'clothes',true),
('clothing:held:17',6,'clothes',true),
('clothing:held:17:0',6,'clothes',true),
('clothing:held:18',7,'clothes',true),
('clothing:held:18:0',7,'clothes',true),
('clothing:held:19',5,'clothes',true),
('clothing:held:19:0',5,'clothes',true),
('clothing:held:20',6,'clothes',true),
('clothing:held:20:0',6,'clothes',true),
('clothing:held:21',7,'clothes',true),
('clothing:held:21:0',7,'clothes',true),
('clothing:held:22',5,'clothes',true),
('clothing:held:22:0',5,'clothes',true),
('clothing:held:23',6,'clothes',true),
('clothing:held:23:0',6,'clothes',true)
on conflict(item) do nothing;


-- dec15-merchandise-premium
-- Workshop catalogue expansion, append-only style IDs.
alter table public.profiles drop constraint profiles_avatar_config_valid;
alter table public.profiles add constraint profiles_avatar_config_valid CHECK (((avatar_config IS NULL) OR ((jsonb_typeof(avatar_config) = 'object'::text) AND (avatar_config ?& ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) AND ((avatar_config - ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) = '{}'::jsonb) AND (jsonb_typeof((avatar_config -> 'skin'::text)) = 'number'::text) AND ((avatar_config ->> 'skin'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'face'::text)) = 'number'::text) AND ((avatar_config ->> 'face'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'hair'::text)) = 'number'::text) AND ((avatar_config ->> 'hair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text])) AND (jsonb_typeof((avatar_config -> 'hairColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hairColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'eyes'::text)) = 'number'::text) AND ((avatar_config ->> 'eyes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'eyeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'eyeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'mouth'::text)) = 'number'::text) AND ((avatar_config ->> 'mouth'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'hat'::text)) = 'number'::text) AND ((avatar_config ->> 'hat'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'hatColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hatColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'outfit'::text)) = 'number'::text) AND ((avatar_config ->> 'outfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text, '24'::text, '25'::text, '26'::text, '27'::text, '28'::text, '29'::text, '30'::text, '31'::text, '32'::text])) AND (jsonb_typeof((avatar_config -> 'outfitColor'::text)) = 'number'::text) AND ((avatar_config ->> 'outfitColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'eyewear'::text)) = 'number'::text) AND ((avatar_config ->> 'eyewear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text])) AND (jsonb_typeof((avatar_config -> 'facialHair'::text)) = 'number'::text) AND ((avatar_config ->> 'facialHair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'freckles'::text)) = 'number'::text) AND ((avatar_config ->> 'freckles'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'earrings'::text)) = 'number'::text) AND ((avatar_config ->> 'earrings'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text])) AND (jsonb_typeof((avatar_config -> 'held'::text)) = 'number'::text) AND ((avatar_config ->> 'held'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text, '24'::text, '25'::text, '26'::text, '27'::text, '28'::text, '29'::text, '30'::text, '31'::text, '32'::text, '33'::text, '34'::text, '35'::text, '36'::text, '37'::text, '38'::text])) AND (jsonb_typeof((avatar_config -> 'silhouette'::text)) = 'number'::text) AND ((avatar_config ->> 'silhouette'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lashes'::text)) = 'number'::text) AND ((avatar_config ->> 'lashes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lips'::text)) = 'number'::text) AND ((avatar_config ->> 'lips'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'fullOutfit'::text)) = 'number'::text) AND ((avatar_config ->> 'fullOutfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'fullColor'::text)) = 'number'::text) AND ((avatar_config ->> 'fullColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'bottomColor'::text)) = 'number'::text) AND ((avatar_config ->> 'bottomColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'shoeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'shoeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text])) AND (jsonb_typeof((avatar_config -> 'height'::text)) = 'number'::text) AND ((avatar_config ->> 'height'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'build'::text)) = 'number'::text) AND ((avatar_config ->> 'build'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'ear'::text)) = 'number'::text) AND ((avatar_config ->> 'ear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'trousers'::text)) = 'number'::text) AND ((avatar_config ->> 'trousers'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'boots'::text)) = 'number'::text) AND ((avatar_config ->> 'boots'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'bg'::text)) = 'number'::text) AND ((avatar_config ->> 'bg'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])))));
CREATE OR REPLACE FUNCTION public.elf_village_save_cottage(p_design jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;d jsonb;pt jsonb;points jsonb;rec record;n integer;used integer:=0;style text;keyname text;lastx numeric;lasty numeric;len numeric;x numeric;y numeric;point_index integer;breaks jsonb;break_index integer;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if p_design is null or jsonb_typeof(p_design)<>'object' or octet_length(p_design::text)>300000 then raise exception 'Invalid cottage';end if;
 for k,v in select key,value from jsonb_each_text(p_design - 'decorations' - 'houseStyles' - 'houseLighting') loop
 if not ((k='treeStyle' and v in ('frosted','fir','spruce','golden','snow')) or (k='roof' and v in ('0','1','2','3')) or (k='wall' and v in ('0','1','2','3','4')) or (k='door' and v in ('0','1','2','3')) or (k='wallStyle' and v in ('plain','panels','vertical','brick','stone','logs','planks','shingles'))) then raise exception 'Invalid cottage setting';end if;end loop;
 if p_design?'decorations' then
 if jsonb_typeof(p_design->'decorations')<>'array' or jsonb_array_length(p_design->'decorations')>500 then raise exception 'Invalid decorations';end if;
 for rec in select elem->>'key' as item,count(*) as qty from jsonb_array_elements(p_design->'decorations') elem group by 1 loop
 if rec.item not in ('treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') and not exists(select 1 from elf_village_private.shop_inventory i join elf_village_private.shop_catalog c using(item) where i.player_id=a and i.item='tree:'||rec.item and c.category='tree' and i.quantity>=rec.qty) then raise exception 'Decoration not owned';end if;end loop;
 if (select count(*) from jsonb_array_elements(p_design->'decorations') as elem(value) where elem.value->>'key' in ('star','bow','fairy','angel','starRed','starBlue','starPink','starGreen','starSilver','starPurple','bowGold','bowBlue','bowPink','bowGreen','bowSilver','bowPurple','fairyRed','fairyGold','fairyBlue','fairyPink','fairyGreen','fairySilver','angelRed','angelGold','angelBlue','angelPink','angelGreen','angelSilver','angelPurple','topperCrystalGold','topperCrystalSilver','topperCrystalRed','topperCrystalGreen','topperCrystalBlue','topperCrystalPink','topperCrystalPurple','topperBurstGold','topperBurstSilver','topperBurstRed','topperBurstGreen','topperBurstBlue','topperBurstPink','topperBurstPurple','topperCrownGold','topperCrownSilver','topperCrownRed','topperCrownGreen','topperCrownBlue','topperCrownPink','topperCrownPurple','topperDoveGold','topperDoveSilver','topperDoveRed','topperDoveGreen','topperDoveBlue','topperDovePink','topperDovePurple','topperBellGold','topperBellSilver','topperBellRed','topperBellGreen','topperBellBlue','topperBellPink','topperBellPurple','topperSnowmanGold','topperSnowmanSilver','topperSnowmanRed','topperSnowmanGreen','topperSnowmanBlue','topperSnowmanPink','topperSnowmanPurple','topperNutcrackerGold','topperNutcrackerSilver','topperNutcrackerRed','topperNutcrackerGreen','topperNutcrackerBlue','topperNutcrackerPink','topperNutcrackerPurple','topperFinialGold','topperFinialSilver','topperFinialRed','topperFinialGreen','topperFinialBlue','topperFinialPink','topperFinialPurple'))>1 then raise exception 'Only one tree topper';end if;
 for d in select value from jsonb_array_elements(p_design->'decorations') loop
 if d->>'key' in ('treeWarm','treeMulti','tinselGold','tinselSilver','tinselRed','tinselGreen','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce','garlandPearlGold','garlandPearlSilver','garlandPearlRed','garlandPearlGreen','garlandRibbonGold','garlandRibbonSilver','garlandRibbonRed','garlandRibbonGreen','garlandCranberryGold','garlandCranberrySilver','garlandCranberryRed','garlandCranberryGreen') then
 points:=d->'points';if jsonb_typeof(points) is distinct from 'array' or jsonb_array_length(points) not between 2 and 600 then raise exception 'Invalid strand';end if;
 breaks:=coalesce(d->'breaks','[]'::jsonb);if jsonb_typeof(breaks)<>'array' or jsonb_array_length(breaks)>300 then raise exception 'Invalid strand breaks';end if;
 for break_index in select (value#>>'{}')::integer from jsonb_array_elements(breaks) loop if break_index<2 or break_index>jsonb_array_length(points)-2 or not (breaks @> to_jsonb(array[break_index])) or breaks @> to_jsonb(array[break_index-1]) then raise exception 'Invalid strand break';end if;end loop;
 lastx:=null;lasty:=null;len:=0;point_index:=0;
 for pt in select value from jsonb_array_elements(points) loop
 if jsonb_typeof(pt->'x') is distinct from 'number' or jsonb_typeof(pt->'y') is distinct from 'number' then raise exception 'Invalid strand point';end if;
 x:=(pt->>'x')::numeric;y:=(pt->>'y')::numeric;if x not between 226 and 382 or y not between 136 and 325 then raise exception 'Outside tree';end if;
 if lastx is not null and not (breaks @> to_jsonb(array[point_index])) then len:=len+sqrt((x-lastx)^2+(y-lasty)^2);end if;lastx:=x;lasty:=y;point_index:=point_index+1;
 end loop;
 if len not between .1 and 301 then raise exception 'Invalid strand length';end if;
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
 if k not in ('eaves','roof','windows','edges','door') or v not in ('warm','multi','ice','icicles','redgreen','treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') then raise exception 'Invalid lighting position';end if;
 used:=used+case when k in ('door','roof') then 1 else 2 end;end loop;
 end if;
 with placements as (select elem->>'key' as item,1 as qty from jsonb_array_elements(coalesce(p_design->'decorations','[]'::jsonb)) elem where elem->>'key' in ('treeWarm','treeMulti','treeLightClassicRed','treeLightClassicGreen','treeLightClassicBlue','treeLightClassicPink','treeLightClassicIce','treeLightStarWarm','treeLightStarMulti','treeLightStarRed','treeLightStarGreen','treeLightStarBlue','treeLightStarPink','treeLightStarIce','treeLightIcicleWarm','treeLightIcicleMulti','treeLightIcicleRed','treeLightIcicleGreen','treeLightIcicleBlue','treeLightIciclePink','treeLightIcicleIce') union all select case value when 'warm' then 'treeWarm' when 'multi' then 'treeMulti' when 'ice' then 'treeLightClassicIce' when 'icicles' then 'treeLightIcicleIce' else value end, case when key in ('door','roof') then 1 else 2 end from jsonb_each_text(coalesce(p_design->'houseLighting','{}'::jsonb))), totals as (select item,sum(qty) qty from placements group by item) select coalesce(sum(greatest(t.qty-coalesce(i.quantity,0),0)),0) into used from totals t left join elf_village_private.shop_inventory i on i.player_id=a and i.item='tree:'||t.item;
 if used>coalesce((select quantity from elf_village_private.shop_inventory where player_id=a and item='houseStrings'),0) then raise exception 'Not enough shared light strings';end if;
 insert into elf_village_private.cottages(player_id,design) values(a,p_design) on conflict(player_id) do update set design=excluded.design,updated_at=now();
 return p_design;
end $function$
;
CREATE OR REPLACE FUNCTION elf_village_private.companion_checkout_price(p_item text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select v.cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('neck:heart',6),('neck:moon',6),('neck:snowflake',7),('neck:medal',7),('neck:bandana',8),('neck:hollyTag',7),('neck:pawTag',6),('neck:candyTag',6),('neck:giftTag',7),('neck:treeTag',7),('neck:bellDuo',8),('neck:crystalTag',8),('neck:gemTag',8),('neck:cookieTag',7),('neck:ribbonTag',8),('neck:flowerTag',7),('neck:crownTag',8),('neck:compassTag',8),('neck:knitScarf',9),('neck:tartanBandana',9),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost)
 where v.item=split_part(p_item,':',1)||':'||split_part(p_item,':',2)
 and p_item=elf_village_private.companion_variant(split_part(p_item,':',1),split_part(p_item,':',2),split_part(p_item,':',3))
 and p_item<>'neck:plain:red'
$function$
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
end $function$
;
insert into elf_village_private.shop_catalog(item,price,category,reusable) values
('clothing:outfit:18',9,'clothes',true),
('clothing:outfit:18:0',9,'clothes',true),
('clothing:outfit:18:1',9,'clothes',true),
('clothing:outfit:18:2',9,'clothes',true),
('clothing:outfit:18:3',9,'clothes',true),
('clothing:outfit:18:4',9,'clothes',true),
('clothing:outfit:18:5',9,'clothes',true),
('clothing:outfit:18:6',9,'clothes',true),
('clothing:outfit:19',10,'clothes',true),
('clothing:outfit:19:0',10,'clothes',true),
('clothing:outfit:19:1',10,'clothes',true),
('clothing:outfit:19:2',10,'clothes',true),
('clothing:outfit:19:3',10,'clothes',true),
('clothing:outfit:19:4',10,'clothes',true),
('clothing:outfit:19:5',10,'clothes',true),
('clothing:outfit:19:6',10,'clothes',true),
('clothing:outfit:20',11,'clothes',true),
('clothing:outfit:20:0',11,'clothes',true),
('clothing:outfit:20:1',11,'clothes',true),
('clothing:outfit:20:2',11,'clothes',true),
('clothing:outfit:20:3',11,'clothes',true),
('clothing:outfit:20:4',11,'clothes',true),
('clothing:outfit:20:5',11,'clothes',true),
('clothing:outfit:20:6',11,'clothes',true),
('clothing:outfit:21',9,'clothes',true),
('clothing:outfit:21:0',9,'clothes',true),
('clothing:outfit:21:1',9,'clothes',true),
('clothing:outfit:21:2',9,'clothes',true),
('clothing:outfit:21:3',9,'clothes',true),
('clothing:outfit:21:4',9,'clothes',true),
('clothing:outfit:21:5',9,'clothes',true),
('clothing:outfit:21:6',9,'clothes',true),
('clothing:outfit:22',10,'clothes',true),
('clothing:outfit:22:0',10,'clothes',true),
('clothing:outfit:22:1',10,'clothes',true),
('clothing:outfit:22:2',10,'clothes',true),
('clothing:outfit:22:3',10,'clothes',true),
('clothing:outfit:22:4',10,'clothes',true),
('clothing:outfit:22:5',10,'clothes',true),
('clothing:outfit:22:6',10,'clothes',true),
('clothing:outfit:23',11,'clothes',true),
('clothing:outfit:23:0',11,'clothes',true),
('clothing:outfit:23:1',11,'clothes',true),
('clothing:outfit:23:2',11,'clothes',true),
('clothing:outfit:23:3',11,'clothes',true),
('clothing:outfit:23:4',11,'clothes',true),
('clothing:outfit:23:5',11,'clothes',true),
('clothing:outfit:23:6',11,'clothes',true),
('clothing:outfit:24',9,'clothes',true),
('clothing:outfit:24:0',9,'clothes',true),
('clothing:outfit:24:1',9,'clothes',true),
('clothing:outfit:24:2',9,'clothes',true),
('clothing:outfit:24:3',9,'clothes',true),
('clothing:outfit:24:4',9,'clothes',true),
('clothing:outfit:24:5',9,'clothes',true),
('clothing:outfit:24:6',9,'clothes',true),
('clothing:outfit:25',10,'clothes',true),
('clothing:outfit:25:0',10,'clothes',true),
('clothing:outfit:25:1',10,'clothes',true),
('clothing:outfit:25:2',10,'clothes',true),
('clothing:outfit:25:3',10,'clothes',true),
('clothing:outfit:25:4',10,'clothes',true),
('clothing:outfit:25:5',10,'clothes',true),
('clothing:outfit:25:6',10,'clothes',true),
('clothing:outfit:26',11,'clothes',true),
('clothing:outfit:26:0',11,'clothes',true),
('clothing:outfit:26:1',11,'clothes',true),
('clothing:outfit:26:2',11,'clothes',true),
('clothing:outfit:26:3',11,'clothes',true),
('clothing:outfit:26:4',11,'clothes',true),
('clothing:outfit:26:5',11,'clothes',true),
('clothing:outfit:26:6',11,'clothes',true),
('clothing:outfit:27',9,'clothes',true),
('clothing:outfit:27:0',9,'clothes',true),
('clothing:outfit:27:1',9,'clothes',true),
('clothing:outfit:27:2',9,'clothes',true),
('clothing:outfit:27:3',9,'clothes',true),
('clothing:outfit:27:4',9,'clothes',true),
('clothing:outfit:27:5',9,'clothes',true),
('clothing:outfit:27:6',9,'clothes',true),
('clothing:outfit:28',10,'clothes',true),
('clothing:outfit:28:0',10,'clothes',true),
('clothing:outfit:28:1',10,'clothes',true),
('clothing:outfit:28:2',10,'clothes',true),
('clothing:outfit:28:3',10,'clothes',true),
('clothing:outfit:28:4',10,'clothes',true),
('clothing:outfit:28:5',10,'clothes',true),
('clothing:outfit:28:6',10,'clothes',true),
('clothing:outfit:29',11,'clothes',true),
('clothing:outfit:29:0',11,'clothes',true),
('clothing:outfit:29:1',11,'clothes',true),
('clothing:outfit:29:2',11,'clothes',true),
('clothing:outfit:29:3',11,'clothes',true),
('clothing:outfit:29:4',11,'clothes',true),
('clothing:outfit:29:5',11,'clothes',true),
('clothing:outfit:29:6',11,'clothes',true),
('clothing:outfit:30',9,'clothes',true),
('clothing:outfit:30:0',9,'clothes',true),
('clothing:outfit:30:1',9,'clothes',true),
('clothing:outfit:30:2',9,'clothes',true),
('clothing:outfit:30:3',9,'clothes',true),
('clothing:outfit:30:4',9,'clothes',true),
('clothing:outfit:30:5',9,'clothes',true),
('clothing:outfit:30:6',9,'clothes',true),
('clothing:outfit:31',10,'clothes',true),
('clothing:outfit:31:0',10,'clothes',true),
('clothing:outfit:31:1',10,'clothes',true),
('clothing:outfit:31:2',10,'clothes',true),
('clothing:outfit:31:3',10,'clothes',true),
('clothing:outfit:31:4',10,'clothes',true),
('clothing:outfit:31:5',10,'clothes',true),
('clothing:outfit:31:6',10,'clothes',true),
('clothing:outfit:32',11,'clothes',true),
('clothing:outfit:32:0',11,'clothes',true),
('clothing:outfit:32:1',11,'clothes',true),
('clothing:outfit:32:2',11,'clothes',true),
('clothing:outfit:32:3',11,'clothes',true),
('clothing:outfit:32:4',11,'clothes',true),
('clothing:outfit:32:5',11,'clothes',true),
('clothing:outfit:32:6',11,'clothes',true),
('clothing:held:24',5,'clothes',true),
('clothing:held:24:0',5,'clothes',true),
('clothing:held:25',6,'clothes',true),
('clothing:held:25:0',6,'clothes',true),
('clothing:held:26',7,'clothes',true),
('clothing:held:26:0',7,'clothes',true),
('clothing:held:27',8,'clothes',true),
('clothing:held:27:0',8,'clothes',true),
('clothing:held:28',5,'clothes',true),
('clothing:held:28:0',5,'clothes',true),
('clothing:held:29',6,'clothes',true),
('clothing:held:29:0',6,'clothes',true),
('clothing:held:30',7,'clothes',true),
('clothing:held:30:0',7,'clothes',true),
('clothing:held:31',8,'clothes',true),
('clothing:held:31:0',8,'clothes',true),
('clothing:held:32',5,'clothes',true),
('clothing:held:32:0',5,'clothes',true),
('clothing:held:33',6,'clothes',true),
('clothing:held:33:0',6,'clothes',true),
('clothing:held:34',7,'clothes',true),
('clothing:held:34:0',7,'clothes',true),
('clothing:held:35',8,'clothes',true),
('clothing:held:35:0',8,'clothes',true),
('clothing:held:36',5,'clothes',true),
('clothing:held:36:0',5,'clothes',true),
('clothing:held:37',6,'clothes',true),
('clothing:held:37:0',6,'clothes',true),
('clothing:held:38',7,'clothes',true),
('clothing:held:38:0',7,'clothes',true),
('tree:topperCrystalGold',4,'tree',false),
('tree:topperCrystalSilver',4,'tree',false),
('tree:topperCrystalRed',4,'tree',false),
('tree:topperCrystalGreen',4,'tree',false),
('tree:topperCrystalBlue',4,'tree',false),
('tree:topperCrystalPink',4,'tree',false),
('tree:topperCrystalPurple',4,'tree',false),
('tree:topperBurstGold',4,'tree',false),
('tree:topperBurstSilver',4,'tree',false),
('tree:topperBurstRed',4,'tree',false),
('tree:topperBurstGreen',4,'tree',false),
('tree:topperBurstBlue',4,'tree',false),
('tree:topperBurstPink',4,'tree',false),
('tree:topperBurstPurple',4,'tree',false),
('tree:topperCrownGold',4,'tree',false),
('tree:topperCrownSilver',4,'tree',false),
('tree:topperCrownRed',4,'tree',false),
('tree:topperCrownGreen',4,'tree',false),
('tree:topperCrownBlue',4,'tree',false),
('tree:topperCrownPink',4,'tree',false),
('tree:topperCrownPurple',4,'tree',false),
('tree:topperDoveGold',4,'tree',false),
('tree:topperDoveSilver',4,'tree',false),
('tree:topperDoveRed',4,'tree',false),
('tree:topperDoveGreen',4,'tree',false),
('tree:topperDoveBlue',4,'tree',false),
('tree:topperDovePink',4,'tree',false),
('tree:topperDovePurple',4,'tree',false),
('tree:topperBellGold',4,'tree',false),
('tree:topperBellSilver',4,'tree',false),
('tree:topperBellRed',4,'tree',false),
('tree:topperBellGreen',4,'tree',false),
('tree:topperBellBlue',4,'tree',false),
('tree:topperBellPink',4,'tree',false),
('tree:topperBellPurple',4,'tree',false),
('tree:topperSnowmanGold',4,'tree',false),
('tree:topperSnowmanSilver',4,'tree',false),
('tree:topperSnowmanRed',4,'tree',false),
('tree:topperSnowmanGreen',4,'tree',false),
('tree:topperSnowmanBlue',4,'tree',false),
('tree:topperSnowmanPink',4,'tree',false),
('tree:topperSnowmanPurple',4,'tree',false),
('tree:topperNutcrackerGold',4,'tree',false),
('tree:topperNutcrackerSilver',4,'tree',false),
('tree:topperNutcrackerRed',4,'tree',false),
('tree:topperNutcrackerGreen',4,'tree',false),
('tree:topperNutcrackerBlue',4,'tree',false),
('tree:topperNutcrackerPink',4,'tree',false),
('tree:topperNutcrackerPurple',4,'tree',false),
('tree:topperFinialGold',4,'tree',false),
('tree:topperFinialSilver',4,'tree',false),
('tree:topperFinialRed',4,'tree',false),
('tree:topperFinialGreen',4,'tree',false),
('tree:topperFinialBlue',4,'tree',false),
('tree:topperFinialPink',4,'tree',false),
('tree:topperFinialPurple',4,'tree',false)
on conflict(item) do nothing;

-- Final hourly adoption parity: preserve adopted residents and unique names.
-- Rotate on first access each UTC hour. UK hour boundaries coincide year round.
alter table elf_village_private.adoption_calendar add column if not exists rotation_hour timestamptz;

CREATE OR REPLACE FUNCTION elf_village_private.refill_adoptions()
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare slot timestamptz; n int; i int; s text; c text[]; e text[]:=array['natural','blue','brown','green','amber','grey','violet']; sizes text[]:=array['mini','small','regular','large','giant']; textures text[]; eye text; eye2 text; nm text; names text[]:=array['Flurry','Mistletoe','Pippin','Biscuit','Snowdrop','Juniper','Frost','Cocoa','Sprout','Twinkle','Pebble','Holly','Waffle','Noodle','Mochi','Cloud','Pudding','Crumpet','Pepper','Marshmallow']; species_list text[]:=array['husky','deer','penguin','fox','polar','owl','hare'];
begin
 perform pg_advisory_xact_lock(715,1);
 slot:=date_trunc('hour',clock_timestamp(),'UTC');
 if not exists(select 1 from elf_village_private.adoption_calendar where singleton and rotation_hour=slot) then
  delete from elf_village_private.adoption_residents r
   where not exists(select 1 from elf_village_private.companions c where c.resident_id=r.id);
  insert into elf_village_private.adoption_calendar(singleton,refreshed_on,rotation_hour)
   values(true,(slot at time zone 'Europe/London')::date,slot)
   on conflict(singleton) do update set refreshed_on=excluded.refreshed_on,rotation_hour=excluded.rotation_hour;
 end if;
 select greatest(0,10-count(*))::int into n from elf_village_private.adoption_residents r where not exists(select 1 from elf_village_private.companions o where o.resident_id=r.id);
 if n=0 then return;end if;
 for i in 1..n loop
  -- Prioritise species absent from the current selection before adding duplicates.
  select kind into s from unnest(species_list) as choices(kind)
   where not exists(select 1 from elf_village_private.adoption_residents r
    where r.species=kind and not exists(select 1 from elf_village_private.companions c where c.resident_id=r.id))
   order by random() limit 1;
  if s is null then s:=species_list[1+floor(random()*7)::int];end if;
  c:=case s when 'husky' then array['snow','ginger','charcoal','cream'] when 'deer' then array['chestnut','golden','snow','dark'] when 'penguin' then array['midnight','slate','cocoa','iceblue'] when 'fox' then array['silver','ginger','charcoal','cream'] when 'polar' then array['snow','cream','silver','cocoa'] when 'owl' then array['snow','silver','tawny','dusky'] else array['silver','cream','brown','charcoal'] end;
  textures:=case when s in ('owl','penguin') then array['natural','neat','fluffy'] else array['natural','neat','fluffy','shaggy'] end;
  eye:=e[1+floor(random()*7)::int];eye2:=case when random()<.18 then e[1+floor(random()*7)::int] else eye end;
  select candidate into nm from unnest(names || array['Bramble','Tinsel','Cinnamon','Maple','Puddle','Pickle','Toffee','Poppy','Fig','Pip','Clover','Robin','Chester','Nutmeg','Fable','Buttons','Smudge','Bumble','Truffle','Bean','Finch','Crispin','Patches','Puffin','Teddy','Skye','Bubbles','Hazel','Doodle','Muffin','Socks','Aspen','Whisper','Fern','Pancake','Dumpling','Oreo','Rolo','Fudge','Taffy','Nugget','Pesto','Porridge','Treacle','Pecan','Caramel','Tundra','Glacier','Sable','Puck','Nimbus','Solstice','Hush','Comet','Wren','Flicker','Ivy','Sorrel','Acorn','Birch']) candidate where not exists(select 1 from elf_village_private.adoption_residents r where lower(r.appearance->>'name')=lower(candidate)) order by random() limit 1;
  if nm is null then loop nm:='Flurry-'||substr(replace(gen_random_uuid()::text,'-',''),1,6); exit when not exists(select 1 from elf_village_private.adoption_residents r where lower(r.appearance->>'name')=lower(nm)); end loop; end if;
  insert into elf_village_private.adoption_residents(species,appearance) values(s,jsonb_build_object('name',nm,'size',sizes[1+floor(random()*5)::int],'coat',c[1+floor(random()*4)::int],'texture',textures[1+floor(random()*array_length(textures,1))::int],'eyeMode',case when eye=eye2 then 'both' else 'individual' end,'eyeL',eye,'eyeR',eye2,'lashes',case when random()<.35 then 'on' else 'off' end,'ears',(array['small','regular','large'])[1+floor(random()*3)::int],'neck','none','dress','none','eyewear','none','bodywear','none'));
 end loop;
end $function$
;

CREATE TEMP TABLE elf_release_expected (name text PRIMARY KEY, hash text NOT NULL) ON COMMIT DROP;
INSERT INTO elf_release_expected VALUES
('elf_village_private.guard_companion_name()','1d294f02718526bc678f7a800ce4aadc'),
('elf_village_private.validate_companion_name(p_name text)','b6e0e264ca7ccf5a94ccac6f736cd209'),
('elf_admin_private.companion_snow(p_target uuid, p_clear boolean)','1407b41657f3b25168049b1468acf775'),
('elf_admin_private.fashion_editor(p_visit uuid, p_finish boolean)','157ad5c21a7902ccc18332cf9d2c9662'),
('elf_admin_private.hq_v2_gift(p_player uuid, p_item text, p_qty integer, p_request uuid)','25d54c0fe77ac6b5e48bc03e6b307413'),
('elf_admin_private.hq_v2_profile(p_player uuid)','6e7bc6d59326fec826e0fdc17e7d3604'),
('elf_admin_private.hq_v2_versions()','c8f955b7b6c7363b27d803464f452966'),
('elf_admin_private.humbug_image(p_id uuid)','e941bc9dbb8f5dfcbafc54bc131c88eb'),
('elf_admin_private.humbug_list()','c79e9d1ac72a3e4d45b4806675d71539'),
('elf_admin_private.humbug_status(p_id uuid, p_status text)','81fc1aea4eb8fe097b77ef115837a762'),
('elf_admin_private.humbug_submit(p_id uuid, p_message text, p_context jsonb, p_screenshot text)','8371d0b4b1db7579fdfbc383d7758606'),
('elf_admin_private.report_release(p_release text, p_mode text)','c7b83e73676cb114133ec43d164049a8'),
('elf_admin_private.winter_outfit_trigger()','650994ae43c13aaa67cd4300bec446c3'),
('elf_admin_private.winter_resolve(p_id uuid, p_hit jsonb)','23e10ebe7ba34eb382242d34793b96ee'),
('elf_admin_private.winter_sync()','7d6cba7ad73ec1753174b9dc23d8a2ec'),
('elf_village_private.check_elf_clothing_variant()', '2b97c083485e6bcb9706d5a1e9ff6e6a'),
('elf_village_private.companion_checkout_price(p_item text)', 'e77199a21692264046da9a39f6e97f6d'),
('elf_village_private.companion_item_colour_field(p text)','d32a7dfaa9eddb219014d0b7aefa8ff2'),
('elf_village_private.companion_variant(p text, v text, c text)','8ca85195c9da4d9404affb4ef2dfed69'),
('elf_village_private.elf_colour_field(p text)','e361d736c69c8fffebfb4c650ec52423'),
('elf_village_private.gift_owned_available(a uuid, p_item text)', '17c37b2f171a7c99562f7df8fa68996d'),
('elf_village_private.gift_quote(a uuid, p_item text, p_qty integer)','c78f93c78db7b0e72d73cfb8290d9827'),
('elf_village_private.grant_starter_collar()','549b020da1616b98e5a76df055b19cb8'),
('elf_village_private.grant_starter_decorations(a uuid)','4c03b19a8f20c758d5f3624935dc7da7'),
('elf_village_private.refill_adoptions()','3af9192e1aa69a17bcc3122e4ff7784d'),
('elf_village_private.shop_state(a uuid)','8ffd11f0769ede660ee9c4ed2f831ead'),
('elf_village_private.store_state(a uuid)','33b8f55bfb550b97973b62b422e1b4bd'),
('public.elf_admin_hq_v2_gift(p_player uuid, p_item text, p_qty integer, p_request uuid)','7cff2d0e3fb8b05d2bae4d4b6efd34c9'),
('public.elf_admin_hq_v2_profile(p_player uuid)','71630630e758cb3a94057fab9f4081b7'),
('public.elf_admin_hq_v2_versions()','3d9a6c6fbb47e9d82639ad7129ee8f4b'),
('public.elf_admin_humbug_image(p_id uuid)','056486e032222df365f80da14df520c0'),
('public.elf_admin_humbug_list()','f7746ae572b078cbfb84b5fd23689577'),
('public.elf_admin_humbug_status(p_id uuid, p_status text)','3f6a568dcc7b81df1aeafad96ef3b702'),
('public.elf_fashion_editor(p_visit uuid, p_finish boolean)','14bc957864f7014c9abdf976d2bb4503'),
('public.elf_humbug_submit(p_id uuid, p_message text, p_context jsonb, p_screenshot text)','a71693ac79b4547acd129c89512abbc5'),
('public.elf_report_app_release(p_release text, p_mode text)','4ce25981fae53cdd85859d0af15ef604'),
('public.elf_village_checkout(p_items jsonb, p_request uuid)', 'dfd6e635c38d6e3d7a0170415c7172e0'),
('public.elf_village_directory()', '87f537107f471e495b6463ab88487bcd'),
('public.elf_village_gift_ack(p_ids uuid[])','abb0ea378a41946afda671f15b9d7d9f'),
('public.elf_village_gift_inbox()','f586b2e1b3940261cde6ee08528d9f95'),
('public.elf_village_gift_inventory()','edb9dc8e6633d44367ea2f1b8270c9e9'),
('public.elf_village_gift_open(p_id uuid)','7fec9ebd9e5a401a53c6a716a205e4a2'),
('public.elf_village_gift_quote(p_recipient uuid, p_item text, p_qty integer)','161ac60d9a94614743fdaaf0fe3dafae'),
('public.elf_village_gift_send(p_recipient uuid, p_item text, p_qty integer, p_request uuid)', '5a911b69ecd856f01cea621783ae0cc4'),
('public.elf_village_gift_transfer(p_recipient uuid, p_item text, p_qty integer, p_request uuid)','2b31277d008e2b071dbaaa80486a256c'),
('public.elf_village_gift_transfer_quote(p_recipient uuid, p_item text, p_qty integer)','5cfe041b9a39e0c99387fc6adfb64752'),
('public.elf_village_gift_view(p_item text)','ce9bafe6227b9dae6c100448d4db19a3'),
('public.elf_village_purchase(p_kind text, p_item text)', 'b02f57bfb643099a7843b234a8475273'),
('public.elf_village_save_cottage(p_design jsonb)', '1143937325737f4dcdf02ff4c02d2cb3'),
('public.elf_village_save_look(p_species text, p_appearance jsonb)','d908b08922f59063954fc4bbaa857dfc'),
('public.elf_village_shop()','79d3674bf056b6eb62fd997ff946d93d'),
('public.elf_village_shop_buy(p_item text, p_request uuid)', '72edd20b011dd380b82d87e62ba7c448'),
('public.elf_village_shop_equip(p_item text)', 'e87c83c526c4c56e6d9ce8e33e756b19'),
('public.elf_village_store()','88e7833e76658550e6d6a27b723f8f9b'),
('public.elf_winter_companion_snow(p_target uuid, p_clear boolean)','086d8b7220da9aba086a60fc4455a9c8');
INSERT INTO elf_release_expected (name, hash) VALUES
('elf_admin_private.winter_awards(a uuid)', 'f9a1d03e1f8416181066d8390068fe5a'),
('elf_village_private.award_action(p_kind text, p_action text, p_id uuid, p_target uuid)', 'a882f9e0fca17f7e6f415c141a7aea29'),
('elf_village_private.award_care_day(a uuid)', '47d8ba48b4b4d32c34d69ba52a37f55d'),
('elf_village_private.award_cottage_firsts(a uuid, d jsonb)', '5eb25c5bdb830475c8294717ce27baff'),
('elf_village_private.award_cottage_style(d jsonb, k text)', '79ac52dc0762f101be2bce91aca7b569'),
('elf_village_private.award_cottage_trigger()', 'fd87c6da712d201078aaca4f26ed4871'),
('elf_village_private.award_first(a uuid, n integer)', 'ab1e6ea6508dd7136643b14d02a6e0eb'),
('elf_village_private.award_metrics(a uuid)', 'f56182841b1fb8961d1667bde5ad4184'),
('elf_village_private.award_pet_style(d jsonb)', '3cfa2645852e556871d98cef2151dd18'),
('elf_village_private.award_pet_trigger()', '69af5483e9e2e8cef2e7f706f5b2e6fb'),
('elf_village_private.award_snapshot(a uuid, k text)', 'd29b18a689656727ae9cc165298329ba'),
('elf_village_private.award_spend(a uuid, n integer, retail boolean)', '0c13828210bf1ce681d7530b4254925a'),
('public.elf_village_award_action(p_kind text, p_action text, p_id uuid, p_target uuid)', '0ab6f2e9737aa6e1bbb4a6c8fe4324bd');

INSERT INTO elf_release_expected(name,hash) VALUES
('public.elf_village_rename_cottage(p_name text)', '5f89032c8e010dd813bc790c8bac47b7'),
('elf_village_private.validate_cottage_name(p_name text)', '16bbfe98ef59c821c1ca05b2cf46c0fe'),
('elf_village_private.guard_cottage_name()', 'e65a4d151c9a2d95c146c559f57243b0');

DO $verify$
DECLARE missing text;
BEGIN
 SELECT string_agg(e.name, ', ') INTO missing FROM elf_release_expected e LEFT JOIN ( select n.nspname::text||'.'||p.proname::text||'('||pg_get_function_identity_arguments(p.oid)||')' as name,md5(pg_get_functiondef(p.oid)) as hash from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','elf_admin_private','elf_village_private') and p.prokind='f' ) actual USING(name) WHERE actual.hash IS DISTINCT FROM e.hash;
 IF missing IS NOT NULL THEN RAISE EXCEPTION 'Function parity failed: %',missing; END IF;
 IF (SELECT md5(pg_get_functiondef('public.begin_elf_race(integer)'::regprocedure))) IS DISTINCT FROM 'd0991f972c0a384727b9539f8e4a86e4' THEN RAISE EXCEPTION 'Live attempt/retry logic changed'; END IF;
 IF EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='elf_village_private' AND c.relkind IN ('r','p') AND NOT c.relrowsecurity) THEN RAISE EXCEPTION 'Village table without row security'; END IF;
 IF EXISTS(SELECT 1 FROM elf_release_before b FULL JOIN (select 'auth.users'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from auth.users t
union all
select 'public.profiles'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from public.profiles t
union all
select 'public.events'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from public.events t
union all
select 'public.race_attempts'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from public.race_attempts t
union all
select 'public.elf_family_members'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from public.elf_family_members t
union all
select 'public.elf_family_devices'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from public.elf_family_devices t
union all
select 'public.elf_family_pins'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from public.elf_family_pins t
union all
select 'elf_admin_private.snowball_wallets'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from elf_admin_private.snowball_wallets t
union all
select 'elf_admin_private.winter_credits'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from elf_admin_private.winter_credits t
union all
select 'elf_admin_private.winter_earned'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from elf_admin_private.winter_earned t
union all
select 'elf_admin_private.winter_shots'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from elf_admin_private.winter_shots t
union all
select 'elf_admin_private.winter_visits'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from elf_admin_private.winter_visits t
union all
select 'elf_admin_private.winter_outfits'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from elf_admin_private.winter_outfits t
union all
select 'elf_admin_private.winter_collection_reveals'::text as table_name, count(*) as row_count, md5(coalesce(string_agg(md5(to_jsonb(t)::text), '' order by md5(to_jsonb(t)::text)), '')) as fingerprint from elf_admin_private.winter_collection_reveals t) a USING(table_name) WHERE a.row_count IS DISTINCT FROM b.row_count OR a.fingerprint IS DISTINCT FROM b.fingerprint) THEN RAISE EXCEPTION 'Existing player/account/event/wallet data changed'; END IF;
END $verify$;
COMMIT;
