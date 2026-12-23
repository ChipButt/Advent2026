-- Workshop only. Add separately purchasable fleece pyjama top and bottoms.
DO $pj$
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
END $pj$;