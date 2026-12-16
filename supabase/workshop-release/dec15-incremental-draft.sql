-- DRAFT ONLY. Not rehearsed or approved.
BEGIN;
SET LOCAL lock_timeout='5s';
DO $guard$ BEGIN
IF current_setting('elflympics.release_approved',true) IS DISTINCT FROM 'dec15-incremental' THEN RAISE EXCEPTION 'Release approval missing'; END IF;
END $guard$;
LOCK TABLE public.profiles, public.race_attempts, elf_admin_private.snowball_wallets, elf_village_private.shop_inventory, elf_village_private.wardrobe, elf_village_private.companions, elf_village_private.cottages, elf_village_private.adoption_residents, elf_village_private.shop_catalog, public.events, public.elf_family_members, public.elf_family_devices, public.elf_family_pins, public.elf_family_play_sessions, elf_admin_private.winter_credits, elf_admin_private.winter_earned, elf_admin_private.winter_shots, elf_admin_private.winter_visits, elf_admin_private.winter_outfits, elf_admin_private.winter_collection_reveals, elf_admin_private.winter_practices, elf_admin_private.practice_plays, elf_village_private.player_gifts, elf_village_private.shop_receipts, elf_village_private.award_activity, elf_village_private.award_editor_sessions, elf_village_private.starter_decoration_grants, auth.users, elf_admin_private.humbug_reports IN SHARE ROW EXCLUSIVE MODE;
DO $guard$ BEGIN
IF md5(pg_get_functiondef(to_regprocedure('elf_village_private.check_elf_clothing_variant()'))) IS DISTINCT FROM 'be2c740c26b96c9fcbf7caf92d5fba86' THEN RAISE EXCEPTION 'Function drift: check_elf_clothing_variant'; END IF;
IF md5(pg_get_functiondef(to_regprocedure('elf_village_private.companion_checkout_price(text)'))) IS DISTINCT FROM 'c3329bf55f3eb496ad603a92cd115914' THEN RAISE EXCEPTION 'Function drift: companion_checkout_price'; END IF;
IF md5(pg_get_functiondef(to_regprocedure('elf_village_private.gift_owned_available(uuid,text)'))) IS DISTINCT FROM 'd026e62f2105f69f2b23aa1c1293b336' THEN RAISE EXCEPTION 'Function drift: gift_owned_available'; END IF;
IF md5(pg_get_functiondef(to_regprocedure('public.elf_village_purchase(text,text)'))) IS DISTINCT FROM '4a10c54974d140bfdbe130e786ffabe6' THEN RAISE EXCEPTION 'Function drift: elf_village_purchase'; END IF;
IF md5(pg_get_functiondef(to_regprocedure('public.elf_village_save_cottage(jsonb)'))) IS DISTINCT FROM '478221c5c8ab25fe4023c1ed226d1e93' THEN RAISE EXCEPTION 'Function drift: elf_village_save_cottage'; END IF;
IF md5(pg_get_functiondef(to_regprocedure('public.elf_village_shop_equip(text)'))) IS DISTINCT FROM 'ca5b1cd5cc762aa9ff76dee6c542e921' THEN RAISE EXCEPTION 'Function drift: elf_village_shop_equip'; END IF;
IF (SELECT md5(pg_get_constraintdef(oid)) FROM pg_constraint WHERE conrelid='public.profiles'::regclass AND conname='profiles_avatar_config_valid') IS DISTINCT FROM '42f051312ac840e6c6006092930f8deb' THEN RAISE EXCEPTION 'Avatar constraint drift'; END IF;
END $guard$;
CREATE TEMP TABLE incremental_function_security ON COMMIT DROP AS SELECT p.oid,p.proowner,p.proacl::text AS acl,p.prosecdef,p.proleakproof,p.proconfig::text AS config FROM pg_proc p WHERE p.oid IN (SELECT to_regprocedure(s) FROM unnest(ARRAY['elf_village_private.check_elf_clothing_variant()','elf_village_private.companion_checkout_price(text)','elf_village_private.gift_owned_available(uuid,text)','public.elf_village_purchase(text,text)','public.elf_village_save_cottage(jsonb)','public.elf_village_shop_equip(text)']) s);
DO $security$ BEGIN IF (SELECT count(*) FROM incremental_function_security)<>6 THEN RAISE EXCEPTION 'Function security baseline incomplete'; END IF; END $security$;
CREATE TEMP TABLE incremental_catalog(item text PRIMARY KEY,price integer,category text,reusable boolean) ON COMMIT DROP;
INSERT INTO incremental_catalog VALUES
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
('clothing:held:23:0',6,'clothes',true),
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
('tree:topperFinialPurple',4,'tree',false);
DO $guard$ BEGIN
IF EXISTS(SELECT 1 FROM incremental_catalog i JOIN elf_village_private.shop_catalog c USING(item)) THEN RAISE EXCEPTION 'Catalogue overlap or replay'; END IF;
END $guard$;
CREATE TEMP TABLE incremental_before ON COMMIT DROP AS
SELECT 'public.profiles' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM public.profiles t
UNION ALL
SELECT 'public.race_attempts' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM public.race_attempts t
UNION ALL
SELECT 'elf_admin_private.snowball_wallets' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.snowball_wallets t
UNION ALL
SELECT 'elf_village_private.shop_inventory' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.shop_inventory t
UNION ALL
SELECT 'elf_village_private.wardrobe' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.wardrobe t
UNION ALL
SELECT 'elf_village_private.companions' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.companions t
UNION ALL
SELECT 'elf_village_private.cottages' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.cottages t
UNION ALL
SELECT 'elf_village_private.adoption_residents' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.adoption_residents t
UNION ALL
SELECT 'public.events' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM public.events t
UNION ALL
SELECT 'public.elf_family_members' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM public.elf_family_members t
UNION ALL
SELECT 'public.elf_family_devices' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM public.elf_family_devices t
UNION ALL
SELECT 'public.elf_family_pins' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM public.elf_family_pins t
UNION ALL
SELECT 'public.elf_family_play_sessions' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM public.elf_family_play_sessions t
UNION ALL
SELECT 'elf_admin_private.winter_credits' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.winter_credits t
UNION ALL
SELECT 'elf_admin_private.winter_earned' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.winter_earned t
UNION ALL
SELECT 'elf_admin_private.winter_shots' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.winter_shots t
UNION ALL
SELECT 'elf_admin_private.winter_visits' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.winter_visits t
UNION ALL
SELECT 'elf_admin_private.winter_outfits' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.winter_outfits t
UNION ALL
SELECT 'elf_admin_private.winter_collection_reveals' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.winter_collection_reveals t
UNION ALL
SELECT 'elf_admin_private.winter_practices' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.winter_practices t
UNION ALL
SELECT 'elf_admin_private.practice_plays' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.practice_plays t
UNION ALL
SELECT 'elf_village_private.player_gifts' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.player_gifts t
UNION ALL
SELECT 'elf_village_private.shop_receipts' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.shop_receipts t
UNION ALL
SELECT 'elf_village_private.award_activity' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.award_activity t
UNION ALL
SELECT 'elf_village_private.award_editor_sessions' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.award_editor_sessions t
UNION ALL
SELECT 'elf_village_private.starter_decoration_grants' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.starter_decoration_grants t
UNION ALL
SELECT 'auth.users' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM auth.users t
UNION ALL
SELECT 'elf_admin_private.humbug_reports' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.humbug_reports t;
CREATE TEMP TABLE incremental_catalog_before ON COMMIT DROP AS SELECT * FROM elf_village_private.shop_catalog;
ALTER TABLE public.profiles DROP CONSTRAINT profiles_avatar_config_valid;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_avatar_config_valid CHECK (((avatar_config IS NULL) OR ((jsonb_typeof(avatar_config) = 'object'::text) AND (avatar_config ?& ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) AND ((avatar_config - ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text]) = '{}'::jsonb) AND (jsonb_typeof((avatar_config -> 'skin'::text)) = 'number'::text) AND ((avatar_config ->> 'skin'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'face'::text)) = 'number'::text) AND ((avatar_config ->> 'face'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'hair'::text)) = 'number'::text) AND ((avatar_config ->> 'hair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text])) AND (jsonb_typeof((avatar_config -> 'hairColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hairColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'eyes'::text)) = 'number'::text) AND ((avatar_config ->> 'eyes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'eyeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'eyeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'mouth'::text)) = 'number'::text) AND ((avatar_config ->> 'mouth'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'hat'::text)) = 'number'::text) AND ((avatar_config ->> 'hat'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'hatColor'::text)) = 'number'::text) AND ((avatar_config ->> 'hatColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'outfit'::text)) = 'number'::text) AND ((avatar_config ->> 'outfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text, '24'::text, '25'::text, '26'::text, '27'::text, '28'::text, '29'::text, '30'::text, '31'::text, '32'::text])) AND (jsonb_typeof((avatar_config -> 'outfitColor'::text)) = 'number'::text) AND ((avatar_config ->> 'outfitColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'eyewear'::text)) = 'number'::text) AND ((avatar_config ->> 'eyewear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text])) AND (jsonb_typeof((avatar_config -> 'facialHair'::text)) = 'number'::text) AND ((avatar_config ->> 'facialHair'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text])) AND (jsonb_typeof((avatar_config -> 'freckles'::text)) = 'number'::text) AND ((avatar_config ->> 'freckles'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'earrings'::text)) = 'number'::text) AND ((avatar_config ->> 'earrings'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text])) AND (jsonb_typeof((avatar_config -> 'held'::text)) = 'number'::text) AND ((avatar_config ->> 'held'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text, '10'::text, '11'::text, '12'::text, '13'::text, '14'::text, '15'::text, '16'::text, '17'::text, '18'::text, '19'::text, '20'::text, '21'::text, '22'::text, '23'::text, '24'::text, '25'::text, '26'::text, '27'::text, '28'::text, '29'::text, '30'::text, '31'::text, '32'::text, '33'::text, '34'::text, '35'::text, '36'::text, '37'::text, '38'::text])) AND (jsonb_typeof((avatar_config -> 'silhouette'::text)) = 'number'::text) AND ((avatar_config ->> 'silhouette'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lashes'::text)) = 'number'::text) AND ((avatar_config ->> 'lashes'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text])) AND (jsonb_typeof((avatar_config -> 'lips'::text)) = 'number'::text) AND ((avatar_config ->> 'lips'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'fullOutfit'::text)) = 'number'::text) AND ((avatar_config ->> 'fullOutfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text])) AND (jsonb_typeof((avatar_config -> 'fullColor'::text)) = 'number'::text) AND ((avatar_config ->> 'fullColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])) AND (jsonb_typeof((avatar_config -> 'bottomColor'::text)) = 'number'::text) AND ((avatar_config ->> 'bottomColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'shoeColor'::text)) = 'number'::text) AND ((avatar_config ->> 'shoeColor'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text])) AND (jsonb_typeof((avatar_config -> 'height'::text)) = 'number'::text) AND ((avatar_config ->> 'height'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'build'::text)) = 'number'::text) AND ((avatar_config ->> 'build'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text])) AND (jsonb_typeof((avatar_config -> 'ear'::text)) = 'number'::text) AND ((avatar_config ->> 'ear'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text])) AND (jsonb_typeof((avatar_config -> 'trousers'::text)) = 'number'::text) AND ((avatar_config ->> 'trousers'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text, '9'::text])) AND (jsonb_typeof((avatar_config -> 'boots'::text)) = 'number'::text) AND ((avatar_config ->> 'boots'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])) AND (jsonb_typeof((avatar_config -> 'bg'::text)) = 'number'::text) AND ((avatar_config ->> 'bg'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text])))));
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
end $function$;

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
$function$;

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
end $function$;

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
 update public.profiles set avatar_config=coalesce(avatar_config,'{}'::jsonb)||jsonb_build_object(field,val)||case when field='held' then '{}'::jsonb else jsonb_build_object(elf_village_private.elf_colour_field(field),split_part(p_item,':',4)::int) end||case when field in ('outfit','trousers') then '{"fullOutfit":0}'::jsonb else '{}'::jsonb end where id=a;
 return elf_village_private.shop_state(a);
end $function$;
INSERT INTO elf_village_private.shop_catalog(item,price,category,reusable) SELECT item,price,category,reusable FROM incremental_catalog;
DO $verify$ BEGIN
IF EXISTS(SELECT * FROM incremental_function_security EXCEPT SELECT p.oid,p.proowner,p.proacl::text AS acl,p.prosecdef,p.proleakproof,p.proconfig::text AS config FROM pg_proc p WHERE p.oid IN (SELECT to_regprocedure(s) FROM unnest(ARRAY['elf_village_private.check_elf_clothing_variant()','elf_village_private.companion_checkout_price(text)','elf_village_private.gift_owned_available(uuid,text)','public.elf_village_purchase(text,text)','public.elf_village_save_cottage(jsonb)','public.elf_village_shop_equip(text)']) s)) OR EXISTS(SELECT p.oid,p.proowner,p.proacl::text AS acl,p.prosecdef,p.proleakproof,p.proconfig::text AS config FROM pg_proc p WHERE p.oid IN (SELECT to_regprocedure(s) FROM unnest(ARRAY['elf_village_private.check_elf_clothing_variant()','elf_village_private.companion_checkout_price(text)','elf_village_private.gift_owned_available(uuid,text)','public.elf_village_purchase(text,text)','public.elf_village_save_cottage(jsonb)','public.elf_village_shop_equip(text)']) s) EXCEPT SELECT * FROM incremental_function_security) THEN RAISE EXCEPTION 'Function security metadata changed'; END IF;
IF md5(pg_get_functiondef(to_regprocedure('elf_village_private.check_elf_clothing_variant()'))) IS DISTINCT FROM '2b97c083485e6bcb9706d5a1e9ff6e6a' THEN RAISE EXCEPTION 'Function drift: check_elf_clothing_variant'; END IF;
IF md5(pg_get_functiondef(to_regprocedure('elf_village_private.companion_checkout_price(text)'))) IS DISTINCT FROM 'e77199a21692264046da9a39f6e97f6d' THEN RAISE EXCEPTION 'Function drift: companion_checkout_price'; END IF;
IF md5(pg_get_functiondef(to_regprocedure('elf_village_private.gift_owned_available(uuid,text)'))) IS DISTINCT FROM '17c37b2f171a7c99562f7df8fa68996d' THEN RAISE EXCEPTION 'Function drift: gift_owned_available'; END IF;
IF md5(pg_get_functiondef(to_regprocedure('public.elf_village_purchase(text,text)'))) IS DISTINCT FROM 'b02f57bfb643099a7843b234a8475273' THEN RAISE EXCEPTION 'Function drift: elf_village_purchase'; END IF;
IF md5(pg_get_functiondef(to_regprocedure('public.elf_village_save_cottage(jsonb)'))) IS DISTINCT FROM '1143937325737f4dcdf02ff4c02d2cb3' THEN RAISE EXCEPTION 'Function drift: elf_village_save_cottage'; END IF;
IF md5(pg_get_functiondef(to_regprocedure('public.elf_village_shop_equip(text)'))) IS DISTINCT FROM 'e87c83c526c4c56e6d9ce8e33e756b19' THEN RAISE EXCEPTION 'Function drift: elf_village_shop_equip'; END IF;
IF (SELECT md5(pg_get_constraintdef(oid)) FROM pg_constraint WHERE conrelid='public.profiles'::regclass AND conname='profiles_avatar_config_valid') IS DISTINCT FROM 'bb17465f81daee2882bed73f5255b69a' THEN RAISE EXCEPTION 'Avatar constraint mismatch'; END IF;
IF EXISTS(SELECT * FROM incremental_before EXCEPT SELECT * FROM (SELECT 'public.profiles' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM public.profiles t
UNION ALL
SELECT 'public.race_attempts' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM public.race_attempts t
UNION ALL
SELECT 'elf_admin_private.snowball_wallets' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.snowball_wallets t
UNION ALL
SELECT 'elf_village_private.shop_inventory' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.shop_inventory t
UNION ALL
SELECT 'elf_village_private.wardrobe' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.wardrobe t
UNION ALL
SELECT 'elf_village_private.companions' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.companions t
UNION ALL
SELECT 'elf_village_private.cottages' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.cottages t
UNION ALL
SELECT 'elf_village_private.adoption_residents' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.adoption_residents t
UNION ALL
SELECT 'public.events' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM public.events t
UNION ALL
SELECT 'public.elf_family_members' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM public.elf_family_members t
UNION ALL
SELECT 'public.elf_family_devices' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM public.elf_family_devices t
UNION ALL
SELECT 'public.elf_family_pins' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM public.elf_family_pins t
UNION ALL
SELECT 'public.elf_family_play_sessions' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM public.elf_family_play_sessions t
UNION ALL
SELECT 'elf_admin_private.winter_credits' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.winter_credits t
UNION ALL
SELECT 'elf_admin_private.winter_earned' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.winter_earned t
UNION ALL
SELECT 'elf_admin_private.winter_shots' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.winter_shots t
UNION ALL
SELECT 'elf_admin_private.winter_visits' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.winter_visits t
UNION ALL
SELECT 'elf_admin_private.winter_outfits' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.winter_outfits t
UNION ALL
SELECT 'elf_admin_private.winter_collection_reveals' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.winter_collection_reveals t
UNION ALL
SELECT 'elf_admin_private.winter_practices' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.winter_practices t
UNION ALL
SELECT 'elf_admin_private.practice_plays' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.practice_plays t
UNION ALL
SELECT 'elf_village_private.player_gifts' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.player_gifts t
UNION ALL
SELECT 'elf_village_private.shop_receipts' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.shop_receipts t
UNION ALL
SELECT 'elf_village_private.award_activity' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.award_activity t
UNION ALL
SELECT 'elf_village_private.award_editor_sessions' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.award_editor_sessions t
UNION ALL
SELECT 'elf_village_private.starter_decoration_grants' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_village_private.starter_decoration_grants t
UNION ALL
SELECT 'auth.users' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM auth.users t
UNION ALL
SELECT 'elf_admin_private.humbug_reports' AS name,count(*) AS n,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' ORDER BY md5(to_jsonb(t)::text)),'')) AS hash FROM elf_admin_private.humbug_reports t) x) THEN RAISE EXCEPTION 'Existing player data changed'; END IF;
IF EXISTS(SELECT * FROM incremental_catalog_before EXCEPT SELECT * FROM elf_village_private.shop_catalog) THEN RAISE EXCEPTION 'Existing catalogue changed'; END IF;
IF (SELECT count(*) FROM elf_village_private.shop_catalog)<>(SELECT count(*) FROM incremental_catalog_before)+262 THEN RAISE EXCEPTION 'Catalogue count mismatch'; END IF;
IF EXISTS(SELECT item,price,category,reusable FROM incremental_catalog EXCEPT SELECT item,price,category,reusable FROM elf_village_private.shop_catalog) THEN RAISE EXCEPTION 'New catalogue values mismatch'; END IF;
END $verify$;
COMMIT;
