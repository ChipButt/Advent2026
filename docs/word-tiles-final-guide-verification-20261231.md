# Word Tiles final guide verification — 31 December

Base: exact handoff commit 3f4d5d3cb627b604e215015f695c7dc027d556a4. The only remaining requested change was the rules/scoring page. The handoff WIP's two illustrated bonus types, simple two ending cases, individual rack deductions and credit, and last-move cue are retained. The final compact layout fixes page 3's reward-note overflow while preserving 44px opponent choice controls. The approved unboxed tile-name scoreboard, central bag printed count and automatic refill are unchanged. No scoring or SQL authority change.

Native Chrome headless, muted (browser mute and WebAudio/media playback disabled), actual app shell + isolated PGlite chronological migrations, two real legal actions per size:
- 390x844 ordinary: all three guide pages fit with invariant chrome and explicit difficulty selection; ticket reward footer correct; two real word submissions/refills, exact shared tile style and 370px board, no page errors.
- 320x568 featured catalog fixture: all three guide pages fit with invariant chrome and explicit difficulty selection; snowball footer correct, no obsolete daily cap; two real word submissions/refills, exact shared tile style and 297px board, no page errors.
- First compact run identified a 4px page 3 overflow; corrected and reran. The compact fixture now correctly models uncapped featured catalog (daily_cap null) rather than reviving the historical cap.

The actual local source test is tests/arcade/word-tiles-refill-native.mjs. Env: WIDTH=320 HEIGHT=568 FEATURED=1 SHORT_CAPTURE=1 (or WIDTH=390 HEIGHT=844 SHORT_CAPTURE=1). This is real browser interaction and real SQL actions in disposable fixtures; the featured catalog check is a mocked catalog presentation only, not another completed featured settlement (previous full-match historic proofs retain that coverage).

Private preview, not a deployment or final owner signoff.

Final owner copy correction: T is the sample tile, and the instruction explicitly says “Tiles placed on the computer’s last turn are highlighted in green.” Rechecked all three current guide pages on 320x568 featured and 390x844 ordinary; both exact native tests exit 0. Reduced compact page-2 container spacing slightly to accommodate the clearer two-line instruction; no text size, controls or game board changes.
