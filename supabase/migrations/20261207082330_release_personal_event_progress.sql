create or replace function elf_admin_private.event_progress() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=elf_family_private.current_competitor(); today date:=(now() at time zone 'Europe/London')::date; out jsonb;
begin
 if actor is null then raise exception 'Competitor sign-in required' using errcode='42501'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('day',e.day,'game_key',e.game_key,
 'open',e.is_published and (e.opens_on<=today or e.testing_unlocked),
 'completed',exists(select 1 from public.race_attempts a where a.player_id=actor and a.event_day=e.day and a.status='finished' and a.result is not null),
 'attempted',exists(select 1 from public.race_attempts a where a.player_id=actor and a.event_day=e.day),
 'practiced',exists(select 1 from elf_admin_private.practice_plays p where p.player_id=actor and p.event_day=e.day)) order by e.day),'[]'::jsonb) into out from public.events e;
 return out;
end $$;
create or replace function public.elf_event_progress() returns jsonb language sql stable set search_path='' as $$ select elf_admin_private.event_progress() $$;
revoke all on function elf_admin_private.event_progress(),public.elf_event_progress() from public,anon,authenticated;
grant execute on function elf_admin_private.event_progress(),public.elf_event_progress() to authenticated;
