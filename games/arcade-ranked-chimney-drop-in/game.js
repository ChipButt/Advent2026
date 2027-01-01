/* Tunnel Drop · year-round pixel arcade art */
(()=>{
"use strict";
const E=window.ChimneyEngine;if(!E)throw Error("ChimneyDrop engine failed to load");
const {ChimneyDrop,passage,hash,cameraY,W}=E;
const $=id=>document.getElementById(id),canvas=$("world"),ctx=canvas.getContext("2d",{alpha:false});
ctx.imageSmoothingEnabled=false;
let game=new ChimneyDrop(4129);
const launch=new URLSearchParams(location.search),managed=true;let reported=false,viewH=560,Y=cameraY(viewH);
if(managed)document.body.classList.add("elf-chimney-managed");
function resizeWorld(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;viewH=Math.max(260,Math.round(r.height/r.width*360));Y=cameraY(viewH);game.lookAhead=960;const d=Math.min(2,window.devicePixelRatio||1);const w=Math.round(r.width*d),h=Math.round(r.height*d);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}}
new ResizeObserver(resizeWorld).observe(canvas);resizeWorld();

const UI={score:$("score"),depth:$("depth"),combo:$("combo"),hearts:$("hearts"),toast:$("toast"),overlay:$("overlay"),eyebrow:$("menuEyebrow"),title:$("overlayTitle"),text:$("menuText"),best:$("bestScore"),stats:$("menuStats"),primary:$("primaryButton"),secondary:$("secondaryButton"),sound:$("soundButton"),pause:$("pauseBtn"),shieldFill:$("shieldFill"),boostFill:$("boostFill"),shieldTime:$("shieldTime"),boostTime:$("boostTime"),announce:$("announce")};
UI.helpGallery=$("helpGallery");UI.helpPager=$("helpPager");UI.menu=UI.overlay.querySelector(".menu");
const KEY="gamebox.tunnelDrop.endurance.v2";let save={best:0,meters:0,plays:0,sound:true};
try{const v=JSON.parse(localStorage.getItem(KEY)||"null");if(v&&typeof v==="object"){save.best=Math.max(0,+v.best||0);save.meters=Math.max(0,+v.meters||0);save.plays=Math.max(0,+v.plays||0);save.sound=v.sound!==false;}}catch(_){}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(save));}catch(_){}}
const P={ink:"#151d2c",black:"#101b28",stone:"#6a3d40",stoneLight:"#bd6f58",stoneTop:"#dc9270",grout:"#322b39",fire:"#ffb94e",ash:"#777984",cream:"#fff0d2",snow:"#dae9e5",gold:"#ffd37a",pine:"#427758",red:"#bd414c"};
let mode="home",helpFrom="home",helpPage=0,time=0,last=0,activeTouch=null,fx=[],floats=[],hits=0,flash=0,shake=0,shakeAge=0,toastTimer,ac=null;
function rect(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));}
function line(g,x,y,xx,yy,col,thick=1){g.strokeStyle=col;g.lineWidth=thick;g.beginPath();g.moveTo(x+.5,y+.5);g.lineTo(xx+.5,yy+.5);g.stroke();}
function circ(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.283185);g.fill();}
function label(g,t,x,y,size=13,col=P.cream,align="center"){g.textAlign=align;g.textBaseline="middle";g.fillStyle=col;g.font="400 "+size+"px 'Elfington Pixel',monospace";g.fillText(t,x,y);}
function newCanvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return [c,c.getContext("2d")];}
function poly(g,vertices,col){g.fillStyle=col;g.beginPath();vertices.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
// Each pose is a true vector frame generated from one editable SVG joint rig.
const explorerFrames=Array.from({length:48},(_,i)=>{const im=new Image();im.src="art/explorer/pose-"+String(i).padStart(2,"0")+".svg?v=seamless3";return im;});
function shieldCrystalArt(){
 const[c,g]=newCanvas(36,36),p=(x,y,w,h,col)=>rect(g,x,y,w,h,col);
 poly(g,[[18,1],[30,8],[34,17],[30,27],[18,35],[6,27],[2,17],[6,8]],"#183947");
 poly(g,[[18,4],[28,10],[31,17],[27,25],[18,32],[9,25],[5,17],[9,10]],"#459baf");
 poly(g,[[18,5],[19,16],[11,25],[5,17],[9,10]],"#a5eddf");
 poly(g,[[18,5],[28,10],[31,17],[19,16]],"#63cfc8");
 poly(g,[[19,16],[31,17],[27,25],[18,32]],"#287893");
 poly(g,[[19,16],[18,32],[9,25]],"#60b8c4");
 poly(g,[[18,11],[24,14],[24,22],[18,27],[12,22],[12,14]],"#e5ffdf");poly(g,[[18,15],[21,16],[21,21],[18,24],[15,21],[15,16]],"#397f94");
 p(10,10,3,4,"#e1fff0");return c;
}
function batteryArt(){
 const[c,g]=newCanvas(36,42),p=(x,y,w,h,col)=>rect(g,x,y,w,h,col);
 p(12,1,12,5,"#27303a");p(14,1,8,3,"#c6d1b9");
 poly(g,[[8,6],[28,6],[31,10],[31,37],[27,40],[9,40],[5,37],[5,10]],"#21333a");p(8,9,20,29,"#718a5b");p(8,10,20,3,"#c3d078");p(10,14,16,18,"#a9cf7a");p(10,14,4,18,"#d0e796");p(25,14,3,18,"#536d48");p(8,34,20,3,"#4c6251");
 poly(g,[[20,13],[12,25],[18,25],[15,34],[25,21],[19,21]],"#fff1ae");p(10,10,3,2,"#ecf6c0");return c;
}
function sparkArt(){
 const[c,g]=newCanvas(34,39);
 poly(g,[[14,1],[20,10],[25,8],[25,15],[31,19],[28,31],[22,37],[12,36],[5,28],[4,20],[11,14]],"#7b3136");
 poly(g,[[15,5],[19,14],[23,12],[23,19],[28,21],[25,30],[20,34],[13,32],[8,26],[7,20],[14,16]],"#db6240");
 poly(g,[[16,14],[19,21],[23,18],[24,26],[19,31],[13,29],[11,23]],"#ffb74f");
 poly(g,[[17,22],[20,25],[18,29],[14,27]],"#fff0b2");return c;
}
function jaggedMetalArt(){
 const[c,g]=newCanvas(46,46),p=(x,y,w,h,col)=>rect(g,x,y,w,h,col);
 poly(g,[[11,3],[18,5],[22,1],[27,7],[37,5],[37,13],[43,18],[39,24],[45,31],[35,33],[30,43],[24,39],[15,45],[14,37],[4,34],[9,26],[2,18],[9,15]],"#142931");
 poly(g,[[13,7],[19,10],[23,5],[28,12],[34,9],[34,16],[39,19],[34,25],[40,29],[32,30],[28,39],[24,35],[17,41],[17,34],[9,31],[13,25],[6,19],[12,17]],"#738c98");
 poly(g,[[13,7],[19,10],[23,5],[28,12],[34,9],[34,16],[21,20],[12,17]],"#bbcad0");
 poly(g,[[21,20],[34,16],[39,19],[34,25],[40,29],[32,30],[28,39],[24,35]],"#3d5966");
 poly(g,[[12,17],[21,20],[24,35],[17,34],[9,31],[13,25],[6,19]],"#8ea3a5");p(20,20,5,5,"#d4d9cf");p(28,18,3,3,"#a3b0ac");return c;
}
function spikeGearArt(){
 const[c,g]=newCanvas(46,46),p=(x,y,w,h,col)=>rect(g,x,y,w,h,col);
 poly(g,[[18,3],[23,0],[28,3],[30,10],[36,6],[40,8],[40,14],[36,19],[43,19],[46,23],[43,28],[36,29],[40,35],[39,41],[34,42],[28,36],[28,44],[23,46],[18,44],[17,36],[11,41],[6,39],[6,34],[11,28],[3,28],[0,23],[4,18],[11,18],[6,11],[8,6],[13,5],[18,10]],"#152934");
 poly(g,[[18,8],[23,4],[27,8],[28,15],[35,10],[37,12],[32,20],[40,22],[40,25],[32,27],[37,34],[35,37],[27,31],[25,40],[21,40],[18,31],[11,36],[9,33],[14,26],[6,24],[7,20],[14,18],[9,11],[12,9],[19,15]],"#94a8ad");
 poly(g,[[15,15],[30,15],[35,23],[30,31],[15,31],[10,23]],"#435e68");p(17,17,12,12,"#829da2");p(20,20,6,6,"#182d34");p(17,17,12,2,"#c5d2ca");return c;
}
function goldOreArt(){
 const[c,g]=newCanvas(40,42),p=(x,y,w,h,col)=>rect(g,x,y,w,h,col);
 poly(g,[[11,3],[22,2],[33,7],[38,16],[35,27],[28,36],[15,40],[5,31],[2,20],[6,10]],"#59422a");
 poly(g,[[12,6],[22,5],[31,9],[35,17],[32,27],[26,33],[15,37],[8,29],[5,20],[9,12]],"#d4a13b");
 poly(g,[[12,6],[22,5],[31,9],[21,17],[9,12]],"#ffe88e");
 poly(g,[[21,17],[31,9],[35,17],[32,27],[26,33],[22,25]],"#b67829");
 poly(g,[[9,12],[21,17],[22,25],[15,37],[8,29],[5,20]],"#f0c250");
 p(11,13,5,4,"#fff5bd");p(20,26,5,4,"#ffd86d");p(28,19,3,5,"#eec05a");return c;
}
const art={santa:explorerFrames,cookie:shieldCrystalArt(),milk:batteryArt(),gift:goldOreArt(),ember:sparkArt(),wreath:jaggedMetalArt(),bauble:spikeGearArt()};
// Pixel dilation follows only each actual source alpha silhouette; no circles or attached badges.
function outlineArt(source,good){
 const pad=4,[out,g]=newCanvas(source.width+pad*2,source.height+pad*2),rgba=source.getContext("2d").getImageData(0,0,source.width,source.height).data,ow=out.width,oh=out.height,d=g.createImageData(ow,oh);
 const rgb=good?[255,207,87]:[255,74,65];
 for(let y=0;y<oh;y++)for(let x=0;x<ow;x++){const sx=x-pad,sy=y-pad;if(sx>=0&&sy>=0&&sx<source.width&&sy<source.height&&rgba[(sy*source.width+sx)*4+3]>0)continue;let dist=99;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const px=sx+dx,py=sy+dy;if(px<0||py<0||px>=source.width||py>=source.height||rgba[(py*source.width+px)*4+3]===0)continue;dist=Math.min(dist,Math.hypot(dx,dy));}if(dist>3.1)continue;const i=(y*ow+x)*4;d.data[i]=rgb[0];d.data[i+1]=rgb[1];d.data[i+2]=rgb[2];d.data[i+3]=dist<=1.5?240:dist<=2.3?95:42;}
 g.putImageData(d,0,0);return out;
}
const glowArt=Object.fromEntries(Object.entries(art).filter(([k])=>k!=="santa").map(([k,v])=>[k,outlineArt(v,["cookie","milk","gift"].includes(k))]));
function glowingSprite(g,kind,x,y,w,h,now=0){const im=art[kind],glow=glowArt[kind],xs=w/im.width,ys=h/im.height;g.save();g.globalAlpha*=.82+.18*Math.sin(now*5+x*.018);g.drawImage(glow,Math.round(x-w/2-4*xs),Math.round(y-h/2-4*ys),w+8*xs,h+8*ys);g.restore();sprite(g,im,x,y,w,h);}
const menuSanta=document.querySelector(".menu-santa-shape");
if(menuSanta){menuSanta.textContent="";menuSanta.classList.add("has-art");menuSanta.style.backgroundImage="url(art/explorer/pose-00.svg?v=seamless3)";}
// Render the actual, separately-authored Santa sprite in the front menu too.
const heroSanta=$("heroSanta");
if(heroSanta){const paint=()=>{const heroContext=heroSanta.getContext("2d");heroContext.imageSmoothingEnabled=false;heroContext.clearRect(0,0,60,68);heroContext.drawImage(art.santa[1],3,0,54,66);};if(art.santa[1].complete&&art.santa[1].naturalWidth)paint();else art.santa[1].addEventListener("load",paint,{once:true});}
function sprite(g,im,x,y,w,h){if(!im)return;g.drawImage(im,Math.round(x-w/2),Math.round(y-h/2),w,h);}

function tone(kind){
 if(!(window.ElfArcadeSound?.enabled('sfx')??save.sound))return;
 try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!ac)ac=new AC();if(ac.state==="suspended")ac.resume();
 const sounds={cookie:[[720,.065],[900,.09]],milk:[[320,.065],[510,.075],[780,.12]],gift:[[460,.07],[720,.08],[1060,.13]],hit:[[150,.20],[108,.22]],block:[[470,.09],[630,.08]],start:[[390,.07],[540,.09],[740,.13]],end:[[360,.12],[250,.13],[160,.19]]};
 const notes=sounds[kind]||sounds.cookie;
 notes.forEach(([freq,dur],i)=>{const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+i*.065;
 o.type=kind==="hit"||kind==="end"?"sawtooth":"triangle";o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.72,t+dur);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.035,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+dur+.01);
 });
 }catch(_){}
}
function toast(message,c="#ffe2a2"){
 UI.toast.textContent=message;UI.toast.style.color=c;UI.toast.classList.add("show");
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>UI.toast.classList.remove("show"),780);
}
function scatter(x,y,color,n=14){
 for(let i=0;i<n;i++){const a=Math.random()*6.283,v=30+Math.random()*110;
  fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-28,s:2+Math.random()*3,age:0,life:.35+Math.random()*.55,color});}
}
function floatMsg(text,x,y,color){floats.push({text,x,y,color,age:0,life:1});}
function hud(){
 UI.score.textContent=String((window.elfArcadeDisplayPoints?.(rankedScore??game.score??0)??(rankedScore??game.score??0)));
 UI.depth.textContent=String(Math.floor((game.distance||0)/10)).padStart(4,"0")+"m";
 UI.combo.textContent="×"+(game.combo||0);
 UI.hearts.textContent="♥ ".repeat(Math.max(0,game.health)).trim()||"—";
 UI.shieldFill.style.width=(100*(game.shield||0)/6.5)+"%";
 UI.boostFill.style.width=(100*(game.boost||0)/5)+"%";
 UI.shieldTime.textContent=game.shield>0?game.shield.toFixed(1)+"s":"—";
 UI.boostTime.textContent=game.boost>0?game.boost.toFixed(1)+"s":"—";
 UI.shieldFill.closest(".power-item").classList.toggle("active",game.shield>0);UI.boostFill.closest(".power-item").classList.toggle("active",game.boost>0);
}
const HOW_TO=[
 {section:"collect",entries:[
  {kind:"cookie",title:"SHIELD CRYSTAL",hint:"Shield for 6.5 sec"},
  {kind:"milk",title:"BOOST BATTERY",hint:"Speed boost"},
  {kind:"gift",title:"GOLD ORE",hint:"Extra points"}
 ]},
 {section:"avoid",entries:[
  {kind:"ember",title:"SPARKS",hint:"Hot sparks"},
  {kind:"ledge",title:"BEAM",hint:"Jutting ledges"},
  {kind:"wreath",title:"METAL SHARD",hint:"Metal hazard"},
  {kind:"bauble",title:"SPIKED GEAR",hint:"Spiked gear"},
  {kind:"embers",title:"SPARK SHOWER",hint:"Spark clusters"}
 ]}
];
function drawGuideIcon(canvas,kind){
 const g=canvas.getContext("2d");g.imageSmoothingEnabled=false;
 g.clearRect(0,0,64,64);
 if(kind==="ledge"){
  // Render the same actual obstacle silhouette as the moving chimney.
  const [tmp,tc]=newCanvas(360,94);
  const depth=780;
  drawLedge(tc,{side:"left",depth,reach:63},43);
  const x=passage(depth,game.seed).left;
  g.drawImage(tmp,Math.max(0,Math.floor(x)-13),0,92,94,1,2,62,60);
  return;
 }
 if(kind==="cookie")glowingSprite(g,"cookie",32,32,43,43);
 else if(kind==="milk")glowingSprite(g,"milk",32,32,37,49);
 else if(kind==="gift"){
  // Same arcade parcel as gameplay.
  glowingSprite(g,"gift",32,32,43,47);
 }
 else if(kind==="ember")glowingSprite(g,"ember",32,32,40,46);
 else if(kind==="wreath")glowingSprite(g,"wreath",32,32,49,49);
 else if(kind==="bauble")glowingSprite(g,"bauble",32,32,47,47);
 else if(kind==="embers"){
  for(let i=0;i<4;i++)glowingSprite(g,"ember",20+i%2*20,20+Math.floor(i/2)*21,24,28);
 }
}
function renderHelpGallery(){
 const data=HOW_TO[helpPage];
 UI.helpGallery.replaceChildren();
 UI.helpGallery.className="help-gallery "+data.section;
 for(const item of data.entries){
  const card=document.createElement("div");card.className="guide-card "+data.section;
  const artBox=document.createElement("div");artBox.className="guide-art";
  const canvas=document.createElement("canvas");canvas.width=64;canvas.height=64;
  canvas.className="guide-sprite";canvas.setAttribute("role","img");canvas.setAttribute("aria-label",item.title+" gameplay sprite");
  artBox.appendChild(canvas);
  const name=document.createElement("strong");name.textContent=item.title;
  const hint=document.createElement("small");hint.textContent=item.hint;
  card.append(artBox,name,hint);UI.helpGallery.appendChild(card);
  drawGuideIcon(canvas,item.kind);
 }
 UI.helpPager.textContent="PAGE "+(helpPage+1)+" OF 2";
}
function menu(name){
 mode=name;UI.overlay.hidden=false;
 const help=name==="help";
 UI.menu.classList.toggle("help-mode",help);
 UI.helpGallery.hidden=!help;UI.helpPager.hidden=!help;
 UI.best.textContent=(window.elfArcadeDisplayPoints?.(save.best)??(save.best)).toLocaleString("en-GB")+" pts";UI.stats.hidden=help;UI.secondary.hidden=false;UI.sound.hidden=help;
 const set=(eyebrow,title,desc,primary,secondary)=>{
  UI.eyebrow.textContent=eyebrow;UI.title.innerHTML=title;UI.text.innerHTML=desc;
  UI.primary.innerHTML=primary+" <span>➜</span>";UI.secondary.textContent=secondary;
 };
 if(name==="home")set("INTO THE DEEP","DOWN THE<br><em>TUNNEL!</em>","One miner. Endless shafts. Dodge hot sparks, jutting support beams and jagged metal as you descend.","START FALLING","HOW TO PLAY");
 if(name==="pause")set("TAKE A BREATHER","FALLING<br><em>PAUSED</em>","The tunnel network has stopped. Your miner will continue from exactly here when you're ready.","RESUME THE DROP","HOW TO PLAY");
 if(name==="over")set("DESCENT ENDED","GAME<br><em>OVER</em>","You made it <b>"+Math.floor(game.distance/10).toLocaleString("en-GB")+"m</b> down the tunnel.<br>Score <b>"+(rankedScore??game.score).toLocaleString("en-GB")+"</b> · shield crystals <b>"+game.collected.cookie+"</b> · boost batteries <b>"+game.collected.milk+"</b>.","TRY AGAIN","BACK TO TITLE");
 if(help){
  if(helpPage===0)set("HOW TO PLAY · 1 / 2","<em>COLLECT</em> THESE","Gold outlines mark valuable items. Grab them as you descend.","NEXT: AVOID","CLOSE GUIDE");
  else set("HOW TO PLAY · 2 / 2","<em>AVOID</em> THESE","Red outlines mark dangerous objects. Steer clear to protect your three hearts.","GOT IT","PREVIOUS PAGE");
  renderHelpGallery();
 }
 if(managed&&name==="over"){UI.primary.hidden=true;UI.secondary.hidden=true;UI.sound.hidden=true;}else UI.primary.hidden=false;
 UI.sound.textContent=save.sound?"♪ SOUND ON":"♪ SOUND OFF";UI.sound.setAttribute("aria-pressed",String(save.sound));hud();
}
function focusControls(){if(mode==="play"&&document.hasFocus())try{canvas.focus({preventScroll:true});}catch(_){}}
let challenge=null,tick=0,accumulator=0,actions=[],lastMask=0,lastTarget=-1,controls="",rankedScore=null,endurance=false;const PROOF_CAP=432000,CONTROL_ALPHABET="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
UI.primary.disabled=true;
window.addEventListener('message',e=>{const c=e.data?.challenge;if(e.source!==parent||e.data?.type!=='elf-arcade-init'||e.data.game!=='chimney-drop-in'||!['chimney-replay-v1','chimney-endurance-replay-v2'].includes(c?.version)||c.version==='chimney-endurance-replay-v2'&&(c.max_ticks!==PROOF_CAP||c.tick_hz!==60)||!Number.isSafeInteger(c.seed)||c.seed<0||c.seed>0xffffffff)return;challenge=c;UI.primary.disabled=false;if(c.version==='chimney-endurance-replay-v2')checkpoint.init(e.data.checkpoint);});
function start(){
 if(reported||!challenge||checkpoint.busy||checkpoint.failed)return;endurance=challenge.version==="chimney-endurance-replay-v2";game=endurance?new window.ChimneyEnduranceEngine.ChimneyDrop(challenge.seed):new ChimneyDrop(challenge.seed);game.start();game.lookAhead=960;tick=0;accumulator=0;actions=[];controls="";rankedScore=null;lastMask=0;lastTarget=-1;mode="play";UI.overlay.hidden=true;fx=[];floats=[];flash=0;hits=0;shake=0;activeTouch=null;save.plays++;persist();
 focusControls();hud();last=performance.now();tone("start");checkpoint.publish(true);
}
function pause(){if(mode==="play"){game.pause();stopControl();menu("pause");checkpoint.publish(true);}}
let dragStart=null;
function stopControl(){game.input.left=false;game.input.right=false;game.setTarget(null);activeTouch=null;dragStart=null;document.querySelectorAll(".steer").forEach(x=>x.classList.remove("held"));}
UI.primary.addEventListener("click",()=>{
 if(mode==="home"||mode==="over")start();
 else if(mode==="pause"){game.resume();mode="play";UI.overlay.hidden=true;last=performance.now();focusControls();}
 else if(mode==="help"){
  if(helpPage===0){helpPage=1;menu("help");}
  else{helpPage=0;menu(helpFrom);}
 }
});
UI.secondary.addEventListener("click",()=>{
 if(mode==="over"){menu("home");return;}
 if(mode==="help"){
  if(helpPage===1){helpPage=0;menu("help");}
  else menu(helpFrom);
  return;
 }
 helpFrom=mode;helpPage=0;menu("help");
});
UI.sound.addEventListener("click",()=>{save.sound=!(window.ElfArcadeSound?.enabled('sfx')??save.sound);window.ElfArcadeSound?.set('sfx',save.sound);persist();UI.sound.textContent=save.sound?"♪ SOUND ON":"♪ SOUND OFF";UI.sound.setAttribute("aria-pressed",String(save.sound));if(save.sound)tone("cookie");});
window.addEventListener("message",e=>{if(managed&&e.origin===location.origin&&e.source===window.parent&&e.data?.type==="elflympics-how-to-close"&&e.data.game==="chimney-drop-in"&&mode==="pause"){game.resume();mode="play";UI.overlay.hidden=true;last=performance.now();focusControls();}});
UI.pause.addEventListener("click",()=>{if(mode==="play")pause();else if(mode==="pause"){game.resume();mode="play";UI.overlay.hidden=true;last=performance.now();focusControls();}});
function steerKey(key,down){
 const k=String(key).toLowerCase(),dir=k==="arrowleft"||k==="a"?"left":k==="arrowright"||k==="d"?"right":null;
 if(!dir)return false;
 if(mode!=="play"){if(!down)game.input[dir]=false;return false;}
 if(down){game.setTarget(null);activeTouch=null;dragStart=null;}
 game.input[dir]=down;
 return true;
}
document.addEventListener("keydown",e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(steerKey(e.key,true)){e.preventDefault();return;}
 if(e.key==="Escape"||e.key.toLowerCase()==="p"){if(!e.repeat){if(mode==="play")pause();else if(mode==="pause"){game.resume();mode="play";UI.overlay.hidden=true;last=performance.now();focusControls();}}e.preventDefault();}
});
document.addEventListener("keyup",e=>{if(steerKey(e.key,false))e.preventDefault();});
window.addEventListener("blur",stopControl);
window.addEventListener("message",e=>{
 if(!managed||e.origin!==location.origin||e.source!==window.parent||e.data?.game!=="chimney-drop-in")return;
 if(e.data.type==="elflympics-chimney-key"&&typeof e.data.down==="boolean")steerKey(e.data.key,e.data.down);
 if(e.data.type==="elflympics-chimney-release")stopControl();
});
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
function steerButton(button,dir){
 const key=dir==="left"?"left":"right";
 button.addEventListener("pointerdown",e=>{if(mode!=="play")return;e.preventDefault();focusControls();try{if(e.isTrusted)button.setPointerCapture?.(e.pointerId);}catch(_){}game.input[key]=true;game.setTarget(null);button.classList.add("held");});
 const up=e=>{game.input[key]=false;button.classList.remove("held");};
 ["pointerup","pointercancel","lostpointercapture"].forEach(n=>button.addEventListener(n,up));
}
steerButton($("moveLeft"),"left");steerButton($("moveRight"),"right");
function screenPoint(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*360/r.width,y:(e.clientY-r.top)*viewH/r.height};}
window.elfArcadeJoystickInput=dir=>{activeTouch=null;dragStart=null;game.setTarget(null);game.input.left=mode==="play"&&dir==="left";game.input.right=mode==="play"&&dir==="right";};
canvas.addEventListener("pointerdown",e=>{if(window.elfArcadeJoystickActive?.())return;
 if(mode!=="play"||activeTouch!==null||(e.pointerType==="mouse"&&e.button!==0))return;
 const p=screenPoint(e);focusControls();activeTouch=e.pointerId;
 dragStart={pointerX:p.x,santaX:game.x,mouse:e.pointerType==="mouse"};
 game.input.left=false;game.input.right=false;
 game.setTarget(game.x);
 try{canvas.setPointerCapture?.(e.pointerId);}catch(_){}e.preventDefault();
});
canvas.addEventListener("pointermove",e=>{
 if(mode!=="play"||activeTouch!==e.pointerId||!dragStart)return;
 const p=screenPoint(e);
 if(dragStart.mouse&&e.isTrusted&&!(e.buttons&1)){endDrag(e);return;}
 game.setTarget(dragStart.santaX+(p.x-dragStart.pointerX)*(dragStart.mouse?.72:1));e.preventDefault();
});
function endDrag(e){if(activeTouch!==e.pointerId)return;activeTouch=null;dragStart=null;game.setTarget(null);}
for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,endDrag);
function events(list){
 for(const ev of list){
  if(ev.type==="collect"){
   const e=ev.kind;
   scatter(game.x,Y,e==="cookie"?"#ffce83":e==="milk"?"#c3f7f1":"#ffdc83",18);
   floatMsg(window.elfArcadePointsActive?.()?"BONUS":"+"+ev.points,game.x,Y-32,e==="cookie"?"#ffe1a0":"#c2ecdc");
   tone(e);flash=.26;
   if(e==="cookie")toast("SHIELD CRYSTAL!","#baf8f1");
   else if(e==="milk")toast("BOOST BATTERY!","#ffe0a0");
   else toast("GOLD ORE!","#f8ddb1");
  }else if(ev.type==="hit"){
   hits=1;shake=7;scatter(game.x,Y,"#ff7457",21);tone("hit");toast("OUCH! "+ev.health+" HEARTS LEFT","#ffa79a");
   if(navigator.vibrate)navigator.vibrate(35);
  }else if(ev.type==="blocked"){
   scatter(game.x,Y,"#9cebf2",19);tone("block");toast("SHIELD SAVED YOU!","#b7f5f7");
  }else if(ev.type==="over"){
   save.best=Math.max(save.best,rankedScore??game.score);save.meters=Math.max(save.meters,Math.floor(game.distance/10));persist();tone("end");stopControl();menu("over");
if(!reported){reported=true;parent.postMessage({type:'elf-arcade-replay',game:'chimney-drop-in',trace:endurance?{ticks:Math.min(tick,PROOF_CAP),controls}:{ticks:tick,actions}},'*');}

  }
 }
 hud();
}
// Layered rock strata and riveted shaft bracing, all clipped to actual solid passage geometry.
function sideRow(g,xStart,xEnd,y,row,flips=false){
 const width=xEnd-xStart;if(width<2)return;g.save();g.beginPath();g.rect(xStart,y,width,24);g.clip();
 rect(g,xStart,y,width,24,"#302e34");
 const shift=(row%3+3)%3*11,rockW=39;
 for(let x=Math.floor((xStart-shift)/rockW)*rockW+shift;x<xEnd;x+=rockW){
  const k=hash(Math.floor(x/rockW)+row*19,game.seed),edge=6+Math.floor(k*5);
  poly(g,[[x,y+2],[x+edge,y],[x+rockW-5,y+3],[x+rockW,y+10],[x+rockW-4,y+21],[x+edge,y+24],[x,y+17]],k>.55?"#524b48":"#49464a");
  poly(g,[[x+edge,y],[x+rockW-5,y+3],[x+rockW-11,y+8],[x+5,y+10]],k>.55?"#6b5c51":"#625956");
  poly(g,[[x+5,y+10],[x+rockW-11,y+8],[x+rockW-4,y+21],[x+edge,y+24]],"#3b383c");
  line(g,x+edge,y+2,x+5,y+10,"#6a6055");line(g,x+5,y+10,x+edge,y+23,"#302f34");
  if(k>.91){rect(g,x+16,y+6,5,2,"#9b8050");rect(g,x+20,y+8,6,2,"#806943");rect(g,x+24,y+10,4,2,"#b19058");}
 }
 // Timber cross-brace is fixed inside the wall; the shaft lip is a continuous dark steel rail.
 if((row%6+6)%6===0){rect(g,xStart,y+4,width,13,"#3a2929");rect(g,xStart,y+5,width,10,"#80553b");rect(g,xStart,y+6,width,2,"#b47e4b");rect(g,xStart,y+13,width,2,"#64402e");for(let x=xStart+6;x<xEnd-4;x+=24){rect(g,x,y+9,3,3,"#d7ad68");}}
 const edge=flips?xStart:xEnd,rx=flips?edge:edge-7;rect(g,rx,y,7,24,"#222c32");rect(g,rx+2,y,3,24,"#65676a");rect(g,rx+2,y,1,24,"#989289");rect(g,rx+2,y+3,3,3,"#c3b49b");rect(g,rx+2,y+17,3,2,"#403d40");
 g.restore();
}
function wallScene(g,depth,now){
 const H=viewH;rect(g,0,0,W,H,"#171d26");
 // Receded loamy rock facets: low contrast keeps live objects readable.
 for(let row=Math.floor((depth*.39-Y)/58)-1;row<Math.ceil((depth*.39+H-Y)/58)+1;row++){
  const y=Y+row*58-depth*.39;
  for(let x=(row%2)*43-86;x<W;x+=86){const k=hash(Math.floor(x/86)+row*13,game.seed);poly(g,[[x,y+10],[x+17,y+1],[x+75,y+5],[x+86,y+22],[x+72,y+54],[x+15,y+58],[x,y+37]],k>.52?"#20262d":"#1d222a");poly(g,[[x+17,y+1],[x+75,y+5],[x+63,y+12],[x+8,y+17]],"#27292e");}
 }
 const first=Math.floor((depth-Y)/24)-1,last=Math.ceil((depth+H-Y)/24)+1;
 for(let row=first;row<=last;row++){
  const d=row*24,y=Y+d-depth,p=passage(d,game.seed);sideRow(g,0,Math.ceil(p.left),Math.round(y),row);sideRow(g,Math.floor(p.right),W,Math.round(y),row,true);
  for(const [x,side] of [[p.left,-1],[p.right,1]])if((row%8+8)%8===3){
   const xx=Math.round(x+side*16),yy=Math.round(y+10);
   // Miner lamp, anchored entirely in the wall. Warm light in shaft, no coloured obstacle warning.
   g.save();g.beginPath();g.rect(side<0?0:p.right,y,side<0?p.left:W-p.right,24);g.clip();
   rect(g,xx-8,yy-7,16,15,"#252a2b");rect(g,xx-6,yy-4,12,9,"#806448");rect(g,xx-4,yy-3,8,7,"#f3c778");rect(g,xx-3,yy-2,6,5,"#ffe4a0");rect(g,xx-5,yy+5,10,2,"#534331");g.restore();
  }
 }
 for(let i=0;i<38;i++){const x=hash(i*17,game.seed)*W,y=((i*139-depth*(.35+hash(i,7)*.55))%(H+70)+(H+70))%(H+70)-35;const r=.45+hash(i,11)*1.4;rect(g,x,y,1+Math.floor(r),1+Math.floor(r),hash(i,19)>.8?"#b99b5b55":"#69645e44");}
}
function drawLedge(g,e,y){
 const p=passage(e.depth,game.seed),left=e.side==="left",x=left?p.left:p.right-e.reach,w=e.reach,tip=left?x+w:x;
 // Actual solid ledge, with a red rim tracing its top, exposed tip and underside.
 const v=left?[[x,y-17],[x+w-8,y-17],[x+w-3,y-13],[x+w,y-7],[x+w,y+8],[x+w-5,y+16],[x,y+16]]:[[x+w,y-17],[x+8,y-17],[x+3,y-13],[x,y-7],[x,y+8],[x+5,y+16],[x+w,y+16]];
 g.save();g.strokeStyle="#ef55436a";g.lineWidth=5;g.beginPath();v.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.stroke();poly(g,v,"#32343a");g.lineWidth=2;g.strokeStyle="#ff6654";g.stroke();g.restore();
 rect(g,x+3,y-13,Math.max(1,w-7),5,"#9b7760");rect(g,x+4,y-8,Math.max(1,w-9),16,"#58656b");rect(g,x+4,y+7,Math.max(1,w-9),4,"#3d4a51");rect(g,x+4,y-7,Math.max(1,w-9),2,"#9da7a2");
 for(let i=7;i<w-7;i+=18){rect(g,x+i,y,4,4,"#26363c");rect(g,x+i,y,3,2,"#a7aaa1");}
 rect(g,left?tip-6:tip+1,y-10,5,19,"#7c8786");
}
function drawEntity(g,e,now){
 const y=Y+(e.depth-game.distance);if(y< -70||y>viewH+65)return;
 const x=e.x+((e.sway||0)*Math.sin(game.time*2.25+e.phase));
 if(e.kind==="ledge"){drawLedge(g,e,y);return;}
 if(e.kind==="cookie")glowingSprite(g,"cookie",x,y,34,34,now);
 else if(e.kind==="milk")glowingSprite(g,"milk",x,y,32,38,now);
 else if(e.kind==="gift")glowingSprite(g,"gift",x,y,35,37,now);
 else if(e.kind==="wreath")glowingSprite(g,"wreath",x,y+Math.sin(now*4+e.phase)*2,47,47,now);
 else if(e.kind==="bauble")glowingSprite(g,"bauble",x,y,44,44,now);
 else if(e.kind==="embers"){
  for(let i=0;i<4;i++){const dx=Math.sin(now*3+e.phase+i)*8+((i%2)*16-8),dy=(i-2)*13+Math.cos(now*2+i)*3;glowingSprite(g,"ember",x+dx,y+dy,19,22,now);}
 }else glowingSprite(g,"ember",x,y+Math.sin(now*9+e.phase)*2,34,39,now);
}
function drawSanta(g,now){
 if(game.invincible>0&&Math.floor(now*14)%2===0)return;
 const x=game.x,y=Y+Math.sin(now*7)*3,lean=Math.max(-.25,Math.min(.25,game.vx/800));
 if(game.shield>0){
   const r=34+2*Math.sin(now*6);
   circ(g,x,y,r,"#76d2e922");g.strokeStyle="#a5f3ee";g.lineWidth=3;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();
   for(let i=0;i<5;i++){const a=now*1.3+i*Math.PI*2/5;rect(g,x+Math.cos(a)*r-2,y+Math.sin(a)*r-2,4,4,"#e1ffff");}
 }
 // The miner falls toward the bottom of the display, so the wake
 // remains behind the miner and travels UP the shaft. Gold means boost;
 // the normal fall uses sparse, cooler streaks. Draw both before the sprite
 // so the effect never crosses or obscures the explorer.
 if(game.boost>0){
   for(let i=0;i<7;i++){
    const span=Math.max(8,Math.min(78,y-47)),phase=(i*span/7+now*164)%span,dx=-18+i*6+Math.sin(i*2.1+now*2)*2-lean*phase*.42;
    const length=8+(i%3)*3,top=y-32-phase-length;
    rect(g,x+dx,top,2+(i%2),length,"#ffdb8c"+(phase>span*.66?"65":"b8"));
   }
 }else{
   for(let i=0;i<3;i++){
    const span=Math.max(8,Math.min(38,y-37)),phase=(i*span/3+now*76)%span,dx=-15+i*14-lean*phase*.42;
    rect(g,x+dx,y-32-phase-4,2,4,"#c7dae1"+(phase>span*.66?"47":"9b"));
   }
 }
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(lean);
 const index=Math.floor(now*16)%art.santa.length, frame=art.santa[index].naturalWidth?art.santa[index]:art.santa.find(im=>im.naturalWidth);
 if(frame)g.drawImage(frame,-22,-28,44,54);
 g.restore();
}
function scene(now){
 ctx.setTransform(canvas.width/W,0,0,canvas.height/viewH,0,0);ctx.imageSmoothingEnabled=false;ctx.save();
 if(shake>0){ctx.translate((hash(Math.floor(now*69),5)-.5)*shake,(hash(Math.floor(now*37),9)-.5)*shake);}
 const depth=mode==="home"?now*34:game.distance;
 wallScene(ctx,depth,now);
 // Moving visual cues make the descent legible even before the first hazard.
 if(mode==="home"){
  drawEntity(ctx,{id:1,kind:"ember",x:253,depth:game.distance+130,phase:0},now);
  drawEntity(ctx,{id:2,kind:"cookie",x:142,depth:game.distance+245,phase:2},now);
  drawEntity(ctx,{id:3,kind:"wreath",x:248,depth:game.distance+320,phase:1,sway:8},now);
 }else{
  const sorted=[...game.entities].sort((a,b)=>a.depth-b.depth);
  for(const e of sorted)drawEntity(ctx,e,now);
 }
 drawSanta(ctx,now);
 // Vignette beams / distant glow - subtle not a wall-obscuring HUD.
 const glow=ctx.createLinearGradient(0,viewH*.73,0,viewH);glow.addColorStop(0,"#4b292500");glow.addColorStop(1,"#bd62352a");ctx.fillStyle=glow;ctx.fillRect(0,viewH*.73,W,viewH*.27);
 if(flash>0){ctx.fillStyle="#ffdfa2"+Math.round(Math.min(1,flash)*50).toString(16).padStart(2,"0");ctx.fillRect(0,0,W,viewH);}
 if(hits>0){ctx.fillStyle="#f13f46"+Math.round(Math.min(1,hits)*65).toString(16).padStart(2,"0");ctx.fillRect(0,0,W,viewH);}
 ctx.globalAlpha=1;
 for(const p of fx){
  ctx.globalAlpha=Math.max(0,1-p.age/p.life);
  rect(ctx,p.x,p.y,p.s,p.s,p.color);
 }
 ctx.globalAlpha=1;
 for(const f of floats){
  ctx.globalAlpha=Math.max(0,1-f.age/f.life);
  label(ctx,f.text,f.x,f.y-f.age*30,20,f.color);
 }
 ctx.globalAlpha=1;ctx.restore();
}
const checkpoint=ElfArcadeReplayCheckpoint.create('chimney-drop-in',()=>{
 if(!challenge||!endurance||!['play','pause','help'].includes(mode)||game.status==='ready'||game.status==='over'||rankedScore!==null||tick>PROOF_CAP)return null;
 return {version:1,seed:challenge.seed,trace:{ticks:tick,controls}};
},async cp=>{
 UI.primary.disabled=true;
 if(!ElfArcadeReplayCheckpoint.valid(cp,challenge.seed,PROOF_CAP,n=>n*2))throw Error('Invalid Tunnel Drop checkpoint');
 endurance=true;game=new window.ChimneyEnduranceEngine.ChimneyDrop(challenge.seed);game.start();game.lookAhead=960;
 const {ticks,controls:packed}=cp.trace;
 for(let t=0;t<ticks;t++){
  if(game.status!=='playing')throw Error('Trace continues after finish');
  const n=CONTROL_ALPHABET.indexOf(packed[t*2])*64+CONTROL_ALPHABET.indexOf(packed[t*2+1]),target=(n>>2)-1,mask=n&3;
  if(target>360)throw Error('Invalid steering target');
  game.input.left=!!(mask&1);game.input.right=!!(mask&2);game.setTarget(target===-1?null:target);game.advance(1/60);
  if(t%1000===999)await ElfArcadeReplayCheckpoint.yieldFrame();
 }
 tick=ticks;controls=packed;accumulator=0;last=performance.now();stopControl();fx=[];floats=[];
 if(game.status==='playing'){game.pause();menu('pause');UI.primary.disabled=false;if(tick===PROOF_CAP){rankedScore=game.score;parent.postMessage({type:'elf-arcade-ranked-prefix',game:'chimney-drop-in',trace:{ticks,controls}},'*');}}else events([{type:'over'}]);
});
function animate(nowMs){
 if(checkpoint.busy||checkpoint.failed){last=nowMs;requestAnimationFrame(animate);return;}

 window.ElfArcadeSound?.musicUpdate({active:mode==='play'&&game.status==='playing',threat:Math.min(1,Math.max(0,game.distance/30000+(3-game.health)*.18))});
 const dt=Math.max(0,Math.min(.05,((nowMs-last)||0)/1000));last=nowMs;time+=dt;
 if(mode==="play"){accumulator+=dt;while(accumulator+1e-9>=1/60&&game.status==="playing"&&(endurance||tick<7200)){accumulator-=1/60;const mask=(game.input.left?1:0)|(game.input.right?2:0),target=game.input.target===null?-1:Math.round(game.input.target*(endurance?1:10));game.setTarget(target===-1?null:target/(endurance?1:10));if(endurance){if(tick<PROOF_CAP){const n=(target+1)*4+mask;controls+=CONTROL_ALPHABET[n>>6]+CONTROL_ALPHABET[n&63];}}else if(mask!==lastMask||target!==lastTarget){actions.push([tick,mask,target]);lastMask=mask;lastTarget=target;}const es=game.advance(1/60);tick++;if(es.length)events(es);if(endurance&&tick===PROOF_CAP&&game.status==="playing"){rankedScore=game.score;parent.postMessage({type:'elf-arcade-ranked-prefix',game:'chimney-drop-in',trace:{ticks:PROOF_CAP,controls}},'*');toast("RANKED SCORE LIMIT REACHED","#fff1ce");}}if(!endurance&&tick===7200&&!reported){game.status="over";events([{type:"over"}]);}hud();checkpoint.publish();}
 else if(mode==="home"||(mode==="help"&&game.status==="ready")){game.x=180+Math.sin(time*.8)*26;game.vx=0;}
 for(const p of fx){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=160*dt;}
 fx=fx.filter(p=>p.age<p.life);
 for(const f of floats)f.age+=dt;floats=floats.filter(f=>f.age<f.life);
 hits=Math.max(0,hits-dt*2.3);flash=Math.max(0,flash-dt*1.7);shake=Math.max(0,shake-dt*35);
 scene(time);requestAnimationFrame(animate);
}
hud();menu("home");requestAnimationFrame(animate);
window.ElfArcadeSound?.subscribe(prefs=>{save.sound=prefs.sfx;UI.sound.textContent=save.sound?"♪ SOUND ON":"♪ SOUND OFF";UI.sound.setAttribute("aria-pressed",String(save.sound));});
(window.ElfArcadeReady?.signal({type:'elf-arcade-ready'})||parent.postMessage({type:'elf-arcade-ready'},'*'));

/* Parent-owned controls guide: freeze active simulation without resetting run. */
let eaHelpOwned=false;window.elfArcadeActionAudioEnabled=()=>!!((window.ElfArcadeSound?.enabled('sfx')??save.sound)&&mode==='play');
window.elfArcadeHelpPause=(on)=>{if(on){if(eaHelpOwned)return true;eaHelpOwned=(mode==="play");if(eaHelpOwned){pause();accumulator=0;}return true;}if(eaHelpOwned){eaHelpOwned=false;game.resume();mode='play';UI.overlay.hidden=true;last=performance.now();accumulator=0;focusControls();}return true;};
})();