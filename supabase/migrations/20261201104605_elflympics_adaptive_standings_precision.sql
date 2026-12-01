-- Preserve existing column types and grants for cached clients. Add display labels
-- computed over the complete standings, so filtered boards show identical values.
create or replace view public.event_standings as
with latest as (
 select distinct on (a.player_id,a.event_day) a.player_id,a.event_day,a.status,a.result,a.begun_at
 from public.race_attempts a order by a.player_id,a.event_day,a.begun_at desc,a.id desc
), ranked as (
 select l.event_day as day,l.player_id,p.display_name,l.result,
 rank() over(partition by l.event_day order by
 case when e.higher_is_better then l.result end desc nulls last,
 case when not e.higher_is_better then l.result end asc nulls last) as position,
 count(*) over(partition by l.event_day) as finishers
 from latest l join public.events e on e.day=l.event_day join public.profiles p on p.id=l.player_id
 where l.status='finished'
), scored as (
 select r.*, case when finishers=1 then 100::numeric
 else greatest(1::numeric,round(100::numeric-99::numeric(40,24)*(position-1)::numeric/(finishers-1)::numeric,12)) end as exact_points
 from ranked r
), distinct_values as (
 select distinct day,'result' as kind,result as v from scored
 union all
 select distinct day,'points' as kind,exact_points as v from scored
), neighbors as (
 select *,lag(v) over w as lo,lead(v) over w as hi from distinct_values
 window w as(partition by day,kind order by v)
), labels as (
 select day,kind,v,trunc(v,(select min(d) from generate_series(0,greatest(scale(v),scale(lo),scale(hi))) d
 where trunc(v,d) is distinct from trunc(lo,d) and trunc(v,d) is distinct from trunc(hi,d)))::text as label
 from neighbors
)
select s.day,s.player_id,s.display_name,s.result,s.position,round(s.exact_points)::integer as event_points,
 (select p.avatar_config from public.profiles p where p.id=s.player_id) as avatar_config,
 (select jsonb_build_object('id',f.id,'name',f.name,'design',f.design) from elf_team_private.members m join elf_team_private.flags f on f.id=m.flag_id where m.player_id=s.player_id) as team_flag,
 s.exact_points,rl.label as result_display,pl.label as event_points_display
from scored s
left join labels rl on rl.day=s.day and rl.kind='result' and rl.v=s.result
left join labels pl on pl.day=s.day and pl.kind='points' and pl.v=s.exact_points;

create or replace view public.overall_standings as
with sums as (
 select p.id as player_id,p.display_name,coalesce(sum(e.exact_points),0::numeric) as exact_total,
 count(e.day)::integer as events_finished
 from public.profiles p left join public.event_standings e on e.player_id=p.id
 group by p.id,p.display_name
), distinct_values as (
 select distinct exact_total as v from sums
), neighbors as (
 select v,lag(v) over(order by v) as lo,lead(v) over(order by v) as hi from distinct_values
), labels as (
 select v,trunc(v,(select min(d) from generate_series(0,greatest(scale(v),scale(lo),scale(hi))) d
 where trunc(v,d) is distinct from trunc(lo,d) and trunc(v,d) is distinct from trunc(hi,d)))::text as label
 from neighbors
)
select s.player_id,s.display_name,round(s.exact_total)::integer as total_points,s.events_finished,
 rank() over(order by s.exact_total desc) as position,
 (select p.avatar_config from public.profiles p where p.id=s.player_id) as avatar_config,
 (select jsonb_build_object('id',f.id,'name',f.name,'design',f.design) from elf_team_private.members m join elf_team_private.flags f on f.id=m.flag_id where m.player_id=s.player_id) as team_flag,
 s.exact_total,l.label as total_points_display
from sums s left join labels l on l.v=s.exact_total;
notify pgrst,'reload schema';