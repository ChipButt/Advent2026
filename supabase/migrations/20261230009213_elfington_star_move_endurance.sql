-- Private preview proposal: Star Battle move-limited endurance. No old receipts rewritten.
begin;
do $patch$
declare p record;src text;target regprocedure;occ int;
begin
 for p in select * from (values
 ('elf_arcade_private.continuous_replay_spec(text)',1,$o$('snowy-sweets','sweets-replay-v1','sweets-endurance-replay-v2',2,100000000,12000,3000,array['out-of-moves'])$o$,$n$('snowy-sweets','sweets-replay-v1','sweets-endurance-replay-v2',2,100000000,12000,3000,array['out-of-moves']),
 ('star-battle','star-battle-v1','star-endurance-replay-v2',1,60000,1200,10,array['out-of-moves','cashout'])$n$),
 ('elf_arcade_private.continuous_replay_spec(text)',1,$o$else 432000 end$o$,$n$when version='star-endurance-replay-v2' then 1200 else 432000 end$n$),
 ('elf_arcade_private.arcade_game_stat(elf_arcade_private.attempts)',1,$o$select case$o$,$n$select case when r.validator='star-endurance-replay-v2' then jsonb_build_object('unit','boards','value',coalesce((r.trace->>'objective')::int,0),'moves',coalesce((r.trace->>'ticks')::int,0),'terminal',r.trace->>'terminal')$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$select (case when p_game=$o$,$n$select (case when p_game='star-battle' and p_validator='star-endurance-replay-v2' then elf_arcade_private.fair_catalog_policy(p_game,p_validator)||jsonb_build_object('points_basis','native','raw_score_step',10,'score_step',10,'benchmark',null,'points_scale',null,'points_description',null) when p_game=$n$),
 ('elf_arcade_private.continuous_replay_game(text)',1,$o$'workshop-watch','snowy-sweets'$o$,$n$'workshop-watch','snowy-sweets','star-battle'$n$),
 ('elf_arcade_private.continuous_replay_valid(elf_arcade_private.attempts,jsonb,integer,integer,integer)',1,$o$begin
 if r.validator=$o$,$n$begin
 if r.validator='star-endurance-replay-v2' then
  return coalesce(r.game_id='star-battle' and r.challenge->>'rules'='endurance-v2' and r.challenge->>'version'=r.validator
   and r.challenge->>'max_ticks'='1200' and r.challenge->>'tick_hz'='60' and r.challenge->>'max_bytes'='1048576'
   and p_ticks between 1 and 1200 and p_trace->'ticks'=to_jsonb(p_ticks) and p_trace->'reward_ticks'=to_jsonb(p_ticks)
   and jsonb_typeof(p_trace->'controls')='string' and length(p_trace->>'controls')=p_ticks and p_trace->>'controls'~'^[A-Za-z0-9+/]+$'
   and jsonb_typeof(p_trace->'eligible')='boolean' and jsonb_typeof(p_trace->'objective')='number'
   and p_trace->>'objective'~'^[0-9]{1,5}$' and (p_trace->>'objective')::int between 0 and p_ticks
   and p_score between (case when (p_trace->>'objective')::int=0 then 0 when (p_trace->>'objective')::int=1 then 10 else 30*((p_trace->>'objective')::int-1) end) and (case when (p_trace->>'objective')::int=0 then 0 when (p_trace->>'objective')::int=1 then 10 else 30*((p_trace->>'objective')::int-1) end)+9*(p_trace->>'objective')::int
   and (p_trace->>'eligible')::boolean=((p_trace->>'objective')::int>0)
   and (p_trace->>'terminal' in ('out-of-moves','cashout') or (p_trace->>'terminal'='ranked-cap' and p_ticks=1200))
   and (p_trace-array['ticks','controls','objective','terminal','reward_ticks','eligible'])='{}'::jsonb
   and p_trace ?& array['ticks','controls','objective','terminal','reward_ticks','eligible'],false);
 end if;
 if r.validator=$n$),
 ('elf_arcade_private.continuous_replay_eligible(text,jsonb,integer,integer)',1,$o$when 'sweets-endurance-replay-v2' then p_score>0 and p_ticks>=1$o$,$n$when 'star-endurance-replay-v2' then p_score>0 and (p_trace->>'objective')::int>0
 when 'sweets-endurance-replay-v2' then p_score>0 and p_ticks>=1$n$),
 ('elf_arcade_private.challenge(text)',1,$o$when 'sweets-endurance-replay-v2' then$o$,$n$when 'star-endurance-replay-v2' then return elf_arcade_private.fixed_replay_challenge('star-endurance-replay-v2',1200,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'sweets-endurance-replay-v2' then$n$),
 -- Fresh per-attempt seed, not cached weekly board. Existing idempotent start preserves resumed challenge.
 ('elf_arcade_private.ranked_week_challenge(text,text,timestamp with time zone)',1,$o$begin
$o$,$n$begin
 if p_validator='star-endurance-replay-v2' then
  return query select elf_arcade_private.challenge(p_validator)||jsonb_build_object('ranked_week',wk::text,'ranked_policy','matched-week-v1'),null::jsonb;return;
 end if;
$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'sweets-endurance-replay-v2',$o$,$n$'star-endurance-replay-v2','sweets-endurance-replay-v2',$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$'sweets-endurance-replay-v2',$o$,$n$'star-endurance-replay-v2','sweets-endurance-replay-v2',$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$(validator=r.validator or $o$,$n$(validator=r.validator or (id='star-battle' and validator='star-endurance-replay-v2' and r.validator='star-battle-v1') or $n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'sweets-endurance-replay-v2',$o$,$n$'star-endurance-replay-v2','sweets-endurance-replay-v2',$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Star prerequisite missing %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Star migration incompatible: % expected % got %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
update elf_arcade_private.games set label='Garden Plots',validator='star-endurance-replay-v2',score_unit='points',ranking='desc' where id='star-battle' and validator='star-battle-v1';
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
commit;
