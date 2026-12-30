/* Opaque ranked iframe UX checkpoints. Server completion proof remains authoritative.
 * The parent binds snapshots to the authenticated attempt. Nothing here writes rewards. */
(()=>{'use strict';
const MAX_MS=Number.MAX_SAFE_INTEGER;
const validMs=x=>Number.isSafeInteger(x)&&x>=0&&x<=MAX_MS;
function createClock(active){
 let total=0,last=null;
 function sample(){const now=performance.now();if(last!==null)total+=Math.max(0,now-last);last=(!document.hidden&&active())?now:null;return Math.round(total)}
 return {elapsed:sample,set(ms){total=validMs(ms)?ms:0;last=(!document.hidden&&active())?performance.now():null},freeze(){sample();last=null}};
}
function create(game,{capture,restore,elapsed=()=>0}){
 let ready=false,blocked=false,last='',pendingRestore=null;
 const post=(message)=>window.parent.postMessage(message,'*');
 function snapshot(){if(!ready||blocked)return null;try{const data=capture();if(!data||typeof data!=='object'||Array.isArray(data))return null;const ms=elapsed();return {version:1,...data,elapsed_ms:validMs(ms)?ms:0}}catch{return null}}
 function record(force=false){const checkpoint=snapshot();if(!checkpoint)return null;const serialized=JSON.stringify(checkpoint);if(serialized.length>512*1024)return null;if(force||serialized!==last){last=serialized;post({type:'elf-arcade-run-checkpoint',game,checkpoint})}return checkpoint}
 function initialize(saved){if(ready)return false;ready=true;saved=saved??pendingRestore;pendingRestore=null;if(saved!==undefined&&saved!==null){let ok=false;try{ok=saved.version===1&&validMs(saved.elapsed_ms)&&restore(saved)===true}catch{}if(!ok){blocked=true;post({type:'elf-arcade-checkpoint-rejected',game});return false}}record();return true}
 window.addEventListener('message',e=>{
  if(e.source!==window.parent)return;const d=e.data;if(d?.game&&d.game!==game)return;
  if(d?.type==='elf-arcade-checkpoint-flush'&&typeof d.token==='string'){const checkpoint=record(true);post({type:'elf-arcade-checkpoint-flush-ack',game,token:d.token,checkpoint});return}
  // In normal launch checkpoint is embedded in elf-arcade-init. A late restore
  // may initialize only before the game has activated; it never rewinds play.
  if(d?.type==='elf-arcade-resume-checkpoint'&&!ready)pendingRestore=d.checkpoint;
 });
 setInterval(()=>record(),1000);
 document.addEventListener('visibilitychange',()=>record(true));
 window.addEventListener('pagehide',()=>record(true));
 return {initialize,record,validMs};
}
window.ElfArcadeTableCheckpoint={create,createClock,validMs};
})();
