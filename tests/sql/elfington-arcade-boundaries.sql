-- Adversarial concurrency preparation and weekly/daily boundary checks.
\set ON_ERROR_STOP on
-- Actor A: finish a legitimate former-week challenge after its weekly reward period.
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000001',false);
insert into elf_arcade_private.weekly values(elf_arcade_private.uk_week(now()),'star-battle');
set role authenticated;
insert into public.test_arcade_scratch values('week-boundary',public.elf_arcade_start('star-battle','a0000000-0000-0000-0000-000000000001'));
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '8 days' where request_id='a0000000-0000-0000-0000-000000000001';
insert into public.test_arcade_scratch select 'week-boundary-trace',public.test_arcade_star(v->'challenge') from public.test_arcade_scratch where k='week-boundary';
-- Boundary fixture simulates Sunday→Monday; use a short elapsed start time exactly in the previous
-- week without int overflow. The timestamp is at most seven days old (604.8M ms < 2^31).
update elf_arcade_private.attempts set started_at=(elf_arcade_private.uk_week(now())::timestamp at time zone 'Europe/London')-interval '30 seconds' where request_id='a0000000-0000-0000-0000-000000000001';
set role authenticated;
do $$declare r jsonb;begin
 r:=public.elf_arcade_finish((select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='week-boundary'),(select v from public.test_arcade_scratch where k='week-boundary-trace'));
 assert r->>'status'='finished',r::text;assert r->>'snowballs_awarded'='0';assert r->>'tickets_awarded'='0';assert r->>'snowballs'='2';assert r->>'tickets'='23';
end $$;
reset role;
delete from elf_arcade_private.weekly;
-- Actor A max ranked starts today; historical balance and practice still unchanged.
do $$declare a uuid:='00000000-0000-0000-0000-000000000001';d date:=(now() at time zone 'Europe/London')::date;n int;begin
 select 60-count(*) into n from elf_arcade_private.attempts where player_id=a and uk_day=d;
 insert into elf_arcade_private.attempts(player_id,request_id,game_id,validator,challenge,started_at,expires_at,uk_day,reward_kind,reward_amount,status)
 select a,gen_random_uuid(),'mahjong','mahjong-v1','{}',clock_timestamp()-interval '1 hour',clock_timestamp()-interval '30 minutes',d,'ticket',2,'expired' from generate_series(1,greatest(0,n));
end $$;
set role authenticated;
do $$begin
 assert public.elf_arcade_catalog()->>'open'='true';
 begin perform public.elf_arcade_start('mahjong','a0000000-0000-0000-0000-000000000002');raise exception 'Start cap bypass';exception when others then assert sqlerrm='Ranked attempts reached today; free play remains available.' or sqlerrm='Ranked attempts reached today; free play remains available';end;
end $$;
reset role;
-- Actor B creates one Fleet game. Concurrent action fixture uses the exact same request and shot.
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000002',false);
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where player_id='00000000-0000-0000-0000-000000000002' and started_at>clock_timestamp()-interval '10 seconds';
set role authenticated;
insert into public.test_arcade_scratch values('fleet-race',public.elf_arcade_start('fleet-battle','a0000000-0000-0000-0000-000000000003'));
select public.elf_arcade_action((select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='fleet-race'),'a0000000-0000-0000-0000-000000000004','{"type":"setup","ships":[[0,1,2,3,4],[10,11,12,13],[20,21,22],[30,31,32],[40,41]]}');
reset role;
update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='fleet-race');
