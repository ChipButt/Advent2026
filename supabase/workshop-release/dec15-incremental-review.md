# Incremental merchandise review — 2026-12-16 02:00 UTC

**Draft only; not approved or executable.** Fresh-install release must not be replayed on the changed Live baseline.

Compared all six divergent function definitions in Live and Workshop. Differences are additive merchandise changes: held-item ownership and equip handling, companion accessory price additions, and expanded tree topper exclusivity. Existing rehome/adoption and cottage validation logic is retained in the compared definitions. The avatar constraint also differs (Live 42f051312ac840e6c6006092930f8deb; Workshop bb17465f81daee2882bed73f5255b69a).

The two standalone merchandise migrations contain 262 distinct catalogue keys; 0 already exist in Live, with 0 price/category/reusability conflicts in the inspected keys. No rows changed. Candidate incremental package should use the final Workshop constraint, exact six final definitions, and only missing catalogue entries; guard against baseline drift and preserve all existing catalogue rows, inventories, gifts, companions, cottages, wallets, profiles and race records. Check helper compatibility and constraint widening before generating executable SQL.

| Function | Live MD5 | Workshop MD5 |
|---|---|---|
| elf_village_private.check_elf_clothing_variant() | be2c740c26b96c9fcbf7caf92d5fba86 | 2b97c083485e6bcb9706d5a1e9ff6e6a |
| elf_village_private.companion_checkout_price(p_item text) | c3329bf55f3eb496ad603a92cd115914 | e77199a21692264046da9a39f6e97f6d |
| elf_village_private.gift_owned_available(a uuid, p_item text) | d026e62f2105f69f2b23aa1c1293b336 | 17c37b2f171a7c99562f7df8fa68996d |
| public.elf_village_purchase(p_kind text, p_item text) | 4a10c54974d140bfdbe130e786ffabe6 | b02f57bfb643099a7843b234a8475273 |
| public.elf_village_save_cottage(p_design jsonb) | 478221c5c8ab25fe4023c1ed226d1e93 | 1143937325737f4dcdf02ff4c02d2cb3 |
| public.elf_village_shop_equip(p_item text) | ca5b1cd5cc762aa9ff76dee6c542e921 | e87c83c526c4c56e6d9ce8e33e756b19 |

Remaining: reconcile newer main client fixes, disposable incremental rehearsal, authenticated mobile acceptance, tour verification. No Live writes or notifications.

## December 16 03:00 UTC — constraint and ACL compatibility
- Rechecked both databases read-only. The avatar constraint differs only in allowed numeric values: outfit IDs 13–32 and held IDs 16–38 are added; no existing values removed and the remaining expression is identical after normalizing numeric arrays. This proves widening, not arbitrary constraint replacement.
- Six divergent function hashes rechecked; 6/6 function ACL strings match between environments. No ACL differences. Preserve existing Live ACLs in any incremental migration.
- No unseen Workshop Humbugs. No Live writes. Incremental SQL execution and authenticated acceptance remain unverified.
