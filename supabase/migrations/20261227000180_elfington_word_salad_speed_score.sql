-- New Word Salad scoring namespace: six unique words, 4 base and up to
-- 5 speed bonus per word. Old challenges, action state and awards untouched.
begin;
insert into elf_arcade_private.fixed_level_namespace values('salad-word-speed-v2',gen_random_uuid());
create function elf_arcade_private.salad_word_points(ms int) returns int language sql immutable set search_path='' as $$
 select 9-least(5,greatest(0,ms)/8000)
$$;
create function elf_arcade_private.salad_award(s jsonb,n jsonb,active_ms int) returns jsonb
language plpgsql immutable set search_path='' as $$
declare idx text;points int;prior int:=coalesce((s->>'last_correct_ms')::int,0);
begin
 if s->>'scoring_version' is distinct from 'word-speed-v2' or jsonb_array_length(n->'found')<>jsonb_array_length(s->'found')+1 then return n;end if;
 idx:=n->'found'->>-1;points:=elf_arcade_private.salad_word_points(greatest(0,active_ms-prior));
 return n||jsonb_build_object('score',(s->>'score')::int+points,'word_points',(s->'word_points')||jsonb_build_object(idx,points),'word_times',(s->'word_times')||jsonb_build_object(idx,active_ms),'last_correct_ms',active_ms);
end $$;
create function elf_arcade_private.salad_speed_policy() returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object('mode','score','version','score-v4','points_basis','native','raw_score_step',10,'score_step',10,'summary','1 Ticket per 10 points.','points_description',null,'scoring_version','word-speed-v2','scoring','word-speed-v2','ranked_policy','fixed-level-v1')
$$;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamptz,bigint)',1,$o$version_key:='salad-year-round-v2'$o$,$n$version_key:='salad-word-speed-v2'$n$),
 ('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamptz,bigint)',1,$o$secret:=elf_arcade_private.salad_fixed_round(idx::int);$o$,$n$secret:=elf_arcade_private.salad_fixed_round(idx::int)||jsonb_build_object('scoring_version','word-speed-v2','score',0,'word_points','{}'::jsonb,'word_times','{}'::jsonb,'last_correct_ms',0);$n$),
 ('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamptz,bigint)',1,$o$jsonb_build_object('board_version',version_key)$o$,$n$jsonb_build_object('board_version','salad-year-round-v2','scoring_version','word-speed-v2','scoring','word-speed-v2')$n$),
 ('elf_arcade_private.fixed_level_next(uuid,text,text,text)',1,$o$then 'salad-year-round-v2'$o$,$n$then 'salad-word-speed-v2'$n$),
 ('elf_arcade_private.fixed_level_completed(uuid,text,text,text)',1,$o$then 'salad-year-round-v2'$o$,$n$then 'salad-word-speed-v2'$n$),
 ('elf_arcade_private.fixed_level_complete(elf_arcade_private.attempts,boolean,integer)',1,$o$then ver:='salad-year-round-v2';end if;$o$,$n$then ver:=case when r.challenge->>'scoring_version'='word-speed-v2' then 'salad-word-speed-v2' else 'salad-year-round-v2' end;end if;$n$),
 ('elf_arcade_private.salad_public(jsonb)',1,$o$jsonb_build_object('index',i,'word',a->>'w')$o$,$n$jsonb_build_object('index',i,'word',a->>'w')||case when s->>'scoring_version'='word-speed-v2' then jsonb_build_object('points',s->'word_points'->(i::text)) else '{}'::jsonb end$n$),
 ('elf_arcade_private.salad_public(jsonb)',1,$o$'mistakes',s->'mistakes','notice',s->>'notice')$o$,$n$'mistakes',s->'mistakes','notice',s->>'notice')||case when s->>'scoring_version'='word-speed-v2' then jsonb_build_object('score',s->'score','scoring_version','word-speed-v2','scoring','word-speed-v2') else '{}'::jsonb end$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$v_next:=elf_arcade_private.salad_step(st.secret,p_action);$o$,$n$v_next:=elf_arcade_private.salad_step(st.secret,p_action);
  if r.challenge->>'scoring_version'='word-speed-v2' then v_next:=elf_arcade_private.salad_award(st.secret,v_next,elf_arcade_private.active_ms_between(r.id,r.started_at,ts));end if;$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$elsif r.validator='word-salad-v1' and v_next->>'phase'='done' then$o$,$n$elsif r.validator='word-salad-v1' and v_next->>'phase'='done' and r.challenge->>'scoring_version'='word-speed-v2' then
  sc:=(v_next->>'score')::int;
  r:=elf_arcade_private.complete_ranked(r,sc,jsonb_build_object('actions',st.seq,'validator',r.validator,'scoring_version','word-speed-v2','word_points',v_next->'word_points','word_times',v_next->'word_times','elapsed_ms',elf_arcade_private.active_ms_between(r.id,r.started_at,ts)),ts,jsonb_array_length(v_next->'found')=6 and sc between 24 and 54);
 elsif r.validator='word-salad-v1' and v_next->>'phase'='done' then$n$),
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,$o$begin
 if r.validator='snow-campaign-replay-v2'$o$,$n$begin
 if r.validator='word-salad-v1' and r.challenge->>'scoring_version'='word-speed-v2' then return case when eligible and p_score between 24 and 54 then p_score else 0 end;end if;
 if r.validator='snow-campaign-replay-v2'$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$select (case when p_game='jigsaw'$o$,$n$select (case when p_game='word-salad' and p_validator='word-salad-v1' then elf_arcade_private.salad_speed_policy() when p_game='jigsaw'$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$select case when r.validator='snow-campaign-replay-v2'$o$,$n$select case when r.validator='word-salad-v1' and r.challenge->>'scoring_version'='word-speed-v2' then elf_arcade_private.salad_speed_policy()||jsonb_build_object('ranked_level',r.challenge->'ranked_level','level_type','round') when r.validator='snow-campaign-replay-v2'$n$),
 ('elf_arcade_private.arcade_game_stat(elf_arcade_private.attempts)',1,$o$select case when elf_arcade_private.jigsaw_is_table(r) then null when r.validator='potion-sort-v1'$o$,$n$select case when elf_arcade_private.jigsaw_is_table(r) then null when r.validator='word-salad-v1' and r.challenge->>'scoring_version'='word-speed-v2' then jsonb_build_object('unit','ms','value',r.trace->'elapsed_ms') when r.validator='potion-sort-v1'$n$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,$o$r.challenge->>'board_version'='salad-year-round-v2'$o$,$n$r.challenge->>'scoring_version'='word-speed-v2'$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',2,$o$t.challenge->>'board_version' is not distinct from r.challenge->>'board_version'$o$,$n$(t.challenge->>'board_version' is not distinct from r.challenge->>'board_version' and t.challenge->>'scoring_version' is not distinct from r.challenge->>'scoring_version')$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Salad speed prerequisite missing: %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Salad speed migration incompatible % expected % found %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.salad_word_points(int),elf_arcade_private.salad_award(jsonb,jsonb,int),elf_arcade_private.salad_speed_policy() from public,anon,authenticated,service_role;
commit;
