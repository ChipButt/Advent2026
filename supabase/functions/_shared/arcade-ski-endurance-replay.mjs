// Exact Tiny Ski Run native 120Hz simulation, two native substeps per 60Hz recorded tick.
export const VERSION='ski-endurance-replay-v2',MAX_TICKS=432000;
export const CONTROL_ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
export function createSki(seed){
const TILE=16,SEGMENT=224,GATE_BONUS=25,WORLD_W=360,WORLD_H=720,STEP=1/120,demo=false;
let courseSeed=seed,tutorialTargetX=null;
const tone=()=>{},vibrate=()=>{};
const F={
  // Ground: the pack uses the first six columns of each terrain row as the piste/autotile family.
  snowOutside:[0,5],
  snowPiste:[2,3],
  leftStraight:1,
  rightStraight:4,

  // Full Tiny Ski piste transition set from the supplied eight-tile montage.
  // Left boundary pieces (off-piste on left, piste on right):
  leftExitFromRight:12, // right edge -> centre
  leftEnterLeft:14,     // centre -> left edge
  leftEnterRight:24,    // centre -> right edge
  leftDiagonalLeft:25,  // right edge -> left edge

  // Right boundary pieces (piste on left, off-piste on right):
  rightEnterRight:15,   // centre -> right edge
  rightExitFromLeft:17, // left edge -> centre
  rightDiagonalRight:28,// left edge -> right edge
  rightEnterLeft:29,    // centre -> left edge

  // Tree composites: 6 sits directly above 18; 7 sits directly above 19.
  treeTop:6,
  treeBottom:18,
  smallTree:30,
  deadTreeTop:7,
  deadTreeBottom:19,
  stump:31,
  redFlag:[8,20],
  blueFlag:[9,21],
  redNet:10,
  blueNet:11,

  // Small bordered signs are roadside course signs.
  signRed:32,
  signBlue:33,

  // Long blue chevrons are piste boost-pad halves.
  boostLeft:22,
  boostRight:23,

  // Lift components are not interchangeable sprites.
  liftTop:42,
  liftCableJoin:43,
  liftHangerJoin:44,
  liftTowerHead:45,
  liftCable:46,
  chairA:47,
  liftShadow:53,
  liftPole:54,
  gondolaTopLeft:55,
  gondolaTopRight:56,
  chairB:57,
  tracksA:58,
  tracksB:59,
  liftFoot:66,
  gondolaBottomLeft:67,
  gondolaBottomRight:68,

  snowman:69,

  // Skier animations are 70/71 and 82/83. Yeti is 78/79 with 80 as attack.
  playerA:70,
  playerB:71,
  skierBases:[70,82],
  yetiA:78,
  yetiB:79,
  yetiAttack:80,
  rock:81
};

// Exact internal piste-boundary locations, measured from the supplied 16x16
// assets. Values are the centre of the 2px bank line at the tile's top/bottom.
// This lets us place every sprite so its painted edge and gameplay boundary
// are literally the same line.
const EDGE_PROFILE={
  1:{top:7.5,bottom:7.5},
  4:{top:7.5,bottom:7.5},
  12:{top:14.5,bottom:7.5},
  14:{top:7.5,bottom:.5},
  15:{top:7.5,bottom:14.5},
  17:{top:.5,bottom:7.5},
  24:{top:7.5,bottom:14.5},
  25:{top:14.5,bottom:.5},
  28:{top:.5,bottom:14.5},
  29:{top:7.5,bottom:.5}
};

let courseRows=[];
let courseBaseLeft=0,courseBaseRight=0;

const W=WORLD_W,H=WORLD_H;
let dpr=1;
let running=false,paused=false,crashing=false,gameOver=false,soundOn=true;
let last=0,raf=0,audioCtx=null,accumulator=0;
let speed=100,distance=0,scroll=0,viewScroll=0,gates=0,nearMisses=0;
let player=null,tracks=[],puffs=[],feedback=[];
let startLineWorldY=0;
let scenery=[],obstacles=[],courseGates=[],lifts=[],boostPads=[],yetiEncounters=[];
let monster=null,yetiSpawnCount=0,boostTimer=0,animClock=0,baseSpeed=100;
let nextSegment=0,trackClock=0,shake=0,crashClock=0;
const input={left:false,right:false,pointerId:null,startX:0,analog:0};
function pad(v,n){return String(Math.max(0,Math.floor(v))).padStart(n,'0')}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function randRange(r,a,b){return a+r()*(b-a)}
function pickR(r,arr){return arr[Math.floor(r()*arr.length)]}
function metres(){return Math.floor(distance/15)}
function score(){return metres()+gates*GATE_BONUS}
function mulberry32(seed){return function(){let t=seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function hash2(a,b){let n=(a*73856093)^(b*19349663);n=(n^(n>>>13))*1274126177;return(n^(n>>>16))>>>0}

function rebuildCourseRows(){
  courseRows=[];
  const width=clamp(Math.round(clamp(W*.44,132,192)/16)*16,128,192);
  courseBaseLeft=W/2-width/2;
  courseBaseRight=W/2+width/2;
}

function courseFramesForRow(row){
  // 32-row repeating piste phrase:
  // 8 straight -> 4-row right bend -> 8 straight -> 4-row left bend -> 8 straight.
  //
  // The continuation tiles 25 and 28 are now used in the middle of the bend,
  // instead of pretending each row was an isolated corner.
  const phase=((row%32)+32)%32;

  if(phase>=8 && phase<12){
    const i=phase-8;
    return {
      left:[F.leftEnterRight,F.leftEnterRight,F.leftEnterRight,F.leftEnterRight][i],
      right:[F.rightEnterRight,F.rightDiagonalRight,F.rightExitFromLeft,F.rightStraight][i],
      bend:'right'
    };
  }

  if(phase>=20 && phase<24){
    const i=phase-20;
    return {
      left:[F.leftEnterLeft,F.leftDiagonalLeft,F.leftExitFromRight,F.leftStraight][i],
      right:[F.rightEnterLeft,F.rightEnterLeft,F.rightEnterLeft,F.rightEnterLeft][i],
      bend:'left'
    };
  }

  return {left:F.leftStraight,right:F.rightStraight,bend:'straight'};
}

function buildCourseRow(row,topLeft,topRight){
  const frames=courseFramesForRow(row);
  const lp=EDGE_PROFILE[frames.left];
  const rp=EDGE_PROFILE[frames.right];

  // Position each PNG from its real painted top-edge coordinate.
  // Its bottom edge then defines the next row's actual collision boundary.
  const leftX=topLeft-(lp.top-7.5);
  const rightX=topRight-(rp.top-7.5);
  const bottomLeft=topLeft+(lp.bottom-lp.top);
  const bottomRight=topRight+(rp.bottom-rp.top);

  return {
    row,
    topLeft,topRight,bottomLeft,bottomRight,
    leftFrame:frames.left,rightFrame:frames.right,
    leftX,rightX,bend:frames.bend
  };
}

function ensureCourseRows(targetRow){
  if(targetRow<0)return;
  while(courseRows.length<=Math.min(31,targetRow)){
    const row=courseRows.length;
    const previous=row?courseRows[row-1]:null;
    const topLeft=previous?previous.bottomLeft:courseBaseLeft;
    const topRight=previous?previous.bottomRight:courseBaseRight;
    courseRows.push(buildCourseRow(row,topLeft,topRight));
  }
}

function getCourseRow(row){
  if(row<0){
    return buildCourseRow(row,courseBaseLeft,courseBaseRight);
  }
  // This authored 32-row phrase returns both banks to their starting X.
  // Cache only one phrase so endless skiing has bounded course memory.
  const phase=row%32;ensureCourseRows(phase);
  return courseRows[phase];
}

function boundsAtWorld(worldY){
  const row=Math.floor(worldY/TILE);
  const frac=(worldY-row*TILE)/TILE;
  const r=getCourseRow(row);
  const left=r.topLeft+(r.bottomLeft-r.topLeft)*frac;
  const right=r.topRight+(r.bottomRight-r.topRight)*frac;
  return {left,right,width:right-left,center:(left+right)/2};
}

function resetWorld(){
  speed=100;baseSpeed=100;distance=0;scroll=0;viewScroll=0;gates=0;nearMisses=0;
  tracks=[];puffs=[];feedback=[];scenery=[];obstacles=[];courseGates=[];lifts=[];boostPads=[];yetiEncounters=[];
  monster=null;yetiSpawnCount=0;boostTimer=0;animClock=0;
  nextSegment=0;trackClock=0;shake=0;crashClock=0;crashing=false;gameOver=false;
  rebuildCourseRows();
  ensureCourseRows(Math.ceil((H+SEGMENT*2)/TILE)+2);
  const py=H*.55;
  player={x:boundsAtWorld(py).center,y:py,vx:0,angle:0,spin:0,slide:0};
  startLineWorldY=py+9;
  ensureWorld(true);
  updateHud();
}

function ensureWorld(initial){
  const ahead=scroll+H+SEGMENT*2;
  ensureCourseRows(Math.ceil(ahead/TILE)+2);
  while(nextSegment*SEGMENT<ahead){
    generateSegment(nextSegment,initial&&nextSegment===0);
    nextSegment++;
  }
}

function addScenery(){}

function generateSegment(index,isFirst){
  const r=mulberry32((courseSeed+index*7919)>>>0);
  const start=index*SEGMENT;

  // Demo-style side dressing: both sides receive coherent little groups.
  for(const side of ['left','right']){
    const clusterCount=2+Math.floor(r()*2);
    for(let c=0;c<clusterCount;c++){
      const baseY=start+22+c*(SEGMENT/clusterCount)+randRange(r,-12,12);
      const count=2+Math.floor(r()*2);
      for(let i=0;i<count;i++){
        const rr=r();
        let frame,kind;
        if(rr<.46){
          // Full 2-tile evergreen: 6 above 18.
          addScenery(
            baseY+i*randRange(r,12,22),
            side,
            randRange(r,18,58)+i*4,
            F.treeBottom,
            'treeFull',
            F.treeTop
          );
          continue;
        }else if(rr<.58){
          frame=F.smallTree;kind='treeSmall';
        }else if(rr<.70){
          // Full 2-tile dead tree: 7 above 19.
          addScenery(
            baseY+i*randRange(r,12,22),
            side,
            randRange(r,18,58)+i*4,
            F.deadTreeBottom,
            'deadFull',
            F.deadTreeTop
          );
          continue;
        }else if(rr<.76){
          frame=F.stump;kind='stump';
        }else if(rr<.88){
          frame=F.rock;kind='rock';
        }else{
          frame=F.snowman;kind='snowman';
        }
        addScenery(
          baseY+i*randRange(r,9,19),
          side,
          randRange(r,18,58)+i*4,
          frame,
          kind
        );
      }
    }
  }

  // Direction signs and nets are intentional course furniture in the Kenney demo.
  if(index%2===0){
    const side=index%4===0?'left':'right';
    const signFrame=side==='left'?F.signBlue:F.signRed;
    addScenery(start+randRange(r,82,132),side,12,signFrame,'sign');
  }
  if(index%3===1){
    const side=r()<.5?'left':'right';
    addScenery(start+randRange(r,142,190),side,10,r()<.5?F.redNet:F.blueNet,'net');
  }

  // Small standalone course-marker flags appear outside the main piste in the source demo.
  if(index%4===2){
    const side=r()<.5?'left':'right';
    addScenery(start+52,side,randRange(r,20,34),r()<.5?F.redFlag[1]:F.blueFlag[1],'marker');
  }

  // Tutorial scenes stage their own real hazards; never spawn unrelated ones mid-explanation.
  if(demo)return;

  // Put a complete lift crossing in the first screen, then another every few sections.
  if(isFirst){
    addLift(H*.29,r);
  }else if(index%5===0){
    addLift(start+104,r);
  }

  // Every section offers a gate after the opening stretch. Speed, narrower
  // gates, stronger slalom and denser traffic escalate with distance; no finish.
  const gateY=start+(index%5===0?190:118);
  const gateT=gateCenterT(gateY,index,0);
  if(index>=2)addGate(gateY,index,0,false);

  if(index>=2 && index%4===2)addBoostPad(start+176);

  // Obstacles occupy the side opposite the gate approach. A second,
  // longitudinally staggered hazard is introduced progressively. Neither can
  // close the gate lane, even at the maximum course pace.
  if(index>1){
    const worldY=start+142+randRange(r,-14,14);
    const roll=r(),kind=roll<.5?'rock':roll<.72?'snowman':'tree';
    const side=gateT<.5?1:-1;
    const offset=kind==='tree'?randRange(r,.32,.40):randRange(r,.22,.37);
    addObstacle(worldY,.5+side*offset,kind,r);
    const extra=index>=110||(index>=60&&index%2===0)||(index>=20&&index%3===0);
    if(extra){
      const kind2=r()<.55?'rock':'snowman';
      // First and second hazards are at least 55px apart down the piste.
      addObstacle(start+48+randRange(r,-8,8),.5+side*randRange(r,.18,.31),kind2,r);
    }
  }

  // Skiers hold an outside line at varied speeds. Later traffic is denser,
  // but the central/slalom corridor stays passable as they move downhill.
  if(index>=4&&(index>=80||index%2===0)){
    const side=(index%4<2)?-1:1;
    addObstacle(start+62+randRange(r,-12,12),.5+side*randRange(r,.29,.38),'skier',r);
  }

  // Yeti encounters are course events, not a permanent pursuer. The marker
  // activates as soon as its row scrolls onto the bottom of the screen.
  if(index>=4 && (index-4)%7===0){
    yetiEncounters.push({
      worldY:start+128,
      side:((index-4)/7)%2===0?'left':'right',
      activated:false
    });
  }
}

function gateCenterT(worldY,index,g){
  const progress=Math.min(1,index/190);
  let centerT=clamp(.5+Math.sin((index*2+g)*1.27)*(.12+.07*progress),.30,.70);
  // Lift feet are solid. A gate shortly after a lift must not lure the player
  // into its mast; pick the safer of two visibly off-centre approaches.
  if(index>0&&index%5===0){
    const b=boundsAtWorld(worldY),foot=boundsAtWorld(index*SEGMENT+104+TILE*4+3);
    const clearance=t=>Math.min(...liftTowerXs().map(x=>Math.min(Math.abs(b.left+b.width*t-x),Math.abs(foot.left+foot.width*t-x))));
    centerT=clearance(.33)>=clearance(.67)?.33:.67;
  }
  return centerT;
}
function addGate(worldY,index,g,passed){
  const centerT=gateCenterT(worldY,index,g);
  const half=.15-.045*Math.min(1,index/190);
  courseGates.push({
    worldY,
    leftT:centerT-half,
    rightT:centerT+half,
    redLeft:(index+g)%2===0,
    passed:!!passed
  });
}

function addObstacle(worldY,t,kind,r){
  let frame=F.rock,radius=5,frameBase=null,speedFactor=0,animOffset=0;
  if(kind==='tree'){
    frame=F.treeBottom;
    radius=5;
  }
  else if(kind==='snowman'){frame=F.snowman;radius=5}
  else if(kind==='skier'){
    frameBase=pickR(r,F.skierBases);
    frame=frameBase;
    radius=5;

    // Other skiers are actually skiing downhill. Each gets their own pace:
    // slower ones are overtaken; faster ones can pass the player.
    speedFactor=randRange(r,.58,.94);
    animOffset=randRange(r,0,10);
  }
  obstacles.push({
    worldY,t,baseT:t,kind,frame,frameBase,
    topFrame:kind==='tree'?F.treeTop:null,
    radius,nearChecked:false,
    speedFactor,animOffset
  });
}

function addBoostPad(worldY){
  // Boost art is a 16x32 vertical pad. Move the requested point forward to
  // the nearest pair of straight piste rows so it can never straddle a bank.
  let row=Math.floor(worldY/TILE);
  for(let i=0;i<10;i++){
    const r0=getCourseRow(row+i);
    const r1=getCourseRow(row+i+1);
    if(r0.bend==='straight' && r1.bend==='straight'){
      row+=i;
      break;
    }
  }
  boostPads.push({worldY:row*TILE+TILE,used:false});
}

function addLift(worldY,r){
  lifts.push({
    worldY,
    chairLeft:r()<.5?F.chairA:F.chairB,
    chairRight:r()<.5?F.chairA:F.chairB,
    // A 2×2 gondola: 55/56 are its top quadrants and 67/68 its bottom quadrants.
    gondola:true,
    movePhase:r()
  });
}

function update(dt){
  if(crashing){updateCrash(dt);return}

  animClock+=dt;
  distance+=speed*dt;
  scroll+=speed*dt;
  const m=metres();

  // Base course speed keeps rising; boost is a temporary player advantage.
  baseSpeed=Math.min(360,100+m*.085);
  boostTimer=Math.max(0,boostTimer-dt);
  speed=baseSpeed+(boostTimer>0?52:0);
  ensureWorld(false);
  pruneWorld();

  const steer=demo&&tutorialTargetX!==null
    ? clamp((tutorialTargetX-player.x)/24-player.vx/115,-1,1)
    : ((input.left?-1:0)+(input.right?1:0))||input.analog;
  const target=steer*(82+speed*.1);
  player.vx+=(target-player.vx)*Math.min(1,dt*8.5);
  if(!steer)player.vx*=Math.pow(.08,dt);
  player.x+=player.vx*dt;
  player.angle=clamp(player.vx/250,-.3,.3);

  for(const o of obstacles){
    if(o.kind==='skier'){
      // No side-to-side walking. They hold their line and move downhill at
      // individual speeds relative to the player's current course pace.
      o.worldY+=baseSpeed*o.speedFactor*dt;
    }
  }

  updateMonster(dt,m);

  checkBoundary();
  if(!crashing)checkLiftSupports();
  if(!crashing)checkBoostPads();
  if(!crashing)checkMonsterCollision();
  if(!crashing)checkObstacles();
  if(!crashing)checkGates();
  updateFeedback(dt);
  updateHud();
}

function pruneWorld(){
  const behind=scroll-120;
  scenery=scenery.filter(x=>x.worldY>behind);
  obstacles=obstacles.filter(x=>
    x.worldY>behind &&
    (x.kind!=='skier' || x.worldY<scroll+H+SEGMENT*2)
  );
  courseGates=courseGates.filter(x=>x.worldY>behind);
  lifts=lifts.filter(x=>x.worldY>behind);
  boostPads=boostPads.filter(x=>x.worldY>behind);
  yetiEncounters=yetiEncounters.filter(x=>x.worldY>behind);
}

function checkBoundary(){
  const b=boundsAtWorld(scroll+player.y);
  if(player.x<b.left+5||player.x>b.right-5)startCrash();
}

function liftTowerXs(){
  return [W*.22,W*.5,W*.78];
}

function checkLiftSupports(){
  const playerWorldY=scroll+player.y;
  for(const lift of lifts){
    // Only the orange foot/base at the very bottom of each support is solid.
    // The long vertical mast above it is visual-only so the skier can pass behind it.
    const footY=lift.worldY+TILE*4+3;
    if(Math.abs(playerWorldY-footY)>6)continue;
    for(const x of liftTowerXs()){
      if(Math.abs(player.x-x)<7){
        startCrash();
        return;
      }
    }
  }
}

function boostPadPosition(pad,camera=scroll){
  const b=boundsAtWorld(pad.worldY);
  return {x:b.center,y:pad.worldY-camera};
}

function checkBoostPads(){
  for(const pad of boostPads){
    if(pad.used)continue;
    const p=boostPadPosition(pad,scroll);
    if(Math.abs(p.y-player.y)<18 && Math.abs(p.x-player.x)<9){
      pad.used=true;
      boostTimer=1.35;
      addFeedback('BOOST!','#187bb4');
      tone('gate');
      vibrate(10);
    }
  }
}

function updateMonster(dt,m){
  // Trigger as soon as the encounter tile reaches the bottom of the viewport.
  // Spawn in WORLD coordinates so the pursuit is not faked by camera-space Y.
  if(!monster){
    for(const encounter of yetiEncounters){
      if(encounter.activated)continue;
      const markerY=encounter.worldY-scroll;
      if(markerY<=H-8 && markerY>-TILE*2){
        encounter.activated=true;
        const spawnWorldY=scroll+H-10;
        const b=boundsAtWorld(spawnWorldY);
        const sideX=encounter.side==='left'?b.left-18:b.right+18;
        const initialSpeedFactor=Math.min(.90,.60+yetiSpawnCount*.05);
        yetiSpawnCount++;
        monster={
          x:clamp(sideX,8,W-8),
          worldY:spawnWorldY,
          side:encounter.side,
          phase:'rush',
          initialSpeedFactor,
          dangerousThisFrame:true
        };
        break;
      }
    }
  }

  if(!monster)return;

  // ONE pursuit target only: the NORTH/top-centre of the skier sprite.
  const targetX=player.x;
  const rearScreenY=player.y-TILE/2;
  const targetWorldY=scroll+rearScreenY;

  let dx=targetX-monster.x;
  let dy=targetWorldY-monster.worldY;
  let dist=Math.hypot(dx,dy);

  monster.dangerousThisFrame=monster.phase==='rush';

  if(dist>.001){
    // Each successive yeti in the same run starts 5% faster:
    // 60%, 65%, 70%, 75%, 80%, 85%, then 90% (capped).
    // Once the skier passes it, pursuit speed is always 90%.
    const seekSpeed=baseSpeed*(monster.phase==='rush'?monster.initialSpeedFactor:.90);
    const step=Math.min(dist,seekSpeed*dt);
    monster.x+=dx/dist*step;
    monster.worldY+=dy/dist*step;

  }

  // "Passed" is now a world-space event: the skier's NORTH edge has moved
  // downhill beyond the yeti. From here it turns and pursues at 90%, but the
  // faster skier continues opening the gap (especially under boost).
  if(monster.phase==='rush' && targetWorldY>=monster.worldY+2){
    monster.phase='trailing';
  }

  monster.x=clamp(monster.x,6,W-6);

  const screenY=monster.worldY-scroll;
  if(monster.phase==='trailing' && screenY<-TILE*2){
    monster=null;
  }
}

function checkMonsterCollision(){
  if(!monster || !monster.dangerousThisFrame)return;

  const rearWorldY=scroll+player.y-TILE/2;
  if(Math.hypot(monster.x-player.x,monster.worldY-rearWorldY)<9){
    startCrash();
  }
}

function obstaclePosition(o,camera=scroll){
  const b=boundsAtWorld(o.worldY);
  return {x:b.left+b.width*o.t,y:o.worldY-camera};
}

function checkObstacles(){
  for(const o of obstacles){
    const p=obstaclePosition(o,scroll);
    if(p.y<player.y-28||p.y>player.y+28)continue;
    const d=Math.hypot(player.x-p.x,player.y-p.y);
    if(d<5+o.radius){startCrash();return}
    if(!o.nearChecked&&p.y<player.y-8){
      o.nearChecked=true;
      if(d<18&&d>11){
        nearMisses++;
        addFeedback('CLOSE!','#1e638a');
        tone('near');
      }
    }
  }
}

function checkGates(){
  for(const g of courseGates){
    const y=g.worldY-scroll;
    if(g.passed||y>player.y+2)continue;
    g.passed=true;
    const b=boundsAtWorld(g.worldY);
    const lx=b.left+b.width*g.leftT;
    const rx=b.left+b.width*g.rightT;
    if(player.x>lx+3&&player.x<rx-3){
      gates++;
      addFeedback('GATE!','#cb424a');
      tone('gate');
      vibrate(8);
    }else{
      addFeedback('MISSED GATE','#687f8c');
      tone('miss');
    }
  }
}

function startCrash(){
  if(crashing||gameOver)return;
  crashing=true;crashClock=0;shake=4;
  input.left=input.right=false;input.analog=0;input.pointerId=null;
  vibrate([55,30,80]);tone('crash');

}

function updateCrash(dt){
  crashClock+=dt;
  player.spin+=dt*4.4;
  player.slide+=dt*12;
  player.x+=player.vx*dt*.2;
  shake=Math.max(0,shake-dt*15);

  if(crashClock>.62)finishRun();
}

function finishRun(){if(gameOver||!crashing)return;gameOver=true;running=false;crashing=false;}
function addFeedback(){}
function updateFeedback(dt){
  for(const f of feedback){f.y-=15*dt;f.life-=dt*1.35}
  feedback=feedback.filter(f=>f.life>0);
}
function updateHud(){}

resetWorld();running=true;
return {step(t,steer){input.left=input.right=false;input.analog=steer/1000;for(let i=0;i<2&&running;i++){update(STEP);viewScroll+=(scroll-viewScroll)*(1-Math.exp(-STEP*30));}},get state(){return{gameOver,crashing,score:score(),gates,metres:metres(),player,scroll,speed,obstacles,courseGates,lifts,monster,boundsAtWorld,nearMisses};}};
}
export function verifySkiReplay(seed,trace,elapsed,allowPartial=false){
 if(!int(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='controls,ticks')throw Error('Invalid replay shape');
 const {ticks,controls}=trace;if(!int(ticks,1,MAX_TICKS)||typeof controls!=='string'||controls.length!==ticks*2||!Number.isFinite(elapsed)||ticks*1000/60>elapsed+250)throw Error('Invalid replay timing or limits');
 const g=createSki(seed);let rewardTicks=0;
 // Validate every character before physics. Invalid 12-bit control values
 // cannot alias a valid analogue sample.
 for(let t=0;t<ticks;t++){
  const hi=CONTROL_ALPHABET.indexOf(controls[t*2]),lo=CONTROL_ALPHABET.indexOf(controls[t*2+1]);
  if(hi<0||lo<0||hi*64+lo>2000)throw Error('Invalid ski control');
  if(g.state.gameOver)throw Error('Replay continued after terminal');
  const steer=hi*64+lo-1000;
  if(!g.state.crashing&&Math.abs(steer)>=150)rewardTicks++;
  g.step(t,steer);
 }
 const s=g.state;if((!allowPartial&&!s.gameOver&&ticks!==MAX_TICKS)||!int(s.score,0,1000000))throw Error('Incomplete ski replay');
 return {version:VERSION,ticks,score:s.score,metres:s.metres,gates:s.gates,objective:s.gates,rewardTicks,eligible:s.gates>=2&&s.score>=75&&rewardTicks>=30,terminal:s.gameOver?'wipeout':allowPartial?'cashout':'ranked-cap'};
}
