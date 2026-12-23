-- Workshop only: enable one Polar Bear pyjama outfit using existing clothing inventory.
-- Do not apply to Elflympics live. Existing item ids and ownership remain unchanged.
DO $pj$
DECLARE
  oldcheck text; newcheck text;
  oldfn text; newfn text;
  anchor text := $a$((avatar_config ->> 'fullOutfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text]))$a$;
  expanded text := $a$((avatar_config ->> 'fullOutfit'::text) = ANY (ARRAY['0'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text]))$a$;
BEGIN
  SELECT pg_get_constraintdef(oid) INTO STRICT oldcheck FROM pg_constraint
   WHERE conrelid='public.profiles'::regclass AND conname='profiles_avatar_config_valid';
  newcheck := replace(oldcheck,anchor,expanded);
  IF newcheck=oldcheck THEN RAISE EXCEPTION 'Expected Workshop avatar constraint not found'; END IF;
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
END $pj$;