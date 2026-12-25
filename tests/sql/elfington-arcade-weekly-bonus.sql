\set ON_ERROR_STOP on
insert into elf_arcade_private.weekly values(elf_arcade_private.uk_week(now()),'star-battle');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000004',false);
do $$declare a uuid:='00000000-0000-0000-0000-000000000004';s jsonb;r jsonb;t jsonb;i int;aid uuid;begin
 assert public.elf_arcade_catalog()->'weekly'->>'bonus'='true';
 assert public.elf_arcade_catalog()->'daily_caps'='{"tickets":10,"snowballs":10}'::jsonb;
 for i in 1..6 loop
  update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where player_id=a and started_at>clock_timestamp()-interval '10 seconds';
  s:=public.elf_arcade_start('star-battle',gen_random_uuid());aid:=(s->>'attempt_id')::uuid;
  assert s->>'weekly_bonus'='true' and s->>'ticket_reward'='true';
  t:=public.test_arcade_star(s->'challenge');
  update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where elf_arcade_private.attempts.id=aid;
  -- Do not cross a real Monday boundary while running this fixture.
  update elf_arcade_private.attempts set started_at=greatest(started_at,elf_arcade_private.uk_week(now())::timestamp at time zone 'Europe/London') where elf_arcade_private.attempts.id=aid;
  r:=public.elf_arcade_finish(aid,t);
  assert r->>'status'='finished',r::text;
  assert (r->>'tickets_awarded')::int=(case when i<=4 then 2 else 0 end),r::text;
  assert (r->>'snowballs_awarded')::int=(case when i<=5 then 2 else 0 end),r::text;
  assert r->>'weekly_bonus'='true' and r->>'reward_kind'='ticket';
  assert public.elf_arcade_finish(aid,t)=r;
 end loop;
 assert elf_admin_private.ammo_balance(a)=10;
 assert (select balance from elf_admin_private.snowball_wallets where player_id=a)=10;
 assert (select sum(amount) from elf_arcade_private.weekly_bonus_receipts where player_id=a)=10;
 assert (select count(*) from elf_arcade_private.weekly_bonus_receipts where player_id=a)=6;
end $$;
-- Fresh actor: a former-week run retains normal Ticket award but no bonus.
insert into auth.users(id) values('00000000-0000-0000-0000-000000000005');
insert into auth.sessions values('10000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000005',now()+interval '1 day');
insert into public.profiles values('00000000-0000-0000-0000-000000000005','Test E');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000005',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000005',false);
do $$declare s jsonb;r jsonb;t jsonb;aid uuid;begin
 s:=public.elf_arcade_start('star-battle',gen_random_uuid());aid:=(s->>'attempt_id')::uuid;
 t:=public.test_arcade_star(s->'challenge');
 update elf_arcade_private.attempts set started_at=(elf_arcade_private.uk_week(now())::timestamp at time zone 'Europe/London')-interval '30 seconds' where id=aid;
 r:=public.elf_arcade_finish(aid,t);assert r->>'tickets_awarded'='2',r::text;assert r->>'snowballs_awarded'='0';
 -- A non-featured cabinet must never award bonus ammo.
 s:=public.elf_arcade_start('mahjong',gen_random_uuid());aid:=(s->>'attempt_id')::uuid;
 assert s->>'weekly_bonus'='false';
 perform public.elf_arcade_abandon(aid);
 update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where id=aid;
 s:=public.elf_arcade_start('star-battle',gen_random_uuid());aid:=(s->>'attempt_id')::uuid;
 t:=public.test_arcade_star(s->'challenge');
 update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where id=aid;
 insert into public.test_arcade_scratch values('dual-race',s),('dual-race-trace',t);
end $$;
set role authenticated;
do $$begin
 begin perform count(*) from elf_arcade_private.weekly_bonus_receipts;raise exception 'Private bonus ledger accessible';exception when insufficient_privilege then null;end;
end $$;
reset role;
