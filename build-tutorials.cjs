'use strict';
const fs=require('node:fs'),path=require('node:path');
const lessons=[
  [
    "north-pole-pizzeria",
    "game.mjs",
    "Make one cookie from start to finish. Read the order and match the shape, frosting and decorations. Your real accuracy earns the score. Tap the highlighted start button.",
    [
      [
        "cut",
        "running&&stage==='cut'",
        "Choose the cutter shown on the order, then press it into the dough. Tap Bake Cookie when ready.",
        {
          "expr": "()=>document.querySelector('[data-ingredient=\"'+order.shape+'\"]')"
        },
        "#ingredients"
      ],
      [
        "cut-dough",
        "running&&stage==='cut'&&selected===order.shape&&!cookie.shape",
        "Now press the cutter into the dough on the worktop. Then bake your cookie.",
        "#pizzaCanvas",
        "#pizzaCanvas"
      ],
      [
        "bake-button",
        "running&&stage==='cut'&&!!cookie.shape",
        "Your cookie is cut. Tap Bake Cookie to start cooking it.",
        "#mainBtn",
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
        },
        "#ingredients"
      ],
      [
        "frost-drag",
        "running&&stage==='frost'&&selected===order.frost",
        "Drag over the cookie to spread the frosting. Cover the whole shape as evenly as you can.",
        "#pizzaCanvas",
        "#pizzaCanvas"
      ],
      [
        "decorate",
        "running&&stage==='decorate'",
        "Check the order. If sprinkles are requested, select them and drag across the cookie. Select the requested sweets and tap to add the correct amount. Undo removes your last decoration.",
        "#ingredients",
        "#ingredients,#pizzaCanvas,#mainBtn"
      ],
      [
        "serve",
        "running&&stage==='decorate'&&cookie.toppings.length>0",
        "When the decorations match the order, tap Serve Cookie. The receipt marks the shape, baking, frosting, sprinkles and sweets.",
        "#mainBtn",
        "#mainBtn,#pizzaCanvas,#ingredients"
      ]
    ],
    [
      "index>0",
      "You served a real cookie! Check the receipt to see how closely your cutter, baking, frosting, sprinkles and sweets matched the order."
    ],
    "#playBtn",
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
    "Steer the skier by holding the left or right side of the screen. Ski between flags to earn extra points. A crash ends your run. Tap the highlighted start button.",
    [
      [
        "steer",
        "running&&!crashing&&!gameOver",
        "Try steering left and right while the course moves. Avoid trees, rocks and other skiers.",
        {
          "expr": "()=>window.ElfLearn.canvasRect(canvas,player.x-18,player.y-18,36,36,W,H,\"control\")"
        },
        "#gameCanvas"
      ],
      [
        "gate",
        "running&&!crashing&&courseGates.some(g=>!g.passed&&g.worldY-scroll-player.y>0&&g.worldY-scroll-player.y<260)",
        "Flags are coming up. Steer through the gap between them for bonus points.",
        "#gameCanvas",
        "#gameCanvas"
      ],
      [
        "obstacle",
        "running&&!crashing&&obstacles.some(o=>o.worldY-scroll-player.y>0&&o.worldY-scroll-player.y<160)",
        "An obstacle is ahead. Steer around it. Colliding can end your run.",
        {
          "expr": "()=>{const o=obstacles.find(o=>o.worldY-scroll-player.y>0&&o.worldY-scroll-player.y<160);if(!o)return null;const p=obstaclePosition(o);return window.ElfLearn.canvasRect(canvas,p.x-18,p.y-18,36,36,W,H,\"control\");}"
        },
        "#gameCanvas"
      ],
      [
        "boost",
        "running&&!crashing&&boostPads.some(b=>!b.used&&b.worldY-scroll-player.y>0&&b.worldY-scroll-player.y<220)",
        "A boost pad is ahead. Ski over it for a speed boost.",
        {
          "expr": "()=>{const b=boostPads.find(b=>!b.used&&b.worldY-scroll-player.y>0&&b.worldY-scroll-player.y<220);if(!b)return null;const p=boostPadPosition(b);return window.ElfLearn.canvasRect(canvas,p.x-18,p.y-15,36,30,W,H,\"control\");}"
        },
        "#gameCanvas"
      ],
      [
        "yeti",
        "running&&!crashing&&!!monster",
        "Watch out for the yeti! Steer away from it and keep moving.",
        {
          "expr": "()=>monster?window.ElfLearn.canvasRect(canvas,monster.x-22,monster.worldY-scroll-22,44,44,W,H,\"control\"):null"
        },
        "#gameCanvas"
      ]
    ],
    null,
    "#startButton",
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
        },
        "#board,#hint"
      ],
      [
        "hint",
        "!!rec&&rec.found.length>0&&!rec.done",
        "If you get stuck, tap Hint once for the first letter, or again for the path. Every hint reduces your score.",
        "#hint",
        "#board,#hint"
      ],
      [
        "backtrack",
        "!!rec&&!rec.done&&selected.length>1",
        "Drag back over the last letter to undo it, or tap the first selected letter again to clear your selection. Words must contain at least four letters.",
        "#board",
        "#board"
      ]
    ],
    null,
    {
      "expr": "()=>{const a=b.answers.find((a,j)=>!rec.found.includes(j));return a?cells[a.paths[0][0]]:null;}"
    },
    "#board"
  ],
  [
    "santa-invaders",
    "game.js",
    "Defend the North Pole. Hold left or right to move, and FIRE to throw snowballs at the invaders. You have three hearts. Tap the highlighted start button.",
    [
      [
        "fire",
        "game.state==='playing'",
        "Hold FIRE in short bursts. Release to let the snowball meter cool. Keep moving so enemy snowballs miss you.",
        "#fire",
        "#fire,#moveLeft,#moveRight"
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
    "#primaryButton",
    "#primaryButton"
  ],
  [
    "christmas-potion-sort",
    "index.html",
    "Sort the syrup bottles by flavour. Tap a source bottle, then an empty bottle or one with the same flavour at the top. Each pour uses a move. Tap the highlighted start button.",
    [
      [
        "pour",
        "selected!==null&&!modal&&!busy",
        "Tap a valid destination bottle. You can only pour onto the same colour or into an empty bottle.",
        {
          "expr": "()=>{if(selected===null)return null;const from=document.querySelector('[data-index=\"'+selected+'\"]'),j=board.findIndex((b,i)=>canPour(board,selected,i));return [from,j>=0?document.querySelector('[data-index=\"'+j+'\"]'):null];}"
        },
        "#bottles"
      ],
      [
        "moves",
        "moves>0&&!modal&&!busy",
        "Complete a bottle by filling it with one flavour. Undo costs another move; hints are limited. Running out of moves ends the event.",
        "#moves"
      ],
      [
        "undo-hint",
        "moves>1&&!modal&&!busy",
        "Undo reverses your last pour but uses one move. Hint points out a possible move; you have a limited number of hints. Use them carefully.",
        [
          "#undo",
          "#hint"
        ],
        "#bottles,#undo,#hint"
      ]
    ],
    null,
    "[data-act=\"play\"]",
    "[data-act=\"play\"]"
  ],
  [
    "snowy-sweets",
    "game.js",
    "Match three or more sweets by swapping neighbouring pieces. Check the challenge above the board and complete it within your available moves. Tap the highlighted start button.",
    [
      [
        "swap",
        "mode==='playing'",
        "Try swapping these two highlighted sweets. Tap one then the other, or swipe from one to the other. A match of three or more removes the sweets.",
        {
          "expr": "(()=>{const pair=findMove(board);return ()=>pair?pair.map(cellAt):[];})()"
        },
        "#board"
      ],
      [
        "first",
        "mode==='playing'&&score>0",
        "You've made a match. Keep working towards your displayed challenge: collect the shown sweet, break frozen ice by matching on it, or reach the target score. Special sweets can help.",
        {
          "expr": "()=>document.querySelector('#missionProgress')"
        },
        "#board"
      ],
      [
        "low",
        "mode==='playing'&&moves<=5&&moves>0",
        "Only a few moves remain. Plan a match that helps your challenge. Running out of moves ends the run.",
        "#movesValue",
        "#board"
      ],
      [
        "mission",
        "mode==='playing'&&score>0",
        "Your goal is shown at the top. COLLECT means match the pictured sweet. BREAK ICE means match sweets on frozen cells (dark ice takes two hits). SCORE means reach the points target. You have 24 moves and completing your goal earns 1,000 bonus points.",
        "#missionProgress",
        "#board"
      ],
      [
        "special",
        "mode==='playing'&&board.some(p=>p?.s)",
        "Match four or more to create special sweets. Swap them to activate their effects. Use Hint if you cannot spot a move.",
        {
          "expr": "()=>{const i=board.findIndex(p=>p?.s);return i>=0?cellAt(i):document.querySelector('#hintButton');}"
        },
        "#board,#hintButton"
      ],
      [
        "special-row",
        "mode==='playing'&&board.some(p=>p?.s===\"row\")",
        "This striped sweet clears its entire row when activated. Swap it with an adjacent sweet to use it.",
        {
          "expr": "()=>{const i=board.findIndex(p=>p?.s===\"row\");return i>=0?cellAt(i):null;}"
        },
        "#board"
      ],
      [
        "special-col",
        "mode==='playing'&&board.some(p=>p?.s===\"col\")",
        "This striped sweet clears its entire column when activated. Swap it with an adjacent sweet to use it.",
        {
          "expr": "()=>{const i=board.findIndex(p=>p?.s===\"col\");return i>=0?cellAt(i):null;}"
        },
        "#board"
      ],
      [
        "special-burst",
        "mode==='playing'&&board.some(p=>p?.s===\"burst\")",
        "This special sweet bursts the sweets around it. Swap it with an adjacent sweet to use it.",
        {
          "expr": "()=>{const i=board.findIndex(p=>p?.s===\"burst\");return i>=0?cellAt(i):null;}"
        },
        "#board"
      ],
      [
        "special-ultimate",
        "mode==='playing'&&board.some(p=>p?.s===\"ultimate\")",
        "This ultimate sweet clears sweets of the colour you swap it with. Combining special sweets can create larger clears. Swap it with an adjacent sweet to use it.",
        {
          "expr": "()=>{const i=board.findIndex(p=>p?.s===\"ultimate\");return i>=0?cellAt(i):null;}"
        },
        "#board"
      ]
    ],
    null,
    "#playButton",
    "#playButton"
  ],
  [
    "workshop-watch",
    "game.js",
    "Protect the workshop. Drag a snowman from the tray onto clear snow beside the path. Your baubles pay for defenders. Tap the highlighted start button.",
    [
      [
        "build",
        "started&&towers.length===0",
        "Drag this BALLER snowman onto clear snow near the path. The dashed outline is one valid placement. It costs baubles to build a defender.",
        {
          "expr": "()=>{let best=null,dist=Infinity;for(let y=H-40;y>100;y-=8)for(let x=28;x<W-28;x+=8){if(!canPlaceTower(x,y))continue;const cost=distanceToActivePath(x,y)+Math.abs(y-419)*.85;if(cost<dist){best={x,y};dist=cost;}}return [document.querySelector('[data-tower=\"snowA\"]'),best?window.ElfLearn.canvasRect(canvas,best.x-13,best.y-13,26,26,W,H,\"destination\"):null];}"
        },
        ".towerChoice,#gameCanvas"
      ],
      [
        "placed",
        "started&&towers.length>0&&!waveActive",
        "Tap a placed snowman to inspect, upgrade or sell it. Build strategically near the path. Tap Start Now if ready, or let the countdown start the wave automatically.",
        {
          "expr": "()=>towers[0]?window.ElfLearn.canvasRect(canvas,towers[0].x-16,towers[0].y-16,32,32,W,H,\"control\"):null"
        },
        "#gameCanvas,#startWaveButton,.towerChoice"
      ],
      [
        "upgrade",
        "started&&selectedTower>=0&&towers[selectedTower]&&!waveActive",
        "Upgrade to improve a snowman's damage and range, or Sell to get some baubles back. Rank marks show its upgrade level, with gold marks indicating the highest tier.",
        "#upgradeButton",
        "#upgradeButton,#sellButton,#gameCanvas,.towerChoice,#startWaveButton"
      ],
      [
        "wave",
        "waveActive",
        "Enemies are coming! Defenders attack automatically. Defeating enemies earns baubles and score. Enemies reaching the workshop cost presents, which carry between tracks. Three waves clear a track; there are three tracks.",
        "#waveProgress"
      ],
      [
        "hit",
        "lives<10&&lives>0",
        "An enemy reached the workshop. You lost presents. Spend baubles on more defenders or upgrade an existing one.",
        "#livesHud"
      ],
      [
        "types",
        "started&&towers.length>0&&!waveActive",
        "Different snowmen have different costs, range and attacks. Tap a type to see its price; choose a mix of defenders and upgrade them as you earn baubles.",
        "#towerChoices",
        ".towerChoice,#gameCanvas,#startWaveButton"
      ],
      [
        "between",
        "started&&!waveActive&&wavesCleared>0&&!gameEnded",
        "Prepare for the next wave. The countdown gives you time to spend earned baubles on more defenders or upgrades.",
        "#startWaveButton",
        "#startWaveButton,.towerChoice,#gameCanvas"
      ]
    ],
    null,
    "#playButton",
    "#playButton"
  ],
  [
    "christmas-dash",
    "game.js",
    "Swipe left and right to change lanes, tap Jump to leap over crates, and hold Duck to slide beneath arches. Collect presents and avoid obstacles. Tap the highlighted start button.",
    [
      [
        "running",
        "currentRun.status==='running'",
        "Try changing lanes. Watch the lane ahead for crates, arches and presents.",
        "#world",
        "#world"
      ],
      [
        "crate",
        "currentRun.status==='running'&&currentRun.objects.some(o=>o.kind==='crate'&&!o.hit)",
        "A crate is ahead. Change lanes or tap Jump to clear it. A collision can end the run.",
        "[data-action=\"jump\"]",
        "#world,[data-action=\"jump\"]"
      ],
      [
        "arch",
        "currentRun.status==='running'&&currentRun.objects.some(o=>o.kind==='arch'&&!o.hit)",
        "An arch is ahead. Hold Duck or change lanes to avoid it.",
        "[data-action=\"slide\"]",
        "#world,[data-action=\"slide\"]"
      ],
      [
        "snowman",
        "currentRun.status==='running'&&currentRun.objects.some(o=>o.kind==='snowman'&&!o.hit)",
        "A snowman is in the way. Change lanes to avoid it. Do not run straight into it.",
        "#world",
        "#world"
      ],
      [
        "gift",
        "currentRun.status==='running'&&currentRun.gifts>0",
        "You've collected a present! Keep picking them up and dodging obstacles to build your score.",
        "#gifts"
      ],
      [
        "gift-ahead",
        "currentRun.status==='running'&&currentRun.objects.some(o=>o.kind==='gift'&&!o.hit)",
        "A present is coming! Swipe into its lane to collect it. Some are raised, so jump to collect them. Presents earn bonus points.",
        "#world",
        "#world,[data-action]"
      ]
    ],
    null,
    "#startBtn",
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
        },
        "#board"
      ],
      [
        "bridge",
        "!!state&&!state.won&&state.values.some(v=>v>0)",
        "Tap an existing bridge to add a second track, and tap again to remove both. Green means the island has the right number, not that the network is connected.",
        {
          "expr": "()=>{const i=state.values.findIndex(v=>v===1);return i>=0?document.querySelector('[data-edge=\"'+i+'\"]'):null;}"
        },
        "#board"
      ],
      [
        "progress",
        "!!state&&!state.won&&state.values.filter(v=>v>0).length>=3",
        "Check every island can be reached from every other one. Undo reverses a move; Hint helps but reduces your score.",
        "#hintBtn"
      ],
      [
        "undo-hint",
        "!!state&&!state.won&&state.values.some(v=>v>0)",
        "Use Undo to reverse a bridge change. Hint can help with a wrong or missing bridge, but reduces your score. All islands must be connected together, not just green.",
        [
          "#undoBtn",
          "#hintBtn"
        ],
        "#board,#undoBtn,#hintBtn"
      ]
    ],
    null,
    {
      "expr": "()=>{const edge=state?.graph?.edges.find(e=>e.answer>0);return edge?document.querySelector('[data-island=\"'+edge.a+'\"]'):null;}"
    },
    "#board"
  ],
  [
    "snowball-knockdown",
    "index.html",
    "Grab the loaded snowball, drag down and left to aim the catapult, then release. The dotted arc shows where the snowball will fly. Tap the highlighted start button.",
    [
      [
        "aim",
        "started&&!complete&&s.used===0",
        "The longer the pull, the stronger the throw. Aim low to topple the cans, not just touch them. You can use all the snowballs supplied for this round.",
        {
          "expr": "()=>window.ElfLearn.canvasRect(cv,(E.START.x-16)*scale+ox,(E.START.y-16)*scale+oy,32*scale,32*scale,cv.width,cv.height,\"control\")"
        },
        "#game"
      ],
      [
        "throw",
        "started&&!complete&&s.used>0",
        "Watch which cans fall off the shelves. Each fallen can earns points; clearing the entire round earns a bonus.",
        "#game"
      ],
      [
        "scoring",
        "started&&!complete&&s.used>0",
        "Every fallen can earns 100 points. Clearing a round earns 1,000, plus 100 for each unused snowball. If you use all your snowballs with cans still standing, the event ends.",
        "#game",
        "#game"
      ]
    ],
    null,
    "#playBtn",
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
        },
        "#gameCanvas"
      ],
      [
        "placed",
        "score>0&&!gameOver",
        "Keep filling gaps. Plan ahead so the next pieces will fit. The run ends when none of the available pieces fit anywhere.",
        "#gameCanvas",
        "#gameCanvas"
      ]
    ],
    null,
    {
      "expr": "()=>window.ElfLearn.canvasRect(canvas,SLOT_X[0],TRAY_Y-viewTop,SLOT_W,SLOT_H,W,viewHeight,\"control\")"
    },
    "#gameCanvas"
  ],
  [
    "santas-sorting-shift",
    "game.js",
    "Drag moving parcels into the matching TYPE of bin, not the matching colour. Ordinary presents can be different colours. Tap the highlighted start button.",
    [
      [
        "sorting",
        "screen==='game'&&game.items.some(item=>!item.held&&item.x>45)",
        "Grab this highlighted parcel and drag it into the matching outlined bin, then release. Match the TYPE of parcel, not its colour. Wrong or missed parcels cost a heart.",
        {
          "expr": "(()=>{const id=game.items.find(item=>!item.held&&item.x>45)?.id;return ()=>{const item=game.items.find(x=>x.id===id);if(!item)return [];const bin=binList.find(b=>b.id===item.type);return [window.ElfLearn.canvasRect(canvas,item.x-19,item.y-19,38,38,W,H,\"control\"),bin?window.ElfLearn.canvasRect(canvas,bin.x,bin.y,bin.w,bin.h,W,H,\"destination\"):null];};})()"
        },
        "#world"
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
        },
        "#world"
      ],
      [
        "type-oversize",
        "screen==='game'&&game.items.some(x=>!x.held&&x.type===\"oversize\"&&x.x>45)",
        "The wide purple parcel belongs in OVERSIZE. Drag it to the outlined bin.",
        {
          "expr": "()=>{const item=game.items.find(x=>!x.held&&x.type===\"oversize\"&&x.x>45),bin=binList.find(b=>b.id===\"oversize\");return [item?window.ElfLearn.canvasRect(canvas,item.x-19,item.y-19,38,38,W,H,\"control\"):null,bin?window.ElfLearn.canvasRect(canvas,bin.x,bin.y,bin.w,bin.h,W,H,\"destination\"):null];}"
        },
        "#world"
      ],
      [
        "type-fragile",
        "screen==='game'&&game.items.some(x=>!x.held&&x.type===\"fragile\"&&x.x>45)",
        "A fragile parcel belongs in FRAGILE, not ordinary presents. Drag it to the outlined bin.",
        {
          "expr": "()=>{const item=game.items.find(x=>!x.held&&x.type===\"fragile\"&&x.x>45),bin=binList.find(b=>b.id===\"fragile\");return [item?window.ElfLearn.canvasRect(canvas,item.x-19,item.y-19,38,38,W,H,\"control\"):null,bin?window.ElfLearn.canvasRect(canvas,bin.x,bin.y,bin.w,bin.h,W,H,\"destination\"):null];}"
        },
        "#world"
      ],
      [
        "type-coal",
        "screen==='game'&&game.items.some(x=>!x.held&&x.type===\"coal\"&&x.x>45)",
        "Coal belongs in the COAL bin. Drag it to the outlined bin.",
        {
          "expr": "()=>{const item=game.items.find(x=>!x.held&&x.type===\"coal\"&&x.x>45),bin=binList.find(b=>b.id===\"coal\");return [item?window.ElfLearn.canvasRect(canvas,item.x-19,item.y-19,38,38,W,H,\"control\"):null,bin?window.ElfLearn.canvasRect(canvas,bin.x,bin.y,bin.w,bin.h,W,H,\"destination\"):null];}"
        },
        "#world"
      ],
      [
        "type-express",
        "screen==='game'&&game.items.some(x=>!x.held&&x.type===\"express\"&&x.x>45)",
        "The gold star parcel goes into EXPRESS. Drag it to the outlined bin.",
        {
          "expr": "()=>{const item=game.items.find(x=>!x.held&&x.type===\"express\"&&x.x>45),bin=binList.find(b=>b.id===\"express\");return [item?window.ElfLearn.canvasRect(canvas,item.x-19,item.y-19,38,38,W,H,\"control\"):null,bin?window.ElfLearn.canvasRect(canvas,bin.x,bin.y,bin.w,bin.h,W,H,\"destination\"):null];}"
        },
        "#world"
      ],
      [
        "error",
        "screen==='game'&&game.errors>0&&game.lives>0",
        "You made an error and lost a heart. Check the parcel type before you drop it.",
        "#lives"
      ]
    ],
    null,
    "#primaryButton",
    "#primaryButton"
  ],
  [
    "fourfold",
    "index.html",
    "Find four words with a common connection, select them and submit. Some words are hidden behind mini puzzles. The tutorial will guide you through a sample mini crossword. A wrong group costs one of your four attempts.",
    [
      [
        "locked",
        "!miniWord&&unlocked.length===0&&document.querySelector('.tile.locked')",
        "Some tiles hide words. Tap one of these locked tiles to open its mini puzzle. You can also solve visible groups first.",
        {
          "expr": "()=>document.querySelector('.tile.locked')"
        },
        "#board"
      ],
      [
        "wordle",
        "!!miniWord&&board.seals[miniWord]?.kind==='wordle'",
        "Enter a real five-letter word. Green means the letter is correct and in the right place; yellow means it belongs elsewhere. Use the clues to work out the hidden word.",
        {
          "expr": "()=>document.querySelector('#wordle .wordlePanel')"
        },
        "#wordle,#miniSubmit"
      ],
      [
        "cipher",
        "!!miniWord&&board.seals[miniWord]?.kind==='cipher'",
        "Use the alphabet key to decode the message. Type the decoded word and tap Reveal tile.",
        {
          "expr": "()=>document.querySelector('#cipher .cipherAnswerField')"
        },
        "#cipher,#miniSubmit"
      ],
      [
        "unlock",
        "!miniWord&&unlocked.length>0",
        "You unlocked a hidden word! Use it with the other words to find a group of four.",
        "#board",
        "#board"
      ],
      [
        "group",
        "!miniWord&&solved.length>0&&solved.length<4",
        "A correct connection earns points. Find the remaining groups. Wrong groups cost one of your four attempts.",
        "#submit",
        "#board,#submit"
      ],
      [
        "mistake",
        "!miniWord&&mistakes>0&&mistakes<4",
        "That wasn't a group, so you lost one attempt. A one-away hint means three of the words belong together. Try a different fourth word.",
        "#lives"
      ]
    ],
    null,
    "#board",
    "#board"
  ],
  [
    "snowy-crossing",
    "index.html",
    "Use the left, up and right arrows, or swipe left, up and right. Hop onto presents for 15 bonus points each. Stay ahead of the snowstorm. Tap Start to begin.",
    [
      [
        "move",
        "mode==='playing'",
        "Tap the up arrow to hop forward. You can move left or right to line up with presents and safe crossings. Keep moving; the snowstorm is always advancing.",
        "[data-move=\"up\"]",
        "#game,[data-move]"
      ],
      [
        "present",
        "mode==='playing'&&Array.from(lanes.values()).some(l=>l.gift>=0&&l.row>=player.row&&l.row<=player.row+4)",
        "See the highlighted present? Hop left or right to line up with it, then hop onto its square to collect it. Each present adds 15 bonus points. Don't risk falling into the water just to collect one.",
        {
          "expr": "()=>{const l=Array.from(lanes.values()).filter(l=>l.gift>=0&&l.row>=player.row&&l.row<=player.row+4).sort((a,b)=>a.row-b.row)[0];return l?window.ElfLearn.canvasRect(document.getElementById('game'),l.gift*T+3,worldY(l.row)+3,T-6,T-6,W,H):null;}"
        },
        "#game,[data-move]"
      ],
      [
        "river",
        "mode==='playing'&&lanes.get(player.row+1)?.type==='river'",
        "Moving ice ahead! The whole visible top of each moving floe is safe. Hop onto one and ride it sideways if needed. Landing in water ends the run.",
        {
          "expr": "()=>window.ElfLearn.canvasRect(document.getElementById('game'),0,worldY(player.row+1),W,T,W,H,\"control\")"
        },
        "#game,[data-move]"
      ],
      [
        "parade",
        "mode==='playing'&&lanes.get(player.row+1)?.type==='parade'",
        "Christmas creatures or rolling snowballs are ahead. Watch their direction and speed, and hop through a safe gap. A collision ends the run.",
        {
          "expr": "()=>window.ElfLearn.canvasRect(document.getElementById('game'),0,worldY(player.row+1),W,T,W,H,\"control\")"
        },
        "#game,[data-move]"
      ],
      [
        "express",
        "mode==='playing'&&lanes.get(player.row+1)?.type==='express'",
        "The Christmas Express crosses ahead. Flashing red tracks warn that the train is approaching. Wait for it to pass before hopping across, while staying ahead of the snowstorm.",
        {
          "expr": "()=>window.ElfLearn.canvasRect(document.getElementById('game'),0,worldY(player.row+1),W,T,W,H,\"control\")"
        },
        "#game,[data-move]"
      ],
      [
        "present-collected",
        "mode==='playing'&&collect>0",
        "You collected a present! Your score increases by 15 points plus one point for every row of forward progress. Collect more as you travel, but don't let the storm catch up.",
        "#presents",
        null
      ],
      [
        "checkpoint",
        "mode==='playing'&&Array.from(lanes.values()).some(l=>l.checkpoint&&l.row>player.row&&l.row<=player.row+3)",
        "A snowy checkpoint is ahead. It is a safe snow row with a present in the centre. Keep going: the snowstorm does not stop at checkpoints.",
        {
          "expr": "()=>{const l=Array.from(lanes.values()).find(l=>l.checkpoint&&l.row>player.row&&l.row<=player.row+3);return l?window.ElfLearn.canvasRect(document.getElementById('game'),0,worldY(l.row),W,T,W,H):null;}"
        },
        "#game,[data-move]"
      ]
    ],
    null,
    "#start",
    "#start"
  ],
  [
    "santas-arrow-escape",
    "game.mjs",
    "Tap arrows that have a clear path in the direction their heads point. Remove every arrow to clear the puzzle. A blocked arrow costs a heart. Tap the highlighted start button.",
    [
      [
        "move",
        "!!board&&raceStarted&&!winning&&cleared===0",
        "Find a free arrow. The highlighted arrow has nothing blocking the direction its head points. Tap it to release it. You can choose a different free arrow too.",
        {
          "expr": "()=>{const p=freePaths(board)[0];if(!p)return null;const [x,y]=point(p.points.at(-1));return window.ElfLearn.canvasRect(canvas,x-12,y-12,24,24,geometry.width,geometry.height,\"control\");}"
        },
        "#board"
      ],
      [
        "first",
        "cleared>0&&!winning",
        "A clear arrow slides away. Removing it can free other arrows, so look for the next open route.",
        "#remaining",
        "#board"
      ],
      [
        "error",
        "mistakes>0&&lives>0&&!winning",
        "That arrow was blocked. You lost a heart and points. Look for an arrow whose exit is completely clear.",
        "#lives"
      ],
      [
        "hint",
        "!!board&&raceStarted&&cleared>0&&!winning",
        "Hint points out a free arrow if you are stuck, but reduces your score. Clear all three puzzles; faster and more accurate runs earn higher scores.",
        "#hintBtn",
        "#board,#hintBtn"
      ]
    ],
    null,
    "#playBtn",
    "#playBtn"
  ],
  [
    "block-breaker",
    "game-christmas-v13.js",
    "Tap the playfield to launch the snowball. Swipe left and right anywhere on the playfield to move the paddle and bounce the snowball into the ice. Tap the highlighted start button.",
    [
      [
        "launch",
        "!paused&&state==='ready'&&balls.some(b=>b.stuck)",
        "Tap to launch, then move the paddle to keep the snowball in play. Relative swipes move it left or right.",
        "#gameCanvas",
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
        "#gameCanvas",
        "#gameCanvas"
      ],
      [
        "power",
        "powerups.length>0&&lives>0",
        "A power-up is falling. Catch it with the paddle to activate it. Keep the ball in play while moving to collect it.",
        {
          "expr": "()=>{const p=powerups[0];return p?window.ElfLearn.canvasRect(canvas,p.x-18,p.y-18,36,36,W,H):null;}"
        },
        "#gameCanvas"
      ],
      [
        "pickup-multi",
        "state==='playing'&&lives>0&&powerups.some(p=>p.type===\"multi\")",
        "Multiball splits your ball into several snowballs. Keep at least one in play. Move the paddle beneath the highlighted pickup.",
        {
          "expr": "()=>{const p=powerups.find(p=>p.type===\"multi\");return p?window.ElfLearn.canvasRect(canvas,p.x-18,p.y-18,36,36,W,H):null;}"
        },
        "#gameCanvas"
      ],
      [
        "pickup-wide",
        "state==='playing'&&lives>0&&powerups.some(p=>p.type===\"wide\")",
        "Wide Paddle temporarily makes your paddle larger. Move the paddle beneath the highlighted pickup.",
        {
          "expr": "()=>{const p=powerups.find(p=>p.type===\"wide\");return p?window.ElfLearn.canvasRect(canvas,p.x-18,p.y-18,36,36,W,H):null;}"
        },
        "#gameCanvas"
      ],
      [
        "pickup-slow",
        "state==='playing'&&lives>0&&powerups.some(p=>p.type===\"slow\")",
        "Slow Ball temporarily slows the snowball down. Move the paddle beneath the highlighted pickup.",
        {
          "expr": "()=>{const p=powerups.find(p=>p.type===\"slow\");return p?window.ElfLearn.canvasRect(canvas,p.x-18,p.y-18,36,36,W,H):null;}"
        },
        "#gameCanvas"
      ],
      [
        "pickup-boost",
        "state==='playing'&&lives>0&&powerups.some(p=>p.type===\"boost\")",
        "Speed x2 temporarily makes the snowball faster. React quickly. Move the paddle beneath the highlighted pickup.",
        {
          "expr": "()=>{const p=powerups.find(p=>p.type===\"boost\");return p?window.ElfLearn.canvasRect(canvas,p.x-18,p.y-18,36,36,W,H):null;}"
        },
        "#gameCanvas"
      ],
      [
        "pickup-life",
        "state==='playing'&&lives>0&&powerups.some(p=>p.type===\"life\")",
        "Extra Life restores a snowball, up to five. Move the paddle beneath the highlighted pickup.",
        {
          "expr": "()=>{const p=powerups.find(p=>p.type===\"life\");return p?window.ElfLearn.canvasRect(canvas,p.x-18,p.y-18,36,36,W,H):null;}"
        },
        "#gameCanvas"
      ],
      [
        "pickup-fire",
        "state==='playing'&&lives>0&&powerups.some(p=>p.type===\"fire\")",
        "Fireball breaks through ice and creates a blast. Move the paddle beneath the highlighted pickup.",
        {
          "expr": "()=>{const p=powerups.find(p=>p.type===\"fire\");return p?window.ElfLearn.canvasRect(canvas,p.x-18,p.y-18,36,36,W,H):null;}"
        },
        "#gameCanvas"
      ],
      [
        "pickup-laser",
        "state==='playing'&&lives>0&&powerups.some(p=>p.type===\"laser\")",
        "Snow Shot lets your paddle fire snow projectiles. Move the paddle beneath the highlighted pickup.",
        {
          "expr": "()=>{const p=powerups.find(p=>p.type===\"laser\");return p?window.ElfLearn.canvasRect(canvas,p.x-18,p.y-18,36,36,W,H):null;}"
        },
        "#gameCanvas"
      ],
      [
        "pickup-catch",
        "state==='playing'&&lives>0&&powerups.some(p=>p.type===\"catch\")",
        "Catch allows the paddle to hold the ball before relaunching. Move the paddle beneath the highlighted pickup.",
        {
          "expr": "()=>{const p=powerups.find(p=>p.type===\"catch\");return p?window.ElfLearn.canvasRect(canvas,p.x-18,p.y-18,36,36,W,H):null;}"
        },
        "#gameCanvas"
      ]
    ],
    null,
    "#startGameButton",
    "#startGameButton"
  ],
  [
    "snow-shoveller",
    "index.html",
    "Drag across the snow to move your elf in that direction. Your vacuum collects snow automatically as you move. Tap the highlighted start button.",
    [
      [
        "running",
        "running&&!finished",
        "Walk through the snow, then return to the glowing furnace to empty your vacuum and earn coins. Rescue frozen helpers by walking up to them.",
        "#furnaceTag",
        "#world"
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
        "#shopGrid",
        "#shopGrid,#world"
      ],
      [
        "bag",
        "running&&!finished&&state.coins>0",
        "Snow is carried in your vacuum until you return to the furnace. Deliver it to earn coins. Rescue helpers from ice to vacuum more snow automatically.",
        "#bagBox",
        "#world,#shopGrid"
      ]
    ],
    null,
    "#startBtn",
    "#startBtn"
  ],
  [
    "gift-bubble-shooter",
    "game.js",
    "Match three or more ornaments of the same colour. Aim with your finger, then release to shoot. Tap the spare ornament to swap colours. Tap the highlighted start button.",
    [
      [
        "playing",
        "mode==='playing'",
        "Look at the colour in the launcher and aim at matching ornaments. You can use the sides to bounce shots.",
        {
          "expr": "()=>[window.ElfLearn.canvasRect(canvas,SHOOT_X-22,SHOOT_Y-22,44,44,W,H,\"control\"),window.ElfLearn.canvasRect(canvas,378,678,44,44,W,H,\"control\")]"
        },
        "#board"
      ],
      [
        "shot",
        "mode==='playing'&&shots>0",
        "Keep making groups of three or more to clear ornaments and free presents. Misses allow the ornaments to move down, so plan your shots.",
        "#gifts",
        "#board"
      ],
      [
        "swap",
        "mode==='playing'&&shots>0",
        "Tap the spare ornament next to your launcher to swap it with the current one. Aim for a matching group of three; use the side walls to bounce shots.",
        "#board",
        "#board"
      ]
    ],
    null,
    "#startBtn",
    "#startBtn"
  ],
  [
    "santa-letter-sort",
    "game.js",
    "Read the destination printed on each letter and tap the matching sack. You have three stamps. Be quick, but choose the correct sack. Tap the highlighted start button.",
    [
      [
        "destination",
        "state.screen==='game'&&!!state.letter",
        "Read this destination, then tap the sack with the same destination printed on it.",
        {
          "expr": "()=>[ui.destination,ui.sacks.querySelector('[data-zone=\"'+state.letter?.zone?.id+'\"]')]"
        },
        "#sackGrid"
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
    "#startButton",
    "#startButton"
  ],
  [
    "chimney-drop-in",
    "game.js",
    "Hold left or right, or drag across the chimney to steer Santa. Collect presents while avoiding chimney walls and obstacles. Tap the highlighted start button.",
    [
      [
        "playing",
        "mode==='play'",
        "Line Santa up with the gifts and move away from obstacles before they reach him. Collisions cost health and can end the run.",
        "#moveLeft",
        "#moveLeft,#moveRight,#world"
      ],
      [
        "hit",
        "hits>0",
        "Santa hit something. Steer away from walls and obstacles to keep the run going.",
        "#moveRight",
        "#moveLeft,#moveRight,#world"
      ],
      [
        "pickups",
        "mode==='play'&&game.entities.some(e=>['gift','cookie','milk'].includes(e.kind)&&e.depth>=game.distance&&e.depth-game.distance<400)",
        "Line Santa up with presents to collect points and combos. Cookies give him a protective shield; milk gives a speed boost. Avoid wreaths, baubles, embers and chimney ledges.",
        "#world",
        "#moveLeft,#moveRight,#world"
      ]
    ],
    null,
    "#primaryButton",
    "#primaryButton"
  ],
  [
    "present-stack",
    "game.js",
    "Move left or right to push presents, and tap Jump to climb over stacks. Fill complete rows to clear them and earn points. Watch out for falling presents. Tap the highlighted start button.",
    [
      [
        "playing",
        "started&&!paused&&game.status==='playing'",
        "Hold either arrow to move and push boxes into gaps. Tap Jump to climb onto boxes or break a box from underneath. Landing on top of a present is safe, but being hit in the head or body costs a heart.",
        "[data-hold=\"jump\"]",
        "[data-hold],#game"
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
        "A glowing power-up is ahead. Jump into it or stand beneath it to collect it. Its effect depends on the symbol.",
        {
          "expr": "()=>{const p=game.pickups[0];return p?window.ElfLearn.canvasRect(canvas,OX+(p.col+.5)*TILE-14,OY+(p.y+.36)*TILE-14,28,28,WIDTH,HEIGHT,\"control\"):null;}"
        },
        "[data-hold],#game"
      ],
      [
        "hurt",
        "game.lives<3&&game.lives>0",
        "You lost a heart. Move out of the path of falling presents and use Jump to escape.",
        "#game"
      ],
      [
        "falling",
        "started&&!paused&&game.status==='playing'&&game.incoming.length>0",
        "Watch the warning marker above a falling present. Move out of that column before it lands. Push boxes into gaps and jump onto stacks to avoid getting trapped.",
        "#game",
        "[data-hold],#game"
      ],
      [
        "power-smash",
        "started&&!paused&&game.status==='playing'&&game.powers[\"smash\"]>0",
        "The orange hammer gives Gift Crusher for 15 seconds. Walk into presents to smash them instead of pushing them.",
        "#game",
        "[data-hold],#game"
      ],
      [
        "power-shield",
        "started&&!paused&&game.status==='playing'&&game.powers[\"shield\"]>0",
        "The golden star gives Star Shield for 60 seconds. Falling presents cannot cost hearts, but a full stack can still end your run.",
        "#game",
        "[data-hold],#game"
      ],
      [
        "power-strength",
        "started&&!paused&&game.status==='playing'&&game.powers[\"strength\"]>0",
        "Green lightning gives Super Strength for 20 seconds. You can push two presents together. Watch the shrinking power-up bar.",
        "#game",
        "[data-hold],#game"
      ]
    ],
    null,
    "#start",
    "#start"
  ],
  [
    "shift-in-maze",
    "index.html",
    "Race three elves to collect treasures and return home. Start a solo game. Each turn you have 60 seconds to shift the maze once, then move or Stay. Tap the highlighted start button.",
    [
      [
        "start-solo",
        "!document.getElementById('soloSetup').classList.contains('hidden')&&mode!=='solo'",
        "Your selected settings are ready. Tap Start Event to begin this practice tutorial.",
        "#startSoloBtn",
        "#startSoloBtn"
      ],
      [
        "shift",
        "mode==='solo'&&state.board?.length>0&&state.current===0&&state.phase==='shift'&&!moving",
        "You are the red elf. Check the Treasure panel, then rotate your spare tile and tap a red arrow to shift the maze. Bolted tiles cannot move, and you cannot immediately reverse the previous shift.",
        "#rotateRight",
        "#rotateRight,.insertBtn:not(:disabled)"
      ],
      [
        "shift-arrows",
        "mode==='solo'&&state.phase==='shift'&&state.current===0&&!moving&&seen.has('shift')",
        "Now tap a red insertion arrow to slide a row or column. The tile at the opposite end becomes your new spare tile.",
        ".insertBtn:not(:disabled)",
        ".insertBtn:not(:disabled),#rotateRight"
      ],
      [
        "move",
        "mode==='solo'&&state.phase==='move'&&state.current===0&&!moving",
        "Tap any cyan highlighted tile you can reach along connected paths. You do not have to tap every step. Finish on your target treasure to collect it, or use Stay.",
        {
          "expr": "()=>{const target=currentTarget(ownPlayer()),pos=target&&findRelicOnBoard(state.board,target.id),tile=pos&&cellAt(pos.r,pos.c);return tile&&!tile.disabled?tile:document.querySelector('.cell.reachable')||document.querySelector('#stayBtn');}"
        },
        "#stayBtn,.cell"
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
      ],
      [
        "return",
        "mode==='solo'&&state.current===0&&!!ownPlayer()&&ownPlayer().collected.length>=state.targetCount",
        "You have collected all your treasures. Shift the maze to create a path back to your starting house, then move there to win.",
        "#stayBtn",
        ".cell,#rotateRight,#stayBtn,.insertBtn:not(:disabled)"
      ]
    ],
    null,
    "#soloMode",
    "#soloMode"
  ],
  [
    "christmas-village-hunt",
    "game-v4.js",
    "Explore the village and fill Santa's sleigh with twelve presents. Move with the joystick, drag the scene to turn, and use Jump and Sprint to get around. Tap the highlighted start button.",
    [
      [
        "running",
        "state.mode==='running'",
        "Move the joystick in any direction. Drag the village scene to turn and look around, and use the minimap to locate presents. Mischief elves chase you; return to the sleigh platform for safety.",
        "#joystick",
        "#joystick,#world,#jumpBtn,#runBtn"
      ],
      [
        "jump",
        "state.mode==='running'&&seen.has('running')",
        "Tap Jump to leap over low obstacles or reach the raised sleigh platform. You can move while jumping.",
        "#jumpBtn",
        "#jumpBtn,#joystick,#world"
      ],
      [
        "gift",
        "state.mode==='running'&&!!state.near",
        "A present is nearby. Walk up close to collect it automatically. Carry it back to the raised sleigh platform to deliver it.",
        "#joystick",
        "#joystick,#world,#jumpBtn,#runBtn"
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
      ],
      [
        "sleigh",
        "state.mode==='running'&&state.carried.length>0",
        "Carry presents back to Santa's raised sleigh platform to deliver them. It is safe from mischief elves. Fill the sleigh with twelve presents before the timer runs out.",
        "#gifts",
        "#joystick,#world,#jumpBtn,#runBtn"
      ],
      [
        "cottage",
        "state.mode==='running'&&!!state.house",
        "Cottage deliveries are optional bonus points. Leave an extra present beneath a tree if you choose, but beware: mischief elves can trap you inside.",
        "#joystick",
        "#joystick,#world,#jumpBtn,#runBtn"
      ],
      [
        "sprint",
        "state.mode==='running'&&state.chase",
        "A mischief elf is chasing you. Hold Sprint while moving to escape, but watch your stamina meter. Let it recover when you are safe.",
        "#runBtn",
        "#joystick,#runBtn,#world,#jumpBtn"
      ]
    ],
    null,
    "#startBtn",
    "#startBtn"
  ]
];
const closingPolicies={
  "north-pole-pizzeria": {
    "required": [
      "cut",
      "oven",
      "frost",
      "decorate"
    ],
    "ready": "index>0",
    "recap": "Match the order’s cutter, baking, frosting, sprinkles and sweets. Take the cookie out in the green baking zone, serve it, and check the receipt for all five marks. Each order earns points for accuracy."
  },
  "tiny-ski-run": {
    "required": [
      "steer",
      "gate"
    ],
    "recap": "Avoid trees, rocks, other skiers and the yeti. Ski through flags for bonus points and over boost pads for speed. A crash ends the run."
  },
  "word-salad": {
    "required": [
      "found"
    ],
    "progress": "rec.found.length",
    "recap": "Use every letter; trace neighbouring squares, including diagonals. Drag back to undo a letter or tap the first letter to clear. Hint reveals a starting letter or path, but reduces your score."
  },
  "santa-invaders": {
    "required": [
      "fire"
    ],
    "recap": "Fire in bursts to avoid overheating, move to dodge snowballs, and protect your three hearts. Later waves get harder."
  },
  "christmas-potion-sort": {
    "required": [
      "pour",
      "moves"
    ],
    "progress": "moves",
    "recap": "Only pour onto the same top colour or into an empty bottle. Fill a bottle with one flavour. Undo costs a move and hints are limited; use them before running out of moves."
  },
  "snowy-sweets": {
    "required": [
      "swap",
      "first",
      "mission"
    ],
    "progress": "moves",
    "recap": "Match four or more to create specials. Row and column sweets clear lines, burst sweets clear nearby cells, and ultimate sweets clear a colour. Swap specials to combine them. Collect the required sweets, break frozen cells or hit the target before the moves run out; hints can help."
  },
  "workshop-watch": {
    "required": [
      "build",
      "placed",
      "wave"
    ],
    "recap": "Choose a mix of snowmen and place them near the paths. Tap a placed defender to upgrade or sell it. Spend baubles between waves; enemies that reach the workshop cost presents. Clear three waves per track, three tracks in total."
  },
  "christmas-dash": {
    "required": [
      "running",
      "crate",
      "arch"
    ],
    "recap": "Change lanes to dodge snowmen, jump crates or hold Duck under arches. Collect presents, including raised ones by jumping. A crash can end the run."
  },
  "bridgebound": {
    "required": [
      "select",
      "bridge"
    ],
    "progress": "state.values.join(',')",
    "recap": "Each island’s number is its required bridge count. Tap a bridge to add a second or remove both. Green is not enough: every island must connect into one network without crossing bridges. Undo reverses a move and Hint costs points."
  },
  "snowball-knockdown": {
    "required": [
      "aim",
      "throw",
      "scoring"
    ],
    "progress": "s.used",
    "recap": "Pull farther for a stronger throw and aim low to knock cans off the shelf. Each round gives you snowballs; knock all the cans down to progress."
  },
  "festive-blocks": {
    "required": [
      "drag",
      "placed"
    ],
    "recap": "Fill an entire row or column to clear it, regardless of colour. Keep space available for new pieces; the game ends when none fit."
  },
  "santas-sorting-shift": {
    "required": [
      "sorting",
      "first"
    ],
    "recap": "Sort parcels by type, not colour: normal presents, returns, oversize, fragile, coal and express each belong in their corresponding bin. Wrong bins cost lives; keep up with the moving parcels."
  },
  "fourfold": {
    "required": [
      "locked",
      "cross-reveal",
      "unlock",
      "group"
    ],
    "ready": "!miniWord",
    "progress": "JSON.stringify([selected,solved,unlocked,mistakes])",
    "recap": "For Wordle, enter five-letter guesses; green is correct position, yellow means elsewhere. For a cipher, use the alphabet key to decode the word. Reveal locked tiles, select four connected words and submit; a wrong group costs one of four attempts."
  },
  "snowy-crossing": {
    "required": [
      "move"
    ],
    "recap": "Use left, up and right or swipe. Hop onto moving ice to cross water, dodge creatures and snowballs, and wait for trains when tracks flash. Collect presents for 15 bonus points, but keep ahead of the storm; snowy checkpoints do not stop it."
  },
  "santas-arrow-escape": {
    "required": [
      "move",
      "first"
    ],
    "progress": "cleared",
    "recap": "Remove arrows only when their exit is clear. Blocked arrows cost hearts and points; hints show a free arrow at a score cost. Clear all three puzzles quickly and accurately."
  },
  "block-breaker": {
    "required": [
      "launch",
      "hit"
    ],
    "recap": "Keep the ball on your paddle and relaunch after losing one. Catch power-ups: Multi splits the ball, Wide widens the paddle, Slow slows it, Speed speeds it up, Life restores a ball, Fire breaks through ice, Laser fires shots, and Catch holds the ball for relaunch."
  },
  "snow-shoveller": {
    "required": [
      "running"
    ],
    "recap": "Return to the furnace to empty your vacuum and earn coins. Rescue frozen helpers so they collect and deliver automatically. Spend coins on vacuum power, capacity and helpers."
  },
  "gift-bubble-shooter": {
    "required": [
      "playing",
      "shot"
    ],
    "progress": "shots",
    "recap": "Match three or more ornaments of the same colour, aim off walls for bank shots, and tap the spare ornament to swap. Misses move ornaments down; clear them to free presents."
  },
  "santa-letter-sort": {
    "required": [
      "destination",
      "first"
    ],
    "recap": "Read the destination on every letter and tap its matching sack before the timer runs out. Fast correct deliveries earn bonus points; wrong or late deliveries lose stamps."
  },
  "chimney-drop-in": {
    "required": [
      "playing"
    ],
    "recap": "Steer to collect gifts and combos. Cookies shield Santa and milk boosts speed. Avoid wreaths, baubles, embers, ledges and chimney walls; collisions cost health."
  },
  "present-stack": {
    "required": [
      "playing",
      "falling"
    ],
    "recap": "Push boxes into gaps to clear full rows. Jump onto presents safely or break them from underneath. Move away from falling boxes. Hammer crushes gifts for 15 seconds, Star shields for 60 seconds, and Strength pushes two presents for 20 seconds."
  },
  "shift-in-maze": {
    "required": [
      "shift",
      "shift-arrows",
      "move"
    ],
    "recap": "Shift once per turn, rotate the spare tile first, then move to any reachable tile or Stay. You cannot reverse the previous shift or move bolted tiles. Rivals change the maze. Collect your treasures and return to your starting house within the turn timer."
  },
  "christmas-village-hunt": {
    "required": [
      "running",
      "jump"
    ],
    "recap": "Use the joystick and drag the scene to turn, jump and sprint as needed. Collect presents and deliver twelve to Santa’s raised sleigh platform, which is safe from mischief elves. Cottage deliveries are optional bonus points; beware of being trapped. Avoid losing hearts and watch stamina."
  }
};
const markCode=mark=>mark&&typeof mark==='object'&&mark.expr?'('+mark.expr+')':JSON.stringify(mark||null);
module.exports=function(){
 for(const [game,file,intro,steps,end,introTarget,introAction] of lessons){
  const target=path.join('games',game,file),source=fs.readFileSync(target,'utf8');
  const marker=/(?:if\(demo&&window\.ElfDemo\)|if\(window\.ElfDemo\)|if\(demo\))window\.ElfDemo\.run\(/;
  if(!marker.test(source))throw Error('Native tutorial hook missing: '+target);
  const code=game==='jigsaw'?'':'\nif(window.ElfLearn)window.ElfLearn.watch('+JSON.stringify(intro)+',({cue,done,seen,wrapUp})=>{\n'+(game==='fourfold'?' if(fourfoldTutorialCross({cue,seen}))return;\n':'')+steps.map(([id,condition,text,mark,action])=>' if(!seen.has('+JSON.stringify(id)+')&&('+condition+')&&cue('+JSON.stringify(id)+','+JSON.stringify(text)+',true,undefined,'+markCode(mark)+','+markCode(action)+'))return;').join('\n')+(closingPolicies[game]?'\n wrapUp({required:'+JSON.stringify(closingPolicies[game].required)+',all:'+JSON.stringify([...steps.map(s=>s[0]),...(game==='fourfold'?['cross-reveal']:[])])+',recap:'+JSON.stringify(closingPolicies[game].recap)+',ready:'+ (closingPolicies[game].ready||'true')+(closingPolicies[game].progress?',progress:()=>('+closingPolicies[game].progress+')':'')+'});':'')+'\n},'+markCode(introTarget)+','+markCode(introAction)+');\n';
  fs.writeFileSync(target,source.replace(marker,m=>code+m));
  const html=path.join('games',game,game==='christmas-village-hunt'?'v4.html':'index.html');let markup=fs.readFileSync(html,'utf8');
  const anchor=/<script\s+src=["']([^"']*instruction-demo\.js)[^"']*["'][^>]*><\/script>/;
  if(!anchor.test(markup))throw Error('Tutorial loader missing: '+html);
  // The maze has a base href=../, so the existing shared path is authoritative.
  markup=markup.replace(anchor,(m,src)=>m+'<script src="'+src.replace('instruction-demo.js','learn.js')+'?v=native-7"></script>');
  // Bust the ordinary game script cache: tutorial hooks are built into the original game, not a player.
  if(file!=='index.html')markup=markup.replace(new RegExp('((?:\\./)?'+file.replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&')+')\\?[^"\']+','g'),'$1?v=native-tutorial-7');
  fs.writeFileSync(html,markup);
 }
 console.log('Installed '+lessons.length+' native practice tutorial monitors');
};
