# Elflympics 2026 — approved release order

Calendar order approved 29 November 2026. Review each game before publishing. Workshop testing is isolated from production.

| Day | Game | Review |
|---:|---|---|
| 1 | North Pole Cookie Co. | Pending review |
| 2 | Jigsaw | Gameplay, scoring and intro approved; release integration pending |
| 3 | Tiny Ski Run | Pending review |
| 4 | Word Salad | Pending review |
| 5 | Santa Invaders | Pending review |
| 6 | Santa’s Potion Sort | Pending review |
| 7 | Snowy Sweets | Pending review |
| 8 | Workshop Watch | Pending review |
| 9 | North Pole Dash | Pending review |
| 10 | Ice Links | Pending review |
| 11 | Snowball Knockdown | Pending review |
| 12 | Festive Blocks | Pending review |
| 13 | Santa’s Sorting Shift | Pending review |
| 14 | FourFold | Pending review |
| 15 | Snowy Crossing | Pending review |
| 16 | Santa’s Arrow Escape | Pending review |
| 17 | Block Breaker | Pending review |
| 18 | Snow Shoveller | Pending review |
| 19 | Gift Bubble Shooter | Pending review |
| 20 | Santa’s Letter Sort | Pending review |
| 21 | Chimney Drop-In | Pending review |
| 22 | Santa’s Present Stack | Pending review |
| 23 | Shift In Maze | Pending review |
| 24 | Christmas Village Hunt | Pending review |

For each game: verify tutorial, mobile controls, gameplay, scoring, one official attempt per day, final score and standings, and error recovery. No technical scoring benchmarks in the player UI.

Christmas Eve: Christmas Village Hunt — review actual sleigh-loading objective with organiser. This is a proposed gameplay enhancement, not yet implemented.

Production schedule: run `supabase/approved-calendar-order.sql` only after verifying the dedicated production database and before attempts begin. The script refuses to reorder existing attempts and preserves publication flags by game. Review score directions for all events before publishing.
