\set ON_ERROR_STOP on
update elf_arcade_private.games set ranked_enabled=true where id='jigsaw';
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000006',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000006',false);
do $$declare s jsonb;t jsonb;bad jsonb;r jsonb;aid uuid;begin
 update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where player_id='00000000-0000-0000-0000-000000000006' and started_at>clock_timestamp()-interval '10 seconds';
 s:=public.elf_arcade_start('jigsaw',gen_random_uuid());aid:=(s->>'attempt_id')::uuid;
 assert s->'challenge'->>'grid'='6';assert jsonb_array_length(s->'challenge'->'tokens')=36;
 select jsonb_agg(jsonb_build_array(s->'challenge'->'tokens'->>i,i/6,i%6,0,0) order by i) into t from generate_series(0,35) i;
 assert elf_arcade_private.validate('jigsaw-v1',s->'challenge',t);
 assert not elf_arcade_private.validate('jigsaw-v1',s->'challenge',t-35);
 bad:=jsonb_set(t,'{1}',t->0);assert not elf_arcade_private.validate('jigsaw-v1',s->'challenge',bad);
 bad:=jsonb_set(t,'{1,3}','300');assert not elf_arcade_private.validate('jigsaw-v1',s->'challenge',bad);
 bad:=jsonb_set(t,'{1,0}','"00000000-0000-0000-0000-000000000000"');assert not elf_arcade_private.validate('jigsaw-v1',s->'challenge',bad);
 r:=public.elf_arcade_finish(aid,t);assert r->>'status'='invalid_trace',r::text;
 update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where id=aid;
 r:=public.elf_arcade_finish(aid,t);assert r->>'status'='finished',r::text;assert r->>'tickets_awarded'='2';
 assert public.elf_arcade_finish(aid,t)=r;
end $$;
