-- Disposable synthetic fixture only.
BEGIN;
DO $$ BEGIN IF current_database() <> 'elf_rehearsal_dec18' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
SELECT set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000002","session_id":"00000000-0000-4000-8000-000000000010","role":"authenticated"}',true);
INSERT INTO elf_admin_private.snowball_wallets(player_id,balance) VALUES ('00000000-0000-4000-8000-000000000002',1000) ON CONFLICT(player_id) DO UPDATE SET balance=1000;
SET LOCAL ROLE authenticated;
DO $test$
DECLARE denied boolean:=false; req uuid:='00000000-0000-4000-8000-000000000098';
BEGIN
 BEGIN PERFORM public.elf_village_shop_equip('clothing:trousers:10:3'); EXCEPTION WHEN raise_exception THEN IF SQLERRM='Item not owned' THEN denied:=true; ELSE RAISE; END IF; END;
 IF NOT denied THEN RAISE EXCEPTION 'Unowned legwear equipped'; END IF;
 PERFORM public.elf_village_shop_buy('clothing:trousers:10:3',req);
 PERFORM public.elf_village_shop_buy('clothing:trousers:10:3',req);
 PERFORM public.elf_village_shop_equip('clothing:trousers:10:3');
END $test$;
RESET ROLE;
DO $verify$
BEGIN
 IF (SELECT quantity FROM elf_village_private.shop_inventory WHERE player_id='00000000-0000-4000-8000-000000000002' AND item='clothing:trousers:10:3') IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'Legwear replay inventory mismatch'; END IF;
 IF (SELECT balance FROM elf_admin_private.snowball_wallets WHERE player_id='00000000-0000-4000-8000-000000000002') IS DISTINCT FROM (1000-(SELECT price FROM elf_village_private.shop_catalog WHERE item='clothing:trousers:10:3')) THEN RAISE EXCEPTION 'Legwear replay debit mismatch'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id='00000000-0000-4000-8000-000000000002' AND avatar_config->>'trousers'='10' AND avatar_config->>'bottomColor'='3' AND avatar_config->>'fullOutfit'='0') THEN RAISE EXCEPTION 'Legwear equip persistence mismatch'; END IF;
END $verify$;
SET LOCAL ROLE authenticated;
DO $topper$
DECLARE denied boolean:=false; d jsonb:='{"roof":1,"door":2,"treeStyle":"fir","decorations":[{"key":"topperCrystalGold","x":304,"y":130}]}'; 
BEGIN
 BEGIN PERFORM public.elf_village_save_cottage(d); EXCEPTION WHEN raise_exception THEN IF SQLERRM='Decoration not owned' THEN denied:=true; ELSE RAISE; END IF; END;
 IF NOT denied THEN RAISE EXCEPTION 'Unowned topper accepted'; END IF;
 PERFORM public.elf_village_shop_buy('tree:topperCrystalGold','00000000-0000-4000-8000-000000000099');
 PERFORM public.elf_village_shop_buy('tree:topperCrystalGold','00000000-0000-4000-8000-000000000099');
 PERFORM public.elf_village_shop_buy('tree:topperCrystalSilver','00000000-0000-4000-8000-000000000100');
 IF public.elf_village_save_cottage(d) IS DISTINCT FROM d THEN RAISE EXCEPTION 'Topper save mismatch'; END IF;
 denied:=false;
 BEGIN PERFORM public.elf_village_save_cottage(jsonb_set(d,'{decorations}',(d->'decorations')||'[{"key":"topperCrystalSilver","x":304,"y":130}]'::jsonb)); EXCEPTION WHEN raise_exception THEN IF SQLERRM='Only one tree topper' THEN denied:=true; ELSE RAISE; END IF; END;
 IF NOT denied THEN RAISE EXCEPTION 'Multiple toppers accepted'; END IF;
END $topper$;
RESET ROLE;
DO $verify_topper$
BEGIN
 IF (SELECT quantity FROM elf_village_private.shop_inventory WHERE player_id='00000000-0000-4000-8000-000000000002' AND item='tree:topperCrystalGold') IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'Topper replay inventory mismatch'; END IF;
 IF (SELECT balance FROM elf_admin_private.snowball_wallets WHERE player_id='00000000-0000-4000-8000-000000000002') IS DISTINCT FROM (1000-(SELECT sum(price) FROM elf_village_private.shop_catalog WHERE item IN ('clothing:trousers:10:3','tree:topperCrystalGold','tree:topperCrystalSilver'))) THEN RAISE EXCEPTION 'Topper replay debit mismatch'; END IF;
 IF NOT EXISTS(SELECT 1 FROM elf_village_private.cottages WHERE player_id='00000000-0000-4000-8000-000000000002' AND design->'decorations'='[{"key":"topperCrystalGold","x":304,"y":130}]'::jsonb) THEN RAISE EXCEPTION 'Topper persistence mismatch'; END IF;
END $verify_topper$;
-- Verify anonymous callers cannot mutate the newly extended catalogue paths.
SELECT set_config('request.jwt.claim.sub','',true);
SELECT set_config('request.jwt.claims','{"role":"anon"}',true);
SET LOCAL ROLE anon;
DO $anon$
DECLARE denied boolean;
BEGIN
 denied:=false;
 BEGIN PERFORM public.elf_village_shop_buy('clothing:trousers:10:3','00000000-0000-4000-8000-000000000101'); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Anonymous legwear purchase accepted'; END IF;
 denied:=false;
 BEGIN PERFORM public.elf_village_shop_equip('clothing:trousers:10:3'); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Anonymous legwear equip accepted'; END IF;
 denied:=false;
 BEGIN PERFORM public.elf_village_save_cottage('{"roof":1,"door":2,"treeStyle":"fir","decorations":[{"key":"topperCrystalGold","x":304,"y":130}]}'::jsonb); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Anonymous topper save accepted'; END IF;
END $anon$;
RESET ROLE;
ROLLBACK;
