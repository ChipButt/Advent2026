# Elflympics release instructions

## Pre-launch — until the owner confirms public launch
The owner has explicitly confirmed the app has not launched publicly and that **all requested gameplay and UI changes must be applied to Live and Workshop**. Live is the primary playtest environment. The calendar date alone does not trigger a release freeze.
- Live: `main` → Cloudflare Pages `chipin-elflympics` → https://advent2026.chipinworks.co.uk/
- Workshop: `workshop` → Cloudflare Pages `elflympics-workshop-2026` → https://elflympics-workshop-2026.pages.dev/
- For each requested change, read both branch heads, apply the same intended gameplay/UI changes to both, validate, and verify both deployments. Do not report a live update until the production deployment succeeds.
- Preserve live-specific auth, password recovery, Supabase public configuration, official race reservation, score persistence, date gates and testing settings. Preserve workshop-only previews, unlocked calendar, and no production score writes.
- Branch histories intentionally diverge. Never overwrite a whole branch, force-push, or copy config.js wholesale. Reconcile affected files or precise hunks, use non-forced expected-head updates, and verify shared game file parity.
- Database-dependent changes require verifying production schema/RPC compatibility before deploying callers. Never copy workshop preview answer banks to public assets.

## After the owner confirms public launch
Default to Workshop development and testing. A live release requires the owner's explicit approval of the specific tested change. Review the exact diff, reconcile it into the latest main, verify schema migrations, publish, and confirm the production deployment. Preserve the previous main commit for rollback.
- Never reset, purge or alter live player records or scores as a side effect of releasing a game.
- Do not change testing flags without separate instruction.

## Scope
Deployable games live under games/. The workshop-games/ archive and import tooling are not production assets. Do not re-import GameBox over reviewed work.
