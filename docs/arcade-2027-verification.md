# Elfington Arcade — server verification, 2027

The public Arcade opens using the database clock at 00:00 UK on 1 January 2027. This branch is an isolated implementation candidate. No production migrations, deployment, or game enablement are implied.

## Verified scoring architecture

Every published cabinet must have one authoritative ranked flow; there is no separate practice selector. Titles not yet verified stay unavailable. Historical 2026 Elflympics events, official attempt rankings and score history are unchanged.

- The thirteen SQL-native games use server-owned challenge/position/hidden state and legal moves: Mahjong, Star Battle, Potion Sort, Battleships, Word Tiles, Ice Links, Arrow Escape, Word Salad, FourFold, Shift in Maze, Festive Blocks, Letter Sort and Jigsaw. 
- Fixed-step replay games use a stored server challenge, direct native input recording, and versioned independent server replay. The Edge verifier authenticates the attempt via the existing competitor guard before running bounded verification, then calls a service-only settlement RPC. Browser clients cannot submit a score, seed, actor, objective, or currency amount. Only the Edge process derives these values.
- All fifteen replay cabinets are represented: Christmas Dash, Cookie Co., Chimney Drop-In, Present Stack, Sorting Shift, Snowball Knockdown, Bubble Shooter, Block Breaker, Santa Invaders, Snow Shoveller, Snowy Crossing, Tiny Ski Run, Christmas Village Hunt, Snowy Sweets and Workshop Watch. Each needs native/browser and SQL regression plus a deployed verifier smoke test before enablement. The native game artwork, controls and engine rules are preserved where practical, with explicit fixed-step ranked rounds instead of unbounded client timing. 
- Snowball Knockdown uses native pinned Matter 0.20.0 with at most three rounds and 1500 active physics steps; freezes at a settled aim state, preserving a fair shot challenge while protecting the free verifier CPU budget.
- The service computes meaningful eligibility from actual successful objective(s) (e.g. candies/gifts, rows cleared, cans down), not idle time or arbitrary points. The daily payout cap is independent of scores; legitimate completed runs continue to rank after the cap.

## Currency and anti-abuse

Every valid, eligible Arcade completion may earn two normal Tickets, up to ten across all cabinets per UK day. The weekly selected cabinet also awards up to two Snowballs, separately capped at ten per UK day. An automatic 28-week rotation starts on the UK Monday of 28 December 2026, opening with Mahjong Solitaire from 1 January. The server selects one eligible cabinet per UK week on authenticated access (no cron or seeded production row), skips an unavailable cabinet, records the fallback for that week and rotates automatically at UK midnight on Mondays. All 28 are visited once in the normal cycle and the rotation repeats. A run marked featured at start retains its same-week bonus if the weekly cabinet is subsequently changed. A run started in a prior week continues to qualify for normal Tickets, but not for the expired weekly Snowball bonus.

Receipts are unique by server attempt and bonus receipt. Actor locks serialize scoring, wallet/ammo, and retries. Reusing a request or trace returns the original verified receipt, and cannot mint duplicate currency. The separate Arcade schedule, ledgers and score tables do not touch historical race attempts.

A browser-based game cannot prove that a human operated the controls. Solvers and automation can reproduce legal play, even against a server validator. Wall-time checks, one active attempt, bounded attempts, cooldowns, per-actor cap and objective checks limit exposure. Do not describe any game as completely cheat-proof. No client score is accepted.

## Deployment

The public Edge endpoint must be deployed and smoke-tested using the correct Supabase project only after owner approval. It uses environment-provided project keys; no credentials stored in source. CORS is restricted to configured app origins. Static CORS is scoped only to public native modules/assets required by opaque sandboxes. Test real authentication and entitlement on Workshop before any production release; do not enable an unfinished validator just to fill a cabinet. 

## Proposed weekly rotation (operator approval needed before deployment)

1. mahjong
2. christmas-dash
3. word-tiles
4. snowball-knockdown
5. star-battle
6. present-stack
7. fleet-battle
8. north-pole-pizzeria
9. ice-links
10. santa-invaders
11. fourfold
12. tiny-ski-run
13. christmas-potion-sort
14. santas-sorting-shift
15. jigsaw
16. chimney-drop-in
17. word-salad
18. block-breaker
19. shift-in-maze
20. snowy-crossing
21. festive-blocks
22. christmas-village-hunt
23. santa-letter-sort
24. workshop-watch
25. santas-arrow-escape
26. snow-shoveller
27. snowy-sweets
28. gift-bubble-shooter

## Exact Edge browser origins

The verified Cloudflare Pages Workshop project has only its canonical `https://elflympics-workshop-2026.pages.dev` subdomain (no custom domain), and the production app is `https://advent2026.chipinworks.co.uk`. The authenticated replay endpoint defaults to these two exact origins, never a wildcard. The public static game assets need anonymous CORS for opaque sandbox module loading, but the Edge endpoint never accepts an opaque `null` origin or a game iframe JWT. No Edge deployment or live feature activation is authorised by this candidate.
