/* Elflympics native practice tutor. Only runs inside an isolated tutorial frame.
   No synthetic gameplay input. No game-state manipulation. */
(function(){
'use strict';
const q=new URLSearchParams(location.search);
if(q.get('elfLearn')!=='1'||q.get('elfManaged')!=='1'||q.get('elfMode')!=='practice'||parent===window||!/(^|\.)elflympics-workshop-2026\.pages\.dev$/.test(location.hostname))return;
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
window.addEventListener('pointerdown',e=>{if(e.isTrusted&&!paused)activePointers.add(e.pointerId);},true);
for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>activePointers.delete(e.pointerId),true);
window.addEventListener('keydown',e=>{if(!paused&&!e.target?.closest?.('input,textarea,select,[contenteditable=true]'))heldKeys.add(e.code||e.key);},true);
window.addEventListener('keyup',e=>heldKeys.delete(e.code||e.key),true);
window.addEventListener('blur',()=>{activePointers.clear();heldKeys.clear();});
for(const type of ['pointerdown','pointermove','click','dblclick','touchstart','touchmove','keydown','beforeinput','input','submit','wheel'])window.addEventListener(type,e=>{if(!paused)return;if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();},{capture:true,passive:false});
const css=document.createElement('style');css.textContent='html.elf-learn-paused *,html.elf-learn-paused *::before,html.elf-learn-paused *::after{animation-play-state:paused!important}input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea,select{font-size:16px!important}';(document.head||document.documentElement).append(css);
function pause(){if(paused)return;gameTime=now();paused=true;for(const f of frames.values()){if(f.native!=null)caf(f.native);f.native=null;}animations=(document.getAnimations?.()||[]).filter(a=>a.playState==='running');for(const a of animations)try{a.pause();}catch{}document.documentElement.classList.add('elf-learn-paused');const el=document.activeElement;if(el?.matches?.('input,textarea,[contenteditable=true]'))el.blur();}
function resume(){if(!paused||ended)return;clockStart=realNow();lastCueAt=clockStart;paused=false;document.documentElement.classList.remove('elf-learn-paused');for(const a of animations)try{a.play();}catch{}animations=[];for(const [id,f] of Array.from(frames))scheduleFrame(id,f.cb);}
const seen=new Set();let step=0,monitor=null,introText='',errorReported=false,lastCueAt=0;
function cue(id,text,condition=true,judge){if(!condition||paused||ended||seen.has(id)||activePointers.size||heldKeys.size)return false;seen.add(id);pause();lastCueAt=realNow();send('elf-learn-cue',{id,step:++step,text,judge:judge||(step%2?'cal':'ad')});return true;}
function done(text='That practice run is finished. You can try again whenever you like.'){if(ended)return;pause();ended=true;send('elf-learn-complete',{text});}
function watch(intro,fn){if(monitor)throw Error('Duplicate tutorial monitor');monitor=fn;introText=intro;timeout(()=>{send('elf-learn-ready');cue('intro',introText,true,'cal');},80);}
interval(()=>{if(!monitor||paused||ended||realNow()-lastCueAt<500)return;try{if(!seen.has('intro')){cue('intro',introText,true,'cal');return;}monitor({cue,done,seen});}catch(e){if(!errorReported){errorReported=true;console.error('Tutorial monitor',e);send('elf-learn-error',{text:'The guide encountered a problem. Close this tutorial and try again.'});pause();}}},100);
window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin||e.data?.learnToken!==token)return;if(e.data.type==='elf-learn-resume')resume();else if(e.data.type==='elf-learn-finish')done(e.data.text);});
window.ElfLearn={watch,cue,done,get paused(){return paused;},get ended(){return ended;}};
})();
