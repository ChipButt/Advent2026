-- Family Clubhouse: separate authenticated competitors; no shared parent credentials.
create table if not exists public.elf_family_members (
  child_id uuid primary key references auth.users(id) on delete cascade,
  parent_id uuid not null references auth.users(id) on delete cascade,
  login_code text not null unique check (login_code ~ '^[a-f0-9]{32}$'),
  created_at timestamptz not null default now(),
  check (child_id <> parent_id)
);
create index if not exists elf_family_members_parent_idx on public.elf_family_members(parent_id);
alter table public.elf_family_members enable row level security;
revoke all on public.elf_family_members from public,anon,authenticated;
grant select,insert,update,delete on public.elf_family_members to service_role;
create or replace function public.elf_link_family_member() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_parent uuid; v_code text;
begin
 if new.raw_app_meta_data->>'elf_family_child' is distinct from 'true' then return new; end if;
 v_parent := (new.raw_app_meta_data->>'elf_parent_id')::uuid;
 v_code := new.raw_app_meta_data->>'elf_login_code';
 if v_parent is null or v_code is null or new.email is distinct from v_code||'@elflympics.invalid' then raise exception 'Invalid family member'; end if;
 perform 1 from auth.users where id=v_parent and email_confirmed_at is not null and coalesce(raw_app_meta_data->>'elf_family_child','false')<>'true' for update;
 if not found then raise exception 'Invalid family owner'; end if;
 if (select count(*) from public.elf_family_members where parent_id=v_parent)>=5 then raise exception 'Family competitor limit reached'; end if;
 insert into public.elf_family_members(child_id,parent_id,login_code) values(new.id,v_parent,v_code);
 return new;
end $$;
revoke all on function public.elf_link_family_member() from public,anon,authenticated;
drop trigger if exists on_elf_family_member_created on auth.users;
create trigger on_elf_family_member_created after insert on auth.users for each row execute function public.elf_link_family_member();
-- Keep internal identities non-deliverable. Existing normal email users are unaffected.
create or replace function public.elf_guard_family_email() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 if old.raw_app_meta_data->>'elf_family_child'='true' and new.email is distinct from old.email then
 raise exception 'Family competitor email cannot be changed';
 end if;
 return new;
end $$;
revoke all on function public.elf_guard_family_email() from public,anon,authenticated;
drop trigger if exists on_elf_family_email_changed on auth.users;
create trigger on_elf_family_email_changed before update of email on auth.users for each row execute function public.elf_guard_family_email();
