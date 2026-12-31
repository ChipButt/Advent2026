# January 2027 welcome notice

The ordinary competitor-message dialog now offers a four-page message from May Aura the Mayor, covering the new Arcade, Wellness Centre, and the five January resolutions chosen in My Cottage beneath the thank-you letters. The daily ticket boost ends at UK midnight.

* Date gate: 1 January 2027 00:00 UTC through the end of January (UK winter time), expanded Elfington world, signed-in player with completed onboarding and ready profile. Isolated finale preview is also supported; Workshop admin mode does not show player notifications.
* Genuine server organiser messages take precedence and retain the existing acknowledgement RPC. The January message is not inserted into the server queue and has no database migration or broadcast action. Got it or Skip remembers completion in localStorage per account on that device; different devices can each show it once.
* Existing Mayor, Arcade, Wellness and resolutions artwork is reused. All four pages use the existing notification shell and normal interaction; only this release notice's styling is scoped.
* Test: from repository root, `PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs CHROMIUM=/path/to/chrome node tests/ceremony/january-welcome-actual.mjs`. Uses real app code, mocked account and backend, fixed release-date fixture, muted test browser. Checks all four pages at 390×844 and 320×568 without overflow, navigation, acknowledgement/reload, real server message priority and RPC, and no pre-midnight popup. No live data or server requests.
* Do not send a duplicate broadcast for this built-in welcome. No independent publishing or production changes were made.

Follow-up: May Aura introduces herself on page one and appears unboxed as a speaking head-and-shoulders character on all pages. Her mouth uses timed animated SVG movement for every new page (reduced-motion users see the static smile). The current resolution scroll SVG is referenced, not duplicated. Optional RECORD_SPEECH=1 creates 60 actual browser frames at first-page motion; render silently at 15 fps for review.
