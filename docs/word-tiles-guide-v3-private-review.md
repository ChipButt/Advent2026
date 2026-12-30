# Word Tiles guide V3 (private)
Base 0856fff23162310fe5ea2373f139aa35033aaaec. No gameplay, AI, SQL,
difficulty tuning, ticket calculation or deployment change.

Three dedicated player-facing guide pages use the already established fixed
cabinet title/pager/leaderboard/ticket/footer. Page 1 explains play and
controls; page 2 describes ordinary rules, seven-tile bonus, eligibility and
beating the opponent. No exact internal reward calculation. Page 3 has Easy,
Normal and Hard selection buttons; no duplicate selector on earlier pages.
Start is visibly inactive on pages 1–2 and on unselected page 3. Explicit
selection updates the matching leaderboard and enables Start. Going back
and forward retains selection. Existing saved matches can still resume.

Native 320, 390 and 1280 verified exact same chrome rectangles for all three
pages, no clipping or scroll, actual chosen level passed to authoritative
SQL start, no premature start, and completed real matches. Compact durable
park/resume retains pending letter and exact board. Real invalid-word edit
and same-ID lost-response retry still pass.

Final actual settled results: Easy 158–73 win, 43 Arcade pts/4 tickets;
Normal 189–175 win, 54 pts/5; Hard 171–347 loss, 42 pts/4. These automated
legal turns are proof of wiring/settlement, not human play-rate estimates.
Files: proofs/word-tiles-guide-v3/{320,390,1280}.log.
