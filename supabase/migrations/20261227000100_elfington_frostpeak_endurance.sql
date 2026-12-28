-- Frostpeak v2: genuinely endless skiing; a two-hour proof retention ceiling
-- is not a gameplay terminal; exact-cap legal prefixes settle once. Historical v1 challenges, receipts and scores remain.
begin;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.indexed_game(text)',1,$o$select v not like '%-replay-v1' or v='sweets-replay-v1'$o$,$n$select (v not like '%-replay-v1' and v<>'ski-endurance-replay-v2') or v='sweets-replay-v1'$n$),
 ('elf_arcade_private.score_policy(text,text)',1,
 $o$('tiny-ski-run','ski-replay-v1','native',250,0,0),$o$,
 $n$('tiny-ski-run','ski-replay-v1','native',250,0,0),('tiny-ski-run','ski-endurance-replay-v2','native',250,0,0),$n$),
 ('elf_arcade_private.challenge(text)',1,
 $o$when 'ski-replay-v1' then return elf_arcade_private.fixed_replay_challenge('ski-replay-v1',9600,60);$o$,
 $n$when 'ski-replay-v1' then return elf_arcade_private.fixed_replay_challenge('ski-replay-v1',9600,60);
 when 'ski-endurance-replay-v2' then return elf_arcade_private.fixed_replay_challenge('ski-endurance-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,
 $o$else '{}'::jsonb end$o$,
 $n$else '{}'::jsonb end||case when p_game='tiny-ski-run' and p_validator='ski-endurance-replay-v2' then jsonb_build_object('rules','endurance-v2') else '{}'::jsonb end$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,
 $o$select case when elf_arcade_private.jigsaw_is_table(r)$o$,
 $n$select case when r.validator='ski-endurance-replay-v2' and r.challenge->>'rules'='endurance-v2' then elf_arcade_private.current_arcade_catalog_policy(r.game_id,r.validator)||jsonb_build_object('ranked_week',r.challenge->>'ranked_week') when elf_arcade_private.jigsaw_is_table(r)$n$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,
 $o$where r.game_id=g.id and r.status='finished' and$o$,
 $n$where r.game_id=g.id and r.status='finished' and (g.id<>'tiny-ski-run' or r.validator='ski-endurance-replay-v2') and$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',2,
 $o$and (r.validator<>'jigsaw-v1' or$o$,
 $n$and (r.game_id<>'tiny-ski-run' or t.validator=r.validator) and (r.validator<>'jigsaw-v1' or$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,
 $o$||elf_arcade_private.balance(r.player_id)$o$,
 $n$||case when r.validator='ski-endurance-replay-v2' then jsonb_build_object('ranked_prefix',r.trace->>'terminal'='ranked-cap','verified_ticks',(r.trace->>'ticks')::int) else '{}'::jsonb end
 ||elf_arcade_private.balance(r.player_id)$n$),
 ('public.elf_arcade_start_level(text,uuid,bigint)',1,
 $o$ts+interval '2 hours'$o$,
 $n$ts+case when g.validator='ski-endurance-replay-v2' then interval '2 hours 15 minutes' else interval '2 hours' end$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,
 $o$'ski-replay-v1','village-hunt-replay-v1','sweets-replay-v1'$o$,
 $n$'ski-replay-v1','ski-endurance-replay-v2','village-hunt-replay-v1','sweets-replay-v1'$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,
 $o$'ski-replay-v1','village-hunt-replay-v1','sweets-replay-v1'$o$,
 $n$'ski-replay-v1','ski-endurance-replay-v2','village-hunt-replay-v1','sweets-replay-v1'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,
 $o$'ski-replay-v1','village-hunt-replay-v1','sweets-replay-v1'$o$,
 $n$'ski-replay-v1','ski-endurance-replay-v2','village-hunt-replay-v1','sweets-replay-v1'$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,
 $o$where id=r.game_id and validator=r.validator and elf_arcade_private.game_ranked(games)$o$,
 $n$where id=r.game_id and (validator=r.validator or (id='tiny-ski-run' and validator='ski-endurance-replay-v2' and r.validator='ski-replay-v1')) and elf_arcade_private.game_ranked(games)$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,
 $o$where id=r.game_id and validator=r.validator and elf_arcade_private.game_ranked(games)$o$,
 $n$where id=r.game_id and (validator=r.validator or (id='tiny-ski-run' and validator='ski-endurance-replay-v2' and r.validator='ski-replay-v1')) and elf_arcade_private.game_ranked(games)$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,
 $o$elsif r.validator='cookie-co-replay-v1' and r.challenge->>'rules'='endurance-v2' then$o$,
 $n$elsif r.validator='ski-endurance-replay-v2' then
  -- Edge service has replayed exact fixed-point steering, actual wipeout,
  -- metres, passed gates and pre-crash steering ticks; never client score.
  if r.game_id<>'tiny-ski-run' or r.challenge->>'rules' is distinct from 'endurance-v2'
  or r.challenge->>'max_ticks' is distinct from '432000' or r.challenge->>'tick_hz' is distinct from '60' or r.challenge->>'max_bytes' is distinct from '1048576'
  or p_ticks not between 1 and 432000 or p_ticks*1000.0/60>elapsed+250
  or p_score not between 0 and 1000000 or octet_length(p_trace::text)>1048576
  or not(p_trace ?& array['ticks','controls','objective','metres','terminal','reward_ticks'])
  or p_trace-array['ticks','controls','objective','metres','terminal','reward_ticks']<>'{}'::jsonb
  or p_trace->'ticks' is distinct from to_jsonb(p_ticks)
  or jsonb_typeof(p_trace->'controls') is distinct from 'string'
  or length(p_trace->>'controls')<>p_ticks*2 or (p_trace->>'controls')!~'^[A-Za-z0-9+/]+$'
  or jsonb_typeof(p_trace->'objective') is distinct from 'number' or (p_trace->>'objective')!~'^[0-9]{1,5}$'
  or jsonb_typeof(p_trace->'metres') is distinct from 'number' or (p_trace->>'metres')!~'^[0-9]{1,6}$'
  or not coalesce(p_trace->>'terminal'='wipeout' or (p_trace->>'terminal'='ranked-cap' and p_ticks=432000),false) then raise exception 'Invalid verified Frostpeak replay';end if;
  if (p_trace->>'objective')::int>15000 or (p_trace->>'metres')::int>200000
  or p_score<>(p_trace->>'metres')::int+25*(p_trace->>'objective')::int then raise exception 'Invalid verified Frostpeak score';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'rules','endurance-v2','ticks',p_ticks,'reward_ticks',p_trace->'reward_ticks','objective',p_trace->'objective','metres',p_trace->'metres','terminal',p_trace->'terminal','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,(p_trace->>'objective')::int>=2 and p_score>=75 and (p_trace->>'reward_ticks')::int>=30);
 elsif r.validator='cookie-co-replay-v1' and r.challenge->>'rules'='endurance-v2' then$n$)
 ) as x(signature,expected,old_text,new_text)
 loop
  target:=to_regprocedure(p.signature);if target is null then raise exception 'Frostpeak prerequisite missing: %',p.signature;end if;
  src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
  if occ<>p.expected then raise exception 'Frostpeak migration incompatible % expected % found %',p.signature,p.expected,occ;end if;
  execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
-- Copy the current matched-week seed into the new namespace if already pinned.
-- Older v1 challenge and attempt rows are not rewritten.
insert into elf_arcade_private.ranked_week_challenges(game_id,validator,week_start,challenge,initial_secret)
select game_id,'ski-endurance-replay-v2',week_start,challenge||jsonb_build_object('version','ski-endurance-replay-v2','rules','endurance-v2','max_ticks',432000,'tick_hz',60,'max_bytes',1048576),initial_secret
from elf_arcade_private.ranked_week_challenges where game_id='tiny-ski-run' and validator='ski-replay-v1' and week_start>=elf_arcade_private.uk_week(now())
on conflict(game_id,validator,week_start) do nothing;
update elf_arcade_private.games set validator='ski-endurance-replay-v2' where id='tiny-ski-run' and validator='ski-replay-v1';
commit;
