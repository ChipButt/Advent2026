-- Native block placement, simultaneous line clear and authoritative rank score.
\set ON_ERROR_STOP on
create function public.test_blocks_cross() returns jsonb language plpgsql as $$
declare s jsonb:=elf_arcade_private.blocks_new();b jsonb:=s->'board';i int;begin
 for i in 1..9 loop
 b:=jsonb_set(b,array['0',i::text],'"green"'::jsonb);b:=jsonb_set(b,array[i::text,'0'],'"blue"'::jsonb);end loop;
 return s||jsonb_build_object('board',b,'tray','[{"cells":[[0,0]],"color":"red","used":false},{"cells":[[0,0],[1,0]],"color":"green","used":false},{"cells":[[0,0],[0,1]],"color":"yellow","used":false}]'::jsonb);
end $$;
do $$declare s jsonb:=public.test_blocks_cross();r jsonb;begin
 assert jsonb_array_length(s->'board')=10;
 assert not elf_arcade_private.blocks_can_place(s->'board',s->'tray'->0,0,1);
 assert not elf_arcade_private.blocks_can_place(s->'board',s->'tray'->1,9,9);
 r:=elf_arcade_private.blocks_step(s,'{"type":"place","slot":0,"row":0,"col":0}');
 assert r->>'score'='330',r::text;assert r->>'placements'='1';assert r->'tray'->0->>'used'='true';
 assert (select count(*) from jsonb_array_elements(r->'board') q cross join lateral jsonb_array_elements(q.value) p where p.value<>'null'::jsonb)=0;
 begin perform elf_arcade_private.blocks_step(r,'{"type":"place","slot":0,"row":0,"col":0}');raise exception 'Reused slot accepted';exception when others then assert sqlerrm='That piece does not fit';end;
end $$;
update elf_arcade_private.games set ranked_enabled=true where id='festive-blocks';
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000002',false);
set role authenticated;
insert into public.test_arcade_scratch values('blocks',public.elf_arcade_start('festive-blocks','d0000000-0000-0000-0000-000000000001'));
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where request_id='d0000000-0000-0000-0000-000000000001';
update elf_arcade_private.action_state set secret=public.test_blocks_cross()||'{"placements":59,"score":500}'::jsonb
 where attempt_id=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='blocks');
set role authenticated;
do $$declare id uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='blocks');r jsonb;a jsonb:='{"type":"place","slot":0,"row":0,"col":0}';begin
 begin perform public.elf_arcade_action(id,'d0000000-0000-0000-0000-000000000011','{"type":"place","slot":0,"row":0,"col":0,"score":99999}');raise exception 'Client score accepted';exception when others then assert sqlerrm='Invalid block action';end;
 r:=public.elf_arcade_action(id,'d0000000-0000-0000-0000-000000000011',a);
 assert r->>'status'='finished',r::text;assert r->'result'->>'score'='830';assert r->'result'->>'tickets_awarded'='0';assert r->'state'->>'placements'='60';
 assert public.elf_arcade_action(id,'d0000000-0000-0000-0000-000000000011',a)=r;
 assert public.elf_arcade_leaderboard('festive-blocks')->'rows'->0->>'score'='830';assert public.elf_arcade_leaderboard('festive-blocks')->>'score_unit'='points';
end $$;
reset role;
-- Fourth synthetic fixture player has no previous credits: low effort earns nothing; meaningful clear pays once.
insert into auth.users(id) values('00000000-0000-0000-0000-000000000004');
insert into auth.sessions values('10000000-0000-0000-0000-000000000004','00000000-0000-0000-0000-000000000004',now()+interval '1 day');
insert into public.profiles values('00000000-0000-0000-0000-000000000004','Test D');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000004',false);
set role authenticated;
insert into public.test_arcade_scratch values('blocks-low',public.elf_arcade_start('festive-blocks','d0000000-0000-0000-0000-000000000002'));
reset role;
do $$declare id uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='blocks-low');s jsonb:=public.test_blocks_cross();b jsonb:=elf_arcade_private.blocks_new()->'board';r int;c int;begin
 for r in 0..9 loop for c in 0..9 loop if (r+c)%2=0 then b:=jsonb_set(b,array[r::text,c::text],'"red"'::jsonb);end if;end loop;end loop;
 update elf_arcade_private.action_state set secret=s||jsonb_build_object('board',b) where attempt_id=id;
 update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where request_id='d0000000-0000-0000-0000-000000000002' AND player_id='00000000-0000-0000-0000-000000000004';
end $$;
set role authenticated;
do $$declare id uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='blocks-low');r jsonb;begin
 r:=public.elf_arcade_action(id,'d0000000-0000-0000-0000-000000000012','{"type":"place","slot":0,"row":0,"col":1}');
 assert r->>'status'='finished';assert r->'result'->>'score'='10';assert r->'result'->>'tickets_awarded'='0';assert r->'result'->>'tickets'='0';
end $$;
insert into public.test_arcade_scratch values('blocks-earn',public.elf_arcade_start('festive-blocks','d0000000-0000-0000-0000-000000000003'));
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where request_id='d0000000-0000-0000-0000-000000000003';
update elf_arcade_private.action_state set secret=public.test_blocks_cross()||'{"placements":59,"score":500}'::jsonb
 where attempt_id=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='blocks-earn');
set role authenticated;
do $$declare id uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='blocks-earn');r jsonb;begin
 r:=public.elf_arcade_action(id,'d0000000-0000-0000-0000-000000000013','{"type":"place","slot":0,"row":0,"col":0}');
 assert r->>'status'='finished';assert r->'result'->>'score'='830';assert r->'result'->>'tickets_awarded'='2';assert r->'result'->>'tickets'='2';
end $$;
reset role;
