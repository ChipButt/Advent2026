-- Prepare SnapMon only. Registration disabled pending separate reviewed activation.
begin;
insert into elf_arcade_private.games(id,label,validator,min_ms,reward,active,ranked_enabled,score_unit,ranking)
 values ('snapmon','SnapMon','snapmon-endurance-replay-v1',5000,2,false,false,'points','desc');
do $patch$
declare p record; src text; target regprocedure; occ int;
begin
 for p in select * from (values
 ('elf_arcade_private.continuous_replay_spec(text)',1,$o$('ice-links','ice-links-v1','ice-endurance-replay-v2',1,600000,12000,10,array['out-of-moves'])$o$,$n$('ice-links','ice-links-v1','ice-endurance-replay-v2',1,600000,12000,10,array['out-of-moves']),
 ('snapmon','snapmon-endurance-replay-v1','snapmon-endurance-replay-v1',1,100000000,432000,475,array['over'])$n$),
 ('elf_arcade_private.continuous_replay_game(text)',1,$o$'star-battle','ice-links'$o$,$n$'star-battle','ice-links','snapmon'$n$),
 ('elf_arcade_private.continuous_replay_eligible(text,jsonb,integer,integer)',1,$o$when 'sweets-endurance-replay-v2' then$o$,$n$when 'snapmon-endurance-replay-v1' then p_score>=50 and p_ticks>=300 and (p_trace->>'objective')::int>=5
 when 'sweets-endurance-replay-v2' then$n$),
 ('elf_arcade_private.continuous_replay_valid(elf_arcade_private.attempts,jsonb,integer,integer,integer)',1,$o$if r.validator='sweets-endurance-replay-v2'$o$,$n$if r.validator='snapmon-endurance-replay-v1' then
 return coalesce(r.game_id='snapmon' and r.challenge->>'version'=r.validator and r.challenge->>'rules'='endurance-v2'
 and r.challenge->>'max_ticks'='432000' and r.challenge->>'tick_hz'='60' and r.challenge->>'max_bytes'='1048576' and r.challenge->>'ranked_level' in ('1','2','3')
 and p_ticks between 1 and 432000 and p_ticks*1000.0/60<=elapsed+250 and p_trace->'ticks'=to_jsonb(p_ticks)
 and jsonb_typeof(p_trace->'controls')='string' and length(p_trace->>'controls')=p_ticks and p_trace->>'controls'~'^[ABCD]+$'
 and jsonb_typeof(p_trace->'objective')='number' and p_trace->>'objective'~'^[0-9]{1,6}$' and (p_trace->>'objective')::int between 0 and p_ticks
 and p_score between (p_trace->>'objective')::int*10 and 100000000
 and p_trace->'reward_ticks'=to_jsonb(case when (p_trace->>'objective')::int>0 then p_ticks else 0 end)
 and jsonb_typeof(p_trace->'eligible')='boolean' and (p_trace->>'eligible')::boolean=(p_score>=50 and p_ticks>=300 and (p_trace->>'objective')::int>=5)
 and (p_trace->>'terminal'='over' or (p_trace->>'terminal'='ranked-cap' and p_ticks=432000))
 and (p_trace-array['ticks','controls','objective','terminal','reward_ticks','eligible'])='{}'::jsonb and p_trace ?& array['ticks','controls','objective','terminal','reward_ticks','eligible'],false);
 end if;
 if r.validator='sweets-endurance-replay-v2'$n$),
 ('elf_arcade_private.indexed_game(text)',1,$o$when v='solitaire-v1' then false$o$,$n$when v='snapmon-endurance-replay-v1' then true when v='solitaire-v1' then false$n$),
 ('elf_arcade_private.fixed_level_type(text)',1,$o$when v in ('word-tiles-ai-v2','connect-four-v1') then 'difficulty'$o$,$n$when v in ('word-tiles-ai-v2','connect-four-v1','snapmon-endurance-replay-v1') then 'difficulty'$n$),
 ('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamptz,bigint)',1,$o$if p_validator='solitaire-v1' then$o$,$n$if p_validator='snapmon-endurance-replay-v1' then
 if p_game<>'snapmon' or coalesce(p_level,2) not between 1 and 3 then raise exception 'Invalid SnapMon difficulty'; end if;
 return query select elf_arcade_private.fixed_replay_challenge(p_validator,432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576,'ranked_policy','fixed-level-v1','ranked_level',coalesce(p_level,2)),null::jsonb;return;
 end if;
 if p_validator='solitaire-v1' then$n$),
 ('elf_arcade_private.score_policy(text,text)',1,$o$when p_game='solitaire' and p_validator='solitaire-v1'$o$,$n$when p_game='snapmon' and p_validator='snapmon-endurance-replay-v1' then jsonb_build_object('version','score-v3','mode','score','score_step',475,'points_basis','native','benchmark',null,'points_scale',null,'summary','1 Ticket per 475 raw points.','points_description',null) when p_game='solitaire' and p_validator='solitaire-v1'$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$when p_game='snowy-sweets'$o$,$n$when p_game='snapmon' and p_validator='snapmon-endurance-replay-v1' then elf_arcade_private.fair_catalog_policy(p_game,p_validator)||jsonb_build_object('ranked_policy','fixed-level-v1') when p_game='snowy-sweets'$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$when (r.validator='ski-endurance-replay-v2' or elf_arcade_private.continuous_replay_spec(r.validator) is not null) and r.challenge->>'rules'='endurance-v2'$o$,$n$when r.validator='snapmon-endurance-replay-v1' then elf_arcade_private.current_arcade_catalog_policy(r.game_id,r.validator)||jsonb_build_object('ranked_policy','fixed-level-v1','ranked_level',(r.challenge->>'ranked_level')::int,'level_type','difficulty') when (r.validator='ski-endurance-replay-v2' or elf_arcade_private.continuous_replay_spec(r.validator) is not null) and r.challenge->>'rules'='endurance-v2'$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'arrow-endurance-replay-v2','sweets-endurance-replay-v2',$o$,$n$'snapmon-endurance-replay-v1','arrow-endurance-replay-v2','sweets-endurance-replay-v2',$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$'arrow-endurance-replay-v2','sweets-endurance-replay-v2',$o$,$n$'snapmon-endurance-replay-v1','arrow-endurance-replay-v2','sweets-endurance-replay-v2',$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'arrow-endurance-replay-v2','sweets-endurance-replay-v2',$o$,$n$'snapmon-endurance-replay-v1','arrow-endurance-replay-v2','sweets-endurance-replay-v2',$n$),
 ('public.elf_arcade_run_open(uuid,uuid)',1,$o$'workshop-watch','connect-four'$o$,$n$'workshop-watch','connect-four','snapmon'$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'SnapMon prerequisite missing %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'SnapMon incompatible: % expected % got %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
commit;
