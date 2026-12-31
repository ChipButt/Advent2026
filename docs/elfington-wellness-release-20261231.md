# January Wellness Centre release candidate / handoff
Base: integrated Arcade handoff `3f4d5d3cb627b604e215015f695c7dc027d556a4`. Recovered latest approved Wellness UI from the December 30 integrated private review and separately recovered evidence transport implementations from Gym/Sauna `362ada3` and Kitchen `20ee473`. No production deployment or DB changes.

## Player-facing scope
* Six existing world destinations with an additional direct Wellness Centre tab from January 1 UK / isolated Workshop final-preview mode. Village map building remains the alternate entry. Arcade tab uses grouped overlapping machines and “Arcade”; Wellness uses angled green/gold dumbbell; no other tab changes. Standing navigation preserved. Building sign reads Wellness Centre.
* Lobby: Willow reception, ring-for-assistance desk bell, Gym/Kitchen/Sauna themed doors.
* Gym: treadmill 200m (200 valid presses); weights 10 full lifts (100 accepted presses, completed lower cycles); 22 fully animated timed star jumps. Station personal bests and daily practice completion are local and player-scoped.
* Sauna: tap the hot rocks, 60 seconds relaxation, pause while hidden, cancel on exit, optional sound; no reward granted locally.
* Kitchen: 31-day recipe catalog, dietary variant selection, ingredient catching and recipe cards using actual dish art; 12 target catches (1,2,1,3,2,3), 30–60s; selected variants retained in player-specific local book; warnings on recipe cards. Activity remains playable without a selected resolution.
* Gym/Sauna/Kitchen evidence transport calls authoritative RPCs only when a loaded resolution indicates the applicable selected activity can qualify, or explicit private isolated fixture. Missing state fails closed. Server migrations and eligibility are a separate January resolution scope; no client-side currency/trust or enabling rewards was added here. Integrator must retain evidence methods in village bridge when adding resolutionState / resolutionChoose; child index script and initialization changes are additive.

## Build and test
Use a fresh disposable checkout for `node -e "require('./build-player-runtime.cjs').prepare()"` (transform intentionally not idempotent). Run from prepared repository root with Playwright installed:
```sh
PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs CHROMIUM='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' ARCADE_AUDIT_VIEW=phone node tests/arcade/wellness-release-native.mjs
PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs CHROMIUM='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' ARCADE_AUDIT_VIEW=small node tests/arcade/wellness-release-native.mjs
```
Test uses synthetic owner/date/auth only; fully intercepted fixture traffic, no production credentials or DB writes. Chrome muted including HTMLMediaElement and AudioContext output. Captures actual map, lobby, gym, treadmill, sauna and kitchen in normal and compact phone layouts in /tmp. Tests confirm six visible targets, no horizontal overflow, tab heights within 1px, direct tab/room navigation, and no missing Wellness assets or JS errors. Previous evidence-specific activity replay proofs are retained in separate authors' server candidates; resolution eligibility still needs the integrated server and selection verification.
