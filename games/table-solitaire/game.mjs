import {previewLoad,previewSave,previewReady} from "../shared/workshop-preview-storage.mjs";
import {deal,copy,validate,key,cardName,rank,suit,red,getRun,canMove,move,draw,won,progress,hint,allExposed} from './engine.mjs';
import {face,back,emblem} from './cards.mjs';
const $=id=>document.getElementById(id),board=$('board'),status=$('status'),STORE='elfington-solitaire-preview-v1';
import {SEEDS} from './deals.mjs';
import {TRACE_LIMIT,validChallenge,encodeMove,replay} from './ranked-proof.mjs';
const ranked=window.parent!==window&&new URLSearchParams(location.search).get('arcade')==='ranked';
let ready=!ranked,rankedChallenge=null,trace=[],checkpoint=null,finishSent=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let state=deal(SEEDS[0]),history=[],order=1,selected=null,drag=null,hintMove=null,winTimer=0,collecting=false,storageOK=true;
if(!ranked){const loaded=await previewLoad(()=>localStorage.getItem(STORE));storageOK=loaded.ok;
try{const saved=JSON.parse(loaded.value);if(saved?.version===1&&validate(saved.state)&&Number.isSafeInteger(saved.order)&&saved.order>0){state=saved.state;order=saved.order;history=Array.isArray(saved.history)?saved.history.filter(validate).slice(-120):[];}}catch{storageOK=false;}}
const nodes=new Map(),slots=new Map(),labels=new Map(),pos=new Map(),faceCache=Array.from({length:52},(_,c)=>face(c));
let lastTap=null,layoutInfo,resizePending=false;
function say(s,alert=false){status.textContent=s;status.classList.toggle('alert',alert);}
function save(){if(ranked){checkpoint?.record(true);$('saved').textContent='Your game saves when you leave';return;}previewSave(JSON.stringify({version:1,state,history,order}),value=>localStorage.setItem(STORE,value),ok=>{storageOK=ok;$('saved').textContent=ok?'Progress saved on this device':'Progress is not saved on this device';});}
function clearSelection(){selected=null;hintMove=null;lastTap=null;}
function animate(el,frames,options){if(reduced.matches||!el.animate)return null;return el.animate(frames,options);}
function ensureSlot(k,label,html,classes,where){let el=slots.get(k);if(!el){el=document.createElement('button');el.type='button';el.dataset.slot=k;el.className='slot '+classes;el.innerHTML=html;el.setAttribute('aria-label',label);board.append(el);slots.set(k,el);}position(el,where.x,where.y);return el;}
function position(el,x,y,z=0){el.style.setProperty('--x',x+'px');el.style.setProperty('--y',y+'px');el.style.setProperty('--z',z);}
function markLabel(k,text,x){let e=labels.get(k);if(!e){e=document.createElement('span');e.className='pile-label';e.textContent=text;labels.set(k,e);board.append(e);}e.style.setProperty('--x',x+'px');}
function setCardArt(el,c,up,flip){
 const current=el.querySelector('.rotator');
 const html=up?faceCache[c]:back;
 if(el.dataset.up===String(up)&&current&&!flip)return;
 el.dataset.up=String(up);el.innerHTML=flip&&up&&!reduced.matches?`<span class="rotator flip-art"><span class="front-art">${html}</span><span class="back-art">${back}</span></span>`:`<span class="rotator">${html}</span>`;
 if(flip&&up&&!reduced.matches){animate(el.firstElementChild,[{transform:'rotateY(180deg)'},{transform:'rotateY(0deg)'}],{duration:270,easing:'cubic-bezier(.25,.5,.35,1)',fill:'none'});}
}
function layout(){
 const bw=board.clientWidth||300,pad=bw<350?7:12,gap=Math.max(3,Math.min(10,bw*.009));
 let cw=(bw-2*pad-6*gap)/7,ch=cw*98/72;
 const vh=window.innerHeight, app=$('app'),header=app.querySelector('.top').offsetHeight+app.querySelector('.scorebar').offsetHeight+app.querySelector('nav').offsetHeight+status.offsetHeight+app.querySelector('footer').offsetHeight;
 // In landscape, allow scrolling rather than shrinking cards to illegibility.
 if(bw>520&&vh<650){cw=Math.min(cw,Math.max(46,(vh-180)/3.65));ch=cw*98/72;}
 const start=(bw-cw*7-gap*6)/2, x=i=>start+i*(cw+gap),topY=bw<350?18:23,tableY=topY+ch+(bw<350?19:27);
 let free=Math.max(280,vh-header-(bw<350?86:113));
 // Reduce exposed-pile spacing only if needed, preserving readable rank and suit.
 let up=Math.max(13,cw*.38),down=Math.max(7,cw*.19);
 const maxHeight=()=>Math.max(0,...state.tableau.map(p=>p.slice(0,-1).reduce((n,c)=>n+(c.up?up:down),0)));
 const available=free-tableY-ch-pad;
 if(maxHeight()>available){let scale=Math.max(0,available/maxHeight());up=Math.max(13,up*scale);down=Math.max(7,down*scale);}
 const minimum=tableY+maxHeight()+ch+pad, height=Math.max(minimum,free);
 board.style.height=height+'px'; board.style.setProperty('--cw',cw+'px');board.style.setProperty('--ch',ch+'px');
 layoutInfo={cw,ch,pad,gap,x,topY,tableY,up,down,height};return layoutInfo;
}
function descriptor(){
 const {x,topY,tableY,up,down}=layoutInfo,arr=[];
 if(state.stock.length)arr.push({c:state.stock.at(-1),up:false,kind:'stock',x:x(0),y:topY,z:4});
 if(state.waste.length)arr.push({c:state.waste.at(-1),up:true,kind:'waste',x:x(1),y:topY,z:5});
 state.foundations.forEach((p,col)=>{if(p.length)arr.push({c:p.at(-1),up:true,kind:'foundation',col,x:x(col+3),y:topY,z:6});});
 state.tableau.forEach((p,col)=>{let y=tableY;p.forEach((v,index)=>{arr.push({...v,kind:'tableau',col,index,x:x(col),y,z:10+index});y+=v.up?up:down;});});
 return arr;
}
function slotMarkup(){
 const {x,topY,tableY}=layoutInfo;
 const stock=ensureSlot('stock',state.stock.length?'Draw from stock':'Turn waste back over','<b>↻</b><span>Turn over</span>','stock',{x:x(0),y:topY});
 stock.disabled=!state.waste.length&&!state.stock.length;stock.querySelector('span').textContent=state.stock.length||state.waste.length?'Turn over':'Empty';stock.setAttribute('aria-label',state.stock.length?'Draw card':state.waste.length?'Turn waste back over':'Stock empty');
 ensureSlot('waste','Waste pile','<span class="empty-mark">—</span>','',{x:x(1),y:topY});
 markLabel('stock','Stock',x(0));markLabel('waste','Waste',x(1));
 for(let col=0;col<4;col++){const f=ensureSlot('f'+col,'Foundation '+['Clubs','Diamonds','Spades','Hearts'][col],`<svg viewBox="0 0 20 20">${emblem(col)}</svg>`,'foundation',{x:x(col+3),y:topY});f.setAttribute('aria-label','Foundation '+['Clubs','Diamonds','Spades','Hearts'][col]+', '+state.foundations[col].length+' cards');}
 markLabel('foundation','Foundations',x(4)+(layoutInfo.cw+layoutInfo.gap)/2);
 for(let col=0;col<7;col++)ensureSlot('t'+col,'Empty tableau column '+(col+1),'<span class="empty-mark">K</span>','tableau',{x:x(col),y:tableY});
}
function sourceOf(d){return d.kind==='waste'?{kind:'waste'}:d.kind==='foundation'?{kind:'foundation',col:d.col}:d.kind==='tableau'?{kind:'tableau',col:d.col,index:d.index}:null;}
function targetOf(k){if(k?.startsWith('t'))return{kind:'tableau',col:Number(k.slice(1))};if(k?.startsWith('f'))return{kind:'foundation',col:Number(k.slice(1))};return null;}
function idOfTarget(t){return t?.kind==='foundation'?'f'+t.col:t?.kind==='tableau'?'t'+t.col:null;}
function fromKey(d){return d.kind==='foundation'?'f'+d.col:d.kind==='tableau'?'t'+d.col:null;}
function render({motion=true,dealMotion=false,flipped=[],oldPositions=null}={}){
 const previous=oldPositions||new Map(pos);layout();slotMarkup();
 const ds=descriptor(),keep=new Set(ds.map(d=>d.c));for(const [c,el] of nodes)if(!keep.has(c)){el.remove();nodes.delete(c);}
 pos.clear();
 const cw=layoutInfo.cw;
 for(const d of ds){
  let el=nodes.get(d.c),fresh=!el;
  if(!el){el=document.createElement('button');el.type='button';el.className='card';el.dataset.card=d.c;board.append(el);nodes.set(d.c,el);}
  for(const a of el.getAnimations?.()||[])a.cancel();
  el.className='card '+(d.up?'up':'blocked');
  const interactive=d.kind==='stock'||(d.up&&getRun(state,sourceOf(d)).length>0);
  el.setAttribute('aria-label',d.kind==='stock'?'Draw card, '+state.stock.length+' remaining':d.up?cardName(d.c)+(d.kind==='tableau'?', column '+(d.col+1):d.kind==='foundation'?', foundation':' in waste'):'Face down card');
  el.setAttribute('aria-disabled',String(!interactive));el.tabIndex=interactive?0:-1;
  setCardArt(el,d.c,d.up,motion&&flipped.includes(d.c));
  el.querySelector('.count-badge')?.remove();
  if(d.kind==='stock'){const badge=document.createElement('span');badge.className='count-badge';badge.textContent=state.stock.length;el.append(badge);}
  position(el,d.x,d.y,d.z);pos.set(d.c,d);
  if(motion){
   const prev=previous.get(d.c);
   if(dealMotion&&d.kind==='tableau'){
    animate(el,[{transform:`translate3d(${layoutInfo.x(0)}px,${layoutInfo.topY}px,0) scale(.96)`,opacity:.25},{transform:`translate3d(${d.x}px,${d.y}px,0) scale(1)`,opacity:1}],{duration:280,delay:(d.index*7-d.index*(d.index-1)/2+d.col-d.index)*18,easing:'cubic-bezier(.2,.76,.3,1)',fill:'backwards'});
   }else if(prev&&(Math.abs(prev.x-d.x)>1||Math.abs(prev.y-d.y)>1)){
    // Moved cards take a brief, elevated path across the felt.
    const anim=animate(el,[{transform:`translate3d(${prev.x}px,${prev.y}px,0) scale(1.025)`,zIndex:100},{transform:`translate3d(${d.x}px,${d.y}px,0) scale(1)`,zIndex:100}],{duration:185,easing:'cubic-bezier(.2,.7,.3,1)'});
    if(anim)el.style.willChange='transform';anim?.finished.then(()=>{el.style.willChange='auto';}).catch(()=>{el.style.willChange='auto';});
   }else if(fresh&&d.kind==='waste'){
    animate(el,[{transform:`translate3d(${layoutInfo.x(0)}px,${layoutInfo.topY}px,0)`},{transform:`translate3d(${d.x}px,${d.y}px,0)`}],{duration:190,easing:'ease-out'});
   }
  }
 }
 $('moves').textContent=state.moves;$('foundations').textContent=progress(state)+' / 52';$('progress').style.width=progress(state)/52*100+'%';$('deal').textContent=ranked?'—':order;
 $('undo').disabled=!ready||!history.length||collecting||ranked&&won(state);$('hint').disabled=!ready||won(state);$('collect').hidden=!allExposed(state)||won(state);$('collect').disabled=collecting;
 paintSelection();
}
function paintSelection(){
 const run=getRun(state,selected),hintCards=hintMove?.from?getRun(state,hintMove.from):[];
 for(const [c,el] of nodes){el.classList.toggle('selected',run.includes(c));el.classList.toggle('hint',hintCards.includes(c)||Boolean(hintMove?.draw&&pos.get(c)?.kind==='stock'));el.setAttribute('aria-pressed',String(run.includes(c)));}
 for(const [k,el] of slots){el.classList.toggle('hint',hintMove?.draw?k==='stock':idOfTarget(hintMove?.to)===k);el.classList.toggle('drop',!!selected&&canMove(state,selected,targetOf(k))); }
}
function advance(result,msg,action){
 if(!result||!ready)return false;
 if(ranked){if(!action||trace.length>=TRACE_LIMIT){say('This deal reached the safe move limit. Return to the Arcade to start another.',true);return false;}trace.push(action);}
 history.push(copy(state));if(history.length>120)history.shift();state=result.state;clearSelection();save();
 render({flipped:result.flipped||[]});say(msg);
 if(won(state)){collecting=false;celebrateWin();}
 return true;
}
function celebrateWin(){
 clearTimeout(winTimer);board.querySelectorAll('.win-flight').forEach(e=>e.remove());
 if(!reduced.matches){
  const l=layoutInfo;
  for(let i=0;i<16;i++){
   const el=document.createElement('span');el.className='win-flight';el.innerHTML=faceCache[(i%4)*13+9+Math.floor(i/4)];board.append(el);
   const start=l.x(3+i%4),end=l.pad+(l.height-l.ch-l.pad)*(.54+(i%4)*.09),target=l.x((i*3)%7),rot=(i%2?1:-1)*(10+i*3);
   const a=animate(el,[{transform:`translate3d(${start}px,${l.topY}px,0) rotate(0deg)`,opacity:0},{transform:`translate3d(${(start+target)/2}px,${l.topY+l.ch*.5}px,0) rotate(${rot/2}deg)`,opacity:1,offset:.25},{transform:`translate3d(${target}px,${end}px,0) rotate(${rot}deg)`,opacity:1,offset:.8},{transform:`translate3d(${target}px,${end+10}px,0) rotate(${rot}deg)`,opacity:0}],{duration:700,delay:i*31,easing:'cubic-bezier(.18,.65,.35,1)',fill:'both'});
   a?.finished.then(()=>el.remove()).catch(()=>el.remove());
  }
 }
 winTimer=setTimeout(()=>{if(won(state)){if(ranked)reportFinish();else if(!$('winDialog').open){$('winMoves').textContent=state.moves+' moves';$('winDialog').showModal();}}},reduced.matches?0:1200);
}
function reportFinish(){if(!ranked||!ready||finishSent||!won(state))return;finishSent=true;checkpoint?.record(true);say('All 52 cards placed. Checking your result…');window.parent.postMessage({type:'elf-arcade-finish',game:'solitaire',trace:trace.map(a=>a.slice())},'*');}
function drawCard(){if(!ready||collecting||won(state))return;const r=draw(state);if(!r){say('No cards left to draw.',true);return;}advance(r,r.recycled?'Stock turned over.':'Card drawn.',['d']);}
function perform(from,to,oldPositions=null){if(!ready||collecting||!canMove(state,from,to))return false;if(oldPositions)for(const [c,p] of oldPositions)pos.set(c,p);const r=move(state,from,to),n=r.run.length;return advance(r,to.kind==='foundation'?cardName(r.run[0])+' placed in its foundation.':n===1?cardName(r.run[0])+' moved.':n+' cards moved.',encodeMove(from,to));}
function selectSource(src){selected=src;hintMove=null;const r=getRun(state,src);say(r.length>1?r.length+' cards selected. Choose a destination.':cardName(r[0])+' selected. Choose a destination.');paintSelection();}
function tapCard(c){
 const d=pos.get(c);if(!ready||!d||collecting||won(state))return;
 if(d.kind==='stock'){drawCard();return;}
 if(!d.up)return;
 const src=sourceOf(d),target=targetOf(fromKey(d)),r=getRun(state,src);if(!r.length)return;
 const same=selected&&getRun(state,selected)[0]===c;
 if(same){
  if(lastTap?.c===c&&performance.now()-lastTap.time<500&&perform(src,{kind:'foundation',col:suit(c)}))return;
  clearSelection();say('Selection cleared.');paintSelection();return;
 }
 if(selected&&target&&perform(selected,target))return;
 selectSource(src);lastTap={c,time:performance.now()};
}
function tapSlot(k){if(k==='stock'){drawCard();return;}if(selected){if(!perform(selected,targetOf(k))){say('That card cannot be placed there.',true);paintSelection();}}}
function dropTarget(clientX,clientY){
 const rect=board.getBoundingClientRect(),{x,cw,ch,topY,tableY,height,gap}=layoutInfo,px=clientX-rect.left,py=clientY-rect.top;
 const col=Math.floor((px-x(0)+gap/2)/(cw+gap));if(col<0||col>6||py<topY-10)return null;
 if(py<=topY+ch+10&&col>=3)return{kind:'foundation',col:col-3};
 if(py>=tableY-8&&py<=height)return{kind:'tableau',col};
 return null;
}
function restoreDrag(d){for(const c of d.cards||[]){const el=nodes.get(c),p=pos.get(c);if(el&&p){el.classList.remove('dragging');position(el,p.x,p.y,p.z);}}}
board.addEventListener('pointerdown',e=>{
 if(!ready||e.button!==0||drag||collecting||won(state))return;
 const card=e.target.closest('.card'),slot=e.target.closest('.slot');
 if(!card&&!slot)return;
 const id=card?Number(card.dataset.card):null,d=id!==null?pos.get(id):null,src=d?.up?sourceOf(d):null,cards=getRun(state,src);
 drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,card:id,slot:slot?.dataset.slot,src,cards,moved:false};
 board.setPointerCapture?.(e.pointerId);e.preventDefault();
});
board.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId||!drag.cards.length)return;
 const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
 if(!drag.moved&&Math.hypot(dx,dy)<6)return;
 if(!drag.moved){drag.moved=true;selected=drag.src;hintMove=null;paintSelection();}
 for(const c of drag.cards){const p=pos.get(c),el=nodes.get(c);el.classList.add('dragging');position(el,p.x+dx,p.y+dy,p.z);}
 drag.dx=dx;drag.dy=dy;e.preventDefault();
});
board.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;board.releasePointerCapture?.(e.pointerId);
 if(d.moved){const old=new Map(d.cards.map(c=>{const p=pos.get(c);return[c,{...p,x:p.x+d.dx,y:p.y+d.dy}];}));restoreDrag(d);const t=dropTarget(e.clientX,e.clientY);
  if(!perform(d.src,t,old)){say('That card cannot be placed there.',true);for(const [c,p] of old){const end=pos.get(c),el=nodes.get(c);if(el&&end)animate(el,[{transform:`translate3d(${p.x}px,${p.y}px,0)`},{transform:`translate3d(${end.x}px,${end.y}px,0)`}],{duration:155,easing:'ease-out'});}paintSelection();}
 }else if(d.card!==null)tapCard(d.card);else tapSlot(d.slot);
 e.preventDefault();
});
const cancelDrag=e=>{if(drag&&drag.id===e.pointerId){restoreDrag(drag);drag=null;clearSelection();paintSelection();}};
board.addEventListener('pointercancel',cancelDrag);board.addEventListener('lostpointercapture',cancelDrag);
board.addEventListener('click',e=>{if(e.detail!==0)return;const card=e.target.closest('.card'),slot=e.target.closest('.slot');if(card)tapCard(Number(card.dataset.card));else if(slot)tapSlot(slot.dataset.slot);});
$('undo').onclick=()=>{if(!ready||!history.length||collecting||ranked&&won(state))return;if(ranked){if(trace.length>=TRACE_LIMIT){say('Return to the Arcade to start another deal.',true);return;}trace.push(['u']);}clearTimeout(winTimer);board.querySelectorAll('.win-flight').forEach(e=>e.remove());state=history.pop();clearSelection();save();render();say('Last move undone.');};
$('hint').onclick=()=>{if(!ready||collecting||won(state))return;clearSelection();hintMove=hint(state);if(!hintMove){say(ranked?'No move found. Undo, or return to the Arcade for a new deal.':'No move found. Undo or start a new deal.',true);paintSelection();return;}if(hintMove.draw){say(state.stock.length?'Draw a card from the stock.':'Turn over the waste pile.');}else{const [c]=getRun(state,hintMove.from);say(hintMove.to.kind==='foundation'?'Move '+cardName(c)+' to its foundation.':'Move '+cardName(c)+' to column '+(hintMove.to.col+1)+'.');}paintSelection();};
$('collect').onclick=async()=>{if(!ready||!allExposed(state)||collecting||won(state))return;collecting=true;$('collect').disabled=true;$('undo').disabled=true;while(!won(state)&&collecting){let found=false;for(let col=0;col<7;col++){const p=state.tableau[col];if(!p.length)continue;const src={kind:'tableau',col,index:p.length-1},target={kind:'foundation',col:suit(p.at(-1).c)};if(canMove(state,src,target)){found=advance(move(state,src,target),'Collecting the foundations…',encodeMove(src,target));break;}}if(!found)break;await new Promise(r=>setTimeout(r,reduced.matches?0:125));}collecting=false;render({motion:false});if(!won(state))say('Choose the remaining moves.');};
function nextSeed(){const current=SEEDS.indexOf(state.seed);return SEEDS[(current+1+SEEDS.length)%SEEDS.length];}
function newGame(){if(ranked)return;clearTimeout(winTimer);board.querySelectorAll('.win-flight').forEach(e=>e.remove());collecting=false;state=deal(nextSeed());history=[];order++;clearSelection();save();render({dealMotion:true});say('Build each suit from Ace to King.');}
$('new').onclick=()=>{if(collecting)return;if(state.moves&&!won(state))$('newDialog').showModal();else newGame();};
$('confirmNew').onclick=()=>{$('newDialog').close();newGame();};
$('winNew').onclick=()=>{$('winDialog').close();newGame();};
$('help').onclick=()=>{$('helpDialog').showModal();};
document.querySelectorAll('[data-close]').forEach(el=>el.onclick=()=>$(el.dataset.close).close());
addEventListener('resize',()=>{if(!ready||resizePending)return;resizePending=true;requestAnimationFrame(()=>{resizePending=false;if(drag){restoreDrag(drag);drag=null;}render({motion:false});});});
if(ranked){
 $('new').hidden=true;$('hint').disabled=true;$('undo').disabled=true;$('collect').hidden=true;$('saved').textContent='Loading your deal…';say('Loading your deal…');board.setAttribute('aria-busy','true');
 const clock=window.ElfArcadeTableCheckpoint?.createClock(()=>ready&&!won(state)&&!$('helpDialog').open);
 checkpoint=window.ElfArcadeTableCheckpoint?.create('solitaire',{
  capture:()=>({trace:trace.map(a=>a.slice())}),elapsed:()=>clock?.elapsed()||0,
  restore:cp=>{const restored=replay(rankedChallenge,cp.trace);if(!restored)return false;state=restored.state;history=restored.history;trace=cp.trace.map(a=>a.slice());clock?.set(cp.elapsed_ms);return true;}
 });
 window.addEventListener('message',e=>{
  const m=e.data;if(e.source!==window.parent||m?.type!=='elf-arcade-init'||m.game!=='solitaire'||ready)return;
  if(!validChallenge(m.challenge)||!checkpoint){say('This deal could not be loaded. Return to the Arcade and retry.',true);return;}
  rankedChallenge=m.challenge;state=deal(rankedChallenge.seed,rankedChallenge.suit_map);history=[];trace=[];
  ready=true;if(!checkpoint.initialize(m.checkpoint)){ready=false;say('Your saved deal could not be verified. Return to the Arcade and retry.',true);return;}
  board.removeAttribute('aria-busy');render({dealMotion:trace.length===0});save();
  if(won(state))reportFinish();else say('Build each suit from Ace to King.');
 });
 window.ElfArcadeReady?.signal({type:'elf-arcade-ready',game:'solitaire'})||window.parent.postMessage({type:'elf-arcade-ready',game:'solitaire'},'*');
}else{render({dealMotion:state.moves===0});save();}
// Read-only local simulation snapshot, no ability to mutate or settle rewards.
Object.defineProperty(window,'SolitairePreview',{value:Object.freeze({snapshot:()=>copy(state),layout:()=>({cardWidth:layoutInfo.cw,cardHeight:layoutInfo.ch,height:layoutInfo.height}),saved:()=>storageOK}),configurable:false});

if(!ranked)previewReady();
