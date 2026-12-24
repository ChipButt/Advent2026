\set ON_ERROR_STOP on
-- Operator-only phase control and entitlement ledger; no public write/inspection path.
do $$begin
 assert elf_village_private.finale_clothing_cutover()=(now()>='2026-12-25 00:31:46.2+00'::timestamptz);
 assert not (select workshop_preview from elf_village_private.finale_clothing_gate where singleton);
 assert not exists(select 1 from elf_village_private.finale_clothing_awards);
 assert not has_table_privilege('authenticated','elf_village_private.finale_clothing_awards','SELECT');
 assert not has_table_privilege('authenticated','elf_village_private.finale_clothing_awards','INSERT');
 assert not has_table_privilege('anon','elf_village_private.finale_clothing_awards','SELECT');
 assert not has_table_privilege('service_role','elf_village_private.finale_clothing_awards','INSERT');
 assert not has_table_privilege('authenticated','elf_village_private.finale_clothing_gate','UPDATE');
 assert not has_function_privilege('authenticated','elf_village_private.distribute_finale_clothing()','EXECUTE');
 assert not has_function_privilege('authenticated','elf_village_private.finale_clothing_owned(uuid)','EXECUTE');
 assert not has_function_privilege('anon','public.elf_village_shop()','EXECUTE');
 begin insert into elf_village_private.shop_catalog values('clothing:hat:10:5',1,'clothes',true);raise exception 'unexpected catalog';exception when check_violation then null;end;
 begin insert into elf_village_private.shop_catalog values('clothing:outerwear:2',1,'clothes',true);raise exception 'unexpected catalog';exception when check_violation then null;end;
end$$;

-- Override ONLY pure clock in disposable test DB, not the operator preview gate.
create or replace function elf_village_private.finale_clothing_cutover() returns boolean language sql stable set search_path='' as $$select false$$;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000001',false);
do $$declare s jsonb;begin
 s:=public.elf_village_shop();
 assert s->'earnedClothing'='{}'::jsonb and (s->>'balance')::integer=50;
 assert s->'inventory' ? 'clothing:outerwear:1:0';
 assert s->'avatar'->>'outerwear'='1' and s->'avatar'->>'outfit'='7';
 begin perform public.elf_village_shop_equip('clothing:hat:10:5');raise exception 'unexpected equip';exception when raise_exception then if sqlerrm<>'Item not owned' then raise;end if;end;
 begin update public.profiles set avatar_config=avatar_config||'{"hat":10,"hatColor":5}' where id=auth.uid();raise exception 'unexpected wear';exception when insufficient_privilege then null;end;
 begin update public.profiles set avatar_config=avatar_config||'{"outerwear":2,"outerColor":4}' where id=auth.uid();raise exception 'unexpected wear';exception when insufficient_privilege then null;end;
end$$;
reset role;
do $$begin assert not exists(select 1 from elf_village_private.finale_clothing_awards); assert (select distributed_at is null from elf_village_private.finale_clothing_gate);end$$;

-- Explicit isolated Workshop preview: ranking 1,2,3 where rank 3 is suspended.
begin;
update public.event_standings set exact_points=90 where player_id='00000000-0000-0000-0000-000000000002';
update public.event_standings set exact_points=85 where player_id='00000000-0000-0000-0000-000000000009';
update elf_village_private.finale_clothing_gate set workshop_preview=true;
set role authenticated;
do $$begin
 assert public.elf_village_shop()->'earnedClothing'='{"clothing:hat:10:5":1,"clothing:outerwear:2:4":1}'::jsonb;
end$$;
reset role;
do $$begin
 assert (select distribution_mode from elf_village_private.finale_clothing_gate)='workshop';
 assert (select count(*) from elf_village_private.finale_clothing_awards where item='clothing:hat:10:5')=7;
 assert (select count(*) from elf_village_private.finale_clothing_awards where item='clothing:outerwear:3:6')=1;
 assert not exists(select 1 from elf_village_private.finale_clothing_awards where item='clothing:outerwear:4:1');
 assert (select count(*) from elf_village_private.finale_clothing_awards where player_id='00000000-0000-0000-0000-000000000009')=1;
end$$;
rollback;

-- True canonical cutover: both first-place tied winners get gold, rank 3 gets bronze.
-- Entire scenario rolls back so concurrency test can prove first distribution separately.
begin;
create or replace function elf_village_private.finale_clothing_cutover() returns boolean language sql stable set search_path='' as $$select true$$;
set role authenticated;
do $$declare s jsonb;begin
 s:=public.elf_village_shop();
 assert s->'earnedClothing'='{"clothing:hat:10:5":1,"clothing:outerwear:2:4":1}'::jsonb;
 assert (s->'inventory') @> (s->'earnedClothing');
 assert (s->>'balance')::integer=50 and s->'avatar'->>'outerwear'='1';
 assert public.elf_village_shop()->'earnedClothing'=s->'earnedClothing';
 s:=public.elf_village_shop_equip('clothing:hat:10:5');
 assert s->'avatar'->>'hat'='10' and s->'avatar'->>'hatColor'='5';
 s:=public.elf_village_shop_equip('clothing:outerwear:2:4');
 assert s->'avatar'->>'outerwear'='2' and s->'avatar'->>'outerColor'='4' and s->'avatar'->>'outfit'='7' and s->'avatar'->>'trousers'='2' and s->'avatar'->>'boots'='1';
 begin update public.profiles set avatar_config=avatar_config||'{"outerColor":3}' where id=auth.uid();raise exception 'unexpected colour';exception when insufficient_privilege then null;end;
 begin update public.profiles set avatar_config=avatar_config||'{"hatColor":4}' where id=auth.uid();raise exception 'unexpected colour';exception when insufficient_privilege then null;end;
 begin update public.profiles set avatar_config=avatar_config||'{"outerwear":3,"outerColor":6}' where id=auth.uid();raise exception 'unexpected rank';exception when insufficient_privilege then null;end;
 begin perform public.elf_village_shop_equip('clothing:outerwear:2:0');raise exception 'unexpected colour';exception when raise_exception then if sqlerrm<>'Item not owned' then raise;end if;end;
 s:=public.elf_village_shop_equip('clothing:outerwear:1:0');
 assert s->'avatar'->>'outerwear'='1' and s->'avatar'->>'outfit'='7';
end$$;
-- All store/gift paths use the genuine existing validation functions, not mocked pricing.
do $$declare k text;begin
 foreach k in array array['clothing:hat:10:5','clothing:outerwear:2:4','clothing:outerwear:3:6','clothing:outerwear:4:1','clothing:hat:10:0','clothing:outerwear:2:0'] loop
  begin perform public.elf_village_shop_buy(k,gen_random_uuid());raise exception 'unexpected purchase';exception when raise_exception then if sqlerrm<>'Unknown shop item' then raise;end if;end;
  begin perform public.elf_village_checkout(jsonb_build_object(k,1),gen_random_uuid());raise exception 'unexpected checkout';exception when raise_exception then if sqlerrm<>'Invalid item' then raise;end if;end;
  begin perform public.elf_village_gift_quote('00000000-0000-0000-0000-000000000004',k,1);raise exception 'unexpected gift quote';exception when raise_exception then if sqlerrm<>'Item unavailable' then raise;end if;end;
  begin perform public.elf_village_gift_send('00000000-0000-0000-0000-000000000004',k,1,gen_random_uuid());raise exception 'unexpected gift';exception when raise_exception then if sqlerrm<>'Item unavailable' then raise;end if;end;
  begin perform public.elf_village_gift_transfer_quote('00000000-0000-0000-0000-000000000004',k,1);raise exception 'unexpected transfer quote';exception when raise_exception then if sqlerrm not like 'Item unavailable to gift.%' then raise;end if;end;
  begin perform public.elf_village_gift_transfer('00000000-0000-0000-0000-000000000004',k,1,gen_random_uuid());raise exception 'unexpected transfer';exception when raise_exception then if sqlerrm not like 'Item unavailable to gift.%' then raise;end if;end;
  begin perform public.elf_admin_hq_v2_gift('00000000-0000-0000-0000-000000000004',k,1,gen_random_uuid());raise exception 'unexpected admin gift';exception when raise_exception then if sqlerrm<>'Item unavailable' then raise;end if;end;
  assert not (public.elf_village_gift_inventory() ? k);
 end loop;
 assert (public.elf_village_shop()->>'balance')::integer=50;
end$$;
reset role;
-- Simulate a malformed private gift record, verify actual open path rejects and grants nothing.
insert into elf_village_private.player_gifts(id,sender,recipient,item,contents,cost) values('70000000-0000-0000-0000-000000000099','00000000-0000-0000-0000-000000000004','00000000-0000-0000-0000-000000000001','clothing:outerwear:3:6','{"clothing:outerwear:3:6":1}',0);
set role authenticated;
do $$begin
 begin perform public.elf_village_gift_open('70000000-0000-0000-0000-000000000099');raise exception 'unexpected gift open';exception when raise_exception then if sqlerrm<>'Gift item unavailable' then raise;end if;end;
end$$;
reset role;
do $$begin
 assert (select distribution_mode from elf_village_private.finale_clothing_gate)='production';
 assert (select count(*) from elf_village_private.finale_clothing_awards)=10;
 assert (select count(*) from elf_village_private.finale_clothing_awards where item='clothing:hat:10:5')=7;
 assert (select count(*) from elf_village_private.finale_clothing_awards where item='clothing:outerwear:2:4')=2;
 assert (select count(*) from elf_village_private.finale_clothing_awards where item='clothing:outerwear:4:1' and player_id='00000000-0000-0000-0000-000000000003')=1;
 assert not exists(select 1 from elf_village_private.finale_clothing_awards where right(player_id::text,2) in ('06','07'));
 assert (select count(*) from elf_village_private.finale_clothing_awards where right(player_id::text,2) in ('05','08','09'))=3;
 assert not exists(select 1 from elf_village_private.shop_inventory where item ~ '^clothing:(hat:10|outerwear:[234])(:|$)');
 assert not exists(select 1 from elf_village_private.wardrobe where item ~ '^clothing:(hat:10|outerwear:[234])(:|$)');
 assert not exists(select 1 from elf_village_private.shop_receipts);
 assert not exists(select 1 from elf_village_private.award_activity);
 assert (select sum(balance) from elf_admin_private.snowball_wallets)=450;
end$$;
-- Owner-scoped result: player C only bronze and beanie, unfinished player E only beanie,
-- practice-only player F has no awards. Restricted users cannot unlock/use latent ownership.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000003',false);
do $$begin
 assert public.elf_village_shop()->'earnedClothing'='{"clothing:hat:10:5":1,"clothing:outerwear:4:1":1}'::jsonb;
 assert (public.elf_village_shop_equip('clothing:outerwear:4:1')->'avatar'->>'outerwear')='4';
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000005',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000005',false);
do $$begin
 assert public.elf_village_shop()->'earnedClothing'='{"clothing:hat:10:5":1}'::jsonb;
 begin update public.profiles set avatar_config=avatar_config||'{"outerwear":2,"outerColor":4}' where id=auth.uid();raise exception 'unexpected jacket';exception when insufficient_privilege then null;end;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000006',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000006',false);
do $$begin
 assert public.elf_village_shop()->'earnedClothing'='{}'::jsonb;
 begin update public.profiles set avatar_config=avatar_config||'{"hat":10,"hatColor":5}' where id=auth.uid();raise exception 'unexpected hat';exception when insufficient_privilege then null;end;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000009',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000009',false);
do $$begin
 begin perform public.elf_village_shop();raise exception 'unexpected restricted access';exception when insufficient_privilege then null;end;
end$$;
reset role;
-- Changing leaderboard after the grant does not give a new jacket or revoke the old one.
update public.event_standings set exact_points=200 where player_id='00000000-0000-0000-0000-000000000004';
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000004',false);
do $$begin assert public.elf_village_shop()->'earnedClothing'='{"clothing:hat:10:5":1}'::jsonb;end$$;
reset role;
do $$begin assert (select count(*) from elf_village_private.finale_clothing_awards)=10;end$$;
rollback;
\echo PASS award-only entitlement, cutover, Workshop preview, all official starters including unfinished/restricted, exact tied rank, fixed colour, owner-only, no sale/gift/admin gift/transfer/forged open, balances and old outfits unchanged, immutable batch
