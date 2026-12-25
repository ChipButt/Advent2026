// Actual native 12 Days Block Breaker v13 rules; cosmetic effects omitted.
export const VERSION='block-breaker-replay-v1',MAX_TICKS=9600;
const integer=(v,l,h)=>Number.isSafeInteger(v)&&v>=l&&v<=h;
export function createBlockBreaker(seed){
const W=390,H=650,COLS=18,ROWS=18,BRICK_W=17,BRICK_H=11,GAP_X=3,GAP_Y=3,BRICK_X=17,BRICK_Y=82;
let paused=false,simMs=0,objective=0,randomGame=seeded(seed);
const tone=()=>{},buzz=()=>{},vibrate=()=>{},ensureAudio=()=>{};
const POWER={
  multi:{label:'MULTIBALL',pickup:'baublesBlue',icon:null},
  wide:{label:'WIDE PADDLE',pickup:'giftGreen',icon:'larger'},
  slow:{label:'SLOW BALL',pickup:'baubleIce',icon:'smaller'},
  boost:{label:'SPEED x2',pickup:'giftYellow',icon:'fast'},
  life:{label:'EXTRA LIFE',pickup:'giftRed',icon:'plus'},
  fire:{label:'FIREBALL',pickup:'giftOrange',icon:'power'},
  laser:{label:'SNOW SHOT',pickup:'giftBlue',icon:'snowShot'},
  catch:{label:'CATCH',pickup:'giftIce',icon:'target'}
};
// V15: one collectible at a time, earned through direct ball play.
const POWER_BALANCE=Object.freeze({chance:.045,rally:16,earlyCooldown:5500,lateCooldown:7500,fireHits:6,fireMs:6000,maxBalls:3,maxLives:5,maxTimed:2,blastRadius:46,laserInterval:650});
const POWER_WEIGHT={multi:13,wide:19,slow:15,boost:14,life:7,fire:7,laser:9,catch:16};
const COLORS=['blue','green','red','yellow'];

const LEVEL_ART=[{"name":"Santa Face","key":"santa","rows":["......KKKKK.......",".....KRRRRRK......","....KRRRRRRRK.....","...KRRRRRRRRRK....","...KKKKKKKKKRRK...","..KNNNNNNNNNKKNK..","..KKKKKKKKKKKNNK..","...KNPPPPPPNKKK...","...KNPKPPKPNK.....","..KNNPPPPPPNNK....","..KNNPPKKPPNNK....","...KNNNNNNNNK.....","...KNNNNNNNNK.....","....KNNNNNNK......",".....KNNNNK.......","......KKKK........","......NNNN........",".................."],"speed":245,"armor":0,"solid":0,"bombs":0,"powers":1},{"name":"Christmas Star","key":"star","rows":["..................","........K.........",".......KYK........","......KYYYK.......","......KYYYK.......","..KKKKYYYYYKKKK...",".KYYYYYYYYYYYYYK..","..KYYYYYYYYYYYK...","...KYYYYYYYYYK....","....KYYYYYYYK.....","....KYYYYYYYK.....","...KYYYYKYYYYK....","...KYYYK.KYYYK....","...KYYK...KYYK....","...KYK.....KYK....","....K.......K.....","..................",".................."],"speed":250,"armor":1,"solid":0,"bombs":0,"powers":2},{"name":"Christmas Wreath","key":"wreath","rows":["..................","......KKKKK.......","....KKGGGGGKK.....","...KGGGGRGGGGK....","..KGGRGGGGGRGGK...","..KGGGGKKKGGGGK...",".KGGGGK...KGGGGK..",".KGRGK.....KGRGK..",".KGGGK.....KGGGK..",".KGGGGK...KGGGGK..","..KGKKKK.KKKKGK...","..KGKRRKKKRRKGK...","...KKRRRRRRRKK....","....KRRKRKRRK.....","....KKKRKRKKK.....",".....KRRKRRK......","......KK.KK.......",".................."],"speed":255,"armor":1,"solid":0,"bombs":1,"powers":2},{"name":"Gingerbread Man","key":"gingerbread","rows":[".......KKKK.......","......KOOOOK......",".....KOOOOOOK.....",".....KOKOOKOK.....",".....KOOOOOOK.....",".....KOOKKOOK.....","..KKKKKOOOOKKKKK..",".OOOOOOOOOOOOOOOO.",".KOWOOOOOOOOOOWOK.",".KOWOOOOKKOOOOWOK.","..KKKKOOOOOOKKKK..",".....KOOKKOOK.....",".....KOOOOOOK.....","....KOOOKKOOOK....","...KWWWK.WKWWWK...","...KOOOK.WKOOOK...","....KKK...WKKK....",".................."],"speed":260,"armor":2,"solid":0,"bombs":1,"powers":2},{"name":"Wrapped Present","key":"present","rows":[".....KK....KK.....","....KYYK..KYYK....","....KYYYKKYYYK....",".....KKYKKYKK.....","..KKKKKKKKKKKKKK..","..KRRRRKYYKRRRRK..","..KRRRRKYYKRRRRK..","..KKKKKKYYKKKKKK..","..RKKKKKYYKKKKKK..","...KRRRKYYKRRRK...","...KRRRKYYKRRRK...","...KRRRKYYKRRRK...","...KRRRKYYKRRRK...","...KRRRKYYKRRRK...","...KRRRKYYKRRRK...","...KRRRKYYKRRRK...","...KKKKKKKKKKKK...",".................."],"speed":265,"armor":2,"solid":0,"bombs":1,"powers":3},{"name":"Candy Cane","key":"candycane","rows":[".....KKKKKK.......","....KRRRWWWK......","...KWWRRRWWRK.....","...KWWRKKKRRRK....","...KRRRKWWKRRK....","...KRRRK.WKWWK....","...KWWRK.WKWWK....","...WRRRW.WKRRK....","....KRW..WKRRK....",".........WKRRK....",".........WKWWK....",".........WKWWK....",".........WKRRK....",".........WKRRK....",".........WKWWK....",".........WKWWK....","...........KKW....",".................."],"speed":270,"armor":3,"solid":1,"bombs":1,"powers":3},{"name":"Christmas Bow","key":"bow","rows":["..................","..................","..KKK........KKK..",".KRRRK......KRRRK.",".KRRRRK....KRRRRK.",".KRRRRRKKKKRRRRRK.",".KRRRRKRRRRKRRRRK.",".KRRRRKRRRRKRRRRK.",".RKKKKRKKKKRKKKKR.","..KKKKRKKKKRKKKK..","....KRRRKKRRRK....","...KRRRK..KRRRK...","...KRRRK..KRRRK...","..KRRRK....KRRRK..","...KKRK....KRKK...",".....KK....KK.....","..................",".................."],"speed":275,"armor":3,"solid":1,"bombs":2,"powers":3},{"name":"Snowflake","key":"snowflake","rows":["..................","..................","........B.........",".......BBB........","...B.B..B..B.B....","..BBBB.BBB.BBBB...","...BBB..B..BBB....","..BB.BB.B.BB.BB...",".......BBB........",".......BBB........","..BB.BB.B.BB.BB...","...BBB..B..BBB....","..BBBB.BBB.BBBB...","...B.B..B..B.B....",".......BBB........","........B.........","..................",".................."],"speed":280,"armor":4,"solid":1,"bombs":2,"powers":3},{"name":"Jingle Bell","key":"bell","rows":["..................",".......KKK........","......KYYYK.......",".....KKKKKKK......","....KYYYYYYYK.....","....KY.YYYYYK.....","....KY.YYYYYK.....","....KYYYYYYYK.....","....KYYYYYYYK.....","....KYYYYYYYK.....","...KYYYYYYYYYK....","..KYYYYYYYYYYYK...",".KYYYYYYYYYYYYYK..",".KKKKKKKKKKKKKKK..","......KYYYK.......",".......KKK........","..................",".................."],"speed":285,"armor":4,"solid":1,"bombs":2,"powers":4},{"name":"Christmas Bauble","key":"bauble","rows":["..................","........KKW.......",".......KYYK.......",".......KYYK.......","......KKKKKK......",".....KRRRRRRK.....","....KRRRRRRRRK....","...KRRWWRRRRRRK...","..KRRWWWRRRRRRRK..","..KRRWWWRRRRRRRK..","..KRRRRRRRRRRRRK..","..KRRRRRRRRRRRRK..","..KRRRRRRRRRRRRK..","...KRRRRRRRRRRK...","....KRRRRRRRRK....",".....KRRRRRRK.....","......KKKKKK......",".................."],"speed":290,"armor":5,"solid":2,"bombs":2,"powers":4},{"name":"Snowman","key":"snowman","rows":[".....KKKKKKKK.....",".....KBBBBBBK.....","....KKKKKKKKKK....",".....KWWWWWWK.....","....KWWKWWKWWK....","....KWWWOOOOWK....",".....KWWWWWWK.....",".....KRRRRRRK.....","....KWWWWWWWWK....","...WKWWWWWWWWKW...","..WKWWWWWWWWWWKW..","..KWWWWWKKWWWWWK..","..KWWWWWWWWWWWWK..","..KWWWWWKKWWWWWK..","...KWWWWWWWWWWK...","....KWWWWWWWWK....",".....KKKKKKKK.....",".................."],"speed":300,"armor":6,"solid":2,"bombs":3,"powers":4},{"name":"Christmas Tree","key":"tree","rows":[".........K........","........KYK.......",".......KYYYK......","........KYK.......",".........K........",".......KKGKK......","......KGGGGGK.....",".......KGRGK......","......KGGGGGK.....",".....KGGGGRGGK....","......KKGGGKK.....",".....KGGGGGGGK....","....KGGRGGGGGGK...","...KGGGGGGGGGGGK..","...KKKKKKKKKKKKK..","........KOK.......","........KKK.......",".................."],"speed":315,"armor":7,"solid":3,"bombs":3,"powers":5}];
const LEVELS=LEVEL_ART.map(function(a){
  return {name:a.name,pattern:a.key,speed:a.speed,armor:a.armor,solid:a.solid,bombs:a.bombs,powers:a.powers};
});

let state='ready',levelIndex=0,score=0,highScore=0,lives=3,combo=0,comboBest=0;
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

const paddle={x:W/2,y:602,baseWidth:82,height:18,vx:0,lastX:W/2};
const effects={wide:0,slow:0,boost:0,fire:0,laser:0,catch:0};
let woodPattern=null;

function seeded(seed){
  let a=seed>>>0;
  return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
const PATTERN_MASKS={};
LEVEL_ART.forEach(function(a){PATTERN_MASKS[a.key]=a.rows;});
const COLOR_CODE={R:'red',G:'green',Y:'yellow',W:'white',B:'blue',O:'orange',K:'black',N:'skin',P:'pink'};
function makePattern(type){
  const rows=PATTERN_MASKS[type]||PATTERN_MASKS.santa;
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
  apply(cfg.armor,'armor');apply(cfg.solid,'solid');apply(cfg.bombs,'explosive');apply(cfg.powers,'power');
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
function resetServe(){
  balls=[makeBall(paddle.x,paddle.y-14,0,true)];balls[0].stuckOffset=0;state='ready';combo=0;
  message='TAP / SPACE TO LAUNCH';messageUntil=Infinity;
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
  const cfg=LEVELS[levelIndex];visualBursts.length=0;bricks=buildLevel(levelIndex);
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
function addScore(v){score+=v;}
function showToast(){}
function spawnParticles(){}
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
  objective++;spawnParticles(b.x+b.w/2,b.y+b.h/2,b.kind==='explosive'?14:6);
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
    ball.stuck=true;ball.stuckOffset=clamp(ball.x-paddle.x,-pw*.4,pw*.4);ball.vx=0;ball.vy=0;message='TAP / SPACE TO RELEASE';messageUntil=Infinity;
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
function finishRun(victory){state=victory?'victory':'gameOver';paused=true;}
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

function movePaddleTo(x,now){
  const pw=currentPaddleWidth(now);paddle.x=clamp(x,pw/2+7,W-pw/2-7);
  balls.forEach(function(b){if(b.stuck){b.x=clamp(paddle.x+b.stuckOffset,10,W-10);b.y=paddle.y-b.r-3;}});
}

newRun();
return {step(t,target,mask,launch){simMs=t*1000/60;keyLeft=!!(mask&1);keyRight=!!(mask&2);if(target>=0)movePaddleTo(target/10,simMs);if(launch)launchStuck();simMs=(t+1)*1000/60;update(1/60,simMs);},finish(){finishRun(false);},get state(){return{state,levelIndex,score,lives,objective,balls,paddle};}};
}
export function verifyBlockReplay(seed,trace,elapsed){
 if(!integer(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='actions,ticks')throw Error('Invalid replay shape');
 const {ticks,actions}=trace;if(!integer(ticks,1,MAX_TICKS)||!Array.isArray(actions)||actions.length>ticks||!Number.isFinite(elapsed)||ticks*1000/60>elapsed+250)throw Error('Invalid replay timing or limits');
 let prev=-1,mask=0;for(const a of actions){if(!Array.isArray(a)||a.length!==4||!integer(a[0],0,ticks-1)||a[0]<=prev||!integer(a[1],-1,3900)||!integer(a[2],0,3)||!integer(a[3],0,1)||a[1]===-1&&a[2]===mask&&!a[3])throw Error('Invalid paddle action');prev=a[0];mask=a[2];}
 const game=createBlockBreaker(seed);let j=0;mask=0;for(let t=0;t<ticks;t++){if(['gameOver','victory'].includes(game.state.state))throw Error('Replay continued after terminal');let x=-1,l=0;if(j<actions.length&&actions[j][0]===t){x=actions[j][1];mask=actions[j][2];l=actions[j++][3];}game.step(t,x,mask,l);}
 if(ticks===MAX_TICKS&&!['gameOver','victory'].includes(game.state.state))game.finish();const s=game.state;if(!['gameOver','victory'].includes(s.state)||j!==actions.length||!integer(s.score,0,1000000))throw Error('Incomplete block replay');
 return {version:VERSION,ticks,score:s.score,objective:s.objective,eligible:s.score>=500&&s.objective>=5,terminal:s.state};
}
