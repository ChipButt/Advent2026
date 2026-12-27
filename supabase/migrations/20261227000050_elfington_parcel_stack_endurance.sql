-- Endurance Parcel Stack is a new pinned ruleset, not a rewrite of any existing
-- attempt. The two-hour ranked reservation and bounded input replay remain a
-- technical verification limit; they do not create a game-over condition.
begin;

-- Max 432000 ticks / 60Hz = 7200 seconds. With the v2 minimum delivery interval
-- 0.64s and 10 parcels/row, even the impossible perfect upper-bound run is
-- below 1200 rows and 2,000,000 points. No ordinary run is score-clipped.
alter table elf_arcade_private.attempts drop constraint attempts_reward_points_check;
alter table elf_arcade_private.attempts add constraint attempts_reward_points_check
 check(reward_points between 0 and (case when validator='stack-replay-v1' and challenge->>'rules'='endurance-v2' and challenge->>'max_ticks'='432000' then 2000000 else 1000000 end));

-- Only the current catalogue uses the new Stack policy. Prior attempt descriptors
-- keep the old pinned raw score step (2500).
create function elf_arcade_private.current_arcade_catalog_policy(p_game text,p_validator text)
returns jsonb language sql immutable set search_path='' as $$
 select elf_arcade_private.fair_catalog_policy(p_game,p_validator)
 ||case when p_game='present-stack' and p_validator='stack-replay-v1'
 then jsonb_build_object('rules','endurance-v2','raw_score_step',10,'score_step',10,'points_description',null)
 else '{}'::jsonb end
$$;

do $patch$
declare src text; old text; replacement text; p record; target regprocedure; occurrences int;
begin
 for p in select * from (values
 ('elf_arcade_private.challenge(text)',1,
  $old$when 'stack-replay-v1' then return jsonb_build_object('version','stack-replay-v1','seed',floor(random()*4294967296)::bigint,'tick_hz',60,'max_ticks',7200);$old$,
  $new$when 'stack-replay-v1' then return jsonb_build_object('version','stack-replay-v1','seed',floor(random()*4294967296)::bigint,'tick_hz',60,'max_ticks',432000,'rules','endurance-v2');$new$),
 ('public.elf_arcade_catalog()',2,
  $old$elf_arcade_private.fair_catalog_policy($old$,
  $new$elf_arcade_private.current_arcade_catalog_policy($new$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,
  $old$select case when r.reward_policy='score-v4' and r.challenge->>'ranked_policy'='fixed-level-v1'$old$,
  $new$select case when r.reward_policy='score-v4' and r.validator='stack-replay-v1' and r.challenge->>'rules'='endurance-v2' and r.challenge->>'max_ticks'='432000'
  then elf_arcade_private.current_arcade_catalog_policy(r.game_id,r.validator)||jsonb_build_object('ranked_week',r.challenge->>'ranked_week')
  when r.reward_policy='score-v4' and r.challenge->>'ranked_policy'='fixed-level-v1'$new$),
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,
  $old$if r.challenge->>'ranked_policy'='fixed-level-v1' and r.reward_policy='score-v4' then$old$,
  $new$if r.reward_policy='score-v4' and r.validator='stack-replay-v1' and r.challenge->>'rules'='endurance-v2' and r.challenge->>'max_ticks'='432000' then
  return case when eligible is true and p_score between 0 and 2000000 then p_score else 0 end;
 end if;
 if r.challenge->>'ranked_policy'='fixed-level-v1' and r.reward_policy='score-v4' then$new$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,
  $old$where r.game_id=g.id and r.status='finished' and$old$,
  $new$where r.game_id=g.id and r.status='finished' and (r.validator<>'stack-replay-v1' or (r.challenge->>'rules'='endurance-v2' and r.challenge->>'max_ticks'='432000')) and$new$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,
  $old$from elf_arcade_private.attempts t where player_id=r.player_id and game_id=r.game_id and status='finished' and$old$,
  $new$from elf_arcade_private.attempts t where player_id=r.player_id and game_id=r.game_id and status='finished' and (r.validator<>'stack-replay-v1' or (coalesce(t.challenge->>'rules','legacy')=coalesce(r.challenge->>'rules','legacy') and t.challenge->>'max_ticks' is not distinct from r.challenge->>'max_ticks')) and$new$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,
  $old$from elf_arcade_private.attempts where player_id=r.player_id and game_id=r.game_id and status='finished') end)$old$,
  $new$from elf_arcade_private.attempts t where player_id=r.player_id and game_id=r.game_id and status='finished' and (r.validator<>'stack-replay-v1' or (coalesce(t.challenge->>'rules','legacy')=coalesce(r.challenge->>'rules','legacy') and t.challenge->>'max_ticks' is not distinct from r.challenge->>'max_ticks'))) end)$new$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,
  $old$elsif r.validator='cookie-co-replay-v1' then$old$,
  $new$elsif r.validator='stack-replay-v1' and r.challenge->>'rules'='endurance-v2' then
  -- The trusted service provides objective, successful pushes, terminal and reward_ticks after
  -- deterministic replay. Client cannot invoke this service-role-only RPC.
  if r.challenge->>'max_ticks' is distinct from '432000' or r.challenge->>'tick_hz' is distinct from '60'
  or p_ticks not between 1 and 432000 or p_ticks*1000.0/60>elapsed+250
  or p_score not between 0 and 2000000 or octet_length(p_trace::text)>262144
  or not (p_trace ?& array['controls','ticks','objective','terminal','reward_ticks','pushes'])
  or p_trace-array['controls','ticks','objective','terminal','reward_ticks','pushes']<>'{}'::jsonb
  or jsonb_typeof(p_trace->'ticks') is distinct from 'number' or p_trace->'ticks' is distinct from to_jsonb(p_ticks)
  or jsonb_typeof(p_trace->'controls') is distinct from 'string'
  or length(p_trace->>'controls')<>((p_ticks+1)/2) or (p_trace->>'controls')!~'^[A-Za-z0-9+/]+$'
  or (p_ticks%2=1 and right(p_trace->>'controls',1)!~'^[AIQYgow4]$')
  or jsonb_typeof(p_trace->'objective') is distinct from 'number' or (p_trace->>'objective')!~'^[0-9]{1,4}$'
  or p_trace->>'terminal' not in ('out-of-hearts','stack-overflow')
  or p_trace->>'terminal' is null
  or jsonb_typeof(p_trace->'pushes') is distinct from 'number'
  or (p_trace->>'pushes')!~'^[0-9]{1,6}$'
  or jsonb_typeof(p_trace->'reward_ticks') is distinct from 'number'
  or (p_trace->>'reward_ticks')!~'^[0-9]{1,6}$' then raise exception 'Invalid verified endurance replay';end if;
  if (p_trace->>'objective')::int not between 0 and 1200
  or (p_trace->>'reward_ticks')::int not between 0 and p_ticks
  or (p_trace->>'pushes')::int not between 0 and p_ticks
  or ((p_trace->>'pushes')::int>0) is distinct from ((p_trace->>'reward_ticks')::int>0)
  or p_score<>10*(p_trace->>'objective')::int+5*((((p_trace->>'objective')::int/2)*(((p_trace->>'objective')::int/2)-1))+(((p_trace->>'objective')::int%2)*((p_trace->>'objective')::int/2)))
  then raise exception 'Invalid verified endurance score';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'rules','endurance-v2','ticks',p_ticks,'reward_ticks',p_trace->'reward_ticks','objective',p_trace->'objective','pushes',p_trace->'pushes','terminal',p_trace->'terminal','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,
   (p_trace->>'objective')::int>=1 and (p_trace->>'pushes')::int>0 and (p_trace->>'reward_ticks')::int>0);
 elsif r.validator='cookie-co-replay-v1' then$new$)
 ) as x(signature,expected,old_text,new_text)
 loop
  target:=to_regprocedure(p.signature);if target is null then raise exception 'Parcel Stack prerequisite missing: %',p.signature;end if;
  src:=pg_get_functiondef(target);
  occurrences:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
  if occurrences<>p.expected then raise exception 'Parcel Stack migration incompatible % expected % found %',p.signature,p.expected,occurrences;end if;
  execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;

-- The current weekly template keeps the exact matched seed for fairness. Never
-- mutate copied challenges held by old attempts or their receipts.
update elf_arcade_private.ranked_week_challenges
set challenge=challenge||jsonb_build_object('rules','endurance-v2','max_ticks',432000)
where game_id='present-stack' and validator='stack-replay-v1' and week_start>=elf_arcade_private.uk_week(now()) and challenge->>'max_ticks'='7200';

revoke all on function elf_arcade_private.current_arcade_catalog_policy(text,text) from public,anon,authenticated,service_role;
commit;
