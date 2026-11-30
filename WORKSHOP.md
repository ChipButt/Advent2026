# Elflympics Workshop

See [AGENTS.md](AGENTS.md) for the current release policy and branch-specific safeguards.

The live app and Workshop are separate Cloudflare Pages projects backed by the same repository. On 30 November 2026, updates are applied to both environments and playtesting happens on Live. From 1 December 2026, work takes place in Workshop and only owner-approved changes are promoted.

Workshop keeps all 24 events unlocked, with no production account or competition-score writes. The deployable game source is `games/`; the `workshop-games/` archive and original GameBox imports are not production assets. Never overwrite approved game files with an old import. Preserve production configuration and data on every release.
