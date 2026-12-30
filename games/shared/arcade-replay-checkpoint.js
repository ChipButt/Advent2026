/* Deterministic resume. The simulation trace, not a supplied score, is replayed. */
(function(){
'use strict';
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const valid=(cp,seed,cap,length)=>cp?.version===1&&cp.seed===seed&&Number.isSafeInteger(cp.trace?.ticks)&&cp.trace.ticks>=0&&cp.trace.ticks<=cap&&typeof cp.trace.controls==='string'&&cp.trace.controls.length===length(cp.trace.ticks)&&/^[A-Za-z0-9+/]*$/.test(cp.trace.controls);
const yieldFrame=()=>new Promise(resolve=>setTimeout(resolve,0));
function create(game,capture,restore){
 let busy=false,failed=false,last='',lastAt=0;
 const send=(type,data)=>parent.postMessage({type,game,...data},'*');
 function publish(force=false){
  if(busy||failed||!force&&performance.now()-lastAt<500)return null;lastAt=performance.now();const cp=capture();if(!cp)return null;
  const signature=JSON.stringify(cp);if(force||signature!==last){
   last=signature;lastAt=performance.now();send('elf-arcade-run-checkpoint',{checkpoint:cp});
  }return cp;
 }
 async function init(cp){if(!cp)return;busy=true;try{await restore(cp);busy=false;publish(true);}catch(err){busy=false;failed=true;send('elf-arcade-checkpoint-rejected',{reason:String(err?.message||err)});}}
 window.addEventListener('message',e=>{if(e.source!==parent||e.data?.game&&e.data.game!==game)return;if(e.data?.type==='elf-arcade-checkpoint-flush')send('elf-arcade-checkpoint-flush-ack',{token:e.data.token,checkpoint:publish(true)});});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)queueMicrotask(()=>publish(true));});
 window.addEventListener('pagehide',()=>publish(true));
 return {init,publish,get busy(){return busy},get failed(){return failed}};
}
window.ElfArcadeReplayCheckpoint={alphabet,valid,yieldFrame,create};
})();
