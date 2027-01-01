# Solitaire — private post-launch tabletop candidate

Classic Klondike has a self-contained preview and a separate authoritative ranked mode. Open games/table-solitaire/index.html through a local static web server for preview play. The preview does not contact the app database, award Tickets/Snowballs, or modify real player records. The ranked database row is disabled until the owner explicitly approves activation.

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

## Ranked integration and activation gate

1. Confirm visual quality, draw-one rules, and activation with Chip. Ranked policy is 100 verified points (10 tickets before standard resolution boost) per completed deal, no timer or reward for abandonment.
2. Add a solitaire entry to the Table Games catalogue and explicitly
   register its native path and cover artwork. Add contextual instructions
   (one page; do not show a redundant Next button).
3. Implemented: game-specific migration 20270101023300 mints a server seed and legal suit permutation, avoiding the last 12 base seeds. Each attempt binds the signed-in player, standard score policy and durable lease. Ranked mode never uses preview storage.
4. Implemented: compact legal action transcript (draw [d], undo [u], or [source kind,source column,source index,target kind,target column]); saved prefix and final proof reconstructed in SQL, legal rank/color/run constraints enforced, 52 foundations required, 4096-input bound, minimum 60 seconds of verified active play to deter instant proof farming. Only existing idempotent server settlement credits the wallet. No tickets for unfinished play, abandonment, or duplicate completion.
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
Additional ranked tests: tests/solitaire/ranked-sql.mjs uses disposable PGlite for all 80 deterministic deals, cross-account denial, saved transcript prefix, idempotent receipt, no early/invalid/abandoned payout, leaderboard, daily multiplier, exclusive featured reward, and optional combined Connect Four migration. tests/solitaire/ranked-native.mjs uses a real sandboxed iframe and native touch to solve the full transformed deal, close/reopen a saved prefix, and deliver exactly one legal finish proof. No test requires a real account or external network.
