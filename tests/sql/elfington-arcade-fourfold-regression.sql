-- Native FourFold grouping, private cipher and real authoritative score.
\set ON_ERROR_STOP on
do $$declare s jsonb;pub jsonb;g jsonb;i int;answer text;r jsonb;begin
 assert (select count(*) from elf_arcade_private.fourfold_groups)=266;
 for i in 1..40 loop
  s:=elf_arcade_private.fourfold_new();pub:=elf_arcade_private.fourfold_public(s);
  assert jsonb_array_length(s->'groups')=4;assert jsonb_array_length(pub->'tiles')=16;
  assert (select count(distinct value->>'word') from jsonb_array_elements(s->'tiles'))=16;
  assert not pub ? 'groups';assert jsonb_array_length(pub->'revealed')=0;
  assert (select count(*) from jsonb_array_elements(pub->'tiles') where value->'text'='null'::jsonb)=1;
  select value->>'word' into answer from jsonb_array_elements(s->'tiles') where (value->>'id')::int=(s->>'sealed_id')::int;
  s:=elf_arcade_private.fourfold_step(s,jsonb_build_object('type','unlock','answer',answer));
  assert s->>'unlocked'='true';
  for g in select value from jsonb_array_elements(s->'groups') loop
    s:=elf_arcade_private.fourfold_step(s,jsonb_build_object('type','group','tiles',g->'tiles'));
  end loop;
  assert s->>'phase'='done';assert jsonb_array_length(s->'solved')=4;
  assert elf_arcade_private.fourfold_score(s,30000)>0;
 end loop;
end $$;
update elf_arcade_private.games set ranked_enabled=true where id='fourfold';
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000002',false);
set role authenticated;
do $$declare r jsonb;id uuid;begin
 r:=public.elf_arcade_start('fourfold','b0000000-0000-0000-0000-000000000001');id:=(r->>'attempt_id')::uuid;insert into public.test_arcade_scratch values('fourfold',r);
 assert jsonb_array_length(r->'challenge'->'tiles')=16;assert not r->'challenge' ? 'groups';
 assert not public.elf_arcade_resume(id)->'state' ? 'groups';
 begin perform public.elf_arcade_action(id,'b0000000-0000-0000-0000-000000000011','{"type":"group","tiles":[0,0,1,2]}');raise exception 'Duplicate tile accepted';exception when others then assert sqlerrm='Tile unavailable';end;
end $$;
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where request_id='b0000000-0000-0000-0000-000000000001';
do $$declare id uuid:=(select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='fourfold');s jsonb;g jsonb;answer text;r jsonb;req uuid;a jsonb;begin
 select secret into s from elf_arcade_private.action_state where attempt_id=id;
 select value->>'word' into answer from jsonb_array_elements(s->'tiles') where (value->>'id')::int=(s->>'sealed_id')::int;
 r:=public.elf_arcade_action(id,'b0000000-0000-0000-0000-000000000012','{"type":"unlock","answer":"ZZZZZZZZZZ"}');
 assert r->'state'->>'seal_errors'='1';assert r->'state'->'seal'<>'null'::jsonb;
 update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=id;
 r:=public.elf_arcade_action(id,'b0000000-0000-0000-0000-000000000013',jsonb_build_object('type','unlock','answer',answer));
 assert r->'state'->'seal'='null'::jsonb;
 for g in select value from jsonb_array_elements(s->'groups') loop
  update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=id;
  req:=gen_random_uuid();a:=jsonb_build_object('type','group','tiles',g->'tiles');
  r:=public.elf_arcade_action(id,req,a);assert public.elf_arcade_action(id,req,a)=r;
 end loop;
 assert r->>'status'='finished',r::text;
 assert jsonb_array_length(r->'state'->'solved')=4;
 assert (r->'result'->>'score')::int>30000;
 -- Prior independent validated games used today's global ticket cap. Score still records.
 assert r->'result'->>'tickets_awarded'='0';assert r->'result'->>'tickets'='13';
 assert public.elf_arcade_leaderboard('fourfold')->'rows'->0->>'name'='Test B';
 assert public.elf_arcade_leaderboard('fourfold')->>'score_unit'='points';
end $$;
