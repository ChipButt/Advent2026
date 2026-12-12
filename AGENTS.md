# Elflympics release instructions

The app is live. The owner requires workshop-first development; never deploy individual tweaks to production without explicit release approval.
- Production: main → chipin-elflympics → https://advent2026.chipinworks.co.uk/.
- New workshop development branch: workshop-next. The old workshop branch is preserved as an archive; do not merge it wholesale.
- Workshop must use the same app and API contract as live, but entirely separate test Auth, database, storage and notification destinations. Fail closed if missing isolated configuration. Do not use the legacy local-only workshop mode for end-to-end tests.
- Before a release, review exact changes, confirm schema compatibility and additive migrations, verify workshop login/gameplay with test accounts, and obtain the owner's explicit approval. Deploy the tested code to main once; never copy test records or credentials to production. Preserve the previous production commit for rollback.
- Keep preview-only configuration separate from shared feature code. Do not publish unreviewed test controls or answer banks.
- Preserve player data, scores, accounts, balances, and all live gameplay behavior unless expressly requested.
