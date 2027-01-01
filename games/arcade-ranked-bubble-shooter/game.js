(() => {
'use strict';
const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const $ = id => document.getElementById(id);
const W=480,H=760, LEFT=42, TOP=106, STEP=44, RISE=38, RADIUS=20, SHOOT_X=240, SHOOT_Y=684, DANGER=607;
const WALL_MIN=40,WALL_MAX=440;
const launch=new URLSearchParams(typeof location==='undefined'?'':location.search), managed=true, official=true;
let stageBaseRaw=0;let seedState=1, elapsed=0, completed=0, runScore=0, submitted=false,challenge=null,tick=0,accumulator=0,actions=[],controls='',pendingSwap=0,pendingFire=-1,pendingCount=0,rankedScore=null;
const MAX_RANKED_TICKS=432000, CONTROL_ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const endurance=()=>['bubble-replay-v2','bubble-replay-v3'].includes(challenge?.version);
const trace=()=>endurance()?{ticks:Math.min(tick,MAX_RANKED_TICKS),controls}:{ticks:tick,actions};
window.addEventListener('message',e=>{const c=e.data?.challenge;if(e.source!==parent||e.data?.type!=='elf-arcade-init'||e.data.game!=='gift-bubble-shooter'||!['bubble-replay-v1','bubble-replay-v2','bubble-replay-v3'].includes(c?.version)||!Number.isSafeInteger(c.seed)||c.seed<0||c.seed>0xffffffff)return;challenge=c;document.getElementById('startBtn').disabled=false;if(endurance())checkpoint.init(e.data.checkpoint);});
function randomGame(){if(!official)return Math.random();seedState=(Math.imul(seedState,1664525)+1013904223)>>>0;return seedState/4294967296;}
const COLOURS=['#ef5e52','#6bc675','#62adeb','#f0c654','#b48ad9','#f38c50'];
const store={get(k,d){try{return JSON.parse(localStorage.getItem('gift-bubble-v1-'+k))??d}catch(_){return d}},set(k,v){try{localStorage.setItem('gift-bubble-v1-'+k,JSON.stringify(v))}catch(_){}}};
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const rand=n=>Math.floor(randomGame()*n);
const fmt=n=>Math.floor(n).toLocaleString('en-GB');
let level=1,unlocked=clamp(Number(store.get('unlocked',1))||1,1,12),best=Number(store.get('best',0))||0;
let board=[],phase=0,score=0,misses=0,shots=0,combo=0,active=4,aim=-Math.PI/2,current=0,next=1;
let shot=null,particles=[],clock=0,last=0,mode='ready',sound=store.get('sound',true),audio=null,pointerActive=false,splashSeen=false;
/* Ranked audio preferences are independent; preserve legacy effects when standalone. */
const eaSfxEnabled=()=>window.ElfArcadeSound?.enabled('sfx')??sound;
let eaAudioMaster=null;
function eaMusicSync(){const api=window.ElfArcadeSound;if(!api)return;const active=!!(mode==='playing'&&!submitted),threat=Math.max(0,Math.min(1,Math.floor(((level-1)/18)*10)/10));api.musicUpdate({active,threat});}
function eaSoundGain(p){if(eaAudioMaster)eaAudioMaster.gain.value=p.sfx?1:0;}

let hintTimer=0;
let boundaryPending=false,cashoutPending=false;
const sheets=['startSheet','menuSheet','helpSheet','levelsSheet','resultSheet'];
const card = (r,c)=>board[r]?.[c]||null;
const widthAt=r=>10-((r+phase)&1);
const cell=(r,c)=>({x:LEFT+c*STEP+((r+phase)&1)*STEP/2,y:TOP+r*RISE});
const valid=(r,c)=>r>=0&&r<16&&c>=0&&c<widthAt(r);
function each(fn){for(let r=0;r<board.length;r++)for(let c=0;c<widthAt(r);c++)if(card(r,c))fn(board[r][c],r,c);}
function neighbours(r,c){
 const arr=[];
 for(let rr=r-1;rr<=r+1;rr++){
  if(rr<0||rr>=16)continue;
  for(let cc=Math.max(0,c-2);cc<=Math.min(9,c+2);cc++){
   if(!valid(rr,cc)||(rr===r&&cc===c))continue;
   const a=cell(r,c),b=cell(rr,cc);
   const d=Math.hypot(a.x-b.x,a.y-b.y);
   if(d<STEP+2)arr.push([rr,cc]);
  }
 }
 return arr;
}
function colourChoices(){
 const seen=new Set();
 each(b=>seen.add(b.k));
 return [...seen];
}
function pickColour(){
 const choices=colourChoices();
 return choices.length?choices[rand(choices.length)]:rand(active);
}
function countGifts(){let n=0;each(b=>{if(b.gift)n++});return n;}
function updateHud(){
 if(checkpoint.busy)return;
 $('level').textContent=String(level).padStart(2,'0');
 $('score').textContent=fmt((window.elfArcadeDisplayPoints?.(score+runScore)??(score+runScore)));
 $('gifts').textContent=countGifts();
 $('best').textContent=fmt((window.elfArcadeDisplayPoints?.(best)??(best)));
}
function closeSheets(){sheets.forEach(s=>$(s).classList.remove('open'))}
function openSheet(s){closeSheets();$(s).classList.add('open')}
function hint(txt){
 if(checkpoint.busy)return;
 $('hint').textContent=txt;$('hint').classList.add('show');
 clearTimeout(hintTimer);hintTimer=setTimeout(()=>$('hint').classList.remove('show'),1200);
}
function playSound(freq=620,duration=.10,kind='sine'){
 if(checkpoint.busy)return;
 if(!eaSfxEnabled())return;
 try{
  const A=window.AudioContext||window.webkitAudioContext;
  if(!A)return;
  audio=audio||new A();if(!eaAudioMaster){eaAudioMaster=audio.createGain();eaAudioMaster.gain.value=1;eaAudioMaster.connect(audio.destination);}
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
  o.type=kind;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(90,freq*.64),t+duration);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.065,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(g);g.connect(eaAudioMaster);o.start(t);o.stop(t+duration+.01);
 }catch(_){}
}
function saveBest(){
 if(checkpoint.busy)return;
 if(score>best){best=score;store.set('best',best)}
}
function makeBoard(n){
 if(n===1){runScore=0;completed=0;submitted=false;tick=0;accumulator=0;actions=[];controls='';pendingSwap=0;pendingFire=-1;pendingCount=0;rankedScore=null;} stageBaseRaw=runScore;seedState=((challenge?.seed??1)+n*9973)>>>0;elapsed=0;
 level=n;active=Math.min(6,3+Math.ceil(n/3));phase=0;score=0;misses=0;shots=0;combo=0;
 board=[];particles=[];shot=null;aim=-Math.PI/2;
 const rows=Math.min(10,4+Math.ceil(n/2));
 const seed=rand(active);
 for(let r=0;r<rows;r++){
  board[r]=[];
  for(let c=0;c<widthAt(r);c++){
   // Pairs are intentionally grouped so first shots can form matches.
   let k=(Math.floor((c+((r&1)?1:0))/2)+Math.floor(r/2)+seed)%active;
   if(r>3&&randomGame()<.12)k=rand(active);
   board[r][c]={k,gift:false};
  }
 }
 const candidates=[];
 for(let r=1;r<rows;r++)for(let c=0;c<widthAt(r);c++)candidates.push([r,c]);
 const count=Math.min(13,3+Math.ceil(n*.7));
 for(let i=0;i<count&&candidates.length;i++){
  const at=rand(candidates.length),[r,c]=candidates.splice(at,1)[0];
  board[r][c].gift=true;
 }
 current=pickColour();next=pickColour();
 mode='playing';closeSheets();splashSeen=true;updateHud();
}
function addScore(n){score+=n;saveBest();updateHud();}
function visibleSheets(){return sheets.some(s=>$(s).classList.contains('open'))}
function pause(){
 if(mode!=='playing')return;
 mode='paused';eaMusicSync();$('soundBtn').textContent='SOUND: '+(eaSfxEnabled()?'ON':'OFF');openSheet('menuSheet');checkpoint.publish(true);
}
function resume(){
 if(boundaryPending)return;
 if(mode==='paused')mode='playing';
 closeSheets();last=performance.now();eaMusicSync();
}
function cluster(r,c,k,onlyMatching=true){
 const found=[],seen=new Set(),queue=[[r,c]];
 while(queue.length){
  const [a,b]=queue.pop(),key=a+':'+b;
  if(seen.has(key)||!card(a,b))continue;
  if(onlyMatching&&card(a,b).k!==k)continue;
  seen.add(key);found.push([a,b]);
  for(const nb of neighbours(a,b))queue.push(nb);
 }
 return found;
}
function supported(){
 const visited=new Set(),stack=[];
 for(let c=0;c<widthAt(0);c++)if(card(0,c))stack.push([0,c]);
 while(stack.length){
  const [r,c]=stack.pop(),key=r+':'+c;
  if(visited.has(key)||!card(r,c))continue;
  visited.add(key);
  neighbours(r,c).forEach(([a,b])=>{if(card(a,b))stack.push([a,b])});
 }
 return visited;
}
function burst(x,y,k,amount=9){
 if(checkpoint.busy)return;
 for(let i=0;i<amount;i++){
  const a=Math.random()*Math.PI*2,sp=50+Math.random()*160;
  particles.push({type:'spark',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:.38+Math.random()*.30,max:.68,k});
 }
}
function detach(cells,falling){
 let presents=0;
 for(const [r,c] of cells){
  const b=card(r,c);if(!b)continue;
  const p=cell(r,c);board[r][c]=null;
  if(b.gift){
   presents++;
   particles.push({type:'gift',k:b.k,x:p.x,y:p.y,vx:(Math.random()-.5)*115,vy:-45,life:1.45,max:1.45,rotation:(Math.random()-.5)*.6});
  }
  if(falling){
   particles.push({type:'orb',k:b.k,x:p.x,y:p.y,vx:(Math.random()-.5)*95,vy:35,life:1.05,max:1.05});
  }else burst(p.x,p.y,b.k,7);
 }
 return presents;
}
function nearestSlot(x,y,contacts=null){
 let nearest=null,dist=Infinity;
 for(let r=0;r<=Math.min(15,board.length+1);r++){
  for(let c=0;c<widthAt(r);c++){
   if(card(r,c))continue;
   if(contacts?.length){if(!neighbours(r,c).some(([a,b])=>contacts.some(([u,v])=>a===u&&b===v)))continue;}
   else if(r!==0&&!neighbours(r,c).some(([a,b])=>card(a,b)))continue;
   const p=cell(r,c),d=(p.x-x)**2+(p.y-y)**2;
   if(d<dist){dist=d;nearest=[r,c]}
  }
 }
 return nearest;
}
function arrive(){
 const p=shot;if(!p)return;
 shot=null;
 const slot=nearestSlot(p.x,p.y,p.contacts);
 if(!slot){finish(false);return}
 const [r,c]=slot;
 while(board.length<=r)board.push([]);
 board[r][c]={k:p.k,gift:false};
 shots++;
 const matched=cluster(r,c,p.k);
 let removed=0,presents=0,dropped=0;
 if(matched.length>=3){
  presents+=detach(matched,false);removed+=matched.length;
  const roots=supported(),loose=[];
  each((b,rr,cc)=>{if(!roots.has(rr+':'+cc))loose.push([rr,cc])});
  dropped=loose.length;
  presents+=detach(loose,true);
  combo++;
  addScore(removed*20+dropped*35+presents*300+(endurance()?Math.min(12,Math.max(0,combo-1)):Math.max(0,combo-1))*40);
  misses=0;playSound(presents?1040:dropped>=5?880:750+.07*removed*100,.18);
  if(presents)hint(presents+' CRYSTAL'+(presents===1?'':'S')+' SAVED!');
  else if(dropped>=5)hint('GREAT DROP!');
 }else{
  combo=0;misses++;
  playSound(245,.08,'triangle');
 }
 if(countGifts()===0){if(endurance()){finish(true);return;}mode='clearing';setTimeout(()=>{if(mode==='clearing')finish(true)},550);return}
 if(misses>=1){
  misses=0;pushRow();hint('NEW ROW!');
 }
 const over=board.some((row,rr)=>row.some((b,c)=>b&&cell(rr,c).y>=DANGER-26));
 if(over||(managed&&!endurance()&&shots>=45)){finish(false);return;}
 current=colourChoices().includes(next)?next:pickColour();next=pickColour();updateHud();
}
function pushRow(){
 phase^=1;
 board.unshift(Array.from({length:widthAt(0)},(_,c)=>({k:(Math.floor(c/2)+rand(2)+shots)%active,gift:false})));
 playSound(180,.22,'sawtooth');
}
function finish(won){
 if(mode==='win'||mode==='lose'||submitted)return;
 shot=null;mode=won?'win':'lose';
 if(won&&managed){
  addScore(1000+Math.max(0,45-shots)*15+Math.max(0,900-Math.floor(elapsed*10)));
  completed++;
  if(endurance()||level<3){
   playSound(1170,.25,'sine');runScore+=score;
   if(endurance()&&tick<MAX_RANKED_TICKS){score=0;mode='boundary';boundaryPending=true;pointerActive=false;pendingSwap=0;pendingFire=-1;pendingCount=0;accumulator=0;
    if(!checkpoint.busy&&rankedScore===null)showStageBoundary();else if(!checkpoint.busy)advanceStageBoundary();
    return;
   }
   makeBoard(level+1);hint(endurance()?'STAGE '+level:'STAGE '+level+' OF 3');return;
  }
 }
 if(won){
  if(!managed)addScore(Math.max(0,180-shots*4)+level*45);
  if(level>=unlocked){unlocked=Math.min(12,level+1);store.set('unlocked',unlocked)}
  $('resultEyebrow').textContent='DELIVERY COMPLETE';
  $('resultTitle').textContent='All Crystals Recovered!';
  $('resultStars').textContent=shots<=15?'★★★':shots<=28?'★★☆':'★☆☆';
  $('resultMessage').textContent='Every trapped crystal has been freed.';
  $('nextBtn').textContent=level===12?'PLAY LEVEL 12 AGAIN':'NEXT LEVEL';
  playSound(870,.22);
 }else{
  $('resultEyebrow').textContent='DANGER LINE REACHED';
  $('resultTitle').textContent='Snowed Under!';
  $('resultStars').textContent='☆☆☆';
  $('resultMessage').textContent='The gems reached the danger line.';
  $('nextBtn').textContent='TRY AGAIN';
  playSound(160,.5,'sawtooth');
 }
 $('resultScore').textContent=fmt((window.elfArcadeDisplayPoints?.(rankedScore??score+runScore)??(rankedScore??score+runScore)));
 if(managed){$('resultTitle').textContent=endurance()?'Game Complete!':won?'All Three Stages Complete!':'Event Complete';$('resultMessage').textContent=(endurance()?completed+' stages cleared. ':completed+' of 3 stages cleared. ')+fmt((window.elfArcadeDisplayPoints?.(rankedScore??score+runScore)??(rankedScore??score+runScore)))+' Arcade points.';}
 openSheet('resultSheet');
if(managed&&!submitted&&!checkpoint.busy&&window.parent!==window){submitted=true;parent.postMessage({type:"elf-arcade-replay",trace:trace()},"*");}

}
function showStageBoundary(){
 closeSheets();const normalized=window.elfArcadeDisplayPoints?.(runScore)??runScore,points=window.elfArcadeCompletionPoints?.(normalized,completed>0)??normalized;
 $('stageTitle').textContent='LEVEL '+completed+' COMPLETE!';$('stageAward').textContent='+'+(points-(window.elfArcadeCompletionPoints?.(window.elfArcadeDisplayPoints?.(stageBaseRaw)??stageBaseRaw,completed>1)??(window.elfArcadeDisplayPoints?.(stageBaseRaw)??stageBaseRaw)))+' POINTS';$('stageScore').textContent=String(points);$('stageTickets').textContent=String(window.elfArcadeRewardCount?.(Math.floor(points/10))??Math.floor(points/10));
 $('stageContinue').disabled=cashoutPending;$('stageCashout').disabled=false;$('stageCashout').textContent=cashoutPending?'RETRY CASH OUT':'CASH OUT';$('stageStatus').textContent=cashoutPending?'Cash-out awaiting confirmation.':'';
 $('stageBoundary').hidden=false;document.querySelector('.app').inert=true;$('stageContinue').focus({preventScroll:true});updateHud();checkpoint.publish(true);
}
function advanceStageBoundary(){boundaryPending=false;cashoutPending=false;$('stageBoundary').hidden=true;document.querySelector('.app').inert=false;makeBoard(level+1);hint('STAGE '+level);last=performance.now();accumulator=0;}
$('stageContinue').addEventListener('click',()=>{if(!boundaryPending||cashoutPending)return;advanceStageBoundary();checkpoint.publish(true);});
$('stageCashout').addEventListener('click',()=>{if(!boundaryPending||$('stageCashout').disabled)return;cashoutPending=true;$('stageContinue').disabled=$('stageCashout').disabled=true;$('stageCashout').textContent='CASHING OUT';$('stageStatus').textContent='Checking your score…';checkpoint.publish(true);parent.postMessage({type:'elf-arcade-boundary-cashout',game:'gift-bubble-shooter'},'*');});
window.addEventListener('message',e=>{if(e.source!==parent||e.data?.game!=='gift-bubble-shooter'||e.data?.type!=='elf-arcade-boundary-cashout-retry'||!boundaryPending||!cashoutPending)return;$('stageCashout').disabled=false;$('stageCashout').textContent='RETRY CASH OUT';$('stageStatus').textContent='Result not confirmed. Retry cash out.';});
function shoot(){
 if(checkpoint.busy||checkpoint.failed||mode!=='playing'||shot||visibleSheets())return;
 if(endurance()?pendingCount>=2:actions.length>=400||actions.filter(x=>x[0]===tick).length>=2)return;
 let a;if(endurance()){const k=clamp(Math.round((clamp(aim,-Math.PI+.12,-.12)*1000+3020)/2),0,1450);a=(-3020+2*k)/1000;pendingFire=k;pendingCount++;}else{const n=Math.round(clamp(aim,-Math.PI+.12,-.12)*100000);a=n/100000;actions.push([tick,'fire',n]);}
 shot={x:SHOOT_X,y:SHOOT_Y,vx:Math.cos(a)*750,vy:Math.sin(a)*750,k:current};
 playSound(550,.10,'triangle');checkpoint.publish(true);
}
function swap(){
 if(checkpoint.busy||checkpoint.failed||mode!=='playing'||shot)return;
 if(endurance()?pendingCount>=2:actions.length>=400||actions.filter(x=>x[0]===tick).length>=2)return;
 if(endurance()){pendingSwap^=1;pendingCount++;}else actions.push([tick,'swap']);[current,next]=[next,current];playSound(400,.06);checkpoint.publish(true);
}
function setAim(x,y){
 const dx=x-SHOOT_X,dy=Math.min(-18,y-SHOOT_Y);
 aim=clamp(Math.atan2(dy,dx),-Math.PI+.12,-.12);
}
function point(e){
 const rect=canvas.getBoundingClientRect();
 return {x:(e.clientX-rect.left)*W/rect.width,y:(e.clientY-rect.top)*H/rect.height};
}
canvas.addEventListener('pointerdown',e=>{
 if(mode!=='playing'||shot||visibleSheets())return;
 const p=point(e);
 if(p.x>337&&p.y>650){swap();return}
 pointerActive=true;canvas.setPointerCapture(e.pointerId);setAim(p.x,p.y);
});
canvas.addEventListener('pointermove',e=>{if(pointerActive)setAim(point(e).x,point(e).y)});
canvas.addEventListener('pointerup',e=>{
 if(!pointerActive)return;
 pointerActive=false;
 setAim(point(e).x,point(e).y);shoot();
});
for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,()=>{pointerActive=false});
 window.addEventListener('blur',()=>{pointerActive=false});
document.addEventListener('keydown',e=>{
 if(boundaryPending)return;
 if(e.key==='Escape'){if($('menuSheet').classList.contains('open'))resume();else if(mode==='playing')pause();return}
 if(visibleSheets())return;
 if(['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key))e.preventDefault();
 if(e.key==='ArrowLeft')aim=clamp(aim-.068,-Math.PI+.12,-.12);
 if(e.key==='ArrowRight')aim=clamp(aim+.068,-Math.PI+.12,-.12);
 if(e.key===' '||e.key==='Enter')shoot();
 if(e.key.toLowerCase()==='p')pause();
 if(!managed&&e.key.toLowerCase()==='r')makeBoard(level);
 if(e.key.toLowerCase()==='s')swap();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing')pause()});
function step(dt){
 clock+=dt;
 if(mode==='playing')elapsed+=dt;
 if(mode==='playing'&&shot){
  // Small physics steps avoid tunnelling through the cluster at low frame rates.
  let remaining=Math.min(dt,.06);
  while(remaining>0&&shot){
   const t=Math.min(remaining,.007);remaining-=t;
   shot.x+=shot.vx*t;shot.y+=shot.vy*t;
   if(shot.x<WALL_MIN){shot.x=2*WALL_MIN-shot.x;shot.vx=Math.abs(shot.vx)}
   if(shot.x>WALL_MAX){shot.x=2*WALL_MAX-shot.x;shot.vx=-Math.abs(shot.vx)}
   const contacts=[];
   each((b,r,c)=>{const p=cell(r,c);if((p.x-shot.x)**2+(p.y-shot.y)**2<(STEP-2)**2)contacts.push([r,c]);});
   if(contacts.length||shot.y<=TOP){shot.contacts=contacts;arrive();}
  }
 }
 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.type==='gift'||p.type==='orb')p.vy+=510*dt;
  if(p.life<=0||p.y>H+45)particles.splice(i,1);
 }
}
function roundedRect(x,y,w,h,r){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);
}
const glints=Array.from({length:49},(_,i)=>({x:rand(W),y:rand(H),speed:9+rand(22),size:1+Math.random()*2}));
/* An original 18px sprite set and a low-resolution chamber backdrop.
   Rendering only: no positions, timing, collision radii or seeded draw logic. */
const GEM_PALETTES=[
 ['#60243e','#b92e4c','#f65b62','#ffaaa0','#fff2d5'],
 ['#164f49','#249b64','#5de681','#b6f7a0','#ecffd5'],
 ['#233b76','#326dc4','#65c7fc','#a5e9ff','#effcff'],
 ['#77502e','#bc8a2a','#ffd255','#ffeb9b','#fff9d8'],
 ['#4d306d','#8253b4','#bf91f6','#e9c8ff','#fff1ff'],
 ['#773c37','#c66034','#ff9752','#ffc797','#fff1d6']
];
function spriteCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function makeBubbleSprite(k,crystal=false){
 const c=spriteCanvas(18,18),p=c.getContext('2d'),pal=GEM_PALETTES[k],f=(x,y,w,h,col)=>{p.fillStyle=col;p.fillRect(x,y,w,h)};
 for(let y=0;y<18;y++)for(let x=0;x<18;x++){
  const dx=x-8.5,dy=y-8.5,d=Math.hypot(dx,dy);
  if(d>8.6)continue;
  let col=d>7.7?'#10152c':d>6.7?(x+y<17?pal[3]:pal[0]):x+y>21?pal[1]:x+y<11?pal[3]:pal[2];
  f(x,y,1,1,col);
 }
 f(4,4,3,1,pal[4]);f(3,5,2,2,pal[4]);f(5,5,1,1,pal[3]);f(12,13,2,1,pal[3]);f(14,11,1,2,pal[2]);
 if(crystal){
  // Deep inset and faceted gem recipe, unmistakable at a 24px phone bubble.
  f(6,3,6,1,'#201d3d');f(4,4,10,1,'#201d3d');f(3,5,12,7,'#201d3d');f(5,12,8,2,'#201d3d');f(7,14,4,2,'#201d3d');
  f(6,4,6,1,pal[4]);f(4,5,10,2,pal[3]);f(5,7,8,2,pal[2]);f(6,9,6,2,pal[1]);f(7,11,4,2,pal[2]);f(8,13,2,2,pal[3]);
  f(8,5,2,2,pal[4]);f(8,7,2,6,pal[3]);f(5,7,2,2,pal[4]);f(11,7,2,2,pal[1]);f(9,10,2,2,pal[1]);
 }
 return c;
}
const bubbleSprites=GEM_PALETTES.map((_,k)=>makeBubbleSprite(k));
const crystalBubbles=GEM_PALETTES.map((_,k)=>makeBubbleSprite(k,true));
function makeFreeGem(k){
 const c=spriteCanvas(18,18),p=c.getContext('2d'),pal=GEM_PALETTES[k],f=(x,y,w,h,col)=>{p.fillStyle=col;p.fillRect(x,y,w,h)};
 f(5,1,8,2,pal[0]);f(3,3,12,2,pal[0]);f(1,5,16,5,pal[0]);f(3,10,12,2,pal[0]);f(5,12,8,2,pal[0]);f(7,14,4,2,pal[0]);f(8,16,2,1,pal[0]);
 f(5,2,8,2,pal[3]);f(3,4,12,2,pal[3]);f(2,6,14,3,pal[2]);f(4,9,10,3,pal[2]);f(6,12,6,2,pal[1]);f(8,14,2,2,pal[3]);
 f(7,3,4,3,pal[4]);f(3,6,3,3,pal[4]);f(8,6,2,8,pal[3]);f(12,6,3,3,pal[1]);f(10,9,4,3,pal[1]);f(5,9,3,2,pal[3]);
 return c;
}
const freeGems=GEM_PALETTES.map((_,k)=>makeFreeGem(k));
function makeChamber(){
 const c=spriteCanvas(160,254),p=c.getContext('2d'),rect=(x,y,w,h,col)=>{p.fillStyle=col;p.fillRect(x,y,w,h)},poly=(coords,col)=>{p.fillStyle=col;p.beginPath();coords.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.fill()};
 // Wide dark, layered luminous chamber. Interior deliberately quiet for the six
 // bright colours. Hand-pixelled stone silhouettes and distant facets.
 rect(0,0,160,254,'#101829');
 for(let y=0;y<215;y+=5){const f=y<65?Math.floor(y/13):Math.max(1,5-Math.floor((y-65)/36));rect(7,y,146,5,['#10172c','#131d35','#171f3b','#19233f','#1d2643','#202b47'][Math.min(5,f)])}
 poly([[9,19],[31,9],[52,18],[56,40],[43,73],[25,96],[7,102]],'#202641');
 poly([[151,20],[131,8],[107,15],[101,43],[115,69],[136,91],[153,102]],'#252442');
 poly([[8,90],[19,74],[29,108],[24,141],[15,152],[8,182]],'#202c4a');
 poly([[152,92],[143,72],[133,115],[142,139],[148,165],[152,182]],'#22294a');
 poly([[9,180],[23,139],[37,173],[34,207],[22,219],[6,224]],'#213957');
 poly([[151,183],[140,144],[129,175],[131,204],[143,217],[155,222]],'#2a2c54');
 // Edge mineral formations with stepped silhouettes and discrete facets.
 const crystal=(x,y,w,h,a,b,d)=>{poly([[x+w*.45,y],[x+w*.85,y+h*.22],[x+w,y+h*.75],[x+w*.58,y+h],[x+w*.16,y+h*.85],[x,y+h*.32]],d);poly([[x+w*.45,y],[x+w*.54,y+h*.45],[x+w*.16,y+h*.85],[x,y+h*.32]],a);poly([[x+w*.45,y],[x+w*.85,y+h*.22],[x+w,y+h*.75],[x+w*.54,y+h*.45]],b);poly([[x+w*.54,y+h*.45],[x+w,y+h*.75],[x+w*.58,y+h]],d);rect(Math.round(x+w*.30),Math.round(y+h*.24),1,Math.max(2,Math.round(h*.13)),'#6d82b2')};
 crystal(6,103,14,39,'#365c88','#27406c','#253558');crystal(142,115,12,34,'#65549b','#43356a','#332b53');
 crystal(7,151,19,56,'#427c99','#315578','#273b62');crystal(135,160,19,52,'#78558f','#504277','#37345e');
 crystal(17,177,12,30,'#3f7089','#315477','#233c5d');crystal(127,191,13,26,'#685389','#443b71','#302b57');
 // Structural stepped ceiling. Rails are aligned with real bubble wall edges.
 for(let x=0;x<160;x+=8){rect(x,0,7,9,'#25294b');rect(x,0,7,2,'#454c79');rect(x+1,5,5,2,'#171e36')}
 rect(7,9,146,3,'#43528a');rect(14,12,132,2,'#7563aa');
 rect(8,14,4,10,'#36476c');rect(148,14,4,10,'#36476c');
 rect(5,24,3,191,'#293b5e');rect(7,24,1,191,'#7193ba');rect(152,24,3,191,'#293b5e');rect(152,24,1,191,'#7193ba');
 for(let y=29;y<213;y+=18){rect(3,y,3,6,'#526d96');rect(154,y,3,6,'#526d96');rect(4,y+1,1,2,'#8ad7df');rect(155,y+1,1,2,'#8ad7df')}
 // Thrower base is a real arcade machine, not a floating gold capsule.
 rect(0,215,160,39,'#121b32');rect(4,215,152,2,'#5e7ca2');rect(5,218,150,32,'#222f4f');rect(7,220,146,27,'#192640');
 rect(8,222,18,2,'#48618e');rect(8,226,14,1,'#48618e');rect(134,244,18,1,'#607ca2');rect(8,244,18,1,'#607ca2');
 for(let i=0;i<5;i++){rect(11+i*3,235,2,2,i<3?'#60d7e6':'#3e5b88');rect(137+i*3,235,2,2,i<3?'#a87af4':'#4b4976')}
 return c;
}
const chamber=makeChamber();
function paintBack(){
 ctx.imageSmoothingEnabled=false;ctx.drawImage(chamber,0,0,W,H);
 // Sparse floating pixels, all below ordinary bubble brightness.
 ctx.fillStyle='#94b6df';for(const f of glints){const y=(f.y+H-(clock*f.speed*.30)%H)%H;if(y>640)continue;ctx.globalAlpha=.11+f.size*.04;const x=Math.floor(f.x/3)*3;ctx.fillRect(x,Math.floor(y/3)*3,3,3)}ctx.globalAlpha=1;
 // Hazard line at the exact existing threshold, bright but not huge.
 ctx.fillStyle='#33223c';ctx.fillRect(18,DANGER-4,444,8);
 for(let x=20;x<460;x+=18){ctx.fillStyle=(Math.floor(x/18)%2?'#e7a34b':'#ffe796');ctx.fillRect(x,DANGER-2,10,4);}
 ctx.fillStyle='#12182d';ctx.fillRect(158,DANGER+5,164,23);ctx.fillStyle='#ffe5a2';ctx.font='400 15px "Elfington Pixel", monospace';ctx.textAlign='center';ctx.fillText('DANGER LINE',240,DANGER+21);
}
function drawPresent(k,x,y,size=24,rot=0){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(rot);ctx.imageSmoothingEnabled=false;ctx.drawImage(freeGems[k],-size/2,-size/2,size,size);ctx.restore();
}
function drawBall(k,x,y,r=RADIUS,hasGift=false){
 const sp=hasGift?crystalBubbles[k]:bubbleSprites[k];if(!sp)return;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(sp,Math.round(x-r),Math.round(y-r),r*2,r*2);ctx.restore();
}
function drawAim(){
 if(shot||mode!=='playing')return;
 const a=clamp(aim,-Math.PI+.12,-.12);
 let x=SHOOT_X,y=SHOOT_Y,vx=Math.cos(a)*7,vy=Math.sin(a)*7;
 ctx.fillStyle='#fffce6bd';
 let lastPoint={x,y};
 for(let i=0;i<103;i++){
  x+=vx;y+=vy;
  if(x<WALL_MIN){x=2*WALL_MIN-x;vx=Math.abs(vx)}
  if(x>WALL_MAX){x=2*WALL_MAX-x;vx=-Math.abs(vx)}
  let hit=y<=TOP;
  if(!hit)each((b,r,c)=>{const p=cell(r,c);if((x-p.x)**2+(y-p.y)**2<(STEP-2)**2)hit=true});
  if(hit)break;
  if(i%4===0){
   ctx.globalAlpha=clamp(.92-i*.006,.25,.92);
   ctx.fillRect(Math.round(x)-2,Math.round(y)-2,4,4);
  }
  lastPoint={x,y};
 }
 ctx.globalAlpha=1;
 ctx.strokeStyle='#fbdda087';ctx.lineWidth=3;
 ctx.beginPath();ctx.moveTo(SHOOT_X,SHOOT_Y+10);ctx.lineTo(SHOOT_X+Math.cos(a)*40,SHOOT_Y+Math.sin(a)*40);ctx.stroke();
}
function drawCannon(){
 // Fixed-position optical launcher. The visible current and next bubbles
 // retain exactly their original input coordinates and functional hit area.
 const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 fill(184,707,112,38,'#10172f');fill(192,697,96,41,'#34486d');fill(200,689,80,37,'#627ba0');
 fill(200,710,80,20,'#263c61');fill(209,714,62,11,'#51aab9');fill(209,725,62,10,'#293453');
 fill(197,735,86,7,'#4b6589');fill(191,742,98,6,'#17233c');fill(204,692,10,24,'#98dfe3');fill(266,692,10,24,'#98dfe3');
 fill(214,678,52,35,'#142540');fill(218,681,44,31,'#354c75');fill(225,684,30,25,'#101b31');
 fill(344,683,76,64,'#10182e');fill(348,679,68,66,'#526b97');fill(351,683,62,59,'#172541');fill(355,687,54,51,'#263a65');
 fill(355,687,8,3,'#83c9df');fill(401,687,8,3,'#83c9df');fill(355,735,8,3,'#83c9df');fill(401,735,8,3,'#83c9df');
 ctx.font='400 14px "Elfington Pixel", monospace';ctx.textAlign='center';ctx.fillStyle='#c5e4f6';ctx.fillText('NEXT / SWAP',382,674);
 drawBall(next,382,714,23);
 if(!shot)drawBall(current,SHOOT_X,SHOOT_Y,23);
}
function paint(){
 ctx.clearRect(0,0,W,H);paintBack();
 each((b,r,c)=>{const p=cell(r,c);drawBall(b.k,p.x,p.y,RADIUS,b.gift)});
 drawAim();drawCannon();
 if(shot)drawBall(shot.k,shot.x,shot.y,21);
 particles.forEach(p=>{
  ctx.save();ctx.globalAlpha=clamp(p.life/p.max,0,1);
  if(p.type==='gift')drawPresent(p.k,p.x,p.y,40,p.rotation+p.vx*.002);
  if(p.type==='orb')drawBall(p.k,p.x,p.y,18);
  if(p.type==='spark'){
   ctx.fillStyle=COLOURS[p.k];ctx.fillRect(Math.round(p.x)-3,Math.round(p.y)-3,6,6);ctx.fillStyle='#fff4d1';ctx.fillRect(Math.round(p.x)-1,Math.round(p.y)-1,2,2);
  }
  ctx.restore();
 });
 if(mode==='paused'){ctx.fillStyle='#08242b60';ctx.fillRect(0,0,W,H)}
}
function stepRankedTick(){if(endurance()){const n=pendingFire<0?pendingSwap:(pendingSwap?1453:2)+pendingFire;if(tick<MAX_RANKED_TICKS)controls+=CONTROL_ALPHABET[n>>6]+CONTROL_ALPHABET[n&63];pendingSwap=0;pendingFire=-1;pendingCount=0;}tick++;step(1/60);if(endurance()&&tick===MAX_RANKED_TICKS&&mode==='playing'){rankedScore=score+runScore;parent.postMessage({type:'elf-arcade-ranked-prefix',game:'gift-bubble-shooter',trace:trace()},'*');}}
function replayBubbleCode(n){
 if(n<0||n>2903)throw Error('Invalid Bubble Burst control');
 if(n===1||n>=1453){if(shot)throw Error('Swap during flight');[current,next]=[next,current];}
 if(n>=2){if(shot)throw Error('Shot during flight');const a=(-3020+2*(n>=1453?n-1453:n-2))/1000;shot={x:SHOOT_X,y:SHOOT_Y,vx:Math.cos(a)*750,vy:Math.sin(a)*750,k:current};}
}
const checkpoint=ElfArcadeReplayCheckpoint.create('gift-bubble-shooter',()=>{
 if(!endurance()||!['playing','paused','boundary'].includes(mode)||rankedScore!==null||tick>MAX_RANKED_TICKS)return null;
 return {version:1,seed:challenge.seed,trace:trace(),pending:{swap:pendingSwap,fire:pendingFire,count:pendingCount},aim,boundaryPending,cashoutPending};
},async cp=>{
 $('startBtn').disabled=true;
 if(!ElfArcadeReplayCheckpoint.valid(cp,challenge.seed,MAX_RANKED_TICKS,n=>n*2))throw Error('Invalid Bubble Burst checkpoint');
 const p=cp.pending||{swap:0,fire:-1,count:0};
 if(![0,1].includes(p.swap)||!Number.isInteger(p.fire)||p.fire< -1||p.fire>1450||!Number.isInteger(p.count)||p.count<0||p.count>2||p.count<p.swap+Number(p.fire>=0))throw Error('Invalid pending input');
 makeBoard(1);clock=0;
 const {ticks,controls:packed}=cp.trace;
 for(let t=0;t<ticks;t++){
  if(mode==='boundary')advanceStageBoundary();
  if(mode!=='playing')throw Error('Trace continues after finish');
  replayBubbleCode(CONTROL_ALPHABET.indexOf(packed[t*2])*64+CONTROL_ALPHABET.indexOf(packed[t*2+1]));tick++;step(1/60);
  if(t%1000===999)await ElfArcadeReplayCheckpoint.yieldFrame();
 }
 controls=packed;
 // Exact final-tick boundary is reconstructed from the replay, not trusted from a supplied score.
 // An explicitly continued checkpoint already has its next board opened, even before the next tick.
 if(mode==='boundary'&&cp.boundaryPending===false)advanceStageBoundary();
 if(mode==='boundary'){
  if(p.count)throw Error('Input on completed level');cashoutPending=cp.cashoutPending===true;last=performance.now();accumulator=0;showStageBoundary();
 }else if(mode==='playing'){
  replayBubbleCode(p.fire<0?p.swap:(p.swap?1453:2)+p.fire);pendingSwap=p.swap;pendingFire=p.fire;pendingCount=p.count;
  if(Number.isFinite(cp.aim))aim=clamp(cp.aim,-Math.PI+.12,-.12);last=performance.now();accumulator=0;
  mode='paused';openSheet('menuSheet');if(tick===MAX_RANKED_TICKS){rankedScore=score+runScore;parent.postMessage({type:'elf-arcade-ranked-prefix',game:'gift-bubble-shooter',trace:trace()},'*');}
 }else{if(p.count)throw Error('Input after terminal replay');submitted=true;parent.postMessage({type:'elf-arcade-replay',game:'gift-bubble-shooter',trace:trace()},'*');}
 // The parent has already authorised Start Game/Resume. A restored board
 // opens the native menu, so the shared startBtn-only adapter cannot see
 // the original hidden Start button. Clear the parent's startup veil only
 // AFTER the checkpoint callback has finished successfully.
 setTimeout(()=>{updateHud();if(launch.get('arcadeAutoStart')==='1'&&!checkpoint.busy&&!checkpoint.failed&&rankedScore===null){if(mode==='paused')resume();if(mode==='playing'||mode==='boundary')requestAnimationFrame(()=>parent.postMessage({type:'elf-arcade-auto-started',game:'gift-bubble-shooter'},'*'));}},0);
});
let lastPaint=-999;
function frame(t){
 if(checkpoint.busy||checkpoint.failed){last=t;requestAnimationFrame(frame);return;}
 if(submitted){eaMusicSync();return;}
 const dt=Math.min(.05,Math.max(0,(t-last)/1000||0));last=t;
 if(mode==='playing'&&challenge){accumulator+=dt;while(accumulator+1e-9>=1/60&&(endurance()||tick<9600)&&mode==='playing'){accumulator-=1/60;stepRankedTick();}if(!endurance()&&tick>=9600&&mode==='playing')finish(false);}else{accumulator=0;step(dt);}checkpoint.publish();eaMusicSync();if(submitted||t-lastPaint>=33){paint();lastPaint=t;}if(!submitted)requestAnimationFrame(frame);
}
$('startBtn').addEventListener('click',()=>{if(challenge&&mode==='ready'&&!checkpoint.busy&&!checkpoint.failed){makeBoard(1);checkpoint.publish(true);}});
$('menuBtn').addEventListener('click',()=>{
 if(mode==='playing')pause();
 else if(mode==='paused')resume();
});
$('resumeBtn').addEventListener('click',resume);
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',resume));
$('soundBtn').addEventListener('click',()=>{const next=!eaSfxEnabled();if(window.ElfArcadeSound)window.ElfArcadeSound.set('sfx',next);else{sound=next;store.set('sound',sound);}$('soundBtn').textContent='SOUND: '+(next?'ON':'OFF');if(next)playSound()});
$('helpBtn').addEventListener('click',()=>openSheet('helpSheet'));
$('helpDone').addEventListener('click',resume);
$('restartBtn').addEventListener('click',()=>makeBoard(level));
function showLevels(){
 const grid=$('levelGrid');grid.replaceChildren();
 for(let n=1;n<=12;n++){
  const btn=document.createElement('button');btn.textContent=n;btn.disabled=n>unlocked;
  btn.classList.toggle('selected',n===level);btn.setAttribute('aria-label','Level '+n+(n>unlocked?', locked':''));
  btn.addEventListener('click',()=>makeBoard(n));grid.appendChild(btn);
 }
 openSheet('levelsSheet');
}
$('levelBtn').addEventListener('click',showLevels);
$('resultLevelsBtn').addEventListener('click',showLevels);
$('levelsBack').addEventListener('click',()=>{
 if(mode==='win'||mode==='lose')openSheet('resultSheet');
 else resume();
});
$('nextBtn').addEventListener('click',()=>makeBoard(mode==='win'?Math.min(12,level+1):level));
$('retryBtn').addEventListener('click',()=>makeBoard(level));
$('startBtn').textContent='START';
if(managed){for(const id of ['restartBtn','levelBtn','nextBtn','retryBtn','resultLevelsBtn'])$(id).style.display='none'; document.querySelectorAll('#menuSheet a').forEach(e=>e.style.display='none');}
$('best').textContent=fmt((window.elfArcadeDisplayPoints?.(best)??(best)));
makeBoard(1);mode='ready';openSheet('startSheet'); // Preview an actual board behind the welcome sheet.
requestAnimationFrame(frame);

document.getElementById('startBtn').disabled=true;(window.ElfArcadeReady?.signal({type:'elf-arcade-ready'})||parent.postMessage({type:'elf-arcade-ready'},'*'));

/* Parent-owned controls guide: freeze active simulation without resetting run. */
let eaHelpOwned=false;window.elfArcadeActionAudioEnabled=()=>!!(eaSfxEnabled()&&mode==='playing');
window.ElfArcadeSound?.subscribe(p=>{eaSoundGain(p);$('soundBtn').textContent='SOUND: '+(p.sfx?'ON':'OFF');});
window.elfArcadeHelpPause=(on)=>{if(on){if(eaHelpOwned)return true;eaHelpOwned=(mode==='playing');if(eaHelpOwned){pointerActive=false;pause();accumulator=0;}return true;}if(eaHelpOwned){eaHelpOwned=false;resume();accumulator=0;}return true;};
})();
