-- Disposable fixture only. Exact production functions and overall_standings definition
-- captured from schema; synthetic profiles, events and balances, no live data.
create role anon nologin; create role authenticated nologin; create role service_role nologin;
create schema auth; create schema elf_family_private; create schema elf_admin_private;
create schema elf_village_private; create schema elf_team_private;
grant usage on schema auth,public,elf_family_private,elf_admin_private to authenticated;
create table auth.users(id uuid primary key,raw_app_meta_data jsonb not null default '{}',banned_until timestamptz,email_confirmed_at timestamptz default now());
create table auth.sessions(id uuid primary key,user_id uuid references auth.users,not_after timestamptz);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('session_id',nullif(current_setting('request.jwt.claim.session_id',true),''))$$;
create table public.profiles(id uuid primary key references auth.users,display_name text,avatar_config jsonb default '{"bg": 0, "ear": 1, "hat": 0, "eyes": 0, "face": 0, "hair": 0, "held": 0, "lips": 0, "skin": 1, "boots": 0, "build": 2, "mouth": 0, "height": 2, "lashes": 0, "outfit": 0, "eyewear": 0, "earrings": 0, "eyeColor": 2, "freckles": 0, "hatColor": 0, "trousers": 0, "fullColor": 1, "hairColor": 0, "shoeColor": 0, "facialHair": 0, "fullOutfit": 0, "silhouette": 0, "bottomColor": 0, "outfitColor": 1}'::jsonb,
 constraint profiles_avatar_config_valid CHECK (((avatar_config IS NULL) OR ((jsonb_typeof(avatar_config) = 'object'::text) AND (avatar_config ?& ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) AND ((avatar_config - ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text, 'outerwear'::text, 'outerColor'::text]) = '{}'::jsonb) AND (jsonb_typeof((avatar_config -> 'skin'::text)) = 'number'::text) AND ((avatar_config ->> 'skin'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'face'::text)) = 'number'::text) AND ((avatar_config ->> 'face'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'hair'::text)) = 'number'::text) AND ((avatar_config ->> 'hair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text])) AND (jsonb_typeof((avatar_config -> 'hairColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hairColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'eyes'::text)) = 'number'::text) AND ((avatar_config ->> 'eyes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'eyeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'eyeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'mouth'::text)) = 'number'::text) AND ((avatar_config ->> 'mouth'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'hat'::text)) = 'number'::text) AND ((avatar_config ->> 'hat'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'hatColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hatColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'outfit'::text)) = 'number'::text) AND ((avatar_config ->> 'outfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text, '24'::text, '25'::text, '26'::text, '27'::text, '28'::text, '29'::text, '30'::text, '31'::text, '32'::text, '33'::text, '34'::text])) AND (jsonb_typeof((avatar_config -> 'outfitColor'::text)) = 'number'::text) AND ((avatar_config ->> 'outfitColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'eyewear'::text)) = 'number'::text) AND ((avatar_config ->> 'eyewear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text])) AND (jsonb_typeof((avatar_config -> 'facialHair'::text)) = 'number'::text) AND ((avatar_config ->> 'facialHair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'freckles'::text)) = 'number'::text) AND ((avatar_config ->> 'freckles'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'earrings'::text)) = 'number'::text) AND ((avatar_config ->> 'earrings'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text])) AND (jsonb_typeof((avatar_config -> 'held'::text)) = 'number'::text) AND ((avatar_config ->> 'held'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text, '24'::text, '25'::text, '26'::text, '27'::text, '28'::text, '29'::text, '30'::text, '31'::text, '32'::text, '33'::text, '34'::text, '35'::text, '36'::text, '37'::text, '38'::text])) AND (jsonb_typeof((avatar_config -> 'silhouette'::text)) = 'number'::text) AND ((avatar_config ->> 'silhouette'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lashes'::text)) = 'number'::text) AND ((avatar_config ->> 'lashes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lips'::text)) = 'number'::text) AND ((avatar_config ->> 'lips'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'fullOutfit'::text)) = 'number'::text) AND ((avatar_config ->> 'fullOutfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'fullColor'::text)) = 'number'::text) AND ((avatar_config ->> 'fullColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'bottomColor'::text)) = 'number'::text) AND ((avatar_config ->> 'bottomColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'shoeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'shoeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text])) AND (jsonb_typeof((avatar_config -> 'height'::text)) = 'number'::text) AND ((avatar_config ->> 'height'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'build'::text)) = 'number'::text) AND ((avatar_config ->> 'build'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'ear'::text)) = 'number'::text) AND ((avatar_config ->> 'ear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'trousers'::text)) = 'number'::text) AND ((avatar_config ->> 'trousers'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text, '24'::text, '25'::text, '26'::text, '27'::text, '28'::text, '29'::text, '30'::text, '31'::text])) AND (jsonb_typeof((avatar_config -> 'boots'::text)) = 'number'::text) AND ((avatar_config ->> 'boots'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text])) AND (jsonb_typeof((avatar_config -> 'bg'::text)) = 'number'::text) AND ((avatar_config ->> 'bg'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text]))))), constraint profiles_outerwear_valid CHECK (((avatar_config IS NULL) OR ((NOT (avatar_config ? 'outerwear'::text)) AND (NOT (avatar_config ? 'outerColor'::text))) OR ((avatar_config ?& ARRAY['outerwear'::text, 'outerColor'::text]) AND (jsonb_typeof((avatar_config -> 'outerwear'::text)) = 'number'::text) AND ((avatar_config ->> 'outerwear'::text) = ANY (ARRAY['0'::text, '1'::text])) AND (jsonb_typeof((avatar_config -> 'outerColor'::text)) = 'number'::text) AND ((avatar_config ->> 'outerColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text]))))));
create table public.elf_family_pins(player_id uuid primary key);
create table public.elf_family_members(parent_id uuid,child_id uuid);
create table public.elf_family_devices(token_hash text primary key,expires_at timestamptz);
create table public.elf_family_play_sessions(session_id uuid,player_id uuid,device_hash text);
create table elf_admin_private.moderation(player_id uuid primary key,access_state text default 'active',disqualified boolean default false,suspended_until timestamptz,access_message text default '',disqualification_message text default '',revision integer default 0);
create table elf_admin_private.administrators(player_id uuid primary key);
create table elf_admin_private.winter_gate(singleton boolean primary key,enabled boolean,enabled_at timestamptz);
insert into elf_admin_private.winter_gate values(true,true,'2000-01-01+00');
create table elf_admin_private.snowball_wallets(player_id uuid primary key references public.profiles,balance int not null,updated_at timestamptz default now());
create table public.race_attempts(id uuid default gen_random_uuid() primary key,player_id uuid references public.profiles,event_day integer,race_day date,begun_at timestamptz,status text,ended_at timestamptz,result numeric);
create table elf_admin_private.practice_plays(id uuid default gen_random_uuid() primary key,player_id uuid references public.profiles,event_day integer,started_at timestamptz);
create table public.event_standings(player_id uuid references public.profiles,day int,exact_points numeric);
create table elf_team_private.flags(id uuid primary key,name text,design jsonb);
create table elf_team_private.members(player_id uuid,flag_id uuid);
create table elf_village_private.shop_catalog(item text primary key,price integer check(price>0),category text check(category in('tree','house','clothes','lights')),reusable boolean default false);
create table elf_village_private.shop_inventory(player_id uuid references public.profiles,item text references elf_village_private.shop_catalog,quantity integer check(quantity between 1 and 500),primary key(player_id,item));
create table elf_village_private.wardrobe(player_id uuid references public.profiles,item text,primary key(player_id,item));
create table elf_village_private.shop_receipts(player_id uuid,request_id uuid,item text,primary key(player_id,request_id));
create table elf_village_private.starter_decoration_grants(player_id uuid primary key);
create table elf_village_private.companions(player_id uuid primary key,appearance jsonb);
create table elf_village_private.cottages(player_id uuid primary key,design jsonb);
create table elf_village_private.player_gifts(id uuid primary key,sender uuid,recipient uuid,item text,contents jsonb,cost int,created_at timestamptz default now(),opened_at timestamptz,announced_at timestamptz,viewed_items jsonb default '[]');
create table elf_village_private.award_activity(player_id uuid,kind text,activity_key text,value integer,primary key(player_id,kind,activity_key));
CREATE OR REPLACE FUNCTION elf_admin_private.moderation_eligible(p_player uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select not exists(select 1 from elf_admin_private.moderation m where m.player_id=p_player and (m.disqualified or m.access_state='removed'))
$function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.moderation_state(p_player uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select coalesce((select jsonb_build_object(
 'access',case when m.access_state='suspended' and m.suspended_until<=now() then 'active' else m.access_state end,
 'disqualified',m.disqualified,
 'status',case when m.access_state='removed' then 'removed' when m.access_state='banned' then 'banned' when m.access_state='suspended' and m.suspended_until>now() then 'suspended' when m.disqualified then 'disqualified' else 'active' end,
 'message',case when m.access_state in ('removed','banned') or (m.access_state='suspended' and m.suspended_until>now()) then m.access_message when m.disqualified then m.disqualification_message else '' end,
 'access_message',m.access_message,'disqualification_message',m.disqualification_message,
 'until',case when m.access_state='suspended' and m.suspended_until>now() then m.suspended_until end,
 'revision',m.revision) from elf_admin_private.moderation m where m.player_id=p_player),
 '{"access":"active","disqualified":false,"status":"active","message":"","access_message":"","disqualification_message":"","until":null,"revision":0}'::jsonb)
$function$
;
CREATE OR REPLACE FUNCTION elf_family_private.current_competitor()
 RETURNS uuid
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_user uuid:=auth.uid(); v_session text:=auth.jwt()->>'session_id';
begin
 if v_user is null or v_session is null or not exists(select 1 from auth.sessions s where s.id::text=v_session and s.user_id=v_user and (s.not_after is null or s.not_after>now())) then raise exception 'Your competitor session has expired. Sign in again.';end if;
 if exists(select 1 from auth.users u where u.id=v_user and u.raw_app_meta_data->>'elf_force_password_change'='true') then raise exception 'Choose a new password before entering the Elflympics.';end if;
 if exists(select 1 from public.elf_family_pins where player_id=v_user)
 or exists(select 1 from public.elf_family_members where parent_id=v_user or child_id=v_user) then
  if not exists(select 1 from public.elf_family_play_sessions p join public.elf_family_devices d on d.token_hash=p.device_hash where p.session_id::text=v_session and p.player_id=v_user and d.expires_at>now()) then
   raise exception 'Unlock your competitor profile with its PIN first.';
  end if;
 end if;
 if elf_admin_private.moderation_state(v_user)->>'status'<>'active' then raise exception 'Your account has a participation restriction. See your account notice.' using errcode='42501';end if;
 return v_user;
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_enabled()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ select coalesce((select enabled and enabled_at is not null and enabled_at<=now() from elf_admin_private.winter_gate where singleton),false) $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_actor()
 RETURNS uuid
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare a uuid; begin a:=elf_family_private.current_competitor(); if not elf_admin_private.winter_enabled() then raise exception 'Winter features are not released' using errcode='42501'; end if; return a; end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.require_admin()
 RETURNS uuid
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_user uuid:=auth.uid(); v_session text:=auth.jwt()->>'session_id';
begin
 if v_user is null or v_session is null or not exists(
   select 1 from elf_admin_private.administrators a join auth.users u on u.id=a.player_id
   join auth.sessions s on s.user_id=a.player_id
   where a.player_id=v_user and s.id::text=v_session and (s.not_after is null or s.not_after>now())
   and (u.banned_until is null or u.banned_until<=now()) and u.email_confirmed_at is not null
 ) then raise exception 'Administrator access required' using errcode='42501'; end if;
 return v_user;
end $function$
;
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
$function$
;
CREATE OR REPLACE FUNCTION elf_village_private.companion_item_colour_field(p text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select case p when 'neck' then 'collar' when 'dress' then 'dressColor' when 'eyewear' then 'glassesColor' when 'bodywear' then 'bodyColor' end $function$
;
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
$function$
;
CREATE OR REPLACE FUNCTION elf_village_private.elf_colour_field(p text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select case p when 'hat' then 'hatColor' when 'outfit' then 'outfitColor' when 'boots' then 'shoeColor' when 'trousers' then 'bottomColor' when 'fullOutfit' then 'fullColor' when 'outerwear' then 'outerColor' end $function$
;
CREATE OR REPLACE FUNCTION elf_village_private.award_first(a uuid, n integer)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ insert into elf_village_private.award_activity(player_id,kind,activity_key,value) values(a,'first',n::text,n) on conflict do nothing; $function$
;
CREATE OR REPLACE FUNCTION elf_village_private.award_spend(a uuid, n integer, retail boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$begin if n<=0 then return;end if; insert into elf_village_private.award_activity(player_id,kind,activity_key,value) values(a,'spend',gen_random_uuid()::text,n);if retail then perform elf_village_private.award_first(a,9);end if;end$function$
;
CREATE OR REPLACE FUNCTION elf_village_private.grant_starter_decorations(a uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 insert into elf_village_private.starter_decoration_grants(player_id) values(a) on conflict do nothing;
 if not found then return;end if;
 insert into elf_village_private.shop_inventory(player_id,item,quantity)
 select a,key,value::integer from jsonb_each_text('{"tree:red":4,"tree:gold":4,"tree:baubleClassicGreen":4,"tree:treeWarm":5,"tree:tinselGold":1,"tree:star":1,"house:wreath:classic":1,"house:boxes:red":1,"house:mat:classic":1,"house:stickers:flakes":1}'::jsonb)
 on conflict(player_id,item) do update set quantity=case when excluded.item like 'house:%' then greatest(elf_village_private.shop_inventory.quantity,excluded.quantity) else least(500,elf_village_private.shop_inventory.quantity+excluded.quantity) end;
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
 foreach f in array array['hat','outfit','boots','trousers','held','fullOutfit','outerwear'] loop
  v:=new.avatar_config->>f;c:=coalesce(new.avatar_config->>elf_village_private.elf_colour_field(f),case when f='outfit' then '1' else '0' end);base:='clothing:'||f||':'||v;
  if exists(select 1 from elf_village_private.shop_catalog where item=base and category='clothes')
   and not exists(select 1 from elf_village_private.shop_inventory where player_id=new.id and item=base||':'||c)
   then raise exception 'You do not own that colour of this clothing item';end if;
 end loop;
 return new;
end $function$
;
CREATE OR REPLACE FUNCTION elf_village_private.shop_state(a uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 perform elf_village_private.grant_starter_decorations(a);
 return jsonb_build_object('balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),
 'inventory',coalesce((select jsonb_object_agg(item,quantity) from elf_village_private.shop_inventory where player_id=a),'{}'::jsonb)
 ||coalesce((select jsonb_object_agg(item,1) from elf_village_private.wardrobe where player_id=a and split_part(item,':',3)<>''),'{}'::jsonb),
 'avatar',(select avatar_config from public.profiles where id=a));
end $function$
;
CREATE OR REPLACE FUNCTION elf_village_private.gift_quote(a uuid, p_item text, p_qty integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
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
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.hq_v2_gift(p_player uuid, p_item text, p_qty integer, p_request uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;
CREATE OR REPLACE FUNCTION public.elf_admin_hq_v2_gift(p_player uuid, p_item text, p_qty integer, p_request uuid)
 RETURNS boolean
 LANGUAGE sql
 SET search_path TO ''
AS $function$select elf_admin_private.hq_v2_gift(p_player,p_item,p_qty,p_request)$function$
;
CREATE OR REPLACE FUNCTION public.elf_village_shop()
 RETURNS jsonb
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$select elf_village_private.shop_state(elf_admin_private.winter_actor());$function$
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
CREATE OR REPLACE FUNCTION public.elf_village_gift_quote(p_recipient uuid, p_item text, p_qty integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();
begin if p_recipient is null or p_recipient=a then raise exception 'Select another competitor';end if;
return elf_village_private.gift_quote(p_recipient,p_item,p_qty);end $function$
;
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
CREATE OR REPLACE FUNCTION public.elf_village_gift_transfer_quote(p_recipient uuid, p_item text, p_qty integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor(); q jsonb;
begin
 if p_recipient is null or p_recipient=a or p_qty is null or p_qty not between 1 and 20 then raise exception 'Invalid gift';end if;
 if elf_village_private.gift_owned_available(a,p_item)<p_qty then raise exception 'Item unavailable to gift. Remove it from your elf, companion or decorations first.';end if;
 q:=elf_village_private.gift_quote(p_recipient,p_item,p_qty);
 return q||jsonb_build_object('price',0);
end $function$
;
CREATE OR REPLACE FUNCTION public.elf_village_gift_transfer(p_recipient uuid, p_item text, p_qty integer, p_request uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;
CREATE OR REPLACE FUNCTION public.elf_village_gift_inventory()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();
begin
 return coalesce((select jsonb_object_agg(item,qty) from (
  select item,elf_village_private.gift_owned_available(a,item) as qty
  from (select item from elf_village_private.shop_inventory where player_id=a union select item from elf_village_private.wardrobe where player_id=a) i
 ) s where qty>0),'{}'::jsonb);
end $function$
;
CREATE OR REPLACE FUNCTION public.elf_village_gift_open(p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;
create view public.overall_standings as  WITH sums AS (
         SELECT p.id AS player_id,
            p.display_name,
            COALESCE(sum(e.exact_points), 0::numeric) AS exact_total,
            count(e.day)::integer AS events_finished
           FROM profiles p
             LEFT JOIN event_standings e ON e.player_id = p.id
          WHERE elf_admin_private.moderation_eligible(p.id)
          GROUP BY p.id, p.display_name
        ), distinct_values AS (
         SELECT DISTINCT sums.exact_total AS v
           FROM sums
        ), neighbors AS (
         SELECT distinct_values.v,
            lag(distinct_values.v) OVER (ORDER BY distinct_values.v) AS lo,
            lead(distinct_values.v) OVER (ORDER BY distinct_values.v) AS hi
           FROM distinct_values
        ), labels AS (
         SELECT neighbors.v,
            trunc(neighbors.v, ( SELECT min(d.d) AS min
                   FROM generate_series(0, GREATEST(scale(neighbors.v), scale(neighbors.lo), scale(neighbors.hi))) d(d)
                  WHERE trunc(neighbors.v, d.d) IS DISTINCT FROM trunc(neighbors.lo, d.d) AND trunc(neighbors.v, d.d) IS DISTINCT FROM trunc(neighbors.hi, d.d)))::text AS label
           FROM neighbors
        )
 SELECT s.player_id,
    s.display_name,
    round(s.exact_total)::integer AS total_points,
    s.events_finished,
    rank() OVER (ORDER BY s.exact_total DESC) AS "position",
    ( SELECT p.avatar_config
           FROM profiles p
          WHERE p.id = s.player_id) AS avatar_config,
    ( SELECT jsonb_build_object('id', f.id, 'name', f.name, 'design', f.design) AS jsonb_build_object
           FROM elf_team_private.members m
             JOIN elf_team_private.flags f ON f.id = m.flag_id
          WHERE m.player_id = s.player_id) AS team_flag,
    s.exact_total,
    l.label AS total_points_display
   FROM sums s
     LEFT JOIN labels l ON l.v = s.exact_total;;
alter table public.profiles enable row level security;
create policy "profiles visible to signed in competitors" on public.profiles for select to authenticated using(true);
create policy "users edit only their own profile" on public.profiles for update to authenticated using((select auth.uid())=id and (select elf_family_private.current_competitor())=id) with check((select auth.uid())=id and (select elf_family_private.current_competitor())=id);
grant select on public.profiles,public.overall_standings to authenticated;
grant update(avatar_config) on public.profiles to authenticated;
create trigger check_elf_clothing_variant before update of avatar_config on public.profiles for each row execute function elf_village_private.check_elf_clothing_variant();
revoke all on all functions in schema elf_village_private,elf_admin_private,elf_family_private from public,anon,authenticated,service_role;
grant execute on function elf_family_private.current_competitor(),elf_admin_private.moderation_eligible(uuid),elf_admin_private.hq_v2_gift(uuid,text,int,uuid) to authenticated;
revoke all on all functions in schema public from public,anon,authenticated,service_role;
grant execute on all functions in schema public to authenticated;
insert into auth.users(id) select ('00000000-0000-0000-0000-'||lpad(n::text,12,'0'))::uuid from generate_series(1,9) n;
insert into auth.sessions select ('10000000-0000-0000-0000-'||lpad(n::text,12,'0'))::uuid,('00000000-0000-0000-0000-'||lpad(n::text,12,'0'))::uuid,now()+interval '1 day' from generate_series(1,9) n;
insert into public.profiles(id,display_name) select id,'Fixture '||right(id::text,2) from auth.users;
insert into elf_admin_private.administrators values('00000000-0000-0000-0000-000000000001');
insert into elf_admin_private.snowball_wallets(player_id,balance) select id,50 from auth.users;
insert into elf_admin_private.moderation(player_id,disqualified) values('00000000-0000-0000-0000-000000000008',true);
insert into elf_admin_private.moderation(player_id,access_state,suspended_until) values('00000000-0000-0000-0000-000000000009','suspended',now()+interval '1 day');
insert into public.race_attempts(player_id,event_day,race_day,begun_at,status) select id,1,date '2026-12-01','2026-12-01 10:00+00','started' from auth.users where right(id::text,2) in ('01','02','03','04','05','08','09');
update public.race_attempts set status='finished',ended_at=begun_at+interval '1 minute',result=100 where right(player_id::text,2)<>'05';
insert into public.race_attempts(player_id,event_day,race_day,begun_at,status) values('00000000-0000-0000-0000-000000000007',1,'2026-11-30','2026-11-30 23:59+00','started'),('00000000-0000-0000-0000-000000000007',24,'2026-12-25','2026-12-25 00:00+00','started');
insert into elf_admin_private.practice_plays(player_id,event_day,started_at) values('00000000-0000-0000-0000-000000000006',1,'2026-12-01 10:00+00');
insert into public.event_standings values
 ('00000000-0000-0000-0000-000000000001',1,100),('00000000-0000-0000-0000-000000000002',1,100),('00000000-0000-0000-0000-000000000003',1,80),('00000000-0000-0000-0000-000000000004',1,70),('00000000-0000-0000-0000-000000000008',1,1000),('00000000-0000-0000-0000-000000000009',1,60);
insert into elf_village_private.shop_catalog(item,price,category,reusable) values
 ('tree:red',1,'tree',false),('tree:gold',1,'tree',false),('tree:baubleClassicGreen',1,'tree',false),('tree:treeWarm',1,'tree',false),('tree:tinselGold',1,'tree',false),('tree:star',1,'tree',false),('house:wreath:classic',1,'house',true),('house:boxes:red',1,'house',true),('house:mat:classic',1,'house',true),('house:stickers:flakes',1,'house',true),
 ('clothing:outerwear:1',2,'clothes',true),('clothing:outerwear:1:0',2,'clothes',true),('clothing:hat:3',2,'clothes',true),('clothing:hat:3:0',2,'clothes',true);
insert into elf_village_private.shop_inventory values('00000000-0000-0000-0000-000000000001','clothing:outerwear:1:0',1);
update public.profiles set avatar_config=avatar_config||'{"outerwear":1,"outerColor":0,"outfit":7,"trousers":2,"boots":1}' where id='00000000-0000-0000-0000-000000000001';
