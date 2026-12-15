-- Companion name protection, shared by adopted companions and Adoption Center residents.
-- No player data changes; existing names are audited separately.
create or replace function elf_village_private.validate_companion_name(p_name text)
returns text language plpgsql immutable set search_path=pg_catalog as $fn$
declare v_name text; v_check text; v_joined text;
begin
 v_name:=btrim(normalize(coalesce(p_name,''), NFKC));
 if char_length(v_name) not between 1 and 16 or v_name !~ '^[[:alnum:]]([[:alnum:] ._''’-]*[[:alnum:]])?$' then
  raise exception 'Choose a companion name of 1–16 characters using letters, numbers, spaces, apostrophes, dots, underscores or hyphens.' using errcode='22023';
 end if;
 v_check:=translate(lower(regexp_replace(normalize(v_name,NFKD),'[̀-ͯ]','','g')),'01345789аесорхуіјѕԁɡαεορτυχικνкмнвтпβμη','oieastbgaecopxyijsdgaeoptuxiknkmhbtnbmn');
 v_check:=regexp_replace(v_check,'[^a-z0-9]+',' ','g');
 v_joined:=regexp_replace(v_check,'[^a-z0-9]','','g');
 if v_check ~ '(^| )(fuck[a-z]*|fuk|fucc|shit[a-z]*|bitch[a-z]*|cunt[a-z]*|ass|asshole[a-z]*|arse|arsehole[a-z]*|wank[a-z]*|twat[a-z]*|dick|dickhead|cock|piss[a-z]*|bastard[a-z]*|slut[a-z]*|whore[a-z]*|nigg[a-z]*|fagg[a-z]*|retard[a-z]*|nazi[a-z]*|pedo[a-z]*|paedo[a-z]*|bollocks|prick|tosser|penis|vagina|porn[a-z]*|cum|jizz|rapist|rape|slag)( |$)' or v_joined ~ '(f+u+c+k+|motherf[a-z]*cker|s+h+i+t+|bitch|asshole|arsehole|dickhead|wanker|nigger|nigga|faggot|paedophile|pedophile|bollocks|retard|rapist)' or v_joined ~ '(^|[0-9])(cunt|twat|slut|whore|nazi|piss|porn|jizz)([a-z0-9]*$)|^(mr|mrs|miss|dr|sir|lord|lady)(cunt|twat|slut|whore|nazi|dick|cock|ass|arse|prick)[a-z0-9]*$|^(cunt|twat|slut|whore|nazi|piss|porn|jizz)[a-z0-9]*$|^(cock|dick|ass|arse|cum|prick)[0-9]*$'
 then raise exception 'Please choose a different companion name. Offensive or inappropriate names are not allowed.' using errcode='22023'; end if;
 return v_name;
end $fn$;
revoke all on function elf_village_private.validate_companion_name(text) from public,anon,authenticated;
create or replace function elf_village_private.guard_companion_name()
returns trigger language plpgsql set search_path=pg_catalog,elf_village_private as $fn$
begin
 if TG_OP='UPDATE' and new.appearance->'name' is not distinct from old.appearance->'name' then return new;end if;
 if jsonb_typeof(new.appearance->'name') is distinct from 'string' then raise exception 'Choose a companion name of 1–16 characters using letters, numbers, spaces, apostrophes, dots, underscores or hyphens.' using errcode='22023';end if;
 new.appearance:=jsonb_set(new.appearance,'{name}',to_jsonb(elf_village_private.validate_companion_name(new.appearance->>'name')),true);
 return new;
end $fn$;
revoke all on function elf_village_private.guard_companion_name() from public,anon,authenticated;
drop trigger if exists guard_companion_name on elf_village_private.companions;
create trigger guard_companion_name before insert or update of appearance on elf_village_private.companions for each row execute function elf_village_private.guard_companion_name();
drop trigger if exists guard_companion_name on elf_village_private.adoption_residents;
create trigger guard_companion_name before insert or update of appearance on elf_village_private.adoption_residents for each row execute function elf_village_private.guard_companion_name();
