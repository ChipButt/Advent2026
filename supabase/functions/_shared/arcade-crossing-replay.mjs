// Native Snowy Crossing at invariant 224×448 logical viewport; fixed 60Hz, seeded lanes.
export const VERSION='crossing-replay-v1',MAX_TICKS=9600;
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
export function createCrossing(seed){
const T=32,COLS=7,W=COLS*T,MID=3,WRAP=W+144,H=448,ROWS=14,isDemo=false;
const $=()=>({classList:{add(){},remove(){},toggle(){}},setAttribute(){}}),blip=()=>{},buzz=()=>{},key='',localStorage={setItem(){}};
let best=0;
function seeded(seed){let v=seed>>>0;return ()=>{v=(1664525*v+1013904223)>>>0;return v/4294967296}}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const randRange=(r,a,b)=>a+(b-a)*r();
let lanes=new Map(),player={x:MID,row:2,fromX:MID,fromRow:2,hop:0,dir:'up'},mode='start';
let rng=seeded(seed),maxRow=2,camera=0,camAim=0,score=0,collect=0,worldTime=0,lastMove=0,storm=0,particles=[],toastUntil=0,toastMsg='',flash=0,pending=[];
const HERO_RADIUS=8;
const CREATURE_RADIUS={slime:10,ginger:11,devil:13,snowball:13};
const DEATH_DURATION={monster:1.2,water:1.35,storm:1.55};
let defeat=null;
const GROUND=[[12,1],[12,1],[12,1],[12,1],[12,1],[12,1],[12,1],[12,1]];
function valueNoise(a,b){let n=(Math.imul(a+37,374761393)^Math.imul(b+11,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}

const ZONE_LENGTH=18;
const ZONES=[
 {name:'Frostwood Forest',snow:['#e6f4f9','#f5fbff','#d8eaf3'],track:['#9dbbc9','#c6d9e0','#b1cbd6','#94b6c7'],water:['#28688e','#489db9','#27799f','#195c83'],accent:'#327a72',pattern:'SSSSPSRSPSRSPSR SPS'.replace(/ /g,'')},
 {name:'Christmas Village',snow:['#f7e9d9','#fff7ed','#e9d6c6'],track:['#9c8584','#dac0b0','#c3a59c','#9c8584'],water:['#346b88','#66a7ba','#367e9d','#235a7c'],accent:'#a74445',pattern:'SSPSRS PSES RSP SRSPS'.replace(/ /g,'')},
 {name:'Frozen Lake',snow:['#c9e4f3','#effbff','#b7d9eb'],track:['#84adc5','#b5d9e9','#a2cadf','#789db9'],water:['#184c80','#419fc8','#226caa','#154576'],accent:'#408abc',pattern:'SSRSRPSRSRSPSRSRPS'},
 {name:'Candy Cane Canyon',snow:['#f5dce3','#fff1f5','#eac8d8'],track:['#ad778e','#e5afbf','#cf95ac','#9c7087'],water:['#604879','#a47ba9','#786199','#493f70'],accent:'#bd4165',pattern:'SSBSPRSBSERSPSBRS S'.replace(/ /g,'')},
 {name:'Avalanche Pass',snow:['#b9cadb','#e2eaf4','#91acc5'],track:['#76899f','#c0ccda','#9aaec4','#647c99'],water:['#1b4b6e','#367e9b','#2a6488','#143d61'],accent:'#576b9a',pattern:'SSBSRBSBSESRSBRSBS'},
 {name:'Northern Lights',snow:['#a9d6d8','#e2f7ee','#8bbbc9'],track:['#517b93','#99b9c8','#719caf','#426e89'],water:['#164666','#2f8c91','#25648b','#142c56'],accent:'#3b968d',pattern:'SSPSRBS E S R S B S E S R B S'.replace(/ /g,'')}
];
function stageIndex(row){return Math.max(0,Math.floor((row-2)/ZONE_LENGTH))}
function zoneFor(row){return ZONES[stageIndex(row)%ZONES.length]}
function stageSlot(row){return Math.max(0,(row-2)%ZONE_LENGTH)}
// Difficulty is independent of the scenery cycle. Each new zone retains or
// increases its hazard density, even after the six visual themes repeat.
const CROSSING_PATTERNS=["SSSSPSRSPSRSPSRSPS","SSPSRSPRSESRSPSRPS","SSPRSRPSESRRSBSPRS","SSRPRSBRSEPSRRSBRS","SSRRPSBRPSEBSRRSBS","SSRRBSBRPSEBRSRRBS","SSRRBSBRESRBRSERBS"];
function difficultyFor(row){return Math.min(8,stageIndex(row)+stageSlot(row)/ZONE_LENGTH)}
function laneCode(row){
 const stage=stageIndex(row),slot=stageSlot(row);
 return row<=5?'S':CROSSING_PATTERNS[Math.min(stage,CROSSING_PATTERNS.length-1)][slot]||'S';
}
function riverSettings(d){
 // Three separated floes throughout: adding a fourth used to fill almost
 // the entire loop with overlapping ice and make later crossings easier.
 const minWidth=Math.max(1.48,3.15-.209*d);
 return {count:3,minWidth,maxWidth:minWidth+.30,minSpeed:.47+d*.14,maxSpeed:.59+d*.14};
}
function makeLane(row){
 const stage=stageIndex(row),slot=stageSlot(row),difficulty=difficultyFor(row);
 let code=laneCode(row);
 // Variation affects the hazard type, not how many safe rows the player gets.
 if(stage>=3&&code==='P'&&rng()<.30)code='B';
 const type={S:'snow',P:'parade',R:'river',B:'parade',E:'express'}[code]||'snow';
 const dir=rng()<.5?-1:1;
 const lane={row,type,dir,objects:[],gift:-1,trees:[],detail:[],checkpoint:slot===0&&stage>0,zone:stage%ZONES.length};
 if(type==='parade'){
  const count=Math.min(5,2+Math.floor(difficulty*.48)+(difficulty>1&&rng()<.35?1:0));
  const speed=(.57+rng()*.31+difficulty*.20+(code==='B'?.32:0))*T*dir;
  const period=WRAP,offset=rng()*period;
  for(let i=0;i<count;i++)lane.objects.push({x:offset+i*period/count-48,speed,kind:code==='B'?'snowball':rng()<.45?'slime':rng()<.65?'ginger':'devil',phase:rng()*8});
 }else if(type==='river'){
  const {count,minWidth,maxWidth,minSpeed,maxSpeed}=riverSettings(difficulty);
  const speed=(minSpeed+rng()*(maxSpeed-minSpeed))*T*dir;
  const period=WRAP,offset=rng()*period;
  for(let i=0;i<count;i++)lane.objects.push({x:offset+i*period/count-48,speed,width:(minWidth+rng()*(maxWidth-minWidth))*T,phase:0});
 }else if(type==='express'){
  lane.period=Math.max(5.4,8.6-difficulty*.40);
  lane.offset=rng()*lane.period;lane.speed=150+difficulty*9;lane.width=110+difficulty*18;
 }else{
  for(let x=0;x<COLS;x++){
   if((x===0||x===COLS-1)&&row>5&&!lane.checkpoint&&rng()<.36)lane.trees.push(x);
   if(rng()<.12)lane.detail.push([x,rng()>.6?0:1]);
  }
  if(lane.checkpoint)lane.gift=MID;
  else if(row>5&&rng()<.52)lane.gift=1+Math.floor(rng()*(COLS-2));
 }
 return lane;
}
function expressState(lane,now=worldTime){
 const phase=((now+lane.offset)%lane.period+lane.period)%lane.period,warning=1.35;
 const duration=(W+lane.width+2*HERO_RADIUS)/lane.speed;
 const active=phase>=warning&&phase<warning+duration;
 const travel=(phase-warning)*lane.speed;
 return {warning:phase<warning,active,x:lane.dir>0?-lane.width-HERO_RADIUS+travel:W+HERO_RADIUS-travel,phase};
}
function hitExpress(lane){
 const s=expressState(lane);if(!s.active)return false;
 const px=(player.x+(player.floater||0)+.5)*T;
 return px>s.x-HERO_RADIUS&&px<s.x+lane.width+HERO_RADIUS;
}
function ensureRows(to){
 for(let i=Math.max(0,Math.floor(camera)-7);i<=to;i++)if(!lanes.has(i))lanes.set(i,makeLane(i));
 for(const row of lanes.keys())if(row<Math.max(0,Math.floor(camera)-7))lanes.delete(row);
}
function newRun(){
 rng=seeded(seed);
 lanes=new Map();maxRow=2;camera=0;camAim=0;worldTime=0;lastMove=0;storm=.55;collect=0;score=0;particles=[];pending=[];flash=0;defeat=null;$('shell').classList.remove('defeated');
 player={x:MID,row:2,fromX:MID,fromRow:2,hop:0,dir:'up'};
 ensureRows(ROWS+8);for(let i=0;i<4;i++)lanes.get(i).trees=[];
 mode='playing';toggle('startOverlay',false);toggle('overOverlay',false);toggle('pauseOverlay',false);
 $('distance').textContent=Math.max(0,maxRow-2);$('presents').textContent=collect;
 updateHud();blip(620,.11);buzz(8);
}
function toggle(id,on){$(id).classList.toggle('show',on);$(id).setAttribute('aria-hidden',on?'false':'true')}
function updateHud(){score=Math.max(0,maxRow-2)+collect*15}
function toast(t){toastMsg=t;toastUntil=worldTime+1.05;$('toast').textContent=t;$('toast').classList.add('show')}
function move(dir){
 if(!['up','left','right'].includes(dir))return;
 if(mode!=='playing'||player.hop>0){if(mode==='playing'&&pending.length===0)pending.push(dir);return}
 const d={up:[0,1],left:[-1,0],right:[1,0]}[dir];
 if(!d)return;
 const x=player.x+d[0],row=player.row+d[1];
 if(x<0||x>=COLS||row<0)return;
 const lane=lanes.get(row);
 if(lane&&lane.trees.includes(x))return;
 player.fromX=player.x;player.fromRow=player.row;player.x=x;player.row=row;player.hop=.16;player.dir=dir;
 lastMove=worldTime;
 if(row>maxRow){const oldStage=stageIndex(maxRow);maxRow=row;camAim=Math.max(camAim,maxRow-4.5);ensureRows(maxRow+ROWS+5);updateHud();if(stageIndex(row)>oldStage){toast(zoneFor(row).name.toUpperCase()+' · STAGE '+(stageIndex(row)+1));blip(780,.18,'sine',.035);buzz([12,30,12])}}
 blip(290+(row%5)*20,.045,'triangle',.012);
}
function entityX(o,now){const period=WRAP,dist=((o.x+o.speed*now+48)%period+period)%period;return dist-48}
// Use the exact pixel footprint drawn for a floe, including its visible edges.
// The entire snowy top is landable; the subtle rim is decoration, not a hazard.
function floeBounds(o,shift=0){
 const left=Math.round(entityX(o,worldTime)+shift);
 return {left,right:left+Math.ceil(o.width)};
}
function platformAt(lane,x){
 for(const o of lane.objects){
  for(const shift of [-WRAP,0,WRAP]){
   const {left,right}=floeBounds(o,shift);
   if(x>=left&&x<=right)return o;
  }
 }return null;
}
function makeBurst(){}
function death(reason,kind='monster'){
 if(mode!=='playing')return;
 const cx=(player.x+(player.floater||0)+.5)*T,cy=worldY(player.row)+T/2;
 defeat={kind,reason,cx,cy,elapsed:0,duration:DEATH_DURATION[kind]||1.2,dir:player.dir};
 mode='dying';pending.length=0;player.hop=0;flash=kind==='monster'?.45:.12;
 $('shell').classList.add('defeated');
 makeBurst(cx,cy,kind);
 if(kind==='water'){blip(270,.24,'sine',.04);buzz([18,45,25])}
 else if(kind==='storm'){blip(205,.35,'sawtooth',.025);buzz([30,40,60])}
 else {blip(135,.23,'square',.04);buzz([25,50,65])}
 if(score>best){best=score;try{localStorage.setItem(key,String(best))}catch(e){}$('overKicker').textContent='NEW PERSONAL BEST!'}
 else $('overKicker').textContent='RUN OVER';
 $('best').textContent=best;$('startBest').textContent=best;$('total').textContent=score;
 $('endSteps').textContent=Math.max(0,maxRow-2);$('endPresents').textContent=collect;$('endBest').textContent=best;
 $('overReason').textContent=reason;
}
function getWorldX(){return player.fromX+(player.x-player.fromX)*(1-player.hop/.16)}
function getWorldRow(){return player.fromRow+(player.row-player.fromRow)*(1-player.hop/.16)}
function tick(dt){
 if(flash>0)flash=Math.max(0,flash-dt*2);
 if(mode==='dying'){
  defeat.elapsed=Math.min(defeat.duration,defeat.elapsed+dt);
  advanceParticles(dt);
  if(defeat.elapsed>=defeat.duration){mode='over';toggle('overOverlay',true)}


  return;
 }
 if(mode!=='playing')return;
 worldTime+=dt;
 if(player.hop>0){player.hop=Math.max(0,player.hop-dt);if(player.hop===0){onLanding();if(pending.length&&mode==='playing'){const d=pending.shift();move(d)}}}
 if(mode!=='playing')return;
 if(player.hop===0){
  const lane=lanes.get(player.row);
  if(lane&&lane.type==='river'){
   const plat=platformAt(lane,(player.x+(player.floater||0)+.5)*T);
   if(!plat){death('You slipped into the icy water.','water');return}
   if(!Number.isFinite(player.floater))player.floater=0;
   player.floater+=plat.speed*dt/T;
   if(Math.abs(player.floater)>.48){
    const dx=Math.sign(player.floater);
    player.floater-=dx;player.x+=dx;player.fromX=player.x;
    if(player.x+(player.floater||0)<-.3||player.x+(player.floater||0)>COLS-.7){death('The drifting ice carried you away.','water');return}
   }
  }else{player.floater=0}
  if(lane&&lane.type==='parade'&&hitMonster(lane)){death(lane.objects[0]?.kind==='snowball'?'A rolling snowball knocked you out!':'A Christmas creature caught you!');return}
  if(lane&&lane.type==='express'&&hitExpress(lane)){death('The Christmas Express caught you!');return}
 }
 // Continuous treadmill: the camera advances even if the player waits or moves sideways.
 // A short opening grace period lets players get their bearings.
 if(worldTime>1.2&&!isDemo)camAim+=dt*(.50+difficultyFor(maxRow)*.085);
 camAim=Math.max(camAim,maxRow-4.5);
 camera+=(camAim-camera)*Math.min(1,dt*5.5);
 storm=camera+.55;
 if(getWorldRow()<=storm+.18){death('The snowstorm caught up!','storm');return}
 ensureRows(Math.ceil(camera)+ROWS+6);
 advanceParticles(dt);
 if(worldTime>toastUntil)$('toast').classList.remove('show');
}
function advanceParticles(dt){
 particles=particles.filter(p=>(p.life-=dt)>0);
 for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*40}
}
function monsterTouches(kind,monsterX,heroX){
 return Math.abs(monsterX-heroX)<HERO_RADIUS+(CREATURE_RADIUS[kind]||11);
}
function hitMonster(lane){
 const px=(player.x+(player.floater||0)+.5)*T;
 for(const o of lane.objects){
  const x=entityX(o,worldTime);
  for(const shift of [-WRAP,0,WRAP]){
   if(monsterTouches(o.kind,x+shift+16,px))return true;
  }
 }return false;
}
function onLanding(){
 const lane=lanes.get(player.row);player.fromX=player.x;player.fromRow=player.row;
 if(!lane)return;
 // Floe drift stops immediately when the character reaches dry ground.
 if(lane.type!=='river')player.floater=0;
 if(lane.type==='river'&&!platformAt(lane,(player.x+(player.floater||0)+.5)*T)){death('You missed the moving ice!','water');return}
 if(lane.type==='parade'&&hitMonster(lane)){death(lane.objects[0]?.kind==='snowball'?'A rolling snowball knocked you out!':'You bumped into a Christmas creature!');return}
 if(lane.type==='express'&&hitExpress(lane)){death('The Christmas Express caught you!');return}
 if(lane.type==='snow'&&lane.gift===player.x){
  lane.gift=-1;collect++;updateHud();blip(860,.13,'sine',.035);buzz(12);toast('+15 PRESENT!');
  
 }
}
function worldY(row){return H-T-(row-camera)*T}

newRun();
return{step(t,dir){if(dir)move(dir);tick(1/60)},finish(){if(mode==='playing')death('Time limit');mode='over';},get state(){return{mode,score,collect,maxRow,player,worldTime,lanes,camera,camAim};}};
}
export function verifyCrossingReplay(seed,trace,elapsed){
 if(!int(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='actions,ticks')throw Error('Invalid replay shape');
 const {ticks,actions}=trace;if(!int(ticks,1,MAX_TICKS)||!Array.isArray(actions)||actions.length>ticks||!Number.isFinite(elapsed)||ticks*1000/60>elapsed+250)throw Error('Invalid replay timing or limits');
 let prev=-1;for(const a of actions){if(!Array.isArray(a)||a.length!==2||!int(a[0],0,ticks-1)||a[0]<=prev||!['up','left','right'].includes(a[1]))throw Error('Invalid crossing action');prev=a[0];}
 const g=createCrossing(seed);let j=0;for(let t=0;t<ticks;t++){if(g.state.mode==='over')throw Error('Replay continued after terminal');let dir=null;if(j<actions.length&&actions[j][0]===t){if(g.state.mode!=='playing')throw Error('Action after death');dir=actions[j++][1]}g.step(t,dir);}
 if(ticks===MAX_TICKS&&g.state.mode!=='over')g.finish();const s=g.state;if(s.mode!=='over'||j!==actions.length||!int(s.score,0,1000000))throw Error('Incomplete crossing replay');
 return {version:VERSION,ticks,score:s.score,objective:Math.max(0,s.maxRow-2),eligible:s.maxRow>=10&&s.score>=10,terminal:s.mode};
}
