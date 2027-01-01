/* Parent-owned original music. Unlock during the player's real Start action,
   before the asynchronous ranked handshake loads its cross-origin sandbox.
   Native frames report active/threat only; no game state or scoring is changed. */
(()=>{"use strict";
 const AC=window.AudioContext||window.webkitAudioContext;
 let context=null,gain=null,player=null,game=null,session=null,pending=null,clock=null,state={active:false,threat:0},check=null,muted=false,audible=false,primeTimer=null,primeArmed=false;
 function clearPrime(){if(primeTimer!==null)clearTimeout(primeTimer);primeTimer=null;primeArmed=false;}
 function suspendIdle(){if(context?.state==="running")void context.suspend().catch(()=>{});}
 function cancelPrime(){if(session!==null)return;clearPrime();stop();suspendIdle();}
 function armPrime(){clearPrime();primeArmed=true;primeTimer=setTimeout(cancelPrime,15000);}
 function prepare(){
   if(!AC||!window.ElfArcadeMusic)return false;
   if(session===null)armPrime();
   try{
     if(!context||context.state==="closed"){context=new AC();gain=context.createGain();gain.gain.value=0;gain.connect(context.destination);}
     if(context.state!=="running"&&!pending)pending=Promise.resolve(context.resume()).catch(()=>{}).finally(()=>{pending=null;if(session===null&&!primeArmed)suspendIdle();else reconcile()});
     return true;
   }catch{cancelPrime();return false;}
 }
 function stop(){if(clock!==null){clearInterval(clock);clock=null;}if(audible&&context&&gain){gain.gain.setValueAtTime(0,context.currentTime);audible=false;}player?.stop();}
 function release(){stop();player=null;session=null;game=null;check=null;muted=false;state={active:false,threat:0};clearPrime();suspendIdle();}
 function bind(id,token,guard,enabled){
   if(!context||context.state!=="running"||!window.ElfArcadeMusic?.has(id)){cancelPrime();return false;}
   clearPrime();
   stop();game=id;session=token;check=guard;muted=!enabled;state={active:false,threat:0};player=window.ElfArcadeMusic.create(id,context,gain);
   if(muted)suspendIdle();
   return !!player;
 }
 function canPlay(){return !!player&&context?.state==="running"&&state.active&&!muted&&!document.hidden&&check?.()==="playing";}
 function pump(){
   const status=check?.();
   if(status==="gone"){release();return;}
   if(!canPlay()){stop();return;}
   if(!audible){gain.gain.setValueAtTime(game==="santa-invaders"?.21:.22,context.currentTime);audible=true;}
   player.update(state);
 }
 function reconcile(){if(check?.()==="gone"){release();return;}
   if(!canPlay()){stop();return;}
   if(clock===null){pump();if(audible)clock=setInterval(pump,25);}
 }
 function update(token,d){if(session!==token||typeof d?.active!=="boolean"||!Number.isFinite(d.threat))return false;
   state={active:d.active,threat:Math.max(0,Math.min(1,d.threat))};reconcile();return true;}
 function preferences(token,enabled){if(session!==token)return false;muted=!enabled;reconcile();if(muted&&context?.state==="running")void context.suspend().catch(()=>{});return true;}
 document.addEventListener("visibilitychange",reconcile);
 window.addEventListener("pagehide",release);
 window.ElfArcadeMusicHost=Object.freeze({prepare,bind,update,preferences,reconcile,release,cancelPrime});
})();
