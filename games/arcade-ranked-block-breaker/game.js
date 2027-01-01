(function(){
'use strict';

const W=390,H=650,COLS=9,ROWS=12,BRICK_W=35,BRICK_H=16,GAP_X=4,GAP_Y=4,BRICK_X=21,BRICK_Y=96;
const canvas=document.getElementById('gameCanvas');
const ctx=canvas.getContext('2d');
const levelNameEl=document.getElementById('levelName');
const settingsSheet=document.getElementById('settingsSheet');
const howToSheet=document.getElementById('howToSheet');
const resultSheet=document.getElementById('resultSheet');
const soundState=document.getElementById('soundState');
const soundIcon=document.getElementById('soundIcon');
const soundCheck=document.getElementById('soundCheck');
const settingsHighScore=document.getElementById('settingsHighScore');
const powerToast=document.getElementById('powerToast');
const resultTitle=document.getElementById('resultTitle');
const resultKicker=document.getElementById('resultKicker');
const resultScore=document.getElementById('resultScore');
const resultBest=document.getElementById('resultBest');
const resultMessage=document.getElementById('resultMessage');

const ASSET={
  iceClean:'../assets/gamebox/kenney/2d/Physics Assets/Glass elements/elementGlass013.png',
  iceCracked:'../assets/gamebox/kenney/2d/Physics Assets/Glass elements/elementGlass048.png',
  explosive:'../assets/gamebox/kenney/2d/Brick Pack/Double/Special/extra_crate_explosive.png',
  powerBrick:'../assets/gamebox/kenney/2d/Brick Pack/Double/Special/extra_box_exclamation.png',
  ball:'../assets/gamebox/kenney/2d/Rolling Ball Assets/Retina/ball_blue_large.png',
  star:'../assets/gamebox/kenney/2d/Rolling Ball Assets/Retina/star.png',
  particle0:'../assets/gamebox/kenney/2d/Rolling Ball Assets/Retina/particle_0.png',
  particle1:'../assets/gamebox/kenney/2d/Rolling Ball Assets/Retina/particle_1.png',
  particle2:'../assets/gamebox/kenney/2d/Rolling Ball Assets/Retina/particle_2.png',
  particle3:'../assets/gamebox/kenney/2d/Rolling Ball Assets/Retina/particle_3.png',
  paddle:'../assets/gamebox/kenney/ui/UI Pack/Grey/Double/button_rectangle_depth_gradient.png',
  wood:'../assets/gamebox/kenney/2d/Retro Textures Fantasy/floor_wood_planks_wide.png',
  treeSnow:'../assets/gamebox/kenney/2d/Background Elements Remastered/treePineSnow.png',
  holidayCluster:'../shared/arcade-all-season/parcel.svg',
  giftRed:'../shared/arcade-all-season/crystal-red.svg',
  giftGreen:'../shared/arcade-all-season/crystal-green.svg',
  giftBlue:'../shared/arcade-all-season/crystal-blue.svg',
  giftYellow:'../shared/arcade-all-season/crystal-yellow.svg',
  giftOrange:'../shared/arcade-all-season/crystal-orange.svg',
  giftIce:'../shared/arcade-all-season/crystal-purple.svg',
  baublesBlue:'../shared/arcade-all-season/crystal-blue.svg',
  baubleIce:'../shared/arcade-all-season/crystal-blue.svg',
  larger:'../shared/arcade-all-season/crystal-green.svg',
  smaller:'../shared/arcade-all-season/crystal-purple.svg',
  fast:'../shared/arcade-all-season/crystal-yellow.svg',
  plus:'../shared/arcade-all-season/crystal-blue.svg',
  power:'../shared/arcade-all-season/crystal-orange.svg',
  target:'../assets/gamebox/kenney/icons/Game Icons/White/2x/target.png'
};
const img={};
const POWER={
  multi:{label:'MULTIBALL',pickup:'baublesBlue',icon:null},
  wide:{label:'WIDE PADDLE',pickup:'giftGreen',icon:'larger'},
  slow:{label:'SLOW BALL',pickup:'baubleIce',icon:'smaller'},
  boost:{label:'X2 POINTS · +22% SPEED',pickup:'giftYellow',icon:'fast'},
  life:{label:'EXTRA LIFE',pickup:'giftRed',icon:'plus'},
  fire:{label:'FIREBALL',pickup:'giftOrange',icon:'power'},
  laser:{label:'LASER',pickup:'giftBlue',icon:'snowShot'},
  catch:{label:'CATCH',pickup:'giftIce',icon:'target'}
};
// V15: one collectible at a time, earned through direct ball play.
const POWER_BALANCE=Object.freeze({chance:.045,rally:16,earlyCooldown:5500,lateCooldown:7500,fireHits:6,fireMs:6000,maxBalls:3,maxLives:5,maxTimed:2,blastRadius:46,laserInterval:650});
const POWER_WEIGHT={multi:13,wide:19,slow:15,boost:14,life:7,fire:7,laser:9,catch:16};
const COLORS=['blue','green','red','yellow'];

const LEVEL_ART=window.BLOCK_BREAKER_LEVEL_ART||[];
const LEVELS=LEVEL_ART.map(function(a){
  return {name:a.name,pattern:a.key,speed:a.speed,armor:a.armor,solid:a.solid,bombs:a.bombs,powers:a.powers};
});

let assetsReady=false,audioCtx=null,sound=true,paused=true,pausedAt=0,lastTime=0;
/* Ranked audio preferences are independent; preserve legacy effects when standalone. */
const eaSfxEnabled=()=>window.ElfArcadeSound?.enabled('sfx')??sound;
let eaAudioMaster=null;
function eaMusicSync(){const api=window.ElfArcadeSound;if(!api)return;const active=!!(started&&!submitted&&!paused&&!eaHelpPaused&&!restoring&&!hiddenHold&&!boundaryPending),threat=Math.max(0,Math.min(1,Math.floor((levelIndex/Math.max(1,LEVELS.length-1))*10)/10));api.musicUpdate({active,threat});}
function eaSoundGain(p){if(eaAudioMaster)eaAudioMaster.gain.value=p.sfx?1:0;}

const MAX_RANKED_TICKS=432000,CONTROL_ALPHABET="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
let challenge=null,started=false,submitted=false,tick=0,simMs=0,accumulator=0,actions=[],controls="",rankingExpired=false,rankedScore=null,pendingX=-1,pendingLaunch=0,mask=0,lastMask=0,randomGame=seeded(1),savedResume=null,restoring=false,checkpointAt=0,hiddenHold=false;
const endurance=()=>challenge?.version==="block-breaker-replay-v2",scoreForRank=()=>rankingExpired?rankedScore:score;
let levelBaseRaw=0;let state='ready',levelIndex=0,score=0,highScore=readHighScore(),lives=3,combo=0,comboBest=0;
let boundaryPending=false,cashoutPending=false,continuedLevel=0;
const boundaryEl=id=>document.getElementById(id);
let bricks=[],balls=[],powerups=[],particles=[],lasers=[];
let brickGrid=Array.from({length:ROWS},function(){return Array(COLS).fill(null);});
let breakableRemaining=0;
let pointerId=null,keyLeft=false,keyRight=false,lastLaserShot=0,levelTransitionAt=0,message='',messageUntil=0,toastTimer=0;
let speedFactorApplied=1,fireHits=0,nextPowerAt=0,rallyBreaks=0,laserSide=1;
let pendingGifts=[];
const iceSpriteCache=new Map();
const snowballSpriteCache=new Map();
let backgroundCache=null,backgroundLevel=-1;
const visualBursts=[];
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const paddle={x:W/2,y:602,baseWidth:82,height:18,vx:0,lastX:W/2};
const effects={wide:0,slow:0,boost:0,fire:0,laser:0,catch:0};
let woodPattern=null;

function readHighScore(){
  try{return Math.max(0,Number(localStorage.getItem('gamebox-arcade-block-breaker-12-high-raw'))||0);}catch(_){return 0;}
}
function saveHighScore(){
  const value=scoreForRank();if(value<=highScore)return;
  highScore=value;
  try{localStorage.setItem('gamebox-arcade-block-breaker-12-high-raw',String(highScore));}catch(_){}
  settingsHighScore.textContent=String((window.elfArcadeDisplayPoints?.(highScore)??(highScore)));
}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function lerp(a,b,t){return a+(b-a)*t;}
function roundRectPath(c,x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
}
function makeSurface(w,h){
  const canvas=document.createElement('canvas');
  const scale=2;
  canvas.width=Math.max(1,Math.ceil(w*scale));
  canvas.height=Math.max(1,Math.ceil(h*scale));
  const c=canvas.getContext('2d');
  c.scale(scale,scale);
  c.imageSmoothingEnabled=true;
  return {canvas:canvas,ctx:c,scale:scale};
}
function getSnowballSprite(r){
  const key=(Math.round(r*10)/10).toFixed(1);
  if(snowballSpriteCache.has(key))return snowballSpriteCache.get(key);
  const pad=Math.max(3,r*.7),size=r*2+pad*2,s=makeSurface(size,size),c=s.ctx,cx=size/2,cy=size/2;
  c.save();c.translate(cx,cy);
  c.shadowColor='rgba(12,30,42,.36)';c.shadowBlur=Math.max(2,r*.45);c.shadowOffsetY=Math.max(1,r*.18);
  const g=c.createRadialGradient(-r*.34,-r*.38,r*.08,0,0,r*1.05);
  g.addColorStop(0,'#ffffff');g.addColorStop(.48,'#effbff');g.addColorStop(.78,'#cce9f8');g.addColorStop(1,'#7aafce');
  c.fillStyle=g;c.beginPath();
  const bumps=32;
  for(let i=0;i<=bumps;i++){
    const a=(i/bumps)*Math.PI*2,jitter=1;
    const px=Math.cos(a)*r*jitter,py=Math.sin(a)*r*jitter;
    if(i===0)c.moveTo(px,py);else c.lineTo(px,py);
  }
  c.closePath();c.fill();c.shadowBlur=0;c.shadowOffsetY=0;
  c.strokeStyle='rgba(68,129,163,.85)';c.lineWidth=Math.max(.7,r*.1);c.stroke();
  c.fillStyle='rgba(255,255,255,.78)';c.beginPath();c.arc(-r*.3,-r*.32,r*.2,0,Math.PI*2);c.fill();
  c.fillStyle='rgba(150,181,198,.34)';
  [[.33,.14,.09],[-.18,.34,.07],[.05,-.18,.06]].forEach(function(p){c.beginPath();c.arc(r*p[0],r*p[1],Math.max(.7,r*p[2]),0,Math.PI*2);c.fill();});
  c.restore();
  const sprite={canvas:s.canvas,size:size};
  snowballSpriteCache.set(key,sprite);
  return sprite;
}
function drawSnowball(x,y,r,alpha){
  const sprite=getSnowballSprite(r);
  ctx.save();ctx.globalAlpha=alpha===undefined?1:alpha;
  ctx.drawImage(sprite.canvas,x-sprite.size/2,y-sprite.size/2,sprite.size,sprite.size);
  ctx.restore();
}
function drawSnowShot(x,y,r){drawSnowball(x,y,r===undefined?4:r,1);}
function seeded(seed){
  let a=seed>>>0;
  return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
}
function loadAssets(){
  return Promise.all(Object.keys(ASSET).map(function(key){
    return new Promise(function(resolve){
      const im=new Image();img[key]=im;im.onload=resolve;im.onerror=resolve;im.src=ASSET[key];
    });
  })).then(function(){
    iceSpriteCache.clear();
    backgroundCache=null;
  });
}
function drawImg(key,x,y,w,h,alpha){
  const im=img[key];
  if(!im||!im.complete||!im.naturalWidth)return false;
  if(alpha!==undefined){ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(im,x,y,w,h);ctx.restore();}
  else ctx.drawImage(im,x,y,w,h);
  return true;
}
function ensureAudio(){
  if(restoring||!eaSfxEnabled())return;
  try{
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    if(!eaAudioMaster){eaAudioMaster=audioCtx.createGain();eaAudioMaster.gain.value=1;eaAudioMaster.connect(audioCtx.destination);}
    if(audioCtx.state==='suspended')audioCtx.resume();
  }catch(_){}
}
function tone(freq,dur,type,vol,endFreq){
  if(restoring||!eaSfxEnabled())return;
  ensureAudio();
  if(!audioCtx)return;
  try{
    const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime;
    o.type=type||'sine';o.frequency.setValueAtTime(freq,t);
    if(endFreq)o.frequency.exponentialRampToValueAtTime(endFreq,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol||.035,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(eaAudioMaster);o.start(t);o.stop(t+dur+.01);
  }catch(_){}
}
function buzz(){
  if(restoring||!eaSfxEnabled())return;
  ensureAudio();
  if(!audioCtx)return;
  try{
    const len=Math.floor(audioCtx.sampleRate*.11),buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
    const s=audioCtx.createBufferSource(),g=audioCtx.createGain();s.buffer=buf;g.gain.value=.035;s.connect(g);g.connect(eaAudioMaster);s.start();
  }catch(_){}
}
function vibrate(pattern){try{if(!restoring&&navigator.vibrate)navigator.vibrate(pattern);}catch(_){}}

const PATTERN_MASKS={};
LEVEL_ART.forEach(function(a){PATTERN_MASKS[a.key]=a.rows;});
const COLOR_CODE={R:'red',G:'green',Y:'yellow',W:'white',B:'blue',O:'orange',K:'black',N:'skin',P:'pink'};
function makePattern(type){
  const rows=PATTERN_MASKS[type]||PATTERN_MASKS[LEVEL_ART[0].key];
  return rows.map(function(row){
    return row.split('').map(function(ch){return ch==='.'?null:{color:COLOR_CODE[ch]||'blue'};});
  });
}
function shuffledIndices(n,seed){
  const a=[];for(let i=0;i<n;i++)a.push(i);
  const rnd=seeded(seed);
  for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}
  return a;
}
function buildLevel(index){
  const cfg=LEVELS[index],matrix=makePattern(cfg.pattern),list=[];
  const grid=Array.from({length:ROWS},function(){return Array(COLS).fill(null);});
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
    const cell=matrix[r][c];if(!cell)continue;
    const color=cell.color||COLORS[(r+c+index)%COLORS.length];
    const brick={r:r,c:c,x:BRICK_X+c*(BRICK_W+GAP_X),y:BRICK_Y+r*(BRICK_H+GAP_Y),w:BRICK_W,h:BRICK_H,kind:'normal',color:color,hp:1,maxHp:1,alive:true,unbreakable:false};
    list.push(brick);grid[r][c]=brick;
  }
  const order=shuffledIndices(list.length,9137+index*971);
  let cursor=0;
  function apply(count,kind){
    let done=0,guard=0;
    while(done<count&&guard<order.length*3){
      const b=list[order[cursor%order.length]];cursor++;guard++;
      if(!b||b.kind!=='normal')continue;
      if(kind==='armor'){b.kind='armor';b.hp=2;b.maxHp=2;}
      else if(kind==='solid'){b.kind='solid';b.unbreakable=true;b.hp=999;b.maxHp=999;}
      else if(kind==='explosive'){b.kind='explosive';}
      else if(kind==='power'){b.kind='power';}
      done++;
    }
  }
  // Solid blocks are placed on the top outside edges, never in the lower escape lanes.
  // The rest retain seeded authored special-brick placement.
  const solids=list.slice().sort((a,b)=>a.r-b.r||Math.abs(b.c-(COLS-1)/2)-Math.abs(a.c-(COLS-1)/2)||a.c-b.c).slice(0,cfg.solid);
  for(const b of solids){b.kind='solid';b.unbreakable=true;b.hp=999;b.maxHp=999;}
  apply(cfg.armor,'armor');apply(cfg.bombs,'explosive');apply(cfg.powers,'power');
  brickGrid=grid;
  breakableRemaining=list.reduce(function(n,b){return n+(b.unbreakable?0:1);},0);
  return list;
}
function nearbyBricks(x,y,radius){
  const cellW=BRICK_W+GAP_X,cellH=BRICK_H+GAP_Y;
  const c0=clamp(Math.floor((x-radius-BRICK_X)/cellW)-1,0,COLS-1);
  const c1=clamp(Math.floor((x+radius-BRICK_X)/cellW)+1,0,COLS-1);
  const r0=clamp(Math.floor((y-radius-BRICK_Y)/cellH)-1,0,ROWS-1);
  const r1=clamp(Math.floor((y+radius-BRICK_Y)/cellH)+1,0,ROWS-1);
  const out=[];
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
    const b=brickGrid[r]&&brickGrid[r][c];
    if(b&&b.alive)out.push(b);
  }
  return out;
}

function currentPaddleWidth(now){return paddle.baseWidth+(now<effects.wide?38:0);}
function effectSpeedFactor(now){
  let f=1;if(now<effects.boost)f*=1.22;if(now<effects.slow)f*=.80;return f;
}
function currentTargetSpeed(ball,now){return ball.baseSpeed*effectSpeedFactor(now);}
function rescaleBall(ball,now){
  if(ball.stuck)return;
  const m=Math.hypot(ball.vx,ball.vy)||1,s=currentTargetSpeed(ball,now);ball.vx=ball.vx/m*s;ball.vy=ball.vy/m*s;
}
function syncSpeedEffects(now){
  const f=effectSpeedFactor(now);
  if(Math.abs(f-speedFactorApplied)<.001)return;
  speedFactorApplied=f;balls.forEach(function(b){rescaleBall(b,now);});
}
function makeBall(x,y,angle,stuck){
  const cfg=LEVELS[levelIndex],speed=cfg.speed;
  return {x:x,y:y,r:9,vx:Math.sin(angle||0)*speed,vy:-Math.cos(angle||0)*speed,baseSpeed:speed,stuck:!!stuck,stuckOffset:0,trail:[]};
}
function launchPrompt(releasing){return matchMedia('(hover:none),(pointer:coarse)').matches?(releasing?'TAP GO TO RELEASE':'TAP GO TO LAUNCH'):(releasing?'SPACE TO RELEASE':'SPACE TO LAUNCH');}
function resetServe(){
  balls=[makeBall(paddle.x,paddle.y-14,0,true)];balls[0].stuckOffset=0;state='ready';combo=0;
  message=launchPrompt(false);messageUntil=Infinity;
}
function launchStuck(){
  const stuck=balls.filter(function(b){return b.stuck;});
  if(!stuck.length)return;
  ensureAudio();
  stuck.forEach(function(b,i){
    const angle=((i-(stuck.length-1)/2)*.18)+(randomGame()-.5)*.08;
    b.stuck=false;b.vx=Math.sin(angle)*b.baseSpeed;b.vy=-Math.cos(angle)*b.baseSpeed;rescaleBall(b,simMs);
  });
  state='playing';message='';messageUntil=0;tone(520,.08,'sine',.035,700);
}
function newRun(){
  score=0;lives=3;combo=0;comboBest=0;levelIndex=0;powerups=[];particles=[];lasers=[];visualBursts.length=0;
  Object.keys(effects).forEach(function(k){effects[k]=0;});speedFactorApplied=1;
  paddle.x=W/2;paddle.lastX=paddle.x;paddle.vx=0;
  loadCurrentLevel(true);
}
function loadCurrentLevel(first){
  levelBaseRaw=score;
  clearTimeout(toastTimer);powerToast.classList.remove('show');
  const cfg=LEVELS[levelIndex];visualBursts.length=0;bricks=buildLevel(levelIndex);levelNameEl.textContent=cfg.name;
  powerups=[];lasers=[];pendingGifts=[];fireHits=0;rallyBreaks=0;nextPowerAt=simMs+2500;lastLaserShot=0;laserSide=1;Object.keys(effects).forEach(function(k){effects[k]=0;});speedFactorApplied=1;
  resetServe();
  message=(first?'LEVEL 1 · ':'LEVEL '+(levelIndex+1)+' · ')+cfg.name;messageUntil=simMs+1300;
}
function nextLevel(){
  levelIndex++;
  if(levelIndex>=LEVELS.length){finishRun(true);return;}
  loadCurrentLevel(false);
  state='ready';
}
function scoreForBrick(b,now){
  const base=b.kind==='armor'?220:b.kind==='explosive'?180:b.kind==='power'?160:100;
  const comboMul=1+Math.min(2,Math.floor(combo/5)*.25);
  const boost=now<effects.boost?2:1;
  return Math.round(base*comboMul*boost);
}
function addScore(v){score+=Math.round(v*3/5);if(score>highScore)saveHighScore();}
function showToast(text){
  clearTimeout(toastTimer);powerToast.textContent=text;powerToast.classList.add('show');
  toastTimer=setTimeout(function(){powerToast.classList.remove('show');},1150);
}
function spawnParticles(x,y,count){
  const rnd=Math.random;
  if(particles.length>140)particles.splice(0,particles.length-140);
  for(let i=0;i<count;i++){
    const a=rnd()*Math.PI*2,s=35+rnd()*115;
    particles.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.42+rnd()*.38,max:.8,size:5+rnd()*7,img:'particle'+Math.floor(rnd()*4)});
  }
}
function offensiveActive(now){return (now<effects.fire&&fireHits>0)||now<effects.laser;}
function giftCooldown(){return Math.round(POWER_BALANCE.earlyCooldown+(POWER_BALANCE.lateCooldown-POWER_BALANCE.earlyCooldown)*levelIndex/Math.max(1,LEVELS.length-1));}
function choosePower(now){
  const choices=Object.keys(POWER_WEIGHT).filter(k=>{
    if(k==='life')return lives<POWER_BALANCE.maxLives;
    if(k==='multi')return balls.length<POWER_BALANCE.maxBalls;
    if(k==='fire'||k==='laser')return !offensiveActive(now);
    return !(now<effects[k]);
  });
  if(!choices.length)return 'wide';
  let roll=randomGame()*choices.reduce((n,k)=>n+POWER_WEIGHT[k],0);
  for(const k of choices){roll-=POWER_WEIGHT[k];if(roll<0)return k;}
  return choices[choices.length-1];
}
function canReleaseGift(now){
  return state==='playing'&&powerups.length===0&&now>=nextPowerAt&&!offensiveActive(now)&&breakableRemaining>0;
}
function spawnGift(pos,now){
  const type=choosePower(now),y=pos.y,vy=144+Math.min(25,levelIndex*2)+randomGame()*12;
  // A visible diagonal drift creates a real choice: chase the gift or guard the ball.
  const landIn=Math.max(.4,(paddle.y-y)/vy);
  const left=clamp(pos.x-85-randomGame()*55,18,W-18);
  const right=clamp(pos.x+85+randomGame()*55,18,W-18);
  const target=Math.abs(left-paddle.x)>Math.abs(right-paddle.x)?left:right;
  const vx=clamp((target-pos.x)/landIn,-52,52);
  powerups.push({type,x:pos.x,y,vy,vx,size:30,spin:randomGame()*6.28,phase:randomGame()*6.28});
  rallyBreaks=0;
}
function releaseQueuedGift(now){
  if(pendingGifts.length&&canReleaseGift(now))spawnGift(pendingGifts.shift(),now);
}
function maybeDropPower(b,now,source){
  // A normal direct ball hit is the only way to earn gifts. A blast, fireball
  // or snow shot never creates another gift, including marked power ice.
  if(source!=='ball'||offensiveActive(now))return;
  const pos={x:b.x+b.w/2,y:b.y+b.h/2};
  if(b.kind==='power'){
    if(canReleaseGift(now)&&!pendingGifts.length)spawnGift(pos,now);
    else pendingGifts.push(pos);
    return;
  }
  rallyBreaks=Math.min(POWER_BALANCE.rally,rallyBreaks+1);
  if(pendingGifts.length||!canReleaseGift(now))return;
  if(rallyBreaks>=POWER_BALANCE.rally||randomGame()<POWER_BALANCE.chance)spawnGift(pos,now);
}
function destroyBrick(b,now,source){
  if(!b.alive||b.unbreakable)return;
  b.alive=false;breakableRemaining=Math.max(0,breakableRemaining-1);combo++;comboBest=Math.max(comboBest,combo);addScore(scoreForBrick(b,now));
  spawnParticles(b.x+b.w/2,b.y+b.h/2,b.kind==='explosive'?14:6);
  maybeDropPower(b,now,source);
  if(b.kind==='explosive'&&source!=='blast')triggerExplosion(b,now);
  tone(520+Math.min(360,combo*8),.045,'square',.018);
  if(breakableRemaining===0&&state!=='levelClear'){
    state='levelClear';levelTransitionAt=now+1300;message='LEVEL CLEAR';messageUntil=levelTransitionAt;addScore(500+(levelIndex+1)*100);tone(740,.22,'sine',.05,1120);vibrate([14,35,22]);
  }
}
function triggerExplosion(source,now){
  buzz();vibrate(18);
  const sx=source.x+source.w/2,sy=source.y+source.h/2;
  if(visualBursts.length<24)visualBursts.push({x:sx,y:sy,at:now});
  bricks.forEach(function(b){
    if(!b.alive||b.unbreakable||b===source)return;
    const dx=(b.x+b.w/2)-sx,dy=(b.y+b.h/2)-sy;
    if(Math.hypot(dx,dy)<=POWER_BALANCE.blastRadius)hitBrick(b,now,false,'blast');
  });
}
function hitBrick(b,now,fire,source='ball'){
  if(!b.alive)return;
  if(b.unbreakable){tone(210,.04,'square',.012);return;}
  // Reinforced ice still needs two hits, even with an offensive upgrade.
  b.hp--;
  if(b.hp<=0)destroyBrick(b,now,fire?'fire':source);
  else{addScore(45*(now<effects.boost?2:1));spawnParticles(b.x+b.w/2,b.y+b.h/2,3);tone(360,.045,'square',.015);}
}
function splitBalls(now){
  const originals=balls.filter(function(b){return !b.stuck;});
  if(!originals.length){if(balls.some(b=>b.stuck)){launchStuck();return splitBalls(now);}return;}
  const fresh=[];
  originals.forEach(function(b){
    if(balls.length+fresh.length>=POWER_BALANCE.maxBalls)return;
    const speed=currentTargetSpeed(b,now),baseAngle=Math.atan2(b.vx,-b.vy);
    [-.34,.34].forEach(function(delta){
      if(balls.length+fresh.length>=POWER_BALANCE.maxBalls)return;
      const ang=baseAngle+delta;
      fresh.push({x:b.x,y:b.y,r:b.r,vx:Math.sin(ang)*speed,vy:-Math.cos(ang)*speed,baseSpeed:b.baseSpeed,stuck:false,stuckOffset:0,trail:[]});
    });
  });
  balls=balls.concat(fresh);tone(720,.13,'sine',.045,1040);vibrate(12);
}
function applyPower(type,now){
  const def=POWER[type];if(!def)return;
  if(type==='multi')splitBalls(now);
  else if(type==='life'){lives=Math.min(POWER_BALANCE.maxLives,lives+1);tone(940,.18,'sine',.05,1250);}
  else{
    const durations={wide:8500,slow:6500,boost:6500,fire:POWER_BALANCE.fireMs,laser:6000,catch:6500};
    // Related powers replace one another. Repeats refresh, never add time.
    if(type==='fire'){effects.laser=0;lasers=[];fireHits=POWER_BALANCE.fireHits;}
    if(type==='laser'){effects.fire=0;fireHits=0;lastLaserShot=now-POWER_BALANCE.laserInterval;}
    if(type==='slow')effects.boost=0;
    if(type==='boost')effects.slow=0;
    const other=Object.keys(effects).filter(k=>k!==type&&now<effects[k]).sort((a,b)=>effects[a]-effects[b]);
    while(other.length>=POWER_BALANCE.maxTimed){const expired=other.shift();effects[expired]=0;if(expired==='fire')fireHits=0;if(expired==='laser')lasers=[];}
    effects[type]=now+durations[type];
    syncSpeedEffects(now);
    tone(760,.12,'sine',.04,980);
  }
  showToast(type==='fire'?'FIREBALL · '+POWER_BALANCE.fireHits+' HITS':def.label);vibrate(10);
}
function updatePaddle(dt,now){
  const before=paddle.x;
  const keyboard=(keyRight?1:0)-(keyLeft?1:0);
  if(keyboard)paddle.x+=keyboard*330*dt;
  const pw=currentPaddleWidth(now);paddle.x=clamp(paddle.x,pw/2+7,W-pw/2-7);
  paddle.vx=(paddle.x-before)/Math.max(dt,.001);paddle.lastX=before;
  balls.forEach(function(b){if(b.stuck){b.x=clamp(paddle.x+b.stuckOffset,pw/2?10:10,W-10);b.y=paddle.y-b.r-3;}});
}
function circleRectHit(b,r){
  const nx=clamp(b.x,r.x,r.x+r.w),ny=clamp(b.y,r.y,r.y+r.h),dx=b.x-nx,dy=b.y-ny;
  return dx*dx+dy*dy<=b.r*b.r;
}
function bounceFromRect(ball,r){
  const cx=clamp(ball.x,r.x,r.x+r.w),cy=clamp(ball.y,r.y,r.y+r.h);
  let dx=ball.x-cx,dy=ball.y-cy;
  if(Math.abs(dx)>Math.abs(dy)){ball.vx=dx<0?-Math.abs(ball.vx):Math.abs(ball.vx);ball.x+=dx<0?-1:1;}
  else{ball.vy=dy<0?-Math.abs(ball.vy):Math.abs(ball.vy);ball.y+=dy<0?-1:1;}
}
function paddleBounce(ball,now){
  const pw=currentPaddleWidth(now);
  if(ball.vy<=0)return;
  const rect={x:paddle.x-pw/2,y:paddle.y,w:pw,h:paddle.height};
  if(!circleRectHit(ball,rect))return;
  ball.y=paddle.y-ball.r-1;
  if(now<effects.catch){
    ball.stuck=true;ball.stuckOffset=clamp(ball.x-paddle.x,-pw*.4,pw*.4);ball.vx=0;ball.vy=0;message=launchPrompt(true);messageUntil=Infinity;
  }else{
    const hit=clamp((ball.x-paddle.x)/(pw/2),-.96,.96);
    const angle=hit*1.12;
    const speed=currentTargetSpeed(ball,now);
    ball.vx=Math.sin(angle)*speed+paddle.vx*.08;ball.vy=-Math.abs(Math.cos(angle)*speed);rescaleBall(ball,now);
  }
  combo=0;tone(430,.045,'sine',.02,540);
}
function updateBall(ball,dt,now){
  if(ball.stuck)return true;
  const speed=Math.hypot(ball.vx,ball.vy),steps=clamp(Math.ceil(speed*dt/(ball.r*.65)),1,8),step=dt/steps;
  for(let s=0;s<steps;s++){
    ball.x+=ball.vx*step;ball.y+=ball.vy*step;
    if(ball.x-ball.r<5){ball.x=5+ball.r;ball.vx=Math.abs(ball.vx);tone(250,.025,'sine',.008);}
    if(ball.x+ball.r>W-5){ball.x=W-5-ball.r;ball.vx=-Math.abs(ball.vx);tone(250,.025,'sine',.008);}
    if(ball.y-ball.r<58){ball.y=58+ball.r;ball.vy=Math.abs(ball.vy);tone(280,.025,'sine',.008);}
    paddleBounce(ball,now);
    const candidates=nearbyBricks(ball.x,ball.y,ball.r+3);
    for(let i=0;i<candidates.length;i++){
      const b=candidates[i];if(!circleRectHit(ball,b))continue;
      if(b.unbreakable){bounceFromRect(ball,b);hitBrick(b,now,false);break;}
      const fire=now<effects.fire&&fireHits>0;
      const pierce=fire&&b.hp===1;
      if(fire){fireHits--;if(fireHits===0)effects.fire=0;}
      hitBrick(b,now,fire);
      if(!pierce){bounceFromRect(ball,b);break;}
    }
    if(ball.y-ball.r>H+14)return false;
  }
  ball.trail.unshift({x:ball.x,y:ball.y});if(ball.trail.length>7)ball.trail.pop();
  return true;
}
function updatePowerups(dt,now){
  const pw=currentPaddleWidth(now),left=paddle.x-pw/2,right=paddle.x+pw/2;
  powerups=powerups.filter(function(p){
    p.y+=p.vy*dt;p.spin+=dt*3.2;
    p.x+=p.vx*dt;if(p.x<18||p.x>W-18){p.x=clamp(p.x,18,W-18);p.vx*=-1;}
    if(p.y+p.size/2>=paddle.y&&p.y-p.size/2<=paddle.y+paddle.height&&p.x>=left-5&&p.x<=right+5){
      applyPower(p.type,now);nextPowerAt=now+giftCooldown();return false;
    }
    if(p.y>=H+25){nextPowerAt=now+giftCooldown();return false;}
    return true;
  });
  releaseQueuedGift(now);
}
function fireLasers(now){
  if(now>=effects.laser||state!=='playing'||now-lastLaserShot<POWER_BALANCE.laserInterval)return;
  lastLaserShot=now;const pw=currentPaddleWidth(now);
  laserSide*=-1;
  lasers.push({x:paddle.x+laserSide*pw*.32,y:paddle.y-8,vy:-455,r:4.3});
  tone(560,.04,'sine',.012,430);
}
function updateLasers(dt,now){
  fireLasers(now);
  lasers=lasers.filter(function(l){
    l.y+=l.vy*dt;
    const candidates=nearbyBricks(l.x,l.y,l.r+2);
    for(let i=0;i<candidates.length;i++){
      const b=candidates[i],nx=clamp(l.x,b.x,b.x+b.w),ny=clamp(l.y,b.y,b.y+b.h),dx=l.x-nx,dy=l.y-ny;
      if(dx*dx+dy*dy<=l.r*l.r){hitBrick(b,now,false,'laser');spawnParticles(l.x,l.y,2);return false;}
    }
    return l.y>-12;
  });
}
function updateParticles(dt){
  particles=particles.filter(function(p){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;return p.life>0;});
}
function loseLife(now){
  lives--;combo=0;powerups=[];lasers=[];pendingGifts=[];fireHits=0;rallyBreaks=0;nextPowerAt=now+giftCooldown();Object.keys(effects).forEach(k=>effects[k]=0);speedFactorApplied=1;
  if(lives<=0){finishRun(false);return;}
  tone(230,.28,'sawtooth',.035,115);vibrate([25,40,25]);resetServe();message='LIFE LOST · '+lives+' LEFT';messageUntil=now+1100;
}
function finishRun(victory){
  state=victory?'victory':'gameOver';paused=true;saveHighScore();
  resultKicker.textContent=victory?'ALL 12 STAGES CLEARED':'RUN OVER';
  resultTitle.textContent=victory?'Game Complete!':'Game Over';
  resultScore.textContent=String((window.elfArcadeDisplayPoints?.(scoreForRank())??scoreForRank()));resultBest.textContent=String((window.elfArcadeDisplayPoints?.(highScore)??(highScore)));
  resultMessage.textContent=(victory?'You cleared all twelve brick banks. Best combo: '+comboBest+'.':'You reached level '+(levelIndex+1)+' of '+LEVELS.length+'. Best combo: '+comboBest+'.')+(rankingExpired?' Ranked score covers the first 2 hours.':'');
  // Arcade receipt is emitted only after the terminal fixed tick. Keep the final playfield visible during its review.
  resultSheet.classList.add('show');
  if(victory){tone(660,.32,'sine',.05,1320);vibrate([20,40,20,40,35]);}else tone(200,.3,'sawtooth',.035,90);
}
function update(dt,now){
  updatePaddle(dt,now);syncSpeedEffects(now);
  if(state==='playing'){
    const kept=[];balls.forEach(function(b){if(updateBall(b,dt,now))kept.push(b);});balls=kept;
    if(!balls.length){loseLife(now);return;}
    updatePowerups(dt,now);updateLasers(dt,now);
  }else if(state==='ready'){
    balls.forEach(function(b){if(b.stuck){b.x=paddle.x+b.stuckOffset;b.y=paddle.y-b.r-3;}});
  }else if(state==='levelClear'&&now>=levelTransitionAt){
    nextLevel();
  }
  updateParticles(dt);
}

const ARENAS=[
  ['#07192e','#123e59','#3a9fa5','Aurora'],
  ['#10233e','#244e6e','#95cbea','Glacier'],
  ['#201935','#493052','#d48bb1','Twilight'],
  ['#102a30','#285758','#8dd9bc','Winter forest'],
  ['#192942','#355478','#a7d9fa','Moonlit peaks'],
  ['#271d3a','#4e406c','#c8a1ed','Frozen dusk'],
  ['#102539','#235c72','#87dedf','Ice cavern'],
  ['#19273d','#45436d','#f6b3a2','Polar sunrise'],
  ['#0c2431','#29605c','#a7efd0','Evergreen'],
  ['#151b38','#3b4170','#a5a9ff','Starfall'],
  ['#102239','#315d78','#a7e8ff','Crystal ridge'],
  ['#241a33','#584465','#f0c2a0','twilight']
];
function buildBackgroundCache(){
  const s=makeSurface(W,H),c=s.ctx,p=ARENAS[Math.min(levelIndex,ARENAS.length-1)],rand=seeded(90210+levelIndex*113);
  const sky=c.createLinearGradient(0,58,0,H);
  sky.addColorStop(0,p[0]);sky.addColorStop(.6,p[1]);sky.addColorStop(1,p[0]);
  c.fillStyle=sky;c.fillRect(0,0,W,H);
  // Soft aurora curtains, each generated once per level.
  for(let j=0;j<4;j++){
    c.save();c.globalAlpha=.08+j*.015;
    const g=c.createLinearGradient(0,90,0,370);
    g.addColorStop(0,'transparent');g.addColorStop(.45,p[2]);g.addColorStop(1,'transparent');
    c.fillStyle=g;c.beginPath();c.moveTo(-50,105+j*18);
    c.bezierCurveTo(65,205-j*9,245,-5+j*28,445,125+j*34);
    c.lineTo(445,220+j*26);c.bezierCurveTo(235,130+j*32,90,280+j*14,-50,210+j*25);c.closePath();c.fill();c.restore();
  }
  for(let i=0;i<105;i++){
    const x=rand()*W,y=60+rand()*470,r=.35+rand()*.8;
    c.globalAlpha=.15+rand()*.35;c.fillStyle='#d8f4ff';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  c.globalAlpha=1;
  // Abstract arcade playfield with a subtle perspective grid; no seasonal silhouettes.
  c.lineWidth=.6;c.strokeStyle='rgba(139,196,224,.11)';
  for(let y=330;y<H;y+=32){c.beginPath();c.moveTo(5,y);c.lineTo(W-5,y);c.stroke();}
  for(let x=0;x<=W;x+=35){c.beginPath();c.moveTo(W/2+(x-W/2)*.30,315);c.lineTo(x,H);c.stroke();}
  const veil=c.createLinearGradient(0,58,0,H);
  veil.addColorStop(0,'rgba(3,12,27,.23)');veil.addColorStop(.72,'rgba(4,15,27,.18)');veil.addColorStop(1,'rgba(3,12,24,.48)');c.fillStyle=veil;c.fillRect(0,58,W,H-58);
  // Icy rails mark the existing collision boundaries.
  for(const x of [0,W-5]){
    const rail=c.createLinearGradient(x,0,x+5,0);rail.addColorStop(0,'#316785');rail.addColorStop(.45,'#a5d9ef');rail.addColorStop(1,'#28516c');c.fillStyle=rail;c.fillRect(x,58,5,H-58);
  }
  c.fillStyle='rgba(171,223,246,.22)';c.fillRect(5,58,W-10,1);
  // Subtle frosted danger zone; no new obstacles.
  const floor=c.createLinearGradient(0,H-35,0,H);floor.addColorStop(0,'transparent');floor.addColorStop(1,'rgba(237,119,119,.15)');c.fillStyle=floor;c.fillRect(5,H-35,W-10,35);
  c.setLineDash([5,7]);c.strokeStyle='rgba(255,168,172,.28)';c.beginPath();c.moveTo(5,H-6);c.lineTo(W-5,H-6);c.stroke();c.setLineDash([]);
  return s.canvas;
}
function drawBackground(){
  if(!backgroundCache||backgroundLevel!==levelIndex){backgroundCache=buildBackgroundCache();backgroundLevel=levelIndex;}
  ctx.drawImage(backgroundCache,0,0,W,H);
}
function drawHud(now){
  const g=ctx.createLinearGradient(0,0,0,58);g.addColorStop(0,'#18415a');g.addColorStop(1,'#081c2d');ctx.fillStyle=g;ctx.fillRect(0,0,W,58);
  ctx.fillStyle='#9ad9f1';ctx.fillRect(0,57,W,1);
  // Score, level and lives are bare readable monitor text.
  ctx.textBaseline='middle';ctx.textAlign='left';
  drawImg('star',15,17,21,21);
  ctx.font='400 12px "Elfington Pixel",monospace';ctx.fillStyle='#a8d8ed';ctx.fillText('SCORE',41,17);
  ctx.font='400 23px "Elfington Pixel",monospace';ctx.fillStyle='#fff';ctx.fillText(String((window.elfArcadeDisplayPoints?.(scoreForRank())??scoreForRank())),41,34);
  ctx.textAlign='center';ctx.font='400 12px "Elfington Pixel",monospace';ctx.fillStyle='#a8d8ed';ctx.fillText('LEVEL',157,16);
  ctx.font='400 20px "Elfington Pixel",monospace';ctx.fillStyle='#ffe0a0';ctx.fillText(String(Math.min(levelIndex+1,LEVELS.length))+' / '+LEVELS.length,157,32);
  const px=117,pw=80;roundRectPath(ctx,px,42,pw,3,1.5);ctx.fillStyle='#244155';ctx.fill();
  roundRectPath(ctx,px,42,pw*Math.min(1,(levelIndex+1)/LEVELS.length),3,1.5);ctx.fillStyle='#7be1e2';ctx.fill();
  const secondsLeft=Math.max(0,Math.ceil((21600-tick)/60));
  ctx.font='400 12px "Elfington Pixel",monospace';ctx.fillStyle='#a8d8ed';ctx.fillText(endurance()?'BRICKS':'TIME',242,16);
  ctx.font='400 20px "Elfington Pixel",monospace';ctx.fillStyle='#fff';ctx.fillText(endurance()?String(breakableRemaining):Math.floor(secondsLeft/60)+':'+String(secondsLeft%60).padStart(2,'0'),242,32);
  ctx.font='400 12px "Elfington Pixel",monospace';ctx.fillStyle='#a8d8ed';ctx.fillText('LIVES',324,16);
  const shown=Math.min(lives,5);
  for(let i=0;i<shown;i++)drawSnowball(324+(i-(shown-1)/2)*16,33,6.5,1);
  if(lives>5){ctx.textAlign='right';ctx.font='400 12px "Elfington Pixel",monospace';ctx.fillStyle='#fff';ctx.fillText('+'+(lives-5),377,44);}
  ctx.textAlign='left';
  const active=[];
  if(now<effects.wide)active.push(['WIDE','#3b9864',effects.wide]);
  if(now<effects.slow)active.push(['SLOW','#587a9b',effects.slow]);
  if(now<effects.boost)active.push(['X2 PTS','#a46b13',effects.boost]);
  if(now<effects.fire&&fireHits>0)active.push(['FIRE '+fireHits+' HITS','#b34c28',effects.fire]);
  if(now<effects.laser)active.push(['LASER','#267aab',effects.laser]);
  if(now<effects.catch)active.push(['CATCH','#277e78',effects.catch]);
  let x=8;
  active.slice(0,4).forEach(function(a){
    ctx.font='400 12px "Elfington Pixel",monospace';const label=a[0]+' · '+Math.max(1,Math.ceil((a[2]-now)/1000))+'s',w=ctx.measureText(label).width+16;
    roundRectPath(ctx,x,62,w,15,6);ctx.fillStyle=a[1];ctx.fill();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.stroke();ctx.fillStyle='#fff';ctx.fillText(label,x+8,70);x+=w+4;
  });
}
const ICE_COLORS={
  blue:['#c4f0ff','#58b9ee','#21619e'],green:['#b8f5d1','#46c78d','#176b52'],
  red:['#ffd1d3','#ec5967','#96233e'],yellow:['#fff2b7','#f5c259','#a96b21'],
  orange:['#ffe0b4','#f99a46','#a94d22'],skin:['#fff4e2','#e7b99e','#9f716b'],
  pink:['#ffe1ee','#ef9bc8','#a04f8a'],white:['#ffffff','#c9e8f4','#6c9fb8'],
  black:['#7792ab','#3d526b','#17283e']
};
function getIceSprite(b){
  const cracked=b.kind==='armor'&&b.hp===1,key=[b.color,b.kind,cracked].join('|');
  if(iceSpriteCache.has(key))return iceSpriteCache.get(key);
  const pad=2,w=BRICK_W+pad*2,h=BRICK_H+pad*2,s=makeSurface(w,h),c=s.ctx,x=pad,y=pad,bw=BRICK_W,bh=BRICK_H;
  const p=ICE_COLORS[b.color]||ICE_COLORS.blue;
  c.fillStyle='rgba(0,8,20,.55)';roundRectPath(c,x+.6,y+1.4,bw,bh,2.5);c.fill();
  const g=c.createLinearGradient(x,y,x+bw*.25,y+bh);g.addColorStop(0,p[0]);g.addColorStop(.34,p[1]);g.addColorStop(1,p[2]);
  roundRectPath(c,x,y,bw,bh,2);c.fillStyle=g;c.fill();c.save();c.clip();
  c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.moveTo(x+1,y+1);c.lineTo(x+bw-1,y+1);c.lineTo(x+bw-4,y+3.5);c.lineTo(x+4,y+3.5);c.lineTo(x+1,y+bh-2);c.closePath();c.fill();
  c.fillStyle='rgba(3,22,48,.18)';c.beginPath();c.moveTo(x+bw-1,y+1);c.lineTo(x+bw-1,y+bh-1);c.lineTo(x+1,y+bh-1);c.lineTo(x+4,y+bh-3);c.lineTo(x+bw-3,y+bh-3);c.closePath();c.fill();
  c.strokeStyle='rgba(240,253,255,.38)';c.lineWidth=.55;c.beginPath();c.moveTo(x+4,y+bh-2);c.lineTo(x+9,y+3);c.lineTo(x+12,y+3);c.stroke();
  c.fillStyle='rgba(255,255,255,.73)';c.fillRect(x+2,y+1,bw-6,.7);
  // Preserve the original image colors; use a tiny distinct mark for special ice.
  if(b.kind==='armor'){
    c.strokeStyle='rgba(255,255,255,.80)';c.lineWidth=.75;roundRectPath(c,x+1.8,y+1.8,bw-3.6,bh-3.6,1.4);c.stroke();
  }
  if(cracked){
    c.strokeStyle='#163c57';c.lineWidth=1.15;c.beginPath();c.moveTo(x+bw*.53,y);c.lineTo(x+bw*.38,y+4);c.lineTo(x+bw*.65,y+6);c.lineTo(x+bw*.45,y+bh);c.moveTo(x+bw*.65,y+6);c.lineTo(x+bw,y+4);c.stroke();
    c.strokeStyle='#f1fcff';c.lineWidth=.5;c.beginPath();c.moveTo(x+bw*.53+.7,y);c.lineTo(x+bw*.38+.7,y+4);c.lineTo(x+bw*.65+.7,y+6);c.lineTo(x+bw*.45+.7,y+bh);c.stroke();
  }else if(b.kind==='solid'){
    c.fillStyle='rgba(9,18,34,.36)';c.fillRect(x,y,bw,bh);
    c.strokeStyle='#cfdeed';c.lineWidth=.9;c.beginPath();c.arc(x+bw/2,y+4,1.7,Math.PI,0);c.stroke();c.fillStyle='#cfdeed';c.fillRect(x+bw/2-2.5,y+4,5,3.5);
  }else if(b.kind==='power'){
    // Dark inset and a full-height crystal emblem distinguish these at phone scale.
    c.fillStyle='#172937';c.fillRect(x,y,bw,bh);
    c.strokeStyle='#ffd67b';c.lineWidth=1.7;roundRectPath(c,x+1,y+1,bw-2,bh-2,2);c.stroke();
    const cx=x+bw/2,cy=y+bh/2;
    c.fillStyle='#d9fff4';c.beginPath();c.moveTo(cx,cy-6);c.lineTo(cx+6,cy);c.lineTo(cx,cy+6);c.lineTo(cx-6,cy);c.closePath();c.fill();
    c.fillStyle='#43cfc8';c.beginPath();c.moveTo(cx,cy-5);c.lineTo(cx+5,cy);c.lineTo(cx,cy+5);c.closePath();c.fill();
    c.strokeStyle='#eaffff';c.lineWidth=.8;c.beginPath();c.moveTo(cx,cy-4);c.lineTo(cx-3.5,cy);c.lineTo(cx,cy+4);c.stroke();
  }else if(b.kind==='explosive'){
    c.fillStyle='#782c3b';c.beginPath();c.arc(x+bw/2,y+bh/2,3.5,0,Math.PI*2);c.fill();
    c.strokeStyle='#ffe0a2';c.lineWidth=.85;c.beginPath();c.moveTo(x+bw/2-2,y+bh/2);c.lineTo(x+bw/2+2,y+bh/2);c.moveTo(x+bw/2,y+bh/2-2);c.lineTo(x+bw/2,y+bh/2+2);c.moveTo(x+bw/2-1.5,y+bh/2-1.5);c.lineTo(x+bw/2+1.5,y+bh/2+1.5);c.stroke();
  }
  c.restore();c.strokeStyle='rgba(227,248,255,.55)';c.lineWidth=.65;roundRectPath(c,x+.35,y+.35,bw-.7,bh-.7,2);c.stroke();
  const sprite={canvas:s.canvas,w,h,pad};iceSpriteCache.set(key,sprite);return sprite;
}
function drawIceSlab(b){
  const sprite=getIceSprite(b);
  ctx.drawImage(sprite.canvas,b.x-sprite.pad,b.y-sprite.pad,sprite.w,sprite.h);
}
let brickLayer=null,brickSignature='';
function drawBricks(){
  const signature=levelIndex+':'+bricks.map(b=>b.alive?b.hp:0).join(',');
  if(!brickLayer){brickLayer=makeSurface(W,ROWS*(BRICK_H+GAP_Y)+8);}
  if(signature!==brickSignature){brickSignature=signature;const c=brickLayer.ctx;c.clearRect(0,0,W,ROWS*(BRICK_H+GAP_Y)+8);for(const b of bricks){if(!b.alive)continue;const sprite=getIceSprite(b);c.drawImage(sprite.canvas,b.x-sprite.pad,b.y-BRICK_Y+4-sprite.pad,sprite.w,sprite.h);}}
  ctx.drawImage(brickLayer.canvas,0,BRICK_Y-4,W,ROWS*(BRICK_H+GAP_Y)+8);
}
function drawPaddle(now){
  const pw=currentPaddleWidth(now),x=paddle.x-pw/2,y=paddle.y,h=paddle.height;
  ctx.save();
  ctx.shadowColor='rgba(91,207,244,.42)';ctx.shadowBlur=9;ctx.shadowOffsetY=2;
  roundRectPath(ctx,x,y,pw,h,7);const g=ctx.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,'#b4e5de');g.addColorStop(.23,'#5f9ea4');g.addColorStop(.67,'#397880');g.addColorStop(1,'#254b5b');ctx.fillStyle=g;ctx.fill();
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle='#f1c17b';ctx.lineWidth=1.5;ctx.stroke();
  ctx.save();roundRectPath(ctx,x+1,y+1,pw-2,h-2,6);ctx.clip();
  ctx.fillStyle='#edfdff';ctx.fillRect(x,y,pw,3.5);
  ctx.fillStyle='#b6e9f8';ctx.fillRect(x,y+3,pw,1);
  ctx.fillStyle='#a2e0dc';ctx.fillRect(x+8,y+8,pw-16,2);
  ctx.restore();
  ctx.strokeStyle='#ffda91';ctx.lineWidth=1.6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+8,y+h-1);ctx.lineTo(x+pw-8,y+h-1);ctx.stroke();
  if(now<effects.catch){ctx.strokeStyle='#76ffe1';ctx.lineWidth=2;roundRectPath(ctx,x-1,y-1,pw+2,h+2,8);ctx.stroke();}
  if(now<effects.laser){
    ctx.shadowColor='#c6f5ff';ctx.shadowBlur=7;drawSnowShot(x+10,y-5,4.2);drawSnowShot(x+pw-10,y-5,4.2);
  }
  ctx.restore();
}
function drawBalls(now){
  balls.forEach(function(b){
    if((now<effects.boost||now<effects.fire)&&!b.stuck){
      b.trail.slice().reverse().forEach(function(t,i){
        ctx.globalAlpha=(i+1)/b.trail.length*.12;
        ctx.fillStyle=now<effects.fire?'#ffd0a3':'#dff5ff';
        ctx.beginPath();ctx.arc(t.x,t.y,b.r*(.32+i*.05),0,Math.PI*2);ctx.fill();
      });
      ctx.globalAlpha=1;
    }
    if(now<effects.fire){
      ctx.save();ctx.shadowColor='#ff9a4b';ctx.shadowBlur=14;drawSnowball(b.x,b.y,b.r,1);ctx.restore();
      ctx.strokeStyle='#ffc06c';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(b.x,b.y,b.r+1.2,0,Math.PI*2);ctx.stroke();
    }else{
      drawSnowball(b.x,b.y,b.r,1);
    }
  });
}
const PICKUP_STYLE={multi:['#2365b5','X3'],wide:['#238655','W'],slow:['#486d9d','-'],boost:['#b68216','X2'],life:['#b62d4b','+'],fire:['#c24d1e','F'],laser:['#237fbc','S'],catch:['#237f78','C']};
function drawPowerIcon(p){
  const def=POWER[p.type],s=p.size,style=PICKUP_STYLE[p.type]||PICKUP_STYLE.multi,asset=img[def.pickup];
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(reducedMotion?0:Math.sin(p.spin)*.09);
  ctx.shadowColor=style[0];ctx.shadowBlur=9;ctx.fillStyle=style[0];roundRectPath(ctx,-s/2,-s/2,s,s,7);ctx.fill();
  ctx.shadowBlur=0;ctx.strokeStyle='#d9f4ff';ctx.lineWidth=1.2;ctx.stroke();
  if(asset&&asset.complete&&asset.naturalWidth)ctx.drawImage(asset,-s*.40,-s*.43,s*.80,s*.80);
  ctx.fillStyle='rgba(7,20,38,.94)';roundRectPath(ctx,-s*.37,s*.08,s*.74,s*.34,4);ctx.fill();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='400 12px "Elfington Pixel",monospace';ctx.fillText(style[1],0,s*.25);
  ctx.restore();
}
function drawPowerups(){powerups.forEach(drawPowerIcon);}
function drawLasers(){lasers.forEach(function(l){drawSnowShot(l.x,l.y,l.r||4.3);});}
function drawParticles(){
  ctx.save();
  particles.forEach(function(p){
    const t=clamp(p.life/p.max,0,1),r=p.size*.36;
    ctx.globalAlpha=t;ctx.translate(p.x,p.y);ctx.rotate((p.vx+p.vy)*.013+(1-t)*2);
    ctx.fillStyle='#bcecff';ctx.beginPath();ctx.moveTo(-r,-r*.2);ctx.lineTo(r*.3,-r);ctx.lineTo(r,r*.6);ctx.lineTo(-r*.4,r);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#f1fdff';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(-r,-r*.2);ctx.lineTo(r*.3,-r);ctx.lineTo(r,r*.6);ctx.stroke();
    ctx.setTransform(2,0,0,2,0,0);
  });
  ctx.restore();
}
function drawBursts(now){
  for(let i=visualBursts.length-1;i>=0;i--){
    const b=visualBursts[i],t=(now-b.at)/390;if(t>=1){visualBursts.splice(i,1);continue;}if(reducedMotion)continue;
    ctx.save();ctx.globalAlpha=(1-t)*.72;ctx.strokeStyle='#ffdda6';ctx.lineWidth=2.6*(1-t)+.5;ctx.beginPath();ctx.arc(b.x,b.y,6+(POWER_BALANCE.blastRadius-6)*t,0,Math.PI*2);ctx.stroke();
    ctx.globalAlpha=(1-t)*.22;ctx.fillStyle='#ffe4b2';ctx.beginPath();ctx.arc(b.x,b.y,10+34*t,0,Math.PI*2);ctx.fill();ctx.restore();
  }
}
function drawOverlayText(now){
  if(combo>=3&&state==='playing'){
    ctx.textAlign='center';ctx.fillStyle='rgba(255,216,106,.92)';ctx.font='400 13px "Elfington Pixel",monospace';ctx.fillText('COMBO X'+combo,W/2,334);ctx.textAlign='left';
  }
  if(state==='levelClear'&&now<levelTransitionAt){
    const t=clamp(1-(levelTransitionAt-now)/1300,0,1);ctx.save();ctx.globalAlpha=reducedMotion?1:Math.min(1,t*7);ctx.textAlign='center';
    roundRectPath(ctx,45,338,W-90,78,14);ctx.fillStyle='#09283d';ctx.fill();ctx.strokeStyle='#b7ecf9';ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle='#ffe1a0';ctx.font='400 23px "Elfington Pixel",monospace';ctx.fillText('LEVEL CLEAR!',W/2,365);ctx.fillStyle='#e3f7ff';ctx.font='400 12px "Elfington Pixel",monospace';ctx.fillText('STAGE '+(levelIndex+1)+' COMPLETE',W/2,391);
    if(!reducedMotion){for(let i=0;i<14;i++){const a=i*Math.PI*2/14,r=40+t*110;ctx.globalAlpha=(1-t)*.8;ctx.fillStyle=i%2?'#d9f7ff':'#ffe1a0';ctx.beginPath();ctx.arc(W/2+Math.cos(a)*r,377+Math.sin(a)*r,2,0,Math.PI*2);ctx.fill();}}ctx.restore();return;
  }
  if(message&&now<messageUntil){
    ctx.textAlign='center';ctx.font='400 20px "Elfington Pixel",monospace';
    const tw=Math.min(W-44,ctx.measureText(message.toUpperCase()).width+30);roundRectPath(ctx,(W-tw)/2,355,tw,42,14);ctx.fillStyle='rgba(7,14,18,.84)';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.16)';ctx.stroke();ctx.fillStyle='#fff';ctx.fillText(message.toUpperCase(),W/2,376,W-60);ctx.textAlign='left';
  }
  if(state==='ready'&&!message){
    ctx.textAlign='center';ctx.fillStyle='rgba(255,255,255,.88)';ctx.font='400 14px "Elfington Pixel",monospace';ctx.fillText(launchPrompt(false),W/2,376);ctx.textAlign='left';
  }
}
function render(now){
  ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=true;
  drawBackground();drawHud(now);drawBricks();drawLasers();drawParticles();drawBursts(now);drawPowerups();drawPaddle(now);drawBalls(now);drawOverlayText(now);
}
const checkpointGame='block-breaker';
function boundaryEligible(){return endurance()&&!rankingExpired&&state==='levelClear'&&levelIndex<LEVELS.length-1&&continuedLevel!==levelIndex+1&&tick<MAX_RANKED_TICKS;}
function clearBoundaryControls(){mask=0;pendingX=-1;pendingLaunch=0;pointerId=null;lastPointerX=null;accumulator=0;lastTime=performance.now();}
function showStageBoundary(){
  boundaryPending=true;clearBoundaryControls();
  const points=window.elfArcadeDisplayPoints?.(score)??score;
  boundaryEl('stageTitle').textContent='LEVEL '+(levelIndex+1)+' COMPLETE!';
  boundaryEl('stageAward').textContent='+'+(points-(window.elfArcadeDisplayPoints?.(levelBaseRaw)??levelBaseRaw))+' POINTS';boundaryEl('stageScore').textContent=String(points);boundaryEl('stageTickets').textContent=String(window.elfArcadeRewardCount?.(Math.floor(points/10))??Math.floor(points/10));
  boundaryEl('stageContinue').disabled=cashoutPending;boundaryEl('stageCashout').disabled=false;
  boundaryEl('stageCashout').textContent=cashoutPending?'RETRY CASH OUT':'CASH OUT';
  boundaryEl('stageStatus').textContent=cashoutPending?'Cash-out awaiting confirmation.':'';
  boundaryEl('stageBoundary').hidden=false;document.querySelector('.app').inert=true;boundaryEl('stageContinue').focus({preventScroll:true});
  publishCheckpoint();
}
function continueStageBoundary(){
  if(!boundaryPending||cashoutPending)return;continuedLevel=levelIndex+1;boundaryPending=false;boundaryEl('stageBoundary').hidden=true;document.querySelector('.app').inert=false;clearBoundaryControls();publishCheckpoint();
}
function cashoutStageBoundary(){
  if(!boundaryPending||boundaryEl('stageCashout').disabled)return;
  cashoutPending=true;boundaryEl('stageContinue').disabled=boundaryEl('stageCashout').disabled=true;boundaryEl('stageCashout').textContent='CASHING OUT';boundaryEl('stageStatus').textContent='Checking your score…';
  publishCheckpoint();parent.postMessage({type:'elf-arcade-boundary-cashout',game:checkpointGame},'*');
}
boundaryEl('stageContinue').addEventListener('click',continueStageBoundary);boundaryEl('stageCashout').addEventListener('click',cashoutStageBoundary);
window.addEventListener('message',e=>{if(e.source!==parent||e.data?.game!==checkpointGame||e.data?.type!=='elf-arcade-boundary-cashout-retry'||!boundaryPending||!cashoutPending)return;boundaryEl('stageCashout').disabled=false;boundaryEl('stageCashout').textContent='RETRY CASH OUT';boundaryEl('stageStatus').textContent='Result not confirmed. Retry cash out.';});

function publishCheckpoint(){if(endurance()&&started&&!submitted&&!rankingExpired&&!restoring)parent.postMessage({type:'elf-arcade-run-checkpoint',game:checkpointGame,checkpoint:{version:1,seed:challenge.seed,trace:{ticks:Math.min(tick,MAX_RANKED_TICKS),controls},pendingX,pendingLaunch,continuedLevel,boundaryPending,cashoutPending,terminalOutcome:state==='victory'?'victory':null}},'*');}
function tryRestore(){if(assetsReady&&challenge&&savedResume&&!started&&!restoring){const saved=savedResume;savedResume=null;void startGame(saved);}}
async function startGame(saved=null){
 if(!challenge||!assetsReady||started)return;randomGame=seeded(challenge.seed);simMs=0;tick=0;controls='';newRun();started=true;paused=false;lastTime=0;howToSheet.classList.remove('show');
 if(saved?.version===1&&endurance()&&saved.seed===challenge.seed){const tr=saved.trace;restoring=true;
 try{if(!Number.isInteger(tr?.ticks)||tr.ticks<0||tr.ticks>MAX_RANKED_TICKS||typeof tr.controls!=='string'||tr.controls.length!==tr.ticks*2)throw Error('bad checkpoint');
 for(let i=0;i<tr.ticks;i++){if(['gameOver','victory'].includes(state))throw Error('postterminal');const a=CONTROL_ALPHABET.indexOf(tr.controls[i*2]),b=CONTROL_ALPHABET.indexOf(tr.controls[i*2+1]),n=a*64+b,x=n>>3;if(a<0||b<0||x>391)throw Error('bad control');pendingX=x?(x-1)*10:-1;mask=n&3;pendingLaunch=(n&4)?1:0;stepRankedTick();if(i%500===499)await new Promise(r=>setTimeout(r,0));}
 if(controls!==tr.controls)throw Error('checkpoint mismatch');
 pendingX=Number.isInteger(saved.pendingX)&&saved.pendingX>=-1&&saved.pendingX<=3900?saved.pendingX:-1;pendingLaunch=saved.pendingLaunch===1?1:0;mask=0;
 continuedLevel=Number.isInteger(saved.continuedLevel)&&saved.continuedLevel>=0&&saved.continuedLevel<=levelIndex+1?saved.continuedLevel:0;
 cashoutPending=state==='levelClear'&&continuedLevel!==levelIndex+1&&saved.cashoutPending===true;
 }catch{randomGame=seeded(challenge.seed);simMs=0;tick=0;controls='';mask=0;pendingX=-1;pendingLaunch=0;newRun();resultSheet.classList.remove('show');}
 finally{restoring=false;}
 }
 accumulator=0;lastTime=performance.now();if(boundaryEligible())showStageBoundary();publishCheckpoint();if(['gameOver','victory'].includes(state))submit();else if(tick===MAX_RANKED_TICKS){rankingExpired=true;rankedScore=score;parent.postMessage({type:'elf-arcade-ranked-prefix',game:checkpointGame,trace:{ticks:MAX_RANKED_TICKS,controls}},'*');}
 if(!saved)ensureAudio();
}
function submit(){if(submitted||restoring)return;publishCheckpoint();submitted=true;parent.postMessage({type:'elf-arcade-replay',game:'block-breaker',trace:endurance()?{ticks:Math.min(tick,MAX_RANKED_TICKS),controls}:{ticks:tick,actions}},'*');}
function stepRankedTick(){
    simMs=tick*1000/60;
    const x=endurance()&&pendingX>=0?Math.round(pendingX/10)*10:pendingX,launch=pendingLaunch&&balls.some(b=>b.stuck)?1:0;
    if(endurance()){if(tick<MAX_RANKED_TICKS){const n=((x>=0?x/10+1:0)<<3)|(mask&3)|(launch<<2);controls+=CONTROL_ALPHABET[n>>6]+CONTROL_ALPHABET[n&63];}}else if(x>=0||mask!==lastMask||launch){actions.push([tick,x,mask,launch]);lastMask=mask;}
    pendingX=-1;pendingLaunch=0;
    keyLeft=!!(mask&1);keyRight=!!(mask&2);
    if(x>=0)movePaddleTo(x/10,simMs);if(launch)launchStuck();
    tick++;simMs=tick*1000/60;update(1/60,simMs);
    if(!endurance()&&tick>=21600&&!['victory','gameOver'].includes(state))finishRun(false);
    if(['victory','gameOver'].includes(state))submit();
    else if(!restoring&&boundaryEligible())showStageBoundary();
    else if(!restoring&&endurance()&&tick===MAX_RANKED_TICKS){rankingExpired=true;rankedScore=score;parent.postMessage({type:'elf-arcade-ranked-prefix',game:'block-breaker',trace:{ticks:MAX_RANKED_TICKS,controls}},'*');}
}
let renderedAt=-Infinity;
function loop(now){
  const raw=lastTime?Math.min(.15,(now-lastTime)/1000):0;lastTime=now;
  if(started&&!submitted&&!eaHelpPaused&&!restoring&&!hiddenHold&&!boundaryPending){accumulator+=raw;while(accumulator>=1/60&&!submitted&&!boundaryPending){accumulator-=1/60;
    stepRankedTick();
  }}
  if(now-checkpointAt>=500){checkpointAt=now;publishCheckpoint();}
  eaMusicSync();
  if(submitted||now-renderedAt>=30){render(simMs);renderedAt=now;}
  if(!submitted)requestAnimationFrame(loop);
}
function canvasPos(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}
function movePaddleTo(x,now){
  const pw=currentPaddleWidth(now);paddle.x=clamp(x,pw/2+7,W-pw/2-7);
  balls.forEach(function(b){if(b.stuck){b.x=clamp(paddle.x+b.stuckOffset,10,W-10);b.y=paddle.y-b.r-3;}});
}
// Relative native drag, quantised before the fixed step; all score is reconstructed remotely.
let lastPointerX=null,dragTarget=0,fieldPress=null;
function clearDrag(e){if(e.pointerId===pointerId){const tap=e.type==='pointerup'&&fieldPress&&!fieldPress.moved&&Math.hypot(e.clientX-fieldPress.x,e.clientY-fieldPress.y)<=8;pointerId=null;lastPointerX=null;fieldPress=null;if(tap&&started&&!submitted&&!paused&&!restoring&&!boundaryPending)pendingLaunch=1;}}
window.elfArcadeJoystickInput=dir=>{pointerId=null;lastPointerX=null;fieldPress=null;pendingX=-1;mask&=~3;if(started&&!submitted&&!restoring&&!boundaryPending){if(dir==='left')mask|=1;else if(dir==='right')mask|=2;}};window.elfArcadeLaunchBall=()=>{if(started&&!submitted&&!restoring&&!boundaryPending){ensureAudio();pendingLaunch=1;publishCheckpoint();}};
canvas.addEventListener('pointerdown',e=>{if(window.elfArcadeJoystickActive?.()||!started||submitted||restoring||boundaryPending||pointerId!==null||e.button!==0)return;e.preventDefault();ensureAudio();pointerId=e.pointerId;lastPointerX=canvasPos(e).x;fieldPress={x:e.clientX,y:e.clientY,moved:false};dragTarget=pendingX>=0?pendingX/10:paddle.x;try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointerId||lastPointerX===null)return;if(fieldPress&&Math.hypot(e.clientX-fieldPress.x,e.clientY-fieldPress.y)>8)fieldPress.moved=true;const x=canvasPos(e).x,dx=x-lastPointerX;lastPointerX=x;if(Number.isFinite(dx)){dragTarget=clamp(dragTarget+dx,0,W);pendingX=Math.round(dragTarget*10);}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,clearDrag);
document.addEventListener('keydown',e=>{if(!started||submitted||restoring||boundaryPending)return;const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a'){mask|=1;e.preventDefault()}if(k==='arrowright'||k==='d'){mask|=2;e.preventDefault()}if(e.code==='Space'){if(!e.repeat)pendingLaunch=1;e.preventDefault()}});
document.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a')mask&=~1;if(k==='arrowright'||k==='d')mask&=~2});
window.addEventListener('blur',()=>{mask=0;pointerId=null;lastPointerX=null;fieldPress=null;});
const start=document.getElementById('startGameButton');start.disabled=true;
function enable(){start.disabled=!(challenge&&assetsReady&&!started)}
window.addEventListener('message',e=>{const d=e.data,c=d?.challenge;if(e.source!==parent||d?.type!=='elf-arcade-init'||d.game!=='block-breaker'||started||!(c?.version==='block-breaker-replay-v1'&&c.max_ticks===21600||c?.version==='block-breaker-replay-v2'&&c.max_ticks===MAX_RANKED_TICKS)||c.tick_hz!==60||!Number.isSafeInteger(c.seed)||c.seed<0||c.seed>0xffffffff)return;challenge=c;savedResume=d.checkpoint||null;enable();tryRestore();});
start.addEventListener('click',()=>startGame());
window.addEventListener('message',e=>{if(e.source!==parent||e.data?.game!==checkpointGame)return;const d=e.data;if(d.type==='elf-arcade-resume-checkpoint'&&!started){savedResume=d.checkpoint;tryRestore();}if(d.type==='elf-arcade-checkpoint-flush'){publishCheckpoint();parent.postMessage({type:'elf-arcade-checkpoint-ack',game:checkpointGame,token:d.token},'*');}});
document.addEventListener('visibilitychange',()=>{hiddenHold=document.hidden;accumulator=0;lastTime=performance.now();if(hiddenHold){publishCheckpoint();mask=0;pointerId=null;lastPointerX=null;}});
window.addEventListener('pagehide',publishCheckpoint);
newRun();requestAnimationFrame(loop);
Promise.all([loadAssets(),document.fonts.load('16px "Elfington Pixel"').catch(()=>[])]).then(()=>{assetsReady=true;enable();tryRestore()}).catch(()=>{assetsReady=false;});
(window.ElfArcadeReady?.signal({type:'elf-arcade-ready',game:'block-breaker'})||parent.postMessage({type:'elf-arcade-ready',game:'block-breaker'},'*'));

/* Parent-owned controls guide: freeze active simulation without resetting run. */
var eaHelpPaused=false;window.elfArcadeActionAudioEnabled=()=>!!(eaSfxEnabled()&&started&&!submitted&&!paused&&!eaHelpPaused&&!boundaryPending);
window.ElfArcadeSound?.subscribe(eaSoundGain);
window.elfArcadeHelpPause=on=>{eaHelpPaused=!!on;mask=0;pendingX=-1;pendingLaunch=0;pointerId=null;lastPointerX=null;accumulator=0;lastTime=performance.now();eaMusicSync();return true;};
})();
