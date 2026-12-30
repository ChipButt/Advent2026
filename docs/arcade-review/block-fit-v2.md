# Private Block Fit arcade candidate

Stable game ID: `festive-blocks`. Arcade Machines rather than Table Games. A new pixel-bevel block atlas, 10×10 dark recessed board and fixed three-slot cabinet deck are independent of pose and progression. Use any order of the three pieces and drag onto legal grid cells; no rotation. Complete any row or column. Both axes are detected and cleared together before subsequent placement. Three used pieces refill the deterministic matched-week tray; the bank adds more complex shapes every 15 accepted placements, with a flexible slot throughout and no placement-based finish. The score remains 10 raw per occupied cell, 120 raw per cleared line and +80 raw per additional simultaneous line.

## Historical safety

New validator: `block-fit-endurance-v2`, existing `festive-blocks-v1` untouched. The server's existing action RPC validates all placements, derives next board, score, stage and tray; no client score is accepted. Old rounds retain their 60-placement limit and 2500 raw per ticket. New continuous action receipts use a private dedicated idempotency ledger; old ledger bounds remain unchanged. New matched-week challenges are isolated by validator. New version ends when none of the remaining pieces fit, on the server, and resumes from the authoritative saved state. New candidate payout: 1000 verified raw per ticket (10 display points). No live change.

## Balance

20 deterministic seeded trials per model; assumed weak 4s/action, steady 3s/action, strong 2.5s/action. This is a model, not human data. Based on actual identical tray generation and legal placement/clear rules:

| model | median moves | median raw score | median ticket rate | > 60 /20 | > 110 /20 |
|---|---:|---:|---:|---:|---:|
| weak | 26 | 870 | 0/min | 0 | 0 |
| steady | 116 | 8960 | 1.47/min | 20 | 12 |
| strong | 161 | 13240 | 1.93/min | 20 | 17 |

Median tickets accumulated by 2/5/10min: steady 2/7/8; strong 3/9/13 (old conversion: steady 0/2/3; strong 1/3/5). Four strong model runs survived the 360-move audit stopping criterion; that's an audit horizon, not a game rule. No ticket for idle, and low-skill actual games may finish with 0. Thoughtful pace makes the candidate conservative relative to twitch cabinets; do not lower further without review.

## Reproduction

`node tests/arcade/block-fit-v2-balance.mjs`
`PGLITE_MODULE=/path/to/pglite/dist/index.js node tests/arcade/block-fit-v2-endurance-sql.mjs`

Actual isolated SQL: legacy fixed round completed with 60 placements and original reward; V2 matched-week authoritative route exceeded 60, 111 and 231 placements with exact saved resume and idempotent retry, then genuinely no-fit terminal at 245 placements, stage 6, 21070 raw → 210pts/21 tickets. The deterministic tray test includes 20 seeds and validates exact server tray at each refill. Real touch gameplay at 390 and 320 through actual app entry and SQL RPC, actual rejected overlap, actual end: 390 44 placements / 7 line-clearing moves / 2200 raw → 22pts/2 tickets; 320 24 placements / 690 raw → 6pts/0. The final one-page guide was separately rendered and checked at both viewport sizes.

Deep actual 390 native route: 79 accepted touchscreen drags on a deterministic real matched challenge (seed audit:8 in disposable test DB), 20 line-clearing moves, stage 5 at 60/70, stage 6 at terminal, 4980 raw → 49 verified points / 4 tickets. Actual no-fit proved by server. This is separate from the 245-placement SQL action test. The exact actual action sequence was replayed via touchscreen to verify the smaller clear-notification badge doesn't overlap score or stage headings.

## Final fairness revision (private, after visual review)
The previous conversion was too harsh for a deliberate puzzle. Rather than reduce the common 10 points/ticket conversion, reward actual line clearing: 300 raw per line instead of 120, +80 additional simultaneous line, +600 raw once for the first line. Placements still earn 10 raw per cell. A board with no completed line has at most 90 occupied cells (900 raw, below 1 ticket); a first clear needs at least 10 occupied cells and grants at least 1,000 raw (one ticket), and all subsequent clears reward skill. Legacy v1 untouched.

20 seeded model runs per skill: weak median 26 moves, 1 line, 1,650 raw/1 ticket; steady 116 moves, 38 lines, 16,400 raw/16 tickets, 2.76 tickets/min; strong 158 moves, 54 lines, 22,790 raw/22 tickets, 3.50 tickets/min. Timing assumptions unchanged: 4s/3s/2.5s per move. Model not human play.

Actual private SQL: old 60-placement receipt 1 ticket unchanged; first clear at move 5 = 1,020 raw; valid resume/retry at 60/111/231; 245-move no-fit verified terminal 38,230 raw → 382 points / 38 tickets. Exact prior actual 79 touchscreen placement trace, unchanged board/route, now 9,180 raw → 91 points / 9 tickets (previously 49 points / 4 tickets). Native final guide and gameplay verified. No deployment.
