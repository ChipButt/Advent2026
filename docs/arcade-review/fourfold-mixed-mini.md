# FourFold mixed mini-puzzles review

Private candidate, no production or Workshop deployment. Base ab3f5e0.

## Scope
- The historical practice cabinet contained three genuine mini-challenges (Cipher, Wordle, numbered Across/Down crossword), but the prior ranked cabinet only exposed Cipher. Newly issued continuous boards now rotate through all three. A seed-specific offset gives different starting challenge types.
- New attempts carry a `mini_rules: mixed-v1` marker inside the existing V2 envelope. Existing fixed-level and cipher-only V2 runs retain their exact prior behavior, including subsequent boards, and existing receipt values. Score formulas, four strikes, board-completion minimum and payouts are unchanged.
- All Wordle guesses and crossword submissions are checked by the server. Wordle uses the existing ranked dictionary, precise duplicate-letter feedback, six guesses per set and retries; crosswords use 24 deterministic layouts generated from the original curated practice clue bank, with shared crossing letters, sorted numbered clues and no secret answers in public challenges.
- Four full-width guide pages explain groups plus each actual challenge. All completed groups use bright green and a check mark, neutral words use high-contrast pale blue, selected words are gold, and cabinet controls use saturated blue/purple. Selection and scoring remain unchanged.

## Proof
- Real Chromium player shell, actual native touch controls and real disposable SQL, both 320x568 and 390x844. Three different mini-challenge types across three continuous boards, genuine Wordle feedback, three completed levels, all-green group rows, correct retained layout, final verified 68 points / 6 tickets once.
- Six-board disposable SQL route with four deliberate mini-answer errors: 165 points / 16 tickets, no payment until cash-out; duplicate settlement idempotent.
- Verified pinned cipher-only V2 continuation, legacy fixed-level receipt 17 points/1 ticket, natural four strikes before clearing a board zero points/tickets, 120 deterministic boards equally split between the three new mini types, exact repeated-letter Wordle marks. Full migration chain from approved 17 tested in sequence in disposable PGlite.
