# Elfington Workshop release preflight — 31 December 2026

Scope: isolated Workshop, **not production**. Source candidate tested and prepared: `3f4d5d3cb627b604e215015f695c7dc027d556a4`. This is the 27-game handoff point; subsequent approved changes must be integrated/tested and their relevant migration/verifier changes reconciled against this record.

## Git and build
- Repository: ChipButt/Advent2026; old Workshop production branch `workshop-next` SHA `5d0fd8af13cc37d6cf3171827e4221957a09dbe6` is an ancestor of the handoff point (340 commits ahead, 0 behind).
- Cloudflare Pages isolated project `elflympics-workshop-2026`, production branch `workshop-next`, command `node build-workshop.cjs`, output `workshop-dist`. This triggers the Workshop deployment only, and must not be confused with the live project.
- Exact handoff build passed: `CF_PAGES_BRANCH=workshop-next node build-workshop.cjs`; release SHA above, shell fingerprint `b3eab36460064a3f0ed7`; target isolated config verified. Build was local; no frontend push/deploy occurred during this preflight.
- The live `main` SHA `368ae09e129d402351ec1ceb87ec91b374954232` diverged (94 main-only commits, 505 handoff-only). Do not force or reset main. Preserve production-only workflow and ceremony gate test, reconcile the 12 overlapping modified files on a normal merge, and independently verify the exact live candidate in a disposable checkout before any user-approved publication.

## Database and edge preparation
- Exact isolated Supabase ref `qkxjvcsnqgpgpdwvdron`; before changes no ranked arcade schema existed. Existing currency functions and gate, profile count, race-attempt count and snowball wallet aggregates were captured. Existing currency migrations with identical semantic names but different hosted timestamps were not replayed.
- 83 missing arcade SQL files applied in chronological source order and verified present by name in hosted history (73 prior entries, 156 final). See accompanying sanitized migration manifest for exact original source SHA256 and actual hosted timestamps. Hosted migration timestamps are not the source filename timestamps; never blindly rerun the legacy set.
- Jigsaw migration had its SQL committed but its metadata write collided with the preceding hosted version; exact four database function bodies and validator row matched the source before recording an assertion-only migration ledger entry under the original name. No repeat of its SQL.
- Population counts and existing wallet aggregates were unchanged. No resets, data deletion or production connection.
- Post-migration: 28 active catalog games; 25 public ranked arcade RPCs. Beach Cleaners has `snow-campaign-replay-v2` and `beach-two-pass-v3` rules.
- Workshop replay verifier `arcade-verify-replay` v1 ACTIVE; 74-file dependency closure, deployed bundle SHA256 `297ed76019096d2aa358e6a88940a10b3d0d5f7f7b9ed7b82fdaca87ee1ab9ec`. Local source dependency SHA256 values in manifest. Gateway JWT bypass is intentional because the handler checks workshop origin and authenticated RPCs itself.
- Native HTTP verification: isolated Workshop origin without auth -> 401 Sign in to play; production origin -> 403 Origin unavailable; Workshop OPTIONS -> 204 and matching CORS. Authenticated hosted receipt smoke still pending, because signed-in Dashboard/CLI/admin Auth credentials were unavailable in this environment. Do not misstate that as a verified hosted end-to-end authenticated receipt.
- Workshop-only preview gate now true, conditional on its existing isolated currency preview gate. **Only 3 ranked games enabled** (Mahjong, Star Battle, Syrup Sort); the remaining 25 flags deliberately held until combined approval. No frontend changes or January migrations were made by this preflight.

## Independent local regression proof
- Full sorted 85-file Elfington migration chronology applied/verified in PGlite, including Beach Cleaners four consecutive migrations (previous narrow fixtures skipped them).
- Overall leaderboard, Word Tiles v3 and stage settlement SQL fixtures passed.
- Beach 10-district actual chronological stage simulation: 986 points/98 tickets, featured 149 points/14 snowballs, no simultaneous tickets. Previous fixture incorrectly expected the old 10-snowball cap; isolated patch fixes that test expectation. No runtime rule changed for this test.
- Recheck final combined checkout for newly added migrations and current verifier source; run build + actual integrated browser tests and both currency modes again before allowing broader hosted ranked flags.

## Recovery / rollout guardrails
- This preflight did not push either branch or deploy production. Only explicitly approved isolated Workshop schema/Edge/gate changed.
- Before broader Workshop activation, record the current confirmed candidate SHA, migration/Edge changes, ranked flags and gate state. Then use a normal FF Workshop branch update only if ancestry still holds; verify Cloudflare reported exact deployed SHA and release.json on the isolated domain.
- If Workshop activation fails, disable `elf_arcade_private.gate.workshop_preview` **on the isolated project only**, restore prior frontend deployment via its own Cloudflare project if needed, and leave additive migrations/receipts intact. Never use destructive down migration, reset, or blanket balance correction. Reconcile a verifier rollback/forward fix explicitly if necessary.
- Live remains untouched until Chip reviews Workshop and separately authorizes release. Ensure all January changes, deployment timing, flags and production migrations have their own preflight and pre-release backup/rollback plan.

## Final preflight supplements
- Read-only hosted catalog inspection confirmed all 28 games active, each with a validator and score policy. Simulated setting the flags true using a composite row in memory: `game_ranked(jsonb_populate_record(g,'{"ranked_enabled":true}'::jsonb))` returned true for all 28, including Word Tiles dictionary readiness. Both isolated gates and `is_open()` are true. No ranked flag was changed.
- Companion `enable-workshop-ranked.sql` asserts both preview gates and exactly 28 eligible games, then enables transactionally on the explicitly verified Workshop project only. It is deliberately not run in this preflight.
- Companion label migration `20261231182100_elfington_arcade_final_catalog_labels.sql` matches eight outdated backend names to the current approved frontend registry; not yet applied. Copy into the final source's chronological migrations after checking for later timestamp conflicts/duplicate label migration.
- All 28 game route paths in the frontend registry exist in this exact checkout. The replay-dispatch suite passed all 14 legacy engine paths, forged objective denials, impossible wall-time denials and exact-origin CORS; latest engines' end-to-end local regression suites remain required in the final merged checkout.
- Isolated Auth public settings: anonymous users disabled, email autoconfirm disabled. Dashboard and official CLI auth unavailable here. No test sign-up, confirmation email or special privileged endpoint was created. Hosted signed-in smoke remains pending.

## Production merge audit — exact old main against handoff
Production merge must preserve these two main-only paths: `.github/workflows/finale-production-candidate.yml` and `tests/ceremony/production-gate.mjs`. The direct changes from old main to handoff for the 12 overlapping paths are well-scoped:
1. Union `on.push.branches` filters in `.github/workflows/arcade-village-match.yml`, `elfington-actual-hero-proof.yml`, `elfington-split-currency.yml`, `preview-world.yml`. The hero workflow notably differs by production versus Workshop branch; both must remain.
2. Keep the final candidate version of `app.js`: old main → handoff is +24/-5 lines, primarily purchase receipt, authenticated replay, Arcade hub synchronization (preserve January changes in the newer final candidate too).
3. Keep final candidate `assets/companion-rig/index.html`: enhanced receipt workflow and accelerated garden/podium backing canvas; `hero.css`: pure +30 appended desktop/awards styling; `assets/elflympics-ui/elf-guide.js`: Mayor help and live Arcade status; `assets/village-house/app-bridge.source.js`: Arcade state broadcast.
4. Keep final candidate `assets/village-house/index.html`: open Arcade map artwork and improved idempotent checkout/gifting confirmation; `index.html`: Arcade integration, script versions and cache metadata; `tests/ceremony/ticket-wallet.mjs`: matching updated receipt assertions.
5. Rerun final merged checkout's ceremony production gate, currency wallet, village and hero tests, Arcade tests and exact target build. Do not assume this old-main versus handoff audit covers independent changes introduced subsequently.
