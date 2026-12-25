\set ON_ERROR_STOP on
update elf_arcade_private.games set ranked_enabled=true where id='gift-bubble-shooter';
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000010',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000010',false);
set role authenticated;
insert into public.test_arcade_scratch values('bubble-replay',public.elf_arcade_start('gift-bubble-shooter','f4000000-0000-0000-0000-000000000001'));
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '15 seconds',challenge=jsonb_set(challenge,'{seed}','1'::jsonb) where request_id='f4000000-0000-0000-0000-000000000001';
insert into public.test_arcade_scratch values('bubble-trace',$proof${"ticks":525,"actions":[[0,"fire",-191768],[35,"fire",-141709],[70,"fire",-193334],[110,"fire",-162239],[145,"fire",-188587],[185,"fire",-194863],[220,"fire",-197104],[245,"fire",-193334],[275,"fire",-174433],[305,"fire",-197104],[330,"fire",-200588],[365,"fire",-162239],[400,"fire",-193334],[440,"fire",-162239],[470,"fire",-169585],[495,"fire",-165092],[515,"fire",-170744]],"objective":9}$proof$::jsonb);
set role authenticated;
do $$declare aid uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='bubble-replay');p jsonb;begin
 p:=public.elf_arcade_prepare_replay(aid);assert p->'challenge'->>'version'='bubble-replay-v1';
end $$;
reset role;
set role service_role;
do $$declare aid uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='bubble-replay');t jsonb:=(select v from public.test_arcade_scratch where k='bubble-trace');r jsonb;begin
 r:=public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000010','10000000-0000-0000-0000-000000000010',t,10039,525);
 assert r->>'score'='10039' and r->>'tickets_awarded'='2' and r->>'tickets'='4',r::text;
 assert public.elf_arcade_commit_replay(aid,'00000000-0000-0000-0000-000000000010','10000000-0000-0000-0000-000000000010',t,0,525)=r;
end $$;
reset role;
