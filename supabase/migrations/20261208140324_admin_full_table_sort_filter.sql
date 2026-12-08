create or replace function elf_admin_private.admin_column_matches(v jsonb,q text) returns boolean language plpgsql immutable set search_path='' as $$
declare t text:=btrim(coalesce(q,'')); m text[]; n numeric; x numeric;
begin
 if t='' then return true;end if;
 if v is null or v='null'::jsonb then return lower(t) in ('blank','empty','none','—');end if;
 if jsonb_typeof(v)='number' then
  m:=regexp_match(t,'^(<=|>=|!=|=|<|>)?\s*(-?[0-9]+(\.[0-9]+)?)%?$');
  if m is null then return false;end if;
  x:=(v#>>'{}')::numeric;n:=m[2]::numeric;
  return case coalesce(m[1],'=') when '<=' then x<=n when '>=' then x>=n when '!=' then x<>n when '<' then x<n when '>' then x>n else x=n end;
 end if;
 return strpos(lower(v#>>'{}'),lower(t))>0;
end $$;
revoke all on function elf_admin_private.admin_column_matches(jsonb,text) from public,anon,authenticated;


CREATE OR REPLACE FUNCTION elf_admin_private.filtered_snapshot(p_search text, p_offset integer, p_limit integer, p_options jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 s jsonb; rows jsonb; total bigint;
 v_today date:=(now() at time zone 'Europe/London')::date;
 v_sort text:=coalesce(p_options->>'sort','registered');
 v_dir text:=coalesce(p_options->>'dir','desc');
 v_events integer:=coalesce((p_options->>'events')::integer,-1);
 v_practice integer:=coalesce((p_options->>'practice')::integer,-1);
 v_status text:=coalesce(p_options->>'status','all');
 v_early text:=coalesce(p_options->>'early','all');
 v_notify text:=coalesce(p_options->>'notify','all');
 v_devices jsonb:=p_options->'devices';
 v_metric text:=coalesce(p_options->>'metric','');
 v_metric_value text:=left(coalesce(p_options->>'metric_value',''),100);
begin
 perform elf_admin_private.require_admin();
 if p_offset is null or p_offset<0 or p_limit is null or p_limit<1 or p_limit>200 then raise exception 'Invalid page';end if;
 if v_sort not in ('name','email','registered','account','points','place','events','practice','notifications','early','last_sign_in','attempts','balance','thrown','received','outfits','awards_today') or v_metric not in ('','balance','thrown','received','outfits','awards_today') or v_dir not in ('asc','desc')
 or v_events not between -2 and 24 or v_practice not in (-1,0,1,5,10,25,50)
 or v_status not in ('all','confirmed','unconfirmed','suspended','banned','disqualified','removed','restricted','family','individual')
 or v_early not in ('all','granted','none') or v_notify not in ('all','linked','none') then raise exception 'Invalid competitor filters';end if;
 if v_sort='notifications' or v_notify<>'all' then
  if v_devices is null or jsonb_typeof(v_devices)<>'object' or (select count(*) from jsonb_object_keys(v_devices))>500 then raise exception 'Complete notification roster required';end if;
 end if;
 s:=elf_admin_private.practice_snapshot('',0,1);
 with accounts as (
 select u.id,coalesce(p.display_name,'(Profile pending)') as display_name,
 case when fm.child_id is not null then parent.email else u.email end as email,
 fm.parent_id,case when fm.child_id is not null then 'Family competitor' else 'Account' end as account_type,
 u.created_at as registered_at,p.joined_at,u.email_confirmed_at is not null as confirmed,u.last_sign_in_at,
 (u.banned_until is not null and u.banned_until>now() or elf_admin_private.moderation_state(u.id)->>'status'<>'active') as suspended, elf_admin_private.moderation_state(u.id)->>'status' as moderation_status, (elf_admin_private.moderation_state(u.id)->>'disqualified')::boolean as disqualified,
 coalesce(o.total_points,0) as total_points,coalesce(o.events_finished,0) as events_finished,o.position,
 coalesce(a.attempt_count,0) as attempt_count,coalesce(a.finished_count,0) as finished_count,a.last_attempt_at,
 coalesce(e.days,'[]'::jsonb) as early_days,
 coalesce(pp.plays,0) as practice_plays,
 case when v_sort='balance' or v_metric='balance' then sr.balance end as balance,
 case when v_sort='thrown' or v_metric='thrown' then sr.thrown end as thrown,
 case when v_sort='received' or v_metric='received' then sr.received end as received,
 case when (v_sort='outfits' or v_metric='outfits') and p.id is not null then (select count(*) from elf_admin_private.winter_outfits wo where wo.player_id=u.id) end as outfits,
 case when (v_sort='awards_today' or v_metric='awards_today') and p.id is not null then (select count(*) from elf_admin_private.winter_earned we where we.player_id=u.id and (we.earned_at at time zone 'Europe/London')::date=v_today) end as awards_today,
 case when v_sort='notifications' or v_notify<>'all' then greatest(0,least(500,coalesce((v_devices->>u.id::text)::integer,0))) else null end as linked_count
 from auth.users u left join public.profiles p on p.id=u.id
 left join public.elf_family_members fm on fm.child_id=u.id
 left join auth.users parent on parent.id=fm.parent_id
 left join public.overall_standings o on o.player_id=u.id
 left join elf_admin_private.snowball_player_report sr on sr.id=u.id and (v_sort in ('balance','thrown','received') or v_metric in ('balance','thrown','received'))
 left join lateral (select count(*) attempt_count,count(*) filter(where status='finished') finished_count,max(begun_at) last_attempt_at from public.race_attempts where player_id=u.id) a on true
 left join lateral (select jsonb_agg(g.event_day order by g.event_day) days from elf_admin_private.early_access g join public.events ev on ev.day=g.event_day where g.player_id=u.id and ev.opens_on>v_today and ev.is_published) e on true
 left join lateral (select count(*) plays from elf_admin_private.practice_plays where player_id=u.id) pp on true
 ), filtered as (
 select * from accounts where
 (coalesce(p_search,'')='' or strpos(lower(display_name),lower(p_search))>0 or strpos(lower(coalesce(email,'')),lower(p_search))>0)
 and (v_events=-1 or (v_events=-2 and events_finished>0) or events_finished=v_events)
 and (v_practice=-1 or (v_practice=0 and practice_plays=0) or (v_practice>0 and practice_plays>=v_practice))
 and (v_status='all' or (v_status='confirmed' and confirmed and not suspended) or (v_status='unconfirmed' and not confirmed and not suspended) or (v_status='suspended' and (moderation_status='suspended' or (moderation_status='active' and suspended))) or (v_status in ('banned','removed') and moderation_status=v_status) or (v_status='disqualified' and disqualified) or (v_status='restricted' and suspended) or (v_status='family' and parent_id is not null) or (v_status='individual' and parent_id is null))
 and (v_early='all' or (v_early='granted' and jsonb_array_length(early_days)>0) or (v_early='none' and jsonb_array_length(early_days)=0))
 and (v_notify='all' or (v_notify='linked' and linked_count>0) or (v_notify='none' and linked_count=0))
 and (v_metric='' or elf_admin_private.admin_column_matches(to_jsonb(accounts)->v_metric,v_metric_value))
 ), sortable as (
 select f.*,
 case v_sort when 'name' then lower(display_name) when 'email' then lower(email) when 'account' then case when moderation_status<>'active' then moderation_status when suspended then 'suspended' when confirmed then 'confirmed' else 'unconfirmed' end end as sort_text,
 case v_sort when 'registered' then registered_at when 'last_sign_in' then last_sign_in_at end as sort_date,
 case v_sort when 'points' then total_points::numeric when 'place' then position::numeric when 'events' then events_finished::numeric when 'practice' then practice_plays::numeric when 'notifications' then linked_count::numeric when 'early' then jsonb_array_length(early_days)::numeric when 'attempts' then attempt_count::numeric when 'balance' then balance::numeric when 'thrown' then thrown::numeric when 'received' then received::numeric when 'outfits' then outfits::numeric when 'awards_today' then awards_today::numeric end as sort_number
 from filtered f
 ), ordered as (
 select x.*,row_number() over(order by
 case when v_dir='asc' then sort_text end asc nulls last,case when v_dir='desc' then sort_text end desc nulls last,
 case when v_dir='asc' then sort_date end asc nulls last,case when v_dir='desc' then sort_date end desc nulls last,
 case when v_dir='asc' then sort_number end asc nulls last,case when v_dir='desc' then sort_number end desc nulls last,
 lower(display_name) asc,id asc) as rn from sortable x
 )
 select (select count(*) from filtered),coalesce((select jsonb_agg(to_jsonb(o)-'sort_text'-'sort_date'-'sort_number'-'rn' order by rn) from ordered o where rn>p_offset and rn<=p_offset::bigint+p_limit),'[]'::jsonb) into total,rows;
 return s||jsonb_build_object('players',rows,'filtered_count',total);
end $function$;

CREATE OR REPLACE FUNCTION elf_admin_private.snowball_report_sorted(p_search text, p_sort text, p_dir text, p_offset integer, p_limit integer, p_filter_key text, p_filter_value text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare q text:=left(btrim(coalesce(p_search,'')),100); off integer:=greatest(0,coalesce(p_offset,0)); lim integer:=least(100,greatest(1,coalesce(p_limit,50))); out jsonb;
begin
 perform elf_admin_private.require_admin();
 if p_sort is null or p_sort not in ('name','balance','thrown','hits','misses','accuracy','received','covered','wiped','unseen','pending','refunded','earned','gifted','removed','last_throw') or p_dir not in ('asc','desc') or coalesce(p_filter_key,'') not in ('','name','balance','thrown','hits','misses','accuracy','received','covered','wiped','unseen','pending','refunded','earned','gifted','removed','last_throw') then raise exception 'Invalid sort or filter';end if;
 with report as materialized (select * from elf_admin_private.snowball_player_report),
 filtered as (select * from report r where (q='' or strpos(lower(display_name),lower(q))>0) and (coalesce(p_filter_key,'')='' or elf_admin_private.admin_column_matches(nullif(case p_filter_key when 'name' then to_jsonb(lower(r.display_name)) else to_jsonb(r)->p_filter_key end,'null'::jsonb),left(p_filter_value,100)))),
 ordered as (select f.*,row_number() over(order by case when p_dir='asc' then nullif(case p_sort when 'name' then to_jsonb(lower(f.display_name)) else to_jsonb(f)->p_sort end,'null'::jsonb) end asc nulls last,case when p_dir='desc' then nullif(case p_sort when 'name' then to_jsonb(lower(f.display_name)) else to_jsonb(f)->p_sort end,'null'::jsonb) end desc nulls last,lower(display_name),id) rn from filtered f), page as (select * from ordered where rn>off and rn<=off::bigint+lim)
 select jsonb_build_object('enabled',elf_admin_private.winter_enabled(),'total',(select count(*) from filtered),
 'summary',(select jsonb_build_object('players',count(*),'active_throwers',count(*) filter(where thrown>0),'balance',coalesce(sum(balance),0),'thrown',coalesce(sum(thrown),0),'hits',coalesce(sum(hits),0),'misses',coalesce(sum(misses),0),'received',coalesce(sum(received),0),'pending',coalesce(sum(pending),0),'refunded',coalesce(sum(refunded),0),'covered',coalesce(sum(covered),0),'earned',coalesce(sum(earned),0),'gifted',coalesce(sum(gifted),0),'removed',coalesce(sum(removed),0)) from report),
 'rows',coalesce((select jsonb_agg(to_jsonb(page)-'rn' order by rn) from page),'[]'::jsonb)) into out;
 return out;
end $function$;

create or replace function elf_admin_private.practice_event_sorted(p_day integer,p_offset integer,p_limit integer,p_sort text,p_dir text,p_filter_key text,p_filter_value text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 perform elf_admin_private.require_admin();
 if p_day is null or not exists(select 1 from public.events where day=p_day) or p_offset is null or p_offset<0 or p_limit is null or p_limit<1 or p_limit>100 or p_sort not in ('name','plays','last_played') or p_dir not in ('asc','desc') or coalesce(p_filter_key,'') not in ('','name','plays','last_played') then raise exception 'Invalid event or page';end if;
 with counts as(select player_id,count(*) plays,max(started_at) last_played from elf_admin_private.practice_plays where event_day=p_day group by player_id),
 report as(select c.player_id,coalesce(p.display_name,'Profile pending') display_name,c.plays,c.last_played from counts c left join public.profiles p on p.id=c.player_id),
 filtered as(select r.* from report r where coalesce(p_filter_key,'')='' or elf_admin_private.admin_column_matches(nullif(case p_filter_key when 'name' then to_jsonb(lower(r.display_name)) else to_jsonb(r)->p_filter_key end,'null'::jsonb),left(p_filter_value,100))),
 ordered as(select f.*,row_number() over(order by case when p_dir='asc' then nullif(case p_sort when 'name' then to_jsonb(lower(f.display_name)) else to_jsonb(f)->p_sort end,'null'::jsonb) end asc nulls last,case when p_dir='desc' then nullif(case p_sort when 'name' then to_jsonb(lower(f.display_name)) else to_jsonb(f)->p_sort end,'null'::jsonb) end desc nulls last,lower(display_name),player_id) rn from filtered f)
 select jsonb_build_object('day',p_day,'plays',(select coalesce(sum(plays),0) from counts),'players',(select count(*) from counts),'total',(select count(*) from filtered),'rows',coalesce((select jsonb_agg(to_jsonb(o)-'rn' order by rn) from ordered o where rn>p_offset and rn<=p_offset::bigint+p_limit),'[]'::jsonb)) into result;
 return result;
end $$;

create or replace function elf_admin_private.snowball_history_sorted(p_player uuid,p_offset integer,p_limit integer,p_sort text,p_dir text,p_filter_key text,p_filter_value text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare off integer:=greatest(0,coalesce(p_offset,0));lim integer:=least(100,greatest(1,coalesce(p_limit,50))); result jsonb;
begin
 perform elf_admin_private.require_admin();
 if not exists(select 1 from public.profiles where id=p_player) then raise exception 'Competitor unavailable';end if;
 if p_sort not in ('created_at','direction','opponent','outcome','snow_status') or p_dir not in ('asc','desc') or coalesce(p_filter_key,'') not in ('','created_at','direction','opponent','outcome','snow_status') then raise exception 'Invalid sort or filter';end if;
 with report as(select s.id,s.created_at,s.resolved_at,s.wiped_at,s.seen_at,s.outcome,case when s.sender=p_player then 'outgoing' else 'incoming' end direction,p.display_name opponent,s.hit->>'part' part,case when s.outcome='hit' then coalesce(s.hit->>'part'||' · ','')||case when s.wiped_at is not null then 'Wiped off' when s.seen_at is not null then 'Seen · still covered' else 'Unseen · still covered' end else null end snow_status from elf_admin_private.snowball_shot_report s join public.profiles p on p.id=case when s.sender=p_player then s.target else s.sender end where s.sender=p_player or s.target=p_player),
 filtered as(select r.* from report r where coalesce(p_filter_key,'')='' or elf_admin_private.admin_column_matches(to_jsonb(r)->p_filter_key,left(p_filter_value,100))),
 ordered as(select f.*,row_number() over(order by case when p_dir='asc' then nullif(to_jsonb(f)->p_sort,'null'::jsonb) end asc nulls last,case when p_dir='desc' then nullif(to_jsonb(f)->p_sort,'null'::jsonb) end desc nulls last,created_at desc,id desc) rn from filtered f)
 select jsonb_build_object('total',(select count(*) from filtered),'rows',coalesce((select jsonb_agg(to_jsonb(o)-'rn' order by rn) from ordered o where rn>off and rn<=off::bigint+lim),'[]'::jsonb)) into result;
 return result;
end $$;

create or replace function public.elf_admin_snowball_report_sorted(p_search text,p_sort text,p_dir text,p_offset integer,p_limit integer,p_filter_key text,p_filter_value text) returns jsonb language sql stable set search_path='' as $$select elf_admin_private.snowball_report_sorted(p_search,p_sort,p_dir,p_offset,p_limit,p_filter_key,p_filter_value)$$;
revoke all on function elf_admin_private.snowball_report_sorted(text,text,text,integer,integer,text,text),public.elf_admin_snowball_report_sorted(text,text,text,integer,integer,text,text) from public,anon,authenticated;
grant execute on function elf_admin_private.snowball_report_sorted(text,text,text,integer,integer,text,text),public.elf_admin_snowball_report_sorted(text,text,text,integer,integer,text,text) to authenticated;
create or replace function public.elf_admin_practice_event_sorted(p_day integer,p_offset integer,p_limit integer,p_sort text,p_dir text,p_filter_key text,p_filter_value text) returns jsonb language sql stable set search_path='' as $$select elf_admin_private.practice_event_sorted(p_day,p_offset,p_limit,p_sort,p_dir,p_filter_key,p_filter_value)$$;
revoke all on function elf_admin_private.practice_event_sorted(integer,integer,integer,text,text,text,text),public.elf_admin_practice_event_sorted(integer,integer,integer,text,text,text,text) from public,anon,authenticated;
grant execute on function elf_admin_private.practice_event_sorted(integer,integer,integer,text,text,text,text),public.elf_admin_practice_event_sorted(integer,integer,integer,text,text,text,text) to authenticated;
create or replace function public.elf_admin_snowball_history_sorted(p_player uuid,p_offset integer,p_limit integer,p_sort text,p_dir text,p_filter_key text,p_filter_value text) returns jsonb language sql stable set search_path='' as $$select elf_admin_private.snowball_history_sorted(p_player,p_offset,p_limit,p_sort,p_dir,p_filter_key,p_filter_value)$$;
revoke all on function elf_admin_private.snowball_history_sorted(uuid,integer,integer,text,text,text,text),public.elf_admin_snowball_history_sorted(uuid,integer,integer,text,text,text,text) from public,anon,authenticated;
grant execute on function elf_admin_private.snowball_history_sorted(uuid,integer,integer,text,text,text,text),public.elf_admin_snowball_history_sorted(uuid,integer,integer,text,text,text,text) to authenticated;