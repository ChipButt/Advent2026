# Solitaire — private post-launch tabletop candidate

This is a self-contained, unregistered Classic Klondike preview. Open
games/table-solitaire/index.html through a local static web server. It is
not part of the January release and does not contact the app database,
award Tickets/Snowballs, or modify any real player's records.

## Player experience
- Genuine seven-column tableau, one-card stock draw, waste recycling,
  four suit foundations, alternating descending tableau runs, Kings into
  empty columns, automatic reveal of uncovered cards.
- Drag a card or valid stack with mouse or touch; tap select and tap
  destination; double-tap to move a card to its legal foundation.
- Undo, legal-move hints, optional collection once the remaining tableau is
  fully exposed and stock/waste are empty. No timer.
- Every move, stock draw, undo and new deal saves locally. A fresh deal uses
  an independently verified, solvable seed (80 distinct deals).
- Editable original card and table artwork (SVG paths in cards.mjs and
  cover.svg); animated physical deal, card relocation, card flip and
  victory cascade. Reduced-motion supported; no continuous animation loop.
- Current preview persistence is device-local, not account storage.

## Integration gate after Chip reviews the preview

1. Confirm visual quality, draw-one rules, difficulty/number of deals, and
   reward policy with Chip. Do not infer a ticket count from existing titles.
2. Add a solitaire entry to the Table Games catalogue and explicitly
   register its native path and cover artwork. Add contextual instructions
   (one page; do not show a redundant Next button).
3. Mint the deal seed with an authoritative attempt ID, bind it to the
   signed-in player and a pinned reward policy, and save one active game
   per player. Do not use the preview's local-only state as authoritative.
4. Send/replay a compact validated action transcript (draw, source, target,
   undo) at checkpoint and completion. Validate the exact initial shuffle,
   complete legal card conservation after each action, and all 52 cards in
   correct suit foundations. Only the server may award tickets after a
   proven win. Use idempotent settlement and existing result/Wallet UX;
   reject repeated or forged receipts. No tickets for an unfinished run
   unless Chip explicitly chooses a different policy.
5. Exercise fresh/returning players, exit and reconnect, family-account
   switching, same-game save/restore, duplicate completion, wrong/modified
   seed/move transcript, genuine complete receipt, resolution bonus and
   weekly-exclusive currency behavior before deploying to Workshop.
6. Only deploy Live after Chip approves the isolated Workshop release.

## Tests
node tests/solitaire/engine.test.mjs validates the exact 154-action proof
(seed 5) and all 80 supplied deal proofs. The browser test
tests/solitaire/native.mjs launches its own loopback fixture and exercises
trusted native input, save/restore, validation, UI fit, modal navigation,
undo and a full actual 154-action win when SOL_FULL=1. Choose
SOL_ENGINE=webkit or Chromium, SOL_SIZE=320|390|desktop, and
PLAYWRIGHT_MODULE/optional Chromium executable when using local tooling.
No test requires a real account or external network.
