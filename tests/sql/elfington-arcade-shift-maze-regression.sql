-- Native 7x7 challenge templates, actual shift replay, BFS and relic order.
\set ON_ERROR_STOP on
create function public.test_arcade_maze_shape(b jsonb) returns jsonb language sql immutable as $$
 select jsonb_agg((select jsonb_agg(t.value-'relic' order by t.ord) from jsonb_array_elements(r.value) with ordinality t(value,ord)) order by r.ord)
 from jsonb_array_elements(b->'board') with ordinality r(value,ord)
$$;
create function public.test_arcade_maze_proof(c jsonb) returns jsonb language sql as $$
 select proof from elf_arcade_private.maze_templates where public.test_arcade_maze_shape(board)=public.test_arcade_maze_shape(c) limit 1
$$;
do $$declare b record;c jsonb;t jsonb;i int;bad jsonb;begin
 assert (select count(*) from elf_arcade_private.maze_templates)=24;
 for b in select * from elf_arcade_private.maze_templates loop
  assert elf_arcade_private.maze_validate(b.board,b.proof),'Native template proof invalid';
  assert not elf_arcade_private.maze_validate(b.board,b.proof-(jsonb_array_length(b.proof)-1)),'Premature finish accepted';
  assert not elf_arcade_private.maze_validate(b.board,jsonb_set(b.proof,'{0,row}','7')),'Invalid destination';
  assert not elf_arcade_private.maze_validate(b.board,jsonb_set(b.proof,'{0,index}','2')),'Fixed tile insertion';
 end loop;
 for i in 1..30 loop
  c:=elf_arcade_private.maze_challenge();t:=public.test_arcade_maze_proof(c);
  assert t is not null and elf_arcade_private.maze_validate(c,t),'Re-labelled native puzzle must stay solvable';
  assert not c ? 'proof';
  assert not elf_arcade_private.validate('shift-maze-v1',c,jsonb_set(t,'{0,rot}','4'));
 end loop;
end $$;
update elf_arcade_private.games set ranked_enabled=true where id='shift-in-maze';
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000002',false);
set role authenticated;
insert into public.test_arcade_scratch values('shift-maze',public.elf_arcade_start('shift-in-maze','c0000000-0000-0000-0000-000000000001'));
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where request_id='c0000000-0000-0000-0000-000000000001';
insert into public.test_arcade_scratch select 'shift-maze-trace',public.test_arcade_maze_proof(v->'challenge') from public.test_arcade_scratch where k='shift-maze';
set role authenticated;
do $$declare id uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='shift-maze');t jsonb:=(select v from public.test_arcade_scratch where k='shift-maze-trace');r jsonb;begin
 assert public.elf_arcade_finish(id,t-0)->>'status'='invalid_trace';
 r:=public.elf_arcade_finish(id,t);assert r->>'status'='finished',r::text;
 assert (r->>'score')::int=jsonb_array_length(t);
 assert r->>'tickets_awarded'='0';assert r->>'tickets'='13';
 assert public.elf_arcade_finish(id,'[]')=r;
 assert public.elf_arcade_leaderboard('shift-in-maze')->>'score_unit'='turns';
 assert public.elf_arcade_leaderboard('shift-in-maze')->'rows'->0->>'name'='Test B';
end $$;
reset role;
