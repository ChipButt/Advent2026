-- Arrow Escape life-limited endurance; private lock-ready proposal. No old receipts rewritten.
-- Real release animation is 300ms. Enforce a conservative active-move floor only for Arrow v2.
begin;
do $patch$
declare p record;src text;target regprocedure;occ int;
begin
 for p in select * from (values
 ('elf_arcade_private.continuous_replay_spec(text)',1,$o$('snowy-sweets','sweets-replay-v1','sweets-endurance-replay-v2',2,100000000,12000,3000,array['out-of-moves'])$o$,$n$('snowy-sweets','sweets-replay-v1','sweets-endurance-replay-v2',2,100000000,12000,3000,array['out-of-moves']),
 ('santas-arrow-escape','arrow-escape-v1','arrow-endurance-replay-v2',1,600000,12000,10,array['out-of-lives'])$n$),
 ('elf_arcade_private.continuous_replay_spec(text)',1,$o$else 432000 end$o$,$n$when version='arrow-endurance-replay-v2' then 12000 else 432000 end$n$),
 ('elf_arcade_private.arcade_game_stat(elf_arcade_private.attempts)',1,$o$select case$o$,$n$select case when r.validator='arrow-endurance-replay-v2' then jsonb_build_object('unit','boards','value',coalesce((r.trace->>'objective')::int,0),'moves',coalesce((r.trace->>'ticks')::int,0),'terminal',r.trace->>'terminal')$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$when p_game='snowy-sweets'$o$,$n$when p_game='santas-arrow-escape' and p_validator='arrow-endurance-replay-v2' then elf_arcade_private.fair_catalog_policy(p_game,p_validator)||jsonb_build_object('points_basis','native','raw_score_step',10,'score_step',10,'benchmark',null,'points_scale',null,'points_description',null) when p_game='snowy-sweets'$n$),
 ('elf_arcade_private.continuous_replay_game(text)',1,$o$'workshop-watch','snowy-sweets'$o$,$n$'workshop-watch','snowy-sweets','santas-arrow-escape'$n$),
 ('elf_arcade_private.continuous_replay_valid(elf_arcade_private.attempts,jsonb,integer,integer,integer)',1,$o$if r.validator='sweets-endurance-replay-v2'$o$,$n$if r.validator='arrow-endurance-replay-v2' then
  return coalesce(r.game_id='santas-arrow-escape' and r.challenge->>'rules'='endurance-v2' and r.challenge->>'version'=r.validator
   and r.challenge->>'max_ticks'='12000' and r.challenge->>'tick_hz'='60' and r.challenge->>'max_bytes'='1048576'
   and p_ticks between 1 and 12000 and greatest(0,p_ticks-1)*275<=elapsed+750 and p_trace->'ticks'=to_jsonb(p_ticks) and p_trace->'reward_ticks'=to_jsonb(p_ticks)
   and jsonb_typeof(p_trace->'controls')='string' and length(p_trace->>'controls')=p_ticks and p_trace->>'controls'~'^[A-Za-z0-9+/]+$'
   and jsonb_typeof(p_trace->'eligible')='boolean' and jsonb_typeof(p_trace->'objective')='number'
   and p_trace->>'objective'~'^[0-9]{1,5}$' and (p_trace->>'objective')::int between 0 and p_ticks
   and p_score between (case when (p_trace->>'objective')::int=0 then 0 when (p_trace->>'objective')::int=1 then 10 when (p_trace->>'objective')::int=2 then 25 when (p_trace->>'objective')::int=3 then 45 else 70+30*((p_trace->>'objective')::int-4) end) and (case when (p_trace->>'objective')::int=0 then 0 when (p_trace->>'objective')::int=1 then 10 when (p_trace->>'objective')::int=2 then 25 when (p_trace->>'objective')::int=3 then 45 else 70+30*((p_trace->>'objective')::int-4) end)+4*(p_trace->>'objective')::int
   and (p_trace->>'eligible')::boolean=((p_trace->>'objective')::int>0)
   and (p_trace->>'terminal'='out-of-lives' or (p_trace->>'terminal'='ranked-cap' and p_ticks=12000))
   and (p_trace-array['ticks','controls','objective','terminal','reward_ticks','eligible'])='{}'::jsonb
   and p_trace ?& array['ticks','controls','objective','terminal','reward_ticks','eligible'],false);
 end if;
 if r.validator='sweets-endurance-replay-v2'$n$),
 ('elf_arcade_private.continuous_replay_eligible(text,jsonb,integer,integer)',1,$o$when 'sweets-endurance-replay-v2' then p_score>0 and p_ticks>=1$o$,$n$when 'arrow-endurance-replay-v2' then p_score>0 and (p_trace->>'objective')::int>0
 when 'sweets-endurance-replay-v2' then p_score>0 and p_ticks>=1$n$),
 ('elf_arcade_private.challenge(text)',1,$o$when 'sweets-endurance-replay-v2' then$o$,$n$when 'arrow-endurance-replay-v2' then return elf_arcade_private.fixed_replay_challenge('arrow-endurance-replay-v2',12000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'sweets-endurance-replay-v2' then$n$),
 -- Fresh per-attempt seed, not cached weekly board. Existing idempotent start preserves resumed challenge.
 ('elf_arcade_private.ranked_week_challenge(text,text,timestamp with time zone)',1,$o$perform pg_advisory_xact_lock$o$,$n$if p_validator='arrow-endurance-replay-v2' then
  return query select elf_arcade_private.challenge(p_validator)||jsonb_build_object('ranked_week',wk::text,'ranked_policy','matched-week-v1'),null::jsonb;return;
 end if;
 perform pg_advisory_xact_lock$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'sweets-endurance-replay-v2',$o$,$n$'arrow-endurance-replay-v2','sweets-endurance-replay-v2',$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$'sweets-endurance-replay-v2',$o$,$n$'arrow-endurance-replay-v2','sweets-endurance-replay-v2',$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$(validator=r.validator or $o$,$n$(validator=r.validator or (id='santas-arrow-escape' and validator='arrow-endurance-replay-v2' and r.validator='arrow-escape-v1') or $n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'sweets-endurance-replay-v2',$o$,$n$'arrow-endurance-replay-v2','sweets-endurance-replay-v2',$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Arrow prerequisite missing %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Arrow migration incompatible: % expected % got %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
update elf_arcade_private.games set validator='arrow-endurance-replay-v2',score_unit='points',ranking='desc' where id='santas-arrow-escape' and validator='arrow-escape-v1';
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
do $patch$
declare src text;needle text;
begin
 src:=pg_get_functiondef('public.elf_arcade_prepare_cashout(uuid)'::regprocedure);
 needle:='if r.status<>''active'' then raise exception ''Cash-out unavailable'';end if;';
 if position(needle in src)=0 then raise exception 'Arrow cash-out prepare prerequisite missing';end if;
 execute replace(src,needle,needle||' if r.validator=''arrow-endurance-replay-v2'' and (s.checkpoint->>''boundary'' is distinct from ''true'' or s.checkpoint->>''cashoutPending'' is distinct from ''true'') then raise exception ''Cash out after a completed puzzle'';end if;');
 src:=pg_get_functiondef('public.elf_arcade_commit_cashout(uuid,uuid,uuid,jsonb,int,int,boolean)'::regprocedure);
 needle:='cp:=s.checkpoint;';
 if position(needle in src)=0 then raise exception 'Arrow cash-out commit prerequisite missing';end if;
 src:=replace(src,needle,needle||' if r.validator=''arrow-endurance-replay-v2'' and (cp->>''boundary'' is distinct from ''true'' or cp->>''cashoutPending'' is distinct from ''true'' or coalesce((p_trace->>''objective'')::int,0)<1 or not p_eligible or p_score<10) then raise exception ''Cash out after a completed puzzle'';end if;');
 needle:='if p_ticks*1000.0/coalesce';
 if (length(src)-length(replace(src,needle,'')))/length(needle)<>1 then raise exception 'Arrow cash-out elapsed prerequisite missing or ambiguous';end if;
 -- Existing generic tick-hz guard stays intact for every game. Arrow ticks are
 -- accepted selections, not 60 Hz frames; verify the actual UI input cadence.
 execute replace(src,needle,'if r.validator=''arrow-endurance-replay-v2'' and greatest(0,p_ticks-1)*275>elapsed+750 then raise exception ''Arrow move proof ahead of active play'';end if; '||needle);
end $patch$;
commit;
