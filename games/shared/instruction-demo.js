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
const notify=type=>window.parent.postMessage({type,demoToken:token},location.origin);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function click(selector,timeout=18000){const until=Date.now()+timeout;while(Date.now()<until){const el=document.querySelector(selector);if(el&&!el.disabled){el.click();return el}await wait(100)}throw Error("Demo control unavailable: "+selector)}
function key(code,down=true){const key=code.startsWith("Key")?code.slice(3).toLowerCase():code==="Space"?" ":code;document.dispatchEvent(new KeyboardEvent(down?"keydown":"keyup",{key,code,bubbles:true,cancelable:true}))}
function pointer(el,type,x,y){const r=el.getBoundingClientRect();el.dispatchEvent(new PointerEvent(type,{clientX:r.left+r.width*x,clientY:r.top+r.height*y,pointerId:1,pointerType:"mouse",button:0,buttons:type==="pointerup"?0:1,bubbles:true,cancelable:true}))}
let signalled=false;
window.ElfDemo={wait,click,key,pointer,ready(){if(!signalled){signalled=true;notify("elf-demo-ready")}},run(fn){setTimeout(async()=>{try{await fn(window.ElfDemo);window.ElfDemo.ready();await wait(1500);location.reload()}catch(e){console.error("Demo error",e);notify("elf-demo-error")}},350)}};
})();