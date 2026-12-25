# Deterministic arcade replay investigation

Christmas Dash proof of concept uses the exact native pure engine, a seeded 60 Hz simulation, bounded command trace, server wall time, and service-only verified settlement. The game is **practice only**; the candidate validator stays disabled until its native 3D renderer adopts fixed-step simulation, records actual input and is verified through the opaque iframe, and the Edge service is separately deployed and tested. No live deployment is included. This verifies scores, not human input: solver bots remain possible. The existing daily currency caps apply to every future verified settlement.

Native code audit:
- Christmas Dash has a pure injected-RNG engine; current native renderer uses variable delta and external Three/GLTF assets. Preserve the native 3D art; test its asset/module access from a sandboxed frame.
- Chimney Drop In and Present Stack provide seeded simulation engines and are good next fixed-step replay candidates.
- Snowball Knockdown has seeded round configuration and fixed Matter steps; pin the exact engine and verify per-launch state, cross-runtime golden and CPU bound.
- Gift Bubble Shooter has seeded random but variable step; resolve each legitimate shot server-side at fixed step until collision.
- Santa Sorting Shift already has deterministic item streams and IDs; replay pick/drop and conveyor at a fixed step.
- Santa Letter Sort and North Pole Pizzeria can use server-owned letter/order streams and authoritative validation of each action.
- Santa Invaders, Tiny Ski Run, Snowy Crossing, Snow Shoveller, Block Breaker and Workshop Watch need deterministic engine extraction/step and action contracts before ranked scoring. No legacy client score is rewarded.
- Jigsaw needs authentic piece identification and placement; legal action traces cannot establish that a human solved it.

The Edge gateway accepts only owner attempt and bounded trace, verifies via the exact versioned engine, and commits using a service-role-only function. No client score, seed, service key or hidden state is accepted from players. The verification budget is bounded below Supabase's two-second worker CPU limit in test, but deployed runtime still requires measurement.
