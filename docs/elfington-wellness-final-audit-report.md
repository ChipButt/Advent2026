# Elfington Wellness final sanity audit — 31 Dec 2026
Base `4f760ed5fcb65169e98357b213d6760cca055abf`; scoped patch candidate `5efbef4d2eb7c7379253eddc87667aa335f78eb4`, `/tmp/elfington-wellness-final-audit.patch`. No production DB mutation or deployment.

## Actual final fixes
- 31 recipe bases, 77 valid diet mappings: 15 meat/fish, 31 vegetarian and 31 vegan. Absent Meat/Fish no longer displayed. Original recipe ingredients/quantities, variants, safety wording and approved art unchanged.
- Durable own-competitor recipe cards; migrate old session-only ledger to localStorage. Explicit per-owner in-memory isolation on same-day switch in Kitchen and Gym.
- Authenticated read-only own verified recipe card RPC, with no session IDs, player IDs, trace, timestamp or reward mutation. `20261231011100_elfington_kitchen_owned_recipe_book.sql`, SHA256 `64038467caff784ee5d89d61c7933ba62b3134726bcbfdf0893eab1d5d0db09f`, git blob `1a557a15e5065afd643178ff2ca48fa05e249004`. Apply after 11090, before economy 190100. Local practice cards persist on their device; authoritative successfully completed recipe cards additionally sync across devices.
- After actual valid completed Kitchen/Gym/Sauna activity, preserve pending final proof transport if player immediately leaves the current screen. Incomplete activity still cancels normally.
- Willow's help now reflects approved UK-midnight Arcade boost and reception cooler. Intro recipe Start collecting sits below the scrollable content instead of below the visible compact screen.

## Evidence
- Existing Kitchen SQL all-variant replay/negative suite PASS (77 mappings, owner/session/recipe/geometry/trace, early finish, forgery, missed checkpoint, sequence, cancel, valid/invalid completion, daily dedup, base uniqueness).
- Actual 390×844 Vegan chicken-and-leek recipe completed in 32.946s; target counts 1,2,1,3,2,3, 1 missed and 8 wrong; server independently replayed 1,968 actual input frames and accepted 12/12. Actual 320×568 Meat/Fish variant completed 32.955s and independently accepted; immediate close of card did not discard receipt. Both selected resolution daily receipt once, same-day repeat rejected, A sees own and B sees none. Full reload with local card storage cleared restores verified book from the server. Completed recipe disabled in picker; card reopens saved variant and mandatory hot/sharp equipment safety dialog appears before save. No actual Photos permission or external share used.
- CTA geometry after pin: 390 y702.9–744.9, nav y750.5, details scroll ends y697.9; 320 y434–472, nav y475, details end y431. Both passed without overlap.
- Actual regular 200m treadmill workout completed and specifically selected stamina resolution awarded; general fitness remains incomplete (approved one physical workout / one resolution). Compact actual Gym/Sauna rooms reachable. Actual regular 60s sauna completed and server receipt awarded. Existing core Wellness SQL proof all three station cadences, 60s sauna, owner/dedup/forgery/kill switch passed.
- Hydration physical solver and curved ripple approval prior exact path, no new visual changes here.
- All final actual native regular/compact audit results had zero JS errors or missing Wellness/Kitchen assets.

## Commands
Use fresh disposable source checkout, prepare player runtime once with `node -e "require('./build-player-runtime.cjs').prepare()"`. Local PGlite + muted Chrome: `JANUARY_REAL_RPC=1 JANUARY_HYDRATION=1 ARCADE_AUDIT_VIEW=phone node tests/arcade/wellness-final-audit-native.mjs`, or `small` for 320×568. Optional `WELLNESS_CTA_ONLY=1`, `WELLNESS_ACTIVITY_ONLY=gym` or `sauna` for focused audits. Set `PLAYWRIGHT_MODULE`, `PGLITE_MODULE` and `CHROMIUM` paths to installed local tools. Synthetic accounts and fixture routes only.

No remaining serious Wellness blocker identified. External Photos app export/OS permission handoff not exercised; generated recipe card and safety dialog tested. Original real device sensors only simulated in local native browser.
- Additional same-day retained-frame synthetic owner-switch test PASS on compact: A and B had different valid locally saved recipe cards; switching to B returned only B's cottage-pie card, switching back to A returned only A's leek-pie card. No cross-owner UI leakage.
