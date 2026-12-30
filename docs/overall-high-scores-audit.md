# Arcade selectable difficulty / round audit

Private baseline a70136330c4be274f8d506e66726832b3d9dedbd. SQL catalog evaluated on complete chronological migration chain (28 active games). No payout or engine changes; no production deployment.

## Selected difficulties / equivalent seeded rounds

| Game | Actual choice | Current points basis | Action |
|---|---|---|---|
| Word Tiles | Easy / Normal / Hard computer opponent (pending candidate) | Earned tile points; difficulty-weighted authoritative policy being separately corrected. | One board across modern compatible difficulty results, separate agent implementation. |
| Jigsaw | 9 / 16 / 25 / 36 / 49 / 64 pieces, picture independent | 20 / 40 / 60 / 90 / 120 / 160 pts, valid complete only. No time. | One overall board for table-v3; equal scores tie; no score or puzzle progression change. |
| Fleet Battle | Three same-rule seeded rounds, 10x10 and 5 ships each | Completed win shots; benchmark 75, normalized lower-is-better points. No AI difficulty selection. | One Play; existing server chooses next equivalent board and pins it; overall compatible score with fewest shots tie. |
| Shifting Maze | Three seeded 7x7 maps, 3 relics, 40 turns; hidden legacy difficulty controls not ranked | Completed maze turns; benchmark 24; same score basis. | One Play; server-pinned board; overall, fewer turns tie. |
| Mahjong | Three same 36-tile boards | Mahjong-clear-v2 50–100 points on completion, time bonus. | Shared overall read API, modern only; previous server wall-time tie retained; separate Mahjong agent handles single Play. |
| Word Salad | Three authored six-word boards (not selectable difficulty) | 4–9 per word based on time between discoveries; 24–54 total. | One Play; server-pinned board; one board for word-speed-v2, wall-time tie. |

## Other 22 (no selected difficulty in production-candidate catalog)

Block Breaker, Tunnel Drop, Village Dash, Syrup Sort, Village Hunt, Block Fit, FourFold, Crystal Burst, Ice Links, Cookie Creation, Parcel Line, Garden Guard (Invaders ID), Letter Sort, Arrow Escape, Sorting Shift, Beach Cleaners/Snow Shoveller, Knockdown, Meadow Hop/Snowy Crossing, Bakery/Snowy Sweets, Garden Plots, Frostpeak/Ski Run, Gnome Guard/Workshop Watch.

These are continuous/progression games; stages naturally improve run score, not a player-chosen difficulty. FourFold retains historical fixed-level count helper (5) solely for old receipts, but live catalog's indexed_game false and native hub never offers those rounds. Pending visual candidates remain isolated and not integrated by this patch.

## Security and continuity

`20261230009332_elfington_overall_table_scores.sql` introduces a read-only aggregate that considers only modern current game-specific compatible validated finished fixed-level attempts, one best per active competitor, common points DESC, existing natural result tie comparator (fewest shots/turns, or server wall time for timed word/mahjong), completion order as stable row order only. Jigsaw uses no timer, preserves equal rank. Unknown game fails closed, auth only access. Existing per-round RPCs/records/receipts/history remain intact. Native starts for equivalent rounds no longer offer or send a chosen level on a fresh attempt; existing server default next uncompleted equivalent round, then first round, selects the pinned board; locally saved attempts retain the exact server level for resume validation, no reset or reissue. Mahjong's independent rotation policy is separate. No reward conversion changes.

Tests `tests/arcade/overall-table-scores-sql.mjs`: disposable full SQL authority, actual 9/64/36-piece completions across players yield 20/160/90 and exact duplicate save receipt; 3 actual Word Salad six-word solves using two different selected server boards; isolated read fixture for Fleet, Maze and Mahjong verifies one best/player and tie ordering, auth, old per-round board remains intact, aggregate calls do not alter wallets, attempts or receipts.
