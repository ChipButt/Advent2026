/* Elflympics native practice tutor. Only runs inside an isolated tutorial frame.
   No synthetic gameplay input. No game-state manipulation. */
(function(){
'use strict';
const q=new URLSearchParams(location.search);
const allowedOrigins=new Set(['https://advent2026.chipinworks.co.uk','https://chipin-elflympics.pages.dev','https://elflympics-workshop-2026.pages.dev']);
if(q.get('elfLearn')!=='1'||q.get('elfManaged')!=='1'||q.get('elfMode')!=='practice'||parent===window||!allowedOrigins.has(location.origin))return;
const token=q.get('learnToken');if(!token)return;
const send=(type,data={})=>parent.postMessage({type,learnToken:token,...data},location.origin);
const realNow=performance.now.bind(performance),realDate=Date.now.bind(Date);
const raf=window.requestAnimationFrame.bind(window),caf=window.cancelAnimationFrame.bind(window),interval=window.setInterval.bind(window),timeout=window.setTimeout.bind(window),clearTimer=window.clearTimeout.bind(window),clearIntervalReal=window.clearInterval.bind(window);
const makeStore=()=>{const data=new Map();return {get length(){return data.size},key(i){return Array.from(data.keys())[i]??null},getItem(k){return data.has(String(k))?data.get(String(k)):null},setItem(k,v){data.set(String(k),String(v))},removeItem(k){data.delete(String(k))},clear(){data.clear()}}};
try{Object.defineProperty(window,'localStorage',{value:makeStore(),configurable:false});Object.defineProperty(window,'sessionStorage',{value:makeStore(),configurable:false});}catch(e){send('elf-learn-error',{text:'Could not isolate practice storage.'});throw e;}
const nativeFetch=window.fetch.bind(window);window.fetch=(input,options={})=>{const method=String(options.method||input?.method||'GET').toUpperCase();if(!['GET','HEAD'].includes(method))return Promise.reject(Error('Tutorial network write blocked'));return nativeFetch(input,{...options,credentials:'omit'});};
const open=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(method,...args){if(!['GET','HEAD'].includes(String(method).toUpperCase()))throw Error('Tutorial network write blocked');return open.call(this,method,...args);};
try{navigator.sendBeacon=()=>false;}catch{}
for(const n of ['WebSocket','RTCPeerConnection','webkitRTCPeerConnection'])try{if(window[n])window[n]=function(){throw Error('Tutorial multiplayer disabled')};}catch{}
const start=realNow(),dateStart=realDate();let clockStart=start,gameTime=start,paused=false,ended=false,animations=[];
const now=()=>gameTime+(paused?0:realNow()-clockStart);
try{Object.defineProperty(performance,'now',{value:now,configurable:true});}catch(e){send('elf-learn-error',{text:'This browser could not pause the tutorial clock.'});throw e;}
Date.now=()=>dateStart+Math.round(now()-start);
let serial=1000000000,frames=new Map(),timers=new Map();
function scheduleFrame(id,cb){const record={cb,native:null};frames.set(id,record);if(!paused)record.native=raf(()=>{if(paused){record.native=null;return;}frames.delete(id);cb(now());});}
window.requestAnimationFrame=cb=>{const id=++serial;scheduleFrame(id,cb);return id;};
window.cancelAnimationFrame=id=>{const f=frames.get(id);if(f?.native!=null)caf(f.native);frames.delete(id);};
function schedule(fn,delay,repeat,args){if(typeof fn!=='function')throw Error('String timers disabled in tutorial');const id=++serial;const ms=Math.max(repeat?4:0,Number(delay)||0);timers.set(id,{fn,args,due:now()+ms,ms,repeat});return id;}
window.setTimeout=(fn,ms,...args)=>schedule(fn,ms,false,args);window.setInterval=(fn,ms,...args)=>schedule(fn,ms,true,args);
window.clearTimeout=window.clearInterval=id=>{if(!timers.delete(id)){clearTimer(id);clearIntervalReal(id);}};
interval(()=>{if(paused||ended)return;const t=now();for(const [id,rec] of Array.from(timers)){if(paused||ended)break;if(rec.due>t||!timers.has(id))continue;if(rec.repeat)rec.due=t+rec.ms;else timers.delete(id);try{rec.fn(...rec.args);}catch(e){timeout(()=>{throw e;},0);}}},8);
const activePointers=new Set(),heldKeys=new Set();
window.addEventListener('pointerdown',e=>{if(e.isTrusted&&!paused){activePointers.add(e.pointerId);if(highlightSource&&typeof highlightSource!=='function')clearHighlight();}},true);
for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>activePointers.delete(e.pointerId),true);
window.addEventListener('keydown',e=>{if(!paused&&!e.target?.closest?.('input,textarea,select,[contenteditable=true]'))heldKeys.add(e.code||e.key);},true);
window.addEventListener('keyup',e=>heldKeys.delete(e.code||e.key),true);
window.addEventListener('blur',()=>{activePointers.clear();heldKeys.clear();});
// The player's actual input dismisses an actionable cue and reaches the original game handler.
let pendingAction=null;
function resolveAction(source){
 try{const v=typeof source==='function'?source():source;return (Array.isArray(v)?v:[v]).flatMap(x=>typeof x==='string'?[...document.querySelectorAll(x)]:x?[x]:[]).filter(x=>!x.disabled&&!x.closest?.('[hidden],[inert]'));}catch{return [];}
}
function actionableValues(source){return resolveAction(source).filter(x=>{
 const r=x.getBoundingClientRect?.()||x;
 if(!(r.width>0&&r.height>0))return false;
 if(x.getBoundingClientRect){const style=window.getComputedStyle(x);if(style.visibility==='hidden'||style.display==='none'||style.pointerEvents==='none')return false;}
 return true;
});}
function actionMatches(e){
 if(!pendingAction||!e.isTrusted)return false;
 const key=e.type==='keydown';
 const editable=e.target?.closest?.('input,textarea,[contenteditable=true]');
 if(key&&!['Enter',' ','Spacebar','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','w','a','s','d','W','A','S','D'].includes(e.key)&&!(editable&&e.key?.length===1&&!e.ctrlKey&&!e.metaKey))return false;
 const p=e.changedTouches?.[0]||e;
 return actionableValues(pendingAction).some(x=>{
  if(x.contains?.(e.target))return true;
  if(key)return x.tagName==='CANVAS'&&(e.target===document.body||e.target===document.documentElement||e.target===x);
  if(x.getBoundingClientRect)return false;
  return Number.isFinite(p.clientX)&&p.clientX>=(x.x??x.left)-5&&p.clientX<=(x.x??x.left)+x.width+5&&p.clientY>=(x.y??x.top)-5&&p.clientY<=(x.y??x.top)+x.height+5;
 });
}
function resumeFromAction(e){
 const keepHighlight=typeof highlightSource==='function';
 pendingAction=null;resume();
 if(!keepHighlight)clearHighlight();
 if(e.type==='pointerdown')activePointers.add(e.pointerId);
 if(e.type==='keydown')heldKeys.add(e.code||e.key);
 send('elf-learn-resumed');
}
for(const type of ['pointerdown','pointermove','click','dblclick','touchstart','touchmove','keydown','beforeinput','input','submit','wheel'])window.addEventListener(type,e=>{
 if(!paused)return;
 if(pendingAction&&type==='keydown'&&e.key==='Tab')return;
 if(['pointerdown','click','touchstart','keydown','beforeinput'].includes(type)&&actionMatches(e)){resumeFromAction(e);return;}
 if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();
},{capture:true,passive:false});
const css=document.createElement('style');css.textContent='html.elf-learn-paused *,html.elf-learn-paused *::before,html.elf-learn-paused *::after{animation-play-state:paused!important}input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea,select{font-size:16px!important}';(document.head||document.documentElement).append(css);
function pause(){if(paused)return;gameTime=now();paused=true;for(const f of frames.values()){if(f.native!=null)caf(f.native);f.native=null;}animations=(document.getAnimations?.()||[]).filter(a=>a.playState==='running');for(const a of animations)try{a.pause();}catch{}document.documentElement.classList.add('elf-learn-paused');const el=document.activeElement;if(el?.matches?.('input,textarea,[contenteditable=true]'))el.blur();}
function resume(){if(!paused||ended)return;pendingAction=null;clockStart=realNow();lastCueAt=clockStart;paused=false;document.documentElement.classList.remove('elf-learn-paused');for(const a of animations)try{a.play();}catch{}animations=[];for(const [id,f] of Array.from(frames))scheduleFrame(id,f.cb);}
// Draw outlines around actual DOM controls or live canvas-space objects. They never intercept input.
let highlightSource=null,highlightNodes=[];
function targetRects(source){
 const values=typeof source==='function'?source():source;
 return (Array.isArray(values)?values:[values]).flatMap(value=>{
  if(!value)return [];
  const el=typeof value==='string'?document.querySelector(value):value;
  const r=el?.getBoundingClientRect?el.getBoundingClientRect():value;
  if(!r||!Number.isFinite(r.left??r.x)||!(r.width>0&&r.height>0))return [];
  const x=r.left??r.x,y=r.top??r.y;
  if(x+r.width<=0||x>=innerWidth||y+r.height<=0||y>=innerHeight)return [];
  return [{x,y,w:r.width,h:r.height,kind:value.kind||'control'}];
 });
}
function refreshHighlights(){
 let rects=[];try{rects=targetRects(highlightSource);}catch(e){console.warn('Tutorial highlight unavailable',e);}
 while(highlightNodes.length<rects.length){const el=document.createElement('div');el.setAttribute('aria-hidden','true');el.style.cssText='position:fixed;pointer-events:none;z-index:2147483647;box-sizing:border-box;border:3px solid #ffdf6e;border-radius:8px;box-shadow:0 0 0 2px #61441d,0 0 12px #ffe58c;';document.body.append(el);highlightNodes.push(el);}
 for(let i=0;i<highlightNodes.length;i++){const el=highlightNodes[i],r=rects[i];el.hidden=!r;if(!r)continue;Object.assign(el.style,{left:Math.max(0,r.x-3)+'px',top:Math.max(0,r.y-3)+'px',width:Math.min(innerWidth-Math.max(0,r.x-3),r.w+6)+'px',height:Math.min(innerHeight-Math.max(0,r.y-3),r.h+6)+'px',borderStyle:r.kind==='destination'?'dashed':'solid'});}
 return rects;
}
function highlight(source){highlightSource=source;return refreshHighlights();}
function clearHighlight(){highlight(null);}
function canvasRect(canvas,x,y,w,h,logicalW,logicalH,kind='control'){
 if(!canvas||!logicalW||!logicalH)return null;const r=canvas.getBoundingClientRect();
 return {x:r.left+x*r.width/logicalW,y:r.top+y*r.height/logicalH,width:w*r.width/logicalW,height:h*r.height/logicalH,kind};
}
interval(()=>{if(highlightSource)refreshHighlights();},60);
const seen=new Set();let step=0,monitor=null,introText='',introTarget=null,introAction=null,errorReported=false,lastCueAt=0;
function cue(id,text,condition=true,judge,target=null,action=null){if(!condition||paused||ended||seen.has(id)||activePointers.size||heldKeys.size)return false;const source=action===true?target:action;const direct=!!source&&actionableValues(source).length>0;seen.add(id);const marks=highlight(target);pause();pendingAction=direct?source:null;lastCueAt=realNow();send('elf-learn-cue',{id,step:++step,text,judge:judge||(step%2?'cal':'ad'),direct,anchor:marks[0]?{y:(marks[0].y+marks[0].h/2)/innerHeight}:null});return true;}
function done(text='That practice run is finished. You can try again whenever you like.'){if(ended)return;clearHighlight();pause();ended=true;send('elf-learn-complete',{text});}
// All timers use the tutorial's active clock; reading a cue never consumes free-play time.
let coreReadyAt=null,freePlay=null,recapShown=false;
function wrapUp(config){
 if(ended||paused||freePlay||!config.required.every(id=>seen.has(id))||config.ready===false)return false;
 if(coreReadyAt===null)coreReadyAt=now();
 const missing=(config.all||[]).some(id=>!seen.has(id));
 if(missing&&!recapShown&&now()-coreReadyAt<12000)return false;
 if(missing&&!recapShown&&config.recap){
  if(cue('final-mechanics',config.recap+' Try a little more on your own now.',true,'ad')){recapShown=true;freePlay={config,start:null,last:null,moves:0,elapsed:0};return true;}
  return false;
 }
 freePlay={config,start:null,last:null,moves:0,elapsed:0};clearHighlight();return true;
}
function freePlayTick(){
 const run=freePlay;if(!run||paused||ended||document.hidden)return;
 if(run.start===null){run.start=now();run.lastTick=run.start;run.last=run.config.progress?.();clearHighlight();return;}
 const current=run.config.progress?.();if(run.config.progress&&current!==run.last){run.moves++;run.last=current;}
 const tick=now();run.elapsed+=Math.min(250,Math.max(0,tick-run.lastTick));run.lastTick=tick;const elapsed=run.elapsed;
 // In a turn-based game allow three further real game-state changes; in a live game let the clock run.
 if(activePointers.size||heldKeys.size)return;
 if(run.config.progress?(run.moves>=3&&elapsed>=3000):elapsed>=15000)done('Now you know how to play! Why not try a Practice before attempting the main event?');
}
function watch(intro,fn,target=null,action=null){if(monitor)throw Error('Duplicate tutorial monitor');monitor=fn;introText=intro;introTarget=target;introAction=action;timeout(()=>{if(!introText)seen.add('intro');},80);}
interval(()=>{if(!monitor||paused||ended||document.hidden||realNow()-lastCueAt<500)return;try{if(freePlay){freePlayTick();return;}if(!seen.has('intro')){if(introText){const source=introAction===true?introTarget:introAction;if(source&&!actionableValues(source).length)return;cue('intro',introText,true,'cal',introTarget,introAction);return;}seen.add('intro');}monitor({cue,done,seen,highlight,clearHighlight,canvasRect,wrapUp});}catch(e){if(!errorReported){errorReported=true;console.error('Tutorial monitor',e);send('elf-learn-error',{text:'The guide encountered a problem. Close this tutorial and try again.'});pause();}}},100);
window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin||e.data?.learnToken!==token)return;if(e.data.type==='elf-learn-resume')resume();else if(e.data.type==='elf-learn-finish')done(e.data.text);});
window.ElfLearn={watch,cue,done,highlight,clearHighlight,canvasRect,get paused(){return paused;},get ended(){return ended;}};
})();
