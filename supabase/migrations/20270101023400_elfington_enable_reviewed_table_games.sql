-- Enable both reviewed table games after authoritative integration checks.
begin;
update elf_arcade_private.games set active=true, ranked_enabled=true
where (id='connect-four' and validator='connect-four-v1')
   or (id='solitaire' and validator='solitaire-v1');
do $$ begin
 if (select count(*) from elf_arcade_private.games where id in ('connect-four','solitaire') and active and ranked_enabled) <> 2 then
  raise exception 'Expected both reviewed ranked table game catalogue entries';
 end if;
end $$;
commit;
