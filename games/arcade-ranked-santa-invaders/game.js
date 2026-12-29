/* Snowball Defence: GameBox / Workshop Watch Christmas pixel-art family.
   Real frames: Admurin Monster Pack 82 + 85, rabbit pack; terrain: Gherwit winter atlas.
   Every gameplay character is loaded from its existing licensed pack, never generated. */
(()=>{
"use strict";
const W=360,H=600,VIEW_H=568,TILE=16,COLS=9,STEP_X=32,STEP_Y=32;
const ICE_LINE_Y=H-112, INVADER_W=24,INVADER_H=25;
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
function difficultyFor(wave){
  const n=Math.max(0,wave-1);
  const master=fairSteering()?Math.min(13,Math.max(0,wave-15)):0;
  return {
    speed:Math.min(78,19+n*5)+master*2,
    volleyTime:Math.max(.60,2.35-n*.15)-master*.012,
    projectileSpeed:Math.min(280,152+n*13)+master*4,
    drop:Math.min(16,9+Math.floor(n/2))+Math.floor(master/4),
    grace:Math.max(.9,2.0-n*.12)-master*.01
  };
}
const $=id=>document.getElementById(id),canvas=$("game"),ctx=canvas.getContext("2d");
ctx.imageSmoothingEnabled=false;
const managed=false;
const MAX_RANKED_TICKS=432000,CONTROL_ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
let challenge=null,started=false,submitted=false,tick=0,accumulator=0,actions=[],controls='',rankedScore=null,rankingExpired=false,mask=0,lastMask=0,pendingX=-1,seedState=1;
const fairSteering=()=>challenge?.version==='invaders-replay-v3';
const endurance=()=>fairSteering()||challenge?.version==='invaders-replay-v2',scoreForRank=()=>rankingExpired?rankedScore:game.score;
function randomGame(){seedState=(Math.imul(seedState,1664525)+1013904223)>>>0;return seedState/4294967296;}
const gameRand=(a,b)=>a+randomGame()*(b-a);
const ui={score:$("score"),wave:$("wave"),lives:$("lives"),banner:$("waveBanner"),asset:$("assetStatus"),
  hero:$("heroCanvas"),overlay:$("overlay"),title:$("overlayTitle"),text:$("overlayText"),primary:$("primaryButton"),
  secondary:$("secondaryButton"),sound:$("soundButton"),result:$("resultStrip"),
  endScore:$("endScore"),endBest:$("endBest"),hint:$("controlsHint"),announce:$("announce")};
const ASSETS={
  ground:"../workshop-watch/assets/vendor/gherwit/winter/Winter-Download/Winter-tiles.png",
  defenderIdle:"../shared/arcade-all-season/neutral-hero.png",
  defenderMove:"../shared/arcade-all-season/neutral-heroMove.png",
  ginger:"../shared/arcade-all-season/neutral-ginger.png",
  slime:"../shared/arcade-all-season/neutral-slime.png",
  devil:"../shared/arcade-all-season/neutral-devil.png",
  boss:"../shared/arcade-all-season/neutral-boss.png",
  rabbit:"../workshop-watch/assets/vendor/admurin/rabbits/Monster%20Pack%20(Free)/Spritesheets/Updated%20Rabbit%20Horned/Rabbit_Horned_Move.png"
};
const images={},spriteBounds={},clamp=(v,min,max)=>Math.max(min,Math.min(max,v)),rand=(a,b)=>a+Math.random()*(b-a);
let ready=false,failed=false,audio=null,soundOn=true;
try{soundOn=localStorage.getItem("gamebox-santa-invaders-sound")!=="off"}catch(e){}
let best=0;try{best=Number(localStorage.getItem("gamebox-santa-invaders-best")||0)||0}catch(e){}
const held={left:false,right:false,fire:false};
const player={x:W/2,y:H-79,hurt:0,rapid:0,spread:0,shield:0,heat:0,jammed:false,fireCooldown:0,moveAnimation:0};
const game={state:"ready",returnTo:"ready",score:0,lives:3,wave:1,time:0,
  fx:[],shots:[],enemyShots:[],invaders:[],forts:[],special:null,
  direction:1,gridX:20,gridY:84,fireClock:1.7,specialClock:14,
  grace:0,transition:0,flash:0,shake:0,bannerTimer:0,
  rules:difficultyFor(1),startCount:0,formationName:"SCOUTS",overReason:""};
function tone(freq=520,length=.055,type="square",vol=.022){
  if(!soundOn)return;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!audio)audio=new AC();
    if(audio.state==="suspended")audio.resume();
    const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;
    o.type=type;o.frequency.setValueAtTime(freq,now);
    o.frequency.exponentialRampToValueAtTime(Math.max(80,freq*.7),now+length);
    g.gain.setValueAtTime(vol,now);g.gain.exponentialRampToValueAtTime(.001,now+length);
    o.connect(g);g.connect(audio.destination);o.start(now);o.stop(now+length+.01);
  }catch(e){}
}
function announce(message){ui.announce.textContent=message}
function showBanner(message){
  ui.banner.textContent=message;ui.banner.classList.add("on");game.bannerTimer=1.45;announce(message);
}
function saveBest(){
  const value=scoreForRank();if(value<=best)return;best=value;
  try{localStorage.setItem("gamebox-santa-invaders-best",String(best))}catch(e){}
}
function hud(){
  ui.score.textContent=String((window.elfArcadeDisplayPoints?.(scoreForRank())??scoreForRank())).padStart(6,"0");
  ui.wave.textContent=String(game.wave).padStart(2,"0");
  ui.lives.textContent="♥ ".repeat(Math.max(0,game.lives)).trim()||"—";
  if(managed)window.parent.postMessage({type:"elflympics-invaders-hud",game:"santa-invaders",score:game.score,lives:game.lives},location.origin);
}
// Use a stable alpha envelope across every animation frame, so different
// amounts of transparent padding cannot make characters jump or overlap.
function measureSprites(){
  const c=document.createElement("canvas");c.width=128;c.height=128;
  const g=c.getContext("2d");if(!g||typeof g.getImageData!=="function")return;
  for(const [key,img] of Object.entries(images)){
    if(key==="ground")continue;
    let l=128,t=128,r=-1,b=-1;
    for(let y=0;y<img.naturalHeight;y+=128)for(let x=0;x<img.naturalWidth;x+=128){
      g.clearRect(0,0,128,128);g.drawImage(img,x,y,128,128,0,0,128,128);
      const pixels=g.getImageData(0,0,128,128)?.data;if(!pixels)continue;
      for(let p=0;p<128*128;p++)if(pixels[p*4+3]>=24){
        const px=p%128,py=p>>7;l=Math.min(l,px);t=Math.min(t,py);r=Math.max(r,px);b=Math.max(b,py);
      }
    }
    if(r>=l)spriteBounds[key]={l,t,w:r-l+1,h:b-t+1};
  }
  const a=spriteBounds.defenderIdle,b=spriteBounds.defenderMove;
  if(a&&b){const l=Math.min(a.l,b.l),t=Math.min(a.t,b.t);
    const common={l,t,w:Math.max(a.l+a.w,b.l+b.w)-l,h:Math.max(a.t+a.h,b.t+b.h)-t};
    spriteBounds.defenderIdle=spriteBounds.defenderMove=common;}
}
function sprite(key,col,row,x,y,dim=128,alpha=1){
  const img=images[key];if(!img||!img.complete||!img.naturalWidth)return;
  const cols=key==="defenderIdle"||key==="boss"?4:6,cell=128;
  const c=((col%cols)+cols)%cols,r=clamp(row|0,0,Math.floor(img.naturalHeight/cell)-1);
  ctx.save();ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=false;
  const bounds=spriteBounds[key];
  if(bounds){
    const size=dim>=168?37:dim>=150?35:28;
    const scale=Math.min(size/bounds.w,size/bounds.h);
    const w=bounds.w*scale,h=bounds.h*scale;
    ctx.drawImage(img,c*cell+bounds.l,r*cell+bounds.t,bounds.w,bounds.h,Math.round(x-w/2),Math.round(y-h/2),Math.round(w),Math.round(h));
  }else ctx.drawImage(img,c*cell,r*cell,cell,cell,Math.round(x-dim/2),Math.round(y-dim/2),dim,dim);
  ctx.restore();
}
function tile(c,r,x,y,scale=1,target=ctx){
  const im=images.ground;if(!im||!im.complete||!im.naturalWidth)return;
  const s=TILE*scale;
  target.drawImage(im,c*TILE,r*TILE,TILE,TILE,Math.round(x),Math.round(y),s,s);
}
function tree(x,y,target=ctx){
  for(let row=0;row<3;row++)for(let col=0;col<3;col++)
    tile(9+col,6+row,x+col*TILE,y+row*TILE,1,target);
}
// A continuous frozen crossing, made from the same Gherwit winter ground
// tiles as the rest of the stage, with crisp blue ice edging. This is the
// actual gameplay boundary, not a decorative line near the defender.
function drawIceLine(target){
  const y=ICE_LINE_Y;
  for(let x=0;x<W;x+=TILE){
    tile(12,1,x,y-5,1,target);
    target.fillStyle="#6caac7";target.fillRect(x,y+5,TILE,3);
    target.fillStyle="#b5e6f5";target.fillRect(x,y-4,TILE,10);
    target.fillStyle="#e9faff";target.fillRect(x+1,y-4,13,2);
    target.fillStyle="#85c3dc";target.fillRect(x+1,y+2,13,2);
    target.fillStyle="#468ba9";target.fillRect(x,y+7,TILE,2);
    if((x/TILE)%3===0){
      target.fillStyle="#ffffff";target.fillRect(x+3,y-2,5,2);
      target.fillStyle="#7ebbd5";target.fillRect(x+9,y+1,2,3);
    }
  }
}
const THEMES=[
 {name:"FROSTED FOREST",sky:"#173d60",horizon:"#84bdd0",mount:"#476d91",snow:"#c5e4ef",ice:"#8ebed5",tree:"#27566b",light:"#ffe4a1"},
 {name:"AURORA NIGHT",sky:"#142344",horizon:"#527f98",mount:"#354f76",snow:"#a9d2e5",ice:"#79a9c9",tree:"#254b66",light:"#9aefcf"},
 {name:"TWILIGHT PASS",sky:"#553b63",horizon:"#e5afac",mount:"#756a91",snow:"#e5dce8",ice:"#a9bdd8",tree:"#455675",light:"#ffdd93"},
 {name:"POLAR DAWN",sky:"#2b5578",horizon:"#e4d3bd",mount:"#7291aa",snow:"#d1e9ef",ice:"#a4c9de",tree:"#35617b",light:"#fff1bd"}
];
function themeFor(wave){return THEMES[Math.floor((wave-1)/3)%THEMES.length]}
function poly(g,color,points){
  g.fillStyle=color;g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.fill();
}
function pine(g,x,y,s,t){
  g.fillStyle="#594d5e";g.fillRect(x-2*s,y-5*s,4*s,11*s);
  for(let n=0;n<3;n++){
    const top=y-(27-n*7)*s,wide=(7+n*3)*s;
    poly(g,t.tree,[[x,top],[x-wide,top+15*s],[x+wide,top+15*s]]);
    poly(g,t.snow,[[x,top],[x-wide*.65,top+10*s],[x-1*s,top+7*s],[x+wide*.45,top+11*s]]);
  }
}
let backdrop=null,backdropTheme=-1;
/* Match the exact cached native winter biome outside the portrait
   collision area. Mirroring at each boundary makes the panorama continuous;
   this is scenery only, not a second simulation or wider hit region. */
let panorama=null,panoramaTheme=-1;
function syncPanorama(index){
 if(!matchMedia("(hover:hover) and (pointer:fine)").matches||!backdrop||panoramaTheme===index)return;
 if(!panorama){panorama=document.createElement("canvas");panorama.id="arcadeLandscape";panorama.setAttribute("aria-hidden","true");panorama.width=W*5;panorama.height=VIEW_H;canvas.before(panorama)}
 const g=panorama.getContext("2d");g.imageSmoothingEnabled=false;g.clearRect(0,0,panorama.width,panorama.height);
 for(let n=0;n<5;n++){g.save();g.translate(n*W+(n%2?W:0),0);g.scale(n%2?-1:1,1);g.drawImage(backdrop,0,0,W,VIEW_H,0,0,W,VIEW_H);g.restore()}
 panoramaTheme=index;
}
function background(){
  if(!ready){ctx.fillStyle="#cbe4ee";ctx.fillRect(0,0,W,H);return;}
  const index=Math.floor((game.wave-1)/3)%THEMES.length,t=THEMES[index];
  if(!backdrop||backdropTheme!==index){
    backdropTheme=index;backdrop=document.createElement("canvas");backdrop.width=W;backdrop.height=H;
    const g=backdrop.getContext("2d");
    const grad=g.createLinearGradient?.(0,0,0,H);
    if(grad){grad.addColorStop(0,t.sky);grad.addColorStop(.42,t.horizon);grad.addColorStop(.75,t.snow);grad.addColorStop(1,t.ice);}
    g.fillStyle=grad||t.horizon;g.fillRect(0,0,W,H);
    // Seeded decorative details: no flicker and no impact on gameplay RNG.
    for(let n=0;n<45;n++){const x=(n*103+17)%W,y=(n*67+11)%205;g.fillStyle=n%5===0?t.light:"rgba(255,255,255,.55)";g.fillRect(x,y,n%5===0?2:1,n%5===0?2:1);}
    if(index===1){for(let n=0;n<8;n++)poly(g,"rgba(100,243,194,.055)",[[0,42+n*5],[90,14+n*5],[190,45+n*6],[280,18+n*7],[360,45+n*4],[360,66+n*5],[280,42+n*7],[190,70+n*6],[90,35+n*5],[0,62+n*5]]);}
    poly(g,t.mount,[[0,245],[0,162],[38,108],[80,158],[135,81],[188,160],[241,111],[300,178],[360,107],[360,245]]);
    poly(g,t.snow,[[100,123],[135,81],[169,132],[147,119],[135,132],[123,115]]);
    poly(g,t.snow,[[215,142],[241,111],[270,149],[247,139],[241,146],[231,134]]);
    g.fillStyle=t.snow;g.fillRect(0,236,W,H-236);
    for(let i=0;i<12;i++){let x=(i*97+13)%W;pine(g,x,235+(i%3)*13,.7+(i%3)*.12,t);}
    poly(g,t.ice,[[0,294],[85,264],[172,280],[256,260],[360,278],[360,H],[0,H]]);
    poly(g,t.snow,[[0,293],[85,264],[172,280],[256,260],[360,278],[360,298],[250,281],[172,300],[82,286],[0,315]]);
    // Quiet central fighting surface with small, low-contrast ice facets.
    for(let n=0;n<46;n++){const x=(n*137+41)%W,y=310+(n*53)%278;g.fillStyle="rgba(255,255,255,.16)";g.fillRect(x,y,12+(n%4)*7,1);}
    for(const [x,y] of [[4,319],[W-5,334],[9,443],[W-12,462]])pine(g,x,y,.8,t);
    // Warm lights mark the defended side without obscuring the collision line.
    g.fillStyle="rgba(30,63,90,.18)";g.fillRect(0,ICE_LINE_Y+10,W,H-ICE_LINE_Y-10);
    drawIceLine(g);
    for(let x=8;x<W;x+=28){g.fillStyle=t.light;g.fillRect(x,ICE_LINE_Y+11,3,3);}
  }
  syncPanorama(index);ctx.drawImage(backdrop,0,0);
  for(let i=0;i<26;i++){
    const y=(i*71+game.time*(11+i%5*4))%H,x=(i*113+game.time*(3+i%3))%W;
    ctx.fillStyle=i%4===0?"rgba(255,255,255,.65)":"rgba(255,255,255,.35)";
    ctx.fillRect(Math.round(x),Math.round(y),i%4===0?2:1,i%4===0?2:1);
  }
}
function renderHeroPreview(){
  // Draw directly from the approved source sprites and tiles; no CSS frame-cropping.
  if(!ready||!ui.hero)return;
  const g=ui.hero.getContext("2d");if(!g)return;
  const w=ui.hero.width,h=ui.hero.height;
  g.imageSmoothingEnabled=false;g.clearRect(0,0,w,h);
  for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16)tile(12,1,x,y,1,g);
  tree(-18,6,g);tree(w-29,2,g);
  for(const [x,y] of [[30,74],[110,33],[229,77],[277,34]])tile(1,1,x,y,1,g);
  const char=(name,frame,row,x,y,dim,cols)=>{
    const im=images[name];if(!im)return;
    g.drawImage(im,frame*128,row*128,128,128,
      Math.round(x-dim/2),Math.round(y-dim/2),dim,dim);
  };
  char("defenderIdle",1,0,61,73,154,4);
  char("ginger",0,2,153,53,134,6);
  char("slime",1,2,211,67,122,6);
  char("devil",0,2,268,48,138,6);
  // Gameplay-like projectile trail belongs to the preview, not to faux enemy art.
  for(const [x,y] of [[93,66],[105,48],[116,30]]){
    g.fillStyle="#448eac";g.fillRect(x-3,y-3,7,7);
    g.fillStyle="#f7feff";g.fillRect(x-2,y-2,5,5);
  }
}
function projectile(x,y,enemy=false){
  x=Math.round(x);y=Math.round(y);
  if(typeof ctx.arc==="function"){
    ctx.fillStyle=enemy?"#883e55":"#3b8bae";ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=enemy?"#ff9b8a":"#e7f8ff";ctx.beginPath();ctx.arc(x,y,3.7,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#fff";ctx.fillRect(x-2,y-2,2,2);
  }else{ctx.fillStyle=enemy?"#a64448":"#72b4c9";ctx.fillRect(x-4,y-4,9,9);ctx.fillStyle=enemy?"#f4a0a3":"#fff";ctx.fillRect(x-3,y-3,6,6);}
}
function particle(x,y,color,count=11){
  for(let n=0;n<count;n++)game.fx.push({x,y,vx:rand(-95,95),vy:rand(-110,50),
    left:rand(.17,.52),color,sz:rand(1.8,4)});
}
function makeForts(){
  game.forts=[];
  for(let base=0;base<4;base++)for(let row=0;row<2;row++)for(let col=0;col<3;col++){
    if(row===1&&col===1)continue;
    game.forts.push({x:30+base*84+col*13,y:H-172+row*13,hp:3});
  }
}
function fort(f){
  if(f.hp<=0)return;
  ctx.save();ctx.imageSmoothingEnabled=false;
  // Gherwit snow tile with distinct cold-blue raised ice edging.
  ctx.fillStyle="#3c8fb3";ctx.fillRect(f.x-1,f.y-1,15,15);
  tile(12,1,f.x,f.y,.8);
  ctx.fillStyle="#c8eefa";ctx.fillRect(f.x+1,f.y+1,11,2);
  ctx.fillStyle="#7bbbd2";ctx.fillRect(f.x+1,f.y+11,11,2);
  if(f.hp<3){
    ctx.strokeStyle="#356d8b";ctx.lineWidth=1;ctx.beginPath();
    ctx.moveTo(f.x+4,f.y+2);ctx.lineTo(f.x+7,f.y+6);ctx.lineTo(f.x+5,f.y+9);
    if(f.hp===1){ctx.moveTo(f.x+7,f.y+6);ctx.lineTo(f.x+12,f.y+8);ctx.lineTo(f.x+11,f.y+12);}
    ctx.stroke();
  }
  ctx.restore();
}
function spawnWave(){
  game.invaders=[];
  game.rules=difficultyFor(game.wave);
  const formation=formationFor(game.wave);
  game.formationName=formation.name;
  game.gridY=70;game.direction=1;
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
        row,col,alive:true,armoured,hp:armoured?2:1,points:Math.max(10,40-row*5),variant:(row+col)%6});
    }
  }
  game.startCount=game.invaders.length;
  makeForts();hud();
}
function xy(e){return{x:game.gridX+e.col*STEP_X,y:game.gridY+e.row*STEP_Y}}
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
function openPanel(state){
  game.state=state;ui.overlay.classList.add("show");ui.overlay.setAttribute("aria-hidden","false");
  ui.result.hidden=state!=="over";ui.sound.hidden=state==="over"||state==="help";
  ui.hint.hidden=state==="over";ui.sound.textContent=soundOn?"SOUND ON":"SOUND OFF";
  ui.secondary.hidden=state==="help"||state==="over";
  if(state==="ready"){
    ui.title.innerHTML="SNOWBALL <em>DEFENCE</em>";
    ui.text.textContent="Snowman defenders versus a marching monster invasion. Hold the line and save the workshop.";
    ui.primary.textContent=ready&&challenge?"DEFEND THE WORKSHOP":failed?"RETRY ASSETS":"LOADING THE GAME…";
    ui.primary.disabled=!(ready&&challenge)&&!failed;ui.secondary.textContent="HOW TO PLAY";
  }else if(state==="paused"){
    ui.title.innerHTML="GAME <em>PAUSED</em>";
    ui.text.textContent="One snowman. A whole army of winter creatures.";
    ui.primary.textContent="RESUME";ui.primary.disabled=false;ui.secondary.textContent=managed?"HOW TO PLAY":"RESTART RUN";
  }else if(state==="help"){
    ui.title.innerHTML="HOW TO <em>PLAY</em>";
    ui.text.textContent="Hold the arrows (or A / D) to move and FIRE (or SPACE) to throw snowballs. Three lives. Any enemy crossing the ice line ends the run immediately. Ice barriers block shots from both sides and invaders smash them on contact. Fire in bursts; release FIRE to cool. Horned armoured enemies need two hits. Shoot the bonus craft for rapid fire (7s), triple shot (8s) or a shield (12s, one hit).";
    ui.primary.textContent="GOT IT";ui.primary.disabled=false;
  }else if(state==="over"){
    ui.title.innerHTML="WORKSHOP <em>OVERRUN</em>";
    ui.text.textContent=(game.overReason||"The monsters broke through.")+(rankingExpired?' Ranked score covers the first 2 hours.':'');
    ui.primary.textContent="RUN COMPLETE";ui.primary.disabled=true;
    ui.endScore.textContent=(window.elfArcadeDisplayPoints?.(scoreForRank())??scoreForRank()).toLocaleString();ui.endBest.textContent=(window.elfArcadeDisplayPoints?.(best)??(best)).toLocaleString();
  }
}
function closePanel(){ui.overlay.classList.remove("show");ui.overlay.setAttribute("aria-hidden","true")}
function release(){
  held.left=false;held.right=false;held.fire=false;
  for(const el of document.querySelectorAll(".control"))el.classList.remove("down");
}
function begin(){
  if(!ready)return;game.score=0;game.wave=1;game.lives=3;game.time=0;game.fx=[];
  player.x=W/2;player.hurt=0;player.rapid=0;player.spread=0;player.shield=0;player.heat=0;player.jammed=false;player.fireCooldown=0;
  game.overReason="";spawnWave();game.state="playing";closePanel();
  showBanner("WAVE 01 · "+game.formationName);
  tone(660,.1,"triangle",.05);
}
function pause(){
  if(game.state!=="playing"&&game.state!=="between")return;
  game.returnTo=game.state;release();openPanel("paused");
}
function resume(){game.state=game.returnTo;closePanel()}
function end(reason=""){
  game.overReason=reason;
  release();saveBest();openPanel("over");announce("Run over. Score: "+game.score);
  tone(210,.2,"sawtooth",.05);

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
  addScore(100+(endurance()?Math.min(game.wave,15):game.wave)*30);game.wave++;spawnWave();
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
  game.grace=Math.max(0,game.grace-dt);
  if(game.bannerTimer>0){game.bannerTimer-=dt;if(game.bannerTimer<=0)ui.banner.classList.remove("on")}
  for(let i=game.fx.length-1;i>=0;i--){
    const p=game.fx[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*dt;p.left-=dt;
    if(p.left<=0)game.fx.splice(i,1);
  }
  if(game.state==="between"){game.transition-=dt;if(game.transition<=0)game.state="playing";return}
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
    if((game.direction>0&&right>W-14)||(game.direction<0&&left<14)){
      game.gridX+=game.direction>0?W-14-right:14-left;
      game.direction*=-1;game.gridY+=game.rules.drop;
      tone(180,.025,"square",.01);
    }
    shatterOnContact(live);
    if(xs.some(p=>p.y+INVADER_H>=ICE_LINE_Y)){
      end("The invaders crossed the ice line. Protect it next time!");return
    }
  }
  game.fireClock-=dt;
  if(game.fireClock<=0&&game.grace<=0){
    enemyFire();game.fireClock=game.rules.volleyTime*gameRand(.85,1.15);
  }
  game.specialClock-=dt;
  if(game.specialClock<=0&&!game.special){
    game.special={x:-35,y:35,vx:gameRand(60,85),kind:["rapid","spread","shield"][(game.wave-1)%3]};
    game.specialClock=gameRand(11,16);
  }
  if(game.special){game.special.x+=game.special.vx*dt;if(game.special.x>W+42)game.special=null}
  for(let i=game.shots.length-1;i>=0;i--){
    const b=game.shots[i];b.y+=b.vy*dt;b.x+=(b.vx||0)*dt;
    if(b.y<-8||b.x<-8||b.x>W+8){game.shots.splice(i,1);continue}
    let used=false;
    if(game.special&&hit(b,game.special.x-17,game.special.y-14,34,30)){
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
        e.alive=false;addScore(e.points);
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
// Visual motifs double as readable in-game icons. No debug-style bounding boxes.
function disc(x,y,r,color){
  ctx.fillStyle=color;
  if(typeof ctx.arc!=="function"){ctx.fillRect(x-r,y-r,r*2,r*2);return;}
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}
function crystal(x,y,r){
  poly(ctx,"#315b75",[[x,y-r-1],[x+r*.8+1,y],[x,y+r+1],[x-r*.8-1,y]]);
  poly(ctx,"#b7f0fa",[[x,y-r],[x+r*.8,y],[x,y+r],[x-r*.8,y]]);
  poly(ctx,"#56b1d0",[[x,y-r],[x,y+r],[x+r*.8,y]]);
  poly(ctx,"#ffffff",[[x,y-r],[x-r*.8,y],[x,y-1]]);
}
function snowballIcon(x,y,r){
  disc(x,y,r+1,"#245675");disc(x,y,r,"#a9dce9");disc(x-.6,y-.8,r*.8,"#f8ffff");
  disc(x-r*.35,y-r*.35,Math.max(1,r*.22),"#fff");
}
function bolt(x,y,s){
  poly(ctx,"#733746",[[x+1*s,y-7*s],[x-5*s,y+1*s],[x-1*s,y+1*s],[x-3*s,y+7*s],[x+6*s,y-2*s],[x+1*s,y-2*s],[x+4*s,y-7*s]]);
  poly(ctx,"#ffe49c",[[x+1*s,y-6*s],[x-3*s,y],[x+1*s,y],[x-1*s,y+5*s],[x+4*s,y-1*s],[x,y-1*s],[x+3*s,y-6*s]]);
}
function shieldIcon(x,y,s,damaged=false){
  poly(ctx,"#24465f",[[x-7*s,y-6*s],[x,y-8*s],[x+7*s,y-6*s],[x+6*s,y+2*s],[x,y+8*s],[x-6*s,y+2*s]]);
  poly(ctx,"#73aeca",[[x-5.5*s,y-5*s],[x,y-6.5*s],[x+5.5*s,y-5*s],[x+4.5*s,y+1.5*s],[x,y+6*s],[x-4.5*s,y+1.5*s]]);
  poly(ctx,"#e1faff",[[x-4*s,y-4*s],[x,y-5.3*s],[x,y+4.5*s],[x-3.5*s,y+1*s]]);
  if(damaged)poly(ctx,"#24465f",[[x-1*s,y-6*s],[x+1*s,y-1*s],[x-2*s,y+1*s],[x+1*s,y+5*s],[x+1*s,y+1*s],[x+3*s,y-1*s]]);
  else crystal(x,y-.4*s,2.1*s);
}
function drawArmour(e,p){
  // A solid ice shield carried in front of the horned enemy, not a border.
  // After the first hit it shatters; the enemy stays recognisable by its sprite.
  const x=p.x+12,y=p.y+12;
  if(e.hp>1){
    shieldIcon(x+5,y+8,.92);
    crystal(x,y-12,3.5);
  }else{
    shieldIcon(x+5,y+8,.72,true);
  }
}
const POWER_INFO={rapid:{label:"RAPID FIRE",color:"#ffc56e",duration:7},spread:{label:"TRIPLE SHOT",color:"#b1ecff",duration:8},shield:{label:"ICE SHIELD",color:"#9cf6df",duration:12}};
function powerIcon(kind,x,y,s=1){
  if(kind==="rapid")bolt(x,y,s);
  else if(kind==="spread"){
    snowballIcon(x-5*s,y+1*s,2.5*s);snowballIcon(x,y-4*s,2.5*s);snowballIcon(x+5*s,y+1*s,2.5*s);
  }else shieldIcon(x,y,s*.8);
}
function drawBonus(s){
  const kind=s.kind||"rapid",info=POWER_INFO[kind],x=s.x,y=s.y;
  // A floating gift replaces the old generic gold bar.
  const bob=Math.sin(game.time*6)*1.6;
  sprite("boss",Math.floor(game.time*5)%4,2,x,y,158);
  const gx=x,gy=y-19+bob;
  disc(gx,gy,10,"#17384f");
  disc(gx,gy,8.6,kind==="rapid"?"#913e50":kind==="spread"?"#27617e":"#266d6b");
  powerIcon(kind,gx,gy,.85);
  for(let i=0;i<4;i++){
    const a=game.time*2+i*Math.PI/2,px=gx+Math.cos(a)*12,py=gy+Math.sin(a)*10;
    disc(px,py,1.1,info.color);
  }
}
function drawPlayerAuraBack(){
  if(player.shield<=0)return;
  const x=player.x,y=player.y;
  // Translucent frosted bubble with a soft interior and reflected glints.
  disc(x,y,25,"rgba(74,196,213,.23)");
  disc(x-1,y-1,23,"rgba(200,253,255,.13)");
  if(typeof ctx.arc==="function"){
    ctx.strokeStyle="rgba(161,251,243,.92)";ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(x,y,24,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle="rgba(255,255,255,.78)";ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(x,y,21,Math.PI*1.05,Math.PI*1.64);ctx.stroke();
  }
}
function drawPlayerPowers(){
  const x=player.x,y=player.y,t=game.time;
  if(player.rapid>0){
    // Swept orange scarf-like speed streaks and a lightning emblem.
    for(let i=0;i<4;i++){
      const z=(t*28+i*7)%28,side=i%2?1:-1;
      poly(ctx,i%2?"#f2a15a":"#ffe1a0",[[x+side*(13+z*.22),y+5-z*.65],[x+side*(20+z*.25),y+8-z*.65],[x+side*(14+z*.22),y+9-z*.65]]);
    }
    bolt(x,y-22,.75);
  }
  if(player.spread>0){
    // Three floating, separately visible snowballs follow the defender.
    for(let i=0;i<3;i++){
      const a=t*3+i*Math.PI*2/3;
      snowballIcon(x+Math.cos(a)*23,y-10+Math.sin(a)*13,4);
    }
  }
  if(player.shield>0){
    for(let i=0;i<5;i++){
      const a=t*1.8+i*Math.PI*2/5;
      crystal(x+Math.cos(a)*24,y+Math.sin(a)*24,2.3);
    }
  }
  // Separate compact icon timers for simultaneously active power-ups.
  const active=Object.keys(POWER_INFO).filter(k=>player[k]>0);
  for(let i=0;i<active.length;i++){
    const kind=active[i],info=POWER_INFO[kind];
    // Keep all power indicators in the same compact strip just under the snowman lane.
    const tx=[22,58,338][i],ty=VIEW_H-19;
    disc(tx,ty,12,"#17384f");powerIcon(kind,tx,ty,.9);
    ctx.fillStyle="#36556b";ctx.fillRect(tx-12,ty+14,24,3);
    ctx.fillStyle=info.color;ctx.fillRect(tx-12,ty+14,24*clamp(player[kind]/info.duration,0,1),3);
  }
}
function draw(){
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,W,VIEW_H);
  if(game.shake)ctx.translate(Math.round(rand(-game.shake,game.shake)),Math.round(rand(-game.shake,game.shake)));
  background();
  // Subtle lane markers, drawn beneath all characters.
  ctx.fillStyle="rgba(81,147,174,.35)";
  for(let y=26;y<H-42;y+=12){ctx.fillRect(9,y,2,4);ctx.fillRect(W-11,y,2,4);}
  for(const f of game.forts)fort(f);
  if(game.special){
    drawBonus(game.special);
  }
  for(const e of game.invaders){
    if(!e.alive)continue;const p=xy(e);
    const animation=(Math.floor(game.time*6)+e.variant)%6;
    sprite(e.type,animation,game.direction>0?2:1,p.x+INVADER_W/2,p.y+INVADER_H/2,104);
    if(e.armoured)drawArmour(e,p);
  }
  for(const b of game.shots)projectile(b.x,b.y);
  for(const b of game.enemyShots)projectile(b.x,b.y,true);
  drawPlayerAuraBack();
  const blinking=player.hurt>0&&Math.floor(player.hurt*12)%2===0;
  {
    sprite(Number(held.left)||Number(held.right)?"defenderMove":"defenderIdle",
      Math.floor(player.moveAnimation)%((held.left||held.right)?6:4),
      held.left?1:held.right?2:0,player.x,player.y,168,blinking?.48:1);
  }
  drawPlayerPowers();
  for(const p of game.fx){ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.sz,p.sz)}
  if(game.state==="playing"||game.state==="between"){
    const hot=player.jammed||player.heat>.78;
    const y=player.y+28;
    ctx.font='11px "Elfington Pixel",monospace';ctx.textAlign="center";ctx.lineWidth=2.6;ctx.strokeStyle="#183d50";ctx.fillStyle=hot?"#ffb5a6":"#f7fbf4";
    ctx.strokeText(player.jammed?"RELEASE FIRE TO COOL":"SNOWBALL HEAT",W/2,y+8);ctx.fillText(player.jammed?"RELEASE FIRE TO COOL":"SNOWBALL HEAT",W/2,y+8);
    ctx.fillStyle="#46667d";ctx.fillRect(114,y+11,132,4);
    ctx.fillStyle=hot?"#f77973":player.heat>.48?"#ffd485":"#8ce2ef";ctx.fillRect(114,y+11,132*player.heat,4);
  }
  if(game.flash){ctx.fillStyle="rgba(244,78,78,.2)";ctx.fillRect(0,0,W,H)}
  ctx.restore();
}
function load(){
  failed=false;ready=false;ui.asset.hidden=false;ui.asset.textContent="Loading game sprites…";
  ui.primary.disabled=true;ui.primary.textContent="LOADING THE GAME…";
  const entries=Object.entries(ASSETS);
  Promise.all(entries.map(([name,url])=>new Promise((resolve,reject)=>{
    const img=new Image();img.decoding="async";
    img.onload=()=>{
      // Prevent an apparently working game from silently using blank art.
      if(img.naturalWidth<128||img.naturalHeight<128)return reject(new Error(name+" invalid dimensions"));
      images[name]=img;resolve();
    };
    img.onerror=()=>reject(new Error(name+" failed to load"));
    img.src=url;
  }))).then(()=>{
    try{measureSprites()}catch(e){/* preserve original sprite drawing if pixel access is unavailable */}
    ready=true;failed=false;ui.asset.hidden=true;renderHeroPreview();openPanel("ready");draw();
  }).catch(error=>{
    failed=true;ready=false;ui.asset.textContent="Asset load failed — retry in menu";
    console.error("Snowball Defence: required game art did not load",error);
    openPanel("ready");
  });
}
function setHeld(bit,on,el){if(!started||submitted)return;if(on)mask|=bit;else mask&=~bit;if(el)el.classList.toggle('down',on);if(bit===4&&on)window.elfGestureCoach?.record('fire');}
function bindHeld(id,bit){const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();if(!started||submitted)return;try{el.setPointerCapture(e.pointerId)}catch(_){}setHeld(bit,true,el)});for(const t of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,()=>setHeld(bit,false,el));}
bindHeld('moveLeft',1);bindHeld('moveRight',2);bindHeld('fire',4);
function keyBit(k){return k==='arrowleft'||k==='a'?1:k==='arrowright'||k==='d'?2:k===' '?4:0}
document.addEventListener('keydown',e=>{const bit=keyBit(e.key.toLowerCase());if(bit){e.preventDefault();setHeld(bit,true)}});
document.addEventListener('keyup',e=>setHeld(keyBit(e.key.toLowerCase()),false));
window.addEventListener('blur',()=>{mask=0;release();drag=null;pendingFireTap=false;if(fairSteering())pendingX=-1});
const gesturePilot=new URLSearchParams(location.search).get('gesturePilot')==='1';
let drag=null,pendingFireTap=false;
window.elfArcadeJoystickInput=dir=>{drag=null;pendingX=-1;setHeld(1,dir==='left');setHeld(2,dir==='right');if(dir)window.elfGestureCoach?.record('steer')};
canvas.addEventListener('pointerdown',e=>{if(window.elfArcadeJoystickActive?.()||!started||submitted||game.state!=='playing'||drag||e.button!==0)return;drag={id:e.pointerId,start:e.clientX,startY:e.clientY,moved:false,original:pendingX>=0?pendingX/10:player.x};try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
canvas.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||game.state!=='playing')return;const dx=e.clientX-drag.start,dy=e.clientY-drag.startY;if(Math.hypot(dx,dy)>8)drag.moved=true;if(gesturePilot&&!drag.moved)return;const scale=canvas.getBoundingClientRect().width/W;pendingX=Math.round(clamp(drag.original+dx/Math.max(.1,scale),25,W-25)*10);if(drag.moved)window.elfGestureCoach?.record('steer');});
canvas.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;const small=Math.hypot(e.clientX-drag.start,e.clientY-drag.startY)<=8;if(gesturePilot&&!drag.moved&&small&&started&&!submitted&&game.state==='playing')pendingFireTap=true;drag=null;if(fairSteering())pendingX=-1;});
for(const t of ['pointercancel','lostpointercapture'])canvas.addEventListener(t,e=>{if(drag?.id===e.pointerId){drag=null;if(fairSteering())pendingX=-1;}});
window.addEventListener('message',e=>{const d=e.data,c=d?.challenge;if(e.source!==parent||d?.type!=='elf-arcade-init'||d.game!=='santa-invaders'||started||!(c?.version==='invaders-replay-v1'&&c.max_ticks===9600||['invaders-replay-v2','invaders-replay-v3'].includes(c?.version)&&c.max_ticks===MAX_RANKED_TICKS)||c.tick_hz!==60||!Number.isSafeInteger(c.seed)||c.seed<0||c.seed>0xffffffff)return;challenge=c;if(ready&&game.state==='ready')openPanel('ready');});
ui.primary.addEventListener('click',()=>{if(game.state==='ready'&&ready&&challenge&&!started){seedState=challenge.seed;started=true;previous=0;begin();}else if(game.state==='ready'&&failed)load();else if(game.state==='help')openPanel('ready');});
ui.secondary.addEventListener('click',()=>{if(game.state==='ready')openPanel('help')});
ui.sound.addEventListener('click',()=>{soundOn=!soundOn;ui.sound.textContent=soundOn?'SOUND ON':'SOUND OFF';});
spawnWave();openPanel('ready');load();
function stepRankedTick(){
  const x=endurance()&&pendingX>=0?Math.round(pendingX/10)*10:pendingX;if(!fairSteering()||!drag)pendingX=-1;const effectiveMask=mask|(pendingFireTap?4:0);if(pendingFireTap)window.elfGestureCoach?.record('fire');pendingFireTap=false;if(endurance()){if(tick<MAX_RANKED_TICKS){const n=((x>=0?x/10+1:0)<<3)|(effectiveMask&7);controls+=CONTROL_ALPHABET[n>>6]+CONTROL_ALPHABET[n&63];}}else if(x>=0||effectiveMask!==lastMask){actions.push([tick,x,effectiveMask]);lastMask=effectiveMask;}
  held.left=!!(effectiveMask&1);held.right=!!(effectiveMask&2);held.fire=!!(effectiveMask&4);
  if(x>=0&&game.state==='playing'){if(!fairSteering())player.x=clamp(x/10,25,W-25);else if(!(effectiveMask&3))player.x=clamp(player.x+clamp(x/10-player.x,-4,4),25,W-25);}
  tick++;move(1/60);
  if(!endurance()&&tick>=9600&&game.state!=='over')end('Time limit reached');
  if(game.state==='over'){submitted=true;parent.postMessage({type:'elf-arcade-replay',game:'santa-invaders',trace:endurance()?{ticks:Math.min(tick,MAX_RANKED_TICKS),controls}:{ticks:tick,actions}},'*');}
  else if(endurance()&&tick===MAX_RANKED_TICKS){rankingExpired=true;rankedScore=game.score;parent.postMessage({type:'elf-arcade-ranked-prefix',game:'santa-invaders',trace:{ticks:MAX_RANKED_TICKS,controls}},'*');}
}
let previous=0;
function frame(now){
 const dt=previous?Math.min(.15,(now-previous)/1000):0;previous=now;
 if(started&&!submitted&&(game.state==='playing'||game.state==='between')){accumulator+=dt;while(accumulator>=1/60&&!submitted&&(game.state==='playing'||game.state==='between')){accumulator-=1/60;
  stepRankedTick();
 }}
 draw();requestAnimationFrame(frame);
}
requestAnimationFrame(frame);parent.postMessage({type:'elf-arcade-ready',game:'santa-invaders'},'*');

/* Parent-owned controls guide: freeze active simulation without resetting run. */
let eaHelpOwned=false;window.elfArcadeHelpPause=(on)=>{if(on){if(eaHelpOwned)return true;eaHelpOwned=(game.state==="playing"||game.state==="between");if(eaHelpOwned){mask=0;pendingX=-1;pendingFireTap=false;drag=null;pause();accumulator=0;}return true;}if(eaHelpOwned){eaHelpOwned=false;resume();accumulator=0;}return true;};
})();