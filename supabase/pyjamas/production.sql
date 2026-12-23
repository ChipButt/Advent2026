-- Elflympics live: approved clothing release. No score, balance, existing catalogue or real profile changes.
-- One atomic transaction; exact existing function guard, additive catalogue entries, bounded lock wait.
DO $clothing_release$
BEGIN
 PERFORM set_config('lock_timeout','2500ms',true);
 IF md5(pg_get_functiondef('elf_village_private.elf_colour_field(text)'::regprocedure)) <> 'e361d736c69c8fffebfb4c650ec52423' THEN RAISE EXCEPTION 'Live clothing preflight changed: elf_village_private.elf_colour_field(text)'; END IF;
 IF md5(pg_get_functiondef('elf_village_private.check_elf_clothing_variant()'::regprocedure)) <> '2b97c083485e6bcb9706d5a1e9ff6e6a' THEN RAISE EXCEPTION 'Live clothing preflight changed: elf_village_private.check_elf_clothing_variant()'; END IF;
 IF md5(pg_get_functiondef('elf_admin_private.fashion_editor(uuid,boolean)'::regprocedure)) <> '157ad5c21a7902ccc18332cf9d2c9662' THEN RAISE EXCEPTION 'Live clothing preflight changed: elf_admin_private.fashion_editor(uuid,boolean)'; END IF;
 IF EXISTS (SELECT 1 FROM elf_village_private.shop_catalog WHERE item ~ '^clothing:(fullOutfit:[67]|outfit:3[34]|trousers:3[01]|boots:8|outerwear:1)(:|$)') THEN RAISE EXCEPTION 'New clothing IDs already allocated'; END IF;
 DECLARE
  oldcheck text; newcheck text;
  oldfn text; newfn text;
  anchor text := $a$((avatar_config ->> 'fullOutfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text]))$a$;
  expanded text := $a$((avatar_config ->> 'fullOutfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text]))$a$;
BEGIN
  SELECT pg_get_constraintdef(oid) INTO STRICT oldcheck FROM pg_constraint
   WHERE conrelid='public.profiles'::regclass AND conname='profiles_avatar_config_valid';
  newcheck := replace(oldcheck,anchor,expanded);
  IF newcheck=oldcheck THEN RAISE EXCEPTION 'Expected live avatar constraint not found'; END IF;
  IF EXISTS (SELECT 1 FROM elf_village_private.shop_catalog WHERE item IN ('clothing:fullOutfit:6','clothing:fullOutfit:6:6')) THEN RAISE EXCEPTION 'Pyjama IDs already in use'; END IF;
  oldfn:=pg_get_functiondef('elf_village_private.elf_colour_field(text)'::regprocedure);
  newfn:=replace(oldfn,$a$when 'trousers' then 'bottomColor' end$a$,$a$when 'trousers' then 'bottomColor' when 'fullOutfit' then 'fullColor' end$a$);
  IF newfn=oldfn THEN RAISE EXCEPTION 'Colour mapping changed'; END IF;
  EXECUTE newfn;
  oldfn:=pg_get_functiondef('elf_village_private.check_elf_clothing_variant()'::regprocedure);
  newfn:=replace(oldfn,$a$array['hat','outfit','boots','trousers','held']$a$,$a$array['hat','outfit','boots','trousers','held','fullOutfit']$a$);
  IF newfn=oldfn THEN RAISE EXCEPTION 'Wardrobe ownership trigger changed'; END IF;
  EXECUTE newfn;
  EXECUTE 'ALTER TABLE public.profiles DROP CONSTRAINT profiles_avatar_config_valid';
  EXECUTE 'ALTER TABLE public.profiles ADD CONSTRAINT profiles_avatar_config_valid '||newcheck;
  INSERT INTO elf_village_private.shop_catalog(item,price,category,reusable)
   VALUES ('clothing:fullOutfit:6',20,'clothes',true),('clothing:fullOutfit:6:6',20,'clothes',true);
  IF elf_village_private.elf_colour_field('fullOutfit') IS DISTINCT FROM 'fullColor' THEN RAISE EXCEPTION 'Colour mapping verification failed'; END IF;
END;

 DECLARE oldcheck text; newcheck text; anchor text; expanded text; f text; maxval int;
BEGIN
 SELECT pg_get_constraintdef(oid) INTO STRICT oldcheck FROM pg_constraint
  WHERE conrelid='public.profiles'::regclass AND conname='profiles_avatar_config_valid';
 newcheck:=oldcheck;
 FOR f,maxval IN SELECT * FROM (VALUES ('outfit',32),('trousers',29)) as styles(field,last_value) LOOP
  anchor:=format('((avatar_config ->> %L::text) = ANY (ARRAY[%s]))',f,(SELECT string_agg(format('%L::text',i::text),', ' ORDER BY i) FROM generate_series(0,maxval) i));
  expanded:=format('((avatar_config ->> %L::text) = ANY (ARRAY[%s]))',f,(SELECT string_agg(format('%L::text',i::text),', ' ORDER BY i) FROM generate_series(0,maxval+1) i));
  IF position(anchor in newcheck)=0 THEN RAISE EXCEPTION 'Expected % range absent',f; END IF;
  newcheck:=replace(newcheck,anchor,expanded);
 END LOOP;
 IF EXISTS(SELECT 1 FROM elf_village_private.shop_catalog WHERE item IN ('clothing:outfit:33','clothing:outfit:33:6','clothing:trousers:30','clothing:trousers:30:6')) THEN RAISE EXCEPTION 'Pyjama piece IDs already in use'; END IF;
 EXECUTE 'ALTER TABLE public.profiles DROP CONSTRAINT profiles_avatar_config_valid';
 EXECUTE 'ALTER TABLE public.profiles ADD CONSTRAINT profiles_avatar_config_valid '||newcheck;
 INSERT INTO elf_village_private.shop_catalog(item,price,category,reusable) VALUES
 ('clothing:outfit:33',12,'clothes',true),('clothing:outfit:33:6',12,'clothes',true),
 ('clothing:trousers:30',8,'clothes',true),('clothing:trousers:30:6',8,'clothes',true);
END;

 DECLARE oldcheck text; newcheck text; anchor text; expanded text; f text; maxval int; r record;
BEGIN
 SELECT pg_get_constraintdef(oid) INTO STRICT oldcheck FROM pg_constraint
  WHERE conrelid='public.profiles'::regclass AND conname='profiles_avatar_config_valid';
 newcheck:=oldcheck;
 FOR f,maxval IN SELECT * FROM (VALUES ('fullOutfit',6),('outfit',33),('trousers',30)) as styles(field,last_value) LOOP
  anchor:=format('((avatar_config ->> %L::text) = ANY (ARRAY[%s]))',f,(SELECT string_agg(format('%L::text',i::text),', ' ORDER BY i) FROM generate_series(0,maxval) i));
  expanded:=format('((avatar_config ->> %L::text) = ANY (ARRAY[%s]))',f,(SELECT string_agg(format('%L::text',i::text),', ' ORDER BY i) FROM generate_series(0,maxval+1) i));
  IF position(anchor in newcheck)=0 THEN RAISE EXCEPTION 'Expected % range absent',f; END IF;
  newcheck:=replace(newcheck,anchor,expanded);
 END LOOP;
 FOR r IN SELECT * FROM (VALUES ('clothing:fullOutfit:6',20),('clothing:outfit:33',12),('clothing:trousers:30',8)) AS existing(item,price) LOOP
 IF NOT EXISTS(SELECT 1 FROM elf_village_private.shop_catalog c WHERE c.item=r.item AND c.price=r.price AND category='clothes' AND reusable)
 OR NOT EXISTS(SELECT 1 FROM elf_village_private.shop_catalog c WHERE c.item=r.item||':6' AND c.price=r.price AND category='clothes' AND reusable) THEN RAISE EXCEPTION 'Existing pyjama catalogue changed'; END IF;
 END LOOP;
 EXECUTE 'ALTER TABLE public.profiles DROP CONSTRAINT profiles_avatar_config_valid';
 EXECUTE 'ALTER TABLE public.profiles ADD CONSTRAINT profiles_avatar_config_valid '||newcheck;
 INSERT INTO elf_village_private.shop_catalog(item,price,category,reusable)
 SELECT item||':'||i,price,'clothes',true FROM (VALUES ('clothing:fullOutfit:6',20),('clothing:outfit:33',12),('clothing:trousers:30',8)) v(item,price) CROSS JOIN generate_series(0,5) i;
 INSERT INTO elf_village_private.shop_catalog(item,price,category,reusable)
 SELECT item,price,'clothes',true FROM (VALUES ('clothing:fullOutfit:7',20),('clothing:outfit:34',12),('clothing:trousers:31',8)) v(item,price)
 UNION ALL SELECT item||':'||i,price,'clothes',true FROM (VALUES ('clothing:fullOutfit:7',20),('clothing:outfit:34',12),('clothing:trousers:31',8)) v(item,price) CROSS JOIN generate_series(0,6) i;
END;

 DECLARE oldcheck text; newcheck text; oldfn text; newfn text;
 anchor text:=$a$(avatar_config - ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text])$a$;
 expanded text:=$a$(avatar_config - ARRAY['skin'::text, 'face'::text, 'hair'::text, 'hairColor'::text, 'eyes'::text, 'eyeColor'::text, 'mouth'::text, 'hat'::text, 'hatColor'::text, 'outfit'::text, 'outfitColor'::text, 'eyewear'::text, 'facialHair'::text, 'freckles'::text, 'earrings'::text, 'held'::text, 'silhouette'::text, 'lashes'::text, 'lips'::text, 'fullOutfit'::text, 'fullColor'::text, 'bottomColor'::text, 'shoeColor'::text, 'height'::text, 'build'::text, 'ear'::text, 'trousers'::text, 'boots'::text, 'bg'::text, 'outerwear'::text, 'outerColor'::text])$a$;
 bootanchor text:=$a$((avatar_config ->> 'boots'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text]))$a$;
 bootexpanded text:=$a$((avatar_config ->> 'boots'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text, '7'::text, '8'::text]))$a$;
BEGIN
 SELECT pg_get_constraintdef(oid) INTO STRICT oldcheck FROM pg_constraint WHERE conrelid='public.profiles'::regclass AND conname='profiles_avatar_config_valid';
 IF position(anchor in oldcheck)=0 OR position(bootanchor in oldcheck)=0 THEN RAISE EXCEPTION 'Expected avatar schema not found'; END IF;
 newcheck:=replace(replace(oldcheck,anchor,expanded),bootanchor,bootexpanded);
 IF EXISTS(SELECT 1 FROM elf_village_private.shop_catalog WHERE item IN ('clothing:boots:8','clothing:outerwear:1')) THEN RAISE EXCEPTION 'New product ID already in use'; END IF;
 oldfn:=pg_get_functiondef('elf_village_private.elf_colour_field(text)'::regprocedure);
 newfn:=replace(oldfn,$a$when 'fullOutfit' then 'fullColor' end$a$,$a$when 'fullOutfit' then 'fullColor' when 'outerwear' then 'outerColor' end$a$);
 IF newfn=oldfn THEN RAISE EXCEPTION 'Colour mapping changed'; END IF;
 EXECUTE newfn;
 oldfn:=pg_get_functiondef('elf_village_private.check_elf_clothing_variant()'::regprocedure);
 newfn:=replace(oldfn,$a$array['hat','outfit','boots','trousers','held','fullOutfit']$a$,$a$array['hat','outfit','boots','trousers','held','fullOutfit','outerwear']$a$);
 IF newfn=oldfn THEN RAISE EXCEPTION 'Ownership trigger changed'; END IF;
 EXECUTE newfn;
 oldfn:=pg_get_functiondef('elf_admin_private.fashion_editor(uuid,boolean)'::regprocedure);
 newfn:=replace(oldfn,$a$where session_row.initial_config->k is distinct from cfg->k);$a$,$a$where session_row.initial_config->k is distinct from cfg->k) OR coalesce(session_row.initial_config->>'outerwear','0') IS DISTINCT FROM coalesce(cfg->>'outerwear','0') OR (coalesce(cfg->>'outerwear','0')='1' AND coalesce(session_row.initial_config->>'outerwear','0')='1' AND session_row.initial_config->>'outerColor' IS DISTINCT FROM cfg->>'outerColor');$a$);
 IF newfn=oldfn THEN RAISE EXCEPTION 'Fashion editor changed'; END IF;
 EXECUTE newfn;
 EXECUTE 'ALTER TABLE public.profiles DROP CONSTRAINT profiles_avatar_config_valid';
 EXECUTE 'ALTER TABLE public.profiles ADD CONSTRAINT profiles_avatar_config_valid '||newcheck;
 ALTER TABLE public.profiles ADD CONSTRAINT profiles_outerwear_valid CHECK(
 avatar_config IS NULL OR (NOT(avatar_config ? 'outerwear') AND NOT(avatar_config ? 'outerColor')) OR
 (avatar_config ?& ARRAY['outerwear','outerColor'] AND jsonb_typeof(avatar_config->'outerwear')='number' AND avatar_config->>'outerwear' IN ('0','1') AND jsonb_typeof(avatar_config->'outerColor')='number' AND avatar_config->>'outerColor' IN ('0','1','2','3','4','5','6')));
 INSERT INTO elf_village_private.shop_catalog(item,price,category,reusable) VALUES ('clothing:boots:8',8,'clothes',true),('clothing:outerwear:1',16,'clothes',true);
 INSERT INTO elf_village_private.shop_catalog(item,price,category,reusable)
 SELECT 'clothing:boots:8:'||i,8,'clothes',true FROM generate_series(0,8) i
 UNION ALL SELECT 'clothing:outerwear:1:'||i,16,'clothes',true FROM generate_series(0,6) i;
END;
 IF (SELECT count(*) FROM elf_village_private.shop_catalog WHERE item ~ '^clothing:(fullOutfit:[67]|outfit:3[34]|trousers:3[01]|boots:8|outerwear:1)(:|$)') <> 66 THEN RAISE EXCEPTION 'New catalogue count incorrect'; END IF;
 -- Isolated synthetic fixture tests: all records and changes are rolled back by their own subtransaction.
 -- A failing test aborts the entire clothing migration.
 DECLARE a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); sa uuid:=gen_random_uuid(); sb uuid:=gen_random_uuid(); gid uuid:=gen_random_uuid(); gid2 uuid:=gen_random_uuid(); out jsonb; top text:='clothing:outfit:33:6'; bottom text:='clothing:trousers:30:6'; fullset text:='clothing:fullOutfit:6:6'; av jsonb:='{"skin":1,"face":0,"hair":0,"hairColor":0,"eyes":0,"eyeColor":2,"mouth":0,"hat":0,"hatColor":0,"outfit":0,"outfitColor":1,"eyewear":0,"facialHair":0,"freckles":0,"earrings":0,"held":0,"silhouette":0,"lashes":0,"lips":0,"fullOutfit":0,"fullColor":1,"bottomColor":0,"shoeColor":0,"height":2,"build":2,"ear":1,"trousers":0,"boots":0,"bg":0}'::jsonb; refused boolean:=false;
BEGIN
 BEGIN
  INSERT INTO auth.users(id,email,raw_user_meta_data,raw_app_meta_data) VALUES
    (a,'fixture-'||a||'@example.invalid','{"display_name":"Pyjama QA One"}','{}'),
    (b,'fixture-'||b||'@example.invalid','{"display_name":"Pyjama QA Two"}','{}');
  INSERT INTO auth.sessions(id,user_id,not_after) VALUES(sa,a,now()+interval '5 minutes'),(sb,b,now()+interval '5 minutes');
  UPDATE public.profiles SET avatar_config=av WHERE id IN(a,b);
  INSERT INTO elf_admin_private.snowball_wallets(player_id,balance) VALUES(a,100),(b,100) ON CONFLICT(player_id) DO UPDATE SET balance=100;
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',a::text,'role','authenticated','session_id',sa::text)::text,true);
  BEGIN PERFORM public.elf_village_shop_equip(top);
  EXCEPTION WHEN OTHERS THEN IF SQLERRM='Item not owned' THEN refused:=true; ELSE RAISE; END IF; END;
  IF NOT refused THEN RAISE EXCEPTION 'Unowned equip accepted'; END IF;
  out:=public.elf_village_checkout(jsonb_build_object(top,1,bottom,1,fullset,1),gen_random_uuid());
  IF (out->'inventory'->>top)::int IS DISTINCT FROM 1 OR (out->'inventory'->>bottom)::int IS DISTINCT FROM 1 OR (out->>'balance')::int IS DISTINCT FROM 60 THEN RAISE EXCEPTION 'Incorrect separate purchase'; END IF;
  out:=public.elf_village_shop_equip(fullset);
  IF out->'avatar'->>'fullOutfit' IS DISTINCT FROM '6' THEN RAISE EXCEPTION 'Existing full set regression'; END IF;
  out:=public.elf_village_shop_equip(top);
  IF out->'avatar'->>'outfit' IS DISTINCT FROM '33' OR out->'avatar'->>'fullOutfit' IS DISTINCT FROM '0' OR out->'avatar'->>'outfitColor' IS DISTINCT FROM '6' THEN RAISE EXCEPTION 'Top did not persist or clear full'; END IF;
  out:=public.elf_village_shop_equip(bottom);
  IF out->'avatar'->>'trousers' IS DISTINCT FROM '30' OR out->'avatar'->>'outfit' IS DISTINCT FROM '33' OR out->'avatar'->>'bottomColor' IS DISTINCT FROM '6' THEN RAISE EXCEPTION 'Bottom did not persist or preserve top'; END IF;
  out:=public.elf_village_gift_send(b,top,1,gid);
  out:=public.elf_village_gift_send(b,bottom,1,gid2);
  IF (out->>'balance')::int IS DISTINCT FROM 40 THEN RAISE EXCEPTION 'Gift price wrong'; END IF;
  PERFORM set_config('request.jwt.claim.sub',b::text,true);
  PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',b::text,'role','authenticated','session_id',sb::text)::text,true);
  out:=public.elf_village_gift_open(gid);
  IF (out->'shop'->'inventory'->>top)::int IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'Top gift missing'; END IF;
  out:=public.elf_village_gift_open(gid2);
  IF (out->'shop'->'inventory'->>bottom)::int IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'Bottom gift missing'; END IF;
  out:=public.elf_village_shop_equip(bottom);
  out:=public.elf_village_shop_equip(top);
  IF out->'avatar'->>'outfit' IS DISTINCT FROM '33' OR out->'avatar'->>'trousers' IS DISTINCT FROM '30' THEN RAISE EXCEPTION 'Gift outfit cannot equip both ways'; END IF;
  RAISE EXCEPTION 'QA_ROLLBACK_SUCCESS' USING errcode='ZX001';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN IF SQLERRM <> 'QA_ROLLBACK_SUCCESS' THEN RAISE; END IF; END;
 IF EXISTS(SELECT 1 FROM auth.users WHERE id IN(a,b)) OR EXISTS(SELECT 1 FROM public.profiles WHERE id IN(a,b)) THEN RAISE EXCEPTION 'Fixture rollback failed'; END IF;
END;

 DECLARE a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); sa uuid:=gen_random_uuid(); sb uuid:=gen_random_uuid(); gid uuid:=gen_random_uuid(); out jsonb; top text:='clothing:outfit:34:1'; bottom text:='clothing:trousers:30:2'; fullset text:='clothing:fullOutfit:7:4'; original text:='clothing:fullOutfit:6:6'; av jsonb:='{"skin":1,"face":0,"hair":0,"hairColor":0,"eyes":0,"eyeColor":2,"mouth":0,"hat":0,"hatColor":0,"outfit":0,"outfitColor":1,"eyewear":0,"facialHair":0,"freckles":0,"earrings":0,"held":0,"silhouette":0,"lashes":0,"lips":0,"fullOutfit":0,"fullColor":1,"bottomColor":0,"shoeColor":0,"height":2,"build":2,"ear":1,"trousers":0,"boots":0,"bg":0}'::jsonb; refused boolean:=false;
BEGIN
 BEGIN
  INSERT INTO auth.users(id,email,raw_user_meta_data,raw_app_meta_data) VALUES
    (a,'fixture-'||a||'@example.invalid','{"display_name":"Pyjama QA One"}','{}'),
    (b,'fixture-'||b||'@example.invalid','{"display_name":"Pyjama QA Two"}','{}');
  INSERT INTO auth.sessions(id,user_id,not_after) VALUES(sa,a,now()+interval '5 minutes'),(sb,b,now()+interval '5 minutes');
  UPDATE public.profiles SET avatar_config=av WHERE id IN(a,b);
  INSERT INTO elf_admin_private.snowball_wallets(player_id,balance) VALUES(a,100),(b,100) ON CONFLICT(player_id) DO UPDATE SET balance=100;
  INSERT INTO elf_village_private.shop_inventory(player_id,item,quantity) VALUES(a,original,1);
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',a::text,'role','authenticated','session_id',sa::text)::text,true);
  out:=public.elf_village_shop_equip(original);
  IF out->'avatar'->>'fullOutfit' IS DISTINCT FROM '6' OR out->'avatar'->>'fullColor' IS DISTINCT FROM '6' THEN RAISE EXCEPTION 'Existing full set regression'; END IF;
  out:=public.elf_village_checkout(jsonb_build_object(top,1,bottom,1,fullset,1),gen_random_uuid());
  IF (out->'inventory'->>top)::int IS DISTINCT FROM 1 OR (out->'inventory'->>bottom)::int IS DISTINCT FROM 1 OR (out->>'balance')::int IS DISTINCT FROM 60 THEN RAISE EXCEPTION 'Incorrect variant purchase'; END IF;
  out:=public.elf_village_shop_equip(fullset);
  IF out->'avatar'->>'fullOutfit' IS DISTINCT FROM '7' OR out->'avatar'->>'fullColor' IS DISTINCT FROM '4' THEN RAISE EXCEPTION 'Tartan full set failed'; END IF;
  out:=public.elf_village_shop_equip(top);
  out:=public.elf_village_shop_equip(bottom);
  IF out->'avatar'->>'trousers' IS DISTINCT FROM '30' OR out->'avatar'->>'outfit' IS DISTINCT FROM '34' OR out->'avatar'->>'bottomColor' IS DISTINCT FROM '2' OR out->'avatar'->>'outfitColor' IS DISTINCT FROM '1' OR out->'avatar'->>'fullOutfit' IS DISTINCT FROM '0' THEN RAISE EXCEPTION 'Mixed pattern/colour did not persist'; END IF;
  BEGIN UPDATE public.profiles SET avatar_config=avatar_config||'{"outfitColor":2}'::jsonb WHERE id=a;
  EXCEPTION WHEN OTHERS THEN IF SQLERRM='You do not own that colour of this clothing item' THEN refused:=true; ELSE RAISE; END IF; END;
  IF NOT refused THEN RAISE EXCEPTION 'Unowned colour accepted'; END IF;
  out:=public.elf_village_gift_send(b,fullset,1,gid);
  IF (out->>'balance')::int IS DISTINCT FROM 40 THEN RAISE EXCEPTION 'Gift price wrong'; END IF;
  PERFORM set_config('request.jwt.claim.sub',b::text,true);
  PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',b::text,'role','authenticated','session_id',sb::text)::text,true);
  out:=public.elf_village_gift_open(gid);
  IF (out->'shop'->'inventory'->>fullset)::int IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'Tartan gift missing'; END IF;
  out:=public.elf_village_shop_equip(fullset);
  IF out->'avatar'->>'fullColor' IS DISTINCT FROM '4' THEN RAISE EXCEPTION 'Gift colour not preserved'; END IF;
  RAISE EXCEPTION 'QA_ROLLBACK_SUCCESS' USING errcode='ZX001';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN IF SQLERRM <> 'QA_ROLLBACK_SUCCESS' THEN RAISE; END IF; END;
 IF EXISTS(SELECT 1 FROM auth.users WHERE id IN(a,b)) OR EXISTS(SELECT 1 FROM public.profiles WHERE id IN(a,b)) THEN RAISE EXCEPTION 'Fixture rollback failed'; END IF;
END;

 DECLARE a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); sa uuid:=gen_random_uuid(); sb uuid:=gen_random_uuid(); gid uuid:=gen_random_uuid(); gid2 uuid:=gen_random_uuid(); visit uuid:=gen_random_uuid(); out jsonb; robe text:='clothing:outerwear:1:2'; slipper text:='clothing:boots:8:6'; pj text:='clothing:fullOutfit:6:1'; oldav jsonb:='{"skin":1,"face":0,"hair":0,"hairColor":0,"eyes":0,"eyeColor":2,"mouth":0,"hat":0,"hatColor":0,"outfit":0,"outfitColor":1,"eyewear":0,"facialHair":0,"freckles":0,"earrings":0,"held":0,"silhouette":0,"lashes":0,"lips":0,"fullOutfit":0,"fullColor":1,"bottomColor":0,"shoeColor":0,"height":2,"build":2,"ear":1,"trousers":0,"boots":0,"bg":0}'::jsonb; refused boolean:=false; counted boolean;
BEGIN
 BEGIN
  INSERT INTO auth.users(id,email,raw_user_meta_data,raw_app_meta_data) VALUES
    (a,'fixture-'||a||'@example.invalid','{"display_name":"Robe QA One"}','{}'),
    (b,'fixture-'||b||'@example.invalid','{"display_name":"Robe QA Two"}','{}');
  INSERT INTO auth.sessions(id,user_id,not_after) VALUES(sa,a,now()+interval '5 minutes'),(sb,b,now()+interval '5 minutes');
  UPDATE public.profiles SET avatar_config=oldav WHERE id IN(a,b);
  INSERT INTO elf_admin_private.snowball_wallets(player_id,balance) VALUES(a,100),(b,100) ON CONFLICT(player_id) DO UPDATE SET balance=100;
  INSERT INTO elf_village_private.shop_inventory(player_id,item,quantity) VALUES(a,pj,1);
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',a::text,'role','authenticated','session_id',sa::text)::text,true);
  PERFORM elf_admin_private.fashion_editor(visit,false);
  UPDATE public.profiles SET avatar_config=avatar_config||'{"outerwear":0,"outerColor":6}'::jsonb WHERE id=a;
  counted:=elf_admin_private.fashion_editor(visit,true);
  IF counted IS DISTINCT FROM false THEN RAISE EXCEPTION 'Legacy optional fields counted as wardrobe change'; END IF;
  out:=public.elf_village_shop_equip(pj);
  IF out->'avatar'->>'fullOutfit' IS DISTINCT FROM '6' THEN RAISE EXCEPTION 'Existing pyjama regression'; END IF;
  BEGIN PERFORM public.elf_village_shop_equip(robe);
  EXCEPTION WHEN OTHERS THEN IF SQLERRM='Item not owned' THEN refused:=true; ELSE RAISE; END IF; END;
  IF NOT refused THEN RAISE EXCEPTION 'Unowned robe equipped'; END IF;
  out:=public.elf_village_checkout(jsonb_build_object(robe,1,slipper,1),gen_random_uuid());
  IF (out->'inventory'->>robe)::int IS DISTINCT FROM 1 OR (out->'inventory'->>slipper)::int IS DISTINCT FROM 1 OR (out->>'balance')::int IS DISTINCT FROM 76 THEN RAISE EXCEPTION 'Incorrect purchase'; END IF;
  visit:=gen_random_uuid();PERFORM elf_admin_private.fashion_editor(visit,false);
  out:=public.elf_village_shop_equip(robe);
  IF out->'avatar'->>'outerwear' IS DISTINCT FROM '1' OR out->'avatar'->>'outerColor' IS DISTINCT FROM '2' OR out->'avatar'->>'fullOutfit' IS DISTINCT FROM '6' OR out->'avatar'->>'fullColor' IS DISTINCT FROM '1' THEN RAISE EXCEPTION 'Robe replaced outfit'; END IF;
  counted:=elf_admin_private.fashion_editor(visit,true);
  IF counted IS DISTINCT FROM true THEN RAISE EXCEPTION 'Robe change not counted'; END IF;
  out:=public.elf_village_shop_equip(slipper);
  IF out->'avatar'->>'boots' IS DISTINCT FROM '8' OR out->'avatar'->>'outerwear' IS DISTINCT FROM '1' OR out->'avatar'->>'fullOutfit' IS DISTINCT FROM '6' THEN RAISE EXCEPTION 'Slippers replaced outfit'; END IF;
  UPDATE public.profiles SET avatar_config=avatar_config||'{"outerwear":0}'::jsonb WHERE id=a;
  out:=public.elf_village_shop();
  IF out->'avatar'->>'outerwear' IS DISTINCT FROM '0' OR out->'avatar'->>'fullOutfit' IS DISTINCT FROM '6' OR out->'avatar'->>'boots' IS DISTINCT FROM '8' THEN RAISE EXCEPTION 'Robe removal changed underlying clothes'; END IF;
  out:=public.elf_village_gift_send(b,robe,1,gid);
  out:=public.elf_village_gift_send(b,slipper,1,gid2);
  IF (out->>'balance')::int IS DISTINCT FROM 52 THEN RAISE EXCEPTION 'Gift price wrong'; END IF;
  PERFORM set_config('request.jwt.claim.sub',b::text,true);
  PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',b::text,'role','authenticated','session_id',sb::text)::text,true);
  out:=public.elf_village_gift_open(gid);
  IF (out->'shop'->'inventory'->>robe)::int IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'Robe gift missing'; END IF;
  out:=public.elf_village_gift_open(gid2);
  IF (out->'shop'->'inventory'->>slipper)::int IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'Slipper gift missing'; END IF;
  out:=public.elf_village_shop_equip(robe);
  out:=public.elf_village_shop_equip(slipper);
  IF out->'avatar'->>'outerwear' IS DISTINCT FROM '1' OR out->'avatar'->>'boots' IS DISTINCT FROM '8' THEN RAISE EXCEPTION 'Gift equip failed'; END IF;
  RAISE EXCEPTION 'QA_ROLLBACK_SUCCESS' USING errcode='ZX001';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN IF SQLERRM <> 'QA_ROLLBACK_SUCCESS' THEN RAISE; END IF; END;
 IF EXISTS(SELECT 1 FROM auth.users WHERE id IN(a,b)) OR EXISTS(SELECT 1 FROM public.profiles WHERE id IN(a,b)) THEN RAISE EXCEPTION 'Fixture rollback failed'; END IF;
END;
END $clothing_release$;