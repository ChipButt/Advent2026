# Matched-week ranked Arcade fairness (private candidate)
Source baseline b848ac429db13663d1438e682b2905bf97c06685. No live migration, historical Elflympics results or old pinned Arcade receipts rewritten. Keep score→Ticket at one Ticket per 10 whole points, no new payout cap.
## Evidence
The exact ranked Syrup Sort adapter is one board, not the historical multi-level event. Its 10 server templates have BFS minimum legal maximal pours **8,11,12,10,10,12,10,12,9,9**; colour/bottle permutations do not change the optimum. V4 paid by elapsed time, penalizing different minimum work. New perfect clear = 20 points (2 Tickets) regardless board or speed, each excess pour −1 point, floor 10 on a validated full clear. Actual move count, minimum and elapsed are retained as separate stats; no time tie-break for equal points. The old six-stage 98k/104k report concerns legacy presentation, not ranked receipts, and is not rewritten.
Ranked Fourfold is Caesar rotating-alphabet seal plus four hidden semantic groups, not the old mixed crossword/Wordle minigames. Its V4 score multiplied by elapsed. New perfect = 16 points irrespective time, same existing error penalty and eligibility, shared weekly exact words/cipher. Raw time-weighted diagnostic retained; equal points tie. 
## All 28 audited
| Cabinet | Actual variable opportunity/rule | Matched fix |
|---|---|---|
| Village Dash | seeded lane hazard counts, gifts and spawn gaps; score distance+gifts | shared weekly replay seed |
| Chimney Drop-In | seeded hazards/bonus route; identical golden trace terminates differently | shared seed |
| Present Stack | seeded falling parcel stream; scores differ by placements/lines and termination | shared seed |
| Snowball Defence | seeded enemy shooter choice, wave progress determines points | shared seed |
| Ice Breaker | random weighted power-up, bounce launch angle; exact input score 200–2600 | shared seed |
| Snowy Crossing | random obstacle counts, speed, widths and lane changes; accepted exact trace 37–52 | shared seed |
| Frostpeak Downhill | seeded course segments/gate locations; same trace can crash earlier | shared seed |
| Bubble Shooter | random color patches/next color, variable shot bonus and time | shared seed |
| Sorting Shift | seeded parcel order and deadlines; golden trace invalid other seed | shared seed |
| Snow Vacuum | density phase seed changes clearance and points; trace 391–402 before early-end rejection | shared seed |
| Christmas Village Hunt | six distinct maps/parcel/cottage placements, movement differs; trace 0–267 before early-end rejection | shared seed |
| Workshop Watch | route order, placement/track efficiency; exact trace 119–136 before early-end rejection | shared seed |
| Cookie Creation | recipe stream varies frost/decor skill and opportunities; exact trace 46–200 | shared seed |
| Snowball Knockdown | can geometry and trajectory vary; shot/time score includes variable opportunities | shared seed |
| Snowy Sweets | seeded goal config, initial board and refill; identical move trace illegal on other seeds | shared seed |
| Word Tiles | shuffled initial bag + random exchange reshuffle | shared bag + deterministic exchange shuffle |
| Letter Sort | random zone/recipient/address at every issue; route and speed influence points | shared deterministic letter stream per turn/level |
| Block Fit | random tray shapes and refill opportunities | shared initial and deterministic tray stream |
| Mahjong | randomly generated pair exposure/branching, identical 18 pairs but speed opportunity differs | same starting board each week |
| Star Battle | three structurally different region templates, random labels | same board each week |
| Syrup Sort | 8–12 exact minimum pours, raw time | same board + optimum-excess normalized scoring |
| Ice Links | randomly selected topology, time based | same topology |
| Arrow Escape | random dependency layout, time based | same layout |
| Shift in Maze | random board/relic locations, fewer-turn score | same layout (no unsupported claim proof length is optimal) |
| Jigsaw | random picture and shuffle; same 36 pieces but recognizability differs | same image/shuffle, fresh per-attempt identity tokens |
| Word Salad | template/word positions vary, elapsed score | same board and words |
| Fourfold | semantic groups/cipher word length and elapsed multiplier | same groups/seal, no time score penalty for a perfect solve |
| Fleet Battle | random enemy coordinates + random CPU tie selection, fewer-shot score | shared hidden fleet + deterministic CPU tie stream |
All replay evidence uses exact verified fixture inputs from the actual engines across alternative seeds; failure/score variance is evidence of different opportunity, not a claim that identical input is an optimal human strategy on each board. The replay engine still verifies the real pinned seed.
## Explicit fairness design
One server-owned initial challenge per cabinet, validator and UK week (global, not per-player). Both players and replays/abandon within week use the same course. Future action draw seed stays private and deterministic by logical turn, bag order, or tray index. Ranked leaderboard shows only current week's comparable challenge, old rows retained. Jigsaw proof tokens remain attempt-specific. Shared weekly puzzle can be learned/replayed; that is a transparent tradeoff for equal opportunity and unlimited verified play. No payout cap imposed; repeated legal completions retain approved 10pt→1 Ticket rule. A future distinct unranked random practice mode should remain independent, and does not earn tickets.

## Follow-on indexed sequence (private only)

The first static-week CI exposed repeatable pay: optimal Syrup Sort at 10 pours earned 2 Tickets every verified 15 seconds (7.96/min fixture-paced), Four Connect Words 1 Ticket every 12 seconds (4.97/min), Jigsaw 4.78/min, Mahjong 3.98/min, Star Battle 4.97/min, Arrow Escape 3.98/min, Word Salad 4.97/min, Fleet 5.95/min (fixture knows hidden ships). Measured endurance replays gave 0.33–4.08/min except Bubble 6/min with 10s start cooldown. Those are server-accepted minima/known replays, not human averages or absolute maxima. Immediate quit/restart rejected and paced aborts earn zero.

14 memorisable validators now use a server-owned shared challenge sequence: Syrup Sort, Four Connect Words, Mahjong, Star Battle, Arrow Escape, Ice Links, Shift in Maze, Jigsaw, Word Salad, Fleet Battle, Word Tiles, Festive Blocks, Letter Sort, Sweets. Other 14 replay/endurance games keep shared weekly course. The board for index N is materialized once under a game/week/index advisory lock; subsequent owners have identical opportunity. The same actor lock serializes eligibility/completion, progression row and wallet receipt in one transaction; unique owner/game/validator/week/index and attempt ID guarantee one advancement. Abandon, expiry, lost or ineligible terminal result never advances. Valid completed challenge (even score <10 with zero Tickets) advances. Word Tiles requires ≥3 plays and native score ≥25; Blocks ≥10 placements, native ≥500, elapsed ≥ minimum; Letter Sort ≥6 correct and native ≥600; Fleet victory; Word Salad all six words + minimum; Fourfold all four + unlocked + minimum; seven trace puzzles require exact solved trace/minimum; Sweets 24 verified moves. Ineligible completion uses existing zero payout; no arbitrary new cap, no new fee, no historical wallet/receipt rewrite. Failed indexed Fourfold hides unsolved-group answers to prevent deliberate loss/reveal/retry.

Scoreboards show the owner's latest completed index (Challenge 1 before completion), only matching completed index, count completed this week and next challenge clearly separated from points. Prior week stays historical; attempts begun before week change finish into pinned index/week, not current. Old static pending receipts keep their original reward policy and do not advance new sequence. Practice remains randomized. All sequences can continue without a game-count cap. Recent exact fingerprints are avoided where available; finite templates can eventually recur (e.g. 24 Shift Maze underlying layouts); solved-board collaboration, solver bots and repeat skill are not impossible. No claim bot-proof or universally equal tickets-per-human-minute. Server private cache/sequence and ACL are not a client-side seed or answer assumption.

Deletion compatibility: indexed progress belongs to the owner (owner deletion cascades it). If an administrator removes only a server-owned attempt, the consumed challenge index remains recorded with a null attempt reference; it cannot be rewarded again solely because the attempt was deleted. The removed attempt naturally leaves leaderboard results and its existing receipt follows the existing cascade. No client role has deletion access to the new tables.
