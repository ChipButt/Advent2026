-- Workshop only: allow traditional tartan and shared seven colour variants.
DO $pj$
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
END $pj$;