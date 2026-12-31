# Kitchen resolution receipt — private disabled candidate

**Historical proof note:** superseded by [the integrated January release candidate](elfington-january-release-20261231.md) for duration, streaks, final readiness and migration names.

This extends Wellness candidate 362ada3. Exact reviewed game asset source is the
December 30 integrated private Wellness build, not a regenerated game. No
production requests, credit, deployment, feature activation or visual edits.

## Matching original game
The immutable SQL catalogue contains 77 base/diet mappings, 73 unique variants,
and the exact ingredient registry order (source recipe JS SHA-256
81e8dc37788898f0092da5eadcf44e52a4ae73c1568cb661a34462e3597e80c2).
All six ingredients and [1,2,1,3,2,3] amounts must be caught. The server pins
the original fixed generator seed 137 (phase .137) and issues a fresh opaque
session UUID; a random seed would change the reviewed deterministic schedule.
The replay reproduces least-covered needed target selection, rotating ties,
target-first/decoy-second scheduling, the 2.32s / .81s spawn intervals,
serial golden-ratio x positions, 5.1s fall, remaining-target/visual-family
decoys, active-list coverage including missed objects until offscreen,
original bowl clamping/collision, and original terminal condition:
12/12 with at least 30 seconds, or the 60-second timeout.

## Server authority
Authenticated starts derive owner using the existing family-PIN-aware actor
resolver. The exact base, diet and variant tuple must be in the pinned registry.
The selected Kitchen resolution must be ready, eligible, threshold one,
in the configured enabled season, and not yet completed that London day.
A base recipe previously earned through this proof cannot be earned again
even next day (matches the current UI's one-time recipe collection).
The actor advisory lock serializes concurrent Gym/Sauna/Kitchen sessions.
Opening a different available Wellness session closes old proof sessions.

The browser sends bounded monotonic batches of actual per-animation-frame
elapsed and bowl-position input samples (no claimed hits, recipe totals,
completion or elapsed wall-clock values). Server checkpoints independently
validate the rate, monotonic offsets, server elapsed upper bound, max gap,
max drift, bounded JSON/trace size, session ownership, London day, season,
sequence and allowed geometry. The trace is replayed server-side at finish;
only exact terminal success calls the centralized private receipt recorder.
The existing same-day constraint grants only one independent one-hour
window, no direct ticket credit. Repeated finish requests are idempotent.
Private RLS tables/functions cannot be called by clients. Geometry uses
fixed CSS pot/item sizes and bounded responsive layout dimensions, including
the actual 320×425 iframe, not arbitrary mouth radii.

Completed/cancelled/rejected traces are cleared, with terminal replay
summary retained for audit. A stale interrupted active trace stays bounded
until a replacement activity start closes/clears it. At most one active
proof per actor across all Wellness activities; 120 Kitchen starts/day.

## What this proves and does not prove
The tests replay the real game input sequence, not a client completed flag.
A browser or automated script can still fabricate plausible paced input,
including an allowable geometry. This is server replay/rate enforcement,
not device attestation or anti-bot detection. Practice play and local recipe
ledger remain as before. In the optional private evidence flow, visibility
loss or changed geometry cancels qualification; the person must start a new
continuous round to qualify. No automatic reconnection/recovery yet; confirmed
boost status UI is still a release integration requirement.
Saving to Photos is optional and not a proof condition: successful catch
game unlocks the recipe in My Recipe Cards, and no access to photo library is
required. The existing card artwork and safe-cooking interstitial stay intact.

Kitchen remains NOT READY, NOT ELIGIBLE, threshold NULL; no final options
or bonus tiers have been approved. Never deploy this candidate without review.

## Scope and reproduction
Apply the earlier Gym/Sauna integration patch and copy its wellness-evidence.js
into an isolated copy of the exact integrated UI. Then apply
proofs/kitchen-receipts/kitchen-integration.patch and copy kitchen-evidence.js
into assets/village-house. Rebuild existing player runtime from
build-player-runtime.cjs. Parent must explicitly opt into private
wellness-evidence=1; normal practice sends no evidence requests.

PGlite tests:
PGLITE_MODULE=/path/to/@electric-sql/pglite/dist/index.js node tests/arcade/kitchen-receipts-sql.mjs

The independent JS model checks all 77 diet mappings against SQL replay.
The browser proof launches the actual private shell, opens Village,
Wellness Centre, Kitchen, fridge, a real vegan recipe and Collect Ingredients.
Real mouse-pointer drag input intentionally catches wrong ingredients and
misses a needed item, then completes the recipe. All requests are intercepted;
the local test actor's RPCs execute the exact migration in disposable PGlite.
Native local counts, wrong/missed counters and server replay must agree and
one real disposable completion row must exist. No production data touched.
Use PLAYWRIGHT_MODULE and PGLITE_MODULE paths, ARCADE_ENGINE=webkit,
ARCADE_AUDIT_VIEW=phone or small, WELLNESS_UI_OVERLAY pointing to cumulative
patched overlay from the exact source. Browser proof runs from original
combined UI working directory without modifying its files.
