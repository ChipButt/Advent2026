# Arcade cabinet interaction audit

All 28 native ranked entry points at integrated candidate d682a555 were inspected for actual controls. Cabinet artwork uses five coherent silhouettes in the same Arcade room, with the existing individual game previews and material palette. Only the native Village Hunt joystick is illustrated with a joystick. These are visual changes only; the authenticated catalog, leaderboard, verification and reward logic remain unchanged.

| Game ID | Cabinet silhouette | Native interaction | Source |
|---|---|---|---|
| north-pole-pizzeria | table | Drag and tap ingredients | `games/arcade-ranked-cookie-co/index.html` |
| jigsaw | table | Drag jigsaw pieces | `games/arcade-ranked-jigsaw/index.html` |
| tiny-ski-run | touch | Hold or drag to steer | `games/arcade-ranked-tiny-ski-run/index.html` |
| word-salad | table | Trace words on the grid | `games/arcade-ranked-word-salad/index.html` |
| santa-invaders | buttons | Left, right and fire buttons | `games/arcade-ranked-santa-invaders/index.html` |
| christmas-potion-sort | table | Tap bottles to pour | `games/arcade-potion-sort/index.html` |
| snowy-sweets | table | Swipe adjacent sweets | `games/arcade-ranked-snowy-sweets/index.html` |
| workshop-watch | table | Tap defence grid and tower controls | `games/arcade-ranked-workshop-watch/index.html` |
| christmas-dash | buttons | Swipe lanes, jump and duck buttons | `games/arcade-ranked-christmas-dash/index.html` |
| ice-links | table | Tap or drag island bridges | `games/arcade-ranked-ice-links/index.html` |
| snowball-knockdown | aim | Pull and release snowballs | `games/arcade-ranked-snowball-knockdown/index.html` |
| festive-blocks | table | Drag blocks onto grid | `games/arcade-ranked-festive-blocks/index.html` |
| santas-sorting-shift | touch | Drag parcels into bins | `games/arcade-ranked-sorting-shift/index.html` |
| fourfold | table | Tap groups and enter cipher | `games/arcade-ranked-fourfold/index.html` |
| snowy-crossing | buttons | Left, forward and right buttons or swipe | `games/arcade-ranked-snowy-crossing/index.html` |
| santas-arrow-escape | table | Tap clear arrows | `games/arcade-ranked-arrow-escape/index.html` |
| block-breaker | touch | Swipe paddle, tap to launch | `games/arcade-ranked-block-breaker/index.html` |
| snow-shoveller | touch | Drag to walk and vacuum | `games/arcade-ranked-snow-shoveller/index.html` |
| gift-bubble-shooter | aim | Drag to aim and release, or tap target | `games/arcade-ranked-bubble-shooter/index.html` |
| santa-letter-sort | touch | Tap the matching delivery zone | `games/arcade-ranked-letter-sort/index.html` |
| chimney-drop-in | buttons | Left/right steering buttons or touch | `games/arcade-ranked-chimney-drop-in/index.html` |
| present-stack | buttons | Left/right and jump buttons | `games/arcade-ranked-present-stack/index.html` |
| shift-in-maze | table | Rotate, shift and select board tiles | `games/arcade-ranked-shift-maze/index.html` |
| christmas-village-hunt | lever | Joystick, sprint, jump and interact | `games/arcade-ranked-village-hunt/index.html` |
| mahjong | table | Tap matching open tiles | `games/arcade-mahjong/index.html` |
| word-tiles | table | Place rack letters on board | `games/arcade-ranked-word-tiles/index.html` |
| fleet-battle | table | Arrange ships and tap attack grid | `games/arcade-ranked-fleet/index.html` |
| star-battle | table | Tap cells to place stars or marks | `games/arcade-star-battle/index.html` |

The high-score board uses original 5×7 vector pixel glyphs for numeric rank/score and its heading, with accessible ordinary text retained and readable player names. No external font or recognisable third-party arcade branding was added. The signed-in layout proof uses synthetic scores and activates all 28 only in its fixture, never in a live database.

## Arcade room navigation
The room's thirteen tabletop games are Mahjong, Word Tiles, Fleet Battle, Shift in Maze, Star Battle, Jigsaw, Word Salad, Ice Links, FourFold, Potion Sort, Festive Blocks, Arrow Escape and Snowy Sweets. The fifteen remaining digital games appear on the machine floor; Cookie Co. and Workshop Watch use touchscreen cabinet presentations without fictional joysticks. All games keep their actual native controls and server-authoritative availability. Both zones are independently scrollable, while the room returns to the fixed village-style landing.
