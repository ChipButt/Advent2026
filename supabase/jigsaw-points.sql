-- Apply to the dedicated competition database when deploying the matching points client.
-- Never reinterpret previous time results.
begin;
do $$ begin
 if exists (select 1 from public.race_attempts a join public.events e on e.day=a.event_day where e.game_key='jigsaw') then
   raise exception 'Existing Jigsaw attempts require review before changing the scoring metric';
 end if;
end $$;
update public.events set higher_is_better=true where game_key='jigsaw';
commit;
