#!/usr/bin/env bash
# Run only against a disposable local PostgreSQL/Supabase baseline with synthetic fixtures.
set -euo pipefail
: "${PGDATABASE:?Set PGDATABASE to a disposable database named elf_rehearsal_*}"
[[ "$PGDATABASE" == elf_rehearsal_* ]] || { echo "Refusing non-rehearsal database"; exit 2; }
[[ "${PGHOST:-}" == 127.0.0.1 || "${PGHOST:-}" == localhost ]] || { echo "Local database only"; exit 2; }
unset PGSERVICE PGSERVICEFILE PGHOSTADDR
cd "$(dirname "$0")"
sql=dec15-ordered-release.sql
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
p() { psql -X -v ON_ERROR_STOP=1 "$@"; }
p -Atc "select current_database(), inet_server_addr()" 
# Fail closed unless all core preservation fixtures are nonempty.
p -c "do \$\$ begin if not exists(select 1 from auth.users) or not exists(select 1 from public.profiles) or not exists(select 1 from public.events) or not exists(select 1 from public.race_attempts) or not exists(select 1 from elf_admin_private.snowball_wallets) then raise exception 'Synthetic fixtures missing'; end if; end \$\$;"
# Match every preservation table in the ordered release, retaining table identity.
fingerprint() {
 p -Atc "select 'auth.users' as table_name,count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from auth.users t union all select 'public.profiles' as table_name,count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from public.profiles t union all select 'public.events' as table_name,count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from public.events t union all select 'public.race_attempts' as table_name,count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from public.race_attempts t union all select 'public.elf_family_members' as table_name,count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from public.elf_family_members t union all select 'public.elf_family_devices' as table_name,count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from public.elf_family_devices t union all select 'public.elf_family_pins' as table_name,count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from public.elf_family_pins t union all select 'elf_admin_private.snowball_wallets' as table_name,count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_admin_private.snowball_wallets t union all select 'elf_admin_private.winter_credits' as table_name,count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_admin_private.winter_credits t union all select 'elf_admin_private.winter_earned' as table_name,count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_admin_private.winter_earned t union all select 'elf_admin_private.winter_shots' as table_name,count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_admin_private.winter_shots t union all select 'elf_admin_private.winter_visits' as table_name,count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_admin_private.winter_visits t union all select 'elf_admin_private.winter_outfits' as table_name,count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_admin_private.winter_outfits t union all select 'elf_admin_private.winter_collection_reveals' as table_name,count(*),md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) from elf_admin_private.winter_collection_reveals t order by 1;"
}
# Check schema rollback too, excluding temporary objects and volatile statistics.
schema_fingerprint() {
 p -Atc "select md5(coalesce(string_agg(x,E'\\n' order by x),'')) from (select n.nspname||'.'||p.proname||'('||pg_get_function_identity_arguments(p.oid)||'):'||md5(pg_get_functiondef(p.oid))||':'||coalesce(p.proacl::text,'') x from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','elf_admin_private','elf_village_private','elf_family_private') and p.prokind='f' union all select table_schema||'.'||table_name||'.'||column_name||':'||data_type||':'||is_nullable||':'||coalesce(column_default,'') from information_schema.columns where table_schema in ('public','elf_admin_private','elf_village_private','elf_family_private') union all select n.nspname||'.'||c.relname||':relation:'||c.relkind::text||':'||c.relrowsecurity::text||':'||c.relforcerowsecurity::text||':'||coalesce(c.relacl::text,'') from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','elf_admin_private','elf_village_private','elf_family_private') union all select schemaname||'.'||tablename||':policy:'||policyname||':'||md5(to_jsonb(p)::text) from pg_policies p where schemaname in ('public','elf_admin_private','elf_village_private','elf_family_private') union all select n.nspname||'.'||c.relname||':constraint:'||k.conname||':'||pg_get_constraintdef(k.oid)||':'||k.convalidated::text from pg_constraint k join pg_class c on c.oid=k.conrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','elf_admin_private','elf_village_private','elf_family_private') union all select schemaname||'.'||tablename||':index:'||indexname||':'||indexdef from pg_indexes where schemaname in ('public','elf_admin_private','elf_village_private','elf_family_private') union all select n.nspname||'.'||c.relname||':trigger:'||t.tgname||':'||pg_get_triggerdef(t.oid)||':'||t.tgenabled::text from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace where not t.tgisinternal and n.nspname in ('public','elf_admin_private','elf_village_private','elf_family_private')) s;"
}
schema_before=$(schema_fingerprint)
before=$(fingerprint)
# Require nonempty synthetic rows in every preservation table, not only core tables.
[[ $(printf '%s\n' "$before" | wc -l) -eq 14 ]] || { echo 'Missing preservation table'; exit 1; }
if printf '%s\n' "$before" | awk -F '|' '$2 == 0 {print "Missing synthetic fixture: " $1; missing=1} END {exit !missing}'; then exit 1; fi
if p -f "$sql" >"$tmp/unapproved.log" 2>&1; then echo "FAIL: unapproved release succeeded"; exit 1; fi
grep -q 'Release approval missing' "$tmp/unapproved.log"
[[ "$(fingerprint)" == "$before" && "$(schema_fingerprint)" == "$schema_before" ]]
# Execute the full ordered SQL unchanged except the final transaction terminator.
[[ "$(tail -n 1 "$sql")" == COMMIT\; ]] || { echo "Unexpected SQL terminator"; exit 1; }
{ echo "SET elflympics.release_approved = 'dec15';"; sed '$s/^COMMIT;$/ROLLBACK;/' "$sql"; } >"$tmp/rollback.sql"
p -f "$tmp/rollback.sql"
[[ "$(fingerprint)" == "$before" && "$(schema_fingerprint)" == "$schema_before" ]]
[[ "$(p -Atc "select to_regclass('elf_admin_private.humbug_reports') is null and not exists(select 1 from pg_namespace where nspname='elf_village_private')")" == t ]]
# Execute exact file with approval only on this local synthetic database.
p -c "SET elflympics.release_approved = 'dec15';" -f "$sql"
[[ "$(fingerprint)" == "$before" ]]
[[ "$(p -Atc "select to_regclass('elf_admin_private.humbug_reports') is not null and exists(select 1 from pg_namespace where nspname='elf_village_private')")" == t ]]
schema_after=$(schema_fingerprint)
if p -c "SET elflympics.release_approved = 'dec15';" -f "$sql" >"$tmp/replay.log" 2>&1; then echo "FAIL: replay succeeded"; exit 1; fi
grep -q 'Partial/already applied schema' "$tmp/replay.log"
[[ "$(fingerprint)" == "$before" && "$(schema_fingerprint)" == "$schema_after" ]]
echo "PASS: approval gate, full rollback, exact commit, core fixture preservation, replay guard"
