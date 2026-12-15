create table if not exists elf_admin_private.companion_display_status(
 player_id uuid primary key references public.profiles(id) on delete cascade,
 last_state text not null, observed_at timestamptz not null, last_issue text, issue_at timestamptz
);
alter table elf_admin_private.companion_display_status enable row level security;
revoke all on elf_admin_private.companion_display_status from public,anon,authenticated;
create or replace function public.elf_companion_display_status(p_state text)
returns boolean language plpgsql security definer set search_path='' as $fn$
declare actor uuid:=elf_admin_private.winter_actor(); issue text;
begin
 if actor is null or auth.uid() is null or p_state is null or p_state not in
 ('ready','layout','missing','load','blank','drawing','modules','timeout','care','context','slow') then return false;end if;
 if p_state not in ('ready','care') then issue:=p_state;end if;
 insert into elf_admin_private.companion_display_status as d(player_id,last_state,observed_at,last_issue,issue_at)
 values(actor,p_state,now(),issue,case when issue is not null then now() end)
 on conflict(player_id) do update set last_state=excluded.last_state,observed_at=now(),
 last_issue=coalesce(excluded.last_issue,d.last_issue),issue_at=coalesce(excluded.issue_at,d.issue_at)
 where d.last_state<>p_state or d.observed_at<now()-interval '5 minutes';
 return true;
end $fn$;
revoke all on function public.elf_companion_display_status(text) from public,anon;
grant execute on function public.elf_companion_display_status(text) to authenticated;