# January Resolutions — disabled backend candidate

**Historical proof note:** superseded by [the integrated January release candidate](elfington-january-release-20261231.md) for duration, streaks, final readiness and migration names.


This migration is an isolated implementation boundary, not a release or approved economy. Default config disabled, multiplier ladder NULL, every candidate catalogue entry ineligible and all thresholds NULL. Even an enabled config with fewer than five eligible ready keys remains disabled. No public API can turn it on.

## Current supported evidence

The existing server-accepted Village visit RPC validates an active other player and inserts an award_activity visit; the new trigger records distinct targets, not repeated visits. The existing owned-companion award RPC checks ownership and accepts pet/eat/play; the new hook retains individual actions for the same resident. These are server-accepted actions, not proof of how much animation the client watched. A guest client callback cannot grant completion. Gift evidence comes from a committed player_gifts row. Funded snowball evidence comes from the existing explicit successful resolve transaction after reservation validation, not reservation or expiry/refund. Hit vs miss remains the existing server validation of shot coordinates. All existing action behaviour remains.

Candidate entries are visit, own care, gift, resolved ammo shot, resolved hit; the two snowball concepts overlap and are NOT a recommendation to enable both. Five rows are capabilities, not a final choice pool. Guest care and Wellness remain ineligible/unready: no verified guest pet/feed/play or server-verified Wellness activity in this checkout. Do not enable those until proof hooks are implemented and tested.

## Private contract

- public.elf_resolutions_state() — authenticated current competitor (existing family/PIN, moderation and session guard). Disabled returns only enabled:false and server_now. Enabled returns season, server timestamp, London day, eligible catalogue, selected keys, progress, completion and per-key expiration, active count and configured tier ladder/multiplier.
- public.elf_resolutions_choose(text[]) — exactly five eligible ready distinct keys. Atomic, idempotent re-submit of same five; a different second choice is rejected. Provisional once-per-season choice, pending Chip's exact approval. The server does not accept actor ID, timestamp, progress or completion.
- Internal evidence private/RLS-denied. Only existing validated source operations record it. No backfill; evidence begins after selection. UK day is Europe/London, one immutable one-hour completion per key/day. Same-day action cannot extend it. A window can cross midnight; same key completed the following day counts once (distinct active key). Feature period ends configured timestamp.
- Provisional authoritative settlement-time multiplier applies only to ticket gross after weekly snowball amount determined. Verified scores, leaderboard points, weekly snowballs and caps unchanged. Whole tickets rounded down; zero base stays zero. Absolute wallet cap preserved. New resolution_bonus receipt metadata frozen at settlement, not recalculated; existing current wallet/personal-best fields still reflect current values.
- Existing actor advisory lock, settlement transaction and unique receipt prevent duplicate credit. Exact guarded pg_get_functiondef source anchors abort atomically if deployed source differs; no guessing.

## Before enablement

Confirm choice pool, thresholds, midnight window, tiers, whether settlement-time vs start-time intended, rounding, and whether choice permanent for January. Confirm guest/Wellness evidence where requested. Build actual player-facing UI to read state, choose five, show distinct active countdowns from server timestamp and show base/bonus ticket receipt. No local timer can award anything. Feature not present in site UI yet; no publishing or live migration until explicit approval, staging integration and device acceptance.

## Test

Run private disposable PostgreSQL-compatible PGlite fixture:
PGLITE_MODULE=/path/to/@electric-sql/pglite/dist/index.js node tests/arcade/resolutions-disabled-sql.mjs

Harness loads actual prior Arcade migrations through Sweets V2, exact Village award_action and gift_send source with synthetic gift quote/shop-state dependencies, and existing funded snowball/actor/session fixture. Verifies default disabled payout, exact choice, family/role access, distinct target/own resident evidence, gift and ammo resolution, duplicate/replayed requests, refunds excluded, one-hour immutable windows, London midnight, independent expiry, zero reward, wallet cap, actual central 10→20 ticket settlement in a fixture-only tier, unchanged leaderboard/weekly snowballs and frozen awards. No real user data and no production database. Fixture values are tests only, never shipped tier or target values. Local checkout lacks Supabase CLI; production advisors and staging verification still required before rollout.
