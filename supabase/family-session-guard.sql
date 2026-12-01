-- Reject revoked Auth sessions in official race RPCs after a device switches competitor.
create schema if not exists elf_family_private;
revoke all on schema elf_family_private from public,anon,authenticated;
create or replace function elf_family_private.current_competitor() returns uuid
language plpgsql stable security definer set search_path='' as $$
declare v_user uuid:=auth.uid(); v_session text:=auth.jwt()->>'session_id';
begin
 if v_user is null or v_session is null then raise exception 'Sign in again to continue';end if;
 if not exists(select 1 from auth.sessions s where s.id::text=v_session and s.user_id=v_user and (s.not_after is null or s.not_after>now())) then
  raise exception 'Your competitor session has expired. Sign in again.';
 end if;
 return v_user;
end $$;
revoke all on function elf_family_private.current_competitor() from public,anon,authenticated;
do $patch$
declare signature text; definition text;
begin
 foreach signature in array array['public.begin_elf_race(integer)','public.begin_word_salad_race(integer,text)','public.complete_elf_race(uuid,numeric)'] loop
  definition:=pg_get_functiondef(signature::regprocedure);
  if position('v_user uuid := auth.uid();' in definition)>0 then
   execute replace(definition,'v_user uuid := auth.uid();','v_user uuid := elf_family_private.current_competitor();');
  elsif position('elf_family_private.current_competitor()' in definition)=0 then
   raise exception 'Unexpected race function definition: %',signature;
  end if;
 end loop;
end $patch$;