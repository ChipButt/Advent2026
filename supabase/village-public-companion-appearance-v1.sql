CREATE OR REPLACE FUNCTION public.elf_village_directory()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();begin
 return jsonb_build_object('owner',a,'store',elf_village_private.store_state(a),'players',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'avatar',p.avatar_config,'cottage',coalesce(c.design,'{}'::jsonb),'companion',case when pet.player_id is null then null else jsonb_build_object('species',pet.species,'appearance',pet.appearance) end) order by p.display_name) from public.profiles p left join elf_village_private.cottages c on c.player_id=p.id left join elf_village_private.companions pet on pet.player_id=p.id where elf_admin_private.moderation_state(p.id)->>'status'='active'),'[]'::jsonb));
end $function$
;
