# Jigsaw: monthly picture additions

Current approved collection: 18 original 512×512 WebP pictures, IDs `puzzle-01` to `puzzle-18`. Next ID: `puzzle-19`.

1. Prepare new individually composed square 512×512 WebP illustrations, review actual artwork with Chip. Add only approved images to `games/arcade-ranked-jigsaw/assets/table-pictures/` using the next unused IDs (no renaming, replacement or reuse of IDs).
2. Append their ID/title pairs to the single shared `assets/elfington/jigsaw-pictures.js` list. Both table picker and native puzzle read this same catalogue. Increment its query-string cache version in `index.html` and `games/arcade-ranked-jigsaw/index.html`. The gallery automatically paginates three images on very compact phones and nine elsewhere.
3. Add a new append-only database migration inserting the matching IDs/titles into `elf_arcade_private.jigsaw_picture_catalog` (no row deletion/rekeying). Keep image bytes for every previously published ID. Never rewrite existing migrations or saves. The server accepts only registered IDs, not arbitrary filenames.
4. Run the Jigsaw SQL and native browser regressions and actual gallery journey; verify the new ID is selectable, existing saved puzzle resumes unchanged, same piece count earns same Tickets regardless of picture, and no old IDs disappear. Review photos/layout before deployment.

One unfinished puzzle per account. Picture additions must not discard it, modify its generation/seed/tokens/placed pieces, or affect previous receipts. A completed puzzle can be played again as a fresh generation.
