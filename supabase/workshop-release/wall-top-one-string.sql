-- Wall top now consumes one shared string; retain all existing validation and grants.
DO $migration$
DECLARE d text; f text;
BEGIN
 SELECT pg_get_functiondef('public.elf_village_save_cottage(jsonb)'::regprocedure) INTO d;
 SELECT pg_get_functiondef('elf_village_private.gift_owned_available(uuid,text)'::regprocedure) INTO f;
 d:=replace(replace(d, 'case when k=''door'' then 1 else 2 end','case when k in (''door'',''roof'') then 1 else 2 end'),'case when key=''door'' then 1 else 2 end','case when key in (''door'',''roof'') then 1 else 2 end');
 f:=replace(f,'case when key=''door'' then 1 else 2 end','case when key in (''door'',''roof'') then 1 else 2 end');
 IF position('k in (''door'',''roof'')' in d)=0 OR position('key in (''door'',''roof'')' in d)=0 OR position('key in (''door'',''roof'')' in f)=0 THEN RAISE EXCEPTION 'Expected shared light validation not found'; END IF;
 EXECUTE d; EXECUTE f;
END $migration$;
