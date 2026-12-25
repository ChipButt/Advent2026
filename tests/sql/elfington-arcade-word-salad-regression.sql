-- Real native answer paths, transformed grids, and server action/receipt.
\set ON_ERROR_STOP on
do $$declare s jsonb;p jsonb;a jsonb;i int;cell jsonb;letters text;begin
 assert (select count(*) from elf_arcade_private.salad_templates)=34;
 for i in 1..34 loop
  s:=elf_arcade_private.salad_new();assert length(s->>'grid')=16;assert jsonb_array_length(s->'answers')=6;
  assert not elf_arcade_private.salad_public(s) ? 'answers';assert jsonb_array_length(elf_arcade_private.salad_public(s)->'cleared')=0;
  for a in select value from jsonb_array_elements(s->'answers') loop
   p:=a->'paths'->0;letters:='';for cell in select value from jsonb_array_elements(p) loop letters:=letters||substr(s->>'grid',(cell::text)::int+1,1);end loop;
   assert letters=a->>'w';
   s:=elf_arcade_private.salad_step(s,jsonb_build_object('type','word','path',p));
  end loop;
  assert s->>'phase'='done';assert jsonb_array_length(elf_arcade_private.salad_public(s)->'cleared')=16;
 end loop;
end $$;
update elf_arcade_private.games set ranked_enabled=true where id='word-salad';
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000002',false);
set role authenticated;
do $$declare v jsonb;id uuid;begin
 v:=public.elf_arcade_start('word-salad','90000000-0000-0000-0000-000000000001');id:=(v->>'attempt_id')::uuid;insert into public.test_arcade_scratch values('salad',v);
 assert v->'challenge'->>'phase'='battle';assert not v->'challenge' ? 'answers';
 assert not public.elf_arcade_resume(id)->'state' ? 'answers';
 begin perform public.elf_arcade_action(id,'90000000-0000-0000-0000-000000000011','{"type":"word","path":[0,0,1,2]}');raise exception 'Repeated cell accepted';exception when others then assert sqlerrm='Letters must form an adjacent path without repeats';end;
 begin perform public.elf_arcade_action(id,'90000000-0000-0000-0000-000000000011','{"type":"word","path":[0,15,14,13]}');raise exception 'Disjoint path accepted';exception when others then assert sqlerrm='Letters must form an adjacent path without repeats';end;
end $$;
reset role;
update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where request_id='90000000-0000-0000-0000-000000000001';
do $$declare id uuid:=(select (v->>'attempt_id')::uuid from public.test_arcade_scratch where k='salad');r jsonb;secret jsonb;p jsonb;req uuid;i int;
begin
 select st.secret into secret from elf_arcade_private.action_state st where attempt_id=id;
 for i in 0..5 loop
  update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=id;
  p:=jsonb_build_object('type','word','path',secret->'answers'->i->'paths'->0);req:=gen_random_uuid();
  r:=public.elf_arcade_action(id,req,p);
  assert not r->'state' ? 'answers';assert jsonb_array_length(r->'state'->'found')=i+1;
  assert public.elf_arcade_action(id,req,p)=r;
 end loop;
 assert r->>'status'='finished';assert r->'result'->>'tickets_awarded'='2';assert r->'result'->>'snowballs_awarded'='0';
 assert r->'result'->>'tickets'='13',r::text;
 assert public.elf_arcade_leaderboard('word-salad')->'rows'->0->>'name'='Test B';
 assert (select count(*) from public.race_attempts)=1;
end $$;
