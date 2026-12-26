# Ranked Arcade help pause — private candidate

Apply migration `20261226235959_elfington_arcade_ranked_pause.sql` **after** approved score-policy migration V3 (if V3 is selected). It also passes V2 when V3 is not selected. Guarded function-text rewrites abort the transaction if upstream definitions no longer match the expected snippets. This avoids reverting reviewed ticket policy logic. No live or Workshop access was used.

## API
Catalog adds `pause_supported: true` and `pause_policy: {version:"ranked-pause-v1",max_cycles:3,max_total_ms:90000}`.

Call authenticated `elf_arcade_pause(p_attempt_id,p_request_id)` before exposing Help on a ranked wall-clock cabinet; save the cycle UUID and call `elf_arcade_unpause(p_attempt_id,p_request_id)` with exactly the same UUID to resume. Retry unchanged if a response is lost. Never infer server duration from client clock, and never show the board while the server declares it paused. RPC returns attempt_id/status/paused/pause_seq/server_now/effective_elapsed_ms/pause_until/pause_remaining_ms/pause_cycles_remaining. Resume of active action game also returns its prior authoritative public state and seq. Original two-hour expiry is never extended.

A fourth cycle is rejected without altering the attempt. An open pause exceeding its remaining aggregate 90-second budget expires the attempt (no reward). Explain cap and immediately return to game if denied rather than pretend clock froze. Keep board entirely concealed when paused; block inputs; release held keys/buttons; no gameplay action or replay submission until resumed. Native fixed-step replay games and other turn-based boards should use their own true local input/simulation pause: no unnecessary server limit. Ranked server-wall-time games: mahjong, star-battle, christmas-potion-sort, ice-links, santas-arrow-escape, jigsaw, word-salad, fourfold, santa-letter-sort.

## Safeguards
Private pause table, FK to ranked attempt, only one open cycle, RLS + revoked client permissions, authenticated owner/session and existing competitor access checks, actor advisory/row locks, exact idempotence, stale references cannot resume later cycles, pause never creates a receipt or changes historical Elflympics. Existing reconnect, repeated start, action, trace finish, Edge prepare/commit all suppress board/actions while paused and honor expiry. Native active milliseconds subtract server-recorded interval overlaps only; Letter Sort shifts its existing server-issued letter timestamp exactly once. Pending replay prepare is invalidated on pause. Server ignores no client duration (none accepted). Score thresholds unchanged; server-authoritative scores/receipt remain in the approved policy. Cap limits external/screenshot planning, but a malicious client could still retain a previously visible challenge screenshot; it is not possible to prevent that cryptographically in a web puzzle. Never label the board secrecy absolute.

## Disposable tests
From repo root with PGlite installed:
- `node tests/arcade/ranked-help-pause.mjs` (V2)
- `SCORE_V3=1 node tests/arcade/ranked-help-pause.mjs` (V3)

Fixture creates local artificial competitors and attempts only. Tests actual ranked Mahjong valid solve trace / exact active milliseconds, duplicate pause/resume/finish, start and existing resume board suppression, wrong player/session, stale reference, three cycle cap, pause budget and wall expiry, actual server-issued Letter Sort after a simulated 20-second pause and active-reward window check, Edge prepare/commit blocked, pre-pause prepare invalidated, too-long forged replay rejected, legitimate replay accepted once, existing legacy receipt and wallet preserved.

Full existing V2/V3 policy replay/action regressions also rerun with pause migration inserted after matching policy; no live database touched.

Rollback should be forward SQL restoring prior exact function definitions only after no open ranked attempts, preserving pause ledger and existing receipts. Do not drop tables or blindly restore historical data.
