import * as legacyRules from './engine.mjs';
import * as paidRules from './engine-v3.mjs';
import * as rewardRules from './engine-v4.mjs';
let engine=rewardRules;
const canUndo=state=>engine!==legacyRules&&engine.syrupCanUndo(state);
import {paintCanvas,animatedPour} from './glass-art.mjs?v=11-smooth-return';
const {createElfAudio}=(()=>{// Shared, optional, non-blocking Elflympics audio. All files are bundled locally.
const base=new URL("../shared/audio/",location.href);
const preference="elflympics-sound-muted";
function createElfAudio(names,{disabled=false}={}){
 let ctx=null,master=null,muted=false,closed=false;
 // Preferences are owned and migrated by the shared cabinet settings.
 const bytes=new Map(),buffers=new Map(),decoding=new Map(),playing=new Set(),loops=new Map(),wanted=new Map();
 const active=()=>!disabled&&!closed&&!muted&&!document.hidden&&window.ElfArcadeSound?.enabled('sfx')!==false&&!document.documentElement.hasAttribute('data-ea-parent-help');
 const load=name=>{if(bytes.has(name))return bytes.get(name);const p=fetch(new URL(name.endsWith(".wav")?name:name+".ogg",base)).then(r=>{if(!r.ok)throw Error("Sound unavailable");return r.arrayBuffer();}).catch(()=>null);bytes.set(name,p);return p;};
 const prepare=name=>{if(!ctx||closed)return Promise.resolve(null);if(buffers.has(name))return Promise.resolve(buffers.get(name));if(decoding.has(name))return decoding.get(name);const p=load(name).then(b=>b&&!closed?ctx.decodeAudioData(b.slice(0)):null).then(b=>{if(b&&!closed){buffers.set(name,b);syncLoop(name);}return b;}).catch(()=>null);decoding.set(name,p);return p;};
 function stopNode(node){if(!node)return;try{node.stop();}catch{}}
 function playNode(name,{volume=.22,loop=false,duration=.55,offset=0}={}){
  if(!active()||ctx?.state!=="running")return null;
  const buffer=buffers.get(name);if(!buffer)return null;
  try{const node=ctx.createBufferSource(),gain=ctx.createGain();node.buffer=buffer;node.loop=loop;node.connect(gain);gain.connect(master);gain.gain.value=Math.max(0,Math.min(.5,volume));playing.add(node);node.onended=()=>{playing.delete(node);node.disconnect();gain.disconnect();};const begin=Math.min(offset,Math.max(0,buffer.duration-.01));if(loop)node.start(0,begin);else node.start(0,begin,Math.min(duration,buffer.duration-begin));return node;}catch{return null;}
 }
 function syncLoop(name){if(!wanted.has(name)||loops.has(name)||!active())return;const node=playNode(name,{...wanted.get(name),loop:true});if(node)loops.set(name,node);}
 function stop(name){wanted.delete(name);stopNode(loops.get(name));loops.delete(name);}
 function silence(){for(const node of playing)stopNode(node);playing.clear();loops.clear();}
 function unlock(){if(disabled||closed||muted||window.ElfArcadeSound?.enabled('sfx')===false)return;try{if(!ctx){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ctx=new Audio();master=ctx.createGain();master.gain.value=.72;master.connect(ctx.destination);for(const name of names)void prepare(name);}if(ctx.state!=="running")void ctx.resume().then(()=>{for(const name of wanted.keys())syncLoop(name);}).catch(()=>{});else for(const name of wanted.keys())syncLoop(name);}catch{}}
 function toggle(){muted=!muted;try{localStorage.setItem(preference,muted?"1":"0");}catch{}if(muted)silence();else unlock();return muted;}
 function dispose(){closed=true;wanted.clear();silence();if(ctx)void ctx.close().catch(()=>{});}
 window.ElfArcadeSound?.subscribe(({sfx})=>{if(!sfx)silence();});
 if(!disabled){for(const name of names)void load(name);document.addEventListener("pointerdown",unlock,{capture:true,passive:true});document.addEventListener("keydown",unlock,{capture:true,passive:true});document.addEventListener("visibilitychange",()=>{if(document.hidden)silence();else if(active())for(const name of wanted.keys())syncLoop(name);});window.addEventListener("pagehide",dispose,{once:true});}
 return {unlock,muted:()=>muted,toggle,play(name,options){if(!active())return;if(!buffers.has(name)){void prepare(name);return;}playNode(name,options);},loop(name,options){if(disabled||closed)return;wanted.set(name,options||{});void prepare(name);syncLoop(name);},stop,stopAll(){wanted.clear();silence();},dispose};
}

return {createElfAudio};})();
const $ = id => document.getElementById(id);

// The player receives only deterministic boards, never authored proof routes.
const COLORS=[
{id:"ruby",name:"Cranberry red",symbol:"R",light:"#ffaaa7",color:"#f23b52",dark:"#9b163a"},
{id:"pine",name:"Peppermint green",symbol:"G",light:"#b0f3ae",color:"#21c779",dark:"#176f5e"},
{id:"gold",name:"Lemon yellow",symbol:"Y",light:"#fff0a2",color:"#ffda32",dark:"#b57626"},
{id:"frost",name:"Blue raspberry",symbol:"B",light:"#c1f7ff",color:"#2e9cea",dark:"#236bab"},
{id:"berry",name:"Raspberry pink",symbol:"P",light:"#ffd2f3",color:"#ed70c6",dark:"#a5368f"},
{id:"plum",name:"Blackcurrant purple",symbol:"V",light:"#ded1ff",color:"#9164e8",dark:"#5d3d9c"},
{id:"orange",name:"Orange",symbol:"O",light:"#ffd3a0",color:"#ff9137",dark:"#aa4327"},
{id:"mint",name:"Mint turquoise",symbol:"T",light:"#b9ffeb",color:"#25d6d0",dark:"#198781"},
{id:"cocoa",name:"Chocolate brown",symbol:"C",light:"#e9b993",color:"#b97445",dark:"#613b41"},
{id:"lime",name:"Lime green",symbol:"L",light:"#e0ff93",color:"#a5e33b",dark:"#518833"}
];
const audio=createElfAudio(["select","pour-water.wav","error","counter-bell","bell","sweet"]);
let pendingPour=null;
const displayPoints=raw=>window.elfArcadeDisplayPoints?.(raw)??raw;
let seed=0,board=null,total=0,trace=[],selection=null,busy=false,waiting=false,paused=false,ended=false,labels=false,booted=false,noticeTimer=0,transitionTimer=0,boundary=null,cashoutPending=false;
const embedded=window.parent!==window;
// Cosmetic-only effect: a seal is derived from the real solved bottle state.
// Keep effect ages across re-renders so rapid tapping cannot restart the burst.
const sealEffects=new Map(),SEAL_MS=820;
// The 12×9 cork keeps its approved cap silhouette and has a longer tapered insertion stem.
// Draw the front of the real native mouth after the cork: its opaque lip occludes
// the inserted stem, while the tinted glass neck shows only a muted hint below it.
const corkSvg='<svg viewBox="0 0 12 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="#40281e" d="M1 0h10v1h1v4h-2v3H9v1H3V8H2V5H0V1h1z"/><path fill="#d59a55" d="M1 1h10v3H9v4H3V4H1z"/><path fill="#ffe0a0" d="M2 1h8v1H2z"/><path fill="#a46032" d="M9 2h2v2H9v4H7V4h2z"/><path fill="#bd7e42" d="M3 3h2v1H3zm3-1h1v1H6zM4 6h2v1H4z"/><path fill="#b78048" d="M4 8h4v1H4z"/></svg>';
const mouthFrontSvg='<svg viewBox="0 0 32 52" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff3a3" d="M9 3h14v1H9zm0 2h14v1H9z"/><path fill="#c6a442" d="M9 4h14v1H9z"/><path fill="#071326" d="M11 6h1v4h-1zm9 0h1v4h-1z"/><path fill="#122e4e" fill-opacity=".74" d="M12 7h8v3h-8z"/><path fill="#122e4e" fill-opacity=".38" d="M12 6h8v1h-8z"/><path fill="#6cb2d3" d="M12 6h1v4h-1z"/><path fill="#c6a442" d="M19 6h1v4h-1z"/></svg>';
const sparkleSvg='<svg viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="#f6be49" d="M4 0h1v3h1v1h3v1H6v1H5v3H4V6H3V5H0V4h3V3h1z"/><path fill="#fff8d4" d="M4 2h1v2h2v1H5v2H4V5H2V4h2z"/></svg>';
function sealMarkup(isFilled,index){
 if(!isFilled){sealEffects.delete(index);return '';}
 const born=sealEffects.get(index),age=born===undefined?SEAL_MS:Math.max(0,performance.now()-born),active=age<SEAL_MS;
 if(!active)sealEffects.delete(index);
 const style=active?' style="--seal-age:-'+Math.round(age)+'ms"':'';
 const sparkles=active?'<span class="seal-sparkles" aria-hidden="true">'+Array.from({length:8},(_,i)=>'<i class="seal-star seal-star-'+i+'">'+sparkleSvg+'</i>').join('')+'</span>':'';
 return '<span aria-hidden="true" class="bottle-seal'+(active?' sealing':'')+'"'+style+'><span class="seal-cork">'+corkSvg+'</span><span class="seal-mouth-front">'+mouthFrontSvg+'</span>'+sparkles+'</span>';
}
const ready=()=>!paused&&!busy&&!waiting&&!ended&&!!board;
const filled=b=>b.length===4&&b.every(c=>c===b[0]);
function sound(n,opts={}){if(window.ElfArcadeSound?.enabled('sfx')!==false&&!paused)audio.play(n,opts);}
function status(title,copy,retry=false){$("overlay").hidden=false;$("statusTitle").textContent=title;$("statusCopy").textContent=copy;$("retry").hidden=!retry;}
function render(){
 if(!board)return;
 const rack=$("bottles"),n=board.bottles.length,wide=innerWidth>=700&&innerWidth>innerHeight;
 const cols=wide?Math.min(6,Math.ceil(n/2)):n<=6?3:n<=8?4:n===9?3:4;
 const rows=Math.ceil(n/cols);rack.style.setProperty("--cols",cols);rack.style.setProperty("--rows",rows);rack.style.setProperty("--rack-height",Math.min(720,rows*238)+"px");
 const style=getComputedStyle(rack),gap=parseFloat(style.columnGap),cellW=2*((rack.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-(cols*2-1)*gap)/(cols*2))+gap,cellH=(rack.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-(rows-1)*parseFloat(style.rowGap))/rows;
 // In a short landscape cabinet, reserve the cork's descent space above each glass.
 const glassRowHeight=wide&&innerHeight<=480?cellH/1.17:cellH;
 const glassHeight=Math.max(1,Math.floor(Math.min(glassRowHeight,cellW*.98/.61,innerWidth>=800?235:220)));
 rack.style.setProperty("--glass-height",glassHeight+"px");rack.style.setProperty("--glass-width",Math.floor(glassHeight*.61)+"px");
 $("level").textContent=String(board.board).padStart(2,"0");$("score").textContent=String(displayPoints(total));$("pours").textContent=String(board.allowance-board.moves).padStart(2,"0");$("pours").parentElement.classList.toggle("danger",board.allowance-board.moves<=3);$("filled").textContent=board.bottles.filter(filled).length+"/"+board.colours;
 $("undo").hidden=engine===legacyRules;$("undo").disabled=busy||waiting||ended||!canUndo(board);$("undoHint").hidden=!(engine!==legacyRules&&canUndo(board)&&!engine.syrupHasPour(board.bottles));$("controls").dataset.legacy=String(engine===legacyRules);
 const oldFocus=document.activeElement?.dataset?.index;
 rack.innerHTML=board.bottles.map((b,i)=>{const top=b.length?COLORS[b.at(-1)].name:"empty",legal=selection!==null&&engine.syrupCanPour(board.bottles,selection,i),s=b.length?b.map(v=>COLORS[v].name).join(", "):"empty";return '<button class="bottle'+(selection===i?' selected':'')+(legal?' target':'')+(filled(b)?' sealed':'')+'" data-index="'+i+'" data-ea-direct-object="true" type="button" aria-label="Bottle '+(i+1)+': '+s+' (top '+top+')" aria-pressed="'+(selection===i)+'"><canvas aria-hidden="true"></canvas>'+sealMarkup(filled(b),i)+'</button>'}).join("");
 // Correct dimensions come from actual fitted CSS canvas; no stretched bitmap.
 Array.from(rack.children).forEach((el,i)=>{
   const row=Math.floor(i/cols),count=Math.min(cols,n-row*cols),offset=cols-count;
   el.style.gridRow=String(row+1);el.style.gridColumn=(1+offset+2*(i%cols))+" / span 2";
   paintCanvas(el.querySelector("canvas"),board.bottles[i],{colors:COLORS,labels,completed:filled(board.bottles[i])});
 });
 positionShelves();requestAnimationFrame(positionShelves);
 if(oldFocus!==undefined)rack.querySelector('[data-index="'+oldFocus+'"]')?.focus({preventScroll:true});
}
function positionShelves(){
 if(!board)return;const rack=$("bottles"),parent=rack.parentElement,bounds=parent.getBoundingClientRect(),box=rack.getBoundingClientRect(),cols=Number(rack.style.getPropertyValue("--cols")),rows=Number(rack.style.getPropertyValue("--rows"));
 if(!cols||!rows)return;$("shelves").replaceChildren();
 for(let row=0;row<rows;row++){
  const items=Array.from(rack.children).slice(row*cols,(row+1)*cols);if(!items.length)continue;
  const first=items[0],last=items.at(-1),ledge=document.createElement("div"),x=box.left-bounds.left+first.offsetLeft,y=box.top-bounds.top+first.offsetTop+first.offsetHeight*49/52;
  ledge.className="ledge";ledge.style.left=Math.max(0,x-3)+"px";ledge.style.width=Math.min(bounds.width,last.offsetLeft+last.offsetWidth-first.offsetLeft+6)+"px";ledge.style.top=y+"px";$("shelves").append(ledge);
 }
}
document.fonts.ready.then(()=>{if(board&&!busy)render();else positionShelves();});
function announce(message){$("announce").textContent=message;}
function banner(message,ms=600){clearTimeout(noticeTimer);$("stageBanner").textContent=message;$("stageBanner").hidden=false;noticeTimer=setTimeout(()=>$("stageBanner").hidden=true,ms);}
// This stores inputs, not a client-computed board or reward. Rebuild with the
// same seeded rules and authoritative next_board on every re-entry.
const checkpointGame="christmas-potion-sort";
function checkpointState(){
 if(!embedded||!board||ended)return null;
 return {version:1,seed,board:board.board,pours:[...trace.map(p=>p.slice()),...(pendingPour?[pendingPour.slice()]:[])],selection:pendingPour?null:selection,labels,...(boundary?{boundary:true,cashoutPending}: {})};
}
function publishCheckpoint(){const checkpoint=checkpointState();if(checkpoint&&booted)parent.postMessage({type:"elf-arcade-run-checkpoint",game:checkpointGame,checkpoint},"*");}
function restoreBoard(saved){
 if(!saved||saved.version!==1||saved.seed!==seed||saved.board!==board.board||!Array.isArray(saved.pours)||saved.pours.length>board.allowance||saved.pours.length>50)return false;
 let next=engine.makeSyrupBoard(seed,board.board),accepted=[];
 for(const p of saved.pours){
  if(!Array.isArray(p))return false;
  const result=p.length===1&&p[0]==="undo"&&engine!==legacyRules?engine.syrupUndo(next):p.length===2?engine.syrupPour(next,p[0],p[1]):null;
  if(!result)return false;next=result;accepted.push(p.slice());
 }
 board=next;trace=accepted;selection=!next.terminal&&Number.isInteger(saved.selection)&&saved.selection>=0&&saved.selection<next.bottles.length&&next.bottles[saved.selection].length?saved.selection:null;
 waiting=!!next.terminal;render();return true;
}
function startBoard(index){
 boundary=null;cashoutPending=false;$("syrupBoundary").hidden=true;board=engine.makeSyrupBoard(seed,index);sealEffects.clear();trace=[];pendingPour=null;selection=null;waiting=busy=ended=false;$("overlay").hidden=true;$("stageBanner").hidden=true;render();announce("Level "+index+", "+board.colours+" syrup colours, "+board.allowance+" pours.");publishCheckpoint();
}
function sendProof(){
 if(!board?.terminal||!waiting)return;
 status(board.terminal==="cleared"?"LEVEL CLEARED":"RUN COMPLETE",board.terminal==="cleared"?"Saving your points…":board.terminal==="deadlock"?"No legal pours remain. Saving your completed levels…":"No pours left. Saving your completed levels…");
 if(embedded)parent.postMessage({type:"elf-arcade-syrup-board",game:"christmas-potion-sort",trace:{board:board.board,pours:trace.map(p=>p.slice())}},"*");
 else localReceipt();
}
function localReceipt(){if(board.terminal==="cleared"){total+=board.points;advance(board.board+1,board.points);}else {ended=true;waiting=false;status("GAME COMPLETE","Score "+displayPoints(total)+" points. "+Math.floor(displayPoints(total)/10)+" Tickets.");}}
// A cleared board has already been committed by the ledger. Do not create
// the next board until the human expressly chooses Continue.
function advance(next,points,pending=false){
 waiting=true;busy=false;boundary={next,points};cashoutPending=pending;
 $("score").textContent=String(displayPoints(total));$("overlay").hidden=true;$("stageBanner").hidden=true;
 $("boundaryTitle").textContent="LEVEL "+board.board+" COMPLETE!";
 $("boundaryAward").textContent="+"+(displayPoints(total)-displayPoints(total-points))+" POINTS";
 $("boundaryScore").textContent=String(displayPoints(total));$("boundaryTickets").textContent=String(window.elfArcadeRewardCount?.(Math.floor(displayPoints(total)/10))??Math.floor(displayPoints(total)/10));
 $("boundaryContinue").disabled=pending;$("boundaryCashout").disabled=false;
 $("boundaryCashout").textContent=pending?"RETRY CASH OUT":"CASH OUT";
 $("boundaryStatus").textContent=pending?"Cash-out awaiting confirmation.":"";
 $("syrupBoundary").hidden=false;
 announce("Level "+board.board+" complete. "+(displayPoints(total)-displayPoints(total-points))+" points. Total "+displayPoints(total)+".");publishCheckpoint();
}
function restoreBoundary(saved,next){
 // An older checkpoint may contain the just-cleared board, even if the
 // receipt arrived before its boundary flag could save. Only authoritative
 // next_board plus a locally verified completed trace identifies a boundary.
 if(!saved||saved.board!==next-1||next<=1)return false;
 board=engine.makeSyrupBoard(seed,next-1);
 if(!restoreBoard(saved)||board.terminal!=="cleared"){startBoard(next);return false}
 advance(next,board.points,saved.cashoutPending===true);return true;
}
$("boundaryContinue").addEventListener("click",()=>{if(!boundary||cashoutPending||ended)return;startBoard(boundary.next);});
$("boundaryCashout").addEventListener("click",()=>{
 if(!boundary||ended||$("boundaryCashout").disabled)return;
 cashoutPending=true;$("boundaryContinue").disabled=true;$("boundaryCashout").disabled=true;
 $("boundaryCashout").textContent="CASHING OUT";$("boundaryStatus").textContent="Checking your score…";publishCheckpoint();
 if(embedded)parent.postMessage({type:"elf-arcade-boundary-cashout",game:checkpointGame},"*");
 else{ended=true;waiting=false;$("syrupBoundary").hidden=true;status("GAME COMPLETE","Score "+displayPoints(total)+" points. "+Math.floor(displayPoints(total)/10)+" Tickets.");}
});
function choose(index){
 if(!ready()||!Number.isInteger(index)||index<0||index>=board.bottles.length)return;
 if(selection===null){if(!board.bottles[index].length){sound("error",{volume:.16,duration:.18});announce("Select a bottle containing syrup.");return;}selection=index;sound("select",{volume:.16,duration:.18});render();publishCheckpoint();return;}
 if(selection===index){selection=null;render();publishCheckpoint();return;}
 const from=selection,result=engine.syrupPour(board,from,index);
 if(!result){if(board.bottles[index].length){selection=index;sound("select",{volume:.12,duration:.18});render();publishCheckpoint();}else sound("error",{volume:.16,duration:.18});announce("Only pour into an empty bottle or matching colour with room.");return;}

 applyAnimation(result,from,index,[from,index]);
}
function applyAnimation(result,from,to,action){
 const source=$("bottles").querySelector('[data-index="'+from+'"]'),destination=$("bottles").querySelector('[data-index="'+to+'"]'),prior=board.bottles,completed=action.length===2&&filled(result.bottles[to])&&!filled(prior[to]);
 selection=null;pendingPour=action.slice();busy=true;publishCheckpoint();$("undo").disabled=true;$("undoHint").hidden=true;
 animatedPour({scene:$("scene"),overlay:$("pourCanvas"),source,target:destination,fromLayers:prior[from],toLayers:prior[to],moved:result.moved,color:result.color,colors:COLORS,labels,completedTarget:completed,onFlowComplete:()=>{if(completed){sealEffects.set(to,performance.now());destination.classList.add("sealed");destination.insertAdjacentHTML("beforeend",sealMarkup(true,to));}},onFlow:()=>sound("pour-water.wav",{volume:.30,duration:.68,offset:.7}),onFinish:()=>{
   board=result;trace.push(action);pendingPour=null;busy=false;publishCheckpoint();if(completed&&!sealEffects.has(to))sealEffects.set(to,performance.now());render();
   if(action.length===1)announce("Last pour reversed. One pour used.");
   if(completed)sound("bell",{volume:.11,duration:.24});
   if(board.terminal){waiting=true;if(board.terminal==="cleared")sound("counter-bell",{volume:.14,duration:.46});else sound("error",{volume:.18,duration:.45});sendProof();}
 }});
}
function undo(){
 if(!ready()||!canUndo(board))return;
 const result=engine.syrupUndo(board);
 if(!result)return;
 sound("select",{volume:.16,duration:.18});applyAnimation(result,result.from,result.to,["undo"]);
}
$("undo").addEventListener("click",undo);

$("bottles").addEventListener("click",e=>{const el=e.target.closest("[data-index]");if(el)choose(Number(el.dataset.index));});

$("retry").addEventListener("click",()=>{if(waiting&&board?.terminal)sendProof();});
document.addEventListener("keydown",e=>{if(boundary)return;if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key.toLowerCase()==="u"){e.preventDefault();undo();return;}const keys="1234567890-=",i=keys.indexOf(e.key);if(i>=0&&e.key.length===1){e.preventDefault();choose(i);}else if(e.key==="Escape"&&ready()){selection=null;render();publishCheckpoint();}});
window.addEventListener("resize",()=>{if(board&&!busy)render();});
window.elfArcadeActionAudioEnabled=()=>ready();
window.elfArcadeHelpPause=(on)=>{if(on){if(busy||waiting&&!boundary||ended||cashoutPending)return false;paused=true;audio.stopAll();return true;}paused=false;return true;};
window.addEventListener("message",e=>{
 if(!embedded||e.source!==parent||!e.data||typeof e.data!=="object")return;const d=e.data;
 if(d.type==="elf-arcade-init"&&d.game==="christmas-potion-sort"&&!booted){const c=d.challenge,st=d.state;engine=[legacyRules,paidRules,rewardRules].find(e=>e.VERSION===c?.version&&e.RULES===c?.rules);if(!engine)return;labels=d.syrupSymbols===true;if(c?.version!==engine.VERSION||c.rules!==engine.RULES||!Number.isSafeInteger(c.seed)||c.seed<0||c.seed>0xffffffff||c.max_pours!==50)return;
  seed=c.seed;total=Number.isSafeInteger(st?.score)&&st.score>=0?st.score:0;const next=Number.isSafeInteger(st?.next_board)&&st.next_board>=1?st.next_board:1;startBoard(next);booted=true;if(!restoreBoundary(d.checkpoint,next))restoreBoard(d.checkpoint);publishCheckpoint();if(waiting&&!boundary)sendProof();parent.postMessage({type:"elf-arcade-auto-started",game:"christmas-potion-sort"},"*");}
 if(d.type==="elf-arcade-syrup-symbols"&&d.game===checkpointGame&&typeof d.enabled==="boolean"){labels=d.enabled;if(!busy)render();publishCheckpoint();announce(labels?"Colour letters on":"Colour letters off");}
 if(d.type==="elf-arcade-boundary-cashout-retry"&&d.game===checkpointGame&&boundary&&cashoutPending){$("boundaryCashout").disabled=false;$("boundaryCashout").textContent="RETRY CASH OUT";$("boundaryStatus").textContent="Result not confirmed. Retry cash out.";}
 if(d.type==="elf-arcade-resume-checkpoint"&&d.game===checkpointGame&&booted&&!busy&&!waiting&&trace.length===0){if(restoreBoard(d.checkpoint)){publishCheckpoint();if(waiting)sendProof();}}
 if(d.type==="elf-arcade-checkpoint-flush"&&d.game===checkpointGame){publishCheckpoint();parent.postMessage({type:"elf-arcade-checkpoint-ack",game:checkpointGame,token:d.token},"*");}
 if(d.type==="elf-arcade-syrup-board-receipt"&&waiting&&!boundary&&board?.terminal&&d.board===board.board){
  if(d.status==="active"&&board.terminal==="cleared"&&d.state?.next_board===board.board+1&&Number.isSafeInteger(d.state.score)&&d.state.score>=total){const points=d.state.score-total;total=d.state.score;advance(d.state.next_board,points);}
  else if(d.status==="finished"){ended=true;waiting=false;$("score").textContent=String(displayPoints(d.state?.score??total));status("RUN COMPLETE","Your completed levels have been saved.");}
 }
 if(d.type==="elf-arcade-syrup-board-error"&&waiting&&board?.terminal&&d.board===board.board){status("RESULT PENDING",d.message||"Could not save this level. Retry.",d.retryable!==false);}
});
if(embedded)(window.ElfArcadeReady?.signal({type:"elf-arcade-ready",game:"christmas-potion-sort"})||parent.postMessage({type:"elf-arcade-ready",game:"christmas-potion-sort"},"*"));else{startBoard(1);booted=true;}
setInterval(()=>window.ElfArcadeSound?.musicUpdate({active:booted&&!paused&&!waiting&&!ended&&!boundary&&!!board,threat:Math.min(1,(board?.board||1)/18)}),150);
document.addEventListener("visibilitychange",()=>{if(document.hidden)publishCheckpoint();});
window.addEventListener("pagehide",()=>{publishCheckpoint();clearTimeout(noticeTimer);clearTimeout(transitionTimer);audio.stopAll();});
