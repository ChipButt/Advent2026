# February Festival — Cupid’s Court (preview feb-heart-v1)

**Actual playable, isolated Workshop review. No Live approval or database changes.**
The monthly selector is available only to the exact authenticated Chip Tester.
February opens the versioned sandbox preview; January stays the real Workshop.
March through December are not yet ready.

## Player journey

Selecting February returns to the actual native Elfington Village tab. Only
the existing Wellness landmark is replaced by a giant rose-gold glass Community
Heart on its plinth, with a genuine matching wooden map sign. The real
surrounding buildings, paths, cottages, header and five-tab shell remain in
place. The fourth tab changes to Cupid’s Court. Tap the heart or that tab to
open the versioned opaque-origin game iframe inside the actual village content.
The retained native map and court share only a validated in-memory synthetic
milestone record; no account, wallet, rewards or game score crosses this bridge.
Profile → Preview a month → January restores the original Wellness landmark,
tab, and genuine calendar date. Four marked thresholds show the
reached/earned state and unlockable artwork; tap a reward to view its enlarged
vector art.

Cupid: shoot a fictional moving elf, then another elf with the same **symbol**
(and corresponding color). Stars, flowers, moons, leaves, bells and diamonds
are visually distinct. Player identity, gender and actual romantic pairing do
not play a role. A visible Cupid archer fires a gold heart-tipped arrow from
the bow. Correct pairs light up and celebrate, award score and one eligible
community contribution. Wrong symbols and empty-space shots consume an arrow
and clear the streak. The field escalates from six to eight NPCs after three
pairs, with progressively quicker motion. Earn contributions at round settlement,
not on every tap. Finish round is always available; replay or return to the Heart.
Muted by default in the isolated preview; optional existing short non-musical
SFX use the visible sound switch.

## Provisional balance for review (revisit late January)

- 1,000 verified matching pairs community target, four thresholds at
  **250 / 500 / 750 / 1,000**.
- 20 contributed pairs/player/day (not a limit on practice or playing); one pair
  per valid matching pair, no monetary changes or tickets. 45-second rounds
  and 18 arrows. Game score is cosmetic in this preview (100 points plus
  a capped 25-point streak increment).
- Proposed qualification: at least 5 valid contributed pairs across the month.
  Reached milestone rewards unlock retroactively once, including late joiners.
- Exclusive staged artwork: 25% heart sunglasses; 50% heart balloons garden
  decoration; 75% rose planter; 100% Heartkeeper lantern. All shown as
  genuine editable SVG previews. Actual inventory mapping and approval pending.
- If the Heart reaches 1,000 before the last day, open the stretch to 1,500
  pairs and the Golden Heart statue. A final-day completion does not open
  the extension. Main Heart remains 100%; stretch progress is separate.
- Day-one evidence: 7 arcade participants, 169 completions, 6 players with
  resolutions (4 completed tasks). Illustrative 5 regulars × 7 pairs/day ×
  28 = 980; 7 × 8 × 28 = 1,568. These are not observed Cupid rates. Tune
  against January activity and eventual play evidence before Live approval.

The thin Preview toolbar changes **synthetic** review scenarios only:
opening, one pair before each threshold, full early, stretch complete,
late joiner and final-day full. Next day tests the daily contribution reset.
Neither the preview nor its games touch account storage, player wallet,
real inventory or RPCs. No real reward is granted.

## Real Live integration is a separate gate

February's versioned preview manifest entry is present; the Live entry is absent.
After design approval, implement separately reviewed server-side activity proof,
transactional daily per-player cap in UK time and community counters, exact
one-time settlement and reward eligibility/receipts; independent account-safe
gates and month boundary checks using the authoritative server clock. UK month is
`2027-02-01 00:00 Europe/London` through (exclusive)
`2027-03-01 00:00 Europe/London`. Live facade/Wellness routing should mount the
approved adapter only for this period and restore the existing destination on
exit; no Gym code or history deletion.

The deterministic engine uses a seeded roster, normalized target positions,
monotonic elapsed times, coordinate hit tests and accepted shot trace.
`replay(seed, trace, aspect)` recomputes matches/score, not the client's reported
score; each trace stores t, x, y, accepted target ID and shot outcome. A future
server challenge must issue the seed/nonce and canonical aspect/geometry (do
not trust client-supplied aspect), validate input rate/timestamps/positions,
recompute outcomes, reject impossible/tampered traces, settle idempotently and
test all race/reconnect/multi-device cases. Preview fixture values are not live
authority. Keep all future approval fields separate; no May/other-month
deployment or manual midnight action is needed once an exact production version
is separately approved and deployed before activation.

## Evidence

`node tests/season/february-heart.cjs` verifies deterministic hit/miss/replay,
six-to-eight target progression, non-overlapping touch geometry across aspect
ratios, milestones, early stretch, no late stretch, 20 cap/day,
practice after cap, retroactive eligibility and once-only settlement.
`tests/season/february-preview-native.mjs` exercises the actual tester profile
and sandboxed February bundle, real touch shots in both browser engines at
320×568, 390×844 and 430×932, finished screens and milestone screenshots.
Browser fixtures are synthetic, use explicit network routes, and block audio
before navigation (Chromium also uses --mute-audio). No system volume changes.
