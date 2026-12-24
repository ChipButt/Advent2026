-- Action game tests: private fixture setups only, actual exposed RPCs for every player action.
\set ON_ERROR_STOP on
do $$begin
 assert (select count(*) from elf_arcade_private.word_dictionary)=168591;
 assert exists(select 1 from elf_arcade_private.word_dictionary where word='FAVOURITE');
 assert exists(select 1 from elf_arcade_private.word_dictionary where word='STERILISE');
 assert not exists(select 1 from elf_arcade_private.word_dictionary where word='ZZZZZZZ');
 assert not has_table_privilege('authenticated','elf_arcade_private.action_state','SELECT');
 assert not has_function_privilege('anon','public.elf_arcade_action(uuid,uuid,jsonb)','EXECUTE');
 for i in 1..30 loop assert elf_arcade_private.fleet_valid(elf_arcade_private.fleet_generate());end loop;
 assert not elf_arcade_private.fleet_valid('[[0,1,2,3,4],[4,5,6,7],[20,21,22],[30,31,32],[40,41]]');
 assert not elf_arcade_private.fleet_valid('[[7,8,9,10,11],[14,15,16,17],[20,21,22],[30,31,32],[40,41]]');
end $$;
update elf_arcade_private.games set ranked_enabled=true where id in ('fleet-battle','word-tiles');
-- Actor B with untouched original balance=3. Actor A from previous tests is unrelated.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000002',false);
do $$declare v jsonb;r jsonb;id uuid;k uuid:='70000000-0000-0000-0000-000000000011';begin
 v:=public.elf_arcade_start('fleet-battle','70000000-0000-0000-0000-000000000001');
 id:=(v->>'attempt_id')::uuid;insert into public.test_arcade_scratch values('fleet',v);
 assert v->'challenge'->>'phase'='setup';
 assert not v->'challenge' ? 'enemy_fleet';
 assert not public.elf_arcade_resume(id)->'state' ? 'enemy_fleet';
 begin perform public.elf_arcade_finish(id,'[]');raise exception 'Trace endpoint accepted Fleet';exception when others then assert sqlerrm='Use authoritative game actions';end;
 begin perform public.elf_arcade_action(id,k,'{"type":"setup","ships":[[0],[0],[0],[0],[0]]}');raise exception 'Invalid fleet accepted';exception when others then assert sqlerrm='Invalid fleet setup';end;
 r:=public.elf_arcade_action(id,k,'{"type":"setup","ships":[[0,1,2,3,4],[10,11,12,13],[20,21,22],[30,31,32],[40,41]]}');
 assert r->>'seq'='1';assert r->'state'->>'phase'='battle';
 assert not r->'state' ? 'enemy_fleet';assert r->'state'->'own_fleet'->0='[0,1,2,3,4]'::jsonb;
 assert public.elf_arcade_action(id,k,'{"type":"setup","ships":[[0,1,2,3,4],[10,11,12,13],[20,21,22],[30,31,32],[40,41]]}')=r;
 begin perform public.elf_arcade_action(id,k,'{"type":"fire","cell":0}');raise exception 'Rebound action ID';exception when others then assert sqlerrm='Action reference already used';end;
 begin perform public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000012','{"type":"fire","cell":0}');raise exception 'Rate limit bypass';exception when others then assert sqlerrm='Wait for the previous turn to finish';end;
end $$;
reset role;
update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='fleet');
set role authenticated;
do $$declare id uuid:=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='fleet');r jsonb;begin
 r:=public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000012','{"type":"fire","cell":0}');
 assert r->>'seq'='2';assert jsonb_array_length(r->'state'->'own_shots')=1;assert jsonb_array_length(r->'state'->'enemy_shots')=1;
 assert r->'state'->'own_shots'->0->>'cell'='0';
 assert not r->'state' ? 'enemy_fleet';
 assert public.elf_arcade_resume(id)->'state'=r->'state';
 assert public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000012','{"type":"fire","cell":0}')=r;
end $$;
reset role;
update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='fleet');
set role authenticated;
do $$declare id uuid:=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='fleet');begin
 begin perform public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000013','{"type":"fire","cell":0}');raise exception 'Fired a duplicate shot';exception when others then assert sqlerrm='That square has already been fired at';end;
 begin perform public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000013','{"type":"fire","cell":100}');raise exception 'Out of range shot';exception when others then assert sqlerrm='Invalid shot';end;
 begin perform public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000013','{"type":"fire","cell":3,"score":17}');raise exception 'Unexpected score field accepted';exception when others then assert sqlerrm='Invalid fleet action';end;
end $$;
reset role;
-- Prepare a near-victory from actual secret opposite fleet, sixteen already proven hits.
do $$declare id uuid:=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='fleet');s jsonb;allcells int[];begin
 select secret into s from elf_arcade_private.action_state where attempt_id=id;
 select array_agg(c.value::text::int order by c.value::text::int) into allcells from jsonb_array_elements(s->'enemy_fleet') f cross join lateral jsonb_array_elements(f.value) c;
 s:=s||jsonb_build_object('own_shots',(select jsonb_agg(jsonb_build_object('cell',i,'hit',true)) from unnest(allcells[1:16]) i));
 update elf_arcade_private.action_state set secret=s,last_action_at=clock_timestamp()-interval '1 second' where attempt_id=id;
 insert into public.test_arcade_scratch values('fleet-final-cell',to_jsonb(allcells[17]));
end $$;
set role authenticated;
do $$declare id uuid:=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='fleet');r jsonb;a jsonb;begin
 a:=jsonb_build_object('type','fire','cell',(select v from public.test_arcade_scratch where k='fleet-final-cell'));
 r:=public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000014',a);
 assert r->>'status'='finished',r::text;assert r->'state'->>'phase'='won';
 assert r->'result'->>'score'='17';assert r->'result'->>'tickets_awarded'='2';
 assert r->'result'->>'tickets'='5';assert r->'result'->>'snowballs_awarded'='0';
 assert public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000014',a)=r;
 assert public.elf_arcade_leaderboard('fleet-battle')->'rows'->0->>'score'='17';
 assert public.elf_arcade_leaderboard('fleet-battle')->>'score_unit'='shots';
end $$;
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '20 seconds' where request_id='70000000-0000-0000-0000-000000000001';
set role authenticated;
do $$declare v jsonb;begin v:=public.elf_arcade_start('word-tiles','70000000-0000-0000-0000-000000000002');insert into public.test_arcade_scratch values('word',v);
 assert jsonb_array_length(v->'challenge'->'rack')=7;assert not v->'challenge' ? 'bag';assert v->'challenge'->>'bag_count'='93';
 assert public.elf_arcade_resume((v->>'attempt_id')::uuid)->'state'->>'turns_left'='10';
end $$;
reset role;
-- Deterministic rack fixture permits exact score test; bag contents never returned.
update elf_arcade_private.action_state set secret=secret||'{"rack":["C","A","T","D","O","G","S"],"bag":["L","O","G","A","A","E","R","T","P","I","S","N","E","G","O","T","E","A"]}'::jsonb
 where attempt_id=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='word');
set role authenticated;
do $$declare id uuid:=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='word');r jsonb;
begin
 begin perform public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000021','{"type":"play","tiles":[{"cell":0,"slot":0,"letter":"C"},{"cell":1,"slot":1,"letter":"A"}]}');raise exception 'Centre rule bypass';exception when others then assert sqlerrm='Cover the centre square';end;
 begin perform public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000021','{"type":"play","tiles":[{"cell":111,"slot":0,"letter":"C"},{"cell":112,"slot":0,"letter":"C"}]}');raise exception 'Duplicate rack slot accepted';exception when others then assert sqlerrm='Tile not available';end;
 begin perform public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000021','{"type":"play","tiles":[{"cell":111,"slot":0,"letter":"Z"},{"cell":112,"slot":1,"letter":"A"}]}');raise exception 'Changed letter accepted';exception when others then assert sqlerrm='Tile not available';end;
 begin perform public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000021','{"type":"play","tiles":[{"cell":110,"slot":0,"letter":"C"},{"cell":112,"slot":1,"letter":"A"}]}');raise exception 'Gap accepted';exception when others then assert sqlerrm='No gaps allowed';end;
 r:=public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000021','{"type":"play","tiles":[{"cell":111,"slot":0,"letter":"C"},{"cell":112,"slot":1,"letter":"A"},{"cell":113,"slot":2,"letter":"T"}]}');
 assert r->'state'->>'score'='10',r::text;
 assert r->'state'->'last_words'='["CAT"]'::jsonb;assert r->'state'->>'turns_left'='9';assert not r->'state' ? 'bag';
end $$;
reset role;
update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='word');
set role authenticated;
do $$declare id uuid:=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='word');r jsonb;begin
 r:=public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000022','{"type":"play","tiles":[{"cell":114,"slot":3,"letter":"S"}]}');
 assert r->'state'->>'score'='16',r::text;assert r->'state'->'last_words'='["CATS"]'::jsonb;
end $$;
reset role;
update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='word');
set role authenticated;
do $$declare id uuid:=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='word');r jsonb;begin
 r:=public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000023','{"type":"play","tiles":[{"cell":126,"slot":1,"letter":"O"},{"cell":141,"slot":3,"letter":"L"},{"cell":156,"slot":0,"letter":"D"}]}');
 assert r->'state'->>'score'='24',r::text;assert r->'state'->'last_words'='["COLD"]'::jsonb;
end $$;
reset role;
update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='word');
set role authenticated;
do $$declare id uuid:=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='word');r jsonb;begin
 r:=public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000024','{"type":"play","tiles":[{"cell":157,"slot":1,"letter":"O"},{"cell":158,"slot":0,"letter":"G"}]}');
 assert (r->'state'->>'score')::int>=28,r::text;assert r->'state'->'last_words'='["DOG"]'::jsonb;
end $$;
reset role;
-- Finish six passes, verifying server-owned score unchanged and exact payout.
do $$declare id uuid:=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='word');i int;r jsonb;
begin
 for i in 1..6 loop
  update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=id;
  r:=public.elf_arcade_action(id,gen_random_uuid(),'{"type":"pass"}');
 end loop;
 assert r->>'status'='finished',r::text;assert r->'result'->>'tickets_awarded'='2';assert r->'result'->>'tickets'='7';
 assert (r->'result'->>'score')::int>=28;
 assert public.elf_arcade_leaderboard('word-tiles')->'rows'->0->>'name'='Test B';
 assert public.elf_arcade_leaderboard('word-tiles')->>'score_unit'='points';
end $$;
-- Ensure wrong account can't inspect the authoritative hidden game or replay opponent action IDs.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000001',false);
do $$declare id uuid:=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='word');begin
 begin perform public.elf_arcade_resume(id);raise exception 'Foreign resume accepted';exception when insufficient_privilege then null;end;
 begin perform public.elf_arcade_action(id,'70000000-0000-0000-0000-000000000024','{"type":"pass"}');raise exception 'Foreign action accepted';exception when insufficient_privilege then null;end;
end $$;
reset role;
-- Actor B new game, all passes earns no Tickets (not rewarding empty engagement).
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '20 seconds' where request_id='70000000-0000-0000-0000-000000000002';
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000002',false);
do $$declare v jsonb;r jsonb;id uuid;i int;begin
 v:=public.elf_arcade_start('word-tiles','70000000-0000-0000-0000-000000000003');id:=(v->>'attempt_id')::uuid;
 for i in 1..10 loop
 update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=id;
 r:=public.elf_arcade_action(id,gen_random_uuid(),'{"type":"pass"}');end loop;
 assert r->'result'->>'score'='0';assert r->'result'->>'tickets_awarded'='0';assert r->'result'->>'tickets'='7';
 assert (public.elf_arcade_leaderboard('word-tiles')->'rows'->0->>'score')::int>=28;
end $$;
