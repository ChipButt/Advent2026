-- Companion care only: leave elf splats, balances and award records intact.
create or replace function elf_admin_private.companion_snow(p_target uuid,p_clear boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor(); resident uuid; result jsonb;
begin
 if auth.uid() is null or a is null then raise exception 'Sign in required' using errcode='42501'; end if;
 select resident_id into resident from elf_village_private.companions where player_id=p_target;
 if resident is null then return '[]'::jsonb; end if;
 if p_clear then
  update elf_admin_private.winter_shots set wiped_at=now()
  where target=p_target and wiped_at is null and hit->>'part'='companion'
  and hit->>'companion_id'=resident::text and resolved_at<=statement_timestamp();
 end if;
 select coalesce(jsonb_agg(h.hit order by h.created_at),'[]'::jsonb) into result
 from (select hit,created_at from elf_admin_private.winter_shots
 where target=p_target and wiped_at is null and hit->>'part'='companion'
 and hit->>'companion_id'=resident::text order by created_at desc limit 60) h;
 return result;
end $$;
create or replace function public.elf_winter_companion_snow(p_target uuid,p_clear boolean default false)
returns jsonb language sql security invoker set search_path='' as $$
 select elf_admin_private.companion_snow(p_target,p_clear)
$$;
revoke execute on function elf_admin_private.companion_snow(uuid,boolean) from public,anon;
revoke execute on function public.elf_winter_companion_snow(uuid,boolean) from public,anon;
grant execute on function elf_admin_private.companion_snow(uuid,boolean) to authenticated;
grant execute on function public.elf_winter_companion_snow(uuid,boolean) to authenticated;
