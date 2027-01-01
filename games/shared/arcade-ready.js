/* A native game calls signal only after its own init receiver can accept a
 * challenge. Retrying this tiny message repairs a lost cross-frame delivery;
 * it never starts gameplay, reserves an attempt, or synthesizes a proof. */
(()=>{'use strict';
 const p=new URLSearchParams(location.search),launch=p.get('eaLaunch'),game=p.get('eaGame')||p.get('arcadeGame')||document.documentElement.dataset.eaGame||null;
 const instance=globalThis.crypto?.randomUUID?.()||'native-'+Math.random().toString(36).slice(2)+Date.now();
 let message=null,timer=0,tries=0,confirmed=false;
 function clear(){clearTimeout(timer);timer=0;}
 function send(){
  if(confirmed||!message||parent===window)return;
  parent.postMessage(message,'*');
  if(tries++<35)timer=setTimeout(send,tries<8?450:1500);
 }
 function signal(original){
  if(parent===window)return true;
  if(!message){message={...original,...((original.game||game)?{game:original.game||game}:{}),...(launch?{readyLaunch:launch,readyInstance:instance}:{})};send();}
  return true;
 }
 addEventListener('message',e=>{
  const d=e.data;if(e.source!==parent||d?.type!=='elf-arcade-init'||!message||(message.game&&d.game!==message.game))return;
  if(launch&&(d.readyLaunch!==launch||d.readyInstance!==instance))return;
  if(launch&&confirmed){e.stopImmediatePropagation();}
  confirmed=true;clear();
  if(launch)parent.postMessage({type:'elf-arcade-ready-ack',game:d.game,readyLaunch:launch,readyInstance:instance},'*');
 },true);
 addEventListener('pagehide',clear);
 window.ElfArcadeReady=Object.freeze({signal});
})();
