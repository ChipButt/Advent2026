-- Family linkage must handle Auth Admin createUser writing app metadata after INSERT.
create or replace function public.elf_link_family_member() returns trigger
language plpgsql security definer set search_path='' as $$
declare v_parent uuid; v_code text; v_existing public.elf_family_members%rowtype;
begin
 if new.raw_app_meta_data->>'elf_family_child' is distinct from 'true' then return new; end if;
 v_parent := (new.raw_app_meta_data->>'elf_parent_id')::uuid;
 v_code := new.raw_app_meta_data->>'elf_login_code';
 if v_parent is null or v_code is null or new.email is distinct from v_code||'@elflympics.invalid' then raise exception 'Invalid family member'; end if;
 perform 1 from auth.users where id=v_parent and email_confirmed_at is not null and coalesce(raw_app_meta_data->>'elf_family_child','false')<>'true' for update;
 if not found then raise exception 'Invalid family owner'; end if;
 select * into v_existing from public.elf_family_members where child_id=new.id;
 if found then
  if v_existing.parent_id is distinct from v_parent or v_existing.login_code is distinct from v_code then raise exception 'Family membership cannot be reassigned';end if;
  return new;
 end if;
 if (select count(*) from public.elf_family_members where parent_id=v_parent)>=5 then raise exception 'Family competitor limit reached';end if;
 insert into public.elf_family_members(child_id,parent_id,login_code) values(new.id,v_parent,v_code);
 return new;
end $$;
revoke all on function public.elf_link_family_member() from public,anon,authenticated;
drop trigger if exists on_elf_family_member_metadata_updated on auth.users;
create trigger on_elf_family_member_metadata_updated after update of raw_app_meta_data on auth.users for each row execute function public.elf_link_family_member();
-- Re-run the validated linking trigger only for existing unlinked managed competitors.
update auth.users u set raw_app_meta_data=u.raw_app_meta_data
where u.raw_app_meta_data->>'elf_family_child'='true'
and not exists(select 1 from public.elf_family_members m where m.child_id=u.id);
