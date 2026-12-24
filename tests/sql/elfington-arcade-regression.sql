-- Disposable Postgres only; no live connection or production accounts.
\set ON_ERROR_STOP on
create function public.test_arcade_mahjong(c jsonb) returns jsonb language plpgsql as $$
declare b jsonb:=c->'tiles';t jsonb:='[]';ids int[];f int;begin
 while jsonb_array_length(b)>0 loop
  select array_agg(id order by id) into ids from (
   select (value->>'id')::int id,(value->>'face')::int face from jsonb_array_elements(b)
   where elf_arcade_private.mahjong_free(b,(value->>'id')::int)
  ) q group by face having count(*)=2 limit 1;
  if ids is null then raise exception 'Generated board unsolvable';end if;
  t:=t||jsonb_build_array(to_jsonb(ids));
  select coalesce(jsonb_agg(value),'[]'::jsonb) into b from jsonb_array_elements(b) where not ((value->>'id')::int=any(ids));
 end loop;return t;
end $$;
create function public.test_arcade_star(c jsonb) returns jsonb language sql as $$
 with recursive s(row,stars) as (
 select 0,array[]::int[]
 union all select row+1,stars||(row*7+col) from s cross join generate_series(0,6) col
 where row<7 and not exists(select 1 from unnest(stars) p where p%7=col or c->'a'->p=c->'a'->(row*7+col) or (abs(p/7-row)<=1 and abs(p%7-col)<=1))
 ) select to_jsonb(stars) from s where row=7 limit 1
$$;
create function public.test_arcade_potion() returns jsonb language sql as $$
 select '{"version":1,"bottles":[[2,3,1,1],[1,1,2,0],[3,3,0,0],[2,2,0,3],[],[]],"capacity":4,"colors":4}'::jsonb
$$;
-- Known valid native EARLY_COMPETITION first proof: CDBB BBCA DDAA CCAD.
do $$declare c jsonb;t jsonb;i int;begin
 for i in 1..25 loop
  c:=elf_arcade_private.mahjong_challenge();t:=public.test_arcade_mahjong(c);
  assert elf_arcade_private.validate('mahjong-v1',c,t),'Native challenge always solvable';
  assert not elf_arcade_private.validate('mahjong-v1',c,t-0),'Truncated challenge';
  assert not elf_arcade_private.validate('mahjong-v1',c,jsonb_set(t,'{1}',t->0)),'Repeated tile pair';
  c:=elf_arcade_private.star_challenge();t:=public.test_arcade_star(c);
  assert t is not null and elf_arcade_private.validate('star-battle-v1',c,t),'Generated Star Battle solvable';
  assert not elf_arcade_private.validate('star-battle-v1',c,'[0,0,0,0,0,0,0]'),'Forged stars';
  c:=elf_arcade_private.potion_challenge();
  assert jsonb_array_length(c->'bottles')=6;
  assert (select count(*) from jsonb_array_elements(c->'bottles') where jsonb_array_length(value)=0)=2;
 end loop;
 assert elf_arcade_private.validate('potion-sort-v1',public.test_arcade_potion(),'[[0,4],[3,0],[1,3],[0,1],[1,0],[1,4],[2,1],[2,5],[3,1],[0,3]]')=false,'Fake proof not accepted';
 assert not elf_arcade_private.validate('mahjong-v1',elf_arcade_private.mahjong_challenge(),'{"score":9999}');
 assert not elf_arcade_private.valid_int('1.5',0,35);
 assert not elf_arcade_private.valid_int('"1"',0,35);
end $$;
-- Test exact native potion solution using the source string (pairs of bottle indexes).
do $$declare c jsonb:=public.test_arcade_potion();s text:='0430130501101421253103';t jsonb:='[]';i int;
begin for i in 1..length(s) by 2 loop t:=t||jsonb_build_array(jsonb_build_array(substr(s,i,1)::int,substr(s,i+1,1)::int));end loop;
 assert elf_arcade_private.validate('potion-sort-v1',c,t),'Native potion proof accepted';
 assert not elf_arcade_private.validate('potion-sort-v1',c,t-0),'Partial potion proof rejected';
end $$;
-- Explicit grants; no table/validator or wallet access.
do $$begin
 assert not has_schema_privilege('authenticated','elf_arcade_private','USAGE');
 assert not has_table_privilege('authenticated','elf_arcade_private.attempts','INSERT');
 assert not has_function_privilege('anon','public.elf_arcade_catalog()','EXECUTE');
 assert not has_function_privilege('anon','public.elf_arcade_finish(uuid,jsonb)','EXECUTE');
 assert has_function_privilege('authenticated','public.elf_arcade_finish(uuid,jsonb)','EXECUTE');
end $$;
-- Existing historical event and wallet before tests.
insert into public.race_attempts values('60000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001','finished','{"points":223}',now()-interval '1 day');
create table public.test_arcade_scratch(k text primary key,v jsonb);
grant select,insert,update on public.test_arcade_scratch to authenticated;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000001',false);
-- CI clocks may be after 2027, so check actual gate rather than hardcoded current date.
do $$begin
 if now()<'2027-01-01' then
  assert (public.elf_arcade_catalog()->>'open')='false';
  begin perform public.elf_arcade_start('mahjong','20000000-0000-0000-0000-000000000001');raise exception 'Opened early';exception when insufficient_privilege then null;end;
 end if;
end $$;
reset role;
update elf_admin_private.elfington_currency_gate set workshop_preview=true where singleton;
update elf_arcade_private.gate set workshop_preview=true where singleton;
set role authenticated;
do $$declare v jsonb;begin
 v:=public.elf_arcade_catalog();assert v->>'open'='true';assert v->'weekly'='null'::jsonb;
 assert v->'wallet'->>'tickets'='20';assert v->'wallet'->>'snowballs'='0';
 begin perform public.elf_arcade_start('word-tiles','20000000-0000-0000-0000-000000000001');raise exception 'Should deny unvalidated game';exception when others then assert sqlerrm='This game is free play only';end;
 v:=public.elf_arcade_start('mahjong','20000000-0000-0000-0000-000000000001');
 insert into public.test_arcade_scratch values('start',v);
 assert v=public.elf_arcade_start('mahjong','20000000-0000-0000-0000-000000000001');
 assert v->'challenge'->>'version'='1';
 begin perform public.elf_arcade_start('star-battle','20000000-0000-0000-0000-000000000001');raise exception 'Should reject request rebind';exception when others then assert sqlerrm='Request already used for another game';end;
 begin perform public.elf_arcade_start('star-battle','20000000-0000-0000-0000-000000000002');raise exception 'Should reject another active game';exception when others then assert sqlerrm='A ranked game is already in progress';end;
 v:=public.elf_arcade_finish((v->>'attempt_id')::uuid,'[999999]');
 assert v->>'status'='invalid_trace';
end $$;
reset role;
insert into public.test_arcade_scratch select 'trace',public.test_arcade_mahjong(v->'challenge') from public.test_arcade_scratch where k='start';
-- Fixture-only clock manipulation simulates allowed elapsed time; no REST input or live SQL mutation.
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '32 seconds' where request_id='20000000-0000-0000-0000-000000000001';
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000002',false);
do $$begin
 begin perform public.elf_arcade_finish((select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='start'),'[]');raise exception 'Cross-actor accepted';exception when insufficient_privilege then null;end;
 begin perform public.elf_arcade_abandon((select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='start'));raise exception 'Cross-actor abandoned';exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000001',false);
do $$declare id uuid:=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='start');t jsonb:=(select v from public.test_arcade_scratch where k='trace');r jsonb;begin
 assert public.elf_arcade_finish(id,t-0)->>'status'='invalid_trace';
 r:=public.elf_arcade_finish(id,t);assert r->>'status'='finished',r::text;
 assert r->>'tickets_awarded'='2',r::text;assert r->>'snowballs_awarded'='0';assert r->>'tickets'='22';
 assert (r->>'score')::int>=32000;
 assert public.elf_arcade_finish(id,'[0]')=r,'Idempotent lost-response retry';
 assert public.elf_arcade_leaderboard('mahjong')->'rows'->0->>'name'='Test A';
 assert jsonb_array_length(public.elf_arcade_leaderboard('star-battle')->'rows')=0;
end $$;
reset role;
-- Weekly schedule is operator-only and applies to exactly one validated game.
insert into elf_arcade_private.weekly values(elf_arcade_private.uk_week(now()),'star-battle');
set role authenticated;
do $$declare v jsonb;begin
 assert public.elf_arcade_catalog()->'weekly'->>'game_id'='star-battle';
 v:=public.elf_arcade_start('star-battle','20000000-0000-0000-0000-000000000002');
 assert v->>'reward_kind'='snowball';
 insert into public.test_arcade_scratch values('weekstart',v);
end $$;
reset role;
insert into public.test_arcade_scratch select 'weektrace',public.test_arcade_star(v->'challenge') from public.test_arcade_scratch where k='weekstart';
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '20 seconds' where request_id='20000000-0000-0000-0000-000000000002';
set role authenticated;
do $$declare r jsonb;begin
 r:=public.elf_arcade_finish((select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='weekstart'),(select v from public.test_arcade_scratch where k='weektrace'));
 assert r->>'snowballs_awarded'='2',r::text;assert r->>'tickets_awarded'='0';assert r->>'tickets'='22';assert r->>'snowballs'='2';
end $$;
reset role;
-- Invalid/abandoned/expired attempts never pay. A PIN-locked competitor cannot access Arcade.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000003',false);
do $$begin
 begin perform public.elf_arcade_catalog();raise exception 'PIN bypass';exception when others then assert sqlerrm='Unlock your competitor profile with its PIN first.';end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000001',false);
do $$declare v jsonb;begin
 v:=public.elf_arcade_start('mahjong','20000000-0000-0000-0000-000000000003');
 assert public.elf_arcade_abandon((v->>'attempt_id')::uuid)->>'status'='abandoned';
 assert public.elf_arcade_finish((v->>'attempt_id')::uuid,'[]')->>'status'='abandoned';
end $$;
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '20 seconds' where request_id='20000000-0000-0000-0000-000000000003';
set role authenticated;
do $$declare v jsonb;begin
 v:=public.elf_arcade_start('mahjong','20000000-0000-0000-0000-000000000004');insert into public.test_arcade_scratch values('expire',v);
end $$;
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '3 hours',expires_at=clock_timestamp()-interval '1 hour' where request_id='20000000-0000-0000-0000-000000000004';
set role authenticated;
do $$begin
 assert public.elf_arcade_finish((select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='expire'),'[]')->>'status'='expired';
end $$;
reset role;
-- Cap and concurrent same completion: the CI separate sessions execute this prepared real trace.
delete from elf_arcade_private.weekly;
-- Set fixture receipt counter to 9: cap must grant only one more, without touching wallet in fixture.
insert into elf_arcade_private.attempts(player_id,request_id,game_id,validator,challenge,started_at,expires_at,uk_day,reward_kind,reward_amount,status)
values('00000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000010','mahjong','mahjong-v1','{}',now()-interval '5 minutes',now()-interval '4 minutes',(now() at time zone 'Europe/London')::date,'ticket',2,'expired');
insert into elf_arcade_private.receipts select id,player_id,now(),uk_day,'ticket',7 from elf_arcade_private.attempts where request_id='20000000-0000-0000-0000-000000000010';
set role authenticated;
insert into public.test_arcade_scratch values('race',public.elf_arcade_start('mahjong','20000000-0000-0000-0000-000000000005'));
reset role;
insert into public.test_arcade_scratch select 'racetrace',public.test_arcade_mahjong(v->'challenge') from public.test_arcade_scratch where k='race';
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where request_id='20000000-0000-0000-0000-000000000005';
do $$begin
 assert (select count(*) from public.race_attempts)=1;
 assert (select result from public.race_attempts limit 1)='{"points":223}'::jsonb;
 assert (select balance from elf_admin_private.snowball_wallets where player_id='00000000-0000-0000-0000-000000000002')=3;
end $$;
