# Arcade server validation and economic safety

## Scope

This feature is isolated from Elflympics 2026 official scores, attempts and standings. Opening is evaluated in Postgres (1 January 2027, midnight UK time), not the device clock. Workshop requires two private operator-controlled preview switches. The existing Ticket wallet is credited via its idempotent winter ledger; weekly Snowball supply is credited separately. No existing balance, race attempt or historical result is migrated or rewritten.

| Game | Ranked challenge | Server checks | Board order |
|---|---|---|---|
| Mahjong | One 36-tile classic board | 18 legal pairs, open sides, no covered tiles, exact matches and full clear | Fastest server elapsed time |
| Star Battle | One 7×7 puzzle | Seven stars, unique row, column, region, no adjacency | Fastest server elapsed time |
| Potion Sort | One four-colour native order | Every legal maximal pour, capacity, complete homogeneous bottles | Fastest server elapsed time |
| Ice Links | One medium 15-island, 18-edge puzzle | Every bridge value, cross constraints, all island degree counts, one connected graph | Fastest server elapsed time |
| Arrow Escape | One 20-arrow native board | Every arrow ID precisely once, each exit ray unobstructed when removed | Fastest server elapsed time |
| Festive Blocks | Native 10×10 board, 60 placements or no legal fit | Server tray issuance, exact non-overlap fit, simultaneous row/column clear and native scoring | Most points; meaningful completed run only |
| Shift in Maze | Solo native 7×7 tile puzzle, three treasures then return home | Exact spare rotation, legal odd row/column shift, pawn wrap, mutual-openings BFS, ordered relic collection, home finish | Fewest complete turns |
| FourFold | Four native hidden groups and one cipher seal | Server cipher check, exact group matches, near-match feedback, mistakes and partial score | Most points; reward full clear only |
| Word Salad | One native 16-letter theme puzzle (six words) | Every adjacent unique-cell path, hidden server targets, no repeat answers, all six words found | Fastest server elapsed time |
| Fleet Battle | Ranked vs server CPU | Server hidden fleet, exact legal setup and one unique shot per turn, CPU reacts to observed shots only, server win | Fewest shots in a victorious game |
| Word Tiles | Ranked 10-turn solo score trial | Server bag and rack, valid word dictionary, tile ownership, board connectivity/no gaps, premium squares and bingo scoring | Most points |

Other client-score games remain playable as practice; no public ranked result or Ticket payout until their actual game validators and adapters are independently tested. Local/online multiplayer remains practice; trusted ranked matches require both authenticated players in authoritative shared state, resistance to disconnect abuse and collusion. We do not describe client-only games as secure or human-proof.

## Abuse boundaries

- Authenticated actor is the existing PIN/session/moderation-checked competitor. Actor never comes from a client field. Private RLS tables and helper functions have no grants to anon/authenticated. Only reviewed RPCs are callable.
- Server owns attempt UUID, game, challenge, start/expiry, validator version, reward kind and amount. One active attempt, 10-second start cooldown, 60 starts per UK day; free practice remains unlimited.
- Trace submissions are bounded, validated fully; no client score or elapsed time. Minimum plausible elapsed time and two-hour expiry. Eight invalid submissions terminate an attempt. A proof can be computed by software; no browser-based system can prove a human actually played. Do not award faster times more Tickets. 
- Authoritative action games keep hidden fleet/bag in private server rows. Request UUID plus hash makes retries idempotent; same action key cannot be rebound. One actor lock serializes actions, completion and existing wallet/ammo changes. 200ms action cooldown and bounded number of actions. Resume returns only public current state and acknowledged sequence.
- Valid clears grant up to 2 rewards subject to 10 total Tickets and 10 separate Snowballs per UK day (not per game). Fleet requires a win; Word Tiles requires at least 25 points and three legal scored turns. Valid completed scores still appear on boards after reward caps. Weekly operator schedule changes reward type for exactly one validated game; empty schedule never credits Snowballs, cross-week claims cannot earn Snowballs. No lottery, prizes of cash value, or reward multiplier for a leaderboard position.
- Replay after lost network response returns existing receipt and cannot pay again. User cannot choose payout, opponent or future tiles. Bots and mathematical solvers can still solve authentic puzzles or automate legal actions, so abuse exposure is bounded financially. Do not claim impossible-to-cheat.
- Fleet, Word Tiles, Word Salad, FourFold, Festive Blocks, Shift in Maze, Ice Links and Arrow Escape validators are initially disabled in catalog pending UI integration approval. Only enable after actual browser and API fixture tests pass. No migrations may be applied to LIVE until approved.

## Operational notes

Private Arcade receipts and compact action hashes preserve audit/idempotence. Monitor growth of attempt/challenge/trace and action receipt tables; any future retention policy must preserve score and wallet receipt integrity. For current free tiers, do not enable additional infrastructure or billing.
