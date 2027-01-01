/* Garden Guard – original evergreen pixel-art identity, same ranked replay simulation. */
(()=>{
"use strict";
const W=360,H=600,VIEW_H=568,TILE=16,COLS=9,STEP_X=32,STEP_Y=32;
const ICE_LINE_Y=H-112, INVADER_W=24,INVADER_H=25;
// Each wave uses an authored silhouette, authored on a 9-column
// pixel grid. Empty cells remain empty: no filler rows or generic swarms.
const FORMATIONS=[
  {name:"DIAMOND",rows:["....X....","...XXX...","...X.X...","....X...."]} ,
  {name:"HOOK",rows:["...XXXX..","..XX..XX.","......XX.",".....XX..",".....XX..",".....XX..",".....XX.."]} ,
  {name:"FERN",rows:["....X....","...XXX...","...XXX...","..XXXXX..",".XXXXXXX.","....X....","....X...."]} ,
  {name:"HOOK TURN",rows:["..XXXXX..","..XX.....","..XX.....","..XX.....","..XXXXXX.","..XXXXXXX","...XXXXX."]} ,
  {name:"BLOOM",rows:["...XXX...","..XXXXX..","...XXX...","..XXXXX..",".XXXXXXX.",".XXXXXXX.","..XXXXX.."]} ,
  {name:"SUNBURST",rows:["....X....","...XXX...","XXXXXXXXX",".XXXXXXX.","..XXXXX..","...X.X...","..X...X.."]} ,
  {name:"BASKET",rows:["...X.X...","...XXX...","..XXXXX..",".XXXXXXX.",".XX.X.XX.",".XX.X.XX.",".XXXXXXX."]} ,
  {name:"RING",rows:["...XXX...","..X...X..",".X.....X.",".X.....X.",".X.....X.","..X...X..","...XXX..."]} ,
  {name:"HIVE",rows:["....X....","...XXX...","..XXXXX..","..XXXXX..",".XXXXXXX.",".XXXXXXX.","XXXXXXXXX","....X...."]} ,
  {name:"PEAK",rows:[".....X...","....XX...","...XXX...","..XXXX...","..XXXXX..",".XXXXXXX.","XXXXXXXXX"]} ,
  {name:"PETALS",rows:["..X.X.X..","...XXX...","XXXXXXXXX","..XXXXX..","XXXXXXXXX","...XXX...","..X.X.X.."]} ,
  {name:"BEETLE",rows:["...XXX...","...XXX...",".X.XXX.X.","XXXXXXXXX","...XXX...","..XX.XX..","..XX.XX.."]} 
];
function formationFor(wave){
  const pattern=FORMATIONS[(wave-1)%FORMATIONS.length];
  // Preserve the authored formation geometry; names are evergreen.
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
let challenge=null,started=false,submitted=false,tick=0,accumulator=0,actions=[],controls='',rankedScore=null,rankingExpired=false,mask=0,lastMask=0,pendingX=-1,seedState=1,savedResume=null,restoring=false,checkpointAt=0,hiddenHold=false;
let boundaryPending=false,cashoutPending=false,waveBaseRaw=0;
const gardenIngress=()=>challenge?.version==='invaders-replay-v4';
const fairSteering=()=>gardenIngress()||challenge?.version==='invaders-replay-v3';
const GRASS_LEFT=33,GRASS_RIGHT=327,ARCH_X=168,ARCH_Y=35,INGRESS_WAY_Y=88,BUTTERFLY_Y=86;
const movingState=()=>game.state==='playing'||(gardenIngress()&&game.state==='ingress');
const activeState=()=>movingState()||game.state==='between';
const endurance=()=>fairSteering()||challenge?.version==='invaders-replay-v2',scoreForRank=()=>rankingExpired?rankedScore:game.score;
function randomGame(){seedState=(Math.imul(seedState,1664525)+1013904223)>>>0;return seedState/4294967296;}
const gameRand=(a,b)=>a+randomGame()*(b-a);
const ui={score:$("score"),wave:$("wave"),lives:$("lives"),banner:$("waveBanner"),asset:$("assetStatus"),
  hero:$("heroCanvas"),overlay:$("overlay"),title:$("overlayTitle"),text:$("overlayText"),primary:$("primaryButton"),
  secondary:$("secondaryButton"),sound:$("soundButton"),result:$("resultStrip"),
  endScore:$("endScore"),endBest:$("endBest"),hint:$("controlsHint"),announce:$("announce")};
const ASSETS={atlas:"art/sprites.png",ground:"art/garden.webp",walk:"art/fox-walk.png",aim:"art/fox-aim.png"};
const images={},clamp=(v,min,max)=>Math.max(min,Math.min(max,v)),rand=(a,b)=>a+Math.random()*(b-a);
let ready=false,failed=false,soundOn=true;
// Pure presentation: actual simulation displacement drives the walk cycle.
let visualMoveDx=0,visualWalkDistance=0,visualHitAt=-Infinity,visualHitDirection=1,hitFoxTint=null,aimFoxTint=null,visualFirePulseUntil=-Infinity,visualFireAimUntil=-Infinity,visualFireFace=1,visualTickStartX=W/2,visualTapFire=false;
try{soundOn=localStorage.getItem("gamebox-santa-invaders-sound")!=="off"}catch(e){}
let best=0;try{best=Number(localStorage.getItem("gamebox-santa-invaders-best")||0)||0}catch(e){}
const held={left:false,right:false,fire:false};
const player={x:W/2,y:H-79,hurt:0,rapid:0,spread:0,shield:0,heat:0,jammed:false,fireCooldown:0,moveAnimation:0};
const game={state:"ready",returnTo:"ready",score:0,lives:3,wave:1,time:0,
  fx:[],shots:[],enemyShots:[],invaders:[],forts:[],special:null,
  direction:1,gridX:20,gridY:84,fireClock:1.7,specialClock:14,
  grace:0,transition:0,flash:0,shake:0,bannerTimer:0,
  rules:difficultyFor(1),startCount:0,formationName:"SCOUTS",overReason:""};
function gardenAudioUpdate(){
 const active=started&&!submitted&&!restoring&&!hiddenHold&&activeState();
 // The lowest surviving pest is the musical pressure signal, not elapsed time.
 const bottom=active&&game.state==="playing"?game.invaders.reduce((m,e)=>e.alive?Math.max(m,xy(e).y+INVADER_H):m,0):0;
 const prefs=window.ElfArcadeSound?.prefs?.(),threat=clamp((bottom-110)/(ICE_LINE_Y-110),0,1);window.ElfArcadeSound?.musicUpdate({active,threat});window.GardenAudio?.update({enabled:soundOn,sfx:prefs?.sfx??soundOn,music:!window.ElfArcadeSound?.hosted?.()&&(prefs?.music??soundOn),active,threat,butterfly:!!game.special});
}
function gardenCue(name,kind){if(restoring)return;window.GardenAudio?.cue(name,kind)}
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
// All cells are individually trimmed to their original alpha bounds and
// centered on a 64px grid. Display sizes match the existing collision lanes.
const ART={defenderIdle:0,defenderMove:1,ginger:2,slime:3,rabbit:4,devil:5,boss:6,stone:7,acorn:8,thorn:9,leaf:10,lightning:11,triple:12,heart:13,flower:14,cracked:15};
function art(g,key,x,y,w,h=w,flip=false,alpha=1){
 const a=images.atlas,i=ART[key];if(!a||!a.complete||!a.naturalWidth||i===undefined)return;
 g.save();g.imageSmoothingEnabled=false;g.globalAlpha=alpha;
 if(flip){g.translate(Math.round(x),Math.round(y));g.scale(-1,1);x=y=0}
 g.drawImage(a,(i%4)*64,Math.floor(i/4)*64,64,64,Math.round(x-w/2),Math.round(y-h/2),Math.round(w),Math.round(h));g.restore();
}
function sprite(key,col,row,x,y,dim=128,alpha=1){
 const isHero=key.startsWith("defender"),moving=key==="defenderMove",isBonus=key==="boss";
 const size=isHero?42:isBonus?38:30;
 const phase=col%2,bob=isHero?(moving?phase:0):isBonus?phase:-phase;
 art(ctx,key,x,y+bob,size,isBonus?size-phase*6:size,(moving||key==="rabbit")&&row===2,alpha);
}
function walkFox(x,y,flip,alpha){
 const im=images.walk,frame=Math.floor(visualWalkDistance/18)%4;
 if(!im||!im.complete||!im.naturalWidth)return;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=alpha;
 ctx.translate(Math.round(x),Math.round(y));if(flip)ctx.scale(-1,1);
 ctx.drawImage(im,(frame%2)*64,Math.floor(frame/2)*64,64,64,-21,-21,42,42);ctx.restore();
}
// Character-only recoil uses the approved original rear/aiming artwork.
// No collision position, damage, movement, power or replay state is changed.
function hitFoxPose(age){
 const first=age<.13,progress=clamp(age/.34,0,1),recoil=(first?Math.sin(Math.PI*age/.26)*9:(1-progress)*Math.cos((age-.13)*23)*5)*visualHitDirection;
 return {dx:recoil,dy:3*(1-progress),angle:visualHitDirection*(first?.22:-.08)*(1-progress),sx:first?1.03:1,sy:first?.88:1,progress};
}
function drawHitFox(age){
 const im=images.atlas;if(!im||!im.complete||!im.naturalWidth)return;
 if(!hitFoxTint){hitFoxTint=document.createElement("canvas");hitFoxTint.width=hitFoxTint.height=64;const g=hitFoxTint.getContext("2d");g.imageSmoothingEnabled=false;g.drawImage(im,0,0,64,64,0,0,64,64);g.globalCompositeOperation="source-atop";g.fillStyle="rgba(241,60,49,.68)";g.fillRect(0,0,64,64);}
 const pose=hitFoxPose(age);ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(player.x+pose.dx),Math.round(player.y+pose.dy));if(typeof ctx.rotate==="function")ctx.rotate(pose.angle);ctx.scale(pose.sx,pose.sy);
 ctx.drawImage(im,0,0,64,64,-21,-21,42,42);ctx.globalAlpha=Math.max(0,1-pose.progress);ctx.drawImage(hitFoxTint,0,0,64,64,-21,-21,42,42);ctx.restore();
}
// Dedicated aim pose uses the same fox/body anchor with its original launcher
// rotated upright. The barrel tip is centred (cell x32), at local y−23.625.
// Render every projectile on its actual physical path: no horizontal blend.
function beginVisualAim(){
 visualFireFace=player.x-visualTickStartX<-.001?-1:1;
 visualFireAimUntil=game.time+.085;
}
function drawAimFox(x,y,flip,alpha,pose=null){
 const im=images.aim;if(!im||!im.complete||!im.naturalWidth)return;
 const muzzleY=-23.625;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=alpha;
 // During recoil, compensate the small pose rotation at the centred barrel,
 // so the straight acorn still leaves the depicted muzzle without curving.
 const centreX=pose?x+Math.sin(pose.angle)*muzzleY*pose.sy:x;
 ctx.translate(Math.round(centreX),Math.round(y+(pose?pose.dy:0)));
 if(pose){ctx.rotate(pose.angle);ctx.scale(pose.sx,pose.sy)}
 if(flip)ctx.scale(-1,1);
 ctx.drawImage(im,0,0,128,144,-21,-26.25,42,47.25);
 if(pose){
  if(!aimFoxTint){aimFoxTint=document.createElement("canvas");aimFoxTint.width=128;aimFoxTint.height=144;const g=aimFoxTint.getContext("2d");g.imageSmoothingEnabled=false;g.drawImage(im,0,0);g.globalCompositeOperation="source-atop";g.fillStyle="rgba(241,60,49,.68)";g.fillRect(0,0,128,144)}
  ctx.globalAlpha=Math.max(0,1-pose.progress);ctx.drawImage(aimFoxTint,0,0,128,144,-21,-26.25,42,47.25);
 }
 ctx.restore();
}


function drawIceLine(g){
 const y=ICE_LINE_Y;
 // Low mossy stepping-stone path through the garden. Its upper edge is the
 // exact loss boundary; irregular stone shapes belong to the scenery.
 g.fillStyle="#374b2c";g.fillRect(26,y,308,8);
 for(let x=26,n=0;x<334;n++){
   const width=[17,13,21,15,19,14][n%6],end=Math.min(334,x+width),h=5+n%3;
   g.fillStyle=["#84775b","#8b8160","#766d54","#9b8c68"][n%4];g.fillRect(x+1,y+1,end-x-2,h);
   g.fillStyle="#afa180";g.fillRect(x+3,y+1,Math.max(2,end-x-6),1);
   g.fillStyle="#565843";g.fillRect(x+2,y+h,end-x-4,1);
   if(n%3===0){g.fillStyle="#60843f";g.fillRect(x+1,y+3,3,2)}
   x=end;
 }
}
const THEMES=[{name:"ORCHARD GATE",shade:"rgba(15,31,19,0.04)"},{name:"FERN HOLLOW",shade:"rgba(12,43,35,0.13)"},{name:"GOLDEN GLADE",shade:"rgba(151,100,14,0.11)"},{name:"DEEP GARDEN",shade:"rgba(10,26,41,0.19)"}];
function themeFor(wave){return THEMES[Math.floor((wave-1)/3)%THEMES.length]}
function poly(g,color,points){g.fillStyle=color;g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.fill()}
let backdrop=null,backdropTheme=-1;
/* Match the exact cached native garden scenery outside the portrait
   collision area. Mirroring at each boundary makes the panorama continuous;
   this is scenery only, not a second simulation or wider hit region. */
let panorama=null,panoramaTheme=-1;
function syncPanorama(index){
 if(!matchMedia("(hover:hover) and (pointer:fine)").matches||!backdrop||panoramaTheme===index)return;
 if(!panorama){panorama=document.createElement("canvas");panorama.id="arcadeLandscape";panorama.setAttribute("aria-hidden","true");panorama.width=W*5;panorama.height=VIEW_H;canvas.before(panorama)}
 const g=panorama.getContext("2d");g.imageSmoothingEnabled=false;g.clearRect(0,0,panorama.width,panorama.height);
 // Decorative sides use scenery only, never mirror the playable boundary
 // or its lettering. A darker orchard surround keeps the active lane clear.
 for(let n=0;n<5;n++){g.save();g.translate(n*W+(n%2?W:0),0);g.scale(n%2?-1:1,1);g.drawImage(images.ground,0,0,W,H,0,0,W,VIEW_H);g.restore()}
 g.fillStyle=THEMES[index].shade;g.fillRect(0,0,panorama.width,VIEW_H);
 g.fillStyle="rgba(8,25,20,.37)";g.fillRect(0,0,panorama.width,VIEW_H);
 panoramaTheme=index;
}
function background(){
 if(!ready){ctx.fillStyle="#294b36";ctx.fillRect(0,0,W,H);return;}
 const index=Math.floor((game.wave-1)/3)%THEMES.length,t=THEMES[index];
 if(!backdrop||backdropTheme!==index){
   backdropTheme=index;backdrop=document.createElement("canvas");backdrop.width=W;backdrop.height=H;
   const g=backdrop.getContext("2d");g.imageSmoothingEnabled=false;g.drawImage(images.ground,0,0,W,H);
   g.fillStyle=t.shade;g.fillRect(0,0,W,H);
   g.fillStyle="rgba(9,37,25,.15)";g.fillRect(0,ICE_LINE_Y+7,W,H-ICE_LINE_Y-7);
   drawIceLine(g);
 }
 syncPanorama(index);ctx.drawImage(backdrop,0,0);
}
function renderHeroPreview(){
 if(!ready||!ui.hero)return;const g=ui.hero.getContext("2d"),w=ui.hero.width,h=ui.hero.height;
 g.imageSmoothingEnabled=false;g.drawImage(images.ground,0,0,w,h);
 art(g,"defenderIdle",w*.22,h*.64,h*.72);art(g,"ginger",w*.48,h*.35,h*.47);art(g,"slime",w*.7,h*.49,h*.47);art(g,"devil",w*.87,h*.31,h*.47);art(g,"acorn",w*.34,h*.42,h*.14);
}
function projectile(x,y,enemy=false){art(ctx,enemy?"thorn":"acorn",x,y,11,14);}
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
 if(f.hp<=0)return;art(ctx,f.hp===3?"stone":"cracked",f.x+6.5,f.y+6.5,15,15);
 if(f.hp===1){ctx.fillStyle="#352e21";ctx.fillRect(f.x+6,f.y+7,2,5);ctx.fillRect(f.x+8,f.y+11,4,1)}
}
function spawnWave(){
  game.invaders=[];
  game.rules=difficultyFor(game.wave);
  const formation=formationFor(game.wave);
  game.formationName=formation.name;
  game.gridY=gardenIngress()?110:70;game.direction=1;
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
  game.startCount=game.invaders.length;
  game.ingress=0;game.ingressTotal=(game.startCount-1)*.045+.90;
  makeForts();hud();
}
function smoothstep(t){t=clamp(t,0,1);return t*t*(3-2*t)}
function xy(e){
 const x=game.gridX+e.col*STEP_X,y=game.gridY+e.row*STEP_Y;
 if(!gardenIngress()||!(game.state==="ingress"||game.state==="paused"&&game.returnTo==="ingress"))return{x,y};
 const t=clamp((game.ingress-e.ingressIndex*.045)/.90,0,1);
 return t<.35?{x:ARCH_X,y:ARCH_Y+(INGRESS_WAY_Y-ARCH_Y)*smoothstep(t/.35)}:{x:ARCH_X+(x-ARCH_X)*smoothstep((t-.35)/.65),y:INGRESS_WAY_Y+(y-INGRESS_WAY_Y)*smoothstep((t-.35)/.65)};
}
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
  if(broken)gardenCue("armor");
  return broken;
}
function openPanel(state){
  game.state=state;ui.overlay.classList.add("show");ui.overlay.setAttribute("aria-hidden","false");
  ui.result.hidden=state!=="over";ui.sound.hidden=state==="over"||state==="help";
  ui.hint.hidden=state==="over";ui.sound.textContent=soundOn?"SOUND ON":"SOUND OFF";
  ui.secondary.hidden=state==="help"||state==="over";
  if(state==="ready"){
    ui.title.innerHTML="GARDEN <em>GUARD</em>";
    ui.text.textContent="Protect the garden from marching pests. Hold the garden line.";
    ui.primary.textContent=ready&&challenge?"DEFEND THE GARDEN":failed?"RETRY ASSETS":"LOADING THE GAME…";
    ui.primary.disabled=!(ready&&challenge)&&!failed;ui.secondary.textContent="HOW TO PLAY";
  }else if(state==="paused"){
    ui.title.innerHTML="GAME <em>PAUSED</em>";
    ui.text.textContent="Hold the garden line against the swarm.";
    ui.primary.textContent="RESUME";ui.primary.disabled=false;ui.secondary.textContent=managed?"HOW TO PLAY":"RESTART RUN";
  }else if(state==="help"){
    ui.title.innerHTML="HOW TO <em>PLAY</em>";
    ui.text.textContent="Hold the arrows (or A / D) to move and FIRE (or SPACE) to launch acorns. Three lives. Any enemy reaching the stone path ends the run immediately. Stone barriers block shots from both sides and invaders smash them on contact. Fire in bursts; release FIRE to cool. Armoured beetles need two hits. Shoot the butterfly while it patrols for rapid fire (7s), triple shot (8s) or a shield (12s, one hit).";
    ui.primary.textContent="GOT IT";ui.primary.disabled=false;
  }else if(state==="over"){
    ui.title.innerHTML="GARDEN <em>OVERRUN</em>";
    ui.text.textContent=(game.overReason||"The pests broke through.")+(rankingExpired?' Ranked score covers the first 2 hours.':'');
    ui.primary.textContent="RUN COMPLETE";ui.primary.disabled=true;
    ui.endScore.textContent=(window.elfArcadeDisplayPoints?.(scoreForRank())??scoreForRank()).toLocaleString();ui.endBest.textContent=(window.elfArcadeDisplayPoints?.(best)??(best)).toLocaleString();
  }
}
function closePanel(){ui.overlay.classList.remove("show");ui.overlay.setAttribute("aria-hidden","true")}
function release(){
  held.left=false;held.right=false;held.fire=false;visualFirePulseUntil=-Infinity;$("fire").dataset.eaGameHeld="false";
  for(const el of document.querySelectorAll(".control"))el.classList.remove("down");
}
function begin(){
  if(!ready)return;pendingPhysicalFirePress=false;game.score=0;waveBaseRaw=0;game.wave=1;game.lives=3;game.time=0;game.fx=[];
  player.x=W/2;player.hurt=0;player.rapid=0;player.spread=0;player.shield=0;player.heat=0;player.jammed=false;player.fireCooldown=0;
  game.overReason="";visualMoveDx=0;visualWalkDistance=0;visualHitAt=-Infinity;visualHitDirection=1;visualFireAimUntil=-Infinity;visualFireFace=1;visualTickStartX=player.x;spawnWave();game.state=gardenIngress()?"ingress":"playing";closePanel();
  showBanner("WAVE 01 · "+game.formationName);
  gardenAudioUpdate();gardenCue("wave");
}
function pause(){
  if(!activeState())return;
  game.returnTo=game.state;release();openPanel("paused");gardenAudioUpdate();
}
function resume(){game.state=game.returnTo;closePanel();gardenAudioUpdate()}
function end(reason=""){
  game.overReason=reason;
  release();saveBest();openPanel("over");announce("Run over. Score: "+game.score);
  gardenCue("end");gardenAudioUpdate();

}
function damagePlayer(impact){
  if(game.state!=="playing"||player.hurt>0||game.lives<=0)return;
  if(player.shield>0){player.shield=0;player.hurt=.65;particle(player.x,player.y,"#91edee",18);showBanner("SHIELD SAVED YOU!");gardenCue("shield");return;}
  visualHitAt=game.time;visualHitDirection=impact?.x<player.x?1:-1;
  game.lives=Math.max(0,game.lives-1);player.hurt=1.55;game.shake=4;game.flash=.17;
  particle(player.x,player.y,"#d55a5d",18);hud();gardenCue("hurt");
  if(game.lives<=0)end();
}
function addScore(n){game.score+=n;hud()}
function fire(){
  if(game.state!=="playing"||player.fireCooldown>0||player.jammed)return;
  if(visualTapFire&&!(mask&4)){visualFirePulseUntil=game.time+.06;syncFirePressed();}
  beginVisualAim();game.shots.push({x:player.x,y:player.y-23,vy:-490,r:4});
  if(player.spread>0)for(const vx of [-115,115])game.shots.push({x:player.x,y:player.y-23,vx,vy:-470,r:4});
  player.fireCooldown=player.rapid>0?.105:.24;
  player.heat=Math.min(1,player.heat+(player.rapid>0?.085:.17));
  if(player.heat>=1){player.jammed=true;announce("Release FIRE to cool");gardenCue("jam");}
  gardenCue("acorn");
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
  game.enemyShots.push({x:p.x+12,y:p.y+12,vx,vy:game.rules.projectileSpeed,r:4});gardenCue("pest",e.type);
  if(mode===2&&choices.length>1){
    const other=choices[(choices.indexOf(e)+Math.ceil(choices.length/2))%choices.length],q=xy(other);
    game.enemyShots.push({x:q.x+12,y:q.y+12,vx:0,vy:game.rules.projectileSpeed*.9,r:4});gardenCue("pest",other.type);
  }
  particle(p.x+12,p.y+18,"#f5a285",5);
}
function hit(b,x,y,w,h){return b.x+b.r>x&&b.x-b.r<x+w&&b.y+b.r>y&&b.y-b.r<y+h}
function nextWave(){
  addScore(100+(endurance()?Math.min(game.wave,15):game.wave)*30);
  // The original simulation opens the formation before the next tick. Delay
  // only that transition; no extra physics time is added by player choice.
  if(endurance()&&!rankingExpired&&tick<MAX_RANKED_TICKS){boundaryPending=true;game.state='levelBoundary';if(!restoring)showStageBoundary();return;}
  startFollowingWave();
}
function startFollowingWave(){
  waveBaseRaw=game.score;game.wave++;spawnWave();
  game.transition=1.6;game.state="between";
  showBanner("WAVE "+String(game.wave).padStart(2,"0")+" · "+game.formationName+((game.wave-1)%3===0?" · "+themeFor(game.wave).name:""));
  gardenCue("wave");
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
  if(!gardenIngress()||game.state==="playing")game.grace=Math.max(0,game.grace-dt);
  if(game.bannerTimer>0){game.bannerTimer-=dt;if(game.bannerTimer<=0)ui.banner.classList.remove("on")}
  for(let i=game.fx.length-1;i>=0;i--){
    const p=game.fx[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*dt;p.left-=dt;
    if(p.left<=0)game.fx.splice(i,1);
  }
  if(game.state==="between"){game.transition-=dt;if(game.transition<=0)game.state=gardenIngress()?"ingress":"playing";return}
  if(!movingState())return;
  const dir=Number(held.right)-Number(held.left);
  player.x=clamp(player.x+dir*240*dt,25,W-25);
  player.moveAnimation+=dt*(dir?8:5);
  if(gardenIngress()&&game.state==="ingress"){
    game.ingress+=dt;
    if(game.ingress>=game.ingressTotal){game.ingress=game.ingressTotal;game.state="playing";game.grace=game.rules.grace;showBanner("WAVE "+String(game.wave).padStart(2,"0")+" · GO!")}
    return;
  }
  if(held.fire)fire();
  const live=game.invaders.filter(e=>e.alive);
  const speed=game.rules.speed*(1+(1-live.length/game.startCount)*.72);
  game.gridX+=game.direction*speed*dt;
  if(live.length){
    const xs=live.map(xy),left=Math.min(...xs.map(p=>p.x)),right=Math.max(...xs.map(p=>p.x+24));
    const minX=gardenIngress()?GRASS_LEFT:14,maxX=gardenIngress()?GRASS_RIGHT:W-14;
    if((game.direction>0&&right>maxX)||(game.direction<0&&left<minX)){
      game.gridX+=game.direction>0?maxX-right:minX-left;
      game.direction*=-1;game.gridY+=game.rules.drop;
      
    }
    shatterOnContact(live);
    if(gardenIngress()?live.some(e=>xy(e).y+INVADER_H>=ICE_LINE_Y):xs.some(p=>p.y+INVADER_H>=ICE_LINE_Y)){
      end("The pests reached the stone path. Protect it next time!");return
    }
  }
  game.fireClock-=dt;
  if(game.fireClock<=0&&game.grace<=0){
    enemyFire();game.fireClock=game.rules.volleyTime*gameRand(.85,1.15);
  }
  game.specialClock-=dt;
  if(game.specialClock<=0&&!game.special){
    const vx=gameRand(60,85),kind=["rapid","spread","shield"][(game.wave-1)%3];
    game.special=gardenIngress()?{x:180,y:35,vx:(game.wave%2?1:-1)*vx,kind,phase:"entering",age:0}:{x:-35,y:35,vx,kind};
    game.specialClock=gameRand(11,16);
  }
  if(game.special){
    const b=game.special;
    if(!gardenIngress()){b.x+=b.vx*dt;if(b.x>W+42)game.special=null}
    else{b.age+=dt;
      if(b.phase==="entering"){const f=smoothstep(b.age/.70);b.y=35+(86-35)*f;if(b.age>=.70){b.y=86;b.phase="flying";b.age=0;}}
      else if(b.phase==="flying"){b.x+=b.vx*dt;if(b.x>313){b.x=313-(b.x-313);b.vx=-Math.abs(b.vx);}else if(b.x<47){b.x=47+(47-b.x);b.vx=Math.abs(b.vx);}if(b.age>=9){b.exitStartX=b.x;b.phase="exiting";b.age=0;}}
      else{const t=clamp(b.age/.70,0,1);if(t<.65){b.x=b.exitStartX+(180-b.exitStartX)*smoothstep(t/.65);b.y=86;}else{b.x=180;b.y=86+(35-86)*smoothstep((t-.65)/.35);}if(b.age>=.70)game.special=null;}

    }
  }
  for(let i=game.shots.length-1;i>=0;i--){
    const b=game.shots[i];b.y+=b.vy*dt;b.x+=(b.vx||0)*dt;
    if(b.y<-8||b.x<-8||b.x>W+8){game.shots.splice(i,1);continue}
    let used=false;
    if(game.special&&(!gardenIngress()||game.special.phase==="flying")&&hit(b,game.special.x-17,game.special.y-14,34,30)){
      particle(game.special.x,game.special.y,"#ffd57a",20);
      const kind=game.special.kind||"rapid";game.special=null;addScore(175);
      if(kind==="spread"){player.spread=8;showBanner("TRIPLE SHOT!");}
      else if(kind==="shield"){player.shield=12;showBanner("LEAF SHIELD!");}
      else {player.rapid=7;showBanner("RAPID FIRE!");}
      gardenCue("power");gardenAudioUpdate();used=true;
    }
    if(!used)for(const e of game.invaders){
      if(!e.alive)continue;const p=xy(e);
      if(hit(b,p.x,p.y,24,25)){
        used=true;
        if((e.hp||1)>1){e.hp--;particle(p.x+12,p.y+12,"#9af1f4",12);particle(p.x+12,p.y+12,"#f5feff",7);gardenCue("armor");break;}
        e.alive=false;addScore(e.points);
        particle(p.x+12,p.y+12,"#d9a764",12);gardenCue("splat");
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
      damagePlayer(b);used=true;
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
function snowballIcon(x,y,r){art(ctx,"acorn",x,y,r*2.6)}
function bolt(x,y,s){art(ctx,"lightning",x,y,18*s)}
function shieldIcon(x,y,s,damaged=false){art(ctx,"leaf",x,y,17*s,17*s,false,damaged?.5:1)}
function drawArmour(e,p){
  // A solid leaf shield carried in front of the armoured beetle, not a border.
  // After the first hit it shatters; the enemy stays recognisable by its sprite.
  const x=p.x+12,y=p.y+12;
  if(e.hp>1){
    shieldIcon(x+5,y+8,.92);
    art(ctx,"leaf",x,y-12,8);
  }else{
    shieldIcon(x+5,y+8,.72,true);
  }
}
const POWER_INFO={rapid:{label:"RAPID FIRE",color:"#ffc56e",duration:7},spread:{label:"TRIPLE SHOT",color:"#f6cf72",duration:8},shield:{label:"LEAF SHIELD",color:"#bbed86",duration:12}};
function powerIcon(kind,x,y,s=1){
  if(kind==="rapid")bolt(x,y,s);
  else if(kind==="spread"){
    art(ctx,"triple",x,y,18*s);
  }else shieldIcon(x,y,s*.8);
}
function drawBonus(s){
  const kind=s.kind||"rapid",info=POWER_INFO[kind],x=s.x,y=s.y;
  // A bonus butterfly carries one of three powers.
  const bob=Math.sin(game.time*6)*1.6;
  if(gardenIngress())art(ctx,"boss",x,y,38,38-(Math.floor(game.time*7)%2)*6,(s.phase==="flying"&&s.vx>0)||(s.phase==="exiting"&&s.exitStartX<180));else sprite("boss",Math.floor(game.time*5)%4,2,x,y,158);
  if(gardenIngress()&&s.phase!=="flying")return;
  const gx=gardenIngress()?x+(x<W/2?19:-19):x,gy=gardenIngress()?y:y-19+bob;
  disc(gx,gy,10,"#18362a");
  disc(gx,gy,8.6,kind==="rapid"?"#913e50":kind==="spread"?"#81672d":"#457e48");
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
  disc(x,y,25,"rgba(132,215,89,.23)");
  disc(x-1,y-1,23,"rgba(211,255,162,.13)");
  if(typeof ctx.arc==="function"){
    ctx.strokeStyle="rgba(177,250,136,.92)";ctx.lineWidth=2;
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
    // Three floating acorns follow the ranger.
    for(let i=0;i<3;i++){
      const a=t*3+i*Math.PI*2/3;
      snowballIcon(x+Math.cos(a)*23,y-10+Math.sin(a)*13,4);
    }
  }
  if(player.shield>0){
    for(let i=0;i<5;i++){
      const a=t*1.8+i*Math.PI*2/5;
      art(ctx,"leaf",x+Math.cos(a)*24,y+Math.sin(a)*24,7);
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
  syncFirePressed();ctx.save();ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,W,VIEW_H);
  if(game.shake)ctx.translate(Math.round(rand(-game.shake,game.shake)),Math.round(rand(-game.shake,game.shake)));
  background();
  // Subtle lane markers, drawn beneath all characters.
  ctx.fillStyle="rgba(197,166,91,.25)";
  for(let y=26;y<H-42;y+=12){ctx.fillRect(9,y,2,4);ctx.fillRect(W-11,y,2,4);}
  for(const f of game.forts)fort(f);
  if(game.special){
    drawBonus(game.special);
  }
  for(const e of game.invaders){
    if(!e.alive)continue;
    if(gardenIngress()&&((game.state==="between"||game.state==="paused"&&game.returnTo==="between")||((game.state==="ingress"||game.state==="paused"&&game.returnTo==="ingress")&&game.ingress<e.ingressIndex*.045)))continue;
    const p=xy(e);
    const animation=(Math.floor(game.time*6)+e.variant)%6;
    const entering=gardenIngress()&&(game.state==="ingress"||game.state==="paused"&&game.returnTo==="ingress");
    const dir=entering?Math.sign(game.gridX+e.col*STEP_X-ARCH_X):game.direction;
    sprite(e.type,animation,dir>0?2:1,p.x+INVADER_W/2,p.y+INVADER_H/2,104);
    if(e.armoured)drawArmour(e,p);
  }
  for(const b of game.shots)projectile(b.x,b.y);
  for(const b of game.enemyShots)projectile(b.x,b.y,true);
  drawPlayerAuraBack();
  const hitAge=game.time-visualHitAt,blinking=hitAge>=.34&&hitAge<1.55&&player.hurt>0&&Math.floor(player.hurt*12)%2===0;
  if(hitAge>=0&&hitAge<.34){if(game.time<visualFireAimUntil)drawAimFox(player.x,player.y,visualFireFace<0,1,hitFoxPose(hitAge));else drawHitFox(hitAge);}
  else if(game.time<visualFireAimUntil)drawAimFox(player.x,player.y,visualFireFace<0,blinking?.48:1);
  else if(Math.abs(visualMoveDx)>.001){walkFox(player.x,player.y,visualMoveDx>0,blinking?.48:1);}
  else sprite("defenderIdle",0,0,player.x,player.y,168,blinking?.48:1);
  drawPlayerPowers();
  for(const p of game.fx){ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.sz,p.sz)}
  if(activeState()){
    const hot=player.jammed||player.heat>.78;
    const y=player.y+28;
    ctx.font='11px "Elfington Pixel",monospace';ctx.textAlign="center";ctx.lineWidth=2.6;ctx.strokeStyle="#183d50";ctx.fillStyle=hot?"#ffb5a6":"#f7fbf4";
    ctx.strokeText(player.jammed?"RELEASE FIRE TO COOL":"LAUNCHER HEAT",W/2,y+8);ctx.fillText(player.jammed?"RELEASE FIRE TO COOL":"LAUNCHER HEAT",W/2,y+8);
    ctx.fillStyle="#46667d";ctx.fillRect(114,y+11,132,4);
    ctx.fillStyle=hot?"#f77973":player.heat>.48?"#ffd485":"#b9e580";ctx.fillRect(114,y+11,132*player.heat,4);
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
    
    ready=true;failed=false;ui.asset.hidden=true;renderHeroPreview();openPanel("ready");draw();tryRestore();
  }).catch(error=>{
    failed=true;ready=false;ui.asset.textContent="Asset load failed — retry in menu";
    console.error("Garden Guard: required game art did not load",error);
    openPanel("ready");
  });
}
function syncFirePressed(){const pressed=started&&!submitted&&activeState()&&((mask&4)!==0||game.time<visualFirePulseUntil),el=$("fire");const value=pressed?"true":"false";if(el.dataset.eaGameHeld!==value)el.dataset.eaGameHeld=value;}
function setHeld(bit,on,el){if(!started||submitted||restoring||boundaryPending)return;if(bit===4&&on&&!(mask&4))pendingPhysicalFirePress=true;if(on)mask|=bit;else mask&=~bit;if(el)el.classList.toggle('down',on);if(bit===4){syncFirePressed();if(on)window.elfGestureCoach?.record('fire');}}
function bindHeld(id,bit){const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();if(!started||submitted)return;try{el.setPointerCapture(e.pointerId)}catch(_){}setHeld(bit,true,el)});for(const t of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,()=>{if(bit===4&&t!=='pointerup'&&(mask&4))pendingPhysicalFirePress=false;setHeld(bit,false,el);});}
bindHeld('moveLeft',1);bindHeld('moveRight',2);bindHeld('fire',4);
function keyBit(k){return k==='arrowleft'||k==='a'?1:k==='arrowright'||k==='d'?2:k===' '?4:0}
document.addEventListener('keydown',e=>{if(boundaryPending)return;const bit=keyBit(e.key.toLowerCase());if(bit){e.preventDefault();setHeld(bit,true)}});
document.addEventListener('keyup',e=>setHeld(keyBit(e.key.toLowerCase()),false));
window.addEventListener('blur',()=>{mask=0;release();drag=null;pendingFireTap=false;pendingPhysicalFirePress=false;if(fairSteering())pendingX=-1});
const gesturePilot=new URLSearchParams(location.search).get('gesturePilot')==='1';
let drag=null,pendingFireTap=false,pendingPhysicalFirePress=false;
window.elfArcadeJoystickInput=dir=>{drag=null;pendingX=-1;setHeld(1,dir==='left');setHeld(2,dir==='right');if(dir)window.elfGestureCoach?.record('steer')};
canvas.addEventListener('pointerdown',e=>{if(window.elfArcadeJoystickActive?.()||!started||submitted||restoring||!movingState()||drag||e.button!==0)return;drag={id:e.pointerId,start:e.clientX,startY:e.clientY,moved:false,original:pendingX>=0?pendingX/10:player.x};try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
canvas.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||!movingState())return;const dx=e.clientX-drag.start,dy=e.clientY-drag.startY;if(Math.hypot(dx,dy)>8)drag.moved=true;if(gesturePilot&&!drag.moved)return;const scale=canvas.getBoundingClientRect().width/W;pendingX=Math.round(clamp(drag.original+dx/Math.max(.1,scale),25,W-25)*10);if(drag.moved)window.elfGestureCoach?.record('steer');});
canvas.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;const small=Math.hypot(e.clientX-drag.start,e.clientY-drag.startY)<=8;if(gesturePilot&&!drag.moved&&small&&started&&!submitted&&game.state==='playing')pendingFireTap=true;drag=null;if(fairSteering())pendingX=-1;});
for(const t of ['pointercancel','lostpointercapture'])canvas.addEventListener(t,e=>{if(drag?.id===e.pointerId){drag=null;if(fairSteering())pendingX=-1;}});
window.addEventListener('message',e=>{const d=e.data,c=d?.challenge;if(e.source!==parent||d?.type!=='elf-arcade-init'||d.game!=='santa-invaders'||started||!(c?.version==='invaders-replay-v1'&&c.max_ticks===9600||['invaders-replay-v2','invaders-replay-v3','invaders-replay-v4'].includes(c?.version)&&c.max_ticks===MAX_RANKED_TICKS)||c.tick_hz!==60||!Number.isSafeInteger(c.seed)||c.seed<0||c.seed>0xffffffff)return;challenge=c;savedResume=d.checkpoint||null;if(ready&&game.state==='ready')openPanel('ready');tryRestore();});
ui.primary.addEventListener('click',()=>{if(game.state==='ready'&&ready&&challenge&&!started){void startGame();}else if(game.state==='ready'&&failed)load();else if(game.state==='help')openPanel('ready');});
ui.secondary.addEventListener('click',()=>{if(game.state==='ready')openPanel('help')});
ui.sound.addEventListener('click',()=>{if(window.ElfArcadeSound){window.ElfArcadeSound.set("sfx",!window.ElfArcadeSound.enabled("sfx"));return;}soundOn=!soundOn;ui.sound.textContent=soundOn?'SOUND ON':'SOUND OFF';gardenAudioUpdate();});
window.ElfArcadeSound?.subscribe(p=>{soundOn=p.sfx;ui.sound.textContent=soundOn?"SOUND ON":"SOUND OFF";gardenAudioUpdate();});
spawnWave();openPanel('ready');load();
const checkpointGame='santa-invaders';
function clearStageControls(){mask=0;pendingX=-1;pendingFireTap=false;pendingPhysicalFirePress=false;drag=null;release();accumulator=0;previous=performance.now();}
function showStageBoundary(){
 boundaryPending=true;clearStageControls();const points=window.elfArcadeDisplayPoints?.(game.score)??game.score;
 $('stageTitle').textContent='WAVE '+game.wave+' COMPLETE!';$('stageAward').textContent='+'+(points-(window.elfArcadeDisplayPoints?.(waveBaseRaw)??waveBaseRaw))+' POINTS';$('stageScore').textContent=String(points);$('stageTickets').textContent=String(window.elfArcadeRewardCount?.(Math.floor(points/10))??Math.floor(points/10));
 $('stageContinue').disabled=cashoutPending;$('stageCashout').disabled=false;$('stageCashout').textContent=cashoutPending?'RETRY CASH OUT':'CASH OUT';$('stageStatus').textContent=cashoutPending?'Cash-out awaiting confirmation.':'';
 $('stageBoundary').hidden=false;document.querySelector('.arcade').inert=true;$('stageContinue').focus({preventScroll:true});gardenAudioUpdate();publishCheckpoint();
}
function advanceStageBoundary(){
 boundaryPending=false;cashoutPending=false;$('stageBoundary').hidden=true;document.querySelector('.arcade').inert=false;startFollowingWave();accumulator=0;previous=performance.now();gardenAudioUpdate();
}
$('stageContinue').addEventListener('click',()=>{if(!boundaryPending||cashoutPending)return;clearStageControls();advanceStageBoundary();publishCheckpoint();});
$('stageCashout').addEventListener('click',()=>{if(!boundaryPending||$('stageCashout').disabled)return;cashoutPending=true;$('stageContinue').disabled=$('stageCashout').disabled=true;$('stageCashout').textContent='CASHING OUT';$('stageStatus').textContent='Checking your score…';publishCheckpoint();parent.postMessage({type:'elf-arcade-boundary-cashout',game:checkpointGame},'*');});
window.addEventListener('message',e=>{if(e.source!==parent||e.data?.game!==checkpointGame||e.data?.type!=='elf-arcade-boundary-cashout-retry'||!boundaryPending||!cashoutPending)return;$('stageCashout').disabled=false;$('stageCashout').textContent='RETRY CASH OUT';$('stageStatus').textContent='Result not confirmed. Retry cash out.';});

function publishCheckpoint(){if(endurance()&&started&&!submitted&&!rankingExpired&&!restoring)parent.postMessage({type:'elf-arcade-run-checkpoint',game:checkpointGame,checkpoint:{version:1,seed:challenge.seed,trace:{ticks:Math.min(tick,MAX_RANKED_TICKS),controls},pendingX,pendingFireTap,pendingPhysicalFirePress,boundaryPending,cashoutPending}},'*');}
function tryRestore(){if(ready&&challenge&&savedResume&&!started&&!restoring){const saved=savedResume;savedResume=null;void startGame(saved);}}
async function startGame(saved=null){
 if(!ready||!challenge||started)return;seedState=challenge.seed;started=true;previous=0;tick=0;controls='';
 restoring=!!(saved?.version===1&&endurance()&&saved.seed===challenge.seed);begin();
 if(restoring){const tr=saved.trace;
 try{if(!Number.isInteger(tr?.ticks)||tr.ticks<0||tr.ticks>MAX_RANKED_TICKS||typeof tr.controls!=='string'||tr.controls.length!==tr.ticks*2)throw Error('bad checkpoint');
 for(let i=0;i<tr.ticks;i++){if(boundaryPending)advanceStageBoundary();if(game.state==='over')throw Error('postterminal');const a=CONTROL_ALPHABET.indexOf(tr.controls[i*2]),b=CONTROL_ALPHABET.indexOf(tr.controls[i*2+1]),n=a*64+b,x=n>>3;if(a<0||b<0||x>361)throw Error('bad control');pendingX=x?(x-1)*10:-1;mask=n&7;pendingFireTap=false;pendingPhysicalFirePress=false;stepRankedTick();if(i%500===499)await new Promise(r=>setTimeout(r,0));}
 if(controls!==tr.controls)throw Error('checkpoint mismatch');
 if(boundaryPending&&saved.boundaryPending===false)advanceStageBoundary();
 cashoutPending=boundaryPending&&saved.cashoutPending===true;
 mask=0;pendingX=Number.isInteger(saved.pendingX)&&saved.pendingX>=-1&&saved.pendingX<=3600?saved.pendingX:-1;pendingFireTap=saved.pendingFireTap===true;pendingPhysicalFirePress=saved.pendingPhysicalFirePress===true;release();
 }catch{seedState=challenge.seed;tick=0;controls='';mask=0;pendingX=-1;pendingFireTap=false;pendingPhysicalFirePress=false;boundaryPending=false;cashoutPending=false;begin();}
 finally{restoring=false;}}
 accumulator=0;previous=performance.now();hud();if(boundaryPending)showStageBoundary();publishCheckpoint();if(saved&&new URLSearchParams(location.search).get('arcadeAutoStart')==='1')requestAnimationFrame(()=>parent.postMessage({type:'elf-arcade-auto-started',game:checkpointGame},'*'));if(game.state==='over')submit();else if(tick===MAX_RANKED_TICKS){rankingExpired=true;rankedScore=game.score;parent.postMessage({type:'elf-arcade-ranked-prefix',game:checkpointGame,trace:{ticks:MAX_RANKED_TICKS,controls}},'*');}
}
function submit(){if(submitted||restoring)return;publishCheckpoint();submitted=true;parent.postMessage({type:'elf-arcade-replay',game:checkpointGame,trace:endurance()?{ticks:Math.min(tick,MAX_RANKED_TICKS),controls}:{ticks:tick,actions}},'*');}
window.addEventListener('message',e=>{if(e.source!==parent||e.data?.game!==checkpointGame)return;const d=e.data;if(d.type==='elf-arcade-resume-checkpoint'&&!started){savedResume=d.checkpoint;tryRestore();}if(d.type==='elf-arcade-checkpoint-flush'){publishCheckpoint();parent.postMessage({type:'elf-arcade-checkpoint-ack',game:checkpointGame,token:d.token},'*');}});
document.addEventListener('visibilitychange',()=>{hiddenHold=document.hidden;accumulator=0;previous=performance.now();if(hiddenHold){publishCheckpoint();mask=0;release();drag=null;}});
window.addEventListener('pagehide',publishCheckpoint);
function stepRankedTick(){
  const x=endurance()&&pendingX>=0?Math.round(pendingX/10)*10:pendingX;if(!fairSteering()||!drag)pendingX=-1;const effectiveMask=mask|((pendingFireTap||pendingPhysicalFirePress)?4:0);pendingPhysicalFirePress=false;visualTapFire=pendingFireTap;if(pendingFireTap)window.elfGestureCoach?.record('fire');pendingFireTap=false;if(endurance()){if(tick<MAX_RANKED_TICKS){const n=((x>=0?x/10+1:0)<<3)|(effectiveMask&7);controls+=CONTROL_ALPHABET[n>>6]+CONTROL_ALPHABET[n&63];}}else if(x>=0||effectiveMask!==lastMask){actions.push([tick,x,effectiveMask]);lastMask=effectiveMask;}
  held.left=!!(effectiveMask&1);held.right=!!(effectiveMask&2);held.fire=!!(effectiveMask&4);
  const visualOldX=player.x;visualTickStartX=player.x;
  if(x>=0&&movingState()){if(!fairSteering())player.x=clamp(x/10,25,W-25);else if(!(effectiveMask&3))player.x=clamp(player.x+clamp(x/10-player.x,-4,4),25,W-25);}
  tick++;move(1/60);visualTapFire=false;
  visualMoveDx=player.x-visualOldX;
  if(Math.abs(visualMoveDx)>.001)visualWalkDistance+=Math.abs(visualMoveDx);
  if(!endurance()&&tick>=9600&&game.state!=='over')end('Time limit reached');
  if(game.state==='over')submit();
  else if(!restoring&&endurance()&&tick===MAX_RANKED_TICKS){rankingExpired=true;rankedScore=game.score;parent.postMessage({type:'elf-arcade-ranked-prefix',game:'santa-invaders',trace:{ticks:MAX_RANKED_TICKS,controls}},'*');}
}
let previous=0;
function frame(now){
 const dt=previous?Math.min(.15,(now-previous)/1000):0;previous=now;
 if(started&&!submitted&&!restoring&&!hiddenHold&&activeState()){accumulator+=dt;while(accumulator>=1/60&&!submitted&&activeState()){accumulator-=1/60;
  stepRankedTick();
 }}
 if(now-checkpointAt>=500){checkpointAt=now;publishCheckpoint();}
 gardenAudioUpdate();draw();requestAnimationFrame(frame);
}
requestAnimationFrame(frame);(window.ElfArcadeReady?.signal({type:'elf-arcade-ready',game:'santa-invaders'})||parent.postMessage({type:'elf-arcade-ready',game:'santa-invaders'},'*'));

/* Parent-owned controls guide: freeze active simulation without resetting run. */
let eaHelpOwned=false;window.elfArcadeActionAudioEnabled=()=>!!((window.ElfArcadeSound?.enabled("sfx")??soundOn)&&started&&!submitted&&activeState());
window.elfArcadeHelpPause=(on)=>{if(on){if(eaHelpOwned)return true;eaHelpOwned=activeState();if(eaHelpOwned){mask=0;pendingX=-1;pendingFireTap=false;pendingPhysicalFirePress=false;drag=null;pause();accumulator=0;}return true;}if(eaHelpOwned){eaHelpOwned=false;resume();accumulator=0;}return true;};
})();
