-- Every adopted companion receives a basic collar at no extra cost.
-- Existing owners receive the item without changing their chosen appearance.
create or replace function elf_village_private.grant_starter_collar()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  insert into elf_village_private.wardrobe(player_id,item)
  values(new.player_id,'neck:plain') on conflict (player_id,item) do nothing;
  if coalesce(new.appearance->>'neck','none')='none' then
    new.appearance := coalesce(new.appearance,'{}'::jsonb) || '{"neck":"plain","collar":"red"}'::jsonb;
  end if;
  return new;
end;
$$;
revoke all on function elf_village_private.grant_starter_collar() from public,anon,authenticated;
drop trigger if exists companion_starter_collar on elf_village_private.companions;
create trigger companion_starter_collar before insert on elf_village_private.companions
for each row execute function elf_village_private.grant_starter_collar();
insert into elf_village_private.wardrobe(player_id,item)
select distinct player_id,'neck:plain' from elf_village_private.companions
on conflict (player_id,item) do nothing;
