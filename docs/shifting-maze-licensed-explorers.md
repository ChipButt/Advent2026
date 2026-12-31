# Shifting Maze: licensed final explorer assets

The previous private planar candidate ca7aeaa8 was retained; only explorer artwork and renderer adjustments are changed in this descendant. No gameplay logic, scoring, save state, guide, tile layout or migration was changed.

Source: Crowware, *Dungeon Delver v1.2*, https://crowware.itch.io/dungeon-delver — publisher's genuine free download retrieved using the official no-payment path on 31 December 2026. Included LICENSE.txt explicitly permits commercial project use, modification, publication, distribution and selling projects containing these assets; no asset resale (including editable source resale as an asset collection). Credit optional; credit included here. Original sheets, ZIP, Aseprite files and attack animation are **not distributed**. Only game-specific idle/walk artwork is incorporated. Publisher discloses AI assistance to pixel art and animation scripting; all movement frames are the pack's complete authored frame sequences, not synthesized gait. The paid reference sprite sheet provided by the owner was not copied or used.

Four characters: Mara Flint — Rogue; Elias Vale — Knight; Nia Ash — Ranger; Rowan Pike — Mage. Every explorer has four cardinal directions, eight real idle poses and eight real walking poses. Exact per-colour run-length editable SVG path geometry encodes source pixels on a common crop. PNG/APNG runtime caches preserve the geometry using nearest-neighbour sampling for decoded compositor performance; idle animation uses the publisher's individual frame timings, walk uses 105ms/frame. Reduced-motion mode uses a static SVG. No raster embeddings in SVGs. The user requested unarmed explorers, so the publisher’s six-layer Aseprite source is used to remove held swords, shields, staff and bow while preserving the original pose timing, cloak, legs, body and head. Equipment and hand layers share pixels; local material masks remove the items and preserve the sleeves, with small matching wrist/glove repairs when the prop obscured them. The attached feather is costume, not a held item. All assets and matching caches regenerate together. Current 40-turn maze rules and leaderboard are unchanged.

Regeneration: obtain authorized publisher ZIP separately, extract Dungeon-Delver folder, install Pillow, then `python3 tools/maze-crowware-vectorize.py /path/to/Dungeon-Delver`. Full source hash:
9cf3b1eb151b2476e95c1ae0a29ecb5fe1e1f0cbb53ea4c02bb65e81d21e5ec5  /tmp/maze-license-download/Dungeon-Delver-v1.2.zip

Run the recorded six-turn legal challenge at both phone widths:
`WIDTH=320 node tests/arcade/shifting-maze-licensed-native.mjs`
`WIDTH=390 RECORD=1 node tests/arcade/shifting-maze-licensed-native.mjs`
Set CHROMIUM to the installed Chrome executable for hardware-accelerated Metal capture if desired. Test fixtures are isolated and do not send any game or account data to production. User approval of character art remains required.
