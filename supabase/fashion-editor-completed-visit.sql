-- Apply only to a database paired with the completed-editor-visit client.
create table if not exists elf_admin_private.winter_fashion_editor_sessions (
 player_id uuid primary key references public.profiles(id) on delete cascade,
 visit_id uuid not null, initial_config jsonb not null,
 finished boolean not null default false, counted boolean not null default false
);
alter table elf_admin_private.winter_fashion_editor_sessions enable row level security;
revoke all on elf_admin_private.winter_fashion_editor_sessions from public,anon,authenticated;
create or replace function elf_admin_private.winter_outfit_trigger() returns trigger
language plpgsql security definer set search_path='' as $$ begin return new; end $$;
create or replace function elf_admin_private.fashion_editor(p_visit uuid,p_finish boolean) returns boolean
language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_family_private.current_competitor(); cfg jsonb; session_row elf_admin_private.winter_fashion_editor_sessions%rowtype; changed boolean;
begin
 if p_visit is null or p_finish is null then raise exception 'Invalid editor visit'; end if;
 if not (elf_admin_private.winter_enabled() or exists(select 1 from auth.users u where u.id=a and u.raw_app_meta_data->'elf_snowball_preview'='true'::jsonb)) then return false; end if;
 select coalesce(avatar_config,'{}'::jsonb) into cfg from public.profiles where id=a for update;
 if not found then raise exception 'Competitor profile unavailable'; end if;
 if not p_finish then
  insert into elf_admin_private.winter_fashion_editor_sessions(player_id,visit_id,initial_config)
  values(a,p_visit,cfg)
  on conflict(player_id) do update set visit_id=excluded.visit_id,initial_config=excluded.initial_config,finished=false,counted=false
  where elf_admin_private.winter_fashion_editor_sessions.visit_id<>excluded.visit_id;
  return false;
 end if;
 select * into session_row from elf_admin_private.winter_fashion_editor_sessions where player_id=a for update;
 if not found or session_row.visit_id<>p_visit then return false;end if;
 if session_row.finished then return session_row.counted;end if;
 changed:=exists(select 1 from unnest(array['hat','hatColor','outfit','outfitColor','trousers','bottomColor','fullOutfit','fullColor','boots','shoeColor','scarf','scarfColor','footwear','footwearColor','bottom','shoes']) k
 where session_row.initial_config->k is distinct from cfg->k);
 if changed then insert into elf_admin_private.winter_outfits(player_id) values(a);end if;
 update elf_admin_private.winter_fashion_editor_sessions set finished=true,counted=changed where player_id=a and visit_id=p_visit;
 return changed;
end $$;
create or replace function public.elf_fashion_editor(p_visit uuid,p_finish boolean) returns boolean
language sql set search_path='' as $$ select elf_admin_private.fashion_editor(p_visit,p_finish) $$;
revoke all on function elf_admin_private.fashion_editor(uuid,boolean),public.elf_fashion_editor(uuid,boolean) from public,anon;
grant execute on function elf_admin_private.fashion_editor(uuid,boolean),public.elf_fashion_editor(uuid,boolean) to authenticated;
