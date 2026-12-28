// Original Workshop Watch ranked simulation with fixed 20 Hz steps, no DOM.
export const VERSION='workshop-watch-endurance-v2',HZ=20,MAX_TICKS=144000,MAX_ACTIONS=12000;
const W=336,H=480,PATH_WIDTH=32,FIRST_PREP=30,BETWEEN_PREP=20,challenge={hp:1,speed:1,multiplier:1};
const TOWERS={
  snowA:{name:'SNOWBALLER',asset:'snowA',cost:65,range:88,damage:10,rate:.55,shotSpeed:240,kind:'snow',slow:0,splash:0},
  // DOUBLE TOSS deliberately uses the former green-hat Cheer snowman artwork.
  snowB:{name:'DOUBLE TOSS',asset:'snowG',cost:90,range:88,damage:8,rate:.62,shotSpeed:255,kind:'double',slow:0,splash:0,shots:2},
  snowC:{name:'RAPID SNOW',asset:'snowC',cost:95,range:82,damage:6,rate:.25,shotSpeed:275,kind:'rapid',slow:0,splash:0},
  snowD:{name:'FROST THROW',asset:'snowD',cost:110,range:98,damage:8,rate:.72,shotSpeed:230,kind:'frost',slow:.42,splash:0},
  snowE:{name:'HEAVY SNOW',asset:'snowE',cost:145,range:112,damage:30,rate:1.22,shotSpeed:190,kind:'heavy',slow:0,splash:30},
  snowF:{name:'LONG SHOT',asset:'snowF',cost:130,range:142,damage:22,rate:1.02,shotSpeed:340,kind:'long',slow:0,splash:0}
};

const ENEMIES={
  ginger:{asset:'ginger',hp:50,speed:39,reward:7,leak:1,draw:128},
  slime:{asset:'slime',hp:34,speed:62,reward:6,leak:1,draw:128},
  rabbit:{asset:'rabbit',hp:26,speed:78,reward:7,leak:1,draw:144},
  devil:{asset:'devil',hp:135,speed:32,reward:13,leak:1,draw:136},
  boss:{asset:'devil',hp:520,speed:24,reward:45,leak:2,draw:190,boss:true}
};

const TOTAL_LEVELS=3;
const WAVES_PER_LEVEL=3;

// Twelve fixed orthogonal tracks. Each stage changes the route instead of exposing a
// player-facing left/right route toggle.
const LEVELS=[
  {name:'FROST GATE',pressure:1.00,route:[[168,472],[168,424],[88,424],[88,344],[248,344],[248,264],[120,264],[120,184],[216,184],[216,120],[168,120],[168,72]]},
  {name:'CANDY CANE',pressure:1.02,route:[[168,472],[280,472],[280,360],[216,360],[216,232],[72,232],[72,120],[168,120],[168,72]]},
  {name:'ICICLE RUN',pressure:1.04,route:[[168,472],[56,472],[56,392],[136,392],[136,296],[296,296],[296,184],[200,184],[200,104],[168,104],[168,72]]},
  {name:'TINSEL STEPS',pressure:1.06,route:[[168,472],[104,472],[104,424],[232,424],[232,376],[120,376],[120,328],[248,328],[248,280],[136,280],[136,232],[216,232],[216,184],[152,184],[152,136],[168,136],[168,72]]},
  {name:'NORTH LOOP',pressure:1.08,route:[[168,472],[40,472],[40,104],[120,104],[120,376],[280,376],[280,152],[200,152],[200,312],[152,312],[152,120],[168,120],[168,72]]},
  {name:'SLEIGH SPIRAL',pressure:1.10,route:[[168,472],[296,472],[296,88],[56,88],[56,408],[248,408],[248,152],[104,152],[104,344],[200,344],[200,216],[152,216],[152,120],[168,120],[168,72]]},
  {name:'HOLLY HOURGLASS',pressure:1.12,route:[[168,472],[56,472],[56,424],[280,424],[280,360],[88,360],[88,296],[248,296],[248,232],[120,232],[120,168],[216,168],[216,104],[168,104],[168,72]]},
  {name:'POLAR DETOUR',pressure:1.14,route:[[168,472],[168,424],[296,424],[296,264],[200,264],[200,344],[72,344],[72,184],[136,184],[136,104],[168,104],[168,72]]},
  {name:'MISTLETOE BOXES',pressure:1.16,route:[[168,472],[72,472],[72,392],[264,392],[264,136],[104,136],[104,312],[216,312],[216,200],[152,200],[152,104],[168,104],[168,72]]},
  {name:'BLIZZARD SERPENT',pressure:1.18,route:[[168,472],[296,472],[296,408],[40,408],[40,344],[280,344],[280,280],[56,280],[56,216],[264,216],[264,152],[88,152],[88,104],[168,104],[168,72]]},
  {name:'ELF PASS',pressure:1.20,route:[[168,472],[120,472],[120,408],[216,408],[216,344],[136,344],[136,280],[200,280],[200,216],[152,216],[152,152],[184,152],[184,104],[168,104],[168,72]]},
  {name:'WORKSHOP GAUNTLET',pressure:1.24,route:[[168,472],[40,472],[40,424],[296,424],[296,376],[56,376],[56,328],[280,328],[280,280],[72,280],[72,232],[264,232],[264,184],[88,184],[88,136],[248,136],[248,104],[168,104],[168,72]]}
]


export function workshopRouteOrder(seed){const official=[1,6,8],extra=[0,2,3,4,5,7,9,10,11];return [0,1,2].map(i=>official[(seed%3+i)%3]).concat(extra.map((_,i)=>extra[(seed%extra.length+i)%extra.length]));}
export function createWorkshopRun(seed){
if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('Bad seed');
let routeOrder=workshopRouteOrder(seed),elapsed=0,wavesCleared=0,defeated=0,prepRemaining=FIRST_PREP,prepDuration=FIRST_PREP,courseVariant=2;
let money=190,lives=10,score=0,level=1,wave=1,levelsCleared=0,perfectWaves=0,trackEfficiency=0;
let waveActive=false,paused=false,gameEnded=false,buildType=null,selectedTower=-1;
let enemies=[],towers=[],projectiles=[],particles=[],spawnQueue=[];
let spawnClock=0,leaksThisWave=0,objectiveHit=0,animClock=0,bannerTimer=0,terrainMaskCache={level:0,mask:null};
let ticks=0,victory=false;
const el={classList:{remove(){},add(){},toggle(){}},textContent:''},towerPanel=el,waveBanner=el,buildHint=el,towerChoices=[];
const updateUI=()=>{},draw=()=>{},tone=()=>{},showBanner=()=>{},cancelBuildDrag=()=>{},selectTower=()=>{};
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function pointDist(x1,y1,x2,y2){return Math.hypot(x1-x2,y1-y2)}

function currentLevel(){return LEVELS[routeOrder[(level-1)%routeOrder.length]]}
function levelStartMoney(n){return 190+(n-1)*150}
function towerCost(type){
  const base=TOWERS[type].cost;
  const scaled=base*(1+(level-1)*.08);
  return Math.ceil(scaled/5)*5;
}
function levelWaveGroups(levelNo,waveNo){
  const l=levelNo,v=courseVariant;
  // Three wave recipes. Official variant 2 has a distinct composition;
  // practice alternates variants 0 and 1, at comparable total enemy counts.
  if(waveNo===1)return [['ginger',8+l*2-v],['slime',1+v+Math.floor(l/2)]];
  if(waveNo===2)return [['slime',7+l-v],['rabbit',3+Math.ceil(l*.75)+v]];
  return [['ginger',7+l-v],['rabbit',5+l+v],['devil',1+Math.ceil(l/3)],...(l%TOTAL_LEVELS===0?[['boss',1]]:[])];
}


function buildPathData(points){
  const segments=[];let total=0;
  for(let i=0;i<points.length-1;i++){
    const a=points[i],b=points[i+1];
    const dx=b[0]-a[0],dy=b[1]-a[1];
    const len=Math.hypot(dx,dy);
    let row=0;
    if(Math.abs(dx)>Math.abs(dy))row=dx>0?2:1;
    else row=dy>0?0:3;
    segments.push({a,b,dx,dy,len,start:total,row});
    total+=len;
  }
  return {points,segments,total};
}
const pathData=LEVELS.map(entry=>buildPathData(entry.route));

function pathPosition(path,travel){
  if(travel<=0){
    const s=path.segments[0];
    return{x:path.points[0][0],y:path.points[0][1],progress:0,row:s.row};
  }
  if(travel>=path.total){
    const p=path.points[path.points.length-1];
    const s=path.segments[path.segments.length-1];
    return{x:p[0],y:p[1],progress:1,row:s.row};
  }
  for(const seg of path.segments){
    if(travel<=seg.start+seg.len){
      const t=(travel-seg.start)/seg.len;
      return{
        x:seg.a[0]+seg.dx*t,
        y:seg.a[1]+seg.dy*t,
        progress:travel/path.total,
        row:seg.row
      };
    }
  }
  return{x:168,y:64,progress:1,row:3};
}

function distanceToSegment(px,py,a,b){
  const vx=b[0]-a[0],vy=b[1]-a[1];
  const wx=px-a[0],wy=py-a[1];
  const len2=vx*vx+vy*vy;
  const t=len2?clamp((wx*vx+wy*vy)/len2,0,1):0;
  return Math.hypot(px-(a[0]+vx*t),py-(a[1]+vy*t));
}

function distanceToActivePath(x,y){
  let best=Infinity;
  const pts=currentLevel().route;
  for(let i=0;i<pts.length-1;i++)best=Math.min(best,distanceToSegment(x,y,pts[i],pts[i+1]));
  return best;
}


function canPlaceTower(x,y){
  if(x<22||x>W-22||y<82||y>H-24)return false;
  if(distanceToActivePath(x,y)<PATH_WIDTH/2+13)return false;
  if(towers.some(t=>pointDist(x,y,t.x,t.y)<30))return false;
  return true;
}


function makeWaveQueue(){
  const q=[];
  for(const [kind,count] of levelWaveGroups(level,wave)){
    for(let i=0;i<count;i++)q.push(kind);
  }
  return q;
}

function startWave(){
  if(paused||waveActive||gameEnded||wave>WAVES_PER_LEVEL)return;
  selectedTower=-1;
  towerPanel.classList.remove('show');
  waveActive=true;prepRemaining=0;leaksThisWave=0;
  spawnQueue=makeWaveQueue();
  spawnClock=.12;
  showBanner('LEVEL '+level+' · WAVE '+wave);
  tone('wave');
  updateUI();
}

function spawnEnemy(kind){
  const def=ENEMIES[kind];
  const pressure=currentLevel().pressure||1;
  const hpScale=(1+(level-1)*.42+(wave-1)*.16)*pressure*challenge.hp;
  const speedScale=(1+(level-1)*.035+(wave-1)*.018)*(1+(pressure-1)*.45)*challenge.speed;
  enemies.push({
    kind,levelIndex:routeOrder[(level-1)%routeOrder.length],travel:0,
    hp:def.hp*hpScale,maxHp:def.hp*hpScale,
    speed:def.speed*speedScale,
    reward:Math.ceil(def.reward*(1+(level-1)*.025)),
    leak:def.leak,
    slow:0,flash:0,x:168,y:H+16,row:3,
    progress:0,dead:false,seed:Math.floor(0.5*6)
  });
}

function advanceLevel(){
  cancelBuildDrag();
  levelsCleared=level;
  trackEfficiency+=Math.max(0,Math.floor(money));score+=250+level*70;
  level++;
  wave=1;prepRemaining=prepDuration=FIRST_PREP;
  terrainMaskCache={level:0,mask:null};
  waveActive=false;
  buildType=null;selectedTower=-1;
  enemies=[];projectiles=[];particles=[];spawnQueue=[];towers=[];
  money=levelStartMoney(level);
  towerPanel.classList.remove('show');
  towerChoices.forEach(b=>b.classList.remove('selected'));
  buildHint.textContent='New track: rebuild your defence for '+currentLevel().name+'.';
  showBanner('LEVEL '+level+' · '+currentLevel().name);
  tone('wave');
  updateUI();draw();
}

function finishWave(){
  if(gameEnded)return;
  waveActive=false;wavesCleared++;
  const perfect=leaksThisWave===0;
  const waveBonus=90+level*28+wave*16;
  score+=waveBonus;
  money+=14+level*3+wave*2;
  if(perfect){
    perfectWaves++;
    score+=75+level*5;
    money+=6;
    showBanner('PERFECT WAVE');
  }else showBanner('WAVE CLEAR');

  if(wave>=WAVES_PER_LEVEL){
    advanceLevel();
    return;
  }
  wave++;prepRemaining=prepDuration=BETWEEN_PREP;
  updateUI();
}


function endGame(win){if(gameEnded)return;gameEnded=true;waveActive=false;victory=win;}
function placeTower(x,y){
  if(!buildType)return false;
  const def=TOWERS[buildType];
  const cost=towerCost(buildType);
  if(money<cost){showBanner('NOT ENOUGH BAUBLES');buildType=null;updateUI();return false}
  const gx=Math.round(x/4)*4,gy=Math.round(y/4)*4;
  if(!canPlaceTower(gx,gy)){showBanner('PLACE ON CLEAR SNOW');return false}
  money-=cost;
  towers.push({
    type:buildType,x:gx,y:gy,level:1,cooldown:.15,
    spent:cost,pulse:0,row:0,seed:Math.floor(0.5*4)
  });
  tone('build');
  if(money<towerCost(buildType)){
    buildType=null;
    towerChoices.forEach(b=>b.classList.remove('selected'));
  }
  buildHint.textContent='Snowman placed. Build more or start the wave.';
  updateUI();return true;
}


function upgradeCost(t){
  return Math.ceil((towerCost(t.type)*(.68+t.level*.42))/5)*5;
}
function sellValue(t){return Math.round(t.spent*.65)}

function upgradeSelected(){
  const t=towers[selectedTower];
  if(!t||t.level>=3)return;
  const cost=upgradeCost(t);
  if(money<cost){showBanner('NOT ENOUGH BAUBLES');return}
  money-=cost;t.spent+=cost;t.level++;t.pulse=.18;
  tone('upgrade');
  selectTower(selectedTower);updateUI();
}

function sellSelected(){
  const t=towers[selectedTower];
  if(!t)return;
  money+=sellValue(t);
  towers.splice(selectedTower,1);
  selectedTower=-1;towerPanel.classList.remove('show');
  buildHint.textContent='Snowman sold. Choose another defender to place.';
  tone('sell');updateUI();
}

function targetForTower(t){
  const def=TOWERS[t.type];
  const range=def.range*(1+(t.level-1)*.08);
  let target=null,best=-1;
  for(const e of enemies){
    if(e.dead)continue;
    if(pointDist(t.x,t.y,e.x,e.y)<=range && e.progress>best){
      target=e;best=e.progress;
    }
  }
  return target;
}

function rowForVector(dx,dy){
  if(Math.abs(dx)>Math.abs(dy))return dx>=0?1:2;
  return dy>=0?0:3;
}

function fireTower(t,target){
  const def=TOWERS[t.type];
  const levelScale=1+(t.level-1)*.4;
  const range=def.range*(1+(t.level-1)*.08);
  t.row=rowForVector(target.x-t.x,target.y-t.y);

  const targets=[target];
  if((def.shots||1)>1){
    let second=null,best=-1;
    for(const e of enemies){
      if(e===target||e.dead)continue;
      if(pointDist(t.x,t.y,e.x,e.y)<=range&&e.progress>best){
        second=e;best=e.progress;
      }
    }
    targets.push(second||target);
  }

  targets.forEach((shotTarget,i)=>{
    projectiles.push({
      x:t.x+(i===0?-2:2),y:t.y,
      target:shotTarget,
      damage:def.damage*levelScale,
      speed:def.shotSpeed,
      kind:def.kind,
      slow:def.slow,
      splash:def.splash+(def.splash?5*(t.level-1):0),
      dead:false
    });
  });

  t.cooldown=def.rate/(1+(t.level-1)*.15);
  t.pulse=.12;
  tone(def.kind==='heavy'?'heavy':'shot');
}

function updateTowers(dt){
  for(const t of towers){
    t.cooldown-=dt;t.pulse=Math.max(0,t.pulse-dt);
    const target=targetForTower(t);
    if(target)t.row=rowForVector(target.x-t.x,target.y-t.y);
    if(t.cooldown<=0&&target)fireTower(t,target);
  }
}

function hitEnemy(p,e){
  if(!e||e.dead)return;
  const hitOne=target=>{
    target.hp-=p.damage;
    target.flash=.07;
    if(p.slow)target.slow=Math.max(target.slow,1.8);
  };
  if(p.splash){
    for(const other of enemies){
      if(!other.dead&&pointDist(e.x,e.y,other.x,other.y)<=p.splash)hitOne(other);
    }
  }else hitOne(e);

  for(let i=0;i<5;i++)particles.push({
    x:e.x,y:e.y,
    vx:(0.5-.5)*38,vy:(0.5-.5)*38,
    life:.24,size:2
  });
  tone('hit');
}

function updateProjectiles(dt){
  for(const p of projectiles){
    if(p.dead)continue;
    const e=p.target;
    if(!e||e.dead||!enemies.includes(e)){p.dead=true;continue}
    const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);
    if(d<6){hitEnemy(p,e);p.dead=true;continue}
    const step=Math.min(d,p.speed*dt);
    p.x+=dx/d*step;p.y+=dy/d*step;
  }
  projectiles=projectiles.filter(p=>!p.dead);
}

function killEnemy(e){
  if(e.dead)return;
  e.dead=true;defeated++;money+=e.reward;score+=12+level*3+wave*2;
  for(let i=0;i<8;i++)particles.push({
    x:e.x,y:e.y,vx:(0.5-.5)*65,vy:(0.5-.5)*65,
    life:.4,size:2+0.5*2
  });
}

function updateEnemies(dt){
  for(const e of enemies){
    e.slow=Math.max(0,e.slow-dt);e.flash=Math.max(0,e.flash-dt);
    e.travel+=e.speed*(e.slow>0?.57:1)*dt;
    const p=pathPosition(pathData[e.levelIndex],e.travel);
    e.x=p.x;e.y=p.y;e.progress=p.progress;e.row=p.row;

    if(e.hp<=0){killEnemy(e);continue}
    if(e.progress>=1){
      e.dead=true;
      lives=Math.max(0,lives-e.leak);
      leaksThisWave+=e.leak;
      objectiveHit=.42;
      showBanner('-'+e.leak+' PRESENT'+(e.leak===1?'':'S'));
      tone('leak');
      if(lives<=0){endGame(false);return}
    }
  }
  enemies=enemies.filter(e=>!e.dead);
}

function updateSpawning(dt){
  if(!waveActive)return;
  if(spawnQueue.length){
    spawnClock-=dt;
    if(spawnClock<=0){
      spawnEnemy(spawnQueue.shift());
      spawnClock=Math.max(.16,.62-level*.026-wave*.035);
    }
  }else if(enemies.length===0&&projectiles.length===0)finishWave();
}

function updateParticles(dt){
  for(const p of particles){
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=15*dt;p.life-=dt;
  }
  particles=particles.filter(p=>p.life>0);
}

function update(dt){
  if(paused||gameEnded)return;
  animClock+=dt;
  objectiveHit=Math.max(0,objectiveHit-dt);
  if(bannerTimer>0){
    bannerTimer-=dt;
    if(bannerTimer<=0)waveBanner.classList.remove('show');
  }
  updateSpawning(dt);
  updateEnemies(dt);
  if(gameEnded)return;
  updateTowers(dt);
  updateProjectiles(dt);
  updateParticles(dt);
  updateUI();
}


function action(a){
 if(gameEnded)throw Error('Action after finish');const [kind,...p]=a;
 if(kind==='build'&&p.length===3){const [type,x,y]=p;if(!Object.hasOwn(TOWERS,type)||!Number.isInteger(x)||!Number.isInteger(y)||x%4||y%4||!canPlaceTower(x,y)||money<towerCost(type))throw Error('Invalid tower');buildType=type;if(!placeTower(x,y))throw Error('Build rejected');}
 else if((kind==='upgrade'||kind==='sell')&&p.length===1){const i=p[0];if(!Number.isInteger(i)||i<0||i>=towers.length)throw Error('Unknown tower');selectedTower=i;if(kind==='upgrade'){if(towers[i].level>=3||money<upgradeCost(towers[i]))throw Error('Invalid upgrade');upgradeSelected();}else sellSelected();}
 else if(kind==='wave'&&p.length===0){if(waveActive||wave>WAVES_PER_LEVEL)throw Error('Wave already active');startWave();}
 else throw Error('Unknown action');
}
function step(){if(gameEnded)throw Error('Tick after terminal');const dt=1/HZ;elapsed+=dt;const preparing=!waveActive;update(dt);if(preparing&&!gameEnded&&!waveActive){prepRemaining=Math.max(0,prepRemaining-dt);if(prepRemaining<=0)startWave();}ticks++;}
function snapshot(){const protection=wavesCleared>0?lives*75:0,efficiency=victory?Math.floor(trackEfficiency+Math.max(0,money)):0;return {ticks,score:score+protection+efficiency,defence:score,objective:defeated,defeated,waves:wavesCleared,tracks:levelsCleared,lives,money,terminal:gameEnded?victory?'victory':'lost':'finished',done:gameEnded,eligible:ticks>=20&&defeated>=3};}
return {action,step,snapshot};
}
