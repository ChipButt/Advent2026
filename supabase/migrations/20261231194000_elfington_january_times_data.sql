-- January Times, additive authenticated read-only news data. No new rewards,
-- weekly pins, attendance tracking, or alteration to historical score rows.
begin;
create index if not exists arcade_times_finished_at on elf_arcade_private.attempts(completed_at,game_id) where status='finished';
create index if not exists wellness_times_finished_at on elf_resolution_private.wellness_sessions(checked_at) where status='complete';
create index if not exists kitchen_times_finished_at on elf_resolution_private.kitchen_sessions(checked_at) where status='complete';
create index if not exists hydration_times_finished_at on elf_resolution_private.hydration_sessions(finished_at) where status='complete';
-- A dry read of the exact weekly rotation logic. Existing pinned weeks win;
-- a provisional cabinet is explicitly labelled scheduled, not confirmed.
create function elf_arcade_private.times_featured(t timestamptz) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare g text; label text; pinned text; status text;begin
 select w.game_id into pinned from elf_arcade_private.weekly w where w.week_start=elf_arcade_private.uk_week(t);
 if pinned is not null and (elf_arcade_private.uk_week(t)<elf_arcade_private.uk_week(now()) or exists(select 1 from elf_arcade_private.games x where x.id=pinned and elf_arcade_private.game_ranked(x))) then g:=pinned;status:='confirmed';
 else g:=elf_arcade_private.rotation_choice(t,pinned);status:='scheduled';end if;
 if g is null then return null;end if;
 select x.label into label from elf_arcade_private.games x where x.id=g;
 return jsonb_build_object('game_id',g,'label',label,'status',status);
end $$;
create function elf_arcade_private.times_wellness(lo timestamptz,hi timestamptz) returns jsonb language sql stable security definer set search_path='' as $$
 with activity as (
  select player_id,kind as category from elf_resolution_private.wellness_sessions where status='complete' and checked_at>=lo and checked_at<hi
  union all select player_id,'kitchen' from elf_resolution_private.kitchen_sessions where status='complete' and checked_at>=lo and checked_at<hi
  union all select player_id,'hydration' from elf_resolution_private.hydration_sessions where status='complete' and finished_at>=lo and finished_at<hi
 ), totals as (select count(*) n,count(distinct player_id) people from activity),
 buckets as (select category,count(*) n,count(distinct player_id) people from activity group by category),
 disclosure as (select coalesce(bool_or(people<3),false) as suppress_breakdown from buckets)
 select jsonb_build_object('completed_sessions',case when t.people>=3 then t.n end,'participants',case when t.people>=3 then t.people end,
  'gym',case when not d.suppress_breakdown and t.people>=3 then coalesce((select n from buckets where category='gym'),0) end,
  'sauna',case when not d.suppress_breakdown and t.people>=3 then coalesce((select n from buckets where category='sauna'),0) end,
  'kitchen',case when not d.suppress_breakdown and t.people>=3 then coalesce((select n from buckets where category='kitchen'),0) end,
  'hydration',case when not d.suppress_breakdown and t.people>=3 then coalesce((select n from buckets where category='hydration'),0) end,
  'suppressed',t.people<3 or d.suppress_breakdown,'scope','verified completed activity sessions; not everyone visiting the centre') from totals t cross join disclosure d
$$;
-- Reuse the exact installed public ranking function, including all approved
-- per-game validation/score filters and moderation. The private copy only
-- narrows the already-public candidate scores to a historical issue interval;
-- no new ranking definition or arbitrary client date query is exposed.
do $newsboard$
declare src text:=pg_get_functiondef('public.elf_arcade_level_leaderboard(text,integer,bigint)'::regprocedure);
 old_header text:='FUNCTION public.elf_arcade_level_leaderboard(p_game_id text, p_limit integer, p_level bigint DEFAULT NULL::bigint)';
 new_header text:='FUNCTION elf_arcade_private.times_period_leaderboard(p_game_id text, p_limit integer, p_level bigint, p_at timestamptz, p_begin timestamptz, p_cutoff timestamptz)';
 old_week text:='elf_arcade_private.uk_week(now())';old_filter text:='where r.game_id=g.id and r.status=''finished''';
begin
 if position(old_header in src)=0 or position(old_week in src)=0 or position(old_filter in src)=0 then raise exception 'January Times public leaderboard prerequisite mismatch';end if;
 src:=replace(src,old_header,new_header);src:=replace(src,old_week,'elf_arcade_private.uk_week(p_at)');src:=replace(src,old_filter,old_filter||' and r.completed_at>=p_begin and r.completed_at<p_cutoff');execute src;
end $newsboard$;
create function elf_arcade_private.times_highlights(g text,lo timestamptz,hi timestamptz) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v text; b jsonb;begin
 if g is null or lo>=hi or not elf_arcade_private.is_open() then return '[]'::jsonb;end if;
 select x.validator into v from elf_arcade_private.games x where x.id=g and elf_arcade_private.game_ranked(x);
 if v is null then return '[]'::jsonb;end if;
 b:=elf_arcade_private.times_period_leaderboard(g,3,case when elf_arcade_private.indexed_game(v) then 1 else null end,lo,lo,hi);
 return coalesce((select jsonb_agg(jsonb_build_object('name',r->>'name','score',(r->>'score')::integer,'rank',(r->>'rank')::integer,'level',b->'level','game_label',(select label from elf_arcade_private.games where id=g),'ranking_policy',b->>'ranking_policy','week_start',elf_arcade_private.uk_week(lo)) order by ord) from jsonb_array_elements(b->'rows') with ordinality as z(r,ord)), '[]'::jsonb);
end $$;
create function elf_arcade_private.january_times_at(t timestamptz) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare current_day date:=(t at time zone 'Europe/London')::date; opening date:='2027-01-01'; ending date:='2027-02-01'; issue_days date[]:=array['2027-01-01','2027-01-04','2027-01-07','2027-01-11','2027-01-14','2027-01-18','2027-01-21','2027-01-25','2027-01-28']::date[];
 preview boolean:=current_day<opening and elf_arcade_private.is_open(); issue_day date; selected date; following date; i int; lo timestamptz; hi timestamptz; featured jsonb; previous_feature jsonb; totals jsonb; issues jsonb:='[]'::jsonb; current_feature jsonb; top_rows jsonb;begin
 perform elf_arcade_private.actor(); -- active authenticated owner; no caller-chosen player/period.
 if current_day<opening and not preview then return jsonb_build_object('enabled',false,'server_now',t,'uk_day',current_day,'issues','[]'::jsonb,'current_issue',null,'next_issue',opening,'next_rotation',opening);end if;
 select max(d) into selected from unnest(issue_days) d where d<=greatest(current_day,opening);
 select min(d) into following from unnest(issue_days) d where d>greatest(current_day,opening);
 for i in 1..cardinality(issue_days) loop
  issue_day:=issue_days[i];exit when issue_day>selected;
  -- Friday opening is an announcement; Monday reports the prior UK week,
  -- Thursday reports its elapsed UK week. Cutoffs are immutable midnight dates.
  hi:=issue_day::timestamp at time zone 'Europe/London';
  lo:=greatest(opening,case when i=1 then issue_day when extract(isodow from issue_day)=1 then issue_day-7 else issue_day-3 end)::timestamp at time zone 'Europe/London';
  featured:=elf_arcade_private.times_featured(hi);
  previous_feature:=elf_arcade_private.times_featured(lo);
  top_rows:='[]'::jsonb;
  -- Published weekly pins are required for historic headlines; a forecast is
  -- never represented as a past fact. Existing public board rules decide scores.
  if previous_feature->>'status'='confirmed' then top_rows:=elf_arcade_private.times_highlights(previous_feature->>'game_id',lo,hi);end if;
  select jsonb_build_object('completed_games',count(*),'players',count(distinct r.player_id),'featured_completed_games',case when previous_feature->>'status'='confirmed' then count(*) filter(where r.game_id=previous_feature->>'game_id') end,'period_start',lo,'period_end',hi,'reported_featured',previous_feature,'featured_highlights',top_rows) into totals
   from elf_arcade_private.attempts r where r.status='finished' and r.completed_at>=lo and r.completed_at<hi and elf_admin_private.moderation_state(r.player_id)->>'status'='active';
  issues:=issues||jsonb_build_array(jsonb_build_object('date',issue_day,'week_start',elf_arcade_private.uk_week(hi),'kind',case when i=1 then 'opening' when extract(isodow from issue_day)=1 then 'weekly' else 'midweek' end,'featured',featured,'current',issue_day=selected,'arcade',totals,'wellness',elf_arcade_private.times_wellness(lo,hi)));
 end loop;
 current_feature:=elf_arcade_private.times_featured(greatest(t,opening::timestamp at time zone 'Europe/London'));
 return jsonb_build_object('enabled',true,'preview',preview,'server_now',t,'uk_day',current_day,'issues',issues,'current_issue',selected,'next_issue',following,'next_rotation',case when current_day<ending then elf_arcade_private.uk_week(greatest(t,opening::timestamp at time zone 'Europe/London'))+7 else null end,'current_featured',case when current_day<ending then current_feature end);
end $$;
create function public.elf_january_times() returns jsonb language sql stable security definer set search_path='' as $$select elf_arcade_private.january_times_at(now())$$;
revoke all on function elf_arcade_private.times_featured(timestamptz),elf_arcade_private.times_wellness(timestamptz,timestamptz),elf_arcade_private.times_highlights(text,timestamptz,timestamptz),elf_arcade_private.times_period_leaderboard(text,integer,bigint,timestamptz,timestamptz,timestamptz),elf_arcade_private.january_times_at(timestamptz),public.elf_january_times() from public,anon,authenticated,service_role;
grant execute on function public.elf_january_times() to authenticated;
commit;
