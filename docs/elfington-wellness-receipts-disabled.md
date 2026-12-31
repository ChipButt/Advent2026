# Wellness resolution evidence candidate (private, disabled)

**Historical proof note:** superseded by [the integrated January release candidate](elfington-january-release-20261231.md) for duration, streaks, final readiness and migration names.

Parent resolution source: 869852a. This migration does not choose January
resolutions, thresholds or ticket multipliers and sets no feature enable flag.
It adds three separate catalogue candidates, all NOT READY / NOT ELIGIBLE
with NULL thresholds. Previous wellness candidate remains intact. Kitchen
has no evidence producer and cannot start a session. No live credits, no
production requests and no changes to player visual artwork.

## Server contract
- Authenticated RPCs derive the player using the existing family-PIN-aware
  elf_arcade_private.actor(); the browser never supplies its owner or server
  time. Only the selected, eligible, ready, threshold-one resolution within an
  approved, enabled season can open a session; already completed UK-day
  activities return unavailable. One active session per actor, bounded lifetime
  15 minutes, max 120 starts/day, serialized by existing per-player advisory lock.
- elf_wellness_start(activity) returns opaque UUID; elf_wellness_step(session,
  sequence, event-offsets, op) accepts timestamped checkpoints and validates
  sequence, ownership, server elapsed time, 100ms–6.5s timely checkpoints,
  batch size, event monotonicity and station-specific cadence. No client
  completed flag. Run 200 accepted input events at ≥150ms spacing; lift 100
  events with tenth-tap settle and lowering cadence; jump 22 finished
  animations at ≥1400ms spacing. Sauna requires a finish checkpoint with at
  least 60 seconds of server-observed timely checkpoints.
- Terminal proof calls existing trusted record_at, with UUID deduplication
  and existing one-per-player/key/UK-day completion constraint. Completion
  opens a one-hour window; another exercise cannot extend today's Gym window.
  It does not itself directly issue currency. Existing arcade settlement applies
  only approved bonus tiers, if the central gate is ever enabled.
- Missing checkpoint, hidden scene, navigation or expired day closes proof.
  Browser loses its qualifying session if interrupted; practice remains
  available. A fresh continuous round is needed to qualify. This is a
  deliberate private-preview limitation, not silently a released UX promise.
  Browser automation or a malicious client could simulate plausible event
  cadence and visibility. This is a bounded server-clock/activity proof, NOT
  proof of a human or actual real-world exercise/sauna use.
- Kitchen game changes spawn selection according to pending targets, active
  falling list and caught/missed items. Position is continuous, serial-driven,
  and catch geometry depends on board sizing; RAF time pauses/clamps. A real
  proof needs replay of those inputs and canonical geometry, recipe/variant
  allowlist, exact target counts and saved-card eligibility, not an arbitrary
  client list of 12 catches. Unimplemented in this candidate; no Kitchen grant.

## Scoped UI patch
proofs/wellness-receipts/integration.patch applies to the exact combined
Wellness UI source /private/tmp/elfington-wellness-integrated-qa.
Copy wellness-evidence.js alongside its village-house scripts and rebuild the
parent player runtime using its existing build-player-runtime.cjs workflow.
Only accepted exercise input/animation events and actual sauna lifecycle
are hooked; all visual assets, local practice ledger and normal gameplay stay.
It sends nothing unless the private parent URL explicitly has
wellness-evidence=1, and the server independently checks access.
A production-quality UI still requires handling interruption/resume and displaying
confirmed server receipt state (rather than showing the local preview receipt as
an actual reward). Do not mark the candidates ready for selection before review.

## Tests
Run exact server migration with disposable PGlite:
PGLITE_MODULE=/path/to/@electric-sql/pglite/dist/index.js node tests/arcade/wellness-receipts-sql.mjs

The browser proof intercepts all requests from the existing actual player shell,
routes only the two proof RPCs to disposable PGlite and uses existing local
fixture data for the rest; no requests reach live services. It opens the
ordinary village tab, Wellness Centre, Gym and actual Lift Weights station.
It taps all 100 presses, then starts the Sauna and waits 60 seconds. The test
asserts server-created completion rows, not fixture flags. Launch from a
read-only exact combined UI source with the respective patch overlaid in
WELLNESS_UI_OVERLAY. Set PLAYWRIGHT_MODULE/PGLITE_MODULE to local module
paths and ARCADE_ENGINE=webkit, ARCADE_AUDIT_VIEW=phone. The browser test does
not require cloud or production database.
