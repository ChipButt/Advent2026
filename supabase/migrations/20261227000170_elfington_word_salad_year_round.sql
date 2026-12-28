-- Word Salad: three distinct authored all-season boards; preserve every old board,
-- attempt and receipt. The public fixed-level policy and scoring stay unchanged.
begin;
insert into elf_arcade_private.fixed_level_namespace values('salad-year-round-v2',gen_random_uuid());
create function elf_arcade_private.salad_fixed_round(l int) returns jsonb
language plpgsql stable set search_path='' as $$
declare b jsonb;word jsonb;paths jsonb;answers jsonb:='[]';
begin
 select board into b from elf_arcade_private.salad_templates where id=(array[1,5,6])[l];
 if b is null then raise exception 'Word Salad round unavailable';end if;
 for word in select value from jsonb_array_elements(b->'answers') loop
  -- Accept EVERY valid adjacent/nonrepeating spelling of the authored word,
  -- not merely its originally recorded path.
  with recursive p(path,last,n) as (
   select array[i],i,1 from generate_series(0,15) i where substr(b->>'grid',i+1,1)=substr(word->>'w',1,1)
   union all
   select p.path||i,i,p.n+1 from p cross join generate_series(0,15) i
   where p.n<length(word->>'w') and not i=any(p.path)
   and abs(i/4-p.last/4)<=1 and abs(i%4-p.last%4)<=1
   and substr(b->>'grid',i+1,1)=substr(word->>'w',p.n+1,1)
  ) select jsonb_agg(to_jsonb(path) order by path) into paths from p where n=length(word->>'w');
  if paths is null then raise exception 'Authored Word Salad word is unsolvable';end if;
  answers:=answers||jsonb_build_array(jsonb_build_object('w',word->>'w','paths',paths));
 end loop;
 if jsonb_array_length(answers)<>6 then raise exception 'Invalid authored round';end if;
 return jsonb_build_object('phase','battle','theme',b->>'theme','grid',b->>'grid','answers',answers,'found','[]'::jsonb,'mistakes',0,'notice','');
end $$;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamptz,bigint)',1,$o$idx:=coalesce(p_level,$o$,$n$if p_validator='word-salad-v1' then version_key:='salad-year-round-v2';end if;
 idx:=coalesce(p_level,$n$),
 ('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamptz,bigint)',1,$o$elsif p_validator='word-salad-v1' then secret:=elf_arcade_private.salad_new();$o$,$n$elsif p_validator='word-salad-v1' then secret:=elf_arcade_private.salad_fixed_round(idx::int);$n$),
 ('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamptz,bigint)',1,$o$c:=c||jsonb_build_object('ranked_policy',version_key,'ranked_level',idx);$o$,$n$c:=c||jsonb_build_object('ranked_policy','fixed-level-v1','ranked_level',idx)||case when p_validator='word-salad-v1' then jsonb_build_object('board_version',version_key) else '{}'::jsonb end;$n$),
 ('elf_arcade_private.fixed_level_next(uuid,text,text,text)',1,$o$q.version=case when v='jigsaw-v1' then 'jigsaw-table-v3' else ver end$o$,$n$q.version=case when v='word-salad-v1' then 'salad-year-round-v2' when v='jigsaw-v1' then 'jigsaw-table-v3' else ver end$n$),
 ('elf_arcade_private.fixed_level_completed(uuid,text,text,text)',1,$o$version=case when v='jigsaw-v1' then 'jigsaw-table-v3' else ver end$o$,$n$version=case when v='word-salad-v1' then 'salad-year-round-v2' when v='jigsaw-v1' then 'jigsaw-table-v3' else ver end$n$),
 ('elf_arcade_private.fixed_level_complete(elf_arcade_private.attempts,boolean,integer)',1,$o$idx:=(r.challenge->>'ranked_level')::bigint;$o$,$n$if r.validator='word-salad-v1' and r.challenge->>'board_version'='salad-year-round-v2' then ver:='salad-year-round-v2';end if;
 idx:=(r.challenge->>'ranked_level')::bigint;$n$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,$o$where r.game_id=g.id and r.status='finished' and$o$,$n$where r.game_id=g.id and r.status='finished' and (g.id<>'word-salad' or r.challenge->>'board_version'='salad-year-round-v2') and$n$),
 ('elf_arcade_private.attempt_state(elf_arcade_private.attempts)',1,$o$||jsonb_build_object('attempt_id',r.id$o$,$n$||case when r.validator='word-salad-v1' then jsonb_build_object('effective_elapsed_ms',elf_arcade_private.active_ms_between(r.id,r.started_at,coalesce(r.completed_at,clock_timestamp()))) else '{}'::jsonb end||jsonb_build_object('attempt_id',r.id$n$),
 ('elf_arcade_private.action_result(elf_arcade_private.attempts,integer)',1,$o$||elf_arcade_private.balance(r.player_id)$o$,$n$||case when r.validator='word-salad-v1' then jsonb_build_object('effective_elapsed_ms',elf_arcade_private.active_ms_between(r.id,r.started_at,coalesce(r.completed_at,clock_timestamp()))) else '{}'::jsonb end||elf_arcade_private.balance(r.player_id)$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',2,$o$and (r.game_id<>'snow-shoveller'$o$,$n$and (r.game_id<>'word-salad' or t.challenge->>'board_version' is not distinct from r.challenge->>'board_version') and (r.game_id<>'snow-shoveller'$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Salad prerequisite missing: %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Salad migration incompatible % expected % found %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.salad_fixed_round(int) from public,anon,authenticated,service_role;
commit;
