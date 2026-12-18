# December 15 release checklist

Updated 2026-12-15 05:00 UTC. Candidate inspected: `7b985a1a862bd80d50bc482a277f1f3f4462240e` (both workshop-next and release/elflympics-dec15-preflight at inspection). **Not approved for Live.**

## Evidence
- [x] Read-only Live compatibility check: latest migration 20261213183438; begin_elf_race(integer) MD5 d0991f972c0a384727b9539f8e4a86e4; Village schema, Humbug table and release observations table absent. All match the ordered migration guard.
- [x] Ordered SQL inspected: 31 labelled Workshop migration sections; explicit approval setting, baseline guard, single outer transaction, preservation fingerprints and final verification. Static inspection only, not execution evidence.
- [x] Workshop Humbug inbox checked; no unseen reports.
- [ ] Execute exact ordered SQL on free disposable sanitized baseline, prove rollback and preservation with synthetic nonempty fixtures. Do not copy production rows, secrets or answer banks. No paid branch.
- [ ] Authenticated mobile smoke tests across 24 event flows, gifts/regifts, shop, companions, inventory, cottage, snowballs, awards, HQ, update/reload.
- [ ] Verify actual Workshop notification and Cal/Ad guided tour on current candidate, including interrupted/resumed flow and progress preservation.
- [ ] Verify latest main compatibility and exact candidate deployment after any further changes; obtain explicit owner approval before any Live write.

Earlier candidate test results are not proof for the current head. No Live schema/data writes or player notifications performed.

## 06:00 UTC preflight advance
- Humbug inbox: zero unseen reports.
- Current Workshop `b70e672fda6d5aa870d711c120015791d7637f0b` contains current main `dc7885710517ade306d10534685937960a9c1cab`; preflight head `bbfd8a0a80b78fee38a99ff3caf080f0a67f0460` is seven commits ahead of Workshop. Do not overwrite either branch.
- Added `dec15-rehearse.sh`, a local-only disposable baseline test harness for approval rejection, full rollback, exact commit, nonempty core fixture preservation and replay rejection. It requires a sanitized baseline with synthetic fixtures and a local PostgreSQL service. No execution evidence yet: this runtime has no psql/postgres/docker. No Live writes or paid infrastructure.

## V7 Personal Awards integration
- Workshop candidate `165248a86e9373fca6d81e534b923989a6bfe838`: generated 98 V7 badge SVGs from the approved catalogue, preserved all 53 prior award identities, and added 45 new village awards.
- Workshop-only migration applied; rollback rehearsal verified new cumulative metrics, distinct visits, care streaks, independent firsts and earned records. The ordered Live migration now includes this exact migration before the final function and existing-data preservation checks, with 17 award-related function hashes checked. The amended full Live package requires a fresh disposable rehearsal before approval. No Live writes.
- Browser deployment/real interaction verification remains required; no claim of complete authenticated acceptance.


V7 follow-up: authenticated rollback test passed (cottage save/session idempotency, visit deduplication, self-visit rejection, pet care and first-award unlock). The release migration uses the tested actor-scoped security-definer RPC, with private helper execution revoked. SQL dollar quotes preserved and all 17 audited function hashes updated. Full amended ordered release must be rehearsed before Live approval; no Live changes made.

## Extended fashion and snowball awards
- Nine additional milestones: Fashion 30, 40, 50, 75, 100; Sniper and Magnet 250, 500 each. 107 total V7 awards. Workshop migration applied and function hash verified. Original earned identities retained. Latest candidate requires deployment, browser acceptance and full ordered migration rehearsal; not approved for Live.


## 08:00 UTC release integrity repair
- No unseen Humbug reports.
- Workshop ordered SQL had four COMMIT and verification blocks, with SQL fragments after intermediate commits (unsafe, invalid package). Restored the clean preflight SQL whose 49 function hashes matched isolated Workshop, retained the extended awards, and appended the already-installed companion name protection migration and two function parity hashes. Single final COMMIT and verification block confirmed; synchronized standalone V7 migration with clean preflight source. No Live writes. Full disposable execution and browser acceptance remain mandatory; not release-ready.

## 12:00 UTC preflight synchronization
- No unseen Humbug reports. Workshop head `ed38c03bef64d4e950a51d41b8023ced4638ca65`: all 71 ordered function fingerprints match isolated Workshop; one final COMMIT. Synchronized exact ordered SQL and changed standalone Dec 15 SQL files into preflight without replacing its rehearsal harness or other files.
- Existing Cal/Ad tour source covers 4 news slides and 13 tour slides. Browser verification and actual disposable SQL execution remain outstanding. No Live writes, notifications or paid infrastructure.

## 16:00 UTC rehearsal coverage
- Zero unseen Humbug reports. Workshop remains `ed38c03bef64d4e950a51d41b8023ced4638ca65` at inspection.
- Strengthened local rehearsal harness to independently fingerprint all 14 preservation tables (rather than pooling five tables), and verify function/column schema fingerprints after unapproved execution and rollback. Replay rejection also checks data preservation. This is harness preparation, not execution evidence.
- Local runtime has Chromium/Playwright but no PostgreSQL binaries or network DNS for Workshop; no paid browser or database branch started. Actual disposable baseline execution and authenticated browser acceptance remain outstanding. No Live writes or notifications.

## 17:00 UTC fixture coverage
- No unseen Humbug reports. Hardened the disposable rehearsal to reject empty fixtures in any of the 14 preservation tables, and include function execution ACLs in rollback fingerprints. This prevents empty-table false confidence and detects function permission drift after rollback. No PostgreSQL runtime available here; actual exact SQL rehearsal and mobile acceptance still outstanding. No Live writes or notifications.

## 18:00 UTC security rollback coverage
- No unseen Humbug reports. Workshop head unchanged at `ed38c03bef64d4e950a51d41b8023ced4638ca65`.
- Extended disposable rehearsal schema fingerprints to include relation ACLs, RLS enable/force flags and policy definitions, and compare the committed schema after rejected replay. This is a test-harness improvement, not executed migration evidence. Full disposable rehearsal and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## 19:00 UTC structural rollback coverage
- Zero unseen Humbug reports. Workshop head remains `ed38c03bef64d4e950a51d41b8023ced4638ca65`.
- Added constraint definitions and validation state, index definitions, and user-trigger definitions/enabled state to the disposable rehearsal schema fingerprint. This detects structural changes that column and ACL checks alone miss. Actual disposable SQL execution and authenticated mobile acceptance are still outstanding; no Live writes, paid infrastructure or notifications.

## 22:00 UTC adoption parity repair
- No unseen Humbug reports. Current Workshop f7df33c96e1d0a8c3be93afbb79b8a32f5194b3d had 70/71 matching ordered function hashes; refill_adoptions differed. Appended exact existing hourly adoption migration before final verification and updated its expected hash to the installed Workshop definition (3af9192e1aa69a17bcc3122e4ff7784d). No database writes. Exact disposable execution and authenticated mobile acceptance still required; not release-ready.

## December 16 00:00 UTC parity recheck
- Zero unseen Humbug reports. Workshop ff38af8b34bcc7a2cfe4442f3ea321fb91c56c82: all 71 ordered function hashes match isolated Workshop. Preflight SQL already identical. Included standalone hourly adoption migration. No database writes. Disposable baseline execution and authenticated mobile acceptance remain outstanding; not release-ready.

## December 16 01:00 UTC — baseline changed; do not replay
- Zero unseen Workshop Humbug reports. Read-only Live compatibility check now shows migration 20261215214913, Village and Humbug already present; race function hash unchanged. The original fresh-install package is intentionally blocked by its partial/already-applied guard. Do not remove the guard or replay the package.
- Main 3fd5030363e63889e101af95f0a492f6fcad5aa5 and Workshop ff38af8b34bcc7a2cfe4442f3ea321fb91c56c82 diverged (20 main-only, 23 Workshop-only commits). Main includes newer companion display/animation, cottage naming, adoption refresh and tutorial fixes. Preserve those fixes when reconciling.
- Read-only function parity: 65 of 71 candidate hashes match Live, six differ, none missing. Differences: check_elf_clothing_variant, companion_checkout_price, gift_owned_available, elf_village_purchase, elf_village_save_cottage, elf_village_shop_equip. Compare definitions and catalogue/schema changes before constructing a guarded incremental migration against the new baseline. Do not assume Workshop definitions supersede newer Live changes.
- Full fresh-install rehearsal is no longer sufficient for the current Live baseline; require incremental rehearsal and authenticated acceptance. No Live writes, notifications or paid infrastructure. Release remains unapproved.

## December 16 02:00 UTC — incremental merchandise review
- Zero unseen Humbug reports. Compared all six divergent function definitions and avatar constraint; checked 262 catalogue keys against Live read-only, with 0 conflicts. Recorded exact baseline hashes and incremental scope in `dec15-incremental-review.md`. No executable migration or Live writes. Rehearsal and mobile acceptance remain outstanding.

## December 16 03:00 UTC — constraint and ACL compatibility
- Rechecked both databases read-only. The avatar constraint differs only in allowed numeric values: outfit IDs 13–32 and held IDs 16–38 are added; no existing values removed and the remaining expression is identical after normalizing numeric arrays. This proves widening, not arbitrary constraint replacement.
- Six divergent function hashes rechecked; 6/6 function ACL strings match between environments. No ACL differences. Preserve existing Live ACLs in any incremental migration.
- No unseen Workshop Humbugs. No Live writes. Incremental SQL execution and authenticated acceptance remain unverified.

## December 16 04:00 UTC — incremental dependency parity
- No unseen Workshop Humbugs. Compared direct helper dependencies of the six divergent merchandise functions against both databases read-only. All eight unchanged helper definitions match exactly: winter_actor, award_spend, companion_item_colour_field, companion_variant, elf_colour_field, refill_adoptions, shop_state and store_state. The other referenced functions are within the six-function incremental scope. This closes the direct helper definition compatibility check; relation/trigger compatibility and exact incremental rehearsal remain required.
- No Live writes, notifications or paid infrastructure. Not release-ready.

## December 16 05:00 UTC — incremental relation compatibility
- No unseen Workshop Humbugs. Workshop and main heads unchanged from 01:00 UTC.
- Read-only comparison of all eight directly referenced relations in the six-function merchandise delta: profiles, snowball_wallets, adoption_residents, companions, cottages, shop_catalog, shop_inventory and wardrobe. All 8/8 fingerprints match across Live and Workshop, covering column names/types/defaults/nullability, constraints and validation state (excluding the separately reviewed avatar widening), user triggers and enable state, RLS flags, relation ACLs and policies. This closes direct relation compatibility; no row contents were retrieved.
- No Live writes or notifications. Incremental guarded package, disposable execution, client reconciliation and authenticated acceptance remain outstanding. Not release-ready.

## December 16 06:00 UTC — guarded incremental draft
- Zero unseen Workshop Humbugs. Drafted incremental SQL using exact six Workshop definitions and 262 catalogue keys, with baseline hashes, explicit approval, overlap rejection and transaction preservation checks. Not executed or approved. Validate column names, ACL preservation, full preservation scope and disposable rollback before use. No Live writes or notifications.

## December 16 07:00 UTC — incremental preservation expansion
- Zero unseen Workshop Humbugs. Read-only Live metadata confirms all four catalogue columns and all 18 additional preservation relations exist. Expanded incremental draft from 8 to 26 protected tables, including family sessions, events, award activity, gifts, receipts, practice history and winter ledgers; matching locks and before/after fingerprints added. No row contents retrieved. This is static hardening, not a successful rehearsal. ACL postcondition, disposable execution and authenticated acceptance remain outstanding. No Live writes or notifications.

## December 16 08:00 UTC — incremental function security postcondition
- Zero unseen Workshop Humbugs. Added a six-function security snapshot and bidirectional postcondition to the incremental draft, covering ownership, ACL, security-definer and leakproof flags, and function configuration. Missing baseline functions abort; security metadata drift aborts before commit. This is static hardening only; exact disposable execution and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 16 09:00 UTC — executable signature correction
- Zero unseen Workshop Humbugs. Found a concrete PostgreSQL syntax error: to_regprocedure rejects named arguments in identity strings (verified read-only on Workshop, SQLSTATE 42601). Corrected all 25 affected references in incremental baseline guards, security snapshots and postconditions to type-only signatures. All six corrected signatures resolve on Workshop. Function declarations unchanged. Full disposable rehearsal and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 16 10:00 UTC — exact catalogue parity
- Zero unseen Workshop Humbugs. Read-only comparison of every draft catalogue tuple (item, price, category, reusable): 262/262 exact matches in Workshop, zero keys present in Live. Added a transaction postcondition checking all new tuple values, not just row counts, to catch trigger or default interference. No database writes. Exact incremental rehearsal and authenticated mobile acceptance remain outstanding; not release-ready.

## December 16 11:00 UTC — incremental rehearsal harness
- Zero unseen Workshop Humbugs. Added a separate local-only incremental rehearsal harness for the changed Live baseline, retaining the original fresh-install harness. Requires nonempty synthetic fixtures in all 26 protected tables and existing catalogue, checks approval rejection, full rollback (including schema and catalogue), exact commit, +262 catalogue rows and rejected replay. This is harness preparation, not execution evidence; sanitized baseline and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 16 12:00 UTC — client reconciliation evidence
- Zero unseen Workshop Humbugs. Compared complete blob trees for main and Workshop against their common ancestor 3197e4f1f3e1d8a9816508a1ed5faccae4f4f91d. Only 12 paths differ between current heads; all other blobs are identical, including tutorials, touch guard, app bridge and event changes. Two main-only paths are rehearsal/checklist documentation, not runtime code.
- Only two runtime files changed on both branches: companion-rig/index.html and village-house/index.html. Compared their complete line sets: all main-only lines are superseded merchandise catalogue, rendering or variant-selection lines. Main's hourly arrival refresh, name validation, native cottage pet layer, draw recovery and adoption reconciliation remain present verbatim in Workshop. No main runtime fix needs a blind overwrite. Workshop-only avatar files are merchandise changes. This is source parity evidence, not browser acceptance.
- Local environment still lacks PostgreSQL and package registry DNS; no paid infrastructure or Live writes. Exact incremental rehearsal and authenticated mobile acceptance remain mandatory. Do not release yet.

## December 16 13:00 UTC — account and report preservation
- Zero unseen Workshop Humbugs. Read-only Live metadata confirms auth.users and the Humbug table exist. Added both to the incremental migration locks and before/after fingerprints, and the local rehearsal fixture requirements (28 protected tables). Added an actual server-address/database-name check to the local harness. No database writes. Disposable execution and authenticated mobile acceptance remain outstanding; not release-ready.

## December 16 16:00 UTC — disposable CI execution attempt
- Zero unseen Workshop Humbugs. Located successful prior sanitized PostgreSQL rehearsal (run 49482926414). Added a preflight-only PostgreSQL 17 workflow that reconstructs the synthetic baseline, applies the current ordered package locally, restores the six exact read-only Live function definitions and avatar constraint, removes the 262 new catalogue keys and seeds the remaining protected fixture relations. Runs the exact incremental harness without production credentials or records. CI result pending; reconstruction is not a full Live clone and authenticated acceptance remains outstanding. No Live writes or notifications.

## December 16 17:00 UTC — CI fixture repair
- Zero unseen Workshop Humbugs. Disposable PostgreSQL 17 run 49840508293 successfully committed the full ordered fresh-install SQL on the synthetic baseline, but incremental fixture reconstruction failed at line 170 because the synthetic companion appearance omitted the now-required name. Added a valid synthetic name to both resident and companion inserts, retaining the actual moderation trigger. Retrying incremental rehearsal; no claim of incremental success yet. No Live writes or notifications.

## December 16 18:00 UTC — disposable network guard correction
- Zero unseen Workshop Humbugs. CI run 49853573555 reconstructed the baseline and synthetic fixtures successfully, then stopped before the incremental migration because PostgreSQL reports its Docker container address rather than the host loopback address. Retained the localhost client and exact disposable database guards; the CI-only exception requires the exact independently inspected PostgreSQL service container IP. Retrying exact rehearsal. No Live writes or notifications; authenticated acceptance remains outstanding.

## December 16 19:00 UTC — disposable incremental rehearsal passed
- Zero unseen Workshop Humbugs. GitHub Actions [run 49866376333](https://github.com/ChipButt/Advent2026/actions/runs/49866376333), job 153664552939, completed successfully against PostgreSQL 17. Verified job log explicitly reports PASS: incremental approval gate, rollback, exact commit, 28 fixture fingerprints, catalogue growth (+262), replay rejection. Both baseline reconstruction and exact incremental rehearsal succeeded. This is synthetic baseline evidence, not a Live clone or authorization to deploy.
- Authenticated mobile/event acceptance and actual Workshop tour/notification preview verification remain required. No Live writes or notifications.

## December 16 20:00 UTC — Workshop tour browser acceptance attempt
- Zero unseen Workshop Humbugs. Added a preflight-only mobile Chromium smoke workflow for the actual isolated Workshop preview URL, with all 17 slides, back navigation, visual assets, preview exit and production-network isolation checks. No account credentials or writes; authenticated gameplay acceptance remains separate. CI pending. No Live writes or notifications.

## December 16 21:00 UTC — mobile runner compatibility
- Zero unseen Workshop Humbugs. Tour smoke run 49891633748 failed before browser launch: ubuntu-latest resolved to Ubuntu 26.04, unsupported by pinned Playwright 1.51.1. Pinned the workflow to Ubuntu 24.04, retaining all existing browser assertions and isolation guards. Retrying; no browser acceptance claimed. No Live writes or notifications.

## December 16 22:00 UTC — actual tour navigation defect
- Zero unseen Workshop Humbugs. Mobile CI run 49903719647 reached the deployed preview and failed on slide 2: Back was hidden by the generic release-announcement CSS despite the village tour enabling it in JavaScript. Fixed the conflicting selector and scoped two-button layout to the village tour in Workshop commit `95fb6d149a8c5738bbf9c2a5c00ff5f445fe9ed0`; generic announcement behavior remains unchanged. Retrying browser smoke with deployment propagation wait. Authenticated gameplay acceptance remains outstanding. No Live writes or notifications.

## December 16 23:00 UTC — deployment propagation diagnostics
- Zero unseen Workshop Humbugs. Mobile CI run 49915707014 failed at the deployment marker gate before browser navigation; no acceptance claim. The scoped CSS fix is present in Workshop source. Added cache-busted probes and release/cache diagnostics to distinguish stale deployment from stale cached HTML, retaining all navigation assertions. Cloudflare account inspection requires interactive authorization unavailable in this run. No Live writes or notifications; authenticated gameplay acceptance remains outstanding.

## December 17 00:00 UTC — deployed mobile tour acceptance
- Zero unseen Workshop Humbugs. [Run 49926950237](https://github.com/ChipButt/Advent2026/actions/runs/49926950237), job 153880185772, passed all 17 slides, Back, exit, image decoding and production-network isolation at 375×667 and 390×844 on actual deployed Workshop. No page errors. This closes unauthenticated tour preview smoke, not authenticated gameplay acceptance.
- Added a separate preflight-only CI workflow pinned to Workshop 95fb6d149a8c5738bbf9c2a5c00ff5f445fe9ed0, executing existing engine tests and eight local browser regression scripts against a loopback static server. No credentials or database writes. Results pending; authenticated app flows remain outstanding. No Live writes or notifications.

## December 17 01:00 UTC — event regression harness repair
- Zero unseen Workshop Humbugs. CI run 49937233278 passed 122/129 engine tests; five Gift Bubble Shooter failures were stale entrypoint seams after tutorial insertion, and two Snow Shoveller failures were incomplete DOM/canvas mocks (innerHTML did not clear children; createImageData returned undefined). Updated only test files in Workshop 0f56d51cef371ba8abc7c61709f5d7cec9bc17f8, preserving gameplay and assertions. Retrying with browser suite running even if engine tests fail. No claim of passing until CI results return. Authenticated gameplay acceptance remains outstanding. No Live writes or notifications.

## December 17 02:00 UTC — event test contract alignment
- Zero unseen Workshop Humbugs. Run 49946793453 passed 123/129 engine tests and 5/8 browser scripts. Fixed four test files only: missing window listener mock, upgrade test now starts the actual game, renamed Syrup Sort assertions, and removed obsolete Snow Shoveller shop modal navigation (upgrades now inline). Snowball Knockdown browser test still targets obsolete present-based game; needs a replacement test of current catapult/can mechanics. Retrying against current Workshop 0a20db5cd539cff94464ca73007c33153d103970. No Live writes or notifications. Authenticated acceptance remains outstanding.

## December 17 03:00 UTC — engine suite passed
- Zero unseen Workshop Humbugs. [Run 49955652467](https://github.com/ChipButt/Advent2026/actions/runs/49955652467) passed all 129 engine tests and six of eight browser scripts. Syrup Sort overlap assertion measured a zero-size hidden tip; adjusted the test to check visible tips and current completion heading. Replaced obsolete present-based Knockdown browser assertions with actual catapult drag, ammunition, pause/resume and restart checks. Test-only Workshop commit `a8190d71cc0b61935039d1c911d5bf00f0ca5669`; rerun pending. Authenticated acceptance remains outstanding. No Live writes or notifications.

## December 17 04:00 UTC — final two browser test contract corrections
- Zero unseen Workshop Humbugs. Run 49964083196 passed all 129 engine tests and six of eight browser scripts. Syrup Sort menu no longer exposes pattern mode; test now exercises the actual sound toggle and restoration. Knockdown stage exactly fits the 844px viewport (bottom=844); corrected strict inequality to allow the boundary with 1px rounding tolerance. Test-only Workshop commit `e69def7e0e076196e1589aa8376d7d343334b883`; rerun pending. Authenticated gameplay acceptance remains outstanding. No Live writes or notifications.

## December 17 05:00 UTC — browser fixture asset routing
- Zero unseen Workshop Humbugs. Run 49972273589 passed 129/129 engine tests and six browser scripts; the remaining two reached their final asset assertions but the games-only HTTP root could not serve shared root UI assets. All four missing files exist in current Workshop. Updated the disposable CI server to expose the real shared UI directory via a symlink, retaining strict asset assertions. Pinned current Workshop 1aa7324d2d3310cca94c5f5f6433f1fcb7b2353a. Rerun pending; authenticated acceptance remains outstanding. No Live writes or notifications.

## December 17 06:00 UTC — shared artwork resolution and randomized restart
- Zero unseen Workshop Humbugs. Run 49980175685 passed 129/129 engine tests and six browser scripts. Syrup Sort requested frost images relative to the game document when custom properties were consumed in inline CSS; changed four shared frost image URLs to origin-root paths, matching both deployed and disposable server layouts. Knockdown practice restart generates a new random first-round blueprint; corrected test to accept the two valid starting ammunition values (2 or 3, verified from physics-v2 bank definitions), retaining round, score, shot, layout and asset checks. Workshop commit `d0ac13f71fc2d26152254c9b4ed73cfdf3350fcd`; CI rerun pending. Authenticated acceptance remains outstanding. No Live writes or notifications.

## December 17 08:00 UTC — event regression passed; authenticated RPC rehearsal
- Zero unseen Workshop Humbugs. [Run 49988435124](https://github.com/ChipButt/Advent2026/actions/runs/49988435124), job 154085975641, passed both existing engine and local browser suites against Workshop d0ac13f71fc2d26152254c9b4ed73cfdf3350fcd. Added a disposable authenticated RPC smoke using the existing synthetic family session, verifying directory/store ownership and denying non-admin report list/image/status access. Runs after exact incremental rehearsal and rolls back; no real reports created. CI pending. Authenticated mobile acceptance remains outstanding. No Live writes or notifications.

## December 17 09:00 UTC — authenticated gift and cottage rehearsal
- Zero unseen Workshop Humbugs. [Run 50005929513](https://github.com/ChipButt/Advent2026/actions/runs/50005929513), job 154143286057, passed exact incremental rehearsal and authenticated directory/store plus report authorization checks. Extended the disposable rollback-only RPC test to cover unopened gift privacy, acknowledgement, opening/replay, inventory quantity, viewed state and cottage persistence. CI pending; authenticated mobile acceptance remains outstanding. No Live writes or notifications.

## December 17 10:00 UTC — authenticated CI trigger repair
- Zero unseen Workshop Humbugs. The gift/cottage smoke extension did not trigger CI because the workflow path filter omitted `dec15-authenticated-smoke.sql`. Added that exact path to the preflight-only workflow; this workflow change itself triggers the pending gift/cottage test. Prior successful run does not validate the extension. Authenticated mobile acceptance remains outstanding. No Live writes or notifications.

## December 17 11:00 UTC — gift/cottage acceptance and shop replay coverage
- Zero unseen Workshop Humbugs. [Run 50026652561](https://github.com/ChipButt/Advent2026/actions/runs/50026652561), job 154213501394, passed the exact incremental rehearsal and authenticated gift/cottage smoke. Extended the rollback-only synthetic RPC test with shop purchase, replay, equip, wallet debit and inventory assertions. CI pending; authenticated mobile acceptance remains outstanding. No Live writes or notifications.

## December 17 12:00 UTC — shop acceptance and companion lifecycle coverage
- Zero unseen Workshop Humbugs. [Run 50037430177](https://github.com/ChipButt/Advent2026/actions/runs/50037430177), job 154250566878, passed exact incremental rehearsal and authenticated shop purchase/replay/equip assertions. Extended rollback-only synthetic RPC smoke with adoption, free starter collar, appearance persistence, wallet debit, rehome and preservation of another player's companion. CI pending; authenticated mobile acceptance remains outstanding. No Live writes or notifications.

## December 17 13:00 UTC — companion candidate contract and newer Workshop drift
- Zero unseen Workshop Humbugs. Run 50047989214 failed in the companion smoke because the pinned December 15 SQL does not accept the newer ballSkin property. The exact pinned function accepts eyeMode and name; adjusted the lifecycle test to verify those persisted fields instead, retaining adoption, wallet, collar and rehome checks. This is not ball-skin acceptance. Read-only Workshop metadata confirms the newer save_look function accepts ballSkin with ownership checks; its hash differs from Live and the pinned package. Newer Workshop changes must be reconciled separately before any current-head release. CI retry pending; authenticated mobile acceptance remains outstanding. No Live writes or notifications.

## December 17 14:00 UTC — companion debit contract
- Zero unseen Workshop Humbugs. Run 50058814360 reached companion persistence and starter collar assertions but failed wallet arithmetic. Reviewed final pinned purchase function: adoption costs 20, red starter collar is free, so expected balance is 980 minus prior shop price, not 975. Corrected only the synthetic assertion, retaining exact debit and rehome checks. CI retry pending. Newer Workshop drift and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 17 15:00 UTC — companion acceptance and care award coverage
- Zero unseen Workshop Humbugs. [Run 50070326105](https://github.com/ChipButt/Advent2026/actions/runs/50070326105), job 154363830937, passed exact incremental rehearsal and authenticated adoption, free starter collar, appearance, wallet and rehome checks. Extended rollback-only synthetic RPC smoke to pet, treat and play care actions and daily award deduplication. CI pending. Workshop head has advanced to ade23efde59ae5537df627d5e84edc4668de2d0d; current-head reconciliation and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 17 17:00 UTC — care acceptance and December 17 migration reconciliation
- Zero unseen Workshop Humbugs. [Run 50082741782](https://github.com/ChipButt/Advent2026/actions/runs/50082741782) passed exact incremental rehearsal and authenticated companion care/daily award deduplication. Captured six ordered December 17 Workshop migration definitions from migration history into a disposable-only rollback rehearsal, covering gift thanks, ball skins/gift safety/expansion, shared coats and price changes. Added five before/after protected-record fingerprints. CI pending; this is not a production migration package and does not close current-head or authenticated mobile acceptance. No Live writes or notifications.

## December 17 18:00 UTC — delta rehearsal passed; authenticated delta coverage
- Zero unseen Workshop Humbugs. [Run 50108541413](https://github.com/ChipButt/Advent2026/actions/runs/50108541413), job 154498980396, passed exact incremental rehearsal, authenticated pinned RPC smoke and six December 17 migrations with protected fingerprints. Extended disposable rollback-only delta test with updated adoption price, unowned toy rejection, toy purchase replay, coat persistence and equipped toy gift safety. CI pending; current-head reconciliation and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 17 19:00 UTC — adoption rotation fixture repair
- Zero unseen Workshop Humbugs. Run 50120752141 failed before delta ownership assertions: the synthetic resident was inserted before the hourly adoption rotation, which deletes unadopted residents when the slot changes. Verified refill_adoptions definition in isolated Workshop. Initialize the rotation before inserting the known synthetic resident; retain all pricing, ownership, replay and gift-safety assertions. Preflight-only test change; retry pending. Current-head reconciliation and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 17 20:00 UTC — delta acceptance and thank-you coverage
- Zero unseen Workshop Humbugs. [Run 50132921105](https://github.com/ChipButt/Advent2026/actions/runs/50132921105) passed the disposable incremental and December 17 delta suite, including adoption price, toy ownership/replay, coat persistence and equipped gift safety. Extended rollback-only delta smoke with thank-you eligibility, usage snapshot, idempotency and sender-only acknowledgement permissions. CI pending. Current-head reconciliation and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 17 21:00 UTC — thank-you acceptance and sender lifecycle
- Zero unseen Workshop Humbugs. [Run 50144944696](https://github.com/ChipButt/Advent2026/actions/runs/50144944696) passed incremental and December 17 delta rehearsal including thank-you eligibility, usage snapshot, replay and recipient denial. Added synthetic sender session and positive receipt, announcement deduplication and read persistence assertions. CI pending; current-head reconciliation and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 17 22:00 UTC — sender family-session fixture repair
- Zero unseen Workshop Humbugs. Run 50156681746 passed exact incremental and pinned authenticated smoke, but sender lifecycle fixture violated the unique device-hash constraint by inserting a second simultaneous play session on the same family device. Replace the recipient's synthetic play session before switching to sender, matching single-active-competitor semantics. All sender assertions retained; retry pending. Current-head reconciliation and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 17 23:00 UTC — sender lifecycle acceptance and stale-session coverage
- Zero unseen Workshop Humbugs. [Run 50168103818](https://github.com/ChipButt/Advent2026/actions/runs/50168103818) passed incremental and December 17 delta rehearsal, including sender receipt, announcement deduplication and read persistence. Extended disposable-only smoke to verify the previous competitor's stale family session cannot read cards after switching. CI pending. Current-head reconciliation and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 18 00:00 UTC — stale-session read acceptance and write coverage
- Zero unseen Workshop Humbugs. [Run 50178793801](https://github.com/ChipButt/Advent2026/actions/runs/50178793801) passed incremental and December 17 delta rehearsal including stale family session read denial. Extended the rollback-only test to cover stale-session send, read acknowledgement and announcement RPCs as well. Workshop migration history still ends with the six previously captured December 17 migrations; no newer recorded migrations. CI pending. Current-head reconciliation and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 18 01:00 UTC — stale-session write acceptance and anonymous access coverage
- Zero unseen Workshop Humbugs. [Run 50188395524](https://github.com/ChipButt/Advent2026/actions/runs/50188395524) passed incremental and December 17 delta rehearsal, including stale-session write denial. Added rollback-only anonymous role denial checks for all four thank-you RPCs; CI pending. Current-head reconciliation and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 18 02:00 UTC — anonymous thank-you acceptance and companion authorization
- Zero unseen Workshop Humbugs. [Run 50197477816](https://github.com/ChipButt/Advent2026/actions/runs/50197477816) passed incremental and December 17 delta rehearsal including anonymous denial of all four thank-you RPCs. Added anonymous companion purchase and appearance mutation denial assertions in disposable rollback-only CI. Current Workshop head remains ade23efde59ae5537df627d5e84edc4668de2d0d. CI pending; current-head reconciliation and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 18 03:00 UTC — current-head event regression
- Zero unseen Workshop Humbugs. [Run 50205859643](https://github.com/ChipButt/Advent2026/actions/runs/50205859643) passed exact incremental and December 17 delta rehearsal including anonymous companion mutation denial. Re-pinned existing engine and browser regression workflow to current Workshop ade23efde59ae5537df627d5e84edc4668de2d0d to detect regressions introduced since the earlier successful December 17 candidate. CI pending; current-head SQL packaging and authenticated mobile acceptance remain outstanding. No Live writes or notifications.

## December 18 04:00 UTC — current-head regression passed; expanded delta preservation
- Zero unseen Workshop Humbugs. [Run 50213836488](https://github.com/ChipButt/Advent2026/actions/runs/50213836488) passed current-head engine and browser regression against Workshop ade23efde59ae5537df627d5e84edc4668de2d0d. Expanded the disposable December 17 delta before/after fingerprint guard from five to 27 tables, including official attempts, events, family accounts, wardrobe, cottage, receipts, award activity, snowball history and Humbug reports. CI pending; this is not a production package or authenticated mobile acceptance. No Live writes or notifications.

## December 18 05:00 UTC — guarded delta candidate packaging
- Zero unseen Workshop Humbugs. [Run 50221436403](https://github.com/ChipButt/Advent2026/actions/runs/50221436403) passed incremental and December 17 delta rehearsal with all 27 protected fingerprints. Extracted the exact six tested migrations and preservation assertions into a separate review-only ordered candidate, with explicit approval setting, transactional commit, bounded lock wait and protected-table write locks. Added disposable CI to reject missing approval and verify committed installation. CI pending; no production compatibility or authenticated mobile acceptance claim. No Live writes or notifications.

## December 18 06:00 UTC — guarded candidate acceptance and expanded tour recheck
- Zero unseen Workshop Humbugs. [Run 50228941234](https://github.com/ChipButt/Advent2026/actions/runs/50228941234) passed the guarded December 17 candidate installation and missing-approval rejection on disposable PostgreSQL. Expanded deployed tour smoke to four mobile viewport sizes including 320px and 412px, retaining isolation and all slide checks. CI pending; public preview direct retrieval unavailable in this run. Authenticated mobile acceptance and current-head compatibility remain outstanding. No Live writes or notifications.

## December 18 07:00 UTC — mobile tour navigation collision repair
- Zero unseen Workshop Humbugs. [Run 50236613959](https://github.com/ChipButt/Advent2026/actions/runs/50236613959) failed at 320px: Next intercepted Back because the announcement CSS assigned Next to the same grid cell as Back. Workshop commit 746e2b5cd06fbb28039de17e9e40db948135c8eb explicitly separates village-only navigation grid cells and spans Next when Back is hidden. Updated CI propagation probe to require the actual CSS repair before testing all four viewports. Retry pending; authenticated mobile acceptance and current-head compatibility remain outstanding. No Live writes or notifications.

## December 18 08:00 UTC — four-viewport tour acceptance and current-head regression
- Zero unseen Workshop Humbugs. [Run 50244681996](https://github.com/ChipButt/Advent2026/actions/runs/50244681996) passed deployed mobile tour smoke after navigation collision repair. Workshop advanced to a03fcc742de85a96cc2fb66cefd454b0d0887332, including new topper/legwear assets and a separate Dec 18 incremental SQL candidate. Re-pinned event regression to that exact head. The newer SQL candidate requires independent disposable rehearsal and compatibility checks; earlier six-migration acceptance does not validate it. Authenticated mobile acceptance remains outstanding. No Live writes or notifications.

## December 18 09:00 UTC — exact December 18 package rehearsal
- Zero unseen Workshop Humbugs. [Run 50252908940](https://github.com/ChipButt/Advent2026/actions/runs/50252908940) passed current-head event regression. Pinned the exact December 18 SQL blob from Workshop a03fcc742de85a96cc2fb66cefd454b0d0887332 into preflight and added a separate disposable database cloned from the rehearsed baseline before the December 17 candidate is committed. Tests require missing-approval rejection, exact guarded installation and 200 legwear/140 topper catalogue entries. CI pending; any preflight hash mismatch must be investigated, not bypassed. Authenticated mobile acceptance remains outstanding. No Live writes or notifications.

## December 18 10:00 UTC — repair invalid rehearsal workflow
- Zero unseen Workshop Humbugs. Run 50262028341 failed before creating any jobs: the workflow contained duplicated YAML fragments inside SQL regex assertions. Replaced the malformed block with two complete anchored catalogue queries; verified the exact candidate inserts 20 trousers keys (10–29), not 200, and 140 topper keys. The exact SQL candidate is unchanged. Retry pending; authenticated mobile acceptance remains outstanding. No Live writes or notifications.

## December 18 11:00 UTC — reconcile disposable baseline function drift
- Zero unseen Workshop Humbugs. Run 50271826299 correctly rejected the December 18 candidate on the older disposable baseline. Read-only Live metadata confirms all nine expected function hashes match the candidate guard exactly. Added those nine schema-only definitions to the separate disposable December 18 fixture (database-name guard); no credentials or records copied, candidate and approval/hash guards unchanged. CI retry pending; other schema differences may still require reconciliation. Authenticated mobile acceptance remains outstanding. No Live writes or notifications.

## December 18 12:00 UTC — exact December 18 candidate acceptance and legwear RPC coverage
- Zero unseen Workshop Humbugs. [Run 50281512970](https://github.com/ChipButt/Advent2026/actions/runs/50281512970) passed exact guarded December 18 installation on the reconciled disposable baseline, plus previous rehearsal suites. Added rollback-only authenticated legwear unowned-equip rejection, purchase replay, wallet debit and avatar persistence checks on the installed December 18 candidate. CI pending; authenticated mobile acceptance remains outstanding. No Live writes or notifications.

## December 18 13:00 UTC — legwear acceptance and topper ownership coverage
- Zero unseen Workshop Humbugs. [Run 50290965576](https://github.com/ChipButt/Advent2026/actions/runs/50290965576) passed exact guarded December 18 installation and authenticated legwear ownership, replay, debit and persistence assertions. Extended disposable rollback-only smoke with topper ownership, replay, wallet debit, single-topper restriction and persistence. CI pending; authenticated mobile acceptance remains outstanding. No Live writes or notifications.

## December 18 14:00 UTC — topper acceptance and anonymous mutation coverage
- Zero unseen Workshop Humbugs. [Run 50300553559](https://github.com/ChipButt/Advent2026/actions/runs/50300553559) passed exact guarded December 18 installation and authenticated topper ownership, replay, wallet debit, single-topper restriction and persistence. Added disposable rollback-only anonymous denial checks for legwear purchase/equip and topper save. CI pending; authenticated mobile acceptance remains outstanding. No Live writes or notifications.

## December 18 15:00 UTC — anonymous mutation acceptance and newer Workshop regression
- Zero unseen Workshop Humbugs. [Run 50310632826](https://github.com/ChipButt/Advent2026/actions/runs/50310632826) passed the disposable rehearsal including anonymous legwear purchase/equip and topper save denial. Re-pinned event regression to current Workshop 814891d073db9a89df57ca16dec31481e0ddcec9. Current tree also contains a separate approved companion-accessories SQL candidate requiring independent rehearsal. CI pending; authenticated mobile acceptance remains outstanding. No Live writes or notifications.

## December 18 15:24 UTC — exact approved companion accessory rehearsal passed
- [Run 50325883166](https://github.com/ChipButt/Advent2026/actions/runs/50325883166) completed successfully. GitHub Actions cloned the installed December 18 disposable database, then committed the exact Workshop accessory SQL from 814891d073db9a89df57ca16dec31481e0ddcec9. Independently pinned approved renderer catalogue confirmed 58 new SKUs (494 snowballs), 545 prior price/validity cases, and unchanged fingerprints across all fixture tables. All 58 authenticated purchases and repeat calls, unowned/unknown-item denial, 406 species/accessory combinations (384 valid and 22 deer restrictions), persistence, equipped-gift denial, legacy equipment, anonymous mutation denial, and post-test rollback passed. Earlier incremental and December 17 and 18 rehearsals also passed. This validates the exact accessory SQL after the tested December 18 candidate, not a Live deployment or signed-in mobile UI acceptance. No Live writes, player data changes or notifications.

## December 18 — event schedule recovery and signed-in browser acceptance
- Workshop runtime patch 077ad6ae1d63d6d9a4300ec3e4c8355c1f6c6a53 deployed successfully. Failed/incomplete schedules no longer masquerade as 24 locked events; foreground backoff, explicit retry, reconnect/focus recovery, single-flight and prior schedule retention added. Existing event date and official-attempt policies unchanged.
- [Run 50330633279](https://github.com/ChipButt/Advent2026/actions/runs/50330633279) passed the signed-in desktop and 375px mobile calendar recovery browser test on built Workshop 43de6b069238bbedbb2dc0397e3e439bc0fc8740, using a local mocked API and returning synthetic account; no real credentials, writes or attempts. Earlier run 50328541327 passed the existing local game browser regression suite, but its initial calendar harness failed due to private variables; corrected test uses actual UI and prior announcement acknowledgements. Full signed-in mobile Village acceptance and owner Live approval remain outstanding. No Live changes or notifications.

## December 18 16:00 UTC — local-only mobile Humbug acceptance
- Zero unseen Workshop Humbugs. Added a preflight browser test pinned to Workshop 43de6b069238bbedbb2dc0397e3e439bc0fc8740 for signed-in desktop and mobile report form, real canvas screenshot compression, failed-request retry with unchanged id and attachment, acknowledgement, cancellation and zero official attempts. All API requests are intercepted locally; no synthetic reports reach Workshop or Live. CI pending. Full authenticated mobile Village acceptance remains outstanding. No Live writes or notifications.

## December 18 17:00 UTC — mobile Humbug acceptance and current-head regression
- Zero unseen Workshop Humbugs. [Run 50333089325](https://github.com/ChipButt/Advent2026/actions/runs/50333089325) passed local mocked signed-in desktop/mobile Humbug form acceptance. Gift art and podium regression runs 50339203659, 50340777053, 50340901018 and 50342423502 also completed successfully. Re-pinned engine, calendar recovery and game browser regression to current Workshop 65ff89b14fc1bb6dd7fcb5e6915cbf5faff78877. CI pending; full authenticated mobile Village acceptance remains outstanding. No Live writes or notifications.

## December 18 18:00 UTC — superseding release reconciliation
- Main contains the December 18 Christmas Village release (3632b38b82af) and subsequent approved gift/podium release (d44e5cb8e3b3); Workshop head 4998251267dc is an ancestor of main. Do not replay the December 15 fresh-install migration.
- Read-only Live schema compatibility check confirms Village and Humbug tables installed. No Live writes or report reads.
- Successful CI evidence: [incremental disposable rehearsal](https://github.com/ChipButt/Advent2026/actions/runs/50325883166), [mobile tour](https://github.com/ChipButt/Advent2026/actions/runs/50244681996), [calendar recovery](https://github.com/ChipButt/Advent2026/actions/runs/50330633279), [Humbug mobile](https://github.com/ChipButt/Advent2026/actions/runs/50333089325), [event regression](https://github.com/ChipButt/Advent2026/actions/runs/50344458542), [native podium](https://github.com/ChipButt/Advent2026/actions/runs/50351043594). These are individual test results, not a fresh comprehensive acceptance run. Public site fetch unavailable in this check.
- No unseen Workshop reports. The superseded December 15 release preparation must not be rerun against the now-released baseline.
