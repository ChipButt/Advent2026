\set ON_ERROR_STOP on
-- Disposable CI only. Expected catalogue is independently pinned from approved-accessories.js at 814891d.
DO $$ BEGIN IF current_database() <> 'elf_rehearsal_dec18_accessories' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
CREATE TEMP TABLE expected_accessories(item text PRIMARY KEY, prop text, variant text, price integer, species text[]);
INSERT INTO expected_accessories VALUES
('dress:H01:fixed','dress','H01',10,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H02:fixed','dress','H02',10,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H07:fixed','dress','H07',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H07L:fixed','dress','H07L',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H08:fixed','dress','H08',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H08L:fixed','dress','H08L',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H13:fixed','dress','H13',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H13L:fixed','dress','H13L',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H14:fixed','dress','H14',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H14L:fixed','dress','H14L',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H15:fixed','dress','H15',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H15L:fixed','dress','H15L',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H16:fixed','dress','H16',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H16L:fixed','dress','H16L',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H17:fixed','dress','H17',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H17L:fixed','dress','H17L',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H18:fixed','dress','H18',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H18L:fixed','dress','H18L',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H19:fixed','dress','H19',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H19L:fixed','dress','H19L',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H20:fixed','dress','H20',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H20L:fixed','dress','H20L',7,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('dress:H21:fixed','dress','H21',9,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H22:fixed','dress','H22',9,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H23:fixed','dress','H23',9,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H24:fixed','dress','H24',9,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H25:fixed','dress','H25',9,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H26:fixed','dress','H26',9,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H27:fixed','dress','H27',9,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H28:fixed','dress','H28',9,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H29:fixed','dress','H29',9,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H30:fixed','dress','H30',9,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H31:fixed','dress','H31',10,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H32:fixed','dress','H32',10,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H33:fixed','dress','H33',10,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H34:fixed','dress','H34',10,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H35:fixed','dress','H35',10,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H36:fixed','dress','H36',10,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H37:fixed','dress','H37',10,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H38:fixed','dress','H38',10,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H39:fixed','dress','H39',10,ARRAY['husky','penguin','fox','polar','owl','hare']),
('dress:H40:fixed','dress','H40',10,ARRAY['husky','penguin','fox','polar','owl','hare']),
('eyewear:G01:fixed','eyewear','G01',8,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G02:fixed','eyewear','G02',8,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G03:fixed','eyewear','G03',8,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G04:fixed','eyewear','G04',8,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G05:fixed','eyewear','G05',10,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G06:fixed','eyewear','G06',8,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G07:fixed','eyewear','G07',10,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G08:fixed','eyewear','G08',10,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G09:fixed','eyewear','G09',8,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G10:fixed','eyewear','G10',8,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G11:fixed','eyewear','G11',8,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G12:fixed','eyewear','G12',10,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G13:fixed','eyewear','G13',10,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G14:fixed','eyewear','G14',10,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G15:fixed','eyewear','G15',10,ARRAY['husky','deer','penguin','fox','polar','owl','hare']),
('eyewear:G16:fixed','eyewear','G16',10,ARRAY['husky','deer','penguin','fox','polar','owl','hare']);
GRANT SELECT ON expected_accessories TO authenticated;
CREATE TEMP TABLE existing_fingerprints(table_schema text, table_name text, row_count bigint, digest text);
DO $before$
DECLARE r record; n bigint; h text;
BEGIN
 FOR r IN SELECT schemaname,tablename FROM pg_tables WHERE schemaname IN ('public','auth','elf_admin_private','elf_village_private','elf_family_private') LOOP
  EXECUTE format('SELECT count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'''' ORDER BY md5(to_jsonb(t)::text)),'''')) FROM %I.%I t',r.schemaname,r.tablename) INTO n,h;
  INSERT INTO existing_fingerprints VALUES(r.schemaname,r.tablename,n,h);
 END LOOP;
 IF (SELECT count(*) FROM expected_accessories)<>58 OR (SELECT sum(price) FROM expected_accessories)<>494 THEN RAISE EXCEPTION 'Invalid expected catalogue'; END IF;
 IF EXISTS(SELECT 1 FROM expected_accessories WHERE elf_village_private.companion_checkout_price(item) IS NOT NULL) THEN RAISE EXCEPTION 'New SKU already in baseline'; END IF;
END $before$;
CREATE TEMP TABLE old_prices AS
SELECT item,elf_village_private.companion_checkout_price(item) AS price FROM (
 SELECT base||':'||colour AS item FROM unnest(ARRAY['neck:plain','neck:bell','neck:star','neck:bow','neck:scarf','neck:tie','neck:heart','neck:moon','neck:snowflake','neck:medal','neck:bandana','neck:hollyTag','neck:pawTag','neck:candyTag','neck:giftTag','neck:treeTag','neck:bellDuo','neck:crystalTag','neck:gemTag','neck:cookieTag','neck:ribbonTag','neck:flowerTag','neck:crownTag','neck:compassTag','neck:knitScarf','neck:tartanBandana','dress:santa','dress:beanie','dress:bobble','dress:headbow','dress:holly','dress:lights','dress:baubles','eyewear:round','eyewear:square','eyewear:sunglasses','bodywear:jumper','bodywear:coat','bodywear:C01','bodywear:C02','bodywear:C03','bodywear:C04','bodywear:C05','bodywear:C06','bodywear:C07','bodywear:C08','bodywear:C09','bodywear:C10','bodywear:C11','bodywear:C12','bodywear:C13','bodywear:C14','bodywear:C15','bodywear:C16','bodywear:C17','bodywear:C18','bodywear:C19','bodywear:C20']) base CROSS JOIN unnest(ARRAY['black','red','green','blue','gold','purple','pink','ice','fixed']) colour
 UNION SELECT unnest(ARRAY['toy:tennis:fixed','toy:football:fixed','toy:candy:fixed','toy:basketball:fixed','toy:pudding:fixed','toy:gold:fixed','toy:championship:fixed','toy:snow:fixed','toy:beach:fixed','toy:golf:fixed','toy:eight:fixed','toy:rainbow:fixed','toy:watermelon:fixed','toy:ladybird:fixed','toy:ginger:fixed','toy:flake:fixed','toy:bauble:fixed','toy:present:fixed','toy:disco:fixed','toy:earth:fixed','toy:moon:fixed','toy:crystal:fixed','toy:galaxy:fixed'])
) x;
BEGIN;
\i /tmp/dec18-companion-accessories.sql
DO $verify_migration$
DECLARE r record; n bigint; h text;
BEGIN
 FOR r IN SELECT * FROM existing_fingerprints LOOP
  EXECUTE format('SELECT count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'''' ORDER BY md5(to_jsonb(t)::text)),'''')) FROM %I.%I t',r.table_schema,r.table_name) INTO n,h;
  IF n IS DISTINCT FROM r.row_count OR h IS DISTINCT FROM r.digest THEN RAISE EXCEPTION 'Migration modified %.%',r.table_schema,r.table_name; END IF;
 END LOOP;
 IF EXISTS(SELECT 1 FROM old_prices WHERE price IS DISTINCT FROM elf_village_private.companion_checkout_price(item)) THEN RAISE EXCEPTION 'Existing accessory price or validity changed'; END IF;
 IF EXISTS(SELECT 1 FROM expected_accessories WHERE price IS DISTINCT FROM elf_village_private.companion_checkout_price(item) OR item IS DISTINCT FROM elf_village_private.companion_variant(prop,variant,'red') OR item IS DISTINCT FROM elf_village_private.companion_variant(prop,variant,'black')) THEN RAISE EXCEPTION 'New price or variant differs from approved artwork catalogue'; END IF;
 IF EXISTS(SELECT 1 FROM expected_accessories WHERE elf_village_private.companion_checkout_price(prop||':'||variant||':red') IS NOT NULL) THEN RAISE EXCEPTION 'Noncanonical colour variant accepted'; END IF;
 IF elf_village_private.companion_checkout_price('dress:H99:fixed') IS NOT NULL OR elf_village_private.companion_checkout_price('eyewear:G99:fixed') IS NOT NULL THEN RAISE EXCEPTION 'Unknown SKU accepted'; END IF;
 RAISE NOTICE 'PASS: exact migration, all database row fingerprints, 58 prices and canonical SKUs, % legacy price/validity cases', (SELECT count(*) FROM old_prices);
END $verify_migration$;
COMMIT;
BEGIN;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
SELECT set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000002","session_id":"00000000-0000-4000-8000-000000000010","role":"authenticated"}',true);
INSERT INTO elf_admin_private.snowball_wallets(player_id,balance) VALUES ('00000000-0000-4000-8000-000000000002',1000) ON CONFLICT(player_id) DO UPDATE SET balance=1000;
SELECT elf_village_private.refill_adoptions();
INSERT INTO elf_village_private.adoption_residents(id,species,appearance) VALUES ('00000000-0000-4000-8000-000000000098','husky','{"name":"Fixture Pup"}');
SET LOCAL ROLE authenticated;
DO $purchase$
DECLARE r record; denied boolean; response jsonb;
BEGIN
 PERFORM public.elf_village_purchase('adopt','00000000-0000-4000-8000-000000000098');
 PERFORM public.elf_village_purchase('buy','dress:beanie:red');
 PERFORM public.elf_village_purchase('buy','eyewear:sunglasses:black');
 FOR r IN SELECT * FROM expected_accessories ORDER BY item LOOP
  denied:=false;
  BEGIN PERFORM public.elf_village_save_look('husky',jsonb_build_object('name','Fixture Pup',r.prop,r.variant)); EXCEPTION WHEN raise_exception THEN IF SQLERRM='Accessory not owned' THEN denied:=true; ELSE RAISE; END IF; END;
  IF NOT denied THEN RAISE EXCEPTION 'Unowned SKU could be equipped: %',r.item; END IF;
  response:=public.elf_village_purchase('buy',r.item);
  IF NOT (response->'owned' ? r.item) THEN RAISE EXCEPTION 'Missing purchase in wardrobe: %',r.item; END IF;
  IF response IS DISTINCT FROM public.elf_village_purchase('buy',r.item) THEN RAISE EXCEPTION 'Repeated purchase changed state: %',r.item; END IF;
 END LOOP;
 denied:=false;
 BEGIN PERFORM public.elf_village_purchase('buy','dress:H99:fixed'); EXCEPTION WHEN raise_exception THEN IF SQLERRM='Unknown accessory' THEN denied:=true; ELSE RAISE; END IF; END;
 IF NOT denied THEN RAISE EXCEPTION 'Unknown SKU purchase accepted'; END IF;
 RAISE NOTICE 'PASS: all 58 purchases, replay, unowned equip denial and unknown purchase denial';
END $purchase$;
RESET ROLE;
DO $$ BEGIN
 IF (SELECT balance FROM elf_admin_private.snowball_wallets WHERE player_id='00000000-0000-4000-8000-000000000002') IS DISTINCT FROM 462 THEN RAISE EXCEPTION 'Wallet debit mismatch'; END IF;
 IF (SELECT count(*) FROM elf_village_private.wardrobe w JOIN expected_accessories e USING(item) WHERE player_id='00000000-0000-4000-8000-000000000002')<>58 THEN RAISE EXCEPTION 'Ownership mismatch'; END IF;
 RAISE NOTICE 'PASS: 494 snowball debit for 58 new items, plus 25 adoption and 19 legacy purchase; no double debit';
END $$;

UPDATE elf_village_private.adoption_residents SET species='husky' WHERE id='00000000-0000-4000-8000-000000000098';
UPDATE elf_village_private.companions SET species='husky',appearance='{"name":"Fixture Pup"}' WHERE player_id='00000000-0000-4000-8000-000000000002';
SET LOCAL ROLE authenticated;
DO $equip$
DECLARE r record; d jsonb; response jsonb; denied boolean;
BEGIN
 FOR r IN SELECT * FROM expected_accessories ORDER BY item LOOP
  d:=jsonb_build_object('name','Fixture Pup',r.prop,r.variant);
  IF 'husky'=ANY(r.species) THEN
   response:=public.elf_village_save_look('husky',d);
   IF response->'looks'->'husky' IS DISTINCT FROM d THEN RAISE EXCEPTION 'Equip/return mismatch: husky %',r.item; END IF;
  ELSE
   denied:=false;
   BEGIN PERFORM public.elf_village_save_look('husky',d); EXCEPTION WHEN raise_exception THEN IF SQLERRM='Headwear is not compatible with this companion' THEN denied:=true; ELSE RAISE; END IF; END;
   IF NOT denied THEN RAISE EXCEPTION 'Incompatible item accepted: husky %',r.item; END IF;
  END IF;
 END LOOP;
 RAISE NOTICE 'PASS: all 58 compatibility and persisted equip cases for husky';
END $equip$;
RESET ROLE;

UPDATE elf_village_private.adoption_residents SET species='deer' WHERE id='00000000-0000-4000-8000-000000000098';
UPDATE elf_village_private.companions SET species='deer',appearance='{"name":"Fixture Pup"}' WHERE player_id='00000000-0000-4000-8000-000000000002';
SET LOCAL ROLE authenticated;
DO $equip$
DECLARE r record; d jsonb; response jsonb; denied boolean;
BEGIN
 FOR r IN SELECT * FROM expected_accessories ORDER BY item LOOP
  d:=jsonb_build_object('name','Fixture Pup',r.prop,r.variant);
  IF 'deer'=ANY(r.species) THEN
   response:=public.elf_village_save_look('deer',d);
   IF response->'looks'->'deer' IS DISTINCT FROM d THEN RAISE EXCEPTION 'Equip/return mismatch: deer %',r.item; END IF;
  ELSE
   denied:=false;
   BEGIN PERFORM public.elf_village_save_look('deer',d); EXCEPTION WHEN raise_exception THEN IF SQLERRM='Headwear is not compatible with this companion' THEN denied:=true; ELSE RAISE; END IF; END;
   IF NOT denied THEN RAISE EXCEPTION 'Incompatible item accepted: deer %',r.item; END IF;
  END IF;
 END LOOP;
 RAISE NOTICE 'PASS: all 58 compatibility and persisted equip cases for deer';
END $equip$;
RESET ROLE;

UPDATE elf_village_private.adoption_residents SET species='penguin' WHERE id='00000000-0000-4000-8000-000000000098';
UPDATE elf_village_private.companions SET species='penguin',appearance='{"name":"Fixture Pup"}' WHERE player_id='00000000-0000-4000-8000-000000000002';
SET LOCAL ROLE authenticated;
DO $equip$
DECLARE r record; d jsonb; response jsonb; denied boolean;
BEGIN
 FOR r IN SELECT * FROM expected_accessories ORDER BY item LOOP
  d:=jsonb_build_object('name','Fixture Pup',r.prop,r.variant);
  IF 'penguin'=ANY(r.species) THEN
   response:=public.elf_village_save_look('penguin',d);
   IF response->'looks'->'penguin' IS DISTINCT FROM d THEN RAISE EXCEPTION 'Equip/return mismatch: penguin %',r.item; END IF;
  ELSE
   denied:=false;
   BEGIN PERFORM public.elf_village_save_look('penguin',d); EXCEPTION WHEN raise_exception THEN IF SQLERRM='Headwear is not compatible with this companion' THEN denied:=true; ELSE RAISE; END IF; END;
   IF NOT denied THEN RAISE EXCEPTION 'Incompatible item accepted: penguin %',r.item; END IF;
  END IF;
 END LOOP;
 RAISE NOTICE 'PASS: all 58 compatibility and persisted equip cases for penguin';
END $equip$;
RESET ROLE;

UPDATE elf_village_private.adoption_residents SET species='fox' WHERE id='00000000-0000-4000-8000-000000000098';
UPDATE elf_village_private.companions SET species='fox',appearance='{"name":"Fixture Pup"}' WHERE player_id='00000000-0000-4000-8000-000000000002';
SET LOCAL ROLE authenticated;
DO $equip$
DECLARE r record; d jsonb; response jsonb; denied boolean;
BEGIN
 FOR r IN SELECT * FROM expected_accessories ORDER BY item LOOP
  d:=jsonb_build_object('name','Fixture Pup',r.prop,r.variant);
  IF 'fox'=ANY(r.species) THEN
   response:=public.elf_village_save_look('fox',d);
   IF response->'looks'->'fox' IS DISTINCT FROM d THEN RAISE EXCEPTION 'Equip/return mismatch: fox %',r.item; END IF;
  ELSE
   denied:=false;
   BEGIN PERFORM public.elf_village_save_look('fox',d); EXCEPTION WHEN raise_exception THEN IF SQLERRM='Headwear is not compatible with this companion' THEN denied:=true; ELSE RAISE; END IF; END;
   IF NOT denied THEN RAISE EXCEPTION 'Incompatible item accepted: fox %',r.item; END IF;
  END IF;
 END LOOP;
 RAISE NOTICE 'PASS: all 58 compatibility and persisted equip cases for fox';
END $equip$;
RESET ROLE;

UPDATE elf_village_private.adoption_residents SET species='polar' WHERE id='00000000-0000-4000-8000-000000000098';
UPDATE elf_village_private.companions SET species='polar',appearance='{"name":"Fixture Pup"}' WHERE player_id='00000000-0000-4000-8000-000000000002';
SET LOCAL ROLE authenticated;
DO $equip$
DECLARE r record; d jsonb; response jsonb; denied boolean;
BEGIN
 FOR r IN SELECT * FROM expected_accessories ORDER BY item LOOP
  d:=jsonb_build_object('name','Fixture Pup',r.prop,r.variant);
  IF 'polar'=ANY(r.species) THEN
   response:=public.elf_village_save_look('polar',d);
   IF response->'looks'->'polar' IS DISTINCT FROM d THEN RAISE EXCEPTION 'Equip/return mismatch: polar %',r.item; END IF;
  ELSE
   denied:=false;
   BEGIN PERFORM public.elf_village_save_look('polar',d); EXCEPTION WHEN raise_exception THEN IF SQLERRM='Headwear is not compatible with this companion' THEN denied:=true; ELSE RAISE; END IF; END;
   IF NOT denied THEN RAISE EXCEPTION 'Incompatible item accepted: polar %',r.item; END IF;
  END IF;
 END LOOP;
 RAISE NOTICE 'PASS: all 58 compatibility and persisted equip cases for polar';
END $equip$;
RESET ROLE;

UPDATE elf_village_private.adoption_residents SET species='owl' WHERE id='00000000-0000-4000-8000-000000000098';
UPDATE elf_village_private.companions SET species='owl',appearance='{"name":"Fixture Pup"}' WHERE player_id='00000000-0000-4000-8000-000000000002';
SET LOCAL ROLE authenticated;
DO $equip$
DECLARE r record; d jsonb; response jsonb; denied boolean;
BEGIN
 FOR r IN SELECT * FROM expected_accessories ORDER BY item LOOP
  d:=jsonb_build_object('name','Fixture Pup',r.prop,r.variant);
  IF 'owl'=ANY(r.species) THEN
   response:=public.elf_village_save_look('owl',d);
   IF response->'looks'->'owl' IS DISTINCT FROM d THEN RAISE EXCEPTION 'Equip/return mismatch: owl %',r.item; END IF;
  ELSE
   denied:=false;
   BEGIN PERFORM public.elf_village_save_look('owl',d); EXCEPTION WHEN raise_exception THEN IF SQLERRM='Headwear is not compatible with this companion' THEN denied:=true; ELSE RAISE; END IF; END;
   IF NOT denied THEN RAISE EXCEPTION 'Incompatible item accepted: owl %',r.item; END IF;
  END IF;
 END LOOP;
 RAISE NOTICE 'PASS: all 58 compatibility and persisted equip cases for owl';
END $equip$;
RESET ROLE;

UPDATE elf_village_private.adoption_residents SET species='hare' WHERE id='00000000-0000-4000-8000-000000000098';
UPDATE elf_village_private.companions SET species='hare',appearance='{"name":"Fixture Pup"}' WHERE player_id='00000000-0000-4000-8000-000000000002';
SET LOCAL ROLE authenticated;
DO $equip$
DECLARE r record; d jsonb; response jsonb; denied boolean;
BEGIN
 FOR r IN SELECT * FROM expected_accessories ORDER BY item LOOP
  d:=jsonb_build_object('name','Fixture Pup',r.prop,r.variant);
  IF 'hare'=ANY(r.species) THEN
   response:=public.elf_village_save_look('hare',d);
   IF response->'looks'->'hare' IS DISTINCT FROM d THEN RAISE EXCEPTION 'Equip/return mismatch: hare %',r.item; END IF;
  ELSE
   denied:=false;
   BEGIN PERFORM public.elf_village_save_look('hare',d); EXCEPTION WHEN raise_exception THEN IF SQLERRM='Headwear is not compatible with this companion' THEN denied:=true; ELSE RAISE; END IF; END;
   IF NOT denied THEN RAISE EXCEPTION 'Incompatible item accepted: hare %',r.item; END IF;
  END IF;
 END LOOP;
 RAISE NOTICE 'PASS: all 58 compatibility and persisted equip cases for hare';
END $equip$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $legacy$
DECLARE response jsonb; d jsonb:='{"name":"Fixture Pup","dress":"beanie","dressColor":"red","eyewear":"sunglasses","glassesColor":"black"}';
BEGIN
 response:=public.elf_village_save_look('hare',d);
 IF response->'looks'->'hare' IS DISTINCT FROM d THEN RAISE EXCEPTION 'Legacy items no longer equippable'; END IF;
 PERFORM public.elf_village_save_look('hare','{"name":"Fixture Pup","dress":"H07","eyewear":"G01"}');
END $legacy$;
RESET ROLE;
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM elf_village_private.companions WHERE player_id='00000000-0000-4000-8000-000000000002' AND appearance->>'dress'='H07' AND appearance->>'eyewear'='G01') THEN RAISE EXCEPTION 'Persisted appearance missing'; END IF;
 IF elf_village_private.gift_owned_available('00000000-0000-4000-8000-000000000002','dress:H07:fixed') IS DISTINCT FROM 0 OR elf_village_private.gift_owned_available('00000000-0000-4000-8000-000000000002','eyewear:G01:fixed') IS DISTINCT FROM 0 OR elf_village_private.gift_owned_available('00000000-0000-4000-8000-000000000002','dress:H08:fixed') IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'Gift eligibility mismatch'; END IF;
 RAISE NOTICE 'PASS: legacy accessories still equip; new headwear/eyewear persist; equipped gift blocked and unequipped gift eligible';
END $$;
SELECT set_config('request.jwt.claim.sub','',true);
SELECT set_config('request.jwt.claims','{"role":"anon"}',true);
SET LOCAL ROLE anon;
DO $anon$
DECLARE denied boolean;
BEGIN
 denied:=false;
 BEGIN PERFORM public.elf_village_purchase('buy','dress:H07:fixed'); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Anonymous purchase accepted'; END IF;
 denied:=false;
 BEGIN PERFORM public.elf_village_save_look('hare','{"dress":"H07"}'); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Anonymous equip accepted'; END IF;
 RAISE NOTICE 'PASS: anonymous purchase and equip denied';
END $anon$;
RESET ROLE;
ROLLBACK;
DO $rollback$
DECLARE r record; n bigint; h text;
BEGIN
 FOR r IN SELECT * FROM existing_fingerprints LOOP
  EXECUTE format('SELECT count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'''' ORDER BY md5(to_jsonb(t)::text)),'''')) FROM %I.%I t',r.table_schema,r.table_name) INTO n,h;
  IF n IS DISTINCT FROM r.row_count OR h IS DISTINCT FROM r.digest THEN RAISE EXCEPTION 'Rehearsal did not restore %.%',r.table_schema,r.table_name; END IF;
 END LOOP;
 RAISE NOTICE 'PASS: all synthetic data restored after rollback';
END $rollback$;
