// Native Santa Invaders fixed-step gameplay; renderer and audio are not part of verification.
export const VERSION='invaders-replay-v4',MAX_TICKS=432000;
export function difficultyFor(wave){
  const n=Math.max(0,wave-1);
  const master=Math.min(13,Math.max(0,wave-15));
  return {
    speed:Math.min(78,19+n*5)+master*2,
    volleyTime:Math.max(.60,2.35-n*.15)-master*.012,
    projectileSpeed:Math.min(280,152+n*13)+master*4,
    drop:Math.min(16,9+Math.floor(n/2))+Math.floor(master/4),
    grace:Math.max(.9,2.0-n*.12)-master*.01
  };
}

const integer=(v,l,h)=>Number.isSafeInteger(v)&&v>=l&&v<=h;
export function createInvaders(seed){
const W=360,H=600,VIEW_H=568,TILE=16,COLS=9,STEP_X=32,STEP_Y=32;
const ICE_LINE_Y=H-112, INVADER_W=24,INVADER_H=25, GRASS_LEFT=33,GRASS_RIGHT=327;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
// Each wave uses an actual Christmas silhouette, authored on a 9-column
// pixel grid. Empty cells remain empty: no filler rows or generic swarms.
const FORMATIONS=[
  {name:"DIAMOND",rows:["....X....","...XXX...","...X.X...","....X...."]} ,
  {name:"HOOK",rows:["...XXXX..","..XX..XX.","......XX.",".....XX..",".....XX..",".....XX..",".....XX.."]} ,
  {name:"PINE",rows:["....X....","...XXX...","...XXX...","..XXXXX..",".XXXXXXX.","....X....","....X...."]} ,
  {name:"BOOT",rows:["..XXXXX..","..XX.....","..XX.....","..XX.....","..XXXXXX.","..XXXXXXX","...XXXXX."]} ,
  {name:"SNOWMAN",rows:["...XXX...","..XXXXX..","...XXX...","..XXXXX..",".XXXXXXX.",".XXXXXXX.","..XXXXX.."]} ,
  {name:"STAR",rows:["....X....","...XXX...","XXXXXXXXX",".XXXXXXX.","..XXXXX..","...X.X...","..X...X.."]} ,
  {name:"CRATE",rows:["...X.X...","...XXX...","..XXXXX..",".XXXXXXX.",".XX.X.XX.",".XX.X.XX.",".XXXXXXX."]} ,
  {name:"RING",rows:["...XXX...","..X...X..",".X.....X.",".X.....X.",".X.....X.","..X...X..","...XXX..."]} ,
  {name:"BELL",rows:["....X....","...XXX...","..XXXXX..","..XXXXX..",".XXXXXXX.",".XXXXXXX.","XXXXXXXXX","....X...."]} ,
  {name:"PEAK",rows:[".....X...","....XX...","...XXX...","..XXXX...","..XXXXX..",".XXXXXXX.","XXXXXXXXX"]} ,
  {name:"SNOWFLAKE",rows:["..X.X.X..","...XXX...","XXXXXXXXX","..XXXXX..","XXXXXXXXX","...XXX...","..X.X.X.."]} ,
  {name:"GOLEM",rows:["...XXX...","...XXX...",".X.XXX.X.","XXXXXXXXX","...XXX...","..XX.XX..","..XX.XX.."]} 
];
function formationFor(wave){
  const pattern=FORMATIONS[(wave-1)%FORMATIONS.length];
  // Preserve the orientation of recognisable holiday icons (especially candy canes).
  // After all twelve shapes, replay them at higher difficulty.
  return {name:pattern.name,rows:pattern.rows};
}

let objective=0,s=seed>>>0;
function randomGame(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;}
const gameRand=(a,b)=>a+randomGame()*(b-a),clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const tone=()=>{},particle=()=>{},hud=()=>{},showBanner=()=>{},closePanel=()=>{};
const ui={banner:{classList:{remove(){}}}};
const held={left:false,right:false,fire:false};
const player={x:W/2,y:H-79,hurt:0,rapid:0,spread:0,shield:0,heat:0,jammed:false,fireCooldown:0,moveAnimation:0};
const game={state:"ready",returnTo:"ready",score:0,lives:3,wave:1,time:0,
  fx:[],shots:[],enemyShots:[],invaders:[],forts:[],special:null,
  direction:1,gridX:20,gridY:84,fireClock:1.7,specialClock:14,
  grace:0,transition:0,ingress:0,ingressTotal:0,flash:0,shake:0,bannerTimer:0,
  rules:difficultyFor(1),startCount:0,formationName:"SCOUTS",overReason:""};
const THEMES=[
 {name:"FROSTED FOREST",sky:"#173d60",horizon:"#84bdd0",mount:"#476d91",snow:"#c5e4ef",ice:"#8ebed5",tree:"#27566b",light:"#ffe4a1"},
 {name:"AURORA NIGHT",sky:"#142344",horizon:"#527f98",mount:"#354f76",snow:"#a9d2e5",ice:"#79a9c9",tree:"#254b66",light:"#9aefcf"},
 {name:"CHRISTMAS EVE",sky:"#553b63",horizon:"#e5afac",mount:"#756a91",snow:"#e5dce8",ice:"#a9bdd8",tree:"#455675",light:"#ffdd93"},
 {name:"POLAR DAWN",sky:"#2b5578",horizon:"#e4d3bd",mount:"#7291aa",snow:"#d1e9ef",ice:"#a4c9de",tree:"#35617b",light:"#fff1bd"}
];
function themeFor(wave){return THEMES[Math.floor((wave-1)/3)%THEMES.length]}
function makeForts(){
  game.forts=[];
  for(let base=0;base<4;base++)for(let row=0;row<2;row++)for(let col=0;col<3;col++){
    if(row===1&&col===1)continue;
    game.forts.push({x:30+base*84+col*13,y:H-172+row*13,hp:3});
  }
}
function spawnWave(){
  game.invaders=[];
  game.rules=difficultyFor(game.wave);
  const formation=formationFor(game.wave);
  game.formationName=formation.name;
  game.gridY=110;game.direction=1;game.ingress=0;
  // Centre the occupied columns, not the unused cells at the edges, so a
  // small bauble or candy cane appears centred instead of to one side.
  const used=[];
  for(let row=0;row<formation.rows.length;row++)
    for(let col=0;col<COLS;col++)if(formation.rows[row][col]==="X")used.push(col);
  const first=Math.min(...used),last=Math.max(...used);
  game.gridX=(W-((last-first)*STEP_X+INVADER_W))/2-first*STEP_X;
  game.fireClock=game.rules.volleyTime;
  game.specialClock=gameRand(6,10);game.special=null;
  game.shots=[];game.enemyShots=[];game.grace=game.rules.grace;
  // Reserve the horned devil sprite exclusively for the armoured class.
  const types=["ginger","slime","rabbit"];
  for(let row=0;row<formation.rows.length;row++){
    for(let col=0;col<COLS;col++){
      if(formation.rows[row][col]!=="X")continue;
      const armoured=game.wave>=3&&(row*3+col+game.wave)%Math.max(2,6-Math.floor(game.wave/3))===0;
      game.invaders.push({type:armoured?"devil":types[(row+game.wave-1)%types.length],
        row,col,alive:true,armoured,hp:armoured?2:1,points:Math.max(10,40-row*5),variant:(row+col)%6,ingressIndex:game.invaders.length});
    }
  }
  game.startCount=game.invaders.length;game.ingressTotal=(game.startCount-1)*.045+.90;
  makeForts();hud();
}
function xy(e){const x=game.gridX+e.col*STEP_X,y=game.gridY+e.row*STEP_Y;if(game.state==="ingress"){const t=clamp((game.ingress-e.ingressIndex*.045)/.90,0,1);if(t<.35)return{x:168,y:35+(88-35)*smooth(t/.35)};const f=smooth((t-.35)/.65);return{x:168+(x-168)*f,y:88+(y-88)*f}}return{x,y}}
function overlap(ax,ay,aw,ah,bx,by,bw,bh){
  return ax<bx+bw&&ax+aw>bx&&ay<by+bh&&ay+ah>by;
}
// Enemy bodies smash ice shields on contact, without losing the invader.
// Every segment shatters once; subsequent frames cannot repeatedly damage it.
function shatterOnContact(enemies){
  let broken=0;
  for(const e of enemies){
    const p=xy(e);
    if(p.y+INVADER_H<H-174||p.y>ICE_LINE_Y)continue;
    for(const f of game.forts){
      if(f.hp<=0)continue;
      if(!overlap(p.x,p.y,INVADER_W,INVADER_H,f.x,f.y,13,13))continue;
      f.hp=0;broken++;
      particle(f.x+6,f.y+6,"#8ccbe7",9);
      particle(f.x+6,f.y+6,"#ecfcff",5);
    }
  }
  if(broken)tone(225,.075,"triangle",.032);
  return broken;
}

function end(reason=''){game.state='over';game.overReason=reason;}
function begin(){
  game.score=0;game.wave=1;game.lives=3;game.time=0;game.fx=[];
  player.x=W/2;player.hurt=0;player.rapid=0;player.spread=0;player.shield=0;player.heat=0;player.jammed=false;player.fireCooldown=0;
  game.overReason="";spawnWave();game.state="ingress";closePanel();
  showBanner("WAVE 01 · "+game.formationName);
  tone(660,.1,"triangle",.05);
}
function damagePlayer(){
  if(game.state!=="playing"||player.hurt>0||game.lives<=0)return;
  if(player.shield>0){player.shield=0;player.hurt=.65;particle(player.x,player.y,"#91edee",18);showBanner("SHIELD SAVED YOU!");tone(440,.12,"triangle",.04);return;}
  game.lives=Math.max(0,game.lives-1);player.hurt=1.55;game.shake=4;game.flash=.17;
  particle(player.x,player.y,"#d55a5d",18);hud();tone(165,.15,"sawtooth",.055);
  if(game.lives<=0)end();
}
function addScore(n){game.score+=n;hud()}
function fire(){
  if(game.state!=="playing"||player.fireCooldown>0||player.jammed)return;
  game.shots.push({x:player.x,y:player.y-23,vy:-490,r:4});
  if(player.spread>0)for(const vx of [-115,115])game.shots.push({x:player.x,y:player.y-23,vx,vy:-470,r:4});
  player.fireCooldown=player.rapid>0?.105:.24;
  player.heat=Math.min(1,player.heat+(player.rapid>0?.085:.17));
  if(player.heat>=1){player.jammed=true;showBanner("RELEASE FIRE TO COOL");tone(180,.09,"triangle",.035);}
  tone(player.rapid>0?850:720,.025,"triangle",.024);
}
function enemyFire(){
  const choices=[];
  for(let col=0;col<COLS;col++){
    const line=game.invaders.filter(e=>e.alive&&e.col===col);
    if(line.length)choices.push(line[line.length-1]);
  }
  if(!choices.length)return;
  const e=choices[Math.floor(randomGame()*choices.length)],p=xy(e);
  // Every wave pressures stationary players; shots lock onto the current
  // position at launch, not the player during flight, so they are dodgeable.
  const mode=Math.floor((game.wave-1)/3)%3;
  const travel=Math.max(.25,(player.y-(p.y+12))/game.rules.projectileSpeed);
  const vx=clamp((player.x-p.x-12)/travel,-175,175);
  game.enemyShots.push({x:p.x+12,y:p.y+12,vx,vy:game.rules.projectileSpeed,r:4});
  if(mode===2&&choices.length>1){
    const other=choices[(choices.indexOf(e)+Math.ceil(choices.length/2))%choices.length],q=xy(other);
    game.enemyShots.push({x:q.x+12,y:q.y+12,vx:0,vy:game.rules.projectileSpeed*.9,r:4});
  }
  particle(p.x+12,p.y+18,"#f5a285",5);
}
function hit(b,x,y,w,h){return b.x+b.r>x&&b.x-b.r<x+w&&b.y+b.r>y&&b.y-b.r<y+h}
function nextWave(){
  addScore(100+Math.min(game.wave,15)*30);game.wave++;spawnWave();
  game.transition=1.6;game.state="between";
  showBanner("WAVE "+String(game.wave).padStart(2,"0")+" · "+game.formationName+((game.wave-1)%3===0?" · "+themeFor(game.wave).name:""));
  tone(920,.15,"triangle",.05);
}
function move(dt){
  game.time+=dt;
  player.hurt=Math.max(0,player.hurt-dt);
  player.rapid=Math.max(0,player.rapid-dt);
  player.spread=Math.max(0,player.spread-dt);
  player.shield=Math.max(0,player.shield-dt);
  player.fireCooldown=Math.max(0,player.fireCooldown-dt);
  // Holding FIRE cannot recharge it; short deliberate bursts and release can.
  if(!held.fire){player.heat=Math.max(0,player.heat-dt*.72);if(player.jammed&&player.heat<=.25)player.jammed=false;}
  game.shake=Math.max(0,game.shake-35*dt);
  game.flash=Math.max(0,game.flash-dt);
  if(game.state==="playing")game.grace=Math.max(0,game.grace-dt);
  if(game.bannerTimer>0){game.bannerTimer-=dt;if(game.bannerTimer<=0)ui.banner.classList.remove("on")}
  for(let i=game.fx.length-1;i>=0;i--){
    const p=game.fx[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*dt;p.left-=dt;
    if(p.left<=0)game.fx.splice(i,1);
  }
  if(game.state==="between"){game.transition-=dt;if(game.transition<=0)game.state="ingress";return}
  if(game.state==="ingress"){const dir=Number(held.right)-Number(held.left);player.x=clamp(player.x+dir*240*dt,25,W-25);player.moveAnimation+=dt*(dir?8:5);game.ingress+=dt;if(game.ingress>=game.ingressTotal){game.ingress=game.ingressTotal;game.grace=game.rules.grace;game.state="playing";}return;}
  if(game.state!=="playing")return;
  const dir=Number(held.right)-Number(held.left);
  player.x=clamp(player.x+dir*240*dt,25,W-25);
  player.moveAnimation+=dt*(dir?8:5);
  if(held.fire)fire();
  const live=game.invaders.filter(e=>e.alive);
  const speed=game.rules.speed*(1+(1-live.length/game.startCount)*.72);
  game.gridX+=game.direction*speed*dt;
  if(live.length){
    const xs=live.map(xy),left=Math.min(...xs.map(p=>p.x)),right=Math.max(...xs.map(p=>p.x+24));
    if((game.direction>0&&right>GRASS_RIGHT)||(game.direction<0&&left<GRASS_LEFT)){
      game.gridX+=game.direction>0?GRASS_RIGHT-right:GRASS_LEFT-left;
      game.direction*=-1;game.gridY+=game.rules.drop;
      tone(180,.025,"square",.01);
    }
    shatterOnContact(live);
    if(live.some(e=>xy(e).y+INVADER_H>=ICE_LINE_Y)){
      end("The invaders crossed the ice line. Protect it next time!");return
    }
  }
  game.fireClock-=dt;
  if(game.fireClock<=0&&game.grace<=0){
    enemyFire();game.fireClock=game.rules.volleyTime*gameRand(.85,1.15);
  }
  game.specialClock-=dt;
  if(game.specialClock<=0&&!game.special){
    game.special={x:180,y:35,vx:gameRand(60,85)*(game.wave%2?1:-1),kind:["rapid","spread","shield"][(game.wave-1)%3],phase:"entering",age:0};
    game.specialClock=gameRand(11,16);
  }
  if(game.special){const b=game.special;b.age+=dt;
    if(b.phase==="entering"){const f=smooth(b.age/.70);b.y=35+(86-35)*f;if(b.age>=.70){b.y=86;b.phase="flying";b.age=0;}}
    else if(b.phase==="flying"){b.x+=b.vx*dt;if(b.x>313){b.x=313-(b.x-313);b.vx=-Math.abs(b.vx);}else if(b.x<47){b.x=47+(47-b.x);b.vx=Math.abs(b.vx);}if(b.age>=9){b.exitStartX=b.x;b.phase="exiting";b.age=0;}}
    else{const t=clamp(b.age/.70,0,1);if(t<.65){b.x=b.exitStartX+(180-b.exitStartX)*smooth(t/.65);b.y=86;}else{b.x=180;b.y=86+(35-86)*smooth((t-.65)/.35);}if(b.age>=.70)game.special=null;}
  }
  for(let i=game.shots.length-1;i>=0;i--){
    const b=game.shots[i];b.y+=b.vy*dt;b.x+=(b.vx||0)*dt;
    if(b.y<-8||b.x<-8||b.x>W+8){game.shots.splice(i,1);continue}
    let used=false;
    if(game.special?.phase==="flying"&&hit(b,game.special.x-17,game.special.y-14,34,30)){
      particle(game.special.x,game.special.y,"#ffd57a",20);
      const kind=game.special.kind||"rapid";game.special=null;addScore(175);
      if(kind==="spread"){player.spread=8;showBanner("TRIPLE SHOT!");}
      else if(kind==="shield"){player.shield=12;showBanner("ICE SHIELD!");}
      else {player.rapid=7;showBanner("RAPID FIRE!");}
      tone(1050,.14,"triangle",.07);used=true;
    }
    if(!used)for(const e of game.invaders){
      if(!e.alive)continue;const p=xy(e);
      if(hit(b,p.x,p.y,24,25)){
        used=true;
        if((e.hp||1)>1){e.hp--;particle(p.x+12,p.y+12,"#9af1f4",12);particle(p.x+12,p.y+12,"#f5feff",7);tone(330,.04,"triangle",.03);break;}
        e.alive=false;objective++;addScore(e.points);
        particle(p.x+12,p.y+12,"#d9a764",12);tone(500+e.points*6,.06,"triangle",.04);
        break;
      }
    }
    if(!used)for(const f of game.forts){
      if(f.hp<=0)continue;
      if(hit(b,f.x,f.y,13,13)){f.hp--;used=true;particle(b.x,b.y,"#b1dae7",4);break}
    }
    if(used)game.shots.splice(i,1);
  }
  for(let i=game.enemyShots.length-1;i>=0;i--){
    const b=game.enemyShots[i];b.y+=b.vy*dt;b.x+=(b.vx||0)*dt;
    if(b.y>H+8||b.x<-8||b.x>W+8){game.enemyShots.splice(i,1);continue}
    let used=false;
    for(const f of game.forts){
      if(f.hp<=0)continue;
      if(hit(b,f.x,f.y,13,13)){f.hp--;used=true;particle(b.x,b.y,"#b1dae7",4);break}
    }
    if(!used&&player.hurt<=0&&hit(b,player.x-15,player.y-15,30,31)){
      damagePlayer();used=true;
    }
    if(used)game.enemyShots.splice(i,1);
  }
  if(game.state==="playing"&&!game.invaders.some(e=>e.alive))nextWave();
}

begin();
return{step(t,target,mask){held.left=!!(mask&1);held.right=!!(mask&2);held.fire=!!(mask&4);if(target>=0&&['playing','ingress'].includes(game.state)&&!(mask&3))player.x=clamp(player.x+clamp(target/10-player.x,-4,4),25,W-25);move(1/60);},finish(){end('Time limit')},get state(){return{game,player,objective};}};
}
