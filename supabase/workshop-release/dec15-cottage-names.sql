alter table elf_village_private.cottages add column if not exists cottage_name text;
CREATE OR REPLACE FUNCTION elf_village_private.validate_cottage_name(p_name text)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'pg_catalog'
AS $function$
declare v_name text; v_check text; v_joined text;
begin
 v_name:=btrim(normalize(coalesce(p_name,''), NFKC));
 if char_length(v_name) not between 1 and 28 or v_name !~ '^[[:alnum:]]([[:alnum:] ._''’-]*[[:alnum:]])?$' then
  raise exception 'Choose a cottage name of 1–28 characters using letters, numbers, spaces, apostrophes, dots, underscores or hyphens.' using errcode='22023';
 end if;
 v_check:=translate(lower(regexp_replace(normalize(v_name,NFKD),'[̀-ͯ]','','g')),'01345789аесорхуіјѕԁɡαεορτυχικνкмнвтпβμη','oieastbgaecopxyijsdgaeoptuxiknkmhbtnbmn');
 v_check:=regexp_replace(v_check,'[^a-z0-9]+',' ','g');
 v_joined:=regexp_replace(v_check,'[^a-z0-9]','','g');
 if v_check ~ '(^| )(fuck[a-z]*|fuk|fucc|shit[a-z]*|bitch[a-z]*|cunt[a-z]*|ass|asshole[a-z]*|arse|arsehole[a-z]*|wank[a-z]*|twat[a-z]*|dick|dickhead|cock|piss[a-z]*|bastard[a-z]*|slut[a-z]*|whore[a-z]*|nigg[a-z]*|fagg[a-z]*|retard[a-z]*|nazi[a-z]*|pedo[a-z]*|paedo[a-z]*|bollocks|prick|tosser|penis|vagina|porn[a-z]*|cum|jizz|rapist|rape|slag)( |$)' or v_joined ~ '(f+u+c+k+|motherf[a-z]*cker|s+h+i+t+|bitch|asshole|arsehole|dickhead|wanker|nigger|nigga|faggot|paedophile|pedophile|bollocks|retard|rapist)' or v_joined ~ '(^|[0-9])(cunt|twat|slut|whore|nazi|piss|porn|jizz)([a-z0-9]*$)|^(mr|mrs|miss|dr|sir|lord|lady)(cunt|twat|slut|whore|nazi|dick|cock|ass|arse|prick)[a-z0-9]*$|^(cunt|twat|slut|whore|nazi|piss|porn|jizz)[a-z0-9]*$|^(cock|dick|ass|arse|cum|prick)[0-9]*$'
 then raise exception 'Please choose a different cottage name. Offensive or inappropriate names are not allowed.' using errcode='22023'; end if;
 return v_name;
end $function$
;
revoke all on function elf_village_private.validate_cottage_name(text) from public,anon,authenticated;
create or replace function elf_village_private.guard_cottage_name() returns trigger language plpgsql set search_path=pg_catalog as $fn$
begin if new.cottage_name is not null then new.cottage_name:=elf_village_private.validate_cottage_name(new.cottage_name);end if;return new;end $fn$;
revoke all on function elf_village_private.guard_cottage_name() from public,anon,authenticated;
drop trigger if exists guard_cottage_name on elf_village_private.cottages;
create trigger guard_cottage_name before insert or update of cottage_name on elf_village_private.cottages for each row execute function elf_village_private.guard_cottage_name();
create or replace function public.elf_village_rename_cottage(p_name text) returns text language plpgsql security definer set search_path='' as $fn$
declare a uuid:=elf_admin_private.winter_actor();nm text;
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,715));
 if p_name is null or pg_catalog.btrim(p_name)='' then nm:=null;else nm:=elf_village_private.validate_cottage_name(p_name);end if;
 insert into elf_village_private.cottages(player_id,cottage_name) values(a,nm) on conflict(player_id) do update set cottage_name=excluded.cottage_name;
 return nm;
end $fn$;
revoke all on function public.elf_village_rename_cottage(text) from public,anon;
grant execute on function public.elf_village_rename_cottage(text) to authenticated;
CREATE OR REPLACE FUNCTION public.elf_village_directory()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();begin
 return jsonb_build_object('owner',a,'store',elf_village_private.store_state(a),'players',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'avatar',p.avatar_config,'cottage_name',c.cottage_name,'cottage',coalesce(c.design,'{}'::jsonb),'companion',case when pet.player_id is null then null else jsonb_build_object('species',pet.species,'appearance',pet.appearance) end) order by p.display_name) from public.profiles p left join elf_village_private.cottages c on c.player_id=p.id left join elf_village_private.companions pet on pet.player_id=p.id where elf_admin_private.moderation_state(p.id)->>'status'='active'),'[]'::jsonb));
end $function$
;
