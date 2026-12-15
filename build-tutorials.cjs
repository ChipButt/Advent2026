'use strict';
const fs=require('node:fs'),path=require('node:path');
const lessons=[
  [
    "north-pole-pizzeria",
    "game.mjs",
    "Make one cookie from start to finish. Read the order and match the shape, frosting and decorations. Your real accuracy earns the score.",
    [
      [
        "cut",
        "running&&stage==='cut'",
        "Choose the cutter shown on the order, then press it into the dough. Tap Bake Cookie when ready.",
        "#ingredients"
      ],
      [
        "oven",
        "running&&stage==='oven'",
        "The cookie is baking. The green area on the oven meter is the ideal time to take it out. Over- or under-baking loses points.",
        "#ovenPanel"
      ],
      [
        "frost",
        "running&&stage==='frost'",
        "Select the requested frosting colour. Drag your finger across the cookie to cover it. Then move to decorations.",
        "#ingredients"
      ],
      [
        "decorate",
        "running&&stage==='decorate'",
        "Add sprinkles if requested and tap to place the requested sweets. Match the amount and type on the order. Serve the cookie when you are happy.",
        "#ingredients"
      ]
    ],
    [
      "index>0",
      "You served a real cookie! Check the receipt to see how closely your cutter, baking, frosting, sprinkles and sweets matched the order."
    ],
    "#orderPreview"
  ],
  [
    "jigsaw",
    "game.js",
    "This is a real nine-piece practice puzzle. Tap Start Practice, then drag pieces from the tray into the correct positions. There is no automatic solving.",
    [
      [
        "piece",
        "started!==null&&finished===null",
        "Drag any piece into the matching place in the picture and release. Correctly placed pieces snap into position. You can move loose pieces anywhere."
      ],
      [
        "recall",
        "started!==null&&finished===null&&puzzle.pieces.some(p=>p.locked)",
        "Nice work! Keep placing pieces until the picture is complete. If loose pieces obscure the picture, use Recall to move them back into the tray. Harder images and more pieces earn more points."
      ]
    ]
  ],
  [
    "tiny-ski-run",
    "game.js",
    "Steer the skier by holding the left or right side of the screen. Ski between flags to earn extra points. A crash ends your run.",
    [
      [
        "steer",
        "running&&!crashing&&!gameOver",
        "Try steering left and right while the course moves. Avoid trees, rocks and other skiers.",
        "#gameCanvas"
      ],
      [
        "gate",
        "running&&!crashing&&courseGates.some(g=>!g.passed&&g.worldY-scroll-player.y>0&&g.worldY-scroll-player.y<260)",
        "Flags are coming up. Steer through the gap between them for bonus points.",
        "#gameCanvas"
      ],
      [
        "obstacle",
        "running&&!crashing&&obstacles.some(o=>o.worldY-scroll-player.y>0&&o.worldY-scroll-player.y<160)",
        "An obstacle is ahead. Steer around it. Colliding can end your run.",
        "#gameCanvas"
      ],
      [
        "boost",
        "running&&!crashing&&boostPads.some(b=>!b.used&&b.worldY-scroll-player.y>0&&b.worldY-scroll-player.y<220)",
        "A boost pad is ahead. Ski over it for a speed boost.",
        "#gameCanvas"
      ],
      [
        "yeti",
        "running&&!crashing&&!!monster",
        "Watch out for the yeti! Steer away from it and keep moving.",
        "#gameCanvas"
      ]
    ],
    null,
    "#gameCanvas"
  ],
  [
    "word-salad",
    "index.html",
    "Find every word in the puzzle using all the letters. The theme and word lengths help you work them out. Swipe through neighbouring letters horizontally, vertically or diagonally, or tap them one by one. Release to submit.",
    [
      [
        "found",
        "!!rec&&rec.found.length>0&&!rec.done",
        "Correct! Used letters disappear. Find the rest of the words using the remaining letters. Tap Hint if you get stuck, but hints reduce your score.",
        "#hint"
      ]
    ],
    null,
    "#board"
  ],
  [
    "santa-invaders",
    "game.js",
    "Defend the North Pole. Hold left or right to move, and FIRE to throw snowballs at the invaders. You have three hearts.",
    [
      [
        "fire",
        "game.state==='playing'",
        "Hold FIRE in short bursts. Release to let the snowball meter cool. Keep moving so enemy snowballs miss you.",
        "#fire"
      ],
      [
        "hit",
        "game.lives<3&&game.lives>0",
        "You lost a heart! Dodge the enemy snowballs and destroy invaders before they get too close.",
        "#lives"
      ],
      [
        "wave",
        "game.wave>1",
        "A new wave is here. Keep moving and firing; later waves are more challenging.",
        "#wave"
      ]
    ],
    null,
    "#primaryButton"
  ],
  [
    "christmas-potion-sort",
    "index.html",
    "Sort the syrup bottles by flavour. Tap a source bottle, then an empty bottle or one with the same flavour at the top. Each pour uses a move.",
    [
      [
        "pour",
        "selected!==null&&!modal&&!busy",
        "Tap a valid destination bottle. You can only pour onto the same colour or into an empty bottle.",
        "#bottles"
      ],
      [
        "moves",
        "moves>0&&!modal&&!busy",
        "Complete a bottle by filling it with one flavour. Undo costs another move; hints are limited. Running out of moves ends the event.",
        "#moves"
      ]
    ],
    [
      "comp.levels>0",
      "You completed a real syrup order! In the event, subsequent orders get harder and you keep scoring until your moves run out."
    ],
    "#bottles"
  ],
  [
    "snowy-sweets",
    "game.js",
    "Match three or more sweets by swapping neighbouring pieces. Check the challenge above the board and complete it within your available moves.",
    [
      [
        "swap",
        "mode==='playing'",
        "Tap a sweet and then its neighbour, or swipe between them. A valid match removes the sweets and new ones fall down. Check which challenge you have before spending moves.",
        "#board"
      ],
      [
        "first",
        "mode==='playing'&&score>0",
        "You've made a match. Keep working towards your displayed challenge: collect the shown sweet, break frozen ice by matching on it, or reach the target score. Special sweets can help.",
        "#missionProgress"
      ],
      [
        "low",
        "mode==='playing'&&moves<=5&&moves>0",
        "Only a few moves remain. Plan a match that helps your challenge. Running out of moves ends the run.",
        "#movesValue"
      ]
    ],
    null,
    "#missionProgress"
  ],
  [
    "workshop-watch",
    "game.js",
    "Protect the workshop. Drag a snowman from the tray onto clear snow beside the path. Your baubles pay for defenders.",
    [
      [
        "build",
        "started&&towers.length===0",
        "Use your starting baubles to place a defender. Snowmen automatically attack enemies in range.",
        "#towerChoices"
      ],
      [
        "placed",
        "started&&towers.length>0&&!waveActive",
        "Tap a placed snowman to inspect, upgrade or sell it. Build strategically near the path. Start the wave when ready, or wait for the countdown.",
        "#gameCanvas"
      ],
      [
        "wave",
        "waveActive",
        "Enemies are coming! Defenders attack automatically. Enemies that reach the workshop cost presents; defeated enemies earn baubles and score. You can still place defenders during a wave.",
        "#waveProgress"
      ],
      [
        "hit",
        "lives<10&&lives>0",
        "An enemy reached the workshop. You lost presents. Spend baubles on more defenders or upgrade an existing one.",
        "#livesHud"
      ]
    ],
    [
      "wavesCleared>0",
      "You defended your first real wave. In the full event, you must defend three waves on each track. Different snowmen fire faster, slow enemies or cover more area."
    ],
    "#towerChoices"
  ],
  [
    "christmas-dash",
    "game.js",
    "Swipe left and right to change lanes, tap Jump to leap over crates, and hold Duck to slide beneath arches. Collect presents and avoid obstacles.",
    [
      [
        "running",
        "currentRun.status==='running'",
        "Try changing lanes. Watch the lane ahead for crates, arches and presents.",
        "#world"
      ],
      [
        "crate",
        "currentRun.status==='running'&&currentRun.objects.some(o=>o.kind==='crate'&&!o.hit)",
        "A crate is ahead. Change lanes or tap Jump to clear it. A collision can end the run.",
        "[data-action=\"jump\"]"
      ],
      [
        "arch",
        "currentRun.status==='running'&&currentRun.objects.some(o=>o.kind==='arch'&&!o.hit)",
        "An arch is ahead. Hold Duck or change lanes to avoid it.",
        "[data-action=\"slide\"]"
      ],
      [
        "snowman",
        "currentRun.status==='running'&&currentRun.objects.some(o=>o.kind==='snowman'&&!o.hit)",
        "A snowman is in the way. Change lanes to avoid it. Do not run straight into it.",
        "#world"
      ],
      [
        "gift",
        "currentRun.status==='running'&&currentRun.gifts>0",
        "You've collected a present! Keep picking them up and dodging obstacles to build your score.",
        "#gifts"
      ]
    ],
    null,
    "#startBtn"
  ],
  [
    "bridgebound",
    "index.html",
    "Connect the ice islands. The number on each island is the number of bridges it needs. The goal is one connected network, with no crossing bridges.",
    [
      [
        "select",
        "!!state&&!state.won&&selected>=0",
        "Tap a neighbouring island to build a bridge. You can also drag directly between neighbouring islands.",
        "#board"
      ],
      [
        "bridge",
        "!!state&&!state.won&&state.values.some(v=>v>0)",
        "Tap an existing bridge to add a second track, and tap again to remove both. Green means the island has the right number, not that the network is connected.",
        "#board"
      ],
      [
        "progress",
        "!!state&&!state.won&&state.values.filter(v=>v>0).length>=3",
        "Check every island can be reached from every other one. Undo reverses a move; Hint helps but reduces your score.",
        "#hintBtn"
      ]
    ],
    [
      "!!state&&state.completed>0",
      "You completed a real Ice Links puzzle! The full event has five puzzles."
    ],
    "#board"
  ],
  [
    "snowball-knockdown",
    "index.html",
    "Grab the loaded snowball, drag down and left to aim the catapult, then release. The dotted arc shows where the snowball will fly.",
    [
      [
        "aim",
        "started&&!complete&&s.used===0",
        "The longer the pull, the stronger the throw. Aim low to topple the cans, not just touch them. You can use all the snowballs supplied for this round.",
        "#game"
      ],
      [
        "throw",
        "started&&!complete&&s.used>0",
        "Watch which cans fall off the shelves. Each fallen can earns points; clearing the entire round earns a bonus.",
        "#game"
      ]
    ],
    [
      "roundsCleared>0",
      "You cleared your first real can tower! The event continues with increasingly difficult towers until you run out of snowballs."
    ],
    "#playBtn"
  ],
  [
    "festive-blocks",
    "game.js",
    "Drag any available piece into the grid. Fill an entire row or column to clear it. Colours do not need to match.",
    [
      [
        "drag",
        "!gameOver&&score===0",
        "Choose any piece from your tray and drag it onto an empty space. Release to place it. Look at its shape rather than its colour.",
        "#gameCanvas"
      ],
      [
        "placed",
        "score>0&&!gameOver",
        "Keep filling gaps. Plan ahead so the next pieces will fit. The run ends when none of the available pieces fit anywhere.",
        "#gameCanvas"
      ]
    ],
    null,
    "#gameCanvas"
  ],
  [
    "santas-sorting-shift",
    "game.js",
    "Drag moving parcels into the matching TYPE of bin, not the matching colour. Ordinary presents can be different colours.",
    [
      [
        "sorting",
        "screen==='game'",
        "Gold star gifts are EXPRESS. Coal, fragile glass, wide purple parcels and the orange return arrow each have their own bin. Grab a parcel, drag it into the right bin, and release.",
        "#gameCanvas"
      ],
      [
        "first",
        "screen==='game'&&game.sorted>0",
        "Correctly sorted parcels earn points. Keep sorting as the belt speeds up. A wrong bin or a missed parcel costs a heart.",
        "#gameCanvas"
      ],
      [
        "error",
        "screen==='game'&&game.errors>0&&game.lives>0",
        "You made an error and lost a heart. Check the parcel type before you drop it.",
        "#gameCanvas"
      ]
    ],
    null,
    "#primaryButton"
  ],
  [
    "fourfold",
    "index.html",
    "Find four words with a common connection, select them and submit. Some words are hidden behind mini puzzles. You must work out the actual answers yourself. A wrong group costs one of your four attempts.",
    [
      [
        "cross",
        "!!miniWord&&board.seals[miniWord]?.kind==='cross'",
        "Solve the crossword by choosing any Across or Down clue and typing its answer into the highlighted word, letter by letter. Intersecting answers share letters. Tap Reveal tile when the crossword is complete.",
        "#crossword"
      ],
      [
        "wordle",
        "!!miniWord&&board.seals[miniWord]?.kind==='wordle'",
        "Enter a real five-letter word. Green means the letter is correct and in the right place; yellow means it belongs elsewhere. Use the clues to work out the hidden word.",
        "#wordle"
      ],
      [
        "cipher",
        "!!miniWord&&board.seals[miniWord]?.kind==='cipher'",
        "Use the alphabet key to decode the message. Type the decoded word and tap Reveal tile.",
        "#cipher"
      ],
      [
        "unlock",
        "!miniWord&&unlocked.length>0",
        "You unlocked a hidden word! Use it with the other words to find a group of four.",
        "#board"
      ],
      [
        "group",
        "!miniWord&&solved.length>0&&solved.length<4",
        "A correct connection earns points. Find the remaining groups. Wrong groups cost one of your four attempts.",
        "#submit"
      ],
      [
        "mistake",
        "!miniWord&&mistakes>0&&mistakes<4",
        "That wasn't a group, so you lost one attempt. A one-away hint means three of the words belong together. Try a different fourth word.",
        "#lives"
      ]
    ],
    null,
    "#board"
  ],
  [
    "snowy-crossing",
    "index.html",
    "Tap the arrows to hop left, right, forward or back. Collect gifts and cross the snowy route without getting caught by hazards.",
    [
      [
        "move",
        "mode==='playing'",
        "Keep moving forward. Do not let the snowstorm catch you. Look ahead before you hop.",
        "[data-move=\"up\"]"
      ],
      [
        "river",
        "mode==='playing'&&lanes.get(player.row+1)?.type==='river'",
        "Moving ice ahead! Hop onto an ice platform and ride it. Landing in the water ends the run.",
        "#game"
      ],
      [
        "parade",
        "mode==='playing'&&lanes.get(player.row+1)?.type==='parade'",
        "Christmas creatures or rolling snowballs are ahead. Time your hop to avoid them. A collision ends the run.",
        "#game"
      ],
      [
        "express",
        "mode==='playing'&&lanes.get(player.row+1)?.type==='express'",
        "The Christmas Express crosses ahead. Wait until the track is clear, then hop across.",
        "#game"
      ]
    ],
    null,
    "#start"
  ],
  [
    "santas-arrow-escape",
    "game.mjs",
    "Tap arrows that have a clear path in the direction their heads point. Remove every arrow to clear the puzzle. A blocked arrow costs a heart.",
    [
      [
        "move",
        "!!board&&raceStarted&&!winning&&cleared===0",
        "Look along the direction an arrow points. Only tap it if nothing blocks its exit. You can use a hint, but it costs points.",
        "#gameCanvas"
      ],
      [
        "first",
        "cleared>0&&!winning",
        "A clear arrow slides away. Removing it can free other arrows, so look for the next open route.",
        "#gameCanvas"
      ],
      [
        "error",
        "mistakes>0&&lives>0&&!winning",
        "That arrow was blocked. You lost a heart and points. Look for an arrow whose exit is completely clear.",
        "#hintBtn"
      ]
    ],
    [
      "completed>0",
      "You cleared your first real arrow puzzle. The full event contains three puzzles."
    ],
    "#playBtn"
  ],
  [
    "block-breaker",
    "game-christmas-v13.js",
    "Tap the playfield to launch the snowball. Swipe left and right anywhere on the playfield to move the paddle and bounce the snowball into the ice.",
    [
      [
        "launch",
        "!paused&&state==='ready'&&balls.some(b=>b.stuck)",
        "Tap to launch, then move the paddle to keep the snowball in play. Relative swipes move it left or right.",
        "#gameCanvas"
      ],
      [
        "hit",
        "score>0&&lives>0",
        "Breaking ice earns points. Look for falling power-ups and keep the snowball bouncing.",
        "#gameCanvas"
      ],
      [
        "life",
        "lives<3&&lives>0",
        "You lost a snowball because it fell past the paddle. Relaunch and follow the ball.",
        "#gameCanvas"
      ]
    ],
    [
      "state==='levelClear'||levelIndex>0",
      "You cleared your first real ice level! In the full event, the next level follows."
    ],
    "#startGameButton"
  ],
  [
    "snow-shoveller",
    "index.html",
    "Drag across the snow to move your elf in that direction. Your vacuum collects snow automatically as you move.",
    [
      [
        "running",
        "running&&!finished",
        "Walk through the snow, then return to the glowing furnace to empty your vacuum and earn coins. Rescue frozen helpers by walking up to them.",
        "#world"
      ],
      [
        "helper",
        "state.saved.length>0&&!finished",
        "You rescued a helper! Helpers vacuum and deliver snow automatically. Spend your earned coins on upgrades to clear snow faster.",
        "#shopGrid"
      ]
    ],
    null,
    "#startBtn"
  ],
  [
    "gift-bubble-shooter",
    "game.js",
    "Match three or more ornaments of the same colour. Aim with your finger, then release to shoot. Tap the spare ornament to swap colours.",
    [
      [
        "playing",
        "mode==='playing'",
        "Look at the colour in the launcher and aim at matching ornaments. You can use the sides to bounce shots.",
        "#gameCanvas"
      ],
      [
        "shot",
        "mode==='playing'&&shots>0",
        "Keep making groups of three or more to clear ornaments and free presents. Misses allow the ornaments to move down, so plan your shots.",
        "#gameCanvas"
      ]
    ],
    [
      "completed>0",
      "You cleared a real Bauble Burst level!"
    ],
    "#startBtn"
  ],
  [
    "santa-letter-sort",
    "game.js",
    "Read the destination printed on each letter and tap the matching sack. You have three stamps. Be quick, but choose the correct sack.",
    [
      [
        "first",
        "state.screen==='game'&&state.score>0",
        "Correct deliveries earn points. Speed earns a bonus. Keep reading each new letter as the destinations change.",
        "#destination"
      ],
      [
        "mistake",
        "state.screen==='game'&&state.stamps<3&&state.stamps>0",
        "You lost a stamp for a wrong or late delivery. You have to sort before the timer runs out.",
        "#stampRow"
      ]
    ],
    null,
    "#startButton"
  ],
  [
    "chimney-drop-in",
    "game.js",
    "Hold left or right, or drag across the chimney to steer Santa. Collect presents while avoiding chimney walls and obstacles.",
    [
      [
        "playing",
        "mode==='play'",
        "Line Santa up with the gifts and move away from obstacles before they reach him. Collisions cost health and can end the run.",
        "#moveLeft"
      ],
      [
        "hit",
        "hits>0",
        "Santa hit something. Steer away from walls and obstacles to keep the run going.",
        "#moveRight"
      ]
    ],
    null,
    "#primaryButton"
  ],
  [
    "present-stack",
    "game.js",
    "Move left or right to push presents, and tap Jump to climb over stacks. Fill complete rows to clear them and earn points. Watch out for falling presents.",
    [
      [
        "playing",
        "started&&!paused&&game.status==='playing'",
        "Push boxes into gaps to make complete rows. Landing on top of presents is safe, but a present hitting your head or body costs a heart.",
        "[data-hold=\"jump\"]"
      ],
      [
        "line",
        "game.lines>0&&game.status==='playing'",
        "You cleared a row! Keep the stacks low. If presents fill the board, the run ends.",
        "#lines"
      ],
      [
        "power",
        "game.pickups.length>0&&game.status==='playing'",
        "A glowing power-up has appeared. Jump into it or stand beneath it to collect it. Hammer crushes boxes, star protects you, and lightning lets you push two boxes.",
        "#gameCanvas"
      ],
      [
        "hurt",
        "game.lives<3&&game.lives>0",
        "You lost a heart. Move out of the path of falling presents and use Jump to escape.",
        "#gameCanvas"
      ]
    ],
    null,
    "#start"
  ],
  [
    "shift-in-maze",
    "index.html",
    "Race three elves to collect treasures and return home. Start a solo game. Each turn you have 60 seconds to shift the maze once, then move or Stay.",
    [
      [
        "shift",
        "mode==='solo'&&state.board?.length>0&&state.current===0&&state.phase==='shift'&&!moving",
        "Your red elf has a golden glow. Check the Treasure panel. Rotate your spare tile to line up its path, then tap a red arrow to slide a row or column.",
        "#rotateRight"
      ],
      [
        "move",
        "mode==='solo'&&state.phase==='move'&&state.current===0&&!moving",
        "Tap any cyan highlighted tile you can reach along connected paths. You do not have to tap every step. Finish on your target treasure to collect it, or use Stay.",
        "#stayBtn"
      ],
      [
        "rivals",
        "mode==='solo'&&state.current!==0&&!moving",
        "It is another elf's turn. Watch their shift and move. When your next turn starts, the maze may have changed.",
        "#elfRivals"
      ],
      [
        "treasure",
        "mode==='solo'&&ownPlayer()?.collected?.length>0&&state.current===0&&!moving",
        "You've collected a treasure. Check the panel for your next target. After all treasures are collected, return to your starting house to win.",
        "#targetZone"
      ]
    ],
    null,
    "#soloMode"
  ],
  [
    "christmas-village-hunt",
    "game-v4.js",
    "Explore the village and fill Santa's sleigh with twelve presents. Move with the joystick, drag the scene to turn, and use Jump and Sprint to get around.",
    [
      [
        "running",
        "state.mode==='running'",
        "Look for presents around the village. Mischief elves can chase and hit you; use your movement and sprint to avoid them. The sleigh platform is safe.",
        "#joystick"
      ],
      [
        "gift",
        "state.mode==='running'&&!!state.near",
        "A present is nearby. Collect it, then carry it back to the sleigh. You can unload whenever you have presents.",
        "#joystick"
      ],
      [
        "delivery",
        "state.mode==='running'&&state.sleighGifts>0",
        "You've delivered presents to the sleigh! Keep going until all twelve are delivered. Optional cottage deliveries can earn bonus points, but elves can trap you inside.",
        "#gifts"
      ],
      [
        "hurt",
        "state.mode==='running'&&state.lives<3&&state.lives>0",
        "A mischief elf hit you. You've lost a heart. Escape with sprint and return to the raised sleigh platform if needed.",
        "#hearts"
      ]
    ],
    null,
    "#startBtn"
  ]
];
module.exports=function(){
 for(const [game,file,intro,steps,end,introTarget] of lessons){
  const target=path.join('games',game,file),source=fs.readFileSync(target,'utf8');
  const marker=/(?:if\(demo&&window\.ElfDemo\)|if\(window\.ElfDemo\)|if\(demo\))window\.ElfDemo\.run\(/;
  if(!marker.test(source))throw Error('Native tutorial hook missing: '+target);
  const code=game==='jigsaw'?'':'\nif(window.ElfLearn)window.ElfLearn.watch('+JSON.stringify(intro)+',({cue,done})=>{\n'+steps.map(([id,condition,text,mark])=>' if(cue('+JSON.stringify(id)+','+JSON.stringify(text)+',!!('+condition+'),undefined,'+JSON.stringify(mark||null)+'))return;').join('\n')+(end?'\n if('+end[0]+')done('+JSON.stringify(end[1])+');':'')+'\n},'+JSON.stringify(introTarget||null)+');\n';
  fs.writeFileSync(target,source.replace(marker,m=>code+m));
  const html=path.join('games',game,game==='christmas-village-hunt'?'v4.html':'index.html');let markup=fs.readFileSync(html,'utf8');
  const anchor=/<script\s+src=["']([^"']*instruction-demo\.js)[^"']*["'][^>]*><\/script>/;
  if(!anchor.test(markup))throw Error('Tutorial loader missing: '+html);
  // The maze has a base href=../, so the existing shared path is authoritative.
  markup=markup.replace(anchor,(m,src)=>m+'<script src="'+src.replace('instruction-demo.js','learn.js')+'?v=native-4"></script>');
  // Bust the ordinary game script cache: tutorial hooks are built into the original game, not a player.
  if(file!=='index.html')markup=markup.replace(new RegExp('((?:\\./)?'+file.replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&')+')\\?[^"\']+','g'),'$1?v=native-tutorial-4');
  fs.writeFileSync(html,markup);
 }
 console.log('Installed '+lessons.length+' native practice tutorial monitors');
};
