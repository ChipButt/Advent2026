# Elflympics release instructions

These instructions supersede older workshop-only promotion instructions.

## Pre-launch — 30 November 2026 (Europe/London)
The owner has authorised updating both environments together until the public launch on 1 December 2026. The live app is the primary playtest environment.
- Live: `main` → Cloudflare Pages `chipin-elflympics` → https://advent2026.chipinworks.co.uk/
- Workshop: `workshop` → Cloudflare Pages `elflympics-workshop-2026` → https://elflympics-workshop-2026.pages.dev/
- For each requested change, read both branch heads, apply the same intended gameplay/UI changes to both, validate, and verify both Cloudflare deployments. Do not report a live update until the production deployment of the corresponding main commit succeeds.
- Preserve live-specific auth, password recovery, Supabase public configuration, official race reservation, score persistence, date gates and testing settings. Preserve workshop-only previews, unlocked calendar, and no production score writes.
- Branch histories intentionally diverge. Never overwrite a whole branch, force-push, or copy `config.js` wholesale from the other branch. Copy/reconcile only the affected files or precise hunks. Re-read the branch heads and use non-forced, expected-head updates to avoid losing parallel work.
- Check parity by comparing Git blob SHAs for the affected shared game files and test both environments. If a file intentionally differs, explain the reason. Database-dependent changes require verifying production schema/RPC compatibility before deploying their callers. Never copy workshop preview answer banks to public assets merely to obtain parity.

## Public launch — from 1 December 2026
Default to workshop-only development and testing. No automatic or date-triggered workshop-to-live promotion. A live release requires the owner's explicit approval of the specific tested change. Review the exact diff, reconcile it into the latest main without losing environment-specific settings, verify required schema migrations, publish, and confirm the production deployment. Preserve the last working main commit for rollback. Keep workshop in sync with approved shared changes and retain unapproved changes there.
- If a new change is requested after launch without explicit live approval, only update workshop.
- Never reset, purge or alter live player records or scores as a side effect of releasing a game.
- Do not assume that reaching 1 December authorises changing live testing flags or deleting data; verify launch readiness and the owner's instruction separately.

## Scope
The deployable games live under `games/`. The workshop-only `workshop-games/` archive and import tooling are not production assets. Do not re-import GameBox over reviewed work.
