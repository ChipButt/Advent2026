# Elfington 2026 Hall of Fame restoration

Restores the already reviewed V6 archive artwork, which was held in an earlier
private candidate rather than integrated into the December 31 Arcade source.
The village fork between Adoption Centre and General Store now branches around
the same V6 cabinet that opens at close-up. The monument is a keyboard-accessible
map control. The normal historical standings view remains accessible through
the Hall (internal Standings route), with Overall Leaderboard, Personal Awards,
Event Leaderboards and existing ceremony access. Village remains the active
navigation location when the archive opens.

Approved complete cabinet and original 2026 podium photograph are restored
unchanged; the skis, trophy cups, ceremony photo and original game mementos
are contained in the exact V6 artwork. The snapshot contains only existing
public-facing leaderboard display names, positions, scores, event display
results and totals — no account IDs, email, metadata or private records.
Read-only verification on 31 December 2026 against actual Live
`overall_standings` / `event_standings` returned 29 standings and 459 official
event rows across 24 events. Real top three: The Amazing Miss J, G-ippee Ki-Yay,
Coggers. The score display for Miss J is 2107 (numeric internal total 2108),
retaining the historical published display field. Live reads the existing
authoritative views; isolated Workshop renders the official archive snapshot,
never the synthetic medal fixture or isolated test score records.

Workshop's existing explicitly identified ceremony preview remains a rehearsal;
Live replays the real server-provided closing ceremony. No change to scores,
medals, rewards, accounts or production data, and no new database migration.

Public access was independently verified before retaining the snapshot: both
Live views grant SELECT to `anon` and `authenticated`. A read-only transaction
under the actual `anon` role returned all 29 standings and all 459 event rows,
matching the authenticated count. The snapshot carries fewer columns than the
already publicly accessible views.

The January welcome now includes the actual Hall cabinet and one brief Mayor
narration immediately before the resolutions page. All original approved
narration and imagery remain unchanged.

## Player-facing closing ceremony replay (31 Dec follow-up)
The Hall now has exactly one player-facing **Replay 2026 Closing Ceremony**
action. It requests the existing short ending even if first-time progress is
present; explicit replay does not mark the ceremony complete, modify the normal
progress key, change reward balances or replace Workshop preview standings.
The old full/short/fresh rehearsal controls remain outside the Hall for isolated
controlled previews only.

Live retains the official authenticated ceremony-summary RPC and crowd source.
Workshop cannot access Live's authenticated personal and award summary. Its
Hall replay uses only the real official podium/crowd/public avatar fields from
the prior approved archive (anonymized IDs and public appearance saved Dec 30,
not an exact historical clothing snapshot), and a collective results card rather
than fabricated awards or a personal result. The source's public leaderboard
avatar access was verified under `anon` (29/29 avatar records); it contains no
private awards, account IDs or emails.

The right-side keepsake photograph was moved down slightly so the original
Elflympics 2026 logo remains fully visible. No redrawing or replacing the
approved photo, cabinet or trophies.
