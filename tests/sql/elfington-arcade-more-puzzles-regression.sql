-- Actual native known-good templates, and server-generated challenge transformations.
\set ON_ERROR_STOP on
create function public.test_arcade_arrow(c jsonb) returns jsonb language plpgsql as $$
declare paths jsonb:=c->'paths';p jsonb;out jsonb:='[]';id int;
begin
 while jsonb_array_length(paths)>0 loop
  select value into p from jsonb_array_elements(paths) q where elf_arcade_private.arrow_free(c,paths,q.value) limit 1;
  if not found then raise exception 'Generated arrow challenge unsolvable';end if;
  id:=(p->>'id')::int;out:=out||to_jsonb(id);
  select coalesce(jsonb_agg(value),'[]'::jsonb) into paths from jsonb_array_elements(paths) where (value->>'id')::int<>id;
 end loop;return out;
end $$;
create function public.test_arcade_ice(c jsonb) returns jsonb language sql as $$
 select (select jsonb_agg(e.value->2 order by e.ord) from jsonb_array_elements(b.board->1) with ordinality e(value,ord))
 from elf_arcade_private.ice_templates b
 where (select jsonb_agg(jsonb_build_object('a',value->0,'b',value->1,'cross',value->3) order by ord) from jsonb_array_elements(b.board->1) with ordinality q(value,ord))=c->'edges'
 and (select jsonb_agg(value->2 order by ord) from jsonb_array_elements(b.board->0) with ordinality q(value,ord))=(select jsonb_agg(value->'n' order by ord) from jsonb_array_elements(c->'nodes') with ordinality q(value,ord))
 limit 1
$$;
do $$declare c jsonb;t jsonb;b jsonb;i int;begin
 assert (select count(*) from elf_arcade_private.ice_templates)=19;
 assert (select count(*) from elf_arcade_private.arrow_templates)=32;
 for i in 1..32 loop
  c:=elf_arcade_private.ice_challenge();t:=public.test_arcade_ice(c);
  assert t is not null and elf_arcade_private.validate('ice-links-v1',c,t);
  assert not (c::text like '%"answer"%');
  assert not elf_arcade_private.validate('ice-links-v1',c,t-0);
  assert not elf_arcade_private.validate('ice-links-v1',c,jsonb_set(t,'{0}','9'::jsonb));
  assert not elf_arcade_private.validate('ice-links-v1',c,'[0,0,0]');
  c:=elf_arcade_private.arrow_challenge();t:=public.test_arcade_arrow(c);
  assert jsonb_array_length(c->'paths')=20;
  assert elf_arcade_private.validate('arrow-escape-v1',c,t);
  assert not elf_arcade_private.validate('arrow-escape-v1',c,t-0);
  assert not elf_arcade_private.validate('arrow-escape-v1',c,jsonb_set(t,'{1}',t->0));
  select value into b from jsonb_array_elements(c->'paths') q where not elf_arcade_private.arrow_free(c,c->'paths',q.value) limit 1;
  if found then assert not elf_arcade_private.validate('arrow-escape-v1',c,jsonb_set(t,'{0}',b->'id'));end if;
 end loop;
end $$;
update elf_arcade_private.games set ranked_enabled=true where id in('ice-links','santas-arrow-escape');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000002',false);
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where player_id='00000000-0000-0000-0000-000000000002' and started_at>clock_timestamp()-interval '10 seconds';
set role authenticated;
insert into public.test_arcade_scratch values('ice',public.elf_arcade_start('ice-links','80000000-0000-0000-0000-000000000001'));
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where request_id='80000000-0000-0000-0000-000000000001';
insert into public.test_arcade_scratch select 'icetrace',public.test_arcade_ice(v->'challenge') from public.test_arcade_scratch where k='ice';
set role authenticated;
do $$declare r jsonb;begin
 r:=public.elf_arcade_finish((select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='ice'),(select v from public.test_arcade_scratch where k='icetrace'));
 assert r->>'status'='finished',r::text;assert r->>'tickets_awarded'='2';assert r->>'snowballs_awarded'='0';
 assert jsonb_array_length(public.elf_arcade_leaderboard('ice-links')->'rows')=1;
end $$;
insert into public.test_arcade_scratch values('arrow',public.elf_arcade_start('santas-arrow-escape','80000000-0000-0000-0000-000000000002'));
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where request_id='80000000-0000-0000-0000-000000000002';
insert into public.test_arcade_scratch select 'arrowtrace',public.test_arcade_arrow(v->'challenge') from public.test_arcade_scratch where k='arrow';
set role authenticated;
do $$declare r jsonb;begin
 r:=public.elf_arcade_finish((select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='arrow'),(select v from public.test_arcade_scratch where k='arrowtrace'));
 assert r->>'status'='finished',r::text;assert r->>'tickets_awarded'='2';assert r->>'snowballs_awarded'='0';
 assert jsonb_array_length(public.elf_arcade_leaderboard('santas-arrow-escape')->'rows')=1;
 assert public.elf_arcade_leaderboard('ice-links')->'rows'->0->>'name'='Test B';
end $$;
reset role;
do $$begin assert (select count(*) from public.race_attempts)=1;assert (select result from public.race_attempts limit 1)='{"points":223}'::jsonb;end$$;
