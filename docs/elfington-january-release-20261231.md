# January Resolutions candidate — 31 December 2026

**Owner-approved January configuration; no production deployment by this candidate.** This candidate implements the actual server-backed choice, progress, streak and payment path. Historical proof notes in the adjacent receipt docs describe earlier iterations; this document supersedes the one-hour window and earlier readiness statement.

## Player-facing candidates
The following are evidence capabilities, not a finalized catalogue: the names, eligibility and thresholds are private administrator configuration. The disabled evidence migrations are followed by an explicit approved activation migration with the exact Jan1–Feb1 UK date gate.

- Stay in touch — visit different players’ cottages (three per day).
- Meet new people — visit one player whose cottage you have not visited during the previous seven days (server visit history).
- Be kinder to animals — pet, feed or play with two other players’ companions (verified recent visit plus existing resident, distinct other owners).
- Be a better companion owner — pet, feed and play with the same owned companion.
- Be more generous — send a gift (one per day).
- Have more fun with friends — throw funded snowballs at other players (one per day).
- Practise my aim — hit other players with funded snowballs (overlaps previous option; do not activate without explicit approval).
- Get a little fitter — make a complete verified workout (one station: treadmill 200m, overhead lifts 10, or star jumps 22).
- Improve my stamina — one completed 200m treadmill session.
- Improve my strength — ten complete weight-lifting cycles.
- Make some time for myself — complete a continuous 60-second sauna session.
- Eat healthier — collect 12 correct ingredients to unlock a new recipe.
- Drink more water — complete one water-glass simulation at the Wellness reception cooler (not a claim about real-world drinking).

Twelve requested options have genuine server action evidence; the internal duplicate aim option is not recommended or enabled. Gym, Sauna and Kitchen proof producers exist; readiness/eligibility and thresholds are explicitly set in the approved activation. Each individual exercise session credits at most one selected resolution, prioritizing an incomplete specific stamina/strength choice before the general fitness choice. Five choices required. No arcade tasks count as resolutions.

## Mechanics
Every selected resolution is complete at its configured, server-accepted target. Selection, activity, daily completion and receipts are stored server-side by player and Europe/London date. Each daily completion opens its own configured one- or two-hour window, or until the next UK midnight (default remains fixed two hours while disabled), which may span midnight and cannot be extended through same-day repetition. Completing the same resolution the next day does not count it twice concurrently. Consecutive-day streaks are computed by dated completions and reset following a missed day. The UI displays the highest current multiplier and shortest active timer on the cottage scroll, and independent timers/streaks in the checklist. A temporary ticket multiplier is computed from active-key tier and optional configured consecutive-day bonus; neither tier nor streak step is set in the shipped config. Settling arcade rewards uses the server clock and freezes the multiplier in the receipt; no local timer authorizes wallet credits. Ticket integer rounding is down; any existing wallet cap remains enforced. Exclusive featured rewards remain snowball-only and are never resolution-boosted. Zero base rewards remain zero. Existing receipt history, scores, high-score rankings and ammo wallet are preserved.

## Integration
Migrations (unique names and ordered after integrated Arcade candidate):
1. 20261231011000_elfington_resolutions_disabled.sql
2. 20261231011010_elfington_wellness_receipts_disabled.sql
3. 20261231011020_elfington_kitchen_receipts_disabled.sql
4. 20261231011030_elfington_resolution_social_evidence_disabled.sql
5. 20261231011040_elfington_resolution_specific_exercise_disabled.sql
6. 20261231011050_elfington_hydration_resolution_disabled.sql
7. 20261231011060_elfington_resolution_window_policy_disabled.sql
8. 20261231011070_elfington_resolution_daily_policy_disabled.sql
9. 20261231011080_elfington_january_approved_activation.sql

Apply only against matching staged schema after the stage-host migration manifest has been checked; the migration verifies exact server settlement and evidence-hook anchors and aborts if mismatched. Current candidate is based on the exact integrated handoff, not an older archived site. Wellness UI is a separate scope; its bridge includes wellnessStart/Step, kitchenStart/Step; the hydration scope includes hydrationStart/Finish; the resolution scope includes resolutionState/Choose and the install call. Keep both when integrating. Rebuild the generated app bridge via the existing player-runtime build process. The player-facing resolution UI hides if the feature gate is off or the RPC unavailable. The final approved activation migration sets all twelve choices, daily midnight expiry, exactly five selections and the ×2/3/4/5/10 ladder without streak escalation. This migration may be prepared before January; the running predicate keeps it hidden until 1 January 00:00 UK and closes on 1 February 00:00 UK. Workshop-only preview is separate and guarded, never apply it to production or real wallets.

## QA
Run from repo root with a local PGlite package (disposable database; no production credentials or real player records):
- PGLITE_MODULE=/path/to/pglite/dist/index.js node tests/arcade/resolutions-disabled-sql.mjs
- PGLITE_MODULE=/path/to/pglite/dist/index.js node tests/arcade/wellness-receipts-sql.mjs
- PGLITE_MODULE=/path/to/pglite/dist/index.js node tests/arcade/kitchen-receipts-sql.mjs
- PGLITE_MODULE=/path/to/pglite/dist/index.js node tests/arcade/resolutions-social-sql.mjs
- PGLITE_MODULE=/path/to/pglite/dist/index.js node tests/arcade/resolutions-specific-gym-sql.mjs
- PGLITE_MODULE=/path/to/pglite/dist/index.js node tests/arcade/resolutions-hydration-sql.mjs
- PGLITE_MODULE=/path/to/pglite/dist/index.js node tests/arcade/resolutions-boost-ladder-sql.mjs
- PGLITE_MODULE=/path/to/pglite/dist/index.js node tests/arcade/resolutions-daily-window-sql.mjs
- PGLITE_MODULE=/path/to/pglite/dist/index.js node tests/arcade/resolutions-approved-activation-sql.mjs
- PGLITE_MODULE=/path/to/pglite/dist/index.js PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node proofs/january-resolutions/browser-proof.mjs

The SQL test loads the latest 28-game migration chronology and exercises disabled and fixture-only enabled cases: actual Village RPC, signed/replayed source receipts, session/actor guards, repeated/deduplicated evidence, daily UK-time completion, crossing midnight, independent windows, streak reset, frozen receipt, ticket settlement, exclusive weekly snowballs, zero reward, wallet limits, and Wellness/Kitchen proof validation. Browser proof uses the real resolution component with its real SQL RPCs via a disposable authenticated fixture. Actual Workshop full-shell navigation and receipt QA is required before enabling. Do not assume passing the component alone constitutes production approval.

Native shell proof: build in fresh worktree, then set JANUARY_REAL_RPC=1 and run tests/arcade/wellness-release-native.mjs with the same environment as the Wellness proof. Both default phones passed on the integrated base; features gated off remain hidden, enabled values are test fixtures only.

Hydration authority: private authenticated session UUID, 8–120s server time, same UK day, one daily receipt, no client-supplied drink quantity/sensor/timestamp/award. Cancel or another Wellness session closes. The interactive fill/drain animation supports physical tilt or held touch; server does not attest device motion or human drinking.

Approved tier design (not yet activated): zero active ×1, then ×2, ×3, ×4, ×5, ×10 for 1–5 active choices; no streak escalation or boost above ×10. Fixture test exercises every tier, staggered independent expiry, policy changes without mutating existing completion windows. Owner final decision: each chosen task once a day, benefit lasts until UK midnight, no hourly timers, cooldowns, repeat grants or streak boost.

The disabled daily option window_mode=uk-midnight computes each expiry using the next Europe/London calendar midnight, including 23-hour spring and 25-hour autumn days. Tested last-second completion, reset exactly at midnight, next-day qualification, no same-day refresh or streak escalation, and preservation of old fixed-duration windows. The feature is not activated by this migration.

Workshop preview only: after confirming the target is the isolated no-real-wallets Workshop DB and applying the approved activation, begin a transaction, set local elfington.workshop_preview = 'isolated-no-real-wallets', execute supabase/workshop-release/january-2027-isolated-preview.sql, and commit. This moves only the preview start date earlier; never execute on production. Production should use the normal scheduled 1 January–1 February UK window. Re-run of activation resets the exact dates and retains all completion/settlement history.

Final player review: the Cottage scroll is one tappable SVG parchment with five individually rendered check states, centered active purple ticket multiplier and live countdown to the next UK midnight beneath it. The selection screen highlights chosen tiles without corner ticks, places the selected count above five indicators and uses Confirm my resolutions. Each selected task has concise actionable instructions; the whole unfinished row remains a shortcut, without standalone chevrons. Fresh server-confirmed completions are presented once with a centred Personal-Awards-style sparkle and shrink/flight to the Cottage scroll if visible or My Cottage navigation otherwise. Initial state on reload is a baseline, not a trigger. Hydration's fresh completion is held until the player presses Back from Thirst quenched. Both actual compact and regular Native shell proof runs verified the two destinations, all five completion ticks, active countdown and no reload replay. No local animation grants rewards.
