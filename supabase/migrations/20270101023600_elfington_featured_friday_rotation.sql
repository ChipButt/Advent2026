-- Game of the Week rotates Friday midnight Europe/London from 1 Jan 2027.
-- Ranked challenge/leaderboard weeks and old attempt currency remain untouched.
begin;
-- Historical Monday pins remain valid; the new featured schedule may use Fridays.
alter table elf_arcade_private.weekly drop constraint weekly_week_start_check,
 add constraint weekly_week_start_check check(extract(isodow from week_start)=1 or (week_start>=date '2027-01-01' and extract(isodow from week_start)=5));
create function elf_arcade_private.featured_week(t timestamptz) returns date language sql immutable set search_path='' as $$
 select case when d<date '2027-01-01' then elf_arcade_private.uk_week(t)
 else d-((extract(isodow from d)::int+2)%7) end
 from (select (t at time zone 'Europe/London')::date d) q
$$;
create function elf_arcade_private.featured_next(t timestamptz) returns date language sql immutable set search_path='' as $$
 select case when (t at time zone 'Europe/London')::date<date '2027-01-01' then date '2027-01-01' else elf_arcade_private.featured_week(t)+7 end
$$;
-- Preserve the pre-opening pin, promote its eligible cabinet into opening
-- Friday, otherwise use the approved rotation's first eligible cabinet.
-- No future weeks are seeded or rewritten.
insert into elf_arcade_private.weekly(week_start,game_id)
 select date '2027-01-01',coalesce(
  (select w.game_id from elf_arcade_private.weekly w join elf_arcade_private.games g on g.id=w.game_id where w.week_start=date '2026-12-28' and elf_arcade_private.game_ranked(g)),
  elf_arcade_private.rotation_choice('2026-12-28T00:00:00Z'))
 where coalesce(
  (select w.game_id from elf_arcade_private.weekly w join elf_arcade_private.games g on g.id=w.game_id where w.week_start=date '2026-12-28' and elf_arcade_private.game_ranked(g)),
  elf_arcade_private.rotation_choice('2026-12-28T00:00:00Z')) is not null
 on conflict(week_start) do nothing;

do $patch$
declare x record;d text;n int;
begin
 for x in select * from (values
 ('elf_arcade_private.rotation_choice(timestamp with time zone,text)',1,$o$(elf_arcade_private.uk_week(t)-date '2026-12-28')/7$o$,$n$(elf_arcade_private.featured_week(t)-date '2027-01-01')/7$n$),
 ('elf_arcade_private.weekly_game(timestamp with time zone)',1,$o$w date:=elf_arcade_private.uk_week(t);current_week date:=elf_arcade_private.uk_week(now())$o$,$n$w date:=elf_arcade_private.featured_week(t);current_week date:=elf_arcade_private.featured_week(now())$n$),
 ('public.elf_arcade_catalog()',1,$o$'game_id',w,'week_start',elf_arcade_private.uk_week(now())$o$,$n$'game_id',w,'week_start',elf_arcade_private.featured_week(now()),'next_rotation',elf_arcade_private.featured_next(now()),'ends_at',elf_arcade_private.featured_next(now())::timestamp at time zone 'Europe/London'$n$),
 ('elf_arcade_private.times_featured(timestamp with time zone)',1,$o$w.week_start=elf_arcade_private.uk_week(t)$o$,$n$w.week_start=elf_arcade_private.featured_week(t)$n$),
 ('elf_arcade_private.times_featured(timestamp with time zone)',1,$o$elf_arcade_private.uk_week(t)<elf_arcade_private.uk_week(now())$o$,$n$elf_arcade_private.featured_week(t)<elf_arcade_private.featured_week(now())$n$),
 ('elf_arcade_private.january_times_at(timestamp with time zone)',1,$o$'2027-01-01','2027-01-04','2027-01-07','2027-01-11','2027-01-14','2027-01-18','2027-01-21','2027-01-25','2027-01-28'$o$,$n$'2027-01-01','2027-01-04','2027-01-08','2027-01-11','2027-01-15','2027-01-18','2027-01-22','2027-01-25','2027-01-29'$n$),
 ('elf_arcade_private.january_times_at(timestamp with time zone)',1,$o$top_rows jsonb;begin$o$,$n$top_rows jsonb;highlights_lo timestamptz;begin$n$),
 ('elf_arcade_private.january_times_at(timestamp with time zone)',1,$o$when extract(isodow from issue_day)=1 then issue_day-7 else issue_day-3 end$o$,$n$when extract(isodow from issue_day)=5 then issue_day-7 else issue_day-3 end$n$),
 ('elf_arcade_private.january_times_at(timestamp with time zone)',1,$o$if previous_feature->>'status'='confirmed' then top_rows:=elf_arcade_private.times_highlights(previous_feature->>'game_id',lo,hi);end if;$o$,$n$-- Completion totals cover the entire featured interval. The ranked
  -- highlights compare only its latest Monday-ranked challenge bucket, never
  -- mixing distinct challenges across the Monday cutoff.
  highlights_lo:=greatest(lo,elf_arcade_private.uk_week(hi-interval '1 millisecond')::timestamp at time zone 'Europe/London');
  if previous_feature->>'status'='confirmed' and highlights_lo<hi then top_rows:=elf_arcade_private.times_highlights(previous_feature->>'game_id',highlights_lo,hi);end if;$n$),
 ('elf_arcade_private.january_times_at(timestamp with time zone)',1,$o$'period_start',lo,'period_end',hi,'reported_featured'$o$,$n$'period_start',lo,'period_end',hi,'highlights_period_start',highlights_lo,'highlights_period_end',hi,'reported_featured'$n$),
 ('elf_arcade_private.january_times_at(timestamp with time zone)',1,$o$'week_start',elf_arcade_private.uk_week(hi),'kind',case when i=1 then 'opening' when extract(isodow from issue_day)=1 then 'weekly'$o$,$n$'week_start',elf_arcade_private.featured_week(hi),'kind',case when i=1 then 'opening' when extract(isodow from issue_day)=5 then 'weekly'$n$),
 ('elf_arcade_private.january_times_at(timestamp with time zone)',1,$o$elf_arcade_private.uk_week(greatest(t,opening::timestamp at time zone 'Europe/London'))+7$o$,$n$elf_arcade_private.featured_next(greatest(t,opening::timestamp at time zone 'Europe/London'))$n$),
 ('elf_arcade_private.january_times_at(timestamp with time zone)',1,$o$-- Friday opening is an announcement; Monday reports the prior UK week,
  -- Thursday reports its elapsed UK week. Cutoffs are immutable midnight dates.$o$,$n$-- Friday opening is an announcement; Monday reports elapsed featured days,
  -- later Fridays report the previous full featured week. UK midnight cutoffs.$n$)
 ) p(sig,expected,anchor,replacement)
 loop
  d:=pg_get_functiondef(x.sig::regprocedure);n:=(length(d)-length(replace(d,x.anchor,'')))/length(x.anchor);
  if n<>x.expected then raise exception 'Friday featured rotation prerequisite % expected % got %',x.sig,x.expected,n;end if;
  execute replace(d,x.anchor,x.replacement);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.featured_week(timestamptz),elf_arcade_private.featured_next(timestamptz) from public,anon,authenticated,service_role;
commit;
