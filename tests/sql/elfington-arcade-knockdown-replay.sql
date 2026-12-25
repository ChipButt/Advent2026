\set ON_ERROR_STOP on
update elf_arcade_private.games set ranked_enabled=true where id='snowball-knockdown';
insert into auth.users(id) values('00000000-0000-0000-0000-000000000010');
insert into auth.sessions values('10000000-0000-0000-0000-000000000010','00000000-0000-0000-0000-000000000010',now()+interval '1 day');
insert into public.profiles values('00000000-0000-0000-0000-000000000010','Test J');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000010',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000010',false);
set role authenticated;
insert into public.test_arcade_scratch values('knock-replay',public.elf_arcade_start('snowball-knockdown','f3000000-0000-0000-0000-000000000001'));
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '15 seconds',challenge=jsonb_set(challenge,'{seed}','1'::jsonb) where request_id='f3000000-0000-0000-0000-000000000001';
insert into public.test_arcade_scratch values('knock-trace',$proof${"ticks":174,"rounds":[[[18000,-11000],[18000,-11000]]],"objective":4}$proof$::jsonb);
set role authenticated;
do $$declare aid uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='knock-replay');p jsonb;begin
 p:=public.elf_arcade_prepare_replay(aid);assert p->'challenge'->>'version'='knockdown-replay-v1';
end $$;
reset role;
set role service_role;
do $$declare aid uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='knock-replay');t jsonb:=(select v from public.test_arcade_scratch where k='knock-trace');r jsonb;begin
 r:=public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000010','10000000-0000-0000-0000-000000000010',t,400,174);
 assert r->>'score'='400' and r->>'tickets_awarded'='2' and r->>'tickets'='2',r::text;
 assert public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000010','10000000-0000-0000-0000-000000000010',t,0,174)=r;
end $$;
reset role;
