-- Validate against cloned pre-cutover shapes/function bodies with three synthetic accounts.
\set ON_ERROR_STOP on
do $$begin
 assert elf_admin_private.elfington_cutover()=(now()>='2026-12-25 00:31:46.2+00'::timestamptz);
 assert not (select workshop_preview from elf_admin_private.elfington_currency_gate);
 assert (select count(*) from elf_admin_private.snowball_ammo)=0;
 assert (select balance from elf_admin_private.snowball_wallets where player_id='00000000-0000-0000-0000-000000000001')=20;
 assert not has_table_privilege('authenticated','elf_admin_private.snowball_ammo','INSERT');
 assert not has_table_privilege('authenticated','elf_admin_private.elfington_currency_gate','UPDATE');
 assert not has_function_privilege('anon','public.elf_snowball_buy(integer,uuid)','EXECUTE');
 assert not has_function_privilege('authenticated','elf_admin_private.winter_reserve_funded(uuid,uuid,boolean)','EXECUTE');
end$$;
-- Override ONLY the pure clock function in this disposable fixture to simulate both eras.
create or replace function elf_admin_private.elfington_cutover() returns boolean language sql stable security definer set search_path='' as $$select false$$;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000001',false);
do $$begin
 assert public.elf_snowball_supply()='{"tickets":20,"snowballs":20,"separate":false}'::jsonb;
 begin perform public.elf_snowball_buy(1,'20000000-0000-0000-0000-000000000001');raise exception 'unexpected success';exception when insufficient_privilege then null;end;
 begin perform public.elf_snowball_reserve('40000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000002');raise exception 'unexpected success';exception when insufficient_privilege then null;end;
 assert public.elf_winter_reserve('40000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002')=19;
 assert public.elf_winter_reserve('40000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002')=19;
end$$;
reset role;
-- Explicit isolated Workshop preview (new RPCs only; legacy path remained untouched).
update elf_admin_private.elfington_currency_gate set workshop_preview=true;
set role authenticated;
do $$begin
 assert public.elf_snowball_supply()='{"tickets":19,"snowballs":0,"separate":true}'::jsonb;
 assert public.elf_snowball_buy(4,'20000000-0000-0000-0000-000000000001')='{"tickets":15,"snowballs":4,"separate":true}'::jsonb;
 assert public.elf_snowball_buy(4,'20000000-0000-0000-0000-000000000001')='{"tickets":15,"snowballs":4,"separate":true}'::jsonb;
 begin perform public.elf_snowball_buy(5,'20000000-0000-0000-0000-000000000001');raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'Invalid purchase reference' then raise;end if;end;
 begin perform public.elf_snowball_buy(16,'20000000-0000-0000-0000-000000000002');raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'Not enough tickets' then raise;end if;end;
 begin perform public.elf_snowball_buy(0,'20000000-0000-0000-0000-000000000003');raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'Choose 1–1000 snowballs' then raise;end if;end;
 begin perform public.elf_snowball_buy(1001,'20000000-0000-0000-0000-000000000003');raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'Choose 1–1000 snowballs' then raise;end if;end;
 begin perform public.elf_snowball_buy(1,null);raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'Choose 1–1000 snowballs' then raise;end if;end;
 assert public.elf_snowball_reserve('40000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002')=3;
 assert public.elf_snowball_reserve('40000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002')=3;
 assert public.elf_winter_resolve('40000000-0000-0000-0000-000000000002','{"x":1,"y":2,"seed":1,"part":"body"}')=true;
 assert public.elf_winter_resolve('40000000-0000-0000-0000-000000000002',null)=true;
 assert public.elf_snowball_reserve('40000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000002')=2;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000002',false);
do $$begin
 assert public.elf_snowball_supply()='{"tickets":3,"snowballs":0,"separate":true}'::jsonb;
 begin perform public.elf_snowball_buy(1,'20000000-0000-0000-0000-000000000001');raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'Invalid purchase reference' then raise;end if;end;
 begin perform public.elf_winter_resolve('40000000-0000-0000-0000-000000000002',null);raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'Shot unavailable' then raise;end if;end;
 begin perform public.elf_snowball_reserve('40000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001');raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'Invalid shot' then raise;end if;end;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000003',false);
do $$begin
 begin perform public.elf_snowball_supply();raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'Unlock your competitor profile with its PIN first.' then raise;end if;end;
end$$;
select set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000001',false);
do $$begin
 begin perform public.elf_snowball_supply();raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'Your competitor session has expired. Sign in again.' then raise;end if;end;
end$$;
reset role;
update elf_admin_private.elfington_currency_gate set workshop_preview=false;
create or replace function elf_admin_private.elfington_cutover() returns boolean language sql stable security definer set search_path='' as $$select true$$;
update elf_admin_private.winter_shots set created_at=now()-interval '3 minutes' where id in ('40000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000003');
insert into public.race_attempts values('50000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001','finished','{"score":2}','2026-12-25 00:29:59+00'),('50000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001','finished','{"score":2}','2026-12-25 00:30:01+00');
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000001',false);
do $$declare s jsonb;begin
 assert public.elf_snowball_supply()='{"tickets":16,"snowballs":3,"separate":true}'::jsonb;
 assert public.elf_snowball_supply()='{"tickets":16,"snowballs":3,"separate":true}'::jsonb;
 assert public.elf_winter_reserve('40000000-0000-0000-0000-000000000004','00000000-0000-0000-0000-000000000002')=2;
 assert public.elf_snowball_supply()='{"tickets":16,"snowballs":2,"separate":true}'::jsonb;
 assert public.elf_winter_resolve('40000000-0000-0000-0000-000000000004',null)=false;
 assert not public.elf_winter_complete_practice('30000000-0000-0000-0000-000000000001','{"completed":true}');
 s:=public.elf_winter_sync();assert (s->>'balance')::integer=21 and (s->>'tickets')::integer=21 and (s->>'snowballs')::integer=2 and (s->>'separate')::boolean;
 s:=public.elf_winter_sync();assert (s->>'balance')::integer=21;
end$$;
reset role;
do $$begin
 assert (select count(*) from elf_admin_private.snowball_ammo_receipts)=1;
 assert (select count(*) from elf_admin_private.winter_credits where kind='refund')=1;
 assert (select count(*) from elf_admin_private.winter_credits where kind='official')=1;
 assert (select count(*) from elf_admin_private.winter_credits where kind in('starter','visit','practice'))=0;
 assert (select count(*) from elf_admin_private.winter_shots where funding='wallet')=1;
 assert (select count(*) from elf_admin_private.winter_shots where funding='ammo')=3;
end$$;
insert into public.elf_family_devices values('fixture-family',now()+interval '1 day');
insert into public.elf_family_play_sessions values('10000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000003','fixture-family');
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000003',false);
do $$declare s jsonb;begin
 assert public.elf_snowball_supply()='{"tickets":0,"snowballs":0,"separate":true}'::jsonb;
 s:=public.elf_winter_sync();assert (s->>'balance')::integer=0 and (s->>'snowballs')::integer=0;
end$$;
reset role;
\echo PASS authenticated owner/family/session, phase gating, legacy reservations, exact refund funding, replay, bounds, no starter/practice and historical official rewards
