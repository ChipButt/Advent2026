(() => {
"use strict";
const E=ArrowEscapeEndurance, game="santas-arrow-escape", $=id=>document.getElementById(id), canvas=$("board"), ctx=canvas.getContext("2d",{alpha:false}), C=16,P=8;
const colors=[["#56d0ce","#b2ffeb","#1e777c"],["#e4b45b","#ffefaf","#946329"],["#ee8595","#ffd0ce","#9a4565"],["#71a8ef","#c9e6ff","#365c9d"],["#b8a0f0","#f0d6ff","#745ca7"]];
let run,ready=false,reported=false,boundary=false,cashoutPending=false,anim=null,selected=-1,raf=0,paused=false,soundCtx=null,exitEffect=null;
// Puzzle geometry is static. Decorative idle shimmer is sparse and independent
// of the seeded puzzle, score, legality, hitboxes and audio.
const motionPreference=matchMedia("(prefers-reduced-motion: reduce)"), RELEASE_MS=300, CHARGE_MS=82, GLIDE_MS=160, IDLE_GLINT_MS=485;
let idleGlow=null,nextIdleAt=0,lastIdleDraw=0;
const nextIdleDelay=()=>875+Math.random()*900;
const pos=(x,y)=>[P+x*C+C/2,P+y*C+C/2];
// The scored engine precomputes a new board at a verified clear, but the player
// must see only the completed board until explicitly choosing Continue.
const visibleBoard=()=>anim?.cleared?anim.board:boundary?E.settings(run.completed-1):run.board;
function fit(){if(!run)return;const board=visibleBoard(),box=canvas.parentElement.getBoundingClientRect(),w=P*2+board.cols*C,h=P*2+board.rows*C,s=Math.min((box.width-8)/w,(box.height-8)/h);canvas.width=w;canvas.height=h;canvas.style.width=Math.floor(w*s)+"px";canvas.style.height=Math.floor(h*s)+"px";draw();}
new ResizeObserver(fit).observe(canvas.parentElement);
// Rasterise the whole bent arrow as a single silhouette. The bevel comes from
// the outer edge of this union, not from separate shaft and tip artwork.
function solidArrow(points,dx,dy,col,focus,pulse=null,softPulse=false){
 const [hx,hy]=points.at(-1),tail=points.slice(0,-1).concat([[hx-4*dx,hy-4*dy]]);
 const minX=Math.floor(Math.min(...points.map(p=>p[0]))-10),minY=Math.floor(Math.min(...points.map(p=>p[1]))-10),
 maxX=Math.ceil(Math.max(...points.map(p=>p[0]))+10),maxY=Math.ceil(Math.max(...points.map(p=>p[1]))+10);
 if(maxX<0||maxY<0||minX>=canvas.width||minY>=canvas.height)return;
 const w=maxX-minX+1,h=maxY-minY+1,mask=new Uint8Array(w*h);
 const mark=(x,y)=>{x=Math.round(x)-minX;y=Math.round(y)-minY;if(x>=0&&y>=0&&x<w&&y<h)mask[y*w+x]=1};
 const at=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&mask[y*w+x]===1;
 for(let i=0;i<tail.length;i++){
  const [ax,ay]=tail[Math.max(0,i-1)],[bx,by]=tail[i];
  for(let y=Math.round(Math.min(ay,by))-3;y<=Math.round(Math.max(ay,by))+3;y++)
   for(let x=Math.round(Math.min(ax,bx))-3;x<=Math.round(Math.max(ax,bx))+3;x++)mark(x,y);
 }
 // Directional shoulder and stepped point merge into the shaft before shading.
 for(let u=-4;u<=7;u++){
  const vMax=Math.floor((7-u)*6/11);
  for(let v=-vMax;v<=vMax;v++)mark(hx+dx*u-dy*v,hy+dy*u+dx*v);
 }
 // A short wave of light travels along the entire connected piece, including
 // around its bends. Project onto the real path instead of a horizontal wipe.
 const segments=[];let total=0;
 if(pulse!==null)for(let i=1;i<points.length;i++){const [ax,ay]=points[i-1],[bx,by]=points[i],sx=bx-ax,sy=by-ay,len=Math.hypot(sx,sy);if(len){segments.push({ax,ay,sx,sy,len,start:total});total+=len;}}
 function glint(px,py){
  if(pulse===null)return false;
  let along=0,best=Infinity;
  for(const q of segments){const f=Math.max(0,Math.min(1,((px-q.ax)*q.sx+(py-q.ay)*q.sy)/(q.len*q.len))),d=(px-q.ax-f*q.sx)**2+(py-q.ay-f*q.sy)**2;if(d<best){best=d;along=q.start+f*q.len}}
  const distance=Math.abs(along-pulse*total);
  return softPulse?Math.max(0,1-distance/Math.min(7,total*.26)):distance<=Math.min(9,total*.28);
 }
 // Three restrained pixel-art tints; ambient light stays inside the shaft and
 // never replaces its silhouette, outline or bevel. The launch pulse is brighter.
 function tint(mix){
  const base=parseInt(col[0].slice(1),16),light=parseInt(col[1].slice(1),16);
  return "#"+[16,8,0].map(shift=>Math.round(((base>>shift)&255)*(1-mix)+((light>>shift)&255)*mix).toString(16).padStart(2,"0")).join("");
 }
 const idleTints=softPulse?[tint(.26),tint(.55),col[1]]:null;
 function face(x,y){
  const shade=!at(x,y-1)||!at(x-1,y)?col[1]:!at(x,y+1)||!at(x+1,y)?col[2]:col[0],g=glint(minX+x,minY+y);
  if(!g)return shade;
  if(!softPulse)return "#fff8d8";
  return shade!==col[0]?shade:idleTints[Math.min(2,Math.floor(g*3))];
 }
 const near=(x,y,r)=>{for(let xx=-r;xx<=r;xx++)for(let yy=-r;yy<=r;yy++)if(at(x+xx,y+yy))return true;return false};
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  if(at(x,y)){
   // Apply light and shade only at the exposed edge; no seam across the neck.
   ctx.fillStyle=face(x,y);
  }else if(near(x,y,1))ctx.fillStyle="#071221";
  else if(focus&&near(x,y,2))ctx.fillStyle="#f6da94";
  else continue;
  ctx.fillRect(minX+x,minY+y,1,1);
 }
}
function exitGeometry(p,board){
 const [dx,dy]=E.dir(p),[hx,hy]=pos(...p.points.at(-1));
 const x=dx>0?P+board.cols*C:dx<0?P:hx,y=dy>0?P+board.rows*C:dy<0?P:hy;
 return {x,y,dx,dy,distance:Math.abs(x-hx)+Math.abs(y-hy)};
}
function spriteArrow(p,travel=0,flash=false,focus=false,pulse=null,softPulse=false){
 let points=p.points.map(([x,y])=>pos(x,y));const [dx,dy]=E.dir(p);
 if(travel){const length=(points.length-1)*C,end=length+travel,head=points.at(-1),route=d=>{
  if(d>=length)return[head[0]+dx*(d-length),head[1]+dy*(d-length)];
  const i=Math.floor(d/C),f=d/C-i;return [points[i][0]+(points[i+1][0]-points[i][0])*f,points[i][1]+(points[i+1][1]-points[i][1])*f]};
  const moving=[route(travel)];for(let k=Math.ceil(travel/C)*C;k<length&&k<end;k+=C)if(k>travel)moving.push(route(k));
  if(travel<length)moving.push(head);moving.push(route(end));points=moving;
 }
 solidArrow(points,dx,dy,flash?["#f35b68","#ffe1d4","#7e2139"]:colors[p.color],focus,pulse,softPulse);
}
function pixel(x,y,size,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x-size/2),Math.round(y-size/2),size,size)}
function exitBurst(e,colour,age){
 const reduced=motionPreference.matches,f=Math.min(1,Math.max(0,age/155)),power=reduced?1:Math.max(0,1-Math.max(0,age-45)/110);
 if(power<=0)return;
 const {x,y,dx,dy}=e,tx=-dy,ty=dx;
 ctx.save();ctx.globalAlpha=.32+.68*power;
 // Brighten only the exact section of the border that was crossed.
 ctx.fillStyle="#fff7dc";if(dx)ctx.fillRect(x+(dx>0?0:-2),y-7,2,14);else ctx.fillRect(x-7,y+(dy>0?0:-2),14,2);
 if(!reduced){
  // Distinct short pixel rays and a few sparks, outside the playable grid.
  const t=3+f*6,s=3-f*1.6,spread=4+f*9;
  for(const sign of [-1,1]){
   pixel(x+dx*t+tx*sign*spread,y+dy*t+ty*sign*spread,Math.max(1,Math.round(s)),colour[1]);
   pixel(x+dx*(2+f*3)+tx*sign*(spread+4),y+dy*(2+f*3)+ty*sign*(spread+4),1,colour[0]);
  }
  pixel(x+dx*(5+f*5),y+dy*(5+f*5),Math.max(1,Math.round(3-f*2)),"#fff7dc");
 }
 ctx.restore();
}
function firstBlocker(path,board,paths){
 const [dx,dy]=E.dir(path),[hx,hy]=path.points.at(-1),occupied=new Set(paths.filter(a=>a.id!==path.id).flatMap(a=>a.points.map(p=>p.join(","))));
 for(let x=hx+dx,y=hy+dy;x>=0&&y>=0&&x<board.cols&&y<board.rows;x+=dx,y+=dy)if(occupied.has(x+","+y))return {x,y,dx,dy};
 return null;
}
function blockedImpact(b,age){
 if(!b)return;const [x,y]=pos(b.x,b.y),dx=b.dx,dy=b.dy,tx=-dy,ty=dx;
 const f=Math.min(1,age/180);ctx.save();ctx.globalAlpha=.65*(1-f)+.18;
 // A small X at the near edge of the real obstruction; never move either piece.
 for(const i of [-2,-1,0,1,2]){pixel(x-dx*7+tx*i+dx*i,y-dy*7+ty*i+dy*i,1,"#ffe0da");pixel(x-dx*7+tx*i-dx*i,y-dy*7+ty*i-dy*i,1,"#ffe0da")}
 ctx.restore();
}
function draw(){if(!run)return;const showing=visibleBoard(),w=showing.cols*C,h=showing.rows*C;
 ctx.fillStyle="#091524";ctx.fillRect(0,0,canvas.width,canvas.height);
 // Exactly enclose the playable cell area; the narrow dark margin is outside.
 ctx.fillStyle="#375e7c";ctx.fillRect(P-4,P-4,w+8,h+8);
 ctx.fillStyle="#a6dbe9";ctx.fillRect(P-2,P-2,w+4,h+4);
 ctx.fillStyle="#111f34";ctx.fillRect(P,P,w,h);
 ctx.fillStyle="#20334c";for(let y=0;y<showing.rows;y++)for(let x=0;x<showing.cols;x++){const[a,b]=pos(x,y);ctx.fillRect(a-1,b-1,2,2);ctx.fillStyle="#182b43";if(y>0)ctx.fillRect(a-C/2,b-C/2,C-1,1);if(x>0)ctx.fillRect(a-C/2,b-C/2,1,C-1);ctx.fillStyle="#20334c"}
 const now=performance.now(),elapsed=anim?Math.max(0,now-anim.at):0;
 for(const p of (anim?.cleared||boundary?[]:run.paths)){
  const ambient=idleGlow?.id===p.id&&!anim&&!exitEffect&&!motionPreference.matches&&!paused&&!boundary&&!document.hidden;
  const pulse=ambient?(now-idleGlow.at)/IDLE_GLINT_MS*1.32-.16:null;
  spriteArrow(p,0,anim?.blocked&&p.id===anim.path.id&&elapsed<180,selected===p.id,pulse,ambient);
 }
 if(anim?.blocked){if(elapsed<180)blockedImpact(anim.obstruction,elapsed)}
 else if(anim){
  const e=anim.exit,colour=colors[anim.path.color],reduced=motionPreference.matches,length=(anim.path.points.length-1)*C;
  const distance=length+e.distance+P+C,progress=Math.max(0,Math.min(1,(elapsed-CHARGE_MS)/GLIDE_MS));
  // Preserve the original legal slide: follow the arrow's ordered cells, then
  // travel straight through the exit. Time the burst at its actual crossing.
  const travel=distance*progress*progress,crossAt=CHARGE_MS+Math.sqrt(Math.max(0,e.distance-7)/distance)*GLIDE_MS;
  if(reduced){if(elapsed<90)spriteArrow(anim.path,0,false,false,.55)}
  else if(elapsed<CHARGE_MS)spriteArrow(anim.path,0,false,false,elapsed/CHARGE_MS);
  else if(progress<1)spriteArrow(anim.path,travel,false,false);
  if(elapsed>=(reduced?90:crossAt)&&!anim.sparked){
   anim.sparked=true;exitEffect={e,colour,at:now,board:anim.board};
  }
 }
 // Start the burst on the first actual rendered crossing, not at a wall-clock
 // instant that may have been missed on a slow frame. It can finish after the
 // arrow is gone without blocking the next input.
 if(exitEffect){
  const age=now-exitEffect.at;
  if(age>=155||exitEffect.board!==showing)exitEffect=null;
  else exitBurst(exitEffect.e,exitEffect.colour,age);
 }
}
function animate(){
 draw();
 if(anim&&performance.now()-anim.at>=RELEASE_MS){
  const old=anim;anim=null;
  if(old.cleared){exitEffect=null;fit();if(!run.terminal)showBoundary()}
  if(run.terminal){exitEffect=null;report()}
  draw();
 }
 if(anim||exitEffect)raf=requestAnimationFrame(animate)
}
function hud(){ $("stage").textContent=boundary?run.completed:run.stage+1;$("remaining").textContent=boundary?0:run.paths.length;$("score").textContent=run.score;$("lives").innerHTML=Array.from({length:3},(_,i)=>'<i class="'+(i>=run.hearts?'lost':'')+'"></i>').join("");$("lives").setAttribute("aria-label",run.hearts+" lives");}
function hit(evt){const r=canvas.getBoundingClientRect(),x=(evt.clientX-r.left)*canvas.width/r.width,y=(evt.clientY-r.top)*canvas.height/r.height;let best=null,dist=C*.50;for(const p of run.paths){for(let i=0;i<p.points.length;i++){const [a,b]=pos(...p.points[i]),[j,k]=pos(...p.points[Math.max(0,i-1)]);const dx=a-j,dy=b-k,t=dx||dy?Math.max(0,Math.min(1,((x-j)*dx+(y-k)*dy)/(dx*dx+dy*dy))):0;const d=Math.hypot(x-j-t*dx,y-k-t*dy);if(d<dist){dist=d;best=p}}}return best}
function choose(id){if(!ready||paused||boundary||anim||run.terminal)return;const path=run.paths.find(p=>p.id===id);if(!path)return;const board=run.board,obstruction=firstBlocker(path,board,run.paths),r=run.step(id);if(!r.accepted)return;idleGlow=null;nextIdleAt=0;beep(r.blocked?155:r.cleared?620:440,r.blocked?.18:.08);selected=-1;anim={path,board,exit:exitGeometry(path,board),obstruction,at:performance.now(),blocked:r.blocked,cleared:r.cleared};if(r.cleared&&!run.terminal)boundary=true;hud();$("status").textContent=r.blocked?"Blocked. "+run.hearts+" lives left":r.cleared?"Puzzle complete.":"Arrow released.";checkpoint.publish(true);cancelAnimationFrame(raf);animate()}
canvas.addEventListener("pointerup",e=>{if(run){const p=hit(e);if(p)choose(p.id)}});
canvas.addEventListener("keydown",e=>{if(!ready||paused||boundary||anim||run.terminal)return;const ids=run.paths.map(p=>p.id);if(["ArrowUp","ArrowLeft","ArrowDown","ArrowRight"].includes(e.key)){e.preventDefault();const index=ids.indexOf(selected),step=["ArrowUp","ArrowLeft"].includes(e.key)?-1:1;selected=ids[(index<0?0:(index+step+ids.length)%ids.length)];draw()}else if(["Enter"," "].includes(e.key)){e.preventDefault();choose(selected)}});
function showBoundary(){boundary=true;$("completionTitle").textContent="PUZZLE "+run.completed+" COMPLETE!";$("award").textContent="+"+run.lastAward+" POINTS";$("bank").textContent=run.score;$("tickets").textContent=window.elfArcadeRewardCount?.(Math.floor(run.score/10))??Math.floor(run.score/10);$("continue").disabled=cashoutPending;$("cashout").disabled=false;$("cashout").textContent=cashoutPending?"RETRY CASH OUT":"CASH OUT";$("message").textContent=cashoutPending?"Cash-out awaiting confirmation.":"";$("boundary").hidden=false;canvas.inert=true;}
$("continue").onclick=()=>{if(!boundary||cashoutPending||run.terminal)return;boundary=false;$("boundary").hidden=true;canvas.inert=false;fit();hud();checkpoint.publish(true);};
$("cashout").onclick=()=>{if(!boundary||run.terminal||run.boardMoves!==0||!run.completed)return;cashoutPending=true;$("continue").disabled=$("cashout").disabled=true;$("cashout").textContent="CASHING OUT";$("message").textContent="Checking your score…";checkpoint.publish(true);parent.postMessage({type:"elf-arcade-boundary-cashout",game},"*")};
function report(){if(reported||!run.terminal)return;reported=true;parent.postMessage({type:"elf-arcade-replay",game,trace:{ticks:run.moves,controls:run.trace}},"*")}
const checkpoint=ElfArcadeReplayCheckpoint.create(game,()=>run&&!run.terminal?{version:1,seed:run.seed,trace:{ticks:run.moves,controls:run.trace},boundary,cashoutPending}:null,async cp=>{if(!ElfArcadeReplayCheckpoint.valid(cp,run.seed,E.MAX_MOVES,n=>n))throw Error("Invalid saved arrow run");run=cp.trace.ticks?E.verify(cp.seed,cp.trace,true).run:new E.ArrowRun(cp.seed);if(run.terminal)throw Error("Saved game already ended");const safe=run.completed>0&&run.boardMoves===0;if((cp.boundary===true||cp.cashoutPending===true)&&!safe)throw Error("Invalid saved boundary");boundary=safe&&(cp.boundary!==false||cp.cashoutPending===true);cashoutPending=boundary&&cp.cashoutPending===true;fit();hud();if(boundary)showBoundary()});
function beep(freq,seconds){if(!window.ElfArcadeSound?.enabled("sfx"))return;try{soundCtx ||= new (window.AudioContext||window.webkitAudioContext)();if(soundCtx.state!=="running")void soundCtx.resume();const o=soundCtx.createOscillator(),g=soundCtx.createGain(),at=soundCtx.currentTime;o.type="square";o.frequency.setValueAtTime(freq,at);g.gain.setValueAtTime(.035,at);g.gain.exponentialRampToValueAtTime(.001,at+seconds);o.connect(g);g.connect(soundCtx.destination);o.start(at);o.stop(at+seconds)}catch{}}
function idleFrame(now){
 const active=ready&&!paused&&!boundary&&!run?.terminal&&!document.hidden&&!motionPreference.matches&&!anim&&!exitEffect&&run.paths.length;
 if(!active){
  const hadGlow=!!idleGlow;idleGlow=null;nextIdleAt=0;
  if(hadGlow&&run&&!anim&&!exitEffect&&!boundary)draw();
  return;
 }
 if(!nextIdleAt)nextIdleAt=now+nextIdleDelay();
 if(idleGlow&&now-idleGlow.at>=IDLE_GLINT_MS){idleGlow=null;draw()}
 if(!idleGlow&&now>=nextIdleAt){
  // Select uniformly from every remaining arrow. No blocker or solver query,
  // no audio or gameplay event, and no preference for an available escape.
  const p=run.paths[Math.floor(Math.random()*run.paths.length)];
  idleGlow={id:p.id,at:now};nextIdleAt=now+nextIdleDelay();lastIdleDraw=now;draw();
 }
 if(idleGlow&&now-lastIdleDraw>=1000/18){lastIdleDraw=now;draw()}
}
motionPreference.addEventListener("change",()=>{idleGlow=null;nextIdleAt=0;if(run&&!anim&&!exitEffect)draw()});
function audioFrame(now){window.ElfArcadeSound?.musicUpdate({active:ready&&!paused&&!boundary&&!run?.terminal,threat:Math.min(1,(run?.stage||0)/8)});idleFrame(now);requestAnimationFrame(audioFrame)}requestAnimationFrame(audioFrame);
window.addEventListener("message",async ev=>{if(ev.source!==parent)return;const d=ev.data;if(d?.type==="elf-arcade-help-pause"||d?.type==="elf-arcade-help-resume"){const isPause=d.type.endsWith("pause"),ok=!isPause||!!run&&!run.terminal&&!anim;if(ok)paused=isPause;parent.postMessage({type:"elf-arcade-help-state",token:d.token,phase:isPause?"pause":"resume",ok},"*");return}if(d?.game!==game)return;if(d.type==="elf-arcade-boundary-cashout-retry"&&cashoutPending){$("cashout").disabled=false;$("cashout").textContent="RETRY CASH OUT";$("message").textContent="Result not confirmed. Retry cash out."}if(d.type!=="elf-arcade-init"||run)return;const c=d.challenge;if(c?.version!==E.VERSION||c.rules!==E.RULES||c.max_ticks!==E.MAX_MOVES)return;run=new E.ArrowRun(c.seed);fit();hud();await checkpoint.init(d.checkpoint);if(!checkpoint.failed){ready=true;canvas.dataset.ready="true";parent.postMessage({type:"elf-arcade-auto-started",game},"*")}});
(window.ElfArcadeReady?.signal({type:"elf-arcade-ready",game})||parent.postMessage({type:"elf-arcade-ready",game},"*"));
})();
