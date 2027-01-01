# Elfington seasonal preview / release contract (2027)

This is a **versioned preview foundation**, not twelve built events. January is the existing
Workshop and Live experience. February has a separate actual playable Cupid’s Court
preview (not approved for Live); March–December remain explicitly not ready.

## Reviewer

Sign into the isolated Workshop as the authenticated **Chip Tester** profile.
Profile → **Preview a month** → select January–December. January opens the
existing replayable welcome (no acknowledgement or player activity is written).
February opens its versioned playable review bundle. Other months show Not ready until their exact preview bundle is integrated. A
selection is an in-memory review choice for that tester, not a clock change. It
is cleared on account changes/sign-out/reload. Existing Workshop January gameplay
and account data have their own untouched server-side behaviour.

No other profile receives the selector, even if renamed Chip Tester. The selector
requires the real Workshop hostname, isolated staging config, the dedicated
Workshop Supabase project, authenticated matching profile and usable session.

## Add a month independently

Each monthly feature gets an immutable directory, for example:
`assets/elfington/seasons/2027-02/feb-v1/`. Add only its own files.

* `preview.html`: the self-contained actual preview with its own synthetic state
  and explicit mock clock (pass a timestamp into feature logic, never modify
  global Date). Use classic local scripts, because the frame is deliberately
  opaque-origin and does not have same-origin privileges. Do not use real player
  identities, account storage, API requests or real services. The launcher
  gives only month/version/mode, and recreates the frame when changing months.
  A sandbox and preview response CSP prohibit parent/storage access, network
  API requests, forms and parent navigation. No real RPC or message bridge is
  provided. Test self-contained assets under the deployed header before review.
* After the real preview passes review, set only that month's `preview` entry in
  the immutable manifest in `calendar.js`: `{kind:"bundle",version:"feb-v1"}`.
  Preview-ready is not Live-approved. Keep the previous version if rework is
  required, then add a fresh version directory.
* `live.mjs`: separately tested production adapter, exporting
  `activate({mode, monthKey, version})`. It may return a function to remove
  listeners and UI on deactivation. The runtime loads it from this exact
  version only in the actual production origin with the dedicated production
  Supabase config, and only during the approved Europe/London month.
  The adapter may mount presentation, not authorize any activity/reward.
  It must use separately reviewed server-side date checks, RLS/RPC rules and
  authenticated account state for real rewards.
* Only after owner approval of that exact integrated version, set
  `live:{kind:"bundle",version:"feb-v1",approved:true}`. This is independent
  from the preview record and can point at a different reviewed version.
  Production activation is automatic at the real UK month boundary, including
  BST. Missing, invalid or unapproved months load no module; there is no fallback
  to the previous seasonal module. The base village remains available.
* A later preview must not replace a previously approved Live version. Approve
  and deploy the complete, versioned manifest and assets well before the month
  begins; never edit the deployment at the midnight boundary.

The manifest is a **frontend presentation gate**, not a security boundary.
Server authorization and seasonal data transitions require separately reviewed
migrations/gates with server-side UK dates. Client date or preview choices never
satisfy those checks. No change to existing January database, activity, receipts,
wallets, profile or live reward authorization is part of this foundation.

## Tests

`node tests/season/calendar.cjs` verifies GMT/BST boundaries, independent versions,
fail-closed future months and the exact origin/account guard. Browser regression:
`tests/season/month-preview-native.mjs` (Chromium or WebKit, isolated synthetic
auth and network fixtures; never real accounts).

`tests/season/bundle-sandbox-native.mjs` tests a deliberately synthetic future
bundle under the preview CSP and opaque-origin iframe; it cannot read the fake
account's parent document, local storage or cookies and cannot call an API.
`tests/season/runtime-native.mjs` uses Playwright's synthetic clock to check the
approved-bundle timer and resume path at winter and summer month boundaries,
including skipping a month with an unapproved Live entry. Neither test adds a
real future month to the shipped manifest.
