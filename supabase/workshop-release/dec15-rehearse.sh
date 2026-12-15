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
fingerprint() {
 p -Atc "select md5(coalesce(string_agg(x,'' order by x),'')) from (select md5(to_jsonb(t)::text) x from auth.users t union all select md5(to_jsonb(t)::text) from public.profiles t union all select md5(to_jsonb(t)::text) from public.events t union all select md5(to_jsonb(t)::text) from public.race_attempts t union all select md5(to_jsonb(t)::text) from elf_admin_private.snowball_wallets t) s;"
}
before=$(fingerprint)
if p -f "$sql" >"$tmp/unapproved.log" 2>&1; then echo "FAIL: unapproved release succeeded"; exit 1; fi
grep -q 'Release approval missing' "$tmp/unapproved.log"
# Execute the full ordered SQL unchanged except the final transaction terminator.
[[ "$(tail -n 1 "$sql")" == COMMIT\; ]] || { echo "Unexpected SQL terminator"; exit 1; }
{ echo "SET elflympics.release_approved = 'dec15';"; sed '$s/^COMMIT;$/ROLLBACK;/' "$sql"; } >"$tmp/rollback.sql"
p -f "$tmp/rollback.sql"
[[ "$(fingerprint)" == "$before" ]]
[[ "$(p -Atc "select to_regclass('elf_admin_private.humbug_reports') is null and not exists(select 1 from pg_namespace where nspname='elf_village_private')")" == t ]]
# Execute exact file with approval only on this local synthetic database.
p -c "SET elflympics.release_approved = 'dec15';" -f "$sql"
[[ "$(fingerprint)" == "$before" ]]
[[ "$(p -Atc "select to_regclass('elf_admin_private.humbug_reports') is not null and exists(select 1 from pg_namespace where nspname='elf_village_private')")" == t ]]
if p -c "SET elflympics.release_approved = 'dec15';" -f "$sql" >"$tmp/replay.log" 2>&1; then echo "FAIL: replay succeeded"; exit 1; fi
grep -q 'Partial/already applied schema' "$tmp/replay.log"
echo "PASS: approval gate, full rollback, exact commit, core fixture preservation, replay guard"
