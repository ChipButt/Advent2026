# Arcade Ticket policy score-v3 — isolated candidate

New ranked runs earn one Ticket for each complete game-specific score threshold. The card policy summary is exactly “1 Ticket per X points.” No new reward-time allowance, flat grant, daily ordinary Ticket cap, per-run ticket cap, client score, or client duration gate. Completion is determined by existing pinned native engine/authoritative SQL validators, not by a user-supplied score. Existing game/actor lock, one active session, ten-second anti-spam start cadence, real terminal verification, score/tick/action bounds, session validation, origin restrictions, idempotent receipt, weekly ten-Snowball daily cap, and absolute wallet bound are unchanged. A pure no-input replay cannot earn Tickets even if the automatic engine produced score. The three engines with early manual finish remain abandoned on v3, not leaderboard entries or awards.

## How points work
- Native score games: accepted game score = reward points, payout = integer floor(reward points / score_step). No additional points for waiting. Existing validator eligibility remains; a score from an invalid or non-qualifying play does not authorize Tickets.
- Timed/turn-based/shot-based ranks: reward points are shown separately from unchanged native leaderboard units. For a verified eligible clear/win, normalized points = floor(scale × benchmark / (benchmark + verified ranking score)). A smaller valid time/turn/shot score increases reward points. Threshold is 100, no flat clear payment or extra elapsed gate: very slow/inefficient valid clears can earn zero. Existing credible minimum completion and complete legal trace enforced. points_basis, benchmark, points_scale, points_description are explicit catalog metadata; reward_points is saved at settlement and returned in the verified receipt. Existing V1/V2 attempts and receipts preserve their original policies, reward_points null for them.
- A policy change after launch must be a separately versioned policy pinned at attempt start, not retroactively edit old payouts. All old official Elflympics standings/scores untouched.

## 28 initial rates
These are calibrated starting values, not a claim of complete human performance balance. No actual ranked Arcade player distribution was available; earlier official event results provide contextual ranges only because duration/difficulty/score units can differ. Synthetic replays below are actual native/authoritative engine outputs, not normal human timings or performance forecasts.

| Game | Points per Ticket | Basis | Actual/synthetic test example |
|---|---:|---|---|
| Arrow Escape | 100 | Normalized time (scale 200, benchmark 180 seconds) | 62s scripted full clear → 148 reward points, 1 (~1.0/min). |
| Battleships | 100 | Normalized shots (scale 200, benchmark 75) | 17-shot fixture win → 163 reward points, 1; actual human time unknown. |
| Block Breaker | 600 | Native verified score | 2,600 in 160s → 4 Tickets, 1.50/min (start cooldown considered). |
| Bubble Shooter | 10,000 | Native verified score | 10,039 in 8.75s → 1 Ticket, 6.00/min (start cooldown considered). |
| Chimney Drop-In | 3,000 | Native verified score | 11,534 in 44.17s → 3 Tickets, 4.08/min (start cooldown considered). |
| Christmas Dash | 2,500 | Native verified score | 18,774 in 120s → 7 Tickets, 3.50/min (start cooldown considered). |
| Festive Blocks | 2,500 | Native verified score | Twelve real legal reducer samples: weaker 500–1,320 → 0; greedy 2,900–4,110 → 1; actual human time unknown. |
| Fourfold | 25,000 | Native verified score | 38,419 native points on scripted completion ~62s → 1 (~0.97/min). |
| Ice Links | 100 | Normalized time (scale 300, benchmark 300 seconds) | 122s scripted full clear → 213 reward points, 2 (~0.98/min). |
| Invaders | 350 | Native verified score | 860 in 72.52s → 2 Tickets, 1.65/min (start cooldown considered). |
| Jigsaw | 100 | Normalized time (scale 300, benchmark 180 seconds) | 32s scripted full clear → 254 reward points, 2 (~3.75/min). |
| Letter Sort | 3,500 | Native verified score | 930 six correct + three timeouts → 0; 5,640 full 30 correct → 1 (scripted action times, not human timing). |
| Mahjong Solitaire | 100 | Normalized time (scale 200, benchmark 180 seconds) | 32s scripted full clear → ~169 reward points, 1 (~1.9/min). |
| Pizzeria | 200 | Native verified score | 200 in 180s → 1 Ticket, 0.33/min (start cooldown considered). |
| Potion Sort | 100 | Normalized time (scale 200, benchmark 180 seconds) | 92s scripted full clear → 132 reward points, 1 (~0.65/min). |
| Present Stack | 2,500 | Native verified score | 24 paired actual terminals: sustained 3,600–8,100 in 120s → 1–3 tickets, 0.5–1.5/min; every paired early natural loss ≤ its sustained pace. |
| Shift in Maze | 100 | Normalized turns (scale 200, benchmark 24) | 6-turn proven template clear → 160 reward points, 1; 24-turn benchmark = 100; actual human time unknown. |
| Ski Run | 250 | Native verified score | 916 in 44.08s → 3 Tickets, 4.08/min (start cooldown considered). |
| Snow Shoveller | 1,500 | Native verified score | 1,608 in 180s after legitimate helper work → 1, 0.33/min; 400 early finish → 0. |
| Snowball Knockdown | 3,000 | Native verified score | 400 in 2.9s → 0 Tickets, 0.00/min (start cooldown considered). |
| Snowy Crossing | 80 | Native verified score | 52 in 5.72s → 0 Tickets, 0.00/min (start cooldown considered). |
| Snowy Sweets | 9,000 | Native verified score | 9,685 in 6s → 1 Ticket, 6.00/min (start cooldown considered). |
| Sorting Shift | 12,000 | Native verified score | 85,117 in 120s → 7 Tickets, 3.50/min (start cooldown considered). |
| Star Battle | 100 | Normalized time (scale 200, benchmark 180 seconds) | 62s scripted full clear → 148 reward points, 1 (~1.0/min). |
| Village Hunt | 500 | Native verified score | 417 after one verified delivery then terminal at 240s → 0; 267 early finish → 0. |
| Word Salad | 100 | Normalized time (scale 200, benchmark 180 seconds) | 62s scripted full clear → 148 reward points, 1 (~1.0/min). |
| Word Tiles | 80 | Native verified score | Six valid ten-turn synthetic scores 64,73,82,127,147,182 → 0,0,1,1,1,2; actual human time unknown. |
| Workshop Watch | 200 | Native verified score | 327 natural loss at 60.8s → 1, 0.99/min; 119 early finish → 0. |

## Anti-cheese and limits
For equal aggregate eligible native scores, floor((a+b)/q) ≥ floor(a/q)+floor(b/q). All 19 native score policies passed 1,000 segmentation cases each. Restarting can still change the quality/score of play; compare actual engine traces, not arithmetic alone. For Stack, 12 continuous legal active trials versus 12 same-seed intentional natural-loss-after-first-line strategies: 2,500 step gave no restart pace inversion, while 2,000 gave one inversion and 1,500 gave three. The sample has real successful pushes (3–35), but is automated, not human. Neutral 64-seed probes for Dash, Chimney, Stack and Ski saw max passive raw scores 2,359, 4,577, 5,100, 59 respectively; actual maximum-score no-input replays earn zero. Genuine progress earned by helper/tower placement is not treated as idle. An automated legal solver can still outperform people. Word Tiles 80 is a provisional compromise: at 60, the six synthetic scores would award 1,1,1,2,2,3; at 80, 0,0,1,1,1,2; at 100, 0,0,0,1,1,1. The tested maximum two Tickets per ten-turn solved trial could be repeated faster by automation than humans; monitor real usage to tune future version, do not quietly cap rewards or claim impossible exploitation. No claim of exact economic parity across all future seeds/skills.

## Reproducible proof
Install pinned PGlite 0.6.4, run node tests/arcade/score-ticket-policy-v3.mjs; also existing node tests/arcade/performance-ticket-policy-v2.mjs and node tests/arcade/replay-dispatch.mjs.
The V3 test uses disposable in-process PostgreSQL with exact migrations, all 28 game terminal/completion paths (15 native replays, 13 actual puzzle/action reducers; three early endings independently verified as abandoned and tested again with natural terminal progress), 24 Stack receipts, six legitimate ten-turn Word Tiles trials, high score mailroom trial, exact lower-is-better conversion, old V1/V2 release parity, invalid/abandon/replay idempotence, 19,000 segmentation cases, and authorization boundaries. No real wallets, accounts, scores, notifications, deployments or schema changes. Keep this migration private until parent integration reviews display, exact service migration order and free-tier resource constraints.
