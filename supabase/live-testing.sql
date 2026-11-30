-- Revert the early unlock with UPDATE public.events SET testing_unlocked=false.
alter table public.events add column testing_unlocked boolean not null default false;
create or replace function public.begin_elf_race(p_day integer)
returns jsonb
language plpgsql security definer set search_path=public
as $$
declare
 v_user uuid := auth.uid();
 v_today date := (now() at time zone 'Europe/London')::date;
 v_event public.events%rowtype;
 v_id uuid;
begin
 if v_user is null then raise exception 'Sign in to start an official race'; end if;
 if v_today > date '2026-12-24'
 then raise exception 'Official Elflympics races are open from 1 to 24 December 2026'; end if;
 select * into v_event from public.events where day=p_day;
 if not found or not coalesce(v_event.is_published,false) or (not v_event.testing_unlocked and v_event.opens_on>v_today)
 then raise exception 'This event is not yet available for official racing'; end if;
 begin
  insert into public.race_attempts(player_id,event_day,race_day)
  values(v_user,p_day,v_today) returning id into v_id;
 exception when unique_violation then
  raise exception 'Your official attempt for this event has already been used today';
 end;
 return jsonb_build_object('attempt_id',v_id,'event_day',p_day,'race_day',v_today);
end;
$$;
lock table public.events, public.race_attempts in share row exclusive mode;
do $$ begin
 if (select count(*) from public.events)<>24 or exists(select 1 from public.race_attempts) then raise exception 'Expected an unused 24-event calendar'; end if;
end $$;
update public.events e set game_key=s.key, higher_is_better=s.higher, is_published=true, testing_unlocked=true from (values
 (1, 'north-pole-pizzeria', true),
 (2, 'jigsaw', true),
 (3, 'tiny-ski-run', true),
 (4, 'word-salad', true),
 (5, 'santa-invaders', true),
 (6, 'christmas-potion-sort', true),
 (7, 'snowy-sweets', true),
 (8, 'workshop-watch', true),
 (9, 'christmas-dash', true),
 (10, 'ice-links', true),
 (11, 'snowball-knockdown', true),
 (12, 'festive-blocks', true),
 (13, 'santas-sorting-shift', true),
 (14, 'fourfold', true),
 (15, 'snowy-crossing', true),
 (16, 'santas-arrow-escape', true),
 (17, 'block-breaker', true),
 (18, 'snow-shoveller', true),
 (19, 'gift-bubble-shooter', true),
 (20, 'santa-letter-sort', true),
 (21, 'chimney-drop-in', true),
 (22, 'present-stack', true),
 (23, 'shift-in-maze', true),
 (24, 'christmas-village-hunt', true)
) as s(day,key,higher) where s.day=e.day;