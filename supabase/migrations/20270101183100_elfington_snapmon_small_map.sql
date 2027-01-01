-- Pin the compact chase and directional controls as a new version. Existing
-- v1 attempts retain their exact map, proof verifier, scoring and saved state.
begin;
do $patch$
declare p record;src text;target regprocedure;occ int;
begin
 for p in select * from (values
 ('elf_arcade_private.continuous_replay_spec(text)',1,$o$('snapmon','snapmon-endurance-replay-v1','snapmon-endurance-replay-v1',1,100000000,432000,475,array['over'])$o$,$n$('snapmon','snapmon-endurance-replay-v1','snapmon-endurance-replay-v1',1,100000000,432000,475,array['over']),
 ('snapmon','snapmon-endurance-replay-v1','snapmon-endurance-replay-v2',1,100000000,432000,475,array['over'])$n$),
 ('elf_arcade_private.continuous_replay_eligible(text,jsonb,integer,integer)',1,$o$when 'snapmon-endurance-replay-v1' then p_score>=50 and p_ticks>=300 and (p_trace->>'objective')::int>=5$o$,$n$when 'snapmon-endurance-replay-v1' then p_score>=50 and p_ticks>=300 and (p_trace->>'objective')::int>=5
 when 'snapmon-endurance-replay-v2' then p_score>=50 and p_ticks>=300 and (p_trace->>'objective')::int>=5$n$),
 ('elf_arcade_private.continuous_replay_valid(elf_arcade_private.attempts,jsonb,integer,integer,integer)',1,$o$if r.validator='snapmon-endurance-replay-v1' then$o$,$n$if r.validator in ('snapmon-endurance-replay-v1','snapmon-endurance-replay-v2') then$n$),
 ('elf_arcade_private.indexed_game(text)',1,$o$when v='snapmon-endurance-replay-v1' then true$o$,$n$when v in ('snapmon-endurance-replay-v1','snapmon-endurance-replay-v2') then true$n$),
 ('elf_arcade_private.fixed_level_type(text)',1,$o$'word-tiles-ai-v2','connect-four-v1','snapmon-endurance-replay-v1'$o$,$n$'word-tiles-ai-v2','connect-four-v1','snapmon-endurance-replay-v1','snapmon-endurance-replay-v2'$n$),
 ('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamptz,bigint)',1,$o$if p_validator='snapmon-endurance-replay-v1' then$o$,$n$if p_validator in ('snapmon-endurance-replay-v1','snapmon-endurance-replay-v2') then$n$),
 ('elf_arcade_private.score_policy(text,text)',1,$o$p_game='snapmon' and p_validator='snapmon-endurance-replay-v1'$o$,$n$p_game='snapmon' and p_validator in ('snapmon-endurance-replay-v1','snapmon-endurance-replay-v2')$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$p_game='snapmon' and p_validator='snapmon-endurance-replay-v1'$o$,$n$p_game='snapmon' and p_validator in ('snapmon-endurance-replay-v1','snapmon-endurance-replay-v2')$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$when r.validator='snapmon-endurance-replay-v1' then$o$,$n$when r.validator in ('snapmon-endurance-replay-v1','snapmon-endurance-replay-v2') then$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'snapmon-endurance-replay-v1','arrow-endurance-replay-v2'$o$,$n$'snapmon-endurance-replay-v1','snapmon-endurance-replay-v2','arrow-endurance-replay-v2'$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$'snapmon-endurance-replay-v1','arrow-endurance-replay-v2'$o$,$n$'snapmon-endurance-replay-v1','snapmon-endurance-replay-v2','arrow-endurance-replay-v2'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'snapmon-endurance-replay-v1','arrow-endurance-replay-v2'$o$,$n$'snapmon-endurance-replay-v1','snapmon-endurance-replay-v2','arrow-endurance-replay-v2'$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'SnapMon compact prerequisite missing %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'SnapMon compact incompatible: % expected % got %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
 update elf_arcade_private.games set validator='snapmon-endurance-replay-v2' where id='snapmon' and validator='snapmon-endurance-replay-v1';
 get diagnostics occ=row_count;if occ<>1 then raise exception 'Expected exactly one SnapMon v1 gate'; end if;
end $patch$;
commit;
