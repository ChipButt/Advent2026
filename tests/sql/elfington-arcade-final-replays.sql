\set ON_ERROR_STOP on
update elf_arcade_private.games set ranked_enabled=true where id in ('christmas-village-hunt','snowy-sweets','workshop-watch');
insert into auth.users(id) values('00000000-0000-0000-0000-000000000013');
insert into auth.sessions values('10000000-0000-0000-0000-000000000013','00000000-0000-0000-0000-000000000013',now()+interval '1 day');
insert into public.profiles values('00000000-0000-0000-0000-000000000013','Test M');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000013',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000013',false);

set role authenticated;
insert into public.test_arcade_scratch values('christmas-village-hunt-replay',public.elf_arcade_start('christmas-village-hunt','f6000000-0000-0000-0000-000000000001'));
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '241 seconds',challenge=jsonb_set(challenge,'{seed}','5'::jsonb) where request_id='f6000000-0000-0000-0000-000000000001';
insert into public.test_arcade_scratch values('christmas-village-hunt-trace',$proof${"ticks":84,"actions":[[0,"move",0,127,16384,false],[42,"move",0,-127,16384,false]],"objective":1}$proof$::jsonb);
set role authenticated;
do $$declare aid uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='christmas-village-hunt-replay');p jsonb;begin
 p:=public.elf_arcade_prepare_replay(aid);assert p->'challenge'->>'version'='village-hunt-replay-v1';assert p->'challenge'->>'seed'='5';
end $$;
reset role;
set role service_role;
do $$declare aid uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='christmas-village-hunt-replay');t jsonb:=(select v from public.test_arcade_scratch where k='christmas-village-hunt-trace');r jsonb;begin
 r:=public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000013','10000000-0000-0000-0000-000000000013',t,267,84);
 assert r->>'score'='267' and r->>'tickets_awarded'='2' and r->>'tickets'='2',r::text;
 assert public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000013','10000000-0000-0000-0000-000000000013',t,0,84)=r;
end $$;
reset role;

set role authenticated;
insert into public.test_arcade_scratch values('snowy-sweets-replay',public.elf_arcade_start('snowy-sweets','f6000000-0000-0000-0000-000000000002'));
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '241 seconds',challenge=jsonb_set(challenge,'{seed}','123'::jsonb) where request_id='f6000000-0000-0000-0000-000000000002';
insert into public.test_arcade_scratch values('snowy-sweets-trace',$proof${"moves":[[8,16],[8,9],[1,9],[10,18],[0,1],[12,20],[5,6],[7,15],[20,19],[7,15],[6,14],[6,14],[14,22],[21,29],[20,21],[6,14],[13,14],[18,19],[10,11],[9,10],[8,9],[10,11],[23,31],[6,7]],"objective":24}$proof$::jsonb);
set role authenticated;
do $$declare aid uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='snowy-sweets-replay');p jsonb;begin
 p:=public.elf_arcade_prepare_replay(aid);assert p->'challenge'->>'version'='sweets-replay-v1';assert p->'challenge'->>'seed'='123';
end $$;
reset role;
set role service_role;
do $$declare aid uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='snowy-sweets-replay');t jsonb:=(select v from public.test_arcade_scratch where k='snowy-sweets-trace');r jsonb;begin
 r:=public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000013','10000000-0000-0000-0000-000000000013',t,9685,24);
 assert r->>'score'='9685' and r->>'tickets_awarded'='2' and r->>'tickets'='4',r::text;
 assert public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000013','10000000-0000-0000-0000-000000000013',t,0,24)=r;
end $$;
reset role;

set role authenticated;
insert into public.test_arcade_scratch values('workshop-watch-replay',public.elf_arcade_start('workshop-watch','f6000000-0000-0000-0000-000000000003'));
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '241 seconds',challenge=jsonb_set(challenge,'{seed}','0'::jsonb) where request_id='f6000000-0000-0000-0000-000000000003';
insert into public.test_arcade_scratch values('workshop-watch-trace',$proof${"ticks":200,"actions":[[0,"build","snowE",208,424],[0,"wave"]],"objective":7}$proof$::jsonb);
set role authenticated;
do $$declare aid uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='workshop-watch-replay');p jsonb;begin
 p:=public.elf_arcade_prepare_replay(aid);assert p->'challenge'->>'version'='workshop-watch-replay-v1';assert p->'challenge'->>'seed'='0';
end $$;
reset role;
set role service_role;
do $$declare aid uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='workshop-watch-replay');t jsonb:=(select v from public.test_arcade_scratch where k='workshop-watch-trace');r jsonb;begin
 r:=public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000013','10000000-0000-0000-0000-000000000013',t,119,200);
 assert r->>'score'='119' and r->>'tickets_awarded'='2' and r->>'tickets'='6',r::text;
 assert public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000013','10000000-0000-0000-0000-000000000013',t,0,200)=r;
end $$;
reset role;
