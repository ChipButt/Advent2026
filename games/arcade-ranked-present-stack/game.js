/* Parcel Line — GameBox arcade presentation */
(function(){
'use strict';
const {Game,COLS,ROWS,W,H,POWERS}=window.ParcelStackEngineV2;
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d',{alpha:false});
const WIDTH=360,HEIGHT=512,TILE=32,OX=20,OY=104;
const SCALE=3;canvas.width=WIDTH*SCALE;canvas.height=HEIGHT*SCALE;ctx.setTransform(SCALE,0,0,SCALE,0,0);ctx.imageSmoothingEnabled=true;
const $=id=>document.getElementById(id);
const game=new Game();
const PROOF_MAX=432000,ALPHABET="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
let challenge=null,tick=0,accumulator=0,controlPairs=[],pendingMask=0,reported=false,rankExpired=false,rankDeadline=Infinity,rankedPrefix=null,rankedScore=null;
function seeded(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;}}
window.addEventListener('message',e=>{const c=e.data?.challenge;if(e.source!==parent||e.data?.type!=='elf-arcade-init'||e.data.game!=='present-stack'||c?.version!=='stack-replay-v1'||!['endurance-v2','endurance-prefix-v3'].includes(c.rules)||c.max_ticks!==PROOF_MAX||!Number.isSafeInteger(c.seed)||c.seed<0||c.seed>0xffffffff)return;challenge=c;best=getBest();const expiry=Date.parse(e.data.expires_at||''),server=Date.parse(e.data.server_now||'');rankDeadline=Number.isFinite(expiry)?performance.now()+Math.max(0,expiry-(Number.isFinite(server)?server:Date.now())):Infinity;$('start').disabled=false;checkpoint.init(e.data.checkpoint);});
const input={left:false,right:false,jump:false};
let started=false,paused=false,last=0,anim=0,particles=[],floaters=[],flash=0,shake=0,sound=true;
/* Ranked audio preferences are independent; preserve legacy effects when standalone. */
const eaSfxEnabled=()=>window.ElfArcadeSound?.enabled('sfx')??sound;
let eaAudioMaster=null;
function eaMusicSync(){const api=window.ElfArcadeSound;if(!api)return;const active=!!(started&&!paused&&game.status==='playing'),threat=Math.max(0,Math.min(1,Math.floor((Math.max(0,(game.level||1)-1)/18)*10)/10));api.musicUpdate({active,threat});}
function eaSoundGain(p){if(eaAudioMaster)eaAudioMaster.gain.value=p.sfx?1:0;}

let audio=null,clearEffects=[];const powerStyle={shield:{name:'STAR SHIELD',color:'#f9dc65'},strength:{name:'SUPER STRENGTH',color:'#71eab1'}};
// Native 1-bit-edge pixel sprites: six clearly separated parcel colours.
// The same hand-authored bitmap is shaded with different packing-board inks.
const parcelInks=[
 ['#e2ad83','#ba815f','#86583f'],['#a2c5cf','#6f99ac','#456d84'],['#bed09a','#80a363','#536d42'],
 ['#f1cf8f','#cb984d','#986c38'],['#d1b3cb','#ac85ad','#735b7d'],['#97d3c5','#5daaa2','#386f72']
];
// Square timber shipping crates: butt-jointed slats, horizontal plank
// seams, raised wood frame and an angled reinforcing brace. The wooden
// face is stained in six distinct hues; the golden brace remains natural.
const parcelMap=[
 '..OOOOOOOOOOOO.',
 '.OHHHHHHHHHHHHO',
 'OHHHHHHHHHHHHSO',
 'OOOOOOOOOOOOOSO',
 'OCCCCCCCCCCCSSO',
 'OCLBBBBBBAACSSO',
 'OCBBBBBBAACCSSO',
 'OCGGGGGAACCCSSO',
 'OCBBBBAACBBCSSO',
 'OCBBBAACBBBCSSO',
 'OCGGAACGGGGCSSO',
 'OCBAACBBBBBCSSO',
 'OCAACBBBBBBCSSO',
 'OCCCCCCCCCCCSSO',
 'OOOOOOOOOOOOOOO'
];
function makeBitmap(rows,inks){
 const w=rows[0].length,h=rows.length,im=document.createElement('canvas');im.width=w;im.height=h;
 const pix=im.getContext('2d');for(let y=0;y<h;y++){if(rows[y].length!==w)throw Error('Pixel sprite dimensions');for(let x=0;x<w;x++){const ink=inks[rows[y][x]];if(!ink)continue;pix.fillStyle=ink;pix.fillRect(x,y,1,1);}}
 return im;
}
const parcels=parcelInks.map(([H,B,S])=>makeBitmap(parcelMap,{O:'#18282a',H,B,S,C:'#bd8d51',A:'#e0b773',L:'#f3d6a0',G:'#665747'}));
// The approved source asset is the sole character artwork. Missing or
// invalid asset data is a build/load error, never a legacy character fallback.
const approvedLarry=window.ParcelLineLarryArt;
if(!approvedLarry||approvedLarry.frames.length!==13)throw Error('Parcel Line Larry artwork did not load');
const larryFrames=approvedLarry.frames.map(rows=>makeBitmap(rows,approvedLarry.inks));
const motion=new window.ParcelLinePresentation.Motion();
// Runtime red tint only; source frames preserve exact artwork.
const redLarryFrames=larryFrames.map(source=>{const frame=document.createElement('canvas');frame.width=source.width;frame.height=source.height;const g=frame.getContext('2d');g.drawImage(source,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='#f329398c';g.fillRect(0,0,frame.width,frame.height);return frame;});
function pixelSprite(sprite,x,y,w,h,alpha=1){ctx.save();ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=false;ctx.drawImage(sprite,Math.round(x),Math.round(y),w,h);ctx.restore();}

function bestKey(){return challenge?.rules==='endurance-prefix-v3'?'gb-parcel-stack-endurance-prefix-v3':'gb-parcel-stack-endurance-v2';}
function getBest(){try{return Number(localStorage.getItem(bestKey())||0)||0;}catch(_){return 0;}}
let best=getBest();
function storeBest(){const value=rankedScore??game.score;if(value>best){best=value;try{localStorage.setItem(bestKey(),String(best));}catch(_){}}}
function tone(f=480,d=.07,type='square',gain=.035){
 if(!eaSfxEnabled())return;
 try{
  const A=window.AudioContext||window.webkitAudioContext;
  if(!A)return;
  if(!audio)audio=new A();if(!eaAudioMaster){eaAudioMaster=audio.createGain();eaAudioMaster.gain.value=1;eaAudioMaster.connect(audio.destination);}
  if(audio.state==='suspended')audio.resume();
  const o=audio.createOscillator(),v=audio.createGain(),n=audio.currentTime;
  o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(80,f*.64),n+d);
  v.gain.setValueAtTime(gain,n);v.gain.exponentialRampToValueAtTime(.0001,n+d);
  o.connect(v);v.connect(eaAudioMaster);o.start(n);o.stop(n+d);
 }catch(_){}
}
function rect(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));}
function line(g,x,y,x2,y2,color,width=1){g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x+.5,y+.5);g.lineTo(x2+.5,y2+.5);g.stroke();}
function write(g,text,x,y,size,color,align='left'){
 g.textAlign=align;g.fillStyle=color;g.font='400 '+size+'px "Elfington Pixel", monospace';g.fillText(text,x,y);
}
function round(g,x,y,w,h,r,fill,stroke=null,lw=1){
 g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke();}
}
function ellipse(g,x,y,rx,ry,fill){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=fill;g.fill();}
function gradient(g,x,y,x2,y2,a,b){const v=g.createLinearGradient(x,y,x2,y2);v.addColorStop(0,a);v.addColorStop(1,b);return v;}
function buildBackdrop(){
 const bg=document.createElement('canvas');bg.width=WIDTH*SCALE;bg.height=HEIGHT*SCALE;
 const g=bg.getContext('2d');g.scale(SCALE,SCALE);
 const floor=OY+ROWS*TILE;
 // Illuminated arcade cabinet surround, with a glass-fronted dispatch shaft.
 rect(g,0,0,WIDTH,HEIGHT,'#06141e');
 rect(g,3,3,354,506,'#173643');rect(g,7,7,346,498,'#071b27');
 rect(g,11,11,338,490,'#142d3e');rect(g,13,13,334,486,'#071923');
 line(g,5,8,354,8,'#e5b85e',2);line(g,5,503,354,503,'#bd883e',2);
 for(const x of [4,348]){rect(g,x,87,8,385,'#244a58');rect(g,x+2,88,3,383,'#4b8b94');for(let y=116;y<456;y+=48){rect(g,x+1,y,6,12,'#102431');rect(g,x+2,y+2,4,3,'#54cbbf');}}
 // Marquee and integrated HUD: no detached score cards.
 rect(g,15,14,330,64,'#102b37');rect(g,16,15,328,62,'#091d29');
 line(g,20,77,340,77,'#b7ad61',1);
 for(let i=1;i<4;i++)line(g,20+i*80,37,20+i*80,71,'#244855');
 // Conveyor chutes: the lit slot identifies the current delivery lane.
 rect(g,15,82,330,20,'#234957');rect(g,17,85,326,15,'#0b202d');
 for(let c=0;c<COLS;c++){const x=OX+c*TILE;rect(g,x+2,86,28,13,'#36576a');rect(g,x+6,88,20,10,'#071a25');rect(g,x+8,89,16,3,'#4d8e9b');rect(g,x+9,96,14,2,'#1c4859');}
 // Dark glass and thin cell lines give parcels the strongest contrast.
 g.fillStyle=gradient(g,0,OY,0,floor,'#183d49','#0a2433');g.fillRect(OX,OY,COLS*TILE,ROWS*TILE);
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const x=OX+c*TILE,y=OY+r*TILE;rect(g,x+1,y+1,TILE-2,TILE-2,(r+c)%2?'#17414b55':'#0b293555');rect(g,x+3,y+3,3,1,'#68b9b633');rect(g,x+3,y+3,1,3,'#68b9b633');}
 for(let i=1;i<COLS;i++)line(g,OX+i*TILE,OY,OX+i*TILE,floor,'#4e839044',.7);
 for(let i=1;i<ROWS;i++)line(g,OX,OY+i*TILE,OX+COLS*TILE,OY+i*TILE,'#4e839044',.7);
 // The ceiling is the actual loss boundary, deliberately marked as danger.
 for(let x=OX;x<OX+COLS*TILE;x+=12)rect(g,x,OY+1,7,2,'#ff786c');
 line(g,OX-2,OY,OX-2,floor,'#5bbab3',1);line(g,OX+COLS*TILE+1,OY,OX+COLS*TILE+1,floor,'#5bbab3',1);
 // Bright conveyor surface and ventilation below the playfield.
 rect(g,16,floor,328,15,'#244e5c');rect(g,16,floor,328,3,'#e9bf65');
 for(let x=19;x<340;x+=16){rect(g,x,floor+4,12,6,'#426b73');rect(g,x+1,floor+5,9,2,'#8ab3b6');}
 rect(g,16,floor+12,328,3,'#52b7ad');rect(g,16,floor+16,328,33,'#081a26');
 for(let x=25;x<335;x+=10)rect(g,x,floor+42,5,2,'#41616a');
 return bg;
}
const backdrop=buildBackdrop();
function drawGift(x,y,kind,alpha=1){
 // A 15x15 source bitmap, scaled to integer 2px blocks. The bottom
 // remains flush with its original collision cell, with reinforced wooden slats.
 pixelSprite(parcels[(kind-1)%parcels.length],x+1,y+2,30,30,alpha);
}
function drawPower(type,x,y,t,size=26){
 const s=powerStyle[type];ctx.save();ctx.translate(x,y);ctx.scale(size/26,size/26);ctx.shadowColor=s.color;ctx.shadowBlur=10+Math.sin(t*6)*3;
 round(ctx,-12,-12,24,24,7,gradient(ctx,-12,-12,12,12,'#fff9d3',s.color),'#fff7de',1.5);ctx.shadowBlur=0;ctx.fillStyle='#25383e';
 if(type==='shield'){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?4:9;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();}
 else{ctx.beginPath();ctx.moveTo(2,-10);ctx.lineTo(-7,2);ctx.lineTo(-1,2);ctx.lineTo(-3,10);ctx.lineTo(8,-3);ctx.lineTo(2,-3);ctx.closePath();ctx.fill();}ctx.restore();
}
function drawLarry(p,px,py,t){
 const dir=(input.right?1:0)-(input.left?1:0);
 const blockedDir=dir&&p.grounded&&!p.jumpQueued&&game.supportAt(p.x,p.y,false)&&game.blockAt(p.x+dir*.10,p.y)?dir:0;
 const pose=motion.pose(p,t,blockedDir);
 const x=Math.round(px+W*TILE/2),y=Math.round(py+H*TILE);
 ctx.save();ctx.translate(x,y);ctx.scale(pose.face<0?-1:1,1);
 if(game.powers.shield>0){ctx.filter='hue-rotate('+Math.floor(t*240%360)+'deg) saturate(1.6) brightness(1.2)';ctx.shadowColor='#fff5ae';ctx.shadowBlur=5;}
 else if(game.powers.strength>0){ctx.filter='saturate(1.5) brightness(1.15)';ctx.shadowColor='#78ffc2';ctx.shadowBlur=4;}
 if(p.invulnerable>0&&!pose.red){ctx.shadowColor='#ffd47c';ctx.shadowBlur=3+Math.sin(t*7);}
 if(pose.red){ctx.filter='none';ctx.shadowColor='#fc424b';ctx.shadowBlur=3;}
 pixelSprite((pose.red?redLarryFrames:larryFrames)[pose.frame],-16,-32,32,32);ctx.restore();
}

function puff(x,y,color,n=8){
 for(let i=0;i<n;i++){
  const a=Math.PI*2*i/n+(Math.random()-.5)*.5,vel=30+Math.random()*70;
  particles.push({x,y,vx:Math.cos(a)*vel,vy:Math.sin(a)*vel-26,life:.35+Math.random()*.45,age:0,color,size:2+Math.random()*3});
 }
}
function feedback(events){
 for(const ev of events){
  motion.event(ev);
  if(ev.type==='land'){puff(OX+ev.x*TILE+16,OY+ev.y*TILE+26,'#e8c27e',4);tone(155,.06,'triangle',.011);}
  if(ev.type==='push'){puff(OX+ev.x*TILE+16,OY+ev.y*TILE+16,'#bce9d6',3);tone(310,.05,'triangle',.018);}
  if(ev.type==='jump')tone(220,.06,'sine',.015);
  if(ev.type==='clear'){
   for(const row of ev.rows){clearEffects.push({...row,age:0});for(let x=OX+12;x<OX+COLS*TILE;x+=24)puff(x,OY+row.row*TILE+16,'#ffe69b',4);}
   addFloat('ROW COMPLETE! +'+ev.points,180,Math.max(135,OY+ev.rows[0].row*TILE));flash=.4;shake=3;tone(740,.20,'triangle',.065);
  }
  if(ev.type==='level'){addFloat('LEVEL '+ev.level,180,115);tone(1040,.25,'triangle',.04);}
  if(ev.type==='power'){const s=powerStyle[ev.power];puff(OX+ev.x*TILE,OY+ev.y*TILE,s.color,24);addFloat(s.name,180,135);tone(950,.25,'triangle',.06);}
  if(ev.type==='hit'){shake=7;tone(130,.29,'sawtooth',.04);}
  if(ev.type==='over'){tone(120,.35,'triangle',.035);}
 }
}
function addFloat(text,x,y){floaters.push({text,x,y,age:0,life:.95});}
function updateFX(dt){
 clearEffects.forEach(e=>e.age+=dt);clearEffects=clearEffects.filter(e=>e.age<.7);
 flash=Math.max(0,flash-dt*2);shake=Math.max(0,shake-dt*15);
 for(const p of particles){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=140*dt;}
 particles=particles.filter(p=>p.age<p.life);
 for(const f of floaters){f.age+=dt;f.y-=22*dt;}
 floaters=floaters.filter(f=>f.age<f.life);
}
function draw(t){
 ctx.clearRect(0,0,WIDTH,HEIGHT);
 ctx.save();
 if(shake>0)ctx.translate(Math.round((Math.random()-.5)*shake),Math.round((Math.random()-.5)*shake));
 ctx.drawImage(backdrop,0,0,WIDTH,HEIGHT);
 // A calm drop-lane indicator marks the current falling gifts.
 for(const b of game.incoming){const x=OX+b.col*TILE;rect(ctx,x+8,90,16,6,'#ffe09a');rect(ctx,x+11,91,10,3,'#fff8cf');}

 // Under-canvas world glows, moving present shadow, rolling floor highlights.
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
  const kind=game.board[r][c];
  if(kind)drawGift(OX+motion.position(c,r,kind)*TILE,OY+r*TILE,kind);
 }
 for(const box of game.incoming){
  const x=OX+box.col*TILE,y=OY+box.y*TILE;
  drawGift(x,y,box.kind);
 }
 for(const e of clearEffects){const f=e.age/.7;for(let c=0;c<COLS;c++){ctx.save();ctx.translate(OX+c*TILE+16,OY+e.row*TILE+16);ctx.rotate((c%2?1:-1)*f*.5);ctx.scale(1-f*.55,1-f*.55);drawGift(-16,-16-f*22,e.kinds[c],1-f);ctx.restore();}ctx.globalAlpha=(1-f)*.65;round(ctx,OX,OY+e.row*TILE+13,COLS*TILE,6,3,'#fff3b5');ctx.globalAlpha=1;}
 for(const b of game.pickups)drawPower(b.type,OX+(b.col+.5)*TILE,OY+(b.y+.36)*TILE,t);
 // Shadow only at the actual contact surface; keep the avatar visible in the air.
 const p=game.player,px=OX+p.x*TILE,py=OY+p.y*TILE;
 if(p.grounded)ellipse(ctx,px+W*TILE/2,py+H*TILE,10,2,'#10242d80');
 drawLarry(p,px,py,t);
 // Integrated bottom CRT status strip: icon, explicit seconds and a
 // shrinking underline, aligned to fixed slots. No overlay boxes or
 // ambiguous tiny bar; a power disappears only when its timer expires.
 for(const [i,k] of ['shield','strength'].entries()){
  const remaining=game.powers[k];if(remaining<=0)continue;
  const s=powerStyle[k],x=18+i*164,y=478,label=k==='shield'?'SHIELD':'STRENGTH';
  drawPower(k,x+13,y+11,t,18);
  write(ctx,label,x+28,y+10,10,'#fff6dd');
  write(ctx,Math.ceil(remaining)+'s',x+150,y+10,10,s.color,'right');
  rect(ctx,x+28,y+15,122,4,'#1c3e49');rect(ctx,x+28,y+15,Math.max(0,Math.min(122,122*remaining/POWERS[k])),4,s.color);
 }

 // Controlled particles and crisp score sparks.
 for(const p of particles){
  ctx.globalAlpha=1-p.age/p.life;rect(ctx,p.x,p.y,p.size,p.size,p.color);
 }ctx.globalAlpha=1;
 for(const f of floaters){
  ctx.globalAlpha=1-f.age/f.life;
  ctx.strokeStyle='#19363f';ctx.lineWidth=3;
  ctx.textAlign='center';ctx.font='400 13px "Elfington Pixel", monospace';ctx.strokeText(f.text,f.x,f.y);
  ctx.fillStyle='#fff0a2';ctx.fillText(f.text,f.x,f.y);
 }ctx.globalAlpha=1;
 if(flash>0){ctx.globalAlpha=flash*.22;rect(ctx,OX,OY,COLS*TILE,ROWS*TILE,'#fff6b9');ctx.globalAlpha=1;}
 ctx.restore();
}
function refreshHud(){
 const visibleScore=rankedScore??game.score;
 $('score').textContent=String((window.elfArcadeDisplayPoints?.(visibleScore)??visibleScore)).padStart(5,'0');
 if($('best'))$('best').textContent=String((window.elfArcadeDisplayPoints?.(Math.max(best,visibleScore))??Math.max(best,visibleScore))).padStart(5,'0');
 $('shift').textContent=String(game.level).padStart(2,'0');
 $('lines').textContent=String(game.lines).padStart(2,'0');
 $('hearts').textContent=Array.from({length:3},(_,i)=>i<game.lives?'♥':'♡').join(' ');
}
function setOverlay(mode){
 const element=$('overlay');
 element.hidden=mode==='none';
 $('intro').hidden=mode!=='intro';$('paused').hidden=mode!=='pause';$('end').hidden=mode!=='end';
 if(mode==='end'){
  if(!rankExpired||rankedPrefix)storeBest();const visibleScore=rankedScore??game.score;$('finalScore').textContent=String((window.elfArcadeDisplayPoints?.(visibleScore)??visibleScore)).padStart(5,'0');
  $('finalLines').textContent=String(game.lines);$('finalBest').textContent=String((window.elfArcadeDisplayPoints?.(best)??(best))).padStart(5,'0');
  $('endTitle').textContent=game.terminalReason==='out-of-hearts'?'OUT OF HEARTS':'STACK REACHED CEILING';
  if(!reported){reported=true;if(rankedPrefix){parent.postMessage({type:'elf-arcade-replay',game:'present-stack',trace:rankedPrefix},'*');}else if(rankExpired){$('resultNotice').hidden=false;$('unrankedBack').hidden=false;}else{const controls=controlPairs.join('')+(tick%2?ALPHABET[pendingMask<<3]:'');parent.postMessage({type:'elf-arcade-replay',trace:{ticks:tick,controls}},'*');}}

 }
 refreshHud();
}
function start(){
 if(!challenge||reported||started||checkpoint.busy||checkpoint.failed)return;game.random=seeded(challenge.seed);game.reset();tick=0;accumulator=0;controlPairs=[];pendingMask=0;rankExpired=false;rankedPrefix=null;rankedScore=null;particles=[];floaters=[];clearEffects=[];flash=0;shake=0;motion.reset();
 started=true;paused=false;input.left=false;input.right=false;input.jump=false;
 setOverlay('none');tone(650,.12,'triangle');checkpoint.publish(true);
}
let eaFocusLossAt=0;
function pauseGame(reason='manual'){
 if(!started||game.status==='over')return;
 clearPlayfieldDrag();
 paused=!paused;eaFocusLossAt=paused&&reason==='blur'?performance.now():0;input.left=false;input.right=false;input.jump=false;
 setOverlay(paused?'pause':'none');eaMusicSync();checkpoint.publish(true);
}
function expireRank(){if(rankExpired||rankedPrefix)return;rankExpired=true;controlPairs=[];$('rankedNotice').hidden=false;}
function prefixRank(){if(rankedPrefix||rankExpired||challenge.rules!=='endurance-prefix-v3')return;rankedPrefix={ticks:PROOF_MAX,controls:controlPairs.join('')};rankedScore=game.score;controlPairs=[];const notice=$('rankedNotice');notice.textContent='Scoring has ended. Keep playing.';notice.hidden=false;parent.postMessage({type:'elf-arcade-ranked-prefix',game:'present-stack',trace:rankedPrefix},'*');}
const checkpoint=ElfArcadeReplayCheckpoint.create('present-stack',()=>{
 if(!challenge||!started||rankExpired||rankedPrefix||tick>PROOF_MAX)return null;
 return {version:1,seed:challenge.seed,trace:{ticks:tick,controls:controlPairs.join('')+(tick%2?ALPHABET[pendingMask<<3]:'')}};
},async cp=>{
 $('start').disabled=true;
 if(!ElfArcadeReplayCheckpoint.valid(cp,challenge.seed,PROOF_MAX,n=>Math.ceil(n/2)))throw Error('Invalid Parcel Line checkpoint');
 const {ticks,controls}=cp.trace;
 if(ticks%2&&ALPHABET.indexOf(controls.at(-1))%8)throw Error('Invalid trailing control');
 game.random=seeded(challenge.seed);game.reset();
 for(let t=0;t<ticks;t++){
  if(game.status!=='playing')throw Error('Trace continues after finish');
  const pair=ALPHABET.indexOf(controls[t>>1]),mask=t%2?pair&7:pair>>3;
  game.step(1/60,{left:!!(mask&1),right:!!(mask&2),jump:!!(mask&4)});game.drainEvents();
  if(t%1000===999)await ElfArcadeReplayCheckpoint.yieldFrame();
 }
 tick=ticks;controlPairs=controls.slice(0,Math.floor(ticks/2)).split('');pendingMask=ticks%2?ALPHABET.indexOf(controls.at(-1))>>3:0;
 input.left=input.right=input.jump=false;accumulator=0;last=performance.now();motion.reset();particles=[];floaters=[];clearEffects=[];
 started=game.status==='playing';paused=started;setOverlay(started?'pause':'end');if(started&&tick===PROOF_MAX)prefixRank();
});
function frame(now){
 if(checkpoint.busy||checkpoint.failed){last=now;requestAnimationFrame(frame);return;}

 if(started&&!rankExpired&&!rankedPrefix&&now>=rankDeadline)expireRank();
 if(!last)last=now;
 const dt=Math.min(.035,Math.max(0,(now-last)/1000));last=now;anim+=dt;
 if(started&&!paused&&game.status==='playing'){
  accumulator+=dt;while(accumulator+1e-9>=1/60&&game.status==='playing'){accumulator-=1/60;const mask=(input.left?1:0)|(input.right?2:0)|(input.jump?4:0);if(!rankExpired&&!rankedPrefix&&tick<PROOF_MAX){if(tick%2===0)pendingMask=mask;else controlPairs.push(ALPHABET[(pendingMask<<3)|mask]);}game.step(1/60,input);input.jump=false;tick++;feedback(game.drainEvents());if(game.status==='playing'&&tick===PROOF_MAX){if(challenge.rules==='endurance-prefix-v3')prefixRank();else expireRank();}}
  if(game.status==='over'){started=false;clearPlayfieldDrag();setOverlay('end');$('again').hidden=true;}
  refreshHud();checkpoint.publish();
 }
 if(started&&!paused){motion.advance(dt);motion.prune(game.board);}
 eaMusicSync();updateFX(dt);draw(anim);requestAnimationFrame(frame);
}
// A touch anywhere inside the playfield is a floating horizontal joystick.
 // Keep Jump on its own control and use the same ranked input bits as the pad.
 let playfieldDrag=null;
 const steerable=()=>started&&!paused&&game.status==='playing'&&!checkpoint.busy&&!checkpoint.failed;
 function clearPlayfieldDrag(e){if(!playfieldDrag||(e&&e.pointerId!==playfieldDrag.id))return;const held=playfieldDrag;playfieldDrag=null;input.left=input.right=false;try{if(canvas.hasPointerCapture(held.id))canvas.releasePointerCapture(held.id)}catch{}}
 function fieldSteer(e){if(e.pointerId!==playfieldDrag?.id)return;if(!steerable()){clearPlayfieldDrag(e);return;}e.preventDefault();const dx=e.clientX-playfieldDrag.x;input.left=dx<-8;input.right=dx>8;}
 canvas.addEventListener('pointerdown',e=>{if(!steerable()||playfieldDrag||window.elfArcadeJoystickActive?.()||e.button!==0)return;e.preventDefault();playfieldDrag={id:e.pointerId,x:e.clientX};input.left=input.right=false;try{canvas.setPointerCapture(e.pointerId)}catch{}});
 canvas.addEventListener('pointermove',fieldSteer);
 for(const t of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(t,clearPlayfieldDrag);
 window.elfArcadeJoystickInput=dir=>{clearPlayfieldDrag();input.left=started&&!paused&&dir==='left';input.right=started&&!paused&&dir==='right';};
for(const btn of document.querySelectorAll('[data-hold]')){
 const key=btn.dataset.hold;
 function down(e){e.preventDefault();if(!started||paused)return;btn.classList.add('held');if(key==='jump')input.jump=true;else input[key]=true;try{btn.setPointerCapture(e.pointerId);}catch(_){}}
 function up(e){e.preventDefault();btn.classList.remove('held');if(key!=='jump')input[key]=false;}
 btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);
 btn.addEventListener('pointercancel',up);btn.addEventListener('lostpointercapture',()=>{btn.classList.remove('held');if(key!=='jump')input[key]=false;});
}
document.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();
 if(['arrowleft','arrowright','arrowup',' ','a','d','w','p','escape'].includes(k))e.preventDefault();
 if(k==='arrowleft'||k==='a')input.left=true;
 if(k==='arrowright'||k==='d')input.right=true;
 if((k==='arrowup'||k==='w'||k===' ')&&!e.repeat)input.jump=true;
 if((k==='p'||k==='escape')&&!e.repeat)pauseGame();
});
document.addEventListener('keyup',e=>{
 const k=e.key.toLowerCase();
 if(k==='arrowleft'||k==='a')input.left=false;
 if(k==='arrowright'||k==='d')input.right=false;
});
window.addEventListener('blur',()=>{clearPlayfieldDrag();input.left=false;input.right=false;if(started&&!paused)pauseGame('blur');});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearPlayfieldDrag();if(started&&!paused)pauseGame();}});
$('start').addEventListener('click',start);
$('again').addEventListener('click',start);
$('unrankedBack').addEventListener('click',()=>parent.postMessage({type:'elf-arcade-stack-unranked-exit'},'*'));
$('resume').addEventListener('click',pauseGame);
$('pauseButton').addEventListener('click',pauseGame);
$('soundButton').addEventListener('click',()=>{const next=!eaSfxEnabled();if(window.ElfArcadeSound)window.ElfArcadeSound.set('sfx',next);else sound=next;$('soundButton').textContent=next?'SOUND ON':'SOUND OFF';});
refreshHud();setOverlay('intro');requestAnimationFrame(frame);
$('start').disabled=true;(window.ElfArcadeReady?.signal({type:'elf-arcade-ready'})||parent.postMessage({type:'elf-arcade-ready'},'*'));

/* Parent-owned controls guide: freeze active simulation without resetting run. */
let eaHelpOwned=false;window.elfArcadeActionAudioEnabled=()=>!!(eaSfxEnabled()&&started&&!paused&&game.status==='playing');
window.ElfArcadeSound?.subscribe(p=>{eaSoundGain(p);$('soundButton').textContent=p.sfx?'SOUND ON':'SOUND OFF';});
window.elfArcadeHelpPause=(on,receipt,details)=>{if(on){if(eaHelpOwned)return true;const focusPause=started&&paused&&eaFocusLossAt>0&&performance.now()-eaFocusLossAt<5000&&details?.previouslyFocused;eaHelpOwned=(started&&!paused&&!reported&&game.status!=='over')||!!focusPause;if(eaHelpOwned&&!paused){pauseGame();accumulator=0;}return true;}if(eaHelpOwned){eaHelpOwned=false;pauseGame();last=performance.now();accumulator=0;}return true;};
})();
