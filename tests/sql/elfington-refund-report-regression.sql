-- Run AFTER the existing split currency regression, which created historic wallet/ammo
-- expiry and real hit/miss rows before the marker existed. All new test activity rolls back.
\set ON_ERROR_STOP on
begin;
do $$begin
 assert (select array_agg(column_name::text order by ordinal_position) from information_schema.columns
  where table_schema='elf_admin_private' and table_name='snowball_shot_report')
  = array['id','sender','target','created_at','resolved_at','wiped_at','seen_at','hit','outcome'];
 assert (select pg_get_userbyid(relowner) from pg_class where oid='elf_admin_private.snowball_shot_report'::regclass)=current_user;
 assert has_table_privilege('service_role','elf_admin_private.snowball_shot_report','SELECT');
 assert not has_table_privilege('anon','elf_admin_private.snowball_shot_report','SELECT');
 assert not has_table_privilege('authenticated','elf_admin_private.snowball_shot_report','SELECT');
 assert not has_function_privilege('anon','elf_admin_private.winter_refund_expired(uuid)','EXECUTE');
 assert not has_function_privilege('authenticated','elf_admin_private.winter_refund_expired(uuid)','EXECUTE');
 assert not has_column_privilege('authenticated','elf_admin_private.winter_shots','refunded_at','UPDATE');
 assert not exists(select 1 from elf_admin_private.winter_shots where refunded_at is not null);
 assert (select outcome from elf_admin_private.snowball_shot_report where id='40000000-0000-0000-0000-000000000001')='refunded';
 assert (select outcome from elf_admin_private.snowball_shot_report where id='40000000-0000-0000-0000-000000000002')='hit';
 -- A historical ammo expiry has no explicit evidence, and must not be guessed from a null hit.
 assert (select outcome from elf_admin_private.snowball_shot_report where id='40000000-0000-0000-0000-000000000003')='miss';
 assert (select outcome from elf_admin_private.snowball_shot_report where id='40000000-0000-0000-0000-000000000004')='miss';
end$$;

-- One actual pre-cutover wallet-funded reservation, then two ammo reservations.
create or replace function elf_admin_private.elfington_cutover() returns boolean language sql stable security definer set search_path='' as $$select false$$;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false),
 set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000001',false);
do $$begin
 assert public.elf_winter_reserve('40000000-0000-0000-0000-000000000011','00000000-0000-0000-0000-000000000002')=20;
end$$;
reset role;
create or replace function elf_admin_private.elfington_cutover() returns boolean language sql stable security definer set search_path='' as $$select true$$;
set role authenticated;
do $$begin
 assert public.elf_snowball_reserve('40000000-0000-0000-0000-000000000012','00000000-0000-0000-0000-000000000002')=1;
 assert public.elf_snowball_reserve('40000000-0000-0000-0000-000000000013','00000000-0000-0000-0000-000000000002')=0;
 assert public.elf_winter_resolve('40000000-0000-0000-0000-000000000013',null)=false;
end$$;
reset role;
do $$begin
 assert (select count(*) from elf_admin_private.snowball_shot_report where outcome='pending')=2;
 assert (select outcome from elf_admin_private.snowball_shot_report where id='40000000-0000-0000-0000-000000000013')='miss';
end$$;
-- Even if a genuine miss is older than expiry, it must not receive a refund or marker.
update elf_admin_private.winter_shots set created_at=now()-interval '3 minutes'
 where id in ('40000000-0000-0000-0000-000000000011','40000000-0000-0000-0000-000000000012','40000000-0000-0000-0000-000000000013');
set role authenticated;
do $$begin
 assert public.elf_snowball_supply()='{"tickets":21,"snowballs":1,"separate":true}'::jsonb;
 assert public.elf_snowball_supply()='{"tickets":21,"snowballs":1,"separate":true}'::jsonb;
 -- Replayed reservation and resolution cannot re-debit, re-credit or turn refund into hit.
 assert public.elf_snowball_reserve('40000000-0000-0000-0000-000000000012','00000000-0000-0000-0000-000000000002')=1;
 assert public.elf_winter_resolve('40000000-0000-0000-0000-000000000012','{"x":1,"y":2,"seed":1,"part":"body"}')=false;
 assert public.elf_snowball_supply()='{"tickets":21,"snowballs":1,"separate":true}'::jsonb;
end$$;
reset role;
do $$begin
 assert (select count(*) from elf_admin_private.winter_shots where refunded_at is not null)=2;
 assert (select count(*) from elf_admin_private.winter_shots where refunded_at is not null and resolved_at=refunded_at and hit is null)=2;
 assert (select outcome from elf_admin_private.snowball_shot_report where id='40000000-0000-0000-0000-000000000011')='refunded';
 assert (select outcome from elf_admin_private.snowball_shot_report where id='40000000-0000-0000-0000-000000000012')='refunded';
 assert (select outcome from elf_admin_private.snowball_shot_report where id='40000000-0000-0000-0000-000000000013')='miss';
 assert (select refunded_at is null from elf_admin_private.winter_shots where id='40000000-0000-0000-0000-000000000013');
 assert (select count(*) from elf_admin_private.winter_credits where kind='refund' and source='40000000-0000-0000-0000-000000000011')=1;
 assert (select count(*) from elf_admin_private.winter_credits where kind='refund' and source='40000000-0000-0000-0000-000000000012')=0;
 assert (select count(*) from elf_admin_private.winter_credits where kind='refund' and source='40000000-0000-0000-0000-000000000013')=0;
end$$;
rollback;
\echo PASS private view shape/ACL, historical wallet evidence, unknown historical ammo, actual new wallet and ammo refund markers, genuine miss/hit/pending, original source balances, replay
