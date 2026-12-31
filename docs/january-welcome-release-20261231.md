# January 2027 welcome notice

The ordinary competitor-message dialog now offers a four-page message from May Aura the Mayor, covering the new Arcade, Wellness Centre, and the five January resolutions chosen in My Cottage beneath the thank-you letters. The daily ticket boost ends at UK midnight.

* Date gate: 1 January 2027 00:00 UTC through the end of January (UK winter time), expanded Elfington world, signed-in player with completed onboarding and ready profile. Isolated finale preview is also supported; Workshop admin mode does not show player notifications.
* Genuine server organiser messages take precedence and retain the existing acknowledgement RPC. The January message is not inserted into the server queue and has no database migration or broadcast action. Got it or Skip remembers completion in localStorage per account on that device; different devices can each show it once.
* Existing Mayor, Arcade, Wellness and resolutions artwork is reused. All four pages use the existing notification shell and normal interaction; only this release notice's styling is scoped.
* Test: from repository root, `PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs CHROMIUM=/path/to/chrome node tests/ceremony/january-welcome-actual.mjs`. Uses real app code, mocked account and backend, fixed release-date fixture, muted test browser. Checks all four pages at 390×844 and 320×568 without overflow, navigation, acknowledgement/reload, real server message priority and RPC, and no pre-midnight popup. No live data or server requests.
* Do not send a duplicate broadcast for this built-in welcome. No independent publishing or production changes were made.

Follow-up: May Aura introduces herself on page one and appears unboxed as a speaking head-and-shoulders character on all pages. Her mouth uses timed animated SVG movement for every new page (reduced-motion users see the static smile). The current resolution scroll SVG is referenced, not duplicated. Optional RECORD_SPEECH=1 creates 60 actual browser frames at first-page motion; render silently at 15 fps for review.

Third pass: twelve same-size pages tell a genuine visual tour. Arcade exterior is the open-state vector produced by the actual Village `openMapArcade(mapArcade())` source, without construction clutter. The Arcade room, machine selection and unfiltered Table Games gallery are actual signed-in private app screenshots captured against 5591bc4's source with fixture catalog data; table gallery shows all six games, including the last row, and the search field is empty. The Wellness exterior, reception and all four activities are actual in-app captures of the same integrated candidate. These screenshots have only been cropped/resized, not redrawn or composited into conceptual UI. The resolution scroll references the live artwork path rather than copying pixels. All image assets are versioned in assets/elfington/january-tour (except the existing resolution SVG). The modal has identical measured dimensions on every page at a given viewport, including a reserved space for Skip on the final page. No changes to existing server notification logic.

The Wellness building is the exact runtime mapArt() composition (original gym-map.png plus its existing lettering and shadow), rendered at native-quality resolution for the tour rather than enlarging the tiny map screenshot.

Fourth pass: the exact requested personal New Year greeting and conversational first-person narration on all twelve pages, preserving the same artwork, page dimensions, and all existing interaction logic. The native test also checks narration remains inside its content area on both phone sizes.

## Chip Tester replay in Workshop

A purple **Preview January Welcome** profile tile is available only to the one
authenticated Workshop competitor matched by its exact profile UUID, verified by
a read-only lookup against the isolated Workshop database. It requires the
trusted isolated Workshop host/configuration and a loaded, matching own profile;
a coincidentally identical display name grants nothing. It is not exposed as a
profile action in Live or to another Workshop account. Chip Tester's actual
automatic January welcome is suppressed in isolated Workshop only. Other
players retain the existing automatic welcome gate.

Opening the preview uses the same production tour and page-one reset, with
a separate ephemeral preview-owner state, not a queued notification. Skip
and Got it close the preview without writing the seen key, calling the real
acknowledgement RPC or altering server messages. The same action is repeatable.
Sign-out/account changes clear preview state through the existing message reset.

Run `PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs CHROMIUM=/path/to/chrome node tests/ceremony/january-welcome-tester-preview.mjs`
to exercise the actual Workshop preview with 390×844 and 320×568 phones (three
replays including a full tour), another Workshop account with exactly the same
display name but a different ID, and the Live host with the tester's fixture ID.
Tests use mocked accounts/backend and a muted browser. No production or Workshop
data is modified.
