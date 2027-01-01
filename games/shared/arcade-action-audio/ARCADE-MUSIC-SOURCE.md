# Elfington Arcade — original cabinet music scorebook

Each cabinet now has one original eight-bar composition. The two approved initial auditions remain the exact Cookie Creation and Garden Guard score grids; the other twenty are individually authored original melodies, harmony and rhythmic arrangements. All sound is synthesized locally. No copyrighted samples, external recordings or network audio are used. Existing credited physical button sounds and native SFX are unchanged.

| Game ID | Original title | Base → urgency BPM | Key MIDI tonic | Groove / turnaround |
|---|---|---:|---:|---|
| block-breaker | Ricochet Riff | 142–164 | 64 | rim fill, straight feel |
| gift-bubble-shooter | Bubble Parade | 115–132 | 60 | open fill, swung feel |
| present-stack | Crate Groove | 130–154 | 62 | kick fill, swung feel |
| tiny-ski-run | Glacier Glide | 150–168 | 69 | hat fill, straight feel |
| christmas-dash | Rush Hour | 154–172 | 62 | hat fill, straight feel |
| santas-sorting-shift | Conveyor Shuffle | 126–146 | 65 | rim fill, swung feel |
| santa-letter-sort | Postbox Pop | 122–140 | 67 | open fill, swung feel |
| snowy-crossing | River Hop | 136–158 | 62 | kick fill, straight feel |
| chimney-drop-in | Copper Tunnels | 146–166 | 60 | rim fill, straight feel |
| workshop-watch | Clockwork Guard | 128–153 | 64 | kick fill, straight feel |
| snow-shoveller | Clean Sweep | 112–128 | 62 | open fill, swung feel |
| snowball-knockdown | Target Swing | 118–136 | 70 | rim fill, swung feel |
| christmas-village-hunt | Market Trail | 120–140 | 65 | open fill, swung feel |
| north-pole-pizzeria | Pixel Funk | 128–146 | A minor | Approved exact original groove |
| santa-invaders | Retro Chase | 86–154 | G minor | Approved original score, adaptive nearest-threat tempo |
| christmas-potion-sort | Bottle Bop | 113–120 | 65 | gentle syncopated bottle-shop bounce |
| ice-links | Crystal Causeway | 96–104 | 60 | sparse icy bells, spacious half-time beat |
| fourfold | Four Corners | 111–121 | 67 | thoughtful four-note hook and syncopated rim |
| santas-arrow-escape | Clear the Way | 123–137 | 62 | directional, brisk pulsing rhythm |
| star-battle | Daisy Dots | 102–109 | 69 | relaxed, bright garden-bell phrases |
| festive-blocks | Building Blocks | 119–131 | 70 | interlocking bass and mellow chords |
| snowy-sweets | Sweet Shop Skip | 117–131 | 64 | playful upbeats and small bell answers |

Authoring source: `tools/arcade-music/scorebook.py` creates the thirteen bespoke grids. `tools/arcade-music/compose.py` is the original approved audition source. `tools/arcade-music/additional_scorebook.py` authors the seven additional independent grids. The exact runtime grids are embedded in `arcade-music-engine.js`. No game mechanics, controller, scoring or preference implementation changed.

The native runtime renders real custom oscillator voices and local deterministic percussion buffers. Game music remains low in the independent music bus. Preview audition recordings may be gain-normalized uniformly for listening, without changing notes or timings.
