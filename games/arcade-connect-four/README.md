# Connect Four — isolated Elfington prototype
This standalone, playable Table Games preview is deliberately **not in the release catalogue**, does not call the arcade API, and does not award tickets. Open `games/arcade-connect-four/index.html` from any private local HTTP server.

## Player experience
Seven column buttons and direct board taps; 1–7 or left/right plus Enter to drop a red counter. Three deterministic computer difficulties, animated physical counter drops, alternating turn cue, highlighted four-in-a-row, win/draw/loss result, session match record, help, sound and a confirmation before throwing out an unfinished match. The board, original counter/wood artwork, and standalone icon use SVG/CSS and no external assets. All visuals are static between actions; reduced-motion preference is respected.

## Rules and proof
`rules.mjs` is pure and deterministic. A match proof is `{version:"connect-four-1",level:"easy"|"normal"|"hard",columns:[...human columns]}`. The verifier validates move legality and terminal state, reconstructs each opponent move and board and rejects moves past terminal. It does not trust client scores; the displayed record is only a local preview record.

## Future release integration (not done in this branch)
1. Review the private visuals and game experience. Decide ticket rates against actual completed-match duration and difficulty, including the minimum completed-match ticket award (loss/draw included). No ticket policy is implied by this preview.
2. Port **the exact versioned deterministic rules and opponent move selection** to the authoritative backend (or authoritative action RPC). Check differential replay across PHP/JS/Postgres implementations as applicable. Server creates match with verified difficulty; persist board, turns and terminal result under account-scoped active lease, reject duplicate/illegal/full-column moves and moves after terminal, idempotent action receipts and exactly-once settlement. A client-supplied proof or winner alone is not authoritative.
3. Hook table guide/mark and title into existing Arcade hub, with normal in-game settings/help, saved run actions and shared result/exit system. Resume must use server-derived state and preserve completed receipt; active unfinished matches are not completed matches. Do not award standalone-preview local scores.
4. Use the scoped player/game save RPC and one active running lease per player; test same-game two players, other parked game, offline retry, cross-device resume and exactly-once wallet payout. Keep feature behind disabled verified registration until approved.
5. Retest via actual parent/iframe at 320/390, actual iPhone Workshop, and repeat match completion and navigation before Live approval.

## Playtest
`node tests/arcade/connect-four-preview-native.mjs` with local HTTP server and Playwright installed. Optional `PLAYWRIGHT_MODULE`, `CONNECT_FOUR_URL`, `CHROME_PATH`, and `CONNECT_FOUR_SCREENSHOTS`. Tests cover all four line directions, opponent immediate block, invalid/past-terminal proof rejection, full native loss/win/draw matches and exact replay, touch, keyboard, sound, help, reset cancel/confirm and viewport bounds in Chromium and WebKit.
