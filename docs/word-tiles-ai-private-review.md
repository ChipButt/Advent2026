# Word Tiles — ranked computer match, private candidate

Exact approved 13-game baseline ade6cfd80a1fce94110e19279e964d645556bece.
Word Tiles only: carry forward deterministic invalid-word-edit recovery and
approved compact premium table controls, and add real computer games.
No deployment or live wallet writes.

## Rules and integrity

- Server creates one randomly shuffled standard 100-letter bag and deals seven
  to each side, continuing to draw from that shared bag. The player moves first.
  Each side receives ten turns, ending earlier only if the bag and a rack are
  empty. Simplified arcade match: tile scores, unused premium squares and the
  seven-tile +50 bonus determine the winner; no extra end-of-rack deductions.
  Pass/exchange each consume a turn. Invalid placement or word consumes none.
- Difficulty is selected before Start: Easy ordinary vocabulary, length <=4,
  targets 10 tile pts per move; Normal same everyday vocabulary, length <=6,
  targets 22; Hard all authoritative dictionary words length <=8, strongest
  legal move from a bounded anchor search (not exhaustive/perfect).
- Everyday vocabulary is a handcrafted list of 3481 ordinary base words plus
  available common inflections intersected with the existing ENABLE public
  domain dictionary with 40 British variants. All moves and crosswords are
  validated against that same authoritative dictionary; no rack advantage,
  different tiles, hidden bonus squares or illegal moves.
- Computer choice uses its own rack and public board; hidden bag contents do
  not determine the preferred score, only whether exchange is possible. Both
  moves commit in one authoritative SQL action under the existing actor lock.
  The private CPU rack is never exposed in start/resume/action response.
- New validator word-tiles-ai-v2. Existing solo validator, rows, active
  attempts, old scores and reward settlements are not rewritten. New
  difficulty leaderboards and receipt bests are isolated from solo scores,
  and from each other. A fresh fair bag per match rather than a memorisable
  fixed draw; normal inherent random draw variation remains.
- Ticket proposal is based solely on earned player tile points, plus a win
  bonus of 15/30/45 tile pts (Easy/Normal/Hard). 40 tile pts -> 10 Arcade pts ->
  1 ticket; exact existing integer floor, no score from idle runs, requires
  at least 3 scored turns and 25 player tile points before any award. No
  reward on incomplete or expired sessions. No new reward or deployment
  outside this private candidate.
- This is server-authoritative, not cheatproof: an external solver can play
  legal moves efficiently, as can a strong human. No real human win-rate or
  duration estimate from these small automated simulations.

## Evidence

Four matched seeds, mid-skill common-word legal solver versus the real AI:
Easy wins 4/4, average player 168.5 vs CPU 88.75; Normal wins 1/4, average
player 176.75 versus CPU 170.25; Hard wins 0/4, average player 167 versus CPU
270. This is a small simulation, not human playtesting. Separate stronger
legal solver native full matches demonstrated wins and losses, correct wallet
receipts and visible score. Native compact board 303/314; regular 370/384;
desktop 706px of 1268 (height-constrained with controls to the right).
Actual invalid dictionary edits, lost first response with same UUID retry,
real durable park/resume with pending tile and same board/racks/scores, all
ten legal turns, genuine end and once-only receipt.
Completed legacy solo receipt before and after migration unchanged 22pts/2
tickets, old active match finished at same 22/2. New leaderboards empty of
old solo rows. Wrong actor, forged finish and expiry rejected. Two-blank
Hard anchored search on midgame board ~1.3s in disposable PGlite fixture.

Final 9-panel user-facing montage includes three actual native compact matches
using the moderate everyday-word player solver. Easy 160–89 win, 43 Arcade pts
and 4 tickets; Normal 146–159 loss, 36 pts and 3 tickets; Hard 139–219 loss,
34 pts and 3 tickets. Strong automated solver proves ceiling is higher:
Easy 472–100 win, 121 pts/12 tickets; Normal 307–169 win, 84 pts/8 tickets;
Hard 400–285 win, 111 pts/11 tickets. Neither set represents measured human
rates. The exact full resolution montage and individual screen captures are
preserved locally. All other 27 game catalog descriptors are unchanged
before/after the new validator migration.
