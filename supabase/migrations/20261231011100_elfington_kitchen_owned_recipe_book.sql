begin;
-- Only the authenticated selected competitor's verified recipe cards. The
-- existing immutable server proof and once-per-base receipt remain unchanged.
-- No session IDs, traces, player identifiers, timestamps or reward mutation.
create function public.elf_kitchen_owned_recipe_book() returns jsonb
language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('baseId',s.base_id,'variantId',s.variant_id,'diet',s.diet) order by s.base_id),'[]'::jsonb)
 from elf_resolution_private.kitchen_sessions s
 where s.player_id=elf_arcade_private.actor() and s.status='complete'
$$;
revoke all on function public.elf_kitchen_owned_recipe_book() from public,anon,authenticated,service_role;
grant execute on function public.elf_kitchen_owned_recipe_book() to authenticated;
commit;
