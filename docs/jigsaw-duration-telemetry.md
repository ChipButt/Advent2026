# Jigsaw active solving time (2027-01-01 onward)

Purpose: calibrate completion-only ticket awards by comparing median solving time between piece counts. This is not a player-visible timer, score, or reward condition. No ticket formula changes.

## Measurement
The game accumulates milliseconds using the monotonic browser clock only while the puzzle is running and visible. Help, reference view, background/hidden tab, exit and loading/reload are excluded. Pointer interaction refreshes a 60-second inactivity allowance (so normal thinking time counts); clock gaps over 30 seconds from browser suspension are not counted. An unattended foreground screen cannot be distinguished perfectly from a player thinking, so measurements are estimates. The first minute of inactivity can count; subsequent inactivity does not. A sudden browser process termination may lose the last unsent interval (heartbeat every 10 seconds); explicit exit and hide flush the latest snapshot.

Only completed fully timed generations created on/after 2027-01-01 are eligible. Existing prelaunch/legacy untimed partials, impossible timing, scrapped or incomplete runs are excluded. Telemetry cannot alter completion or tickets. The server validates nonnegative integer delta, time against its active reservation wall budget, and idempotent logical save IDs. Concurrent or lost-response retries cannot add an acknowledged delta twice; the accepted total persists across reservation renewal. An unsent offline delta that cannot be verified against the current reservation budget invalidates that sample, not the puzzle. Client timing is not anti-cheat proof; aggregate use only.

The operator reporting path returns only piece counts, sample counts and median active milliseconds. No user identifiers, picture names, or individual timing rows are exposed in the report. Access is restricted to the DB operator; do not grant player access.

```sql
select piece_count, completed_samples,
       round(median_active_ms / 1000.0, 1) as median_active_seconds
from elf_arcade_private.jigsaw_duration_summary()
order by piece_count;
```

Use the same definition for each size and compare only adequate cohorts; report sample counts and acknowledge outliers/foreground-idle limitations before any reward recommendation.

Deployment: apply the private Jigsaw v3 table progress migration first, then `20261227000090_elfington_jigsaw_telemetry.sql`, then publish the matching app candidate. Verify isolated hosted data and physical foreground/background behaviour before opening. Existing rewards and historical Elflympics scores remain unchanged.
