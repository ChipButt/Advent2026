# Economy pilot extension — 31 Dec 2026 (private, not authorised for deployment)

Base `19ac5203fc54d73d8b4023fd98493e645db8cfb9` (seven provisional adjusted games). This extension adds six narrowly evidenced changes, total **13/28 adjusted**. No live writes, prices, constraints on daily earnings, or gameplay rules altered. All changes to score normalize verified raw result before award, pinned on new attempt in same existing false-by-default pilot column. The prior seven pilot formulas are unchanged. Raw trace, prior attempt, old balance/receipts untouched; new comparable leaderboard projection only. Existing approved mechanics and payout eligibility remain.

## Additional suggested adjustments

All observations here are actual deterministic legal synthetic replays or SQL actions; model cadence/mistake assumptions explicitly not observed average humans. One minute of a long match may still yield no claimable tickets. Unit checks: Garden Guard + Sorting + Meadow aliases 60Hz; Gnome Guard + Beach 20Hz; Cookie milliseconds; Mahjong server verified elapsed milliseconds; Block Fit and Syrup stateful moves.

| Game | Before → pilot | Actual or modeled outcomes |
|---|---|---|
| Block Fit | raw/1000 tickets → raw/700 | actual authoritative 119-placement terminal, 16,790 raw →239pt/23T. 20 steady seeds at assumed3 sec/placement: median348s, rate2.76→3.89; 8 strong at2.5 sec 3.50→4.94; 20 weaker at4s 0.58→1.03; median first clear21s steady, 88s weak. At60s earned-equivalent median2→3 (terminal still required). |
| Sorting Shift | raw/12000 → raw/9000 | actual replay 9164 ticks/60=152.73s, 99,324 raw →110pts/11T=4.32/min. Forty legal seed runs each: assumed weak 0.52→1.29, steady2.77→3.84, strong3.87→5.15 weighted/min. 2h exact solver 6,149,529 raw→683T/120min≈5.69, not hundreds/min. |
| Beach Cleaners | raw/1500 → raw/1200 | actual current two-pass 10-district ledger full campaign 37092 ticks/20=1854.6s; 147,902 raw →1232pts/123T=3.98/min, from3.17. First approved district 3617 ticks/20=180.85s; raw11,752 ->9T=2.99/min instead of7=2.32, legal boundary. Replaying first district is less lucrative than sustained. Upgrade coin economy untouched. |
| Mahjong | old floor50,max100,−10/30s → floor80,max100,−5/30s | matched exact standard 36-tile legal completion, 245s old active pin 50pts/5T, fresh80pts/8T (1.96/min). Fast 25s new still100/10 (same as original; no higher fast farming reward). Modeled 120s successful clear 8T=4/min; no reward failed/deadlock/abandon. No arbitrary timer. |
| Syrup Sort | verified accumulated raw points ×1.25 (raw/8 vs /10 tickets) | five actual legal boards total73raw→91points/9T vs7; first six-pour board remains one ticket (raw10→12pts). Solver route 26 boards604 pours raw1050, modeled steady cadence3s+puzzle7s =>3.16→3.94/min; fast 1.5s+2s =>6.58→8.2/min, slow5s+10s=>1.92→2.40. Early first steady ~2.4/min and fast5.45/min, unchanged. Later effort remains better return than restart. Paid undo and raw ledger unchanged. In-game total, boundary award delta, ticket preview and saved boundary restore now use same normalized display as settlement. |
| Garden Guard | first 350 raw = 10pts (old rate), then raw incremental divisor450 rather than350 | 90 legal simulated runs, visible moving-target approximation with reaction/aim noise: weighted weak3.29→2.66, steady5.35→4.18, strong6.74→5.38. Verified full actual golden 4527 ticks/60=75.45s, raw4415 →100points/10T≈7.95/min vs12T=9.54. Preserve original 360-raw first wave=10pts/1T, no free payout below valid objective. Early clear best repeat floor6/min including existing 10s start-to-start gate; no additional bonus for restarting. |

## Explicitly retain remaining 15 games pending stronger evidence

| Game | Why unchanged (not a claim perfectly calibrated) |
|---|---|
| Gnome Guard | **Corrected native HZ=20**, not 60: three full genuine expert goldens 53/663.5s=4.79, 36/524.7s=4.12, 95/1030.2s=5.53/min. First completed track12T in130–140s (~5.13–5.53); two tracks ~4.84–5.17; no extreme early-repeat advantage. **Earlier 12–14/min estimate was wrong**, superseded by exact native timings. |
| Meadow Hop | Actual HZ=60, long expert fixture ~7.8/min, fast 35.32s6T; new 60×3 legal visible-lane models (reaction/mistake assumptions; no future RNG) weighted weak .33, steady1.34, strong2.61/min on current divisor80. Reducing to120 makes steady .36/min, disfavours ordinary candidates. Keep current until real players establish where between model and expert they lie. |
| Block Breaker | first stage solver1T/9.72s incl10s start gate ≤6/min, master 75T/389.7s≈11.5/min (verified 60Hz). Potential mature bonus inflation, not credible typical human rate. Additional matched ordinary/strong visible-paddle sample before reduction; don't remove first-stage reward. |
| Tunnel Drop | exact 60Hz legal strong 16T/183.9s=5.22/min, idle zero. Baseline close. |
| Village Hunt | exact 25Hz stage7T/71.6s=5.87 solver. Ordinary likely slower, stage-only cashout. |
| FourFold | Actual legal 3 boards6T; modeled 20–60s/board gives 2–6/min. Mixed cipher/word/crossword differs, need human separate subgame estimates. |
| Crystal Burst | 60Hz 60s prefix3T,120s8T, but valid early boundary may yield zero despite long completion; native human difficulty and first-stage bonus distribution could warrant fix. Do not increase every reward based on one unusually slow solver. |
| Ice Links | Actual 33 moves/2 boards4T; modeled 60–120s gives 2–4/min; modest shortfall plausible, need genuine ordinary puzzle duration. |
| Parcel Line | Exact fixed60Hz 226.6s/20T=5.30 from legal random movement replay, idle zero. Weak and strong cohorts needed to change nonlinear progression. |
| Arrow Escape | Actual 28 moves/2 boards3T; modeled38–80s gives2.25–4.74. |
| Knockdown Carnival | verified HZ=60, legal solver5T/40.45s=7.42/min; model aiming and failed throws not known. Native human pace likely reduces this substantially. |
| Snowy Sweets | legal hint solver 12 seeds at 3sec/move: 10/12 reached first boundary 5–6T in60s, 2/12 zero, weighted~4.4. Keep. |
| Garden Plots | actual 3 boards8T, model120–210sec =>2.3–4/min; first board1T25–40sec. Different player experience not yet established. |
| Frostpeak | exact60Hz weak1/26.65s=2.25, expert54/302.6s=10.7. Strong skill gradient. Avoid penalizing weaker players based solely on expert trace. |
| Word Salad | legal full six words4T typical synthetic, 60–120s model =>2–4/min. Fast maximum5T, genuine human speed needed. |

## Reproduce
`PGLITE_MODULE=/path/to/@electric-sql/pglite/dist/index.js node tests/arcade/economy-pilot-v1-extension-sql.mjs`: full January chain, previous pilot then extension. Exact past receipts/wallets unchanged; old active Mahjong completion pinned; real verified complete Mahjong, Block Fit, Sorting, Garden Guard, Syrup and Beach via authorized equivalent fixture actions/Edge plus SQL, and zero score remains zero. Catalogue lists all 13 pilot policies. Existing first-pilot test covers all resolution tiers and weekly exclusive currency; same central settlement untouched here.
`node tests/arcade/economy-pilot-v1-display.mjs` verifies exact display adapter and old/new normalized scores, extension slopes and original starts. Additional independent model paths: `economy-block-fit-paced-model.mjs`, `economy-crossing-paced-model.mjs`, `economy-garden-paced-model.mjs`, `economy-sorting-paced-model.mjs`, `economy-stage-rate-model.mjs` (Gnome HZ and Syrup first/long).

**No launch or full fairness claim.** User must accept target, particularly high 10× effects at actual current cheap shop prices. Use aggregate real matched Workshop / subsequent voluntary gameplay analysis for 15 unchanged games rather than pretending models are human median. Keep visual approved revisions and no price changes.
