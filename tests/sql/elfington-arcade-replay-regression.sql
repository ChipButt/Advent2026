-- Trusted replay RPC boundary: no authenticated browser can write a verified score.
\set ON_ERROR_STOP on
do $$begin
 assert has_function_privilege('service_role','public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)','EXECUTE');
 assert not has_function_privilege('authenticated','public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)','EXECUTE');
 assert not has_function_privilege('anon','public.elf_arcade_prepare_replay(uuid)','EXECUTE');
end $$;
insert into auth.users(id) values('00000000-0000-0000-0000-000000000007');
insert into auth.sessions values('10000000-0000-0000-0000-000000000007','00000000-0000-0000-0000-000000000007',now()+interval '1 day');
insert into public.profiles values('00000000-0000-0000-0000-000000000007','Test G');
update elf_arcade_private.games set ranked_enabled=true where id='christmas-dash';
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000007',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000007',false);
set role authenticated;
insert into public.test_arcade_scratch values('dash-replay',public.elf_arcade_start('christmas-dash','e0000000-0000-0000-0000-000000000001'));
reset role;
-- Disposable fixture uses the exact independently replayed 7200-tick golden input sequence/seed.
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '121 seconds',challenge=jsonb_set(challenge,'{seed}','12345'::jsonb) where request_id='e0000000-0000-0000-0000-000000000001';
insert into public.test_arcade_scratch values('dash-trace',$proof${"ticks":7200,"actions":[[116,"left"],[368,"right"],[372,"right"],[596,"left"],[804,"right"],[1168,"left"],[1172,"left"],[1388,"right"],[1424,"left"],[1632,"right"],[1760,"right"],[2000,"left"],[2004,"left"],[2162,"jump"],[2208,"right"],[2212,"right"],[2396,"left"],[2400,"left"],[2532,"jump"],[2568,"right"],[2684,"right"],[2712,"left"],[2724,"left"],[2841,"duckDown"],[2851,"duckUp"],[2864,"right"],[3104,"left"],[3142,"jump"],[3204,"duckDown"],[3213,"duckUp"],[3228,"right"],[3257,"jump"],[3276,"left"],[3376,"duckDown"],[3385,"duckUp"],[3425,"jump"],[3476,"right"],[3556,"right"],[3592,"duckDown"],[3601,"duckUp"],[3644,"jump"],[3668,"left"],[3672,"left"],[3703,"duckDown"],[3724,"right"],[3724,"duckUp"],[3728,"right"],[3752,"left"],[3824,"left"],[3828,"right"],[3832,"right"],[3856,"left"],[3872,"right"],[3910,"duckDown"],[3932,"left"],[3932,"duckUp"],[3936,"left"],[3955,"jump"],[3976,"right"],[4007,"duckDown"],[4017,"duckUp"],[4052,"left"],[4068,"right"],[4076,"right"],[4100,"left"],[4103,"duckDown"],[4104,"left"],[4116,"right"],[4116,"duckUp"],[4120,"right"],[4168,"left"],[4172,"left"],[4198,"duckDown"],[4208,"duckUp"],[4220,"right"],[4224,"right"],[4243,"jump"],[4288,"left"],[4304,"right"],[4312,"left"],[4316,"left"],[4336,"jump"],[4360,"right"],[4388,"duckDown"],[4398,"duckUp"],[4430,"jump"],[4452,"left"],[4496,"right"],[4500,"right"],[4523,"duckDown"],[4533,"duckUp"],[4564,"jump"],[4584,"left"],[4588,"left"],[4612,"duckDown"],[4622,"duckUp"],[4632,"right"],[4636,"right"],[4653,"jump"],[4700,"duckDown"],[4710,"duckUp"],[4720,"left"],[4743,"jump"],[4768,"left"],[4808,"right"],[4812,"right"],[4836,"left"],[4836,"jump"],[4840,"left"],[4852,"right"],[4856,"right"],[4878,"jump"],[4880,"left"],[4896,"right"],[4926,"duckDown"],[4948,"left"],[4948,"duckUp"],[4971,"jump"],[5016,"right"],[5032,"left"],[5040,"right"],[5064,"jump"],[5132,"left"],[5157,"jump"],[5180,"left"],[5205,"duckDown"],[5215,"duckUp"],[5250,"jump"],[5252,"right"],[5256,"right"],[5296,"left"],[5296,"jump"],[5300,"left"],[5312,"right"],[5316,"right"],[5320,"left"],[5324,"left"],[5342,"jump"],[5364,"right"],[5390,"duckDown"],[5400,"duckUp"],[5408,"left"],[5412,"right"],[5416,"right"],[5456,"left"],[5460,"left"],[5481,"jump"],[5504,"right"],[5531,"duckDown"],[5552,"right"],[5552,"duckUp"],[5576,"jump"],[5600,"left"],[5604,"left"],[5625,"duckDown"],[5644,"right"],[5648,"right"],[5648,"duckUp"],[5667,"jump"],[5718,"duckDown"],[5728,"duckUp"],[5736,"left"],[5740,"left"],[5784,"right"],[5812,"left"],[5828,"right"],[5880,"left"],[5884,"right"],[5888,"right"],[5908,"left"],[5924,"right"],[5932,"left"],[5936,"left"],[5958,"duckDown"],[5980,"right"],[5984,"right"],[5984,"duckUp"],[6002,"jump"],[6050,"duckDown"],[6060,"duckUp"],[6095,"jump"],[6116,"left"],[6144,"duckDown"],[6154,"duckUp"],[6236,"right"],[6252,"left"],[6256,"left"],[6281,"jump"],[6304,"right"],[6308,"right"],[6328,"left"],[6344,"right"],[6352,"left"],[6356,"left"],[6375,"jump"],[6420,"right"],[6436,"left"],[6444,"right"],[6466,"jump"],[6488,"left"],[6492,"right"],[6496,"right"],[6540,"left"],[6562,"jump"],[6564,"left"],[6580,"right"],[6584,"right"],[6611,"duckDown"],[6621,"duckUp"],[6632,"left"],[6654,"jump"],[6672,"right"],[6700,"left"],[6716,"right"],[6748,"left"],[6764,"right"],[6768,"left"],[6796,"duckDown"],[6806,"duckUp"],[6882,"jump"],[6900,"right"],[6928,"left"],[6944,"right"],[6948,"left"],[6975,"jump"],[6976,"right"],[6992,"left"],[7024,"right"],[7040,"left"],[7048,"left"],[7069,"jump"],[7112,"right"],[7116,"right"],[7128,"left"],[7132,"left"],[7184,"right"]]}$proof$::jsonb);
grant select on public.test_arcade_scratch to service_role;
set role authenticated;
do $$declare id uuid:=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='dash-replay');t jsonb:=(select v from public.test_arcade_scratch where k='dash-trace');p jsonb;begin
 begin perform public.elf_arcade_finish(id,t);raise exception 'Browser trace bypass';exception when others then assert sqlerrm='Use the verified replay service';end;
 begin perform public.elf_arcade_commit_replay(id,'00000000-0000-0000-0000-000000000007','10000000-0000-0000-0000-000000000007',t,99999,7200);raise exception 'Browser score write accepted';exception when insufficient_privilege then null;end;
 p:=public.elf_arcade_prepare_replay(id);assert p->>'status'='active';assert p->>'actor_id'='00000000-0000-0000-0000-000000000007';assert p->'challenge'->>'seed'='12345';
 assert (p->>'elapsed_ms')::int>=120000;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000001',false);
do $$begin
 begin perform public.elf_arcade_prepare_replay((select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='dash-replay'));raise exception 'Foreign verifier preparation allowed';exception when insufficient_privilege then null;end;
end $$;
reset role;
set role service_role;
do $$declare id uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='dash-replay');t jsonb:=(select v from public.test_arcade_scratch where k='dash-trace');r jsonb;begin
 begin perform public.elf_arcade_commit_replay(id,'00000000-0000-0000-0000-000000000007','10000000-0000-0000-0000-000000000001',t,18774,7200);raise exception 'Wrong session accepted';exception when insufficient_privilege then null;end;
 begin perform public.elf_arcade_commit_replay(id,'00000000-0000-0000-0000-000000000007','10000000-0000-0000-0000-000000000007',t,100001,7200);raise exception 'Unbounded score accepted';exception when others then assert sqlerrm='Invalid verified replay';end;
 r:=public.elf_arcade_commit_replay(id,'00000000-0000-0000-0000-000000000007','10000000-0000-0000-0000-000000000007',t,18774,7200);
 assert r->>'score'='18774',r::text;assert r->>'tickets_awarded'='2';assert r->>'tickets'='2';assert r->>'reward_kind'='ticket';
 assert public.elf_arcade_commit_replay(id,'00000000-0000-0000-0000-000000000007','10000000-0000-0000-0000-000000000007',t,100,7200)=r,'Idempotent verified replay receipt';
end $$;
reset role;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000007',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000007',false);
set role authenticated;
do $$declare p jsonb;begin
 p:=public.elf_arcade_prepare_replay((select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='dash-replay'));
 assert p->>'status'='finished';assert p->'result'->>'score'='18774';
 assert public.elf_arcade_leaderboard('christmas-dash')->'rows'->0->>'name'='Test G';
end $$;
reset role;
