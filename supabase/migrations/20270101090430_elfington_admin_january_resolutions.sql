-- Read-only January player detail. Uses the existing HQ authenticated-session gate.
begin;
create function elf_admin_private.hq_january_resolutions(p_player uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
 season_key constant text := '2027-01';
 at_time timestamptz := statement_timestamp();
 uk_day date := (at_time at time zone 'Europe/London')::date;
 selected elf_resolution_private.selections;
 current_state jsonb;
 history jsonb;
 totals jsonb;
begin
 perform elf_admin_private.require_admin();
 if not exists(select 1 from public.profiles where id=p_player) then raise exception 'Competitor unavailable';end if;
 select * into selected from elf_resolution_private.selections where player_id=p_player and season=season_key;
 if (select season from elf_resolution_private.config where singleton)=season_key then
  current_state:=elf_resolution_private.state_for(p_player,at_time);
 else current_state:=jsonb_build_object('enabled',false,'server_now',at_time);end if;
 -- Use only approved, server-recorded completion and monetary receipts. No peer IDs,
 -- raw activity traces or unrelated private account records leave the database.
 with days as (
  select d::date as day from generate_series(
   greatest(date '2027-01-01',(selected.chosen_at at time zone 'Europe/London')::date)::timestamp,
   least(date '2027-01-31',uk_day)::timestamp,interval '1 day') d
  where selected.chosen_at is not null
 ), done as (
  select r.uk_day as day, count(*)::integer as n,
   jsonb_agg(jsonb_build_object('key',r.key,'title',c.title,'completed_at',r.completed_at) order by r.completed_at,r.key) as items
  from elf_resolution_private.completions r join elf_resolution_private.catalog c on c.key=r.key
  where r.player_id=p_player and r.season=season_key and r.key=any(selected.keys)
  and r.completed_at<=at_time group by r.uk_day
 ), boosted as (
  select (r.settled_at at time zone 'Europe/London')::date as day,
   sum(r.total_tickets-r.base_tickets) as bonus
  from elf_resolution_private.ticket_receipts r
  where r.player_id=p_player and r.season=season_key and r.settled_at<=at_time group by 1
 )
 select coalesce(jsonb_agg(jsonb_build_object('date',d.day,'completed_count',coalesce(v.n,0),
   'completed',coalesce(v.items,'[]'::jsonb),'bonus_tickets',coalesce(b.bonus,0)) order by d.day desc),'[]'::jsonb)
 into history from days d left join done v using(day) left join boosted b using(day);
 select jsonb_build_object('completions',coalesce(sum((j->>'completed_count')::int),0),
  'full_days',count(*) filter(where (j->>'completed_count')::int=5),
  'bonus_tickets',coalesce(sum((j->>'bonus_tickets')::bigint),0)) into totals from jsonb_array_elements(history) j;
 return jsonb_build_object('season',season_key,'server_now',at_time,'uk_day',uk_day,
  'chosen_at',selected.chosen_at,
  'choices',coalesce((select jsonb_agg(jsonb_build_object('key',c.key,'title',c.title,'target',c.threshold) order by k.ord)
   from unnest(selected.keys) with ordinality k(key,ord) join elf_resolution_private.catalog c using(key)),'[]'::jsonb),
  'active',coalesce((current_state->>'enabled')::boolean,false),
  'active_count',coalesce((current_state->>'active_count')::integer,0),
  'multiplier_bps',coalesce((current_state->>'multiplier_bps')::integer,10000),
  'progress',coalesce(current_state->'progress','[]'::jsonb),'history',history,'totals',totals);
end $$;
create function public.elf_admin_hq_january_resolutions(p_player uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
 select elf_admin_private.hq_january_resolutions(p_player)
$$;
revoke all on function elf_admin_private.hq_january_resolutions(uuid),public.elf_admin_hq_january_resolutions(uuid) from public,anon,authenticated,service_role;
grant execute on function elf_admin_private.hq_january_resolutions(uuid),public.elf_admin_hq_january_resolutions(uuid) to authenticated;
commit;
