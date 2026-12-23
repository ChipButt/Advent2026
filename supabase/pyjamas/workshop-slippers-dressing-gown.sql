-- Workshop only: preserve old avatar JSON, add optional independent outerwear
-- and one footwear style, with existing per-colour ownership protection.
DO $robe$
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
END $robe$;