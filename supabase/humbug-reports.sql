-- One-way reports; no player access to report rows or screenshots.
begin;
create table if not exists elf_admin_private.humbug_reports(
 id uuid primary key, player_id uuid not null, competitor_name text not null,
 created_at timestamptz not null default now(), message text not null check(char_length(message) between 5 and 2000),
 context jsonb not null default '{}'::jsonb check(octet_length(context::text)<=4096),
 screenshot text check(screenshot is null or (char_length(screenshot)<=400000 and screenshot like 'data:image/jpeg;base64,%')),
 status text not null default 'new' check(status in ('new','investigating','testing','fixed','resolved','dismissed')),
 updated_at timestamptz not null default now(), monitor_seen_at timestamptz
);
alter table elf_admin_private.humbug_reports enable row level security;
revoke all on elf_admin_private.humbug_reports from public, anon, authenticated;
create index if not exists humbug_reports_player_time on elf_admin_private.humbug_reports(player_id,created_at desc);
create index if not exists humbug_reports_monitor on elf_admin_private.humbug_reports(created_at) where monitor_seen_at is null;
create or replace function elf_admin_private.humbug_submit(p_id uuid,p_message text,p_context jsonb,p_screenshot text)
returns uuid language plpgsql security definer set search_path='' as $$
declare owner_id uuid; competitor text; n integer;
begin
 owner_id:=elf_admin_private.push_competitor();
 if auth.uid() is null or owner_id is null then raise exception 'Sign in to report a Humbug' using errcode='42501'; end if;
 select display_name into competitor from public.profiles where id=owner_id;
 if competitor is null then raise exception 'Competitor unavailable'; end if;
 if p_id is null or p_message is null or char_length(trim(p_message)) not between 5 and 2000 or p_context is null or jsonb_typeof(p_context)<>'object' or octet_length(p_context::text)>4096 then raise exception 'Invalid report'; end if;
 if p_screenshot is not null and (char_length(p_screenshot)>400000 or p_screenshot !~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$') then raise exception 'Invalid screenshot'; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner_id::text,13));
 if exists(select 1 from elf_admin_private.humbug_reports where id=p_id and player_id=owner_id) then return p_id; end if;
 select count(*) into n from elf_admin_private.humbug_reports where player_id=owner_id and created_at>now()-interval '1 hour';
 if n>=5 then raise exception 'Too many reports. Try again later.'; end if;
 select count(*) into n from elf_admin_private.humbug_reports where player_id=owner_id and created_at>now()-interval '24 hours';
 if n>=15 then raise exception 'Daily report limit reached'; end if;
 insert into elf_admin_private.humbug_reports(id,player_id,competitor_name,message,context,screenshot) values(p_id,owner_id,competitor,trim(p_message),p_context,p_screenshot);
 return p_id;
end$$;
create or replace function elf_admin_private.humbug_list()
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform elf_admin_private.require_admin();
 return coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at desc) from (select id,competitor_name,created_at,message,context,status,updated_at,(screenshot is not null) as has_screenshot from elf_admin_private.humbug_reports order by created_at desc limit 100) r),'[]'::jsonb);
end$$;
create or replace function elf_admin_private.humbug_image(p_id uuid)
returns text language plpgsql security definer set search_path='' as $$
begin perform elf_admin_private.require_admin();return (select screenshot from elf_admin_private.humbug_reports where id=p_id);end$$;
create or replace function elf_admin_private.humbug_status(p_id uuid,p_status text)
returns boolean language plpgsql security definer set search_path='' as $$
begin perform elf_admin_private.require_admin();if p_status is null or p_status not in ('new','investigating','testing','fixed','resolved','dismissed') then raise exception 'Invalid status';end if;
 update elf_admin_private.humbug_reports set status=p_status,updated_at=now() where id=p_id;return found;end$$;
create or replace function public.elf_humbug_submit(p_id uuid,p_message text,p_context jsonb,p_screenshot text) returns uuid language sql set search_path='' as $$select elf_admin_private.humbug_submit(p_id,p_message,p_context,p_screenshot)$$;
create or replace function public.elf_admin_humbug_list() returns jsonb language sql set search_path='' as $$select elf_admin_private.humbug_list()$$;
create or replace function public.elf_admin_humbug_image(p_id uuid) returns text language sql set search_path='' as $$select elf_admin_private.humbug_image(p_id)$$;
create or replace function public.elf_admin_humbug_status(p_id uuid,p_status text) returns boolean language sql set search_path='' as $$select elf_admin_private.humbug_status(p_id,p_status)$$;
revoke all on function elf_admin_private.humbug_submit(uuid,text,jsonb,text),elf_admin_private.humbug_list(),elf_admin_private.humbug_image(uuid),elf_admin_private.humbug_status(uuid,text),public.elf_humbug_submit(uuid,text,jsonb,text),public.elf_admin_humbug_list(),public.elf_admin_humbug_image(uuid),public.elf_admin_humbug_status(uuid,text) from public,anon,authenticated;
grant execute on function elf_admin_private.humbug_submit(uuid,text,jsonb,text),elf_admin_private.humbug_list(),elf_admin_private.humbug_image(uuid),elf_admin_private.humbug_status(uuid,text),public.elf_humbug_submit(uuid,text,jsonb,text),public.elf_admin_humbug_list(),public.elf_admin_humbug_image(uuid),public.elf_admin_humbug_status(uuid,text) to authenticated;
commit;