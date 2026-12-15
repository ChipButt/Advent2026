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
        {
          "expr": "()=>document.querySelector('[data-ingredient=\"'+order.shape+'\"]')"
        }
      ],
      [
        "cut-dough",
        "running&&stage==='cut'&&selected===order.shape&&!cookie.shape",
        "Now press the cutter into the dough on the worktop. Then bake your cookie.",
        "#pizzaCanvas"
      ],
      [
        "bake-button",
        "running&&stage==='cut'&&!!cookie.shape",
        "Your cookie is cut. Tap Bake Cookie to start cooking it.",
        "#mainBtn"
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
        {
          "expr": "()=>document.querySelector('[data-ingredient=\"'+order.frost+'\"]')"
        }
      ],
      [
        "frost-drag",
        "running&&stage==='frost'&&selected===order.frost",
        "Drag over the cookie to spread the frosting. Cover the whole shape as evenly as you can.",
        "#pizzaCanvas"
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
    "#playBtn"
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
        {
          "expr": "()=>window.ElfLearn.canvasRect(canvas,player.x-18,player.y-18,36,36,W,H,\"control\")"
        }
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
        {
          "expr": "()=>{const o=obstacles.find(o=>o.worldY-scroll-player.y>0&&o.worldY-scroll-player.y<160);if(!o)return null;const p=obstaclePosition(o);return window.ElfLearn.canvasRect(canvas,p.x-18,p.y-18,36,36,W,H,\"control\");}"
        }
      ],
      [
        "boost",
        "running&&!crashing&&boostPads.some(b=>!b.used&&b.worldY-scroll-player.y>0&&b.worldY-scroll-player.y<220)",
        "A boost pad is ahead. Ski over it for a speed boost.",
        {
          "expr": "()=>{const b=boostPads.find(b=>!b.used&&b.worldY-scroll-player.y>0&&b.worldY-scroll-player.y<220);if(!b)return null;const p=boostPadPosition(b);return window.ElfLearn.canvasRect(canvas,p.x-18,p.y-15,36,30,W,H,\"control\");}"
        }
      ],
      [
        "yeti",
        "running&&!crashing&&!!monster",
        "Watch out for the yeti! Steer away from it and keep moving.",
        {
          "expr": "()=>monster?window.ElfLearn.canvasRect(canvas,monster.x-22,monster.worldY-scroll-22,44,44,W,H,\"control\"):null"
        }
      ]
    ],
    null,
    "#startButton"
  ],
  [
    "word-salad",
    "index.html",
    "Find every word in the puzzle using all the letters. The theme and word lengths help you work them out. Swipe through neighbouring letters horizontally, vertically or diagonally, or tap them one by one. Release to submit. Start with the highlighted letter and trace a word that fits the theme.",
    [
      [
        "found",
        "!!rec&&rec.found.length>0&&!rec.done",
        "Correct! Used letters disappear. Find the rest of the words using the remaining letters. Tap Hint if you get stuck, but hints reduce your score.",
        {
          "expr": "()=>document.querySelector('#hint')"
        }
      ],
      [
        "hint",
        "!!rec&&rec.found.length>0&&!rec.done",
        "If you get stuck, tap Hint once for the first letter, or again for the path. Every hint reduces your score.",
        "#hint"
      ]
    ],
    null,
    {
      "expr": "()=>{const a=b.answers.find((a,j)=>!rec.found.includes(j));return a?cells[a.paths[0][0]]:null;}"
    }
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
        {
          "expr": "()=>{if(selected===null)return null;const from=document.querySelector('[data-index=\"'+selected+'\"]'),j=board.findIndex((b,i)=>canPour(board,selected,i));return [from,j>=0?document.querySelector('[data-index=\"'+j+'\"]'):null];}"
        }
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
        "Try swapping these two highlighted sweets. Tap one then the other, or swipe from one to the other. A match of three or more removes the sweets.",
        {
          "expr": "(()=>{const pair=findMove(board);return ()=>pair?pair.map(cellAt):[];})()"
        }
      ],
      [
        "first",
        "mode==='playing'&&score>0",
        "You've made a match. Keep working towards your displayed challenge: collect the shown sweet, break frozen ice by matching on it, or reach the target score. Special sweets can help.",
        {
          "expr": "()=>document.querySelector('#missionProgress')"
        }
      ],
      [
        "low",
        "mode==='playing'&&moves<=5&&moves>0",
        "Only a few moves remain. Plan a match that helps your challenge. Running out of moves ends the run.",
        "#movesValue"
      ]
    ],
    null,
    "#playButton"
  ],
  [
    "workshop-watch",
    "game.js",
    "Protect the workshop. Drag a snowman from the tray onto clear snow beside the path. Your baubles pay for defenders.",
    [
      [
        "build",
        "started&&towers.length===0",
        "Drag this BALLER snowman onto clear snow near the path. The dashed outline is one valid placement. It costs baubles to build a defender.",
        {
          "expr": "()=>{let best=null,dist=Infinity;for(let y=H-40;y>100;y-=8)for(let x=28;x<W-28;x+=8){if(!canPlaceTower(x,y))continue;const cost=distanceToActivePath(x,y)+Math.abs(y-419)*.85;if(cost<dist){best={x,y};dist=cost;}}return [document.querySelector('[data-tower=\"snowA\"]'),best?window.ElfLearn.canvasRect(canvas,best.x-13,best.y-13,26,26,W,H,\"destination\"):null];}"
        }
      ],
      [
        "placed",
        "started&&towers.length>0&&!waveActive",
        "Tap a placed snowman to inspect, upgrade or sell it. Build strategically near the path. Start the wave when ready, or wait for the countdown.",
        {
          "expr": "()=>towers[0]?window.ElfLearn.canvasRect(canvas,towers[0].x-16,towers[0].y-16,32,32,W,H,\"control\"):null"
        }
      ],
      [
        "upgrade",
        "started&&selectedTower>=0&&towers[selectedTower]&&!waveActive",
        "The snowman's panel shows its abilities. Upgrade to improve damage and range, or Sell to get some baubles back.",
        "#upgradeButton"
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
    "#playButton"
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
    "Connect the ice islands. The number on each island is the number of bridges it needs. The goal is one connected network, with no crossing bridges. Try selecting the highlighted island first.",
    [
      [
        "select",
        "!!state&&!state.won&&selected>=0",
        "Tap a neighbouring island to build a bridge. You can also drag directly between neighbouring islands.",
        {
          "expr": "()=>{const e=state.graph.edges.find(e=>e.answer>0&&(e.a===selected||e.b===selected));return e?document.querySelector('[data-island=\"'+(e.a===selected?e.b:e.a)+'\"]'):null;}"
        }
      ],
      [
        "bridge",
        "!!state&&!state.won&&state.values.some(v=>v>0)",
        "Tap an existing bridge to add a second track, and tap again to remove both. Green means the island has the right number, not that the network is connected.",
        {
          "expr": "()=>{const i=state.values.findIndex(v=>v===1);return i>=0?document.querySelector('[data-edge=\"'+i+'\"]'):null;}"
        }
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
    {
      "expr": "()=>{const edge=state?.graph?.edges.find(e=>e.answer>0);return edge?document.querySelector('[data-island=\"'+edge.a+'\"]'):null;}"
    }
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
        {
          "expr": "()=>window.ElfLearn.canvasRect(cv,(E.START.x-16)*scale+ox,(E.START.y-16)*scale+oy,32*scale,32*scale,cv.width,cv.height,\"control\")"
        }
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
        "Try dragging this real tray piece into the outlined empty area. You can choose another place if you prefer. The piece must fit without overlapping other blocks.",
        {
          "expr": "(()=>{const i=tray.findIndex(p=>p&&!p.used),p=tray[i];if(!p)return null;let spot=null;for(let row=0;row<BOARD_N&&!spot;row++)for(let col=0;col<BOARD_N;col++)if(canPlace(p,row,col)){spot={row,col};break;}return ()=>{const size=bounds(p.cells);return [window.ElfLearn.canvasRect(canvas,SLOT_X[i],TRAY_Y-viewTop,SLOT_W,SLOT_H,W,viewHeight,\"control\"),spot?window.ElfLearn.canvasRect(canvas,BOARD_X+spot.col*STEP,BOARD_Y+spot.row*STEP-viewTop,size.w*STEP-GAP,size.h*STEP-GAP,W,viewHeight,\"destination\"):null];};})()"
        }
      ],
      [
        "placed",
        "score>0&&!gameOver",
        "Keep filling gaps. Plan ahead so the next pieces will fit. The run ends when none of the available pieces fit anywhere.",
        "#gameCanvas"
      ]
    ],
    null,
    {
      "expr": "()=>window.ElfLearn.canvasRect(canvas,SLOT_X[0],TRAY_Y-viewTop,SLOT_W,SLOT_H,W,viewHeight,\"control\")"
    }
  ],
  [
    "santas-sorting-shift",
    "game.js",
    "Drag moving parcels into the matching TYPE of bin, not the matching colour. Ordinary presents can be different colours.",
    [
      [
        "sorting",
        "screen==='game'&&game.items.some(item=>!item.held&&item.x>45)",
        "Grab this highlighted parcel and drag it into the matching outlined bin, then release. Match the TYPE of parcel, not its colour. Wrong or missed parcels cost a heart.",
        {
          "expr": "(()=>{const id=game.items.find(item=>!item.held&&item.x>45)?.id;return ()=>{const item=game.items.find(x=>x.id===id);if(!item)return [];const bin=binList.find(b=>b.id===item.type);return [window.ElfLearn.canvasRect(canvas,item.x-19,item.y-19,38,38,W,H,\"control\"),bin?window.ElfLearn.canvasRect(canvas,bin.x,bin.y,bin.w,bin.h,W,H,\"destination\"):null];};})()"
        }
      ],
      [
        "first",
        "screen==='game'&&game.sorted>0",
        "Correctly sorted parcels earn points. Keep sorting as the belt speeds up. A wrong bin or a missed parcel costs a heart.",
        "#timer"
      ],
      [
        "type-returns",
        "screen==='game'&&game.items.some(x=>!x.held&&x.type===\"returns\"&&x.x>45)",
        "The orange return arrow belongs in RETURNS. Drag it to the outlined bin.",
        {
          "expr": "()=>{const item=game.items.find(x=>!x.held&&x.type===\"returns\"&&x.x>45),bin=binList.find(b=>b.id===\"returns\");return [item?window.ElfLearn.canvasRect(canvas,item.x-19,item.y-19,38,38,W,H,\"control\"):null,bin?window.ElfLearn.canvasRect(canvas,bin.x,bin.y,bin.w,bin.h,W,H,\"destination\"):null];}"
        }
      ],
      [
        "type-oversize",
        "screen==='game'&&game.items.some(x=>!x.held&&x.type===\"oversize\"&&x.x>45)",
        "The wide purple parcel belongs in OVERSIZE. Drag it to the outlined bin.",
        {
          "expr": "()=>{const item=game.items.find(x=>!x.held&&x.type===\"oversize\"&&x.x>45),bin=binList.find(b=>b.id===\"oversize\");return [item?window.ElfLearn.canvasRect(canvas,item.x-19,item.y-19,38,38,W,H,\"control\"):null,bin?window.ElfLearn.canvasRect(canvas,bin.x,bin.y,bin.w,bin.h,W,H,\"destination\"):null];}"
        }
      ],
      [
        "type-fragile",
        "screen==='game'&&game.items.some(x=>!x.held&&x.type===\"fragile\"&&x.x>45)",
        "A fragile parcel belongs in FRAGILE, not ordinary presents. Drag it to the outlined bin.",
        {
          "expr": "()=>{const item=game.items.find(x=>!x.held&&x.type===\"fragile\"&&x.x>45),bin=binList.find(b=>b.id===\"fragile\");return [item?window.ElfLearn.canvasRect(canvas,item.x-19,item.y-19,38,38,W,H,\"control\"):null,bin?window.ElfLearn.canvasRect(canvas,bin.x,bin.y,bin.w,bin.h,W,H,\"destination\"):null];}"
        }
      ],
      [
        "type-coal",
        "screen==='game'&&game.items.some(x=>!x.held&&x.type===\"coal\"&&x.x>45)",
        "Coal belongs in the COAL bin. Drag it to the outlined bin.",
        {
          "expr": "()=>{const item=game.items.find(x=>!x.held&&x.type===\"coal\"&&x.x>45),bin=binList.find(b=>b.id===\"coal\");return [item?window.ElfLearn.canvasRect(canvas,item.x-19,item.y-19,38,38,W,H,\"control\"):null,bin?window.ElfLearn.canvasRect(canvas,bin.x,bin.y,bin.w,bin.h,W,H,\"destination\"):null];}"
        }
      ],
      [
        "type-express",
        "screen==='game'&&game.items.some(x=>!x.held&&x.type===\"express\"&&x.x>45)",
        "The gold star parcel goes into EXPRESS. Drag it to the outlined bin.",
        {
          "expr": "()=>{const item=game.items.find(x=>!x.held&&x.type===\"express\"&&x.x>45),bin=binList.find(b=>b.id===\"express\");return [item?window.ElfLearn.canvasRect(canvas,item.x-19,item.y-19,38,38,W,H,\"control\"):null,bin?window.ElfLearn.canvasRect(canvas,bin.x,bin.y,bin.w,bin.h,W,H,\"destination\"):null];}"
        }
      ],
      [
        "error",
        "screen==='game'&&game.errors>0&&game.lives>0",
        "You made an error and lost a heart. Check the parcel type before you drop it.",
        "#lives"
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
        "locked",
        "!miniWord&&unlocked.length===0&&document.querySelector('.tile.locked')",
        "Some tiles hide words. Tap one of these locked tiles to open its mini puzzle. You can also solve visible groups first.",
        {
          "expr": "()=>document.querySelector('.tile.locked')"
        }
      ],
      [
        "cross",
        "!!miniWord&&board.seals[miniWord]?.kind==='cross'",
        "Solve the crossword by choosing any Across or Down clue and typing its answer into the highlighted word, letter by letter. Intersecting answers share letters. Tap Reveal tile when the crossword is complete.",
        {
          "expr": "()=>[document.querySelector('.crossClue.active'),document.querySelector('.crossSquare.active .crossInput')]"
        }
      ],
      [
        "wordle",
        "!!miniWord&&board.seals[miniWord]?.kind==='wordle'",
        "Enter a real five-letter word. Green means the letter is correct and in the right place; yellow means it belongs elsewhere. Use the clues to work out the hidden word.",
        {
          "expr": "()=>document.querySelector('#wordle .wordlePanel')"
        }
      ],
      [
        "cipher",
        "!!miniWord&&board.seals[miniWord]?.kind==='cipher'",
        "Use the alphabet key to decode the message. Type the decoded word and tap Reveal tile.",
        {
          "expr": "()=>document.querySelector('#cipher .cipherAnswerField')"
        }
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
        {
          "expr": "()=>window.ElfLearn.canvasRect(document.getElementById('game'),0,worldY(player.row+1),W,T,W,H,\"control\")"
        }
      ],
      [
        "parade",
        "mode==='playing'&&lanes.get(player.row+1)?.type==='parade'",
        "Christmas creatures or rolling snowballs are ahead. Time your hop to avoid them. A collision ends the run.",
        {
          "expr": "()=>window.ElfLearn.canvasRect(document.getElementById('game'),0,worldY(player.row+1),W,T,W,H,\"control\")"
        }
      ],
      [
        "express",
        "mode==='playing'&&lanes.get(player.row+1)?.type==='express'",
        "The Christmas Express crosses ahead. Wait until the track is clear, then hop across.",
        {
          "expr": "()=>window.ElfLearn.canvasRect(document.getElementById('game'),0,worldY(player.row+1),W,T,W,H,\"control\")"
        }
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
        "Find a free arrow. The highlighted arrow has nothing blocking the direction its head points. Tap it to release it. You can choose a different free arrow too.",
        {
          "expr": "()=>{const p=freePaths(board)[0];if(!p)return null;const [x,y]=point(p.points.at(-1));return window.ElfLearn.canvasRect(canvas,x-12,y-12,24,24,geometry.width,geometry.height,\"control\");}"
        }
      ],
      [
        "first",
        "cleared>0&&!winning",
        "A clear arrow slides away. Removing it can free other arrows, so look for the next open route.",
        "#remaining"
      ],
      [
        "error",
        "mistakes>0&&lives>0&&!winning",
        "That arrow was blocked. You lost a heart and points. Look for an arrow whose exit is completely clear.",
        "#lives"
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
        "#furnaceTag"
      ],
      [
        "helper",
        "state.saved.length>0&&!finished",
        "You rescued a helper! Helpers vacuum and deliver snow automatically. Spend your earned coins on upgrades to clear snow faster.",
        "#shopGrid"
      ],
      [
        "upgrade",
        "running&&!finished&&state.coins>0",
        "Coins pay for upgrades. Improve your vacuum, carrying capacity and helpers as soon as you can afford them.",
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
        {
          "expr": "()=>[window.ElfLearn.canvasRect(canvas,SHOOT_X-22,SHOOT_Y-22,44,44,W,H,\"control\"),window.ElfLearn.canvasRect(canvas,378,678,44,44,W,H,\"control\")]"
        }
      ],
      [
        "shot",
        "mode==='playing'&&shots>0",
        "Keep making groups of three or more to clear ornaments and free presents. Misses allow the ornaments to move down, so plan your shots.",
        "#gifts"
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
        "destination",
        "state.screen==='game'&&!!state.letter",
        "Read this destination, then tap the sack with the same destination printed on it.",
        {
          "expr": "()=>[ui.destination,ui.sacks.querySelector('[data-zone=\"'+state.letter?.zone?.id+'\"]')]"
        }
      ],
      [
        "first",
        "state.screen==='game'&&state.score>0",
        "Correct deliveries earn points. Speed earns a bonus. Keep reading each new letter as the destinations change.",
        "#destinationLabel"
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
        {
          "expr": "()=>{const p=game.pickups[0];return p?window.ElfLearn.canvasRect(canvas,OX+(p.col+.5)*TILE-14,OY+(p.y+.36)*TILE-14,28,28,WIDTH,HEIGHT,\"control\"):null;}"
        }
      ],
      [
        "hurt",
        "game.lives<3&&game.lives>0",
        "You lost a heart. Move out of the path of falling presents and use Jump to escape.",
        "#game"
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
        {
          "expr": "()=>{const you=ownPlayer(),target=you&&currentTarget(you),pos=target&&findRelicOnBoard(state.board,target.id);return pos?cellAt(pos.r,pos.c):document.querySelector('#stayBtn');}"
        }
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
const markCode=mark=>mark&&typeof mark==='object'&&mark.expr?'('+mark.expr+')':JSON.stringify(mark||null);
module.exports=function(){
 for(const [game,file,intro,steps,end,introTarget] of lessons){
  const target=path.join('games',game,file),source=fs.readFileSync(target,'utf8');
  const marker=/(?:if\(demo&&window\.ElfDemo\)|if\(window\.ElfDemo\)|if\(demo\))window\.ElfDemo\.run\(/;
  if(!marker.test(source))throw Error('Native tutorial hook missing: '+target);
  const code=game==='jigsaw'?'':'\nif(window.ElfLearn)window.ElfLearn.watch('+JSON.stringify(intro)+',({cue,done,seen})=>{\n'+steps.map(([id,condition,text,mark])=>' if(!seen.has('+JSON.stringify(id)+')&&('+condition+')&&cue('+JSON.stringify(id)+','+JSON.stringify(text)+',true,undefined,'+markCode(mark)+'))return;').join('\n')+(end?'\n if('+end[0]+')done('+JSON.stringify(end[1])+');':'')+'\n},'+markCode(introTarget)+');\n';
  fs.writeFileSync(target,source.replace(marker,m=>code+m));
  const html=path.join('games',game,game==='christmas-village-hunt'?'v4.html':'index.html');let markup=fs.readFileSync(html,'utf8');
  const anchor=/<script\s+src=["']([^"']*instruction-demo\.js)[^"']*["'][^>]*><\/script>/;
  if(!anchor.test(markup))throw Error('Tutorial loader missing: '+html);
  // The maze has a base href=../, so the existing shared path is authoritative.
  markup=markup.replace(anchor,(m,src)=>m+'<script src="'+src.replace('instruction-demo.js','learn.js')+'?v=native-5"></script>');
  // Bust the ordinary game script cache: tutorial hooks are built into the original game, not a player.
  if(file!=='index.html')markup=markup.replace(new RegExp('((?:\\./)?'+file.replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&')+')\\?[^"\']+','g'),'$1?v=native-tutorial-5');
  fs.writeFileSync(html,markup);
 }
 console.log('Installed '+lessons.length+' native practice tutorial monitors');
};
