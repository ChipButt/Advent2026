# Garden Guard – asset provenance and licenses

This documents the **ranked Garden Guard** build, not the historical Elflympics game or the entire Elfington site. Internal ID remains `santa-invaders` for historical receipt compatibility.

| Asset | Source | License / use |
|---|---|---|
| `art/sprites.png` | Original generated fox, burr, beetle, slug, butterfly, acorns, stones and icons, packed from custom image generation specifically for this project | Not CC0; no public-domain dedication has been made. OpenAI assigns rights in output (if any) as between user and OpenAI to the extent permitted by law, subject to terms and third-party rights. [UK Terms](https://openai.com/en-GB/policies/row-terms-of-use/) |
| `art/garden.webp` | Original generated orchard background fitted to game-coordinate arch and grass | Same as above; no downloaded backdrop |
| `art/fox-walk.png` | Matched original fox artwork used as reference for a four-pose generated sprite cycle; shared cell bounds | Same as above; no third-party animation frames |
| `art/cabinet.webp` | Composition of the actual custom game sprites and orchard | Same as above |
| Fox hit reaction | Approved original fox atlas frame, procedural transform and red-tinted canvas layer in `game.js` | Original project presentation code; no external animation |
| `games/assets/gamebox/kenney/icons/Game Icons/White/2x/{home,gear,arrowLeft,target}.png` | Existing Kenney Game Icons assets referenced by native HTML; some hidden in standardized cabinet UI | Kenney publishes its game asset collection under CC0 1.0 with commercial use and no attribution requirement ([creator's license page](https://kenney.itch.io/kenney-game-assets), [Game Icons pack](https://kenney.nl/assets/game-icons)). Exact copied pack's license text is not separately bundled in this directory; retain source credit. |
| `assets/elfington/arcade-pixel.woff` and embedded copy | Original Elfington Pixel project bitmap-form font, including Arcade Action Pixel alias; see `assets/elfington/arcade-pixel-font-source.md` | Project-authored; no CC0 dedication claimed |
| `games/shared/arcade-fonts/fredoka-bold-latin.woff` (shared fallback/legacy control styles) | Fredoka Project Authors, notice `games/shared/arcade-fonts/Fredoka-OFL.txt` | SIL Open Font License 1.1, not CC0. Commercial use and embedding allowed; retain font notice |
| Shared original cabinet and tactile controls | `assets/elfington/arcade-hub.js/css`, `games/shared/arcade-hardware/PROVENANCE.md`, `games/shared/arcade-matte/PROVENANCE.md`, `tools/arcade-world/render_defence.py` | Original project vector/canvas/mesh artwork; scripts document no outside textures or meshes. Not automatically CC0 |
| `art/fox-aim.png` | Same approved original fox atlas: isolate and rotate original launcher/forearm, centered on authoritative straight projectile; remove residual magenta edge pixels | Original project adaptation of generated artwork; no CC0 dedication claimed |
| Adaptive music and game effects | `garden-audio.js`, original four-bar phrase, Web Audio oscillator/filtered noise/envelopes and sustained modulated butterfly cue; 86–154 BPM driven by nearest pest. No external musical material, samples or game RNG | Original project programmatic audio; no claim of CC0 |
| Real arcade hardware sounds | `games/shared/arcade-action-audio/` exact Sadiquecat/KlickQuik CC0 recordings; details in CREDITS.md | CC0 1.0 source recordings, trimmed and normalized; unchanged |

The previous Admurin/Gherwit winter art is **not loaded by this ranked game**; other historical games retain their own separately documented licenses. Existing app branding and navigation remain project assets; their rights status is not established by this scoped audit. This is a source/provenance record, not a guarantee of copyrightability, uniqueness or universal third-party clearance.
