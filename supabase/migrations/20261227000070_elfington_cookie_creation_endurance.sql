-- Pin new Cookie Creation rules without altering copied challenges or prior receipts.
begin;
create or replace function elf_arcade_private.current_arcade_catalog_policy(p_game text,p_validator text)
returns jsonb language sql immutable set search_path='' as $$
 select elf_arcade_private.fair_catalog_policy(p_game,p_validator)
 ||case when (p_game='present-stack' and p_validator='stack-replay-v1') or (p_game='north-pole-pizzeria' and p_validator='cookie-co-replay-v1')
 then jsonb_build_object('rules','endurance-v2','raw_score_step',10,'score_step',10,'points_description',null)
 else '{}'::jsonb end
$$;
do $patch$
declare src text; p record; target regprocedure; occurrences int;
begin
 for p in select * from (values
 ('elf_arcade_private.challenge(text)',1,
  $old$when 'cookie-co-replay-v1' then return jsonb_build_object('version','cookie-co-replay-v1','seed',floor(random()*4294967296)::bigint,'duration_ms',180000);$old$,
  $new$when 'cookie-co-replay-v1' then return jsonb_build_object('version','cookie-co-replay-v1','seed',floor(random()*4294967296)::bigint,'rules','endurance-v2','max_ms',7200000,'max_bytes',1048576);$new$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,
  $old$select case when r.reward_policy='score-v4' and r.validator='stack-replay-v1'$old$,
  $new$select case when r.reward_policy='score-v4' and r.validator='cookie-co-replay-v1' and r.challenge->>'rules'='endurance-v2' and r.challenge->>'max_ms'='7200000' and r.challenge->>'max_bytes'='1048576'
  then elf_arcade_private.current_arcade_catalog_policy(r.game_id,r.validator)||jsonb_build_object('ranked_week',r.challenge->>'ranked_week')
  when r.reward_policy='score-v4' and r.validator='stack-replay-v1'$new$),
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,
  $old$if r.reward_policy='score-v4' and r.validator='stack-replay-v1'$old$,
  $new$if r.reward_policy='score-v4' and r.validator='cookie-co-replay-v1' and r.challenge->>'rules'='endurance-v2' and r.challenge->>'max_ms'='7200000' and r.challenge->>'max_bytes'='1048576' then
  return case when eligible is true and p_score between 0 and 1000000 then p_score else 0 end;
 end if;
 if r.reward_policy='score-v4' and r.validator='stack-replay-v1'$new$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,
  $old$where r.game_id=g.id and r.status='finished' and$old$,
  $new$where r.game_id=g.id and r.status='finished' and (r.validator<>'cookie-co-replay-v1' or (r.challenge->>'rules'='endurance-v2' and r.challenge->>'max_ms'='7200000' and r.challenge->>'max_bytes'='1048576')) and$new$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',2,
  $old$and (r.validator<>'stack-replay-v1' or$old$,
  $new$and (r.validator<>'cookie-co-replay-v1' or (coalesce(t.challenge->>'rules','legacy')=coalesce(r.challenge->>'rules','legacy') and t.challenge->>'max_ms' is not distinct from r.challenge->>'max_ms' and t.challenge->>'max_bytes' is not distinct from r.challenge->>'max_bytes')) and (r.validator<>'stack-replay-v1' or$new$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,
  $old$(p_trace->>'reward_ticks')!~'^[0-9]{1,6}$') then raise exception 'Missing verified replay activity'$old$,
  $new$(p_trace->>'reward_ticks')!~(case when r.validator='cookie-co-replay-v1' and r.challenge->>'rules'='endurance-v2' then '^[0-9]{1,7}$' else '^[0-9]{1,6}$' end)) then raise exception 'Missing verified replay activity'$new$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,
  $old$elsif r.validator='cookie-co-replay-v1' then$old$,
  $new$elsif r.validator='cookie-co-replay-v1' and r.challenge->>'rules'='endurance-v2' then
  if r.challenge->>'max_ms' is distinct from '7200000' or r.challenge->>'max_bytes' is distinct from '1048576'
  or p_ticks not between 1 and 7200000 or p_ticks>elapsed+250 or p_score not between 0 and 1000000
  or octet_length(p_trace::text)>1100000
  or not (p_trace ?& array['orders','ticks','objective','terminal','reward_ticks'])
  or p_trace-array['orders','ticks','objective','terminal','reward_ticks']<>'{}'::jsonb
  or p_trace->'ticks' is distinct from to_jsonb(p_ticks)
  or jsonb_typeof(p_trace->'orders') is distinct from 'array'
  or jsonb_typeof(p_trace->'objective') is distinct from 'number' or (p_trace->>'objective')!~'^[0-9]{1,4}$'
  or p_trace->>'terminal' is distinct from 'out-of-hearts' then raise exception 'Invalid verified cookie endurance replay';end if;
  if jsonb_array_length(p_trace->'orders') not between 3 and 1200
  or (p_trace->>'objective')::int<>jsonb_array_length(p_trace->'orders')-3
  or p_score<>10*least((p_trace->>'objective')::int,100)+5*(least((p_trace->>'objective')::int,100)/5)*((least((p_trace->>'objective')::int,100)/5)-1)+2*(least((p_trace->>'objective')::int,100)%5)*(least((p_trace->>'objective')::int,100)/5)+48*greatest((p_trace->>'objective')::int-100,0)
  or ((p_trace->>'objective')::int>0) is distinct from ((p_trace->>'reward_ticks')::int>0)
  then raise exception 'Invalid verified cookie endurance score';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'rules','endurance-v2','ticks',p_ticks,'reward_ticks',p_trace->'reward_ticks','orders',jsonb_array_length(p_trace->'orders'),'objective',p_trace->'objective','terminal',p_trace->'terminal','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,(p_trace->>'objective')::int>0 and (p_trace->>'reward_ticks')::int>0);
 elsif r.validator='cookie-co-replay-v1' then$new$)
 ) as x(signature,expected,old_text,new_text)
 loop
  target:=to_regprocedure(p.signature);if target is null then raise exception 'Cookie Creation prerequisite missing: %',p.signature;end if;
  src:=pg_get_functiondef(target);
  occurrences:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
  if occurrences<>p.expected then raise exception 'Cookie Creation migration incompatible % expected % found %',p.signature,p.expected,occurrences;end if;
  execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
update elf_arcade_private.ranked_week_challenges set challenge=(challenge-'duration_ms')||jsonb_build_object('rules','endurance-v2','max_ms',7200000,'max_bytes',1048576)
where game_id='north-pole-pizzeria' and validator='cookie-co-replay-v1' and week_start>=elf_arcade_private.uk_week(now()) and challenge->>'duration_ms'='180000';
update elf_arcade_private.games set label='Cookie Creation' where id='north-pole-pizzeria' and validator='cookie-co-replay-v1';
commit;
