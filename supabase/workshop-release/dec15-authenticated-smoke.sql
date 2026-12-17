-- Synthetic disposable database only. No real accounts or report submissions.
BEGIN;
DO $$ BEGIN IF current_database() <> 'elf_rehearsal_dec15' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
SELECT set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000002","session_id":"00000000-0000-4000-8000-000000000010","role":"authenticated"}',true);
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
RESET ROLE;
ROLLBACK;
