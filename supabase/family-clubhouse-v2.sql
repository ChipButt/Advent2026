-- Family Clubhouse V2. The device token has no Supabase Auth privileges.
create table public.elf_family_pins (
 player_id uuid primary key references auth.users(id) on delete cascade,
 pin_hash text not null,
 failures int not null default 0,
 blocked_until timestamptz
);
create table public.elf_family_devices (
 token_hash text primary key check(token_hash ~ '^[a-f0-9]{64}$'),
 parent_id uuid not null references auth.users(id) on delete cascade,
 expires_at timestamptz not null default now()+interval '30 days'
);
create table public.elf_family_play_sessions (
 session_id uuid primary key references auth.sessions(id) on delete cascade,
 player_id uuid not null references auth.users(id) on delete cascade,
 device_hash text not null references public.elf_family_devices(token_hash) on delete cascade
);
create index on public.elf_family_devices(parent_id);
create index on public.elf_family_play_sessions(player_id);
create unique index on public.elf_family_play_sessions(device_hash);
alter table public.elf_family_pins enable row level security;
alter table public.elf_family_devices enable row level security;
alter table public.elf_family_play_sessions enable row level security;
revoke all on public.elf_family_pins,public.elf_family_devices,public.elf_family_play_sessions from public,anon,authenticated;
grant select,insert,update,delete on public.elf_family_pins,public.elf_family_devices,public.elf_family_play_sessions to service_role;
create function public.elf_family_set_pin(p_player uuid,p_pin text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if p_pin is null or p_pin !~ '^[0-9]{6}$' then raise exception 'Choose a six-digit PIN';end if;
 insert into public.elf_family_pins(player_id,pin_hash) values(p_player,extensions.crypt(p_pin,extensions.gen_salt('bf',10)))
 on conflict(player_id) do update set pin_hash=excluded.pin_hash,failures=0,blocked_until=null;
 delete from public.elf_family_play_sessions where player_id=p_player;
end $$;
create function public.elf_family_check_pin(p_player uuid,p_pin text) returns text
language plpgsql security definer set search_path='' as $$
declare v public.elf_family_pins%rowtype;
begin
 select * into v from public.elf_family_pins where player_id=p_player for update;
 if not found then return 'setup';end if;
 if v.blocked_until>now() then return 'locked';end if;
 if v.blocked_until is not null then v.failures:=0;end if;
 if p_pin ~ '^[0-9]{6}$' and v.pin_hash=extensions.crypt(p_pin,v.pin_hash) then
  update public.elf_family_pins set failures=0,blocked_until=null where player_id=p_player;return 'ok';
 end if;
 v.failures:=v.failures+1;
 update public.elf_family_pins set failures=v.failures,blocked_until=case when v.failures>=5 then now()+interval '5 minutes' else null end where player_id=p_player;
 return case when v.failures>=5 then 'locked' else 'wrong' end;
end $$;
create function public.elf_family_grant_play(p_hash text,p_player uuid,p_session uuid) returns void
language plpgsql security definer set search_path='' as $$
declare v_parent uuid;
begin
 select parent_id into v_parent from public.elf_family_devices where token_hash=p_hash and expires_at>now() for update;
 if v_parent is null or (p_player<>v_parent and not exists(select 1 from public.elf_family_members where parent_id=v_parent and child_id=p_player)) then raise exception 'Invalid device or competitor';end if;
 if not exists(select 1 from auth.sessions where id=p_session and user_id=p_player) then raise exception 'Invalid session';end if;
 delete from public.elf_family_play_sessions where device_hash=p_hash;
 insert into public.elf_family_play_sessions(session_id,player_id,device_hash) values(p_session,p_player,p_hash);
end $$;
revoke all on function public.elf_family_set_pin(uuid,text),public.elf_family_check_pin(uuid,text),public.elf_family_grant_play(text,uuid,uuid) from public,anon,authenticated;
grant execute on function public.elf_family_set_pin(uuid,text),public.elf_family_check_pin(uuid,text),public.elf_family_grant_play(text,uuid,uuid) to service_role;
create or replace function elf_family_private.current_competitor() returns uuid
language plpgsql stable security definer set search_path='' as $$
declare v_user uuid:=auth.uid(); v_session text:=auth.jwt()->>'session_id';
begin
 if v_user is null or v_session is null or not exists(select 1 from auth.sessions s where s.id::text=v_session and s.user_id=v_user and (s.not_after is null or s.not_after>now())) then raise exception 'Your competitor session has expired. Sign in again.';end if;
 if exists(select 1 from public.elf_family_pins where player_id=v_user)
 or exists(select 1 from public.elf_family_members where parent_id=v_user or child_id=v_user) then
  if not exists(select 1 from public.elf_family_play_sessions p join public.elf_family_devices d on d.token_hash=p.device_hash where p.session_id::text=v_session and p.player_id=v_user and d.expires_at>now()) then
   raise exception 'Unlock your competitor profile with its PIN first.';
  end if;
 end if;
 return v_user;
end $$;
-- Profile edits are also restricted to the active, unlocked competitor.
grant usage on schema elf_family_private to authenticated;
grant execute on function elf_family_private.current_competitor() to authenticated;
drop policy if exists "users edit only their own profile" on public.profiles;
create policy "users edit only their own profile" on public.profiles for update to authenticated
 using ((select auth.uid())=id and (select elf_family_private.current_competitor())=id)
 with check ((select auth.uid())=id and (select elf_family_private.current_competitor())=id);
