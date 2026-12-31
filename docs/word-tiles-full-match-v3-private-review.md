# Word Tiles – full match, private candidate

Base: approved 23-game private baseline 6b0a7d6c560f3f37a55629385203244850ddfe5f. Board, rack, layout and three AI profiles are retained from the approved Word Tiles V7 review. New full-match challenge is version 3 with server-private and challenge pin `word-full-match-v3`; the existing transport validator remains compatible for v2 receipts and clients. Old short matches remain pinned and retain historical records. New full-match High Scores is one list of best eligible scores per player across difficulty, excludes incomparable historical short matches.

- No turn-count or timer. New starts have indefinite lifetime; native authoritative state/lease/checkpoint parking supports returning across sessions. Temporary single-turn validator input is discarded, not a persisted or displayed cap.
- Original bag and legal word validator, bonus squares and blank tiles remain. Ends immediately if bag empty and either rack empties, before any extra opponent action. Alternatively six consecutive scoreless turns across both sides ends match. Deduct unused rack values; when one side goes out, credit that side the other rack's value. Outcome uses adjusted scores.
- Same difficulty weighting (Easy 100%, Normal 120%, Hard 140%) and victory bonus, applied to adjusted points; three scoring turns and 25 final word points qualify. No idle payouts.
- Separate version-scoped idempotency ledger permits legal play beyond old 110-action bound. No other game gets the exception.
- Historical migrations 09200 and 09205 anchor compatibility preserves FourFold and both legacy Word/Block Fit validator exceptions. Full chronological chain verified.
- New weekly mode inherits existing exclusive uncapped 10:1 snowball reward, not tickets. Old balances/receipts retain original policy.

Private tests: `word-tiles-full-match-v3-sql.mjs` (historical, natural endings, actual three difficulty matches including uncapped featured Hard, resume after simulated 14h); `word-tiles-full-match-v3-safety.mjs` (idle zero, >110 legitimate action and idempotency, difficulty weighting, infinite lifetime); `word-tiles-full-match-v3-native.mjs` (native real server match, native guides, pending draft resume). No Workshop or production deployment.
