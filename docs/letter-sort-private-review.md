# Letter Sort private review

Base: exact integrated approved Gnome Guard V7 commit `e61660d2d48971ffaceaf770d37c4f97d9361b46`. Isolated private candidate; no deployment or live data. All mechanics and payout remain unchanged.

## Scope
- Existing two fixed How to Play pages: clearer destination matching, six deliveries per shift, three lost stamps ends the game, increasing pace/routes, speed and streak scoring, six correct minimum. Shared footer remains the single 10 points = 1 Ticket conversion.
- Existing mailroom only: remove snow from indoor floor, keep wooden room, parcels and exterior evergreens, remove an invalid cream palette key. Use the local Elfington Pixel font for cabinet chrome and physical button labels; preserve the legible diegetic printed envelope and colored route icons. All six physical targets remain at a fixed footprint.
- No new network requests or dependency added. No scoring, controls, clocks, progression or ticket policy altered.

## Evidence
- `tests/arcade/letter-sort-native-review.mjs`: real native player shell, search and select cabinet, two guide pages, touch at 320 and 390 or click at 1280, correct destination matching 30 times, all six mail routes, wrong sacks twice, real deadline timeout for the third lost stamp. Disposable *real PGlite public start/action SQL* selects/draws the letters, verifies every answer and issues actual final receipt. No fake terminal state, no synthetic completion, no production access. Fixture identity in UI maps to disposable SQL player A; initial wallet taken from that same DB for final compact proof. Other shell auth, catalog, leaderboard and durable-run mechanical endpoint responses are local fixtures and not claims of live service behavior.
- Each width 320/390/1280: level/shift 6, 30 letters, loss of three stamps, final 15 points / one ticket. Native six-route layout settled button targets all within the viewport, minimum 44x44. All actual page errors empty.
- `tests/arcade/letter-sort-endurance-sql.mjs` exact source verifies 270 correct letters through shift 46, duration goes from 5200ms to 1400ms, matched weekly draws, duplicate requests return unchanged state/receipt, legacy 30-letter run unchanged, no reward before real terminal, timeout rejected early, final 160 points/16 tickets exactly once.
- `tests/arcade/durable-runs-sql.mjs` exact SQL verifies cashout idempotency/ack, timer continues when hidden, after due deadlines elapsed on reopen stamps are forfeited, and eventual finished zero reward when idle. This is separate from the native fixture and tests authoritative server path. Unlike a suspended non-timed arcade game, Letter Sort runs out of letter time while parked.
- Full screenshots and compact complete review montage saved locally in Downloads / Elfington Arcade Review - Letter Sort. No screenshot of generated or invented avatar data: the shell is a disposable dummy profile by design.

## Payout audit
Current score-v4 raw step 3500 per ticket / 350 per display point, then 10 points per ticket, six correct minimum. Three independent pace examples are estimates from exact scoring expressions (model in proofs); real browser and SQL evidence above. The unchanged 3500 step is comparatively low for casual players.
- Careful, 2600ms/attempt and wrong every 14: 39 correct, 5817 raw, 1 ticket in 109.2s (0.55/min).
- Steady, 1800ms/attempt and wrong every 24: 69 correct, 11739 raw, 3 tickets in 129.6s (1.39/min).
- Quick, 1100ms/attempt and wrong every 40: 117 correct, 21357 raw, 6 tickets in 132s (2.73/min).
- Optional 2500 step yields 2/4/8 tickets over those same runs (1.10/1.85/3.64 per minute); 2000 yields 2/5/10 (1.10/2.31/4.55 per minute). No payout change without Chip's approval.
