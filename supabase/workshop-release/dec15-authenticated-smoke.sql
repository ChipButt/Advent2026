-- Synthetic disposable database only. No real accounts or report submissions.
BEGIN;
DO $$ BEGIN IF current_database() <> 'elf_rehearsal_dec15' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
SELECT set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000002","session_id":"00000000-0000-4000-8000-000000000010","role":"authenticated"}',true);
-- Give the synthetic recipient a real catalogue item, only inside this rollback.
UPDATE elf_village_private.player_gifts SET item='clothing:held:24',contents='{"clothing:held:24":1}' WHERE id='00000000-0000-4000-8000-000000000013';
-- Fund only the disposable synthetic wallet for the purchase/replay test.
INSERT INTO elf_admin_private.snowball_wallets(player_id,balance) VALUES ('00000000-0000-4000-8000-000000000002',1000) ON CONFLICT(player_id) DO UPDATE SET balance=1000;
SET LOCAL ROLE authenticated;
DO $test$
DECLARE d jsonb; denied boolean:=false;
BEGIN
 d:=public.elf_village_directory();
 IF d->>'owner' IS DISTINCT FROM '00000000-0000-4000-8000-000000000002' OR jsonb_typeof(d->'players') IS DISTINCT FROM 'array' OR jsonb_typeof(d->'store') IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Invalid authenticated directory'; END IF;
 d:=public.elf_village_store();
 IF jsonb_typeof(d) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Invalid authenticated store'; END IF;
 BEGIN PERFORM public.elf_admin_humbug_list(); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Player could read private reports'; END IF;
 denied:=false;
 BEGIN PERFORM public.elf_admin_humbug_image('00000000-0000-4000-8000-000000000016'); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Player could read private screenshot'; END IF;
 denied:=false;
 BEGIN PERFORM public.elf_admin_humbug_status('00000000-0000-4000-8000-000000000016','resolved'); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Player could change report status'; END IF;
 RAISE NOTICE 'PASS: authenticated village directory/store and report authorization';
END $test$;
DO $gift$
DECLARE d jsonb; gift_id uuid:='00000000-0000-4000-8000-000000000013'; design jsonb:='{"roof":1,"door":2,"treeStyle":"fir","decorations":[]}';
BEGIN
 d:=public.elf_village_gift_inbox();
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(d) g WHERE g->>'id'=gift_id::text AND g->>'opened'='false' AND g->>'item' IS NULL) THEN RAISE EXCEPTION 'Unopened gift missing or exposed'; END IF;
 PERFORM public.elf_village_gift_ack(ARRAY[gift_id]);
 d:=public.elf_village_gift_open(gift_id);
 IF d->>'item' IS DISTINCT FROM 'clothing:held:24' THEN RAISE EXCEPTION 'Gift item mismatch'; END IF;
 PERFORM public.elf_village_gift_open(gift_id);
 PERFORM public.elf_village_gift_view('clothing:held:24');
 d:=public.elf_village_save_cottage(design);
 IF d IS DISTINCT FROM design THEN RAISE EXCEPTION 'Cottage save mismatch'; END IF;
 RAISE NOTICE 'PASS: authenticated gift acknowledgement/open/replay/view and cottage save';
END $gift$;
DO $shop$
DECLARE d jsonb; request_id uuid:='00000000-0000-4000-8000-000000000099';
BEGIN
 d:=public.elf_village_shop_buy('clothing:held:25:0',request_id);
 PERFORM public.elf_village_shop_buy('clothing:held:25:0',request_id);
 PERFORM public.elf_village_shop_equip('clothing:held:25:0');
 RAISE NOTICE 'PASS: authenticated shop purchase/replay/equip';
END $shop$;
RESET ROLE;
DO $shop_verify$
BEGIN
 IF (SELECT quantity FROM elf_village_private.shop_inventory WHERE player_id='00000000-0000-4000-8000-000000000002' AND item='clothing:held:25:0') IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'Purchase replay inventory mismatch'; END IF;
 IF (SELECT balance FROM elf_admin_private.snowball_wallets WHERE player_id='00000000-0000-4000-8000-000000000002') IS DISTINCT FROM (1000-(SELECT price FROM elf_village_private.shop_catalog WHERE item='clothing:held:25:0')) THEN RAISE EXCEPTION 'Purchase replay wallet mismatch'; END IF;
 IF (SELECT avatar_config->>'held' FROM public.profiles WHERE id='00000000-0000-4000-8000-000000000002') IS DISTINCT FROM '25' THEN RAISE EXCEPTION 'Equip not persisted'; END IF;
END $shop_verify$;
DO $verify$
BEGIN
 IF (SELECT quantity FROM elf_village_private.shop_inventory WHERE player_id='00000000-0000-4000-8000-000000000002' AND item='clothing:held:24') IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'Gift replay duplicated or lost inventory'; END IF;
 IF NOT EXISTS(SELECT 1 FROM elf_village_private.player_gifts WHERE id='00000000-0000-4000-8000-000000000013' AND opened_at IS NOT NULL AND announced_at IS NOT NULL AND viewed_items ? 'clothing:held:24') THEN RAISE EXCEPTION 'Gift state not persisted'; END IF;
 IF NOT EXISTS(SELECT 1 FROM elf_village_private.cottages WHERE player_id='00000000-0000-4000-8000-000000000002' AND design->>'treeStyle'='fir') THEN RAISE EXCEPTION 'Cottage state not persisted'; END IF;
END $verify$;
-- Exercise adoption, free starter collar, appearance persistence and rehome.
INSERT INTO elf_village_private.adoption_residents(id,species,appearance) VALUES ('00000000-0000-4000-8000-000000000098','husky','{"name":"Fixture Pup"}');
SET LOCAL ROLE authenticated;
DO $companion$
BEGIN
 PERFORM public.elf_village_purchase('adopt','00000000-0000-4000-8000-000000000098');
 PERFORM public.elf_village_purchase('buy','neck:plain:red');
 PERFORM public.elf_village_save_look('husky','{"name":"Fixture Pup","eyeMode":"same"}');
END $companion$;
DO $care$
DECLARE a uuid:='00000000-0000-4000-8000-000000000002'; k uuid:='00000000-0000-4000-8000-000000000097';
BEGIN
 IF public.elf_village_award_action('care','pet',k) IS DISTINCT FROM true THEN RAISE EXCEPTION 'Pet care rejected'; END IF;
 IF public.elf_village_award_action('care','eat',k) IS DISTINCT FROM true THEN RAISE EXCEPTION 'Treat care rejected'; END IF;
 IF public.elf_village_award_action('care','play',k) IS DISTINCT FROM true THEN RAISE EXCEPTION 'Play care rejected'; END IF;
END $care$;
RESET ROLE;
DO $companion_verify$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM elf_village_private.companions WHERE player_id='00000000-0000-4000-8000-000000000002' AND resident_id='00000000-0000-4000-8000-000000000098' AND appearance->>'eyeMode'='same' AND appearance->>'name'='Fixture Pup') THEN RAISE EXCEPTION 'Adoption or appearance not persisted'; END IF;
 IF NOT EXISTS(SELECT 1 FROM elf_village_private.wardrobe WHERE player_id='00000000-0000-4000-8000-000000000002' AND item='neck:plain:red') THEN RAISE EXCEPTION 'Starter collar missing'; END IF;
 IF (SELECT balance FROM elf_admin_private.snowball_wallets WHERE player_id='00000000-0000-4000-8000-000000000002') IS DISTINCT FROM (980-(SELECT price FROM elf_village_private.shop_catalog WHERE item='clothing:held:25:0')) THEN RAISE EXCEPTION 'Adoption or starter collar debit mismatch'; END IF;
 IF (SELECT count(*) FROM elf_village_private.award_activity WHERE player_id='00000000-0000-4000-8000-000000000002' AND kind='care' AND day=current_date) IS DISTINCT FROM 1::bigint THEN RAISE EXCEPTION 'Care day missing or duplicated'; END IF;
 RAISE NOTICE 'PASS: authenticated companion care and daily award deduplication';
END $companion_verify$;
SET LOCAL ROLE authenticated;
SELECT public.elf_village_purchase('rehome','00000000-0000-4000-8000-000000000098') IS NOT NULL AS rehome_response;
RESET ROLE;
DO $rehome_verify$
BEGIN
 IF EXISTS(SELECT 1 FROM elf_village_private.companions WHERE player_id='00000000-0000-4000-8000-000000000002') THEN RAISE EXCEPTION 'Rehome failed'; END IF;
 IF NOT EXISTS(SELECT 1 FROM elf_village_private.companions WHERE player_id='00000000-0000-4000-8000-000000000001' AND resident_id='00000000-0000-4000-8000-000000000012') THEN RAISE EXCEPTION 'Other companion affected'; END IF;
 RAISE NOTICE 'PASS: authenticated adoption, starter collar, appearance and rehome';
END $rehome_verify$;
ROLLBACK;
