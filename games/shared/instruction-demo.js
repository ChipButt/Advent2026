/* Workshop instruction demo isolation. Loaded before game scripts. */
(function(){
"use strict";
const q=new URLSearchParams(location.search);
if(q.get("elfDemo")!=="1"||window.parent===window)return;
const token=q.get("demoToken")||"";
const makeStore=()=>{const data=new Map();return {get length(){return data.size},key(i){return Array.from(data.keys())[i]??null},getItem(k){return data.has(String(k))?data.get(String(k)):null},setItem(k,v){data.set(String(k),String(v))},removeItem(k){data.delete(String(k))},clear(){data.clear()}}};
const local=makeStore(),session=makeStore();
try{Object.defineProperty(window,"localStorage",{value:local,configurable:false});Object.defineProperty(window,"sessionStorage",{value:session,configurable:false});}catch(e){throw Error("Cannot isolate demonstration storage");}
try{Object.defineProperty(navigator,"vibrate",{value:()=>false});}catch(e){}
try{HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()};}catch(e){}
for(const C of [window.AudioContext,window.webkitAudioContext])if(C){try{C.prototype.resume=function(){return Promise.resolve()};}catch(e){}}
const realFetch=window.fetch.bind(window);
window.fetch=(input,options={})=>{const method=String(options.method||input?.method||"GET").toUpperCase();if(!["GET","HEAD"].includes(method))return Promise.reject(Error("Demo write blocked"));return realFetch(input,{...options,credentials:"omit"});};
const open=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(method,...args){if(!["GET","HEAD"].includes(String(method).toUpperCase()))throw Error("Demo write blocked");return open.call(this,method,...args)};
try{navigator.sendBeacon=()=>false;}catch(e){}
for(const n of ["WebSocket","RTCPeerConnection","webkitRTCPeerConnection"]){try{if(window[n])window[n]=function(){throw Error("Demo multiplayer disabled")};}catch(e){}}
const notify=(type,data={})=>window.parent.postMessage({type,demoToken:token,...data},location.origin);
const realTimeout=window.setTimeout.bind(window),realClear=window.clearTimeout.bind(window),realInterval=window.setInterval.bind(window),realClearInterval=window.clearInterval.bind(window),realRAF=window.requestAnimationFrame.bind(window),realCancel=window.cancelAnimationFrame.bind(window),realNow=performance.now.bind(performance),realDate=Date.now.bind(Date);
const wait=ms=>new Promise(r=>realTimeout(r,ms));
const guided=q.get("elfGuided")==="1";
let frozen=false,pausedAt=0,offset=0,pausedAnimations=[],serial=0;
const heldFrames=new Map(),heldTimers=new Map(),resumedFrames=new Map();
const virtualNow=()=> (frozen?pausedAt:realNow())-offset;
if(guided){
 try{Object.defineProperty(performance,"now",{value:virtualNow,configurable:true})}catch(e){}
 Date.now=()=>realDate()-Math.round(offset+(frozen?realNow()-pausedAt:0));
 window.requestAnimationFrame=cb=>{let id=realRAF(t=>{if(frozen)heldFrames.set(id,cb);else cb(t-offset)});return id};
 window.cancelAnimationFrame=id=>{heldFrames.delete(id);if(resumedFrames.has(id)){realCancel(resumedFrames.get(id));resumedFrames.delete(id)}realCancel(id)};
 window.setTimeout=(fn,ms,...args)=>{if(typeof fn!=="function")return realTimeout(fn,ms,...args);let id=realTimeout(()=>{if(frozen)heldTimers.set(id,()=>fn(...args));else fn(...args)},ms);return id};
 window.clearTimeout=id=>{heldTimers.delete(id);realClear(id)};
 window.setInterval=(fn,ms,...args)=>typeof fn==="function"?realInterval(()=>{if(!frozen)fn(...args)},ms):realInterval(fn,ms,...args);
 window.clearInterval=id=>{heldTimers.delete(id);realClearInterval(id)};
}
function pause(){
 if(!guided||frozen)return;
 pausedAt=realNow();frozen=true;pausedAnimations=(document.getAnimations?.()||[]).filter(a=>a.playState==="running");
 for(const a of pausedAnimations)try{a.pause()}catch(e){}
}
function resume(){
 if(!frozen)return;
 offset+=realNow()-pausedAt;frozen=false;
 for(const a of pausedAnimations)try{a.play()}catch(e){}pausedAnimations=[];
 for(const [id,cb] of heldFrames){resumedFrames.set(id,realRAF(t=>{resumedFrames.delete(id);if(frozen)heldFrames.set(id,cb);else cb(t-offset)}))}heldFrames.clear();
 for(const [id,cb] of heldTimers){realTimeout(()=>{if(heldTimers.get(id)!==cb)return;if(frozen)return;heldTimers.delete(id);cb()},0)}
}
const locate=target=>{
 const el=typeof target==="string"?document.querySelector(target):target;
 if(el?.getBoundingClientRect){const r=el.getBoundingClientRect();if(r.width&&r.height)return {x:r.left+r.width/2,y:r.top+r.height/2,r:Math.max(12,Math.min(32,Math.min(r.width,r.height)/2))};return null}
 if(el&&Number.isFinite(el.x)&&Number.isFinite(el.y))return el;return null;
};
function at(x,y,w,h,el=document.querySelector("canvas")){if(!el||!w||!h)return null;const r=el.getBoundingClientRect();return {x:r.left+r.width*x/w,y:r.top+r.height*y/h,r:18}}
let cue=null,cueTimer=0;
function point(target){
 const p=locate(target);if(!p)return null;
 if(!cue){
  cue=document.createElement("div");cue.setAttribute("aria-hidden","true");cue.style.cssText="position:fixed;inset:0;z-index:2147483646;pointer-events:none;";
  cue.innerHTML='<div style="position:absolute;width:36px;height:36px;border:3px solid #ffde76;border-radius:50%;box-shadow:0 0 0 4px #ffef8a55,0 0 12px #ffe28a;transform:translate(-50%,-50%)"></div><svg viewBox="0 0 60 76" width="40" height="51" style="position:absolute;filter:drop-shadow(1px 2px 2px #0008)" aria-hidden="true"><path d="M20 44V11C20 5 29 5 29 11V34V29C29 23 38 23 38 29V37V33C38 27 47 28 47 34V40V37C47 32 56 33 56 39V52C56 64 48 72 35 72H30C22 72 18 67 15 62L4 45C0 38 8 34 12 40L20 49Z" fill="#fff8e7" stroke="#20364a" stroke-width="2.8" stroke-linejoin="round"/></svg>';document.body.append(cue);
 }
 realClear(cueTimer);cue.hidden=false;
 const [halo,hand]=cue.children;halo.style.left=p.x+"px";halo.style.top=p.y+"px";halo.style.width=halo.style.height=(p.r||18)*2+"px";hand.style.left=(p.x-16)+"px";hand.style.top=(p.y-5)+"px";return p;
}
function clearCue(){realClear(cueTimer);if(cue)cue.hidden=true}
async function say(text,target=null,hold=0){
 if(!guided)return;
 const p=point(target);if(!p)clearCue();
 pause();window.ElfDemo.ready();
 const id=++serial;notify("elf-demo-step",{id,text,anchor:p?{x:p.x/innerWidth,y:p.y/innerHeight}:null});
 await wait(hold||Math.max(2500,Math.min(4500,1600+text.length*34)));
 notify("elf-demo-action",{id});resume();
 if(p)cueTimer=realTimeout(clearCue,850);
}

async function click(selector,timeout=18000){const until=Date.now()+timeout;while(Date.now()<until){const el=document.querySelector(selector);if(el&&!el.disabled){el.click();return el}await wait(100)}throw Error("Demo control unavailable: "+selector)}
function key(code,down=true){const key=code.startsWith("Key")?code.slice(3).toLowerCase():code==="Space"?" ":code;document.dispatchEvent(new KeyboardEvent(down?"keydown":"keyup",{key,code,bubbles:true,cancelable:true}))}
function pointer(el,type,x,y){const r=el.getBoundingClientRect();el.dispatchEvent(new PointerEvent(type,{clientX:r.left+r.width*x,clientY:r.top+r.height*y,pointerId:1,pointerType:"mouse",button:0,buttons:type==="pointerup"?0:1,bubbles:true,cancelable:true}))}
let signalled=false;
window.ElfDemo={wait,click,key,pointer,say,point,at,clearCue,ready(){if(!signalled){signalled=true;notify("elf-demo-ready")}},run(fn){setTimeout(async()=>{try{await fn(window.ElfDemo);window.ElfDemo.ready();await wait(1500);clearCue();location.reload()}catch(e){resume();clearCue();console.error("Demo error",e);notify("elf-demo-error")}},350)}};
})();