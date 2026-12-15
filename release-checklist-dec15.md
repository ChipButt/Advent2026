# December 15 release checklist

2026-12-15: Workshop head 3197e4f1f3e1d8a9816508a1ed5faccae4f4f91d. New 107-award milestone changes were missing from the ordered release SQL. Added V7 award activity migration followed by extended milestones, inside the existing guarded transaction, and refreshed all 17 affected function parity hashes from isolated Workshop. No Live writes. No new Humbug reports.

**Not ready:** exact SQL execution and rollback on a sanitized ephemeral baseline, authenticated mobile and event regression tests, update tour and notification preview still require verification. Existing SQL guards are not proof of a successful rehearsal. No Live release authorized.


## 08:00 UTC release integrity repair
- No unseen Humbug reports.
- Workshop ordered SQL had four COMMIT and verification blocks, with SQL fragments after intermediate commits (unsafe, invalid package). Restored the clean preflight SQL whose 49 function hashes matched isolated Workshop, retained the extended awards, and appended the already-installed companion name protection migration and two function parity hashes. Single final COMMIT and verification block confirmed; synchronized standalone V7 migration with clean preflight source. No Live writes. Full disposable execution and browser acceptance remain mandatory; not release-ready.

## 10:00 UTC release parity repair
- No unseen Humbug reports. Workshop and preflight diverged; no branch reset or merge attempted.
- Seven existing function parity hashes were stale after cottage names and merchandise updates. Added three exact standalone cottage-name, merchandise expansion and premium catalogue migrations in order before final verification; refreshed audited hashes for all 10 functions defined by these migrations, including new functions. Single final COMMIT retained. Static integration only; full disposable rehearsal and authenticated mobile acceptance remain mandatory. No Live writes.
