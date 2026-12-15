# December 15 release checklist

2026-12-15: Workshop head 3197e4f1f3e1d8a9816508a1ed5faccae4f4f91d. New 107-award milestone changes were missing from the ordered release SQL. Added V7 award activity migration followed by extended milestones, inside the existing guarded transaction, and refreshed all 17 affected function parity hashes from isolated Workshop. No Live writes. No new Humbug reports.

**Not ready:** exact SQL execution and rollback on a sanitized ephemeral baseline, authenticated mobile and event regression tests, update tour and notification preview still require verification. Existing SQL guards are not proof of a successful rehearsal. No Live release authorized.
