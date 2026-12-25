\set ON_ERROR_STOP on
update elf_arcade_private.games set ranked_enabled=true where id='santa-letter-sort';
insert into auth.users(id) values('00000000-0000-0000-0000-000000000006');
insert into auth.sessions values('10000000-0000-0000-0000-000000000006','00000000-0000-0000-0000-000000000006',now()+interval '1 day');
insert into public.profiles values('00000000-0000-0000-0000-000000000006','Test F');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000006',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000006',false);
do $$declare s jsonb;r jsonb;aid uuid;k uuid;act jsonb;i int;before int;begin
 s:=public.elf_arcade_start('santa-letter-sort',gen_random_uuid());aid:=(s->>'attempt_id')::uuid;
 assert s->'challenge'->>'phase'='ready';assert s->'challenge'->'letter'='null'::jsonb;
 begin perform public.elf_arcade_finish(aid,'[1,2]');raise exception 'Forged trace accepted';exception when others then assert sqlerrm='Use authoritative game actions';end;
 k:=gen_random_uuid();r:=public.elf_arcade_action(aid,k,'{"type":"begin"}');assert r->'state'->>'phase'='battle';
 assert r->'state'->'letter'->>'zone' in ('toy-town','pine-woods','ice-bay','sugar-ridge');
 assert public.elf_arcade_action(aid,k,'{"type":"begin"}')->>'seq'='1';
 for i in 1..6 loop
  update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=aid;
  if i=1 then
   begin perform public.elf_arcade_action(aid,gen_random_uuid(),'{"type":"timeout"}');raise exception 'Early timeout accepted';exception when others then assert sqlerrm='Letter is still active';end;
   begin perform public.elf_arcade_action(aid,gen_random_uuid(),'{"type":"sort","zone":"star-harbour"}');raise exception 'Invalid route accepted';exception when others then assert sqlerrm='Invalid delivery route';end;
   begin perform public.elf_arcade_action(aid,gen_random_uuid(),'{"type":"sort","zone":"toy-town","score":99999}');raise exception 'Score accepted';exception when others then assert sqlerrm='Invalid letter action';end;
  end if;
  act:=jsonb_build_object('type','sort','zone',r->'state'->'letter'->>'zone');k:=gen_random_uuid();
  r:=public.elf_arcade_action(aid,k,act);assert (r->'state'->>'correct')::int=i;
  assert public.elf_arcade_action(aid,k,act)->>'seq'=r->>'seq';
 end loop;
 assert r->'state'->>'level'='2';assert (r->'state'->>'score')::int>=600;before:=(r->'state'->>'score')::int;
 for i in 1..3 loop
  update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second',
  secret=jsonb_set(secret,'{issued_ms}',to_jsonb((floor(extract(epoch from clock_timestamp())*1000)-10000)::bigint)) where attempt_id=aid;
  r:=public.elf_arcade_action(aid,gen_random_uuid(),'{"type":"timeout"}');
  assert (r->'state'->>'stamps')::int=3-i;
 end loop;
 assert r->>'status'='finished',r::text;assert (r->'result'->>'score')::int=before;
 assert r->'result'->>'tickets_awarded'='2';assert r->'result'->>'snowballs_awarded'='0';
 assert public.elf_arcade_leaderboard('santa-letter-sort')->'rows'->0->>'score'=before::text;
 insert into public.test_arcade_scratch values('mail-complete',jsonb_build_object('attempt_id',aid));
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000004',false);
set role authenticated;
do $$begin
 begin perform public.elf_arcade_resume((select(v->>'attempt_id')::uuid from public.test_arcade_scratch where k='mail-complete'));raise exception 'Foreign resume accepted';exception when insufficient_privilege then null;end;
end $$;
reset role;
