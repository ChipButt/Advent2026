-- Same approved mechanics and scoring; v3 only changes finite ranked proof
-- limits into exact automatic prefix settlement. Historical v1/v2 untouched.
begin;
alter table elf_arcade_private.attempts drop constraint attempts_reward_points_check;
alter table elf_arcade_private.attempts add constraint attempts_reward_points_check
 check(reward_points between 0 and (case when validator='stack-replay-v1' and challenge->>'rules' in ('endurance-v2','endurance-prefix-v3') and challenge->>'max_ticks'='432000' then 2000000 else 1000000 end));
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.challenge(text)',1,$o$'rules','endurance-v2');$o$,$n$'rules','endurance-prefix-v3');$n$),
 ('elf_arcade_private.challenge(text)',1,$o$'rules','endurance-v2','max_ms',7200000,'max_bytes',1048576);$o$,$n$'rules','endurance-prefix-v3','max_ms',7200000,'max_bytes',1048576,'prefix_bytes',1040384,'max_orders',1200);$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$'rules','endurance-v2','raw_score_step',10$o$,$n$'rules','endurance-prefix-v3','raw_score_step',10$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$r.validator='stack-replay-v1' and r.challenge->>'rules'='endurance-v2'$o$,$n$r.validator='stack-replay-v1' and r.challenge->>'rules' in ('endurance-v2','endurance-prefix-v3')$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$r.validator='cookie-co-replay-v1' and r.challenge->>'rules'='endurance-v2'$o$,$n$r.validator='cookie-co-replay-v1' and r.challenge->>'rules' in ('endurance-v2','endurance-prefix-v3')$n$),
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,$o$r.validator='stack-replay-v1' and r.challenge->>'rules'='endurance-v2'$o$,$n$r.validator='stack-replay-v1' and r.challenge->>'rules' in ('endurance-v2','endurance-prefix-v3')$n$),
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,$o$r.validator='cookie-co-replay-v1' and r.challenge->>'rules'='endurance-v2'$o$,$n$r.validator='cookie-co-replay-v1' and r.challenge->>'rules' in ('endurance-v2','endurance-prefix-v3')$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',2,$o$elf_arcade_private.current_arcade_catalog_policy(r.game_id,r.validator)||jsonb_build_object('ranked_week',r.challenge->>'ranked_week')
  when$o$,$n$elf_arcade_private.current_arcade_catalog_policy(r.game_id,r.validator)||jsonb_build_object('ranked_week',r.challenge->>'ranked_week','rules',r.challenge->>'rules')
  when$n$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,$o$r.validator<>'stack-replay-v1' or (r.challenge->>'rules'='endurance-v2'$o$,$n$r.validator<>'stack-replay-v1' or (r.challenge->>'rules'='endurance-prefix-v3'$n$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,$o$r.validator<>'cookie-co-replay-v1' or (r.challenge->>'rules'='endurance-v2'$o$,$n$r.validator<>'cookie-co-replay-v1' or (r.challenge->>'rules'='endurance-prefix-v3'$n$),
 ('public.elf_arcade_start_level(text,uuid,bigint)',1,$o$or elf_arcade_private.continuous_replay_spec(g.validator) is not null then interval '2 hours 15 minutes'$o$,$n$or elf_arcade_private.continuous_replay_spec(g.validator) is not null or g.validator in ('stack-replay-v1','cookie-co-replay-v1') then interval '2 hours 15 minutes'$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$o$or elf_arcade_private.continuous_replay_spec(r.validator) is not null) then jsonb_build_object('ranked_prefix'$o$,$n$or elf_arcade_private.continuous_replay_spec(r.validator) is not null or (r.validator in ('stack-replay-v1','cookie-co-replay-v1') and r.challenge->>'rules'='endurance-prefix-v3')) then jsonb_build_object('ranked_prefix'$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$o$||elf_arcade_private.balance(r.player_id)$o$,$n$||case when r.validator='cookie-co-replay-v1' and r.challenge->>'rules'='endurance-prefix-v3' and r.trace->>'terminal'='ranked-cap' then jsonb_build_object('ranked_prefix_reason',r.trace->>'prefix_reason') else '{}'::jsonb end
 ||elf_arcade_private.balance(r.player_id)$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$case when r.validator='cookie-co-replay-v1' and r.challenge->>'rules'='endurance-v2' then '^[0-9]{1,7}$'$o$,$n$case when r.validator='cookie-co-replay-v1' and r.challenge->>'rules' in ('endurance-v2','endurance-prefix-v3') then '^[0-9]{1,7}$'$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$elsif r.validator='stack-replay-v1' and r.challenge->>'rules'='endurance-v2' then$o$,$n$elsif r.validator='stack-replay-v1' and r.challenge->>'rules' in ('endurance-v2','endurance-prefix-v3') then$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$or p_trace->>'terminal' not in ('out-of-hearts','stack-overflow')$o$,$n$or not coalesce(p_trace->>'terminal' in ('out-of-hearts','stack-overflow') or (r.challenge->>'rules'='endurance-prefix-v3' and p_ticks=432000 and p_trace->>'terminal'='ranked-cap'),false)$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$'verifier',r.validator,'rules','endurance-v2','ticks',p_ticks,'reward_ticks',p_trace->'reward_ticks','objective',p_trace->'objective','pushes'$o$,$n$'verifier',r.validator,'rules',r.challenge->>'rules','ticks',p_ticks,'reward_ticks',p_trace->'reward_ticks','objective',p_trace->'objective','pushes'$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$elsif r.validator='cookie-co-replay-v1' and r.challenge->>'rules'='endurance-v2' then$o$,$n$elsif r.validator='cookie-co-replay-v1' and r.challenge->>'rules'='endurance-prefix-v3' then
  if r.challenge->>'max_ms' is distinct from '7200000' or r.challenge->>'max_bytes' is distinct from '1048576' or r.challenge->>'prefix_bytes' is distinct from '1040384' or r.challenge->>'max_orders' is distinct from '1200'
  or p_ticks not between 1 and 7200000 or p_ticks>elapsed+250 or p_score not between 0 and 1000000
  or octet_length(p_trace::text)>1100000
  or not (p_trace ?& array['orders','ticks','objective','terminal','reward_ticks','prefix_reason','last_order_ms','proof_bytes'])
  or p_trace-array['orders','ticks','objective','terminal','reward_ticks','prefix_reason','last_order_ms','proof_bytes']<>'{}'::jsonb
  or p_trace->'ticks' is distinct from to_jsonb(p_ticks) or jsonb_typeof(p_trace->'orders') is distinct from 'array'
  or jsonb_typeof(p_trace->'objective') is distinct from 'number' or (p_trace->>'objective')!~'^[0-9]{1,4}$'
  or jsonb_typeof(p_trace->'last_order_ms') is distinct from 'number' or (p_trace->>'last_order_ms')!~'^[0-9]{1,7}$'
  or jsonb_typeof(p_trace->'proof_bytes') is distinct from 'number' or (p_trace->>'proof_bytes')!~'^[0-9]{1,7}$'
  or not coalesce(p_trace->>'terminal' in ('out-of-hearts','ranked-cap'),false) then raise exception 'Invalid verified cookie prefix replay';end if;
  if jsonb_array_length(p_trace->'orders') not between 1 and 1200
  or (p_trace->>'proof_bytes')::int not between 1 and 1048576
  or (p_trace->>'last_order_ms')::int not between 0 and p_ticks
  or p_score<>10*least((p_trace->>'objective')::int,100)+5*(least((p_trace->>'objective')::int,100)/5)*((least((p_trace->>'objective')::int,100)/5)-1)+2*(least((p_trace->>'objective')::int,100)%5)*(least((p_trace->>'objective')::int,100)/5)+48*greatest((p_trace->>'objective')::int-100,0)
  or ((p_trace->>'objective')::int>0) is distinct from ((p_trace->>'reward_ticks')::int>0)
  or not coalesce(case p_trace->>'terminal'
    when 'out-of-hearts' then p_trace->'prefix_reason'='null'::jsonb and (p_trace->>'last_order_ms')::int=p_ticks and jsonb_array_length(p_trace->'orders')-(p_trace->>'objective')::int=3
    when 'ranked-cap' then jsonb_array_length(p_trace->'orders')-(p_trace->>'objective')::int between 0 and 2 and
      (case p_trace->>'prefix_reason'
       when 'time' then p_ticks=7200000 and p_ticks-(p_trace->>'last_order_ms')::int<30000
       when 'orders' then jsonb_array_length(p_trace->'orders')=1200 and (p_trace->>'last_order_ms')::int=p_ticks
       when 'bytes' then (p_trace->>'proof_bytes')::int>=1040384 and (p_trace->>'last_order_ms')::int=p_ticks
       else false end)
    else false end,false)
  then raise exception 'Invalid verified cookie prefix score';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'rules','endurance-prefix-v3','ticks',p_ticks,'reward_ticks',p_trace->'reward_ticks','orders',jsonb_array_length(p_trace->'orders'),'objective',p_trace->'objective','terminal',p_trace->'terminal','prefix_reason',p_trace->'prefix_reason','last_order_ms',p_trace->'last_order_ms','proof_bytes',p_trace->'proof_bytes','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,(p_trace->>'objective')::int>0 and (p_trace->>'reward_ticks')::int>0);
 elsif r.validator='cookie-co-replay-v1' and r.challenge->>'rules'='endurance-v2' then$n$)
 ) as x(signature,expected,old_text,new_text)
 loop
  target:=to_regprocedure(p.signature);if target is null then raise exception 'Endurance prefix prerequisite missing: %',p.signature;end if;
  src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
  if occ<>p.expected then raise exception 'Endurance prefix migration incompatible % expected % found %',p.signature,p.expected,occ;end if;
  execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
update elf_arcade_private.ranked_week_challenges set challenge=challenge||jsonb_build_object('rules','endurance-prefix-v3')
where game_id='present-stack' and validator='stack-replay-v1' and week_start>=elf_arcade_private.uk_week(now()) and challenge->>'rules'='endurance-v2';
update elf_arcade_private.ranked_week_challenges set challenge=challenge||jsonb_build_object('rules','endurance-prefix-v3','prefix_bytes',1040384,'max_orders',1200)
where game_id='north-pole-pizzeria' and validator='cookie-co-replay-v1' and week_start>=elf_arcade_private.uk_week(now()) and challenge->>'rules'='endurance-v2';
commit;
