import {VERSION as LEGACY_VERSION,HZ,MAX_TICKS as LEGACY_TICKS,MAX_ACTIONS as LEGACY_ACTIONS} from './engine.mjs';
import {createStageChoice} from '../shared/arcade-stage-choice.mjs';
import {GNOME_POSES} from './garden/gnome-poses.mjs';
import {GNOME_ACTIONS} from './garden/gnome-actions.mjs';
import {VERSION as ENDURANCE_VERSION,MAX_TICKS as ENDURANCE_TICKS,MAX_ACTIONS as ENDURANCE_ACTIONS,workshopRouteOrder} from './engine-endurance.mjs';
let savedResume=null;const rankedChallenge=await new Promise(resolve=>{if(parent===window)return;addEventListener('message',function init(e){let m=e.data,c=m?.challenge;if(e.source!==parent||m?.type!=='elf-arcade-init'||m.game!=='workshop-watch'||![LEGACY_VERSION,ENDURANCE_VERSION].includes(c?.version)||!Number.isInteger(c.seed)||c.seed<0||c.seed>0xffffffff||c.tick_hz!==HZ||c.max_ticks!==(c.version===ENDURANCE_VERSION?ENDURANCE_TICKS:LEGACY_TICKS))return;removeEventListener('message',init);savedResume=m.checkpoint||null;resolve(c);});(window.ElfArcadeReady?.signal({type:'elf-arcade-ready',game:'workshop-watch'})||parent.postMessage({type:'elf-arcade-ready',game:'workshop-watch'},'*'));});
const endurance=rankedChallenge.version===ENDURANCE_VERSION,MAX_TICKS=endurance?ENDURANCE_TICKS:LEGACY_TICKS,MAX_ACTIONS=endurance?ENDURANCE_ACTIONS:LEGACY_ACTIONS;
const trace={ticks:0,actions:[]};let accumulator=0,rankedDetached=false,proofSent=false,lastActionTick=-1,tickActions=0,restoring=false,checkpointAt=0,stageBoundary=false,cashoutPending=false,lastBoundaryTick=-1,lastStageAward=0,stageOpeningRaw=0,rankedSavedRaw=null,rankedSavedTrace=null;
function canRecord(){return !stageBoundary&&(rankedDetached||trace.ticks<MAX_TICKS&&trace.actions.length<MAX_ACTIONS)&&(lastActionTick!==trace.ticks||tickActions<4);}
function record(...a){if(lastActionTick!==trace.ticks){lastActionTick=trace.ticks;tickActions=0;}tickActions++;if(!rankedDetached){trace.actions.push([trace.ticks,...a]);}}
(()=>{
'use strict';

const canvas=document.getElementById('gameCanvas');
const ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;

const W=336,H=480,TILE=16;
const launch=new URLSearchParams(location.search);
const managed=true;
const demo=false;
const official=true;
// Arcade embeds keep the native resource/score/settings HUD; the host does not mirror it.
document.body.classList.add('arcade-ranked');
const FIRST_PREP=30,BETWEEN_PREP=20;
const timeHud=document.getElementById('timeHud'),countdownCard=document.getElementById('countdownCard'),countdownLabel=document.getElementById('countdownLabel'),countdownFill=document.getElementById('countdownFill');
const DIFFICULTIES=Object.freeze({easy:{hp:.8,speed:.92,multiplier:.8},medium:{hp:1,speed:1,multiplier:1},hard:{hp:1.3,speed:1.12,multiplier:1.3}});
const difficulty='medium';
const challenge=DIFFICULTIES[difficulty];
const adjustedScore=base=>Math.round(base*challenge.multiplier);
const PATH_WIDTH=32;

const waveHud=document.getElementById('waveHud');
const moneyHud=document.getElementById('moneyHud');
const livesHud=document.getElementById('livesHud');
const scoreHud=document.getElementById('scoreHud');
const bestStart=document.getElementById('bestStart');
const waveBanner=document.getElementById('waveBanner');
const levelLabel=document.getElementById('levelLabel');
const levelName=document.getElementById('levelName');
const startWaveButton=document.getElementById('startWaveButton');
const towerChoices=[...document.querySelectorAll('.towerChoice')];
const buildHint=document.getElementById('buildHint');
const towerPanel=document.getElementById('towerPanel');
const towerPanelName=document.getElementById('towerPanelName');
const towerPanelStats=document.getElementById('towerPanelStats');
const upgradeButton=document.getElementById('upgradeButton');
const upgradeCostEl=document.getElementById('upgradeCost');
const sellButton=document.getElementById('sellButton');
const sellValueEl=document.getElementById('sellValue');
const startOverlay=document.getElementById('startOverlay');
const gameOverOverlay=document.getElementById('gameOverOverlay');
const playButton=document.getElementById('playButton');
const introHowButton=document.getElementById('introHowButton');
const finalScoreEl=document.getElementById('finalScore');
const finalBreakdown=document.getElementById('finalBreakdown');
const recordText=document.getElementById('recordText');
const resultEyebrow=document.getElementById('resultEyebrow');
const resultTitle=document.getElementById('resultTitle');
const againButton=document.getElementById('againButton');
const pauseButton=document.getElementById('pauseButton');
const pauseSheet=document.getElementById('pauseSheet');
const closePause=document.getElementById('closePause');
const pauseHowButton=document.getElementById('pauseHowButton');
const soundButton=document.getElementById('soundButton');
const howSheet=document.getElementById('howSheet');
const closeHow=document.getElementById('closeHow');
const closeHowButton=document.getElementById('closeHowButton');

const GNOMES={snowA:'basic',snowG:'double',snowC:'rapid',snowD:'slow',snowE:'heavy',snowF:'long'};
const ASSETS={
  ...Object.fromEntries(Object.entries(GNOMES).flatMap(([key,name])=>[1,2,3].flatMap(level=>['','-core','-right','-left','-popup','-icon',...(name==='basic'?['-pull','-release']:name==='heavy'?['-base','-lever','-tomato']:[])].map(part=>[key+level+part,'./garden/'+name+'-'+level+part+'.png'])))),
  ginger:'./garden/burr.png',slime:'./garden/slug.png',rabbit:'./garden/beetle.png',devil:'./garden/armour.png',...Object.fromEntries(Object.entries({slime:'slug',rabbit:'beetle',devil:'armour'}).flatMap(([key,name])=>['front','left','right','rear'].map(dir=>[key+'-'+dir,'./garden/'+name+'-'+dir+'.png']))),shed:'./garden/shed-stand.png',harvest:'./garden/harvest.png',acorn:'./garden/acorn-icon.png',ground:'./garden/integrated-ground.png'
};

const TOWERS={
  snowA:{name:'SLINGSHOT',asset:'snowA',cost:65,range:88,damage:10,rate:.55,shotSpeed:240,kind:'snow',slow:0,splash:0},
  // DOUBLE SEEDS deliberately uses the former green-hat Cheer gnome artwork.
  snowB:{name:'DOUBLE SEEDS',asset:'snowG',cost:90,range:88,damage:8,rate:.62,shotSpeed:255,kind:'double',slow:0,splash:0,shots:2},
  snowC:{name:'PEA SHOOTER',asset:'snowC',cost:95,range:82,damage:6,rate:.25,shotSpeed:275,kind:'rapid',slow:0,splash:0},
  snowD:{name:'WATERING CAN',asset:'snowD',cost:110,range:98,damage:8,rate:.72,shotSpeed:230,kind:'frost',slow:.42,splash:0},
  snowE:{name:'TOMATO TOSSER',asset:'snowE',cost:145,range:112,damage:30,rate:1.22,shotSpeed:190,kind:'heavy',slow:0,splash:30},
  snowF:{name:'LONG SEED',asset:'snowF',cost:130,range:142,damage:22,rate:1.02,shotSpeed:340,kind:'long',slow:0,splash:0}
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
  {name:'GARDEN GATE',pressure:1.00,route:[[168,472],[168,424],[88,424],[88,344],[248,344],[248,264],[120,264],[120,184],[216,184],[216,120],[168,120],[168,72]]},
  {name:'HOOK PASS',pressure:1.02,route:[[168,472],[280,472],[280,360],[216,360],[216,232],[72,232],[72,120],[168,120],[168,72]]},
  {name:'VINE RUN',pressure:1.04,route:[[168,472],[56,472],[56,392],[136,392],[136,296],[296,296],[296,184],[200,184],[200,104],[168,104],[168,72]]},
  {name:'STAIR PASS',pressure:1.06,route:[[168,472],[104,472],[104,424],[232,424],[232,376],[120,376],[120,328],[248,328],[248,280],[136,280],[136,232],[216,232],[216,184],[152,184],[152,136],[168,136],[168,72]]},
  {name:'NORTH LOOP',pressure:1.08,route:[[168,472],[40,472],[40,104],[120,104],[120,376],[280,376],[280,152],[200,152],[200,312],[152,312],[152,120],[168,120],[168,72]]},
  {name:'DEPOT SPIRAL',pressure:1.10,route:[[168,472],[296,472],[296,88],[56,88],[56,408],[248,408],[248,152],[104,152],[104,344],[200,344],[200,216],[152,216],[152,120],[168,120],[168,72]]},
  {name:'HOURGLASS',pressure:1.12,route:[[168,472],[56,472],[56,424],[280,424],[280,360],[88,360],[88,296],[248,296],[248,232],[120,232],[120,168],[216,168],[216,104],[168,104],[168,72]]},
  {name:'HEDGE DETOUR',pressure:1.14,route:[[168,472],[168,424],[296,424],[296,264],[200,264],[200,344],[72,344],[72,184],[136,184],[136,104],[168,104],[168,72]]},
  {name:'CRATE LOOP',pressure:1.16,route:[[168,472],[72,472],[72,392],[264,392],[264,136],[104,136],[104,312],[216,312],[216,200],[152,200],[152,104],[168,104],[168,72]]},
  {name:'CREEPER WAY',pressure:1.18,route:[[168,472],[296,472],[296,408],[40,408],[40,344],[280,344],[280,280],[56,280],[56,216],[264,216],[264,152],[88,152],[88,104],[168,104],[168,72]]},
  {name:'ORCHARD PASS',pressure:1.20,route:[[168,472],[120,472],[120,408],[216,408],[216,344],[136,344],[136,280],[200,280],[200,216],[152,216],[152,152],[184,152],[184,104],[168,104],[168,72]]},
  {name:'HARVEST GAUNTLET',pressure:1.24,route:[[168,472],[40,472],[40,424],[296,424],[296,376],[56,376],[56,328],[280,328],[280,280],[72,280],[72,232],[264,232],[264,184],[88,184],[88,136],[248,136],[248,104],[168,104],[168,72]]}
]

const images={};
let terrainArtCache=null;
let routeOrder=[0,1,2],elapsed=0,wavesCleared=0,defeated=0,started=false;
let prepRemaining=FIRST_PREP,prepDuration=FIRST_PREP,courseVariant=0;
let terrainMaskCache={level:0,mask:null};
let money=190,lives=10,score=0,level=1,wave=1,levelsCleared=0,perfectWaves=0,trackEfficiency=0;
let waveActive=false,paused=false,gameEnded=false,soundOn=true;
let buildType=null,selectedTower=-1;
let enemies=[],towers=[],projectiles=[],particles=[],spawnQueue=[];
let spawnClock=0,leaksThisWave=0,last=0,raf=0,bannerTimer=0,audioCtx=null,howFromPause=false,animClock=0;
let objectiveHit=0;
let pointer={x:-99,y:-99,inside:false};
let dragBuild=null;

const BEST_KEY='elflympics.workshopWatch.event.v5.best';
let best=0;
bestStart.textContent=pad((window.elfArcadeDisplayPoints?.(best)??(best)),4);

function pad(v,n=4){return String(Math.max(0,Math.floor(v))).padStart(n,'0')}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function pointDist(x1,y1,x2,y2){return Math.hypot(x1-x2,y1-y2)}
// Official competitors share a deterministic course for the event date; practice cycles
// through the same tested route pool without consuming an official attempt.
// Reserved official maps never appear in practice. Everyone sees the same
// official route sequence and enemy pattern for the event date.
const PRACTICE_ROUTES=[0,2,3,4,5,7,9,10,11],OFFICIAL_ROUTES=[1,6,8];
function courseOrder(){courseVariant=2;return endurance?workshopRouteOrder(rankedChallenge.seed):[0,1,2].map(i=>[1,6,8][(rankedChallenge.seed%3+i)%3]);}
function currentLevel(){return LEVELS[routeOrder[(level-1)%routeOrder.length]]}
function levelStartMoney(n){return 190+(n-1)*(endurance?150:7)}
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
  return [['ginger',7+l-v],['rabbit',5+l+v],['devil',1+Math.ceil(l/3)],...((endurance?l%TOTAL_LEVELS===0:l===TOTAL_LEVELS)?[['boss',1]]:[])];
}

function loadAssets(){
  const entries=Object.entries(ASSETS);
  Promise.all(entries.map(([key,url])=>new Promise((resolve,reject)=>{
    const im=new Image();
    im.decoding='async';
    im.onload=async()=>{try{await im.decode();}catch{}images[key]=im;resolve()};
    im.onerror=reject;
    im.src=url;
  }))).then(()=>{
    terrainArtCache=null;
    playButton.disabled=false;
    playButton.textContent='DEFEND THE HARVEST';
    draw();
  }).catch(err=>{
    console.error('Gnome Guard asset load failed',err);
    playButton.disabled=false;
    playButton.textContent='RETRY / PLAY';
    showBanner('ASSET LOAD ERROR');
  });
}

function tone(kind){if(restoring)return;
  if(!(window.ElfArcadeSound?.enabled("sfx")??soundOn)||document.hidden)return;
  try{
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    const o=audioCtx.createOscillator(),g=audioCtx.createGain();
    const spec={
      build:[520,.05],shot:[780,.025],heavy:[180,.06],hit:[260,.02],
      wave:[650,.08],leak:[115,.12],win:[900,.16],sell:[330,.045],upgrade:[720,.07]
    }[kind]||[440,.04];
    o.frequency.value=spec[0];
    o.type=kind==='leak'?'sawtooth':'square';
    g.gain.setValueAtTime(.032,audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+spec[1]);
    o.connect(g).connect(audioCtx.destination);
    o.start();o.stop(audioCtx.currentTime+spec[1]);
  }catch{}
}

function showBanner(textValue){
  waveBanner.textContent=textValue;
  waveBanner.classList.add('show');
  bannerTimer=1.35;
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

function routeGridIndex(v){
  return Math.round((v-TILE/2)/TILE);
}

function activeRouteGrid(){
  return currentLevel().route.map(([x,y])=>[routeGridIndex(x),routeGridIndex(y)]);
}

function activeTerrainMask(){
  if(terrainMaskCache.level===level&&terrainMaskCache.mask)return terrainMaskCache.mask;
  const cols=W/TILE,rows=H/TILE;
  const mask=Array.from({length:rows},()=>Array(cols).fill(false));
  const grid=activeRouteGrid();

  const mark=(col,row)=>{
    if(col>=0&&col<cols&&row>=0&&row<rows)mask[row][col]=true;
  };

  for(let i=0;i<grid.length-1;i++){
    const [c1,r1]=grid[i],[c2,r2]=grid[i+1];
    if(c1===c2){
      for(let row=Math.min(r1,r2);row<=Math.max(r1,r2);row++)mark(c1,row);
    }else if(r1===r2){
      for(let col=Math.min(c1,c2);col<=Math.max(c1,c2);col++)mark(col,r1);
    }
  }

  terrainMaskCache={level,mask};
  return mask;
}

function maskHas(mask,col,row){
  return row>=0&&row<mask.length&&col>=0&&col<mask[0].length&&mask[row][col];
}

function terrainBorderTile(mask,col,row){
  if(maskHas(mask,col,row))return null;

  const up=maskHas(mask,col,row-1);
  const down=maskHas(mask,col,row+1);
  const left=maskHas(mask,col-1,row);
  const right=maskHas(mask,col+1,row);

  // A snow cell touching path on two perpendicular sides is a concave/inside
  // corner. The snow-floor sheet is specifically the inverse transition set.
  if(up&&left)return {set:'snowFloor',role:'top_left_corner'};
  if(up&&right)return {set:'snowFloor',role:'top_right_corner'};
  if(down&&left)return {set:'snowFloor',role:'bottom_left_corner'};
  if(down&&right)return {set:'snowFloor',role:'bottom_right_corner'};

  // Straight path borders live in the snow cell outside the brown centre fill.
  if(down)return {set:'pathFloor',role:'top_edge'};
  if(up)return {set:'pathFloor',role:'bottom_edge'};
  if(right)return {set:'pathFloor',role:'left_edge'};
  if(left)return {set:'pathFloor',role:'right_edge'};

  // Convex/outside corners are diagonal neighbours of the path with no
  // cardinal contact.
  const upLeft=maskHas(mask,col-1,row-1);
  const upRight=maskHas(mask,col+1,row-1);
  const downLeft=maskHas(mask,col-1,row+1);
  const downRight=maskHas(mask,col+1,row+1);

  if(downRight)return {set:'pathFloor',role:'top_left_corner'};
  if(downLeft)return {set:'pathFloor',role:'top_right_corner'};
  if(upRight)return {set:'pathFloor',role:'bottom_left_corner'};
  if(upLeft)return {set:'pathFloor',role:'bottom_right_corner'};

  return null;
}

function canPlaceTower(x,y){
  if(x<22||x>W-22||y<82||y>H-24)return false;
  if(distanceToActivePath(x,y)<PATH_WIDTH/2+13)return false;
  if(towers.some(t=>pointDist(x,y,t.x,t.y)<30))return false;
  return true;
}

function resetGame(){
  stageBoundary=cashoutPending=false;lastBoundaryTick=-1;lastStageAward=stageOpeningRaw=0;rankedSavedRaw=rankedSavedTrace=null;stageChoice.hide();
  cancelBuildDrag();
  terrainArtCache=null;elapsed=0;wavesCleared=0;defeated=0;prepRemaining=prepDuration=FIRST_PREP;
  trackEfficiency=0;money=levelStartMoney(1);lives=10;score=0;level=1;wave=1;levelsCleared=0;perfectWaves=0;
  terrainMaskCache={level:0,mask:null};
  waveActive=false;paused=false;gameEnded=false;buildType=null;selectedTower=-1;
  enemies=[];towers=[];projectiles=[];particles=[];spawnQueue=[];
  spawnClock=0;leaksThisWave=0;animClock=0;objectiveHit=0;
  pointer={x:-99,y:-99,inside:false};
  gameOverOverlay.classList.remove('show');
  pauseSheet.classList.remove('show');
  howSheet.classList.remove('show');
  towerPanel.classList.remove('show');
  towerChoices.forEach(b=>b.classList.remove('selected'));
  buildHint.textContent='Choose a gnome, then tap clear snow to place it.';
  updateUI();draw();
}

const checkpointGame='workshop-watch';
const displayPoints=raw=>window.elfArcadeDisplayPoints?.(raw)??raw;
const cashoutRaw=()=>adjustedScore(score+(wavesCleared>0?lives*75:0));
function openStageBoundary(){
 stageBoundary=true;accumulator=0;cancelBuildDrag();pauseSheet.classList.remove('show');howSheet.classList.remove('show');towerPanel.classList.remove('show');
 stageChoice.show({title:'TRACK '+levelsCleared+' COMPLETE!',score:displayPoints(rankedSavedRaw??cashoutRaw()),award:lastStageAward,pending:cashoutPending,freePlay:rankedDetached});
 updateUI();publishCheckpoint();
}
function continueStage(){
 if(!stageBoundary||cashoutPending||gameEnded)return;
 stageBoundary=false;stageChoice.hide();accumulator=0;last=performance.now();updateUI();draw();publishCheckpoint();
}
function cashoutStage(){
 if(!stageBoundary||gameEnded)return;cashoutPending=true;stageChoice.settling();
 if(rankedDetached&&rankedSavedTrace){parent.postMessage({type:'elf-arcade-replay',game:checkpointGame,trace:rankedSavedTrace},'*');return;}
 publishCheckpoint();parent.postMessage({type:'elf-arcade-boundary-cashout',game:checkpointGame},'*');
}
const stageChoice=createStageChoice({onContinue:continueStage,onCashout:cashoutStage});
addEventListener('message',e=>{if(e.source===parent&&e.data?.game===checkpointGame&&e.data.type==='elf-arcade-boundary-cashout-retry'&&stageBoundary&&cashoutPending)stageChoice.retry()});

function publishCheckpoint(){if(!endurance||!started||proofSent||rankedDetached||restoring)return;const actions=trace.actions.filter(a=>a[0]<trace.ticks),pending=trace.actions.filter(a=>a[0]===trace.ticks);parent.postMessage({type:'elf-arcade-run-checkpoint',game:checkpointGame,checkpoint:{version:1,seed:rankedChallenge.seed,trace:{ticks:trace.ticks,actions},pending,buildType,selectedTower,boundary:stageBoundary,cashoutPending}},'*');}
function applySavedAction(a){const before=trace.actions.length;if(!Array.isArray(a)||a[0]!==trace.ticks||!canRecord())throw Error('invalid action');switch(a[1]){case 'build':if(a.length!==5||!TOWERS[a[2]]||!Number.isInteger(a[3])||!Number.isInteger(a[4]))throw Error('bad build');buildType=a[2];if(!placeTower(a[3],a[4]))throw Error('invalid build');break;case 'upgrade':case 'sell':if(a.length!==3||!Number.isInteger(a[2])||!towers[a[2]])throw Error('bad tower');selectedTower=a[2];a[1]==='upgrade'?upgradeSelected():sellSelected();break;case 'wave':if(a.length!==2)throw Error('bad wave');startWave(true);break;default:throw Error('unknown action');}if(trace.actions.length!==before+1||JSON.stringify(trace.actions.at(-1))!==JSON.stringify(a))throw Error('checkpoint mismatch');}
function restoreTick(){elapsed+=1/HZ;const preparing=!waveActive;trace.ticks++;update(1/HZ);if(preparing&&!gameEnded&&!waveActive){prepRemaining=Math.max(0,prepRemaining-1/HZ);if(prepRemaining<=0)startWave();else updateUI();}}
async function startGame(saved=null){
  if(managed&&started)return;
  started=true;routeOrder=courseOrder();
  resetGame();
  startOverlay.classList.remove('show');
  waveBanner.classList.remove('show');
  if(saved?.version===1&&saved.seed===rankedChallenge.seed&&endurance){restoring=true;const tr=saved.trace,pending=saved.pending??[];
   try{if(!Number.isInteger(tr?.ticks)||tr.ticks<0||tr.ticks>MAX_TICKS||!Array.isArray(tr.actions)||!Array.isArray(pending)||tr.actions.length+pending.length>MAX_ACTIONS)throw Error('bad checkpoint');
    let pos=0;while(trace.ticks<tr.ticks){if(gameEnded)throw Error('postterminal');while(pos<tr.actions.length&&tr.actions[pos][0]===trace.ticks)applySavedAction(tr.actions[pos++]);restoreTick();if(trace.ticks%400===0)await new Promise(r=>setTimeout(r,0));}
    if(pos!==tr.actions.length)throw Error('invalid tick');
    const safe=levelsCleared>0&&lastBoundaryTick===trace.ticks&&pending.length===0;
    if((saved.boundary===true||saved.cashoutPending===true)&&!safe)throw Error('Invalid saved track boundary');
    for(const a of pending)applySavedAction(a);
    stageBoundary=safe&&(saved.boundary!==false||saved.cashoutPending===true);cashoutPending=stageBoundary&&saved.cashoutPending===true;
    buildType=TOWERS[saved.buildType]&&money>=towerCost(saved.buildType)?saved.buildType:null;towerChoices.forEach(b=>b.classList.toggle('selected',b.dataset.tower===buildType));selectedTower=Number.isInteger(saved.selectedTower)&&towers[saved.selectedTower]?saved.selectedTower:-1;if(selectedTower>=0)selectTower(selectedTower);
   }catch{trace.ticks=0;trace.actions=[];lastActionTick=-1;tickActions=0;resetGame();}
   finally{restoring=false;}
  }
  accumulator=0;last=performance.now();if(stageBoundary)openStageBoundary();else publishCheckpoint();updateUI();draw();
  if(gameEnded){sendEnduranceProof('lost');return;}
  if(trace.ticks===MAX_TICKS||trace.actions.length===MAX_ACTIONS){sendEnduranceProof('ranked-cap');rankedDetached=true;}
  if(raf)cancelAnimationFrame(raf);
  raf=requestAnimationFrame(loop);
}

function makeWaveQueue(){
  const q=[];
  for(const [kind,count] of levelWaveGroups(level,wave)){
    for(let i=0;i<count;i++)q.push(kind);
  }
  return q;
}

function startWave(manual=false){
  if(stageBoundary||paused||waveActive||gameEnded||wave>WAVES_PER_LEVEL)return;
  if(manual===true){if(!canRecord())return;record('wave');}
  selectedTower=-1;
  towerPanel.classList.remove('show');
  waveActive=true;prepRemaining=0;leaksThisWave=0;
  spawnQueue=makeWaveQueue();
  spawnClock=.12;
  waveBanner.classList.remove('show');
  tone('wave');
  updateUI();publishCheckpoint();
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
    progress:0,dead:false,seed:Math.floor(Math.random()*6)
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
  waveBanner.classList.remove('show');
  tone('wave');
  if(endurance){const current=cashoutRaw();lastStageAward=displayPoints(current)-displayPoints(stageOpeningRaw);stageOpeningRaw=current;lastBoundaryTick=trace.ticks;if(!restoring)stageBoundary=true;}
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
    if(!endurance&&level>=TOTAL_LEVELS){levelsCleared=TOTAL_LEVELS;score+=250+level*70;endGame(true);return}
    advanceLevel();
    return;
  }
  wave++;prepRemaining=prepDuration=BETWEEN_PREP;
  updateUI();
}

function endGame(victory,partial=false){
  cancelBuildDrag();
  if(gameEnded)return;
  gameEnded=true;waveActive=false;buildType=null;
  const protectionBonus=wavesCleared>0?lives*75:0;
  const efficiencyBonus=victory?Math.floor(trackEfficiency+Math.max(0,money)):0;
  const final=adjustedScore(score+protectionBonus+efficiencyBonus);
  const isBest=final>best;
  if(isBest){best=final;}
  resultEyebrow.textContent=victory?'ALL TRACKS SAFE':partial?'RUN COMPLETE':'HARVEST LOST';
  resultEyebrow.classList.toggle('danger',!victory&&!partial);
  resultTitle.textContent=victory?'HARVEST SAVED!':'GAME OVER';
  finalScoreEl.textContent=(window.elfArcadeDisplayPoints?.(final)??(final));
  const cleared=levelsCleared;
  finalBreakdown.textContent=wavesCleared+' waves cleared · '+perfectWaves+' perfect waves · '+lives+' baskets safe'+(window.elfArcadePointsActive?.()?' · Protection bonus included':' · +'+protectionBonus+' protection bonus · ×'+challenge.multiplier);
  recordText.textContent=isBest?'NEW BEST SCORE '+(window.elfArcadeDisplayPoints?.(best)??(best)):'Best score: '+(window.elfArcadeDisplayPoints?.(best)??(best));
  bestStart.textContent=pad((window.elfArcadeDisplayPoints?.(best)??(best)),4);
  gameOverOverlay.classList.add('show');
  tone(victory?'win':'leak');
  if(!endurance&&trace.ticks>0)parent.postMessage({type:'elf-arcade-replay',trace},'*');

}

function chooseBuildType(type){
  if(stageBoundary||gameEnded||restoring)return;
  const def=TOWERS[type];
  const cost=towerCost(type);
  if(!def||money<cost){showBanner('NOT ENOUGH BUILD COINS');return}
  buildType=buildType===type?null:type;
  selectedTower=-1;towerPanel.classList.remove('show');
  towerChoices.forEach(b=>b.classList.toggle('selected',b.dataset.tower===buildType));
  buildHint.textContent=buildType
    ? def.name+': tap clear snow to place.'
    : 'Choose a gnome, then tap any clear snow to place it.';
  draw();
}

function placeTower(x,y){
  if(!buildType||!canRecord())return false;
  const def=TOWERS[buildType];
  const cost=towerCost(buildType);
  if(money<cost){showBanner('NOT ENOUGH BUILD COINS');buildType=null;updateUI();return false}
  const gx=Math.round(x/4)*4,gy=Math.round(y/4)*4;
  if(!canPlaceTower(gx,gy)){showBanner('PLACE ON CLEAR GRASS');return false}
  record('build',buildType,gx,gy);
  money-=cost;
  towers.push({
    type:buildType,x:gx,y:gy,level:1,cooldown:.15,
    spent:cost,pulse:0,row:0,seed:Math.floor(Math.random()*4)
  });
  tone('build');
  if(money<towerCost(buildType)){
    buildType=null;
    towerChoices.forEach(b=>b.classList.remove('selected'));
  }
  buildHint.textContent='Gnome placed. Build more or start the wave.';
  updateUI();publishCheckpoint();return true;
}

function selectTower(index){
  selectedTower=index;buildType=null;
  towerChoices.forEach(b=>b.classList.remove('selected'));
  const t=towers[index],def=TOWERS[t.type];
  towerPanelName.textContent=def.name;updateUpgradeArt(t);
  towerPanelStats.textContent='LEVEL '+t.level;updateGnomeStats(t);
  const cost=upgradeCost(t),sell=sellValue(t);
  upgradeCostEl.textContent=cost;sellValueEl.textContent=sell;
  upgradeButton.disabled=t.level>=3||money<cost;
  upgradeButton.textContent=t.level>=3?'MAX LEVEL':'UPGRADE '+cost;
  sellButton.textContent='SELL '+sell;
  towerPanel.classList.add('show');
  buildHint.textContent='Gnome selected.';
}

function updateUpgradeArt(t){const key=GNOMES[TOWERS[t.type].asset],current=document.getElementById('gnomeCurrent'),next=document.getElementById('gnomeNext'),a='./garden/'+key+'-'+t.level+'-popup.png',b='./garden/'+key+'-'+Math.min(3,t.level+1)+'-popup.png';if(current.getAttribute('src')!==a)current.setAttribute('src',a);if(next.getAttribute('src')!==b)next.setAttribute('src',b);next.style.display=t.level===3?'none':'';document.getElementById('gnomeUpgradeArrow').style.display=t.level===3?'none':'';}
function updateGnomeStats(t){const d=TOWERS[t.type];document.getElementById('gnomeDamage').textContent=Math.round(d.damage*(1+(t.level-1)*.4));document.getElementById('gnomeRange').textContent=Math.round(d.range*(1+(t.level-1)*.08));document.getElementById('gnomeRate').textContent=((1+(t.level-1)*.15)/d.rate).toFixed(1);}
function closeGnomePanel(){selectedTower=-1;towerPanel.classList.remove('show');draw();}
function towerStatText(t){
  const def=TOWERS[t.type];
  const damage=Math.round(def.damage*(1+(t.level-1)*.4));
  const range=Math.round(def.range*(1+(t.level-1)*.08));
  return damage+' DMG · '+range+' RANGE';
}
function upgradeCost(t){
  return Math.ceil((towerCost(t.type)*(.68+t.level*.42))/5)*5;
}
function sellValue(t){return Math.round(t.spent*.65)}

function upgradeSelected(){
  const t=towers[selectedTower];
  if(!t||t.level>=3||!canRecord()||paused||gameEnded)return;
  const cost=upgradeCost(t);
  if(money<cost){showBanner('NOT ENOUGH BUILD COINS');return}
  record('upgrade',selectedTower);
  money-=cost;t.spent+=cost;t.level++;t.pulse=.18;
  tone('upgrade');
  selectTower(selectedTower);updateUI();publishCheckpoint();
}

function sellSelected(){
  const t=towers[selectedTower];
  if(!t||!canRecord()||paused||gameEnded)return;
  record('sell',selectedTower);
  money+=sellValue(t);
  towers.splice(selectedTower,1);
  selectedTower=-1;towerPanel.classList.remove('show');
  buildHint.textContent='Snowman sold. Choose another defender to place.';
  tone('sell');updateUI();publishCheckpoint();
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
  t.row=rowForVector(target.x-t.x,target.y-t.y);t.visualFacing=target.x>=t.x?1:-1;t.visualShotAt=animClock;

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
    const muzzle=gnomeMuzzle(t,i);
    projectiles.push({
      x:t.x+(i===0?-2:2),y:t.y,visualDX:muzzle.x-(t.x+(i===0?-2:2)),visualDY:muzzle.y-t.y,visualAge:0,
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
    if(target){t.row=rowForVector(target.x-t.x,target.y-t.y);if(t.visualShotAt==null||animClock-t.visualShotAt>(t.type==='snowE'?.37:.18))t.visualFacing=target.x>=t.x?1:-1;}
    // Anticipation is visual-only. A pest just outside range lets the sling
    // and catapult visibly cock before the first authorized simulation shot.
    const def=TOWERS[t.type],near=enemies.some(e=>!e.dead&&pointDist(t.x,t.y,e.x,e.y)<def.range*(1+(t.level-1)*.08)+18);
    t.visualPrep=(t.type==='snowA'||t.type==='snowE')&&near&&t.cooldown<=.26;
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

  const color=p.kind==='heavy'?'#e24e38':p.kind==='frost'?'#77ddf5':p.kind==='rapid'?'#a4df68':'#e7bc6a';
  for(let i=0;i<(p.kind==='heavy'?11:p.kind==='frost'?8:5);i++)particles.push({x:e.x,y:e.y,vx:(Math.random()-.5)*46,vy:(Math.random()-.5)*46,life:p.kind==='heavy'||p.kind==='frost'?.38:.24,size:p.kind==='heavy'||p.kind==='frost'?3:2,color});
  if(p.kind==='heavy'||p.kind==='frost')particles.push({x:e.x,y:e.y,vx:0,vy:0,life:.36,size:p.kind==='heavy'?15:18,color,burst:p.kind==='frost'?'water':'tomato'});
  tone('hit');
}

function updateProjectiles(dt){
  for(const p of projectiles){
    if(p.dead)continue;
    p.visualAge=(p.visualAge||0)+dt;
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
    x:e.x,y:e.y,vx:(Math.random()-.5)*65,vy:(Math.random()-.5)*65,
    life:.4,size:2+Math.random()*2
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
      showBanner('-'+e.leak+' BASKET'+(e.leak===1?'':'S'));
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

// Grass is buildable; warm stone-edged dirt is the exact existing pest lane.
function drawGardenTerrain(){
  if(terrainArtCache?.level===level){ctx.drawImage(terrainArtCache.canvas,0,0);drawObjective();return}
  ctx.fillStyle='#456c43';ctx.fillRect(0,0,W,H);
  if(images.ground)ctx.drawImage(images.ground,0,0,W,H);
  // Width and bends come from the very same continuous centreline distance
  // used by placement collision, not a narrower decorative tile path.
  for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const dist=distanceToActivePath(x+1,y+1);if(dist>PATH_WIDTH/2||y<70)continue;const h=((Math.imul(x+73,73856093)^Math.imul(y+97,19349663)^Math.imul(level+11,83492791))>>>0)%29;ctx.fillStyle=dist>PATH_WIDTH/2-3?(h%4===0?'#d3c28c':'#8c8253'):h<3?'#a67b4d':h>26?'#cda66f':'#b99462';ctx.fillRect(x,y,2,2);}
  const surface=document.createElement('canvas');surface.width=W;surface.height=H;surface.getContext('2d').drawImage(canvas,0,0);terrainArtCache={level,canvas:surface};drawObjective();
}
function drawObjective(){
  // The harvest stand, grass contact shadow and foreground tufts are baked into
  // the exact board background. Only a brief hit tint is drawn dynamically.
  if(objectiveHit>0){ctx.save();ctx.globalAlpha=.3;ctx.fillStyle='#ed5752';ctx.fillRect(146,68,44,5);ctx.restore();}
}
function drawTerrain(){drawGardenTerrain()}
function gnomePose(t){const key=TOWERS[t.type].asset;return GNOME_POSES[GNOMES[key]+'-'+t.level];}
function gnomeFacing(t){const facing=t.visualFacing||((t.row===2)?-1:1);return t.type==='snowE'&&t.visualFacing?-facing:facing;}
function actionPose(t){return GNOME_ACTIONS[GNOMES[TOWERS[t.type].asset]+'-'+t.level];}
function rotatePoint(point,pivot,angle){const dx=point[0]-pivot[0],dy=point[1]-pivot[1];return [pivot[0]+dx*Math.cos(angle)-dy*Math.sin(angle),pivot[1]+dx*Math.sin(angle)+dy*Math.cos(angle)];}
function gnomeMuzzle(t,index=0){const pose=gnomePose(t),action=actionPose(t),tip=t.type==='snowA'?action.release:t.type==='snowE'?rotatePoint(action.cup,action.pivot,-.28):index&&t.type==='snowB'?pose.left:pose.right,f=gnomeFacing(t);return{x:t.x+(tip[0]-pose.anchor[0])*f,y:t.y+tip[1]-pose.anchor[1]};}
function drawGnome(t,alpha=1,ghost=false){const key=TOWERS[t.type].asset+t.level,pose=gnomePose(t),a=pose.anchor,f=ghost?1:gnomeFacing(t),age=t.visualShotAt==null?1:animClock-t.visualShotAt,duration=t.type==='snowD'?.25:.18,phase=clamp(age/duration,0,1),amount=phase<1?Math.sin(Math.PI*phase):0;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=alpha;ctx.translate(Math.round(t.x),Math.round(t.y));ctx.scale(f,1);
 const paint=(part,dx=0,dy=0,angle=0,pivot=[39,30])=>{const im=images[key+part];if(!im)return;ctx.save();ctx.translate(pivot[0]-a[0]+dx,pivot[1]-a[1]+dy);if(angle)ctx.rotate(angle);ctx.drawImage(im,-pivot[0],-pivot[1]);ctx.restore();};
 if(ghost)paint('');
 else if(t.type==='snowA'){
   // The hand is drawn back before the simulation fires; on the actual firing
   // tick the drawn release hand snaps forward and the carried acorn disappears.
   paint(age<.17?'-release':t.visualPrep?'-pull':'');
 }else if(t.type==='snowE'){
   const {pivot}=actionPose(t),release=age<.38,angle=release?-.28*(1-clamp(age/.38,0,1)):t.visualPrep?.24:0;
   paint('-base');paint('-lever',0,0,angle,pivot);
   // One tomato in the cup only when cocked or idle; during release and reset
   // the cup remains empty while the separately rendered projectile flies.
   if(!release)paint('-tomato',0,0,angle,pivot);
 }else if(!amount)paint('');
 else{
  paint('-core');
  if(t.type==='snowD')paint('-right',0,Math.round(amount),.14*amount,[37,30]);
  else paint('-right',-Math.round(2*amount),0);
  if(t.type==='snowB')paint('-left',Math.round(2*amount),0);
 }
 ctx.restore();
}

function drawSheetFrame(key,cols,row,frame,x,y,dest=128,alpha=1,upgrade=1){
 if(key.startsWith('snow')){const type=Object.keys(TOWERS).find(t=>TOWERS[t].asset===key);if(type)drawGnome({type,level:upgrade,x,y,row},alpha,true);return;}
 const directional=key!=='ginger',direction=['front','left','right','rear'][row]||'front';const im=images[directional?key+'-'+direction:key];if(!im)return;const size=Math.round(dest*.27);ctx.save();ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(x),Math.round(y));if(!directional&&row===2)ctx.scale(-1,1);const bob=frame%3===1?-1:0;ctx.drawImage(im,-Math.floor(size/2),-Math.floor(size/2)+bob,size,size);ctx.restore();
}

function drawTower(t,index){
  const def=TOWERS[t.type];

  if(selectedTower===index){
    const range=def.range*(1+(t.level-1)*.08);
    ctx.save();
    ctx.beginPath();ctx.arc(t.x,t.y,range,0,Math.PI*2);
    ctx.fillStyle='rgba(112,196,226,.08)';ctx.fill();
    ctx.strokeStyle='rgba(70,153,184,.6)';ctx.lineWidth=1;ctx.setLineDash([3,3]);ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.beginPath();ctx.ellipse(t.x,t.y+12,15,6,0,0,Math.PI*2);ctx.fillStyle='#315a7038';ctx.fill();
  if(t.level>1){
    ctx.beginPath();ctx.ellipse(t.x,t.y+10,13,5,0,0,Math.PI*2);
    ctx.fillStyle=t.level===3?'#dbab4b':'#8cd4eb';ctx.fill();
    ctx.strokeStyle=t.level===3?'#936525':'#3b96b2';ctx.lineWidth=1.5;ctx.stroke();
  }
  ctx.restore();
  drawGnome(t);
  ctx.save();
  const bx=t.x,by=t.y+18,w=8+t.level*6;
  ctx.beginPath();ctx.roundRect(bx-w/2,by-4,w,8,4);
  ctx.fillStyle=t.level===3?'#694819':t.level===2?'#225b71':'#284957';ctx.fill();
  ctx.strokeStyle=t.level===3?'#f5d78e':'#e6f8ff';ctx.lineWidth=.8;ctx.stroke();
  for(let i=0;i<t.level;i++){
    const x=bx+(i-(t.level-1)/2)*6;
    ctx.beginPath();ctx.moveTo(x-2.3,by+1);ctx.lineTo(x,by-1.7);ctx.lineTo(x+2.3,by+1);
    ctx.strokeStyle=t.level===3?'#ffe6a5':'#eafaff';ctx.lineWidth=1.5;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
  }
  ctx.restore();
}

function drawEnemy(e){
  const def=ENEMIES[e.kind];
  const frame=(Math.floor(animClock*7)+e.seed)%6;
  drawSheetFrame(def.asset,6,e.row,frame,e.x,e.y,def.draw,e.flash>0?.55:1);

  const w=def.boss?42:25;
  const ratio=clamp(e.hp/e.maxHp,0,1);
  const barY=e.y-(def.boss?30:21);
  if(ratio<1||def.boss){
    ctx.fillStyle='#193746';ctx.fillRect(Math.round(e.x-w/2),Math.round(barY),w,5);
    if(ratio>0){ctx.fillStyle=ratio>.5?'#48bb82':ratio>.25?'#e8b75b':'#d9525d';ctx.fillRect(Math.round(e.x-w/2)+1,Math.round(barY)+1,Math.max(1,Math.floor((w-2)*ratio)),3);}
  }

  if(e.slow>0){
    ctx.save();ctx.strokeStyle='#78d5ee';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(e.x,e.y+11,13,5,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
}

function drawProjectile(p){
 const fade=Math.max(0,1-(p.visualAge||0)/.20),x=Math.round(p.x+(p.visualDX||0)*fade),y=Math.round(p.y+(p.visualDY||0)*fade);
 if(p.kind==='frost'){ctx.fillStyle='#146ca2';ctx.fillRect(x-4,y-3,9,7);ctx.fillRect(x-3,y-5,7,11);ctx.fillStyle='#47bfe8';ctx.fillRect(x-3,y-3,7,7);ctx.fillStyle='#8ee9fa';ctx.fillRect(x-2,y-3,4,3);ctx.fillStyle='#efffff';ctx.fillRect(x-2,y-3,2,1);const dx=p.target?.x-x||0,dy=p.target?.y-y||0,d=Math.hypot(dx,dy)||1;for(let i=1;i<=2;i++){ctx.fillStyle=i===1?'#70d7f4':'#b3f1ff';ctx.fillRect(Math.round(x-dx/d*(5+i*4)),Math.round(y-dy/d*(5+i*4)),3-i,3-i);}}
 else if(p.kind==='heavy'){ctx.fillStyle='#7b291a';ctx.fillRect(x-4,y-3,8,7);ctx.fillStyle='#e85237';ctx.fillRect(x-3,y-3,6,5);ctx.fillStyle='#53993d';ctx.fillRect(x-1,y-4,3,2);}
 else if(p.kind==='rapid'){ctx.fillStyle='#396b35';ctx.fillRect(x-3,y-3,6,6);ctx.fillStyle='#bce35f';ctx.fillRect(x-2,y-2,4,4);ctx.fillStyle='#f3f8ad';ctx.fillRect(x-2,y-2,2,1);}
 else if(p.kind==='double'||p.kind==='long'){ctx.fillStyle='#9a622d';ctx.fillRect(x-2,y-2,5,4);ctx.fillStyle='#f5d27c';ctx.fillRect(x-1,y-2,3,2);}
 else if(images.acorn)ctx.drawImage(images.acorn,x-5,y-5,10,10);
}

function drawPlacementGhost(){
  if(!buildType||!pointer.inside)return;
  const def=TOWERS[buildType];
  const gx=Math.round(pointer.x/4)*4,gy=Math.round(pointer.y/4)*4;
  const valid=money>=towerCost(buildType)&&canPlaceTower(gx,gy);

  ctx.save();
  ctx.globalAlpha=.18;
  ctx.fillStyle=valid?'#3dbb75':'#d65055';
  ctx.beginPath();ctx.arc(gx,gy,def.range,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=.75;
  ctx.strokeStyle=valid?'#2d9b60':'#bd3d42';ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(gx,gy+11,15,6,0,0,Math.PI*2);ctx.stroke();
  ctx.restore();

  const frame=Math.floor(animClock*5)%4;
  drawSheetFrame(def.asset,4,0,frame,gx,gy,128,valid?.85:.45);
}

function draw(){
  ctx.clearRect(0,0,W,H);
  ctx.imageSmoothingEnabled=false;
  drawTerrain();

  towers.forEach(drawTower);
  enemies.forEach(drawEnemy);
  projectiles.forEach(drawProjectile);

  ctx.save();
  for(const p of particles){
    ctx.globalAlpha=clamp(p.life*2.4,0,1);
    ctx.fillStyle=p.color||'#ffce6b';
    if(p.burst){const x=Math.round(p.x),y=Math.round(p.y),r=p.size;if(p.burst==='water'){ctx.fillStyle='#238bc3';ctx.fillRect(x-r/2,y-2,r,4);ctx.fillRect(x-3,y-r/2,6,r);ctx.fillStyle='#8ce8ff';for(const [dx,dy] of [[-6,-6],[6,-6],[-8,1],[8,1],[-4,7],[4,7]]){ctx.fillRect(x+dx-1,y+dy-1,3,3);}ctx.fillStyle='#dcfbff';ctx.fillRect(x-2,y-2,4,4);}else{ctx.fillStyle='#e75339';ctx.fillRect(x-r/2,y-2,r,4);ctx.fillRect(x-2,y-r/2,4,r);ctx.fillRect(x-r/3,y-r/3,Math.ceil(r*.66),Math.ceil(r*.66));ctx.fillStyle='#ff9262';ctx.fillRect(x-2,y-2,3,3);}}else ctx.fillRect(Math.round(p.x),Math.round(p.y),Math.ceil(p.size),Math.ceil(p.size));
  }
  ctx.restore();

  drawPlacementGhost();


}

function updateUI(){
  document.getElementById('stageHud').textContent=String(level).padStart(2,'0');waveHud.setAttribute('aria-label','Wave '+wave+' of '+WAVES_PER_LEVEL);
  const seconds=Math.max(0,Math.ceil(prepRemaining));
  countdownCard.hidden=waveActive||gameEnded;
  countdownLabel.textContent='NEXT WAVE';
  timeHud.textContent=String(seconds);
  countdownCard.classList.toggle('urgent',seconds<=5);
  countdownFill.style.transform='scaleX('+Math.max(0,Math.min(1,prepRemaining/prepDuration))+')';
  [...document.getElementById('waveProgress').children].forEach((el,i)=>{el.classList.toggle('done',i<wave-1);el.classList.toggle('current',i===wave-1)});
  moneyHud.textContent=money;
  livesHud.textContent=lives;
  scoreHud.textContent=String((window.elfArcadeDisplayPoints?.(adjustedScore(score))??(adjustedScore(score))));
  levelLabel.textContent='LEVEL '+level+(endurance?'':'/'+TOTAL_LEVELS);
  levelName.textContent=currentLevel().name;
  startWaveButton.textContent=waveActive
    ? 'DEFENDING'
    : 'START NOW';
  startWaveButton.disabled=stageBoundary||waveActive||gameEnded||paused;

  for(const b of towerChoices){
    const type=b.dataset.tower;
    const def=TOWERS[type];
    if(!def)continue;
    const cost=towerCost(type);
    const costEl=b.querySelector('small');
    if(costEl)costEl.textContent=cost;
    b.disabled=stageBoundary||gameEnded||money<cost;
    b.setAttribute('aria-label',def.name+', '+cost+' build coins'+(money<cost?', unavailable':''));
    b.classList.toggle('selected',type===buildType);
  }

  if(selectedTower>=0&&towers[selectedTower]){
    const t=towers[selectedTower];updateUpgradeArt(t);
    const cost=upgradeCost(t);
    upgradeButton.disabled=t.level>=3||money<cost;
    upgradeButton.textContent=t.level>=3?'MAX LEVEL':'UPGRADE '+cost;
  }
}

function pointerToGame(e){
  const r=canvas.getBoundingClientRect();
  return{
    x:(e.clientX-r.left)*W/r.width,
    y:(e.clientY-r.top)*H/r.height
  };
}

function handleCanvasPointer(e){
  if(stageBoundary||restoring||gameEnded||paused||dragBuild||(e.isTrusted&&e.isPrimary===false))return;
  if(e.pointerType==='touch'&&e.cancelable)e.preventDefault();
  const p=pointerToGame(e);
  pointer={x:p.x,y:p.y,inside:true};

  // Existing gnomes always take selection priority.
  let hit=-1,bestD=18;
  towers.forEach((t,i)=>{
    const d=pointDist(p.x,p.y,t.x,t.y);
    if(d<bestD){bestD=d;hit=i}
  });
  if(hit>=0){selectTower(hit);draw();return}

  if(buildType){
    if(placeTower(p.x,p.y))draw();
    return;
  }

  selectedTower=-1;towerPanel.classList.remove('show');
  buildHint.textContent='Choose a gnome, then tap clear grass to place it.';
  draw();
}

function openPause(){
  cancelBuildDrag();
  if(stageBoundary||restoring||gameEnded||startOverlay.classList.contains('show'))return;publishCheckpoint();
  paused=true;
  pauseSheet.classList.add('show');
  pauseSheet.setAttribute('aria-hidden','false');
}
function closePauseSheet(){
  pauseSheet.classList.remove('show');
  pauseSheet.setAttribute('aria-hidden','true');
  paused=false;last=performance.now();
}
function openHow(fromPause=false){
  howFromPause=fromPause;
  howSheet.classList.add('show');
  howSheet.setAttribute('aria-hidden','false');
}
function closeHowSheet(){
  howSheet.classList.remove('show');
  howSheet.setAttribute('aria-hidden','true');
  if(howFromPause){
    howFromPause=false;
    pauseSheet.classList.add('show');
    pauseSheet.setAttribute('aria-hidden','false');
  }
}

function sendEnduranceProof(terminal){if(proofSent||restoring)return;publishCheckpoint();proofSent=true;const proof={ticks:trace.ticks,actions:trace.actions.map(a=>a.slice())};if(terminal==='ranked-cap'){rankedSavedTrace=proof;rankedSavedRaw=cashoutRaw();}parent.postMessage({type:terminal==='ranked-cap'?'elf-arcade-ranked-prefix':'elf-arcade-replay',game:'workshop-watch',trace:proof},'*');}
function loop(now){
 const realDt=Math.min(.25,Math.max(0,(now-last)/1000||.016));last=now;
 if(!stageBoundary&&!paused&&!gameEnded&&!restoring){accumulator+=realDt;
 while(accumulator>=1/HZ&&(rankedDetached||trace.ticks<MAX_TICKS)&&!gameEnded&&!stageBoundary){
 accumulator-=1/HZ;elapsed+=1/HZ;const preparing=!waveActive;trace.ticks++;update(1/HZ);
 if(preparing&&!gameEnded&&!waveActive){prepRemaining=Math.max(0,prepRemaining-1/HZ);if(prepRemaining<=0)startWave();else updateUI();}
 if(endurance&&!rankedDetached){if(gameEnded)sendEnduranceProof('lost');else if(trace.ticks===MAX_TICKS||trace.actions.length===MAX_ACTIONS){sendEnduranceProof('ranked-cap');rankedDetached=true;showBanner('VERIFYING RANKED SCORE · KEEP DEFENDING');}}
 }
 if(stageBoundary&&!gameEnded)openStageBoundary();
 if(!endurance&&trace.ticks===MAX_TICKS&&!gameEnded)endGame(false,true);
 }
 if(now-checkpointAt>=500){checkpointAt=now;publishCheckpoint();}
 window.ElfArcadeSound?.musicUpdate({active:started&&!stageBoundary&&!paused&&!gameEnded&&!restoring});draw();if(!gameEnded)raf=requestAnimationFrame(loop);
}

canvas.addEventListener('pointerdown',handleCanvasPointer);
canvas.addEventListener('pointermove',e=>{
  const p=pointerToGame(e);pointer={x:p.x,y:p.y,inside:true};
  if(buildType)draw();
});
canvas.addEventListener('pointerleave',()=>{pointer.inside=false;if(buildType)draw()});

startWaveButton.addEventListener('click',()=>{if(!paused)startWave(true)});
if(endurance){document.getElementById('trackHowCopy').textContent='Clear three waves to unlock the next track.';document.getElementById('workshopHowFooter').textContent='Prepare 30 seconds for a new track, 20 seconds between waves. Start Now skips the wait. Keep defending until all 10 harvest baskets are lost.';}document.getElementById('rankedFinishBtn').hidden=endurance;if(endurance)document.getElementById('rankedFinishBtn').style.setProperty('display','none','important');document.getElementById('rankedFinishBtn').addEventListener('click',()=>{if(!endurance&&trace.ticks>0&&!gameEnded){if(trace.actions.at(-1)?.[0]===trace.ticks&&trace.ticks<MAX_TICKS){paused=false;const preparing=!waveActive;trace.ticks++;elapsed+=1/HZ;update(1/HZ);if(preparing&&!gameEnded&&!waveActive){prepRemaining=Math.max(0,prepRemaining-1/HZ);if(prepRemaining<=0)startWave();}}pauseSheet.classList.remove('show');endGame(false,true)}});
function cancelBuildDrag(){
  if(!dragBuild)return;
  const {button,id}=dragBuild;dragBuild=null;button.classList.remove('dragging');
  try{if(button.hasPointerCapture(id))button.releasePointerCapture(id)}catch{}
  buildType=null;pointer.inside=false;towerChoices.forEach(b=>b.classList.remove('selected'));
}
function updateDragPointer(e){
  if(!dragBuild||e.pointerId!==dragBuild.id)return;
  const rect=canvas.getBoundingClientRect(),p=pointerToGame(e);
  if(Math.hypot(e.clientX-dragBuild.x,e.clientY-dragBuild.y)>7)dragBuild.moved=true;
  pointer={x:p.x,y:p.y,inside:dragBuild.moved&&e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom};
}
let suppressShopClickUntil=0;
function recoverInterruptedBuild(){
 const active=!!dragBuild,wasInside=pointer.inside;
 if(active){suppressShopClickUntil=performance.now()+350;cancelBuildDrag();}
 pointer.inside=false;
 if(active)updateUI();
 if(active||wasInside)draw();
}
window.addEventListener('blur',recoverInterruptedBuild);
window.addEventListener('pagehide',recoverInterruptedBuild);
document.addEventListener('visibilitychange',()=>{if(document.hidden)recoverInterruptedBuild()});
document.addEventListener('elf-native-selection-cleared',recoverInterruptedBuild);
canvas.addEventListener('pointercancel',recoverInterruptedBuild);
towerChoices.forEach(b=>{
  b.addEventListener('pointerdown',e=>{
    if(b.disabled||paused||gameEnded||dragBuild||e.button!==0)return;
    e.preventDefault();const previous=buildType;
    buildType=b.dataset.tower;selectedTower=-1;towerPanel.classList.remove('show');
    dragBuild={button:b,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,previous};
    towerChoices.forEach(el=>el.classList.toggle('selected',el===b));
    b.classList.add('dragging');pointer.inside=false;
    try{b.setPointerCapture(e.pointerId)}catch{}
  });
  b.addEventListener('pointermove',e=>{updateDragPointer(e);if(dragBuild)draw()});
  b.addEventListener('pointerup',e=>{
    if(!dragBuild||dragBuild.id!==e.pointerId||dragBuild.button!==b)return;
    updateDragPointer(e);
    const {moved,previous}=dragBuild,inside=pointer.inside,p={...pointer};
    dragBuild=null;b.classList.remove('dragging');suppressShopClickUntil=performance.now()+350;
    try{if(b.hasPointerCapture(e.pointerId))b.releasePointerCapture(e.pointerId)}catch{}
    if(moved){if(inside&&!paused&&!gameEnded)placeTower(p.x,p.y);buildType=null;}
    else buildType=previous===b.dataset.tower?null:b.dataset.tower;
    pointer.inside=false;updateUI();draw();
  });
  b.addEventListener('pointercancel',e=>{if(dragBuild?.id===e.pointerId)recoverInterruptedBuild()});
  b.addEventListener('lostpointercapture',e=>{if(dragBuild?.id===e.pointerId)recoverInterruptedBuild()});
  b.addEventListener('click',e=>{if(!e.isTrusted||e.detail===0||performance.now()>suppressShopClickUntil)chooseBuildType(b.dataset.tower)});
});
upgradeButton.addEventListener('click',upgradeSelected);document.getElementById('closeGnomePanel').addEventListener('click',closeGnomePanel);
sellButton.addEventListener('click',sellSelected);
playButton.addEventListener('click',()=>startGame());
againButton.addEventListener('click',startGame);
pauseButton.addEventListener('click',openPause);
closePause.addEventListener('click',closePauseSheet);
soundButton.addEventListener('click',()=>{
  if(window.ElfArcadeSound){window.ElfArcadeSound.set("sfx",!window.ElfArcadeSound.enabled("sfx"));return;}
  soundOn=!soundOn;
  soundButton.textContent=soundOn?'SOUND ON':'SOUND OFF';soundButton.setAttribute('aria-pressed',String(soundOn));
});
window.ElfArcadeSound?.subscribe(p=>{soundOn=p.sfx;soundButton.textContent=soundOn?'SOUND ON':'SOUND OFF';soundButton.setAttribute('aria-pressed',String(soundOn));});
introHowButton.addEventListener('click',()=>openHow(false));
pauseHowButton.addEventListener('click',()=>{
  pauseSheet.classList.remove('show');
  pauseSheet.setAttribute('aria-hidden','true');
  if(managed&&!demo){openHow(true);return;}
  openHow(true);
});
window.addEventListener('message',event=>{
  if(managed&&event.origin===location.origin&&event.source===window.parent&&event.data?.type==='elflympics-how-to-close'&&event.data.game==='workshop-watch'&&!gameEnded)closePauseSheet();
});
closeHow.addEventListener('click',closeHowSheet);
closeHowButton.addEventListener('click',closeHowSheet);
document.addEventListener('visibilitychange',()=>{if(document.hidden){publishCheckpoint();if(!gameEnded&&!startOverlay.classList.contains('show'))openPause();}});
window.addEventListener('pagehide',publishCheckpoint);
window.addEventListener('message',e=>{if(e.source!==parent||e.data?.game!==checkpointGame)return;const d=e.data;if(d.type==='elf-arcade-resume-checkpoint'&&!started)void startGame(d.checkpoint);if(d.type==='elf-arcade-checkpoint-flush'){publishCheckpoint();parent.postMessage({type:'elf-arcade-checkpoint-ack',game:checkpointGame,token:d.token},'*');}});

loadAssets();
updateUI();
draw();
if(savedResume){const saved=savedResume;savedResume=null;void startGame(saved).then(()=>parent.postMessage({type:'elf-arcade-auto-started',game:checkpointGame},'*'));}
if(window.ElfDemo)window.ElfDemo.run(async d=>{
 await d.click("#playButton");await d.wait(200);
 const btn=type=>document.querySelector('[data-tower="'+type+'"]');
 const pos=t=>d.at(t.x,t.y,W,H,canvas);
 const check=(ok,label)=>{if(!ok)throw Error("Workshop Watch tutorial: "+label)};
 function spot(yTarget){let best=null,dist=Infinity;for(let y=H-40;y>100;y-=8)for(let x=28;x<W-28;x+=8){if(!canPlaceTower(x,y))continue;const gx=Math.round(x/4)*4,gy=Math.round(y/4)*4;if(!canPlaceTower(gx,gy))continue;const v=distanceToActivePath(x,y)+Math.abs(y-yTarget)*.85;if(v<dist){dist=v;best={x:gx,y:gy}}}if(!best)throw Error("No clear snow");return best}
 async function choose(type,copy){await d.say(copy,btn(type));if(buildType!==type)await d.tapAction(btn(type),()=>btn(type).click());check(buildType===type,"defender selected")}
 async function build(y,copy){const p=spot(y),before=towers.length,coins=money;await d.say(copy,pos(p));await d.press(canvas,130,pos(p));await d.wait(300);check(towers.length===before+1&&money<coins,"placement and payment");return towers.at(-1)}
 async function select(t,copy){await d.say(copy,pos(t));await d.press(canvas,130,pos(t));check(towers[selectedTower]===t&&towerPanel.classList.contains("show"),"selected tower panel")}
 await d.say("These are your build coins. Each gnome costs build coins to build.",moneyHud);
 const firstSpot=spot(419),firstCash=money;
 await d.say("Drag BALLER from the tray onto clear snow beside the path.",btn("snowA"));
 await d.gesture(btn("snowA"),btn("snowA"),pos(firstSpot),650);
 check(towers.length===1&&money<firstCash,"drag purchase");
 const first=towers[0];
 await d.say("The gnome is built and its price has been taken from your build coins.",moneyHud);
 const secondSpot=spot(347),secondCash=money;
 await d.say("Drag another gnome into position. Unaffordable defenders are greyed out.",btn("snowA"));
 await d.gesture(btn("snowA"),btn("snowA"),pos(secondSpot),600);
 check(towers.length===2&&money<secondCash,"second drag purchase");
 const second=towers[1];
 await select(second,"Tap an existing gnome to view its level, damage, range and options.");
 await d.say("Tap SELL to remove this gnome and get some build coins back.",sellButton);
 let cash=money;await d.tapAction(sellButton,()=>sellButton.click());await d.wait(350);
 check(!towers.includes(second)&&money>cash,"sale removes tower and refunds build coins");
 await select(first,"Tap the remaining gnome to open its upgrade panel.");
 await d.say("Tap UPGRADE to spend build coins and increase its damage and range.",upgradeButton);
 cash=money;await d.tapAction(upgradeButton,()=>upgradeButton.click());await d.wait(450);
 check(first.level===2&&money<cash,"level two and upgrade payment");
 await d.say("Its icy base and two rank marks show the upgrade. Gold marks identify the highest tier.",towerPanelStats);
 await d.say("The countdown starts the wave automatically. Tap START NOW if your defenders are ready.",startWaveButton);
 await d.tapAction(startWaveButton,()=>startWaveButton.click());check(waveActive,"wave starts");
 await d.say("Gnomes attack automatically when an enemy enters their range.",pos(first));
 const startCash=money;for(let i=0;i<160&&money===startCash&&waveActive;i++)await d.wait(100);
 check(money>startCash,"enemy or wave reward earned");
 await d.say("Defeating enemies earns build coins and score. Spend your new build coins on more defenders.",moneyHud);
 for(let i=0;i<180&&money<towerCost("snowA")&&waveActive;i++)await d.wait(100);
 if(money>=towerCost("snowA")){
  await choose("snowA","Choose another gnome. You can build even while a wave is running.");
  await build(300,"Tap clear snow further along the path to reinforce your defence.");
 }
 // A later-stage practice example lets the player see the specialist controls.
 resetGame();money=900;updateUI();draw();
 await d.say("In this practice example you've saved more build coins. Different gnomes have different abilities.",moneyHud);
 const special=[["snowB","DOUBLE fires two snowballs."],["snowC","RAPID fires much faster."],["snowD","FROST slows enemies."],["snowE","HEAVY hits several nearby enemies."],["snowF","LONG can reach enemies from much further away."]];
 for(let i=0;i<special.length;i++){const [type,copy]=special[i],p=spot(420-i*67),n=towers.length;await d.say(copy+" Drag it onto clear snow.",btn(type));await d.gesture(btn(type),btn(type),pos(p),500);check(towers.length===n+1,"specialist placement");}
 await d.say("Start the wave to see your different defenders working together.",startWaveButton);
 await d.tapAction(startWaveButton,()=>startWaveButton.click());await d.wait(4300);
 await d.say("If an enemy reaches the workshop, you lose parcels. They carry over between levels.",livesHud);
 await d.say("Three waves clear a track. There are 30 seconds to prepare a new track and 20 seconds between waves. Complete three tracks or defend until all parcels are lost.",waveHud);
});

/* Parent-owned controls guide: freeze active simulation without resetting run. */
let eaHelpOwned=false;window.elfArcadeActionAudioEnabled=()=>!!((window.ElfArcadeSound?.enabled("sfx")??soundOn)&&started&&!paused&&!gameEnded);
window.elfArcadeHelpPause=(on)=>{if(on){if(stageBoundary)return false;if(eaHelpOwned)return true;eaHelpOwned=(!paused&&!gameEnded&&!startOverlay.classList.contains('show'));if(eaHelpOwned){openPause();accumulator=0;}return true;}if(eaHelpOwned){eaHelpOwned=false;closePauseSheet();accumulator=0;}return true;};
})();
