# Elfington Arcade — server verification, 2027

The public Arcade opens using the database clock at 00:00 UK on 1 January 2027. This branch is an isolated implementation candidate. No production migrations, deployment, or game enablement are implied.

## Verified scoring architecture

Every published cabinet must have one authoritative ranked flow; there is no separate practice selector. Titles not yet verified stay unavailable. Historical 2026 Elflympics events, official attempt rankings and score history are unchanged.

- The thirteen SQL-native games use server-owned challenge/position/hidden state and legal moves: Mahjong, Star Battle, Potion Sort, Battleships, Word Tiles, Ice Links, Arrow Escape, Word Salad, FourFold, Shift in Maze, Festive Blocks, Letter Sort and Jigsaw. 
- Fixed-step replay games use a stored server challenge, direct native input recording, and versioned independent server replay. The Edge verifier authenticates the attempt via the existing competitor guard before running bounded verification, then calls a service-only settlement RPC. Browser clients cannot submit a score, seed, actor, objective, or currency amount. Only the Edge process derives these values.
- Christmas Dash, Cookie Co., Chimney Drop-In, Present Stack, Sorting Shift, Snowball Knockdown and Bubble Shooter are cumulative candidates for this pathway. Each needs native/browser and SQL regression plus a deployed verifier smoke test before enablement. The native game artwork, controls and engine rules are preserved where practical, with explicit fixed-step ranked rounds instead of unbounded client timing. 
- Snowball Knockdown uses native pinned Matter 0.20.0 with at most three rounds and 1500 active physics steps; freezes at a settled aim state, preserving a fair shot challenge while protecting the free verifier CPU budget.
- The service computes meaningful eligibility from actual successful objective(s) (e.g. candies/gifts, rows cleared, cans down), not idle time or arbitrary points. The daily payout cap is independent of scores; legitimate completed runs continue to rank after the cap.

## Currency and anti-abuse

Every valid, eligible Arcade completion may earn two normal Tickets, up to ten across all cabinets per UK day. The weekly selected cabinet also awards up to two Snowballs, separately capped at ten per UK day. A feature choice must be configured by the operator; no schedule is silently created. A run started in a prior week continues to qualify for normal Tickets, but not for the expired weekly Snowball bonus.

Receipts are unique by server attempt and bonus receipt. Actor locks serialize scoring, wallet/ammo, and retries. Reusing a request or trace returns the original verified receipt, and cannot mint duplicate currency. The separate Arcade schedule, ledgers and score tables do not touch historical race attempts.

A browser-based game cannot prove that a human operated the controls. Solvers and automation can reproduce legal play, even against a server validator. Wall-time checks, one active attempt, bounded attempts, cooldowns, per-actor cap and objective checks limit exposure. Do not describe any game as completely cheat-proof. No client score is accepted.

## Deployment

The public Edge endpoint must be deployed and smoke-tested using the correct Supabase project only after owner approval. It uses environment-provided project keys; no credentials stored in source. CORS is restricted to configured app origins. Static CORS is scoped only to public native modules/assets required by opaque sandboxes. Test real authentication and entitlement on Workshop before any production release; do not enable an unfinished validator just to fill a cabinet. 
