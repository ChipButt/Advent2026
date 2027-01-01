/* Original quiet cabinet music and independent per-cabinet sound preferences.
   No samples, network requests, game-rule RNG, or ranked proof changes. */
(()=>{"use strict";
 const ids=Object.freeze({"arcade-ranked-snapmon":"snapmon","arcade-ranked-snapmon-v2":"snapmon","arcade-ranked-arrow-endurance":"santas-arrow-escape","arcade-ranked-arrow-escape":"santas-arrow-escape","arcade-star-battle":"star-battle",
 "arcade-ranked-festive-blocks":"festive-blocks","arcade-ranked-fourfold":"fourfold","arcade-ranked-snowy-sweets":"snowy-sweets","arcade-ranked-cookie-co":"north-pole-pizzeria","arcade-ranked-tiny-ski-run":"tiny-ski-run","arcade-ranked-santa-invaders":"santa-invaders","arcade-ranked-workshop-watch":"workshop-watch","arcade-ranked-christmas-dash":"christmas-dash","arcade-ranked-snowball-knockdown":"snowball-knockdown","arcade-ranked-sorting-shift":"santas-sorting-shift","arcade-ranked-snowy-crossing":"snowy-crossing","arcade-ranked-block-breaker":"block-breaker","arcade-ranked-snow-shoveller":"snow-shoveller","arcade-ranked-bubble-shooter":"gift-bubble-shooter","arcade-ranked-letter-sort":"santa-letter-sort","arcade-ranked-chimney-drop-in":"chimney-drop-in","arcade-ranked-present-stack":"present-stack","arcade-ranked-village-hunt":"christmas-village-hunt","arcade-ranked-syrup-sort":"christmas-potion-sort","arcade-potion-sort":"christmas-potion-sort","arcade-ranked-ice-links":"ice-links"});
 const game=ids[location.pathname.split("/").find(x=>Object.hasOwn(ids,x))];if(!game)return;
 const key="elfington.arcade.audio.v1."+game,embedded=window.parent!==window;
 let prefs={sfx:true,music:true};const listeners=new Set();
 try{if(!embedded){const saved=JSON.parse(localStorage.getItem(key)||"null");if(saved&&typeof saved==="object")for(const ch of ["sfx","music"])if(typeof saved[ch]==="boolean")prefs[ch]=saved[ch];}}catch{}
 const valid=ch=>ch==="sfx"||ch==="music",snapshot=()=>({...prefs}),enabled=ch=>valid(ch)&&prefs[ch];
 function emit(){for(const f of listeners)try{f(snapshot())}catch{}}
 function apply(next){const before=prefs;const updated={...prefs};for(const ch of ["sfx","music"])if(typeof next?.[ch]==="boolean")updated[ch]=next[ch];
   prefs=updated;if(before.music!==prefs.music)reconcile();if(before.music!==prefs.music||before.sfx!==prefs.sfx)emit();
 }
 function set(channel,value){if(!valid(channel)||typeof value!=="boolean")return false;apply({[channel]:value});
   if(embedded)parent.postMessage({type:"elf-arcade-audio-preference",game,channel,value},"*");
   else try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}return true;
 }
 function subscribe(fn){if(typeof fn!=="function")return()=>{};listeners.add(fn);fn(snapshot());return()=>listeners.delete(fn);}
 // Garden retains its own custom soundscape for standalone/legacy frames.
 const track=game!=="santa-invaders"&&window.ElfArcadeMusic?.has(game),AC=window.AudioContext||window.webkitAudioContext;
 let context=null,gain=null,player=null,waking=null,active=false,helpPaused=false,audible=false,threat=0,clock=null,host=false,lastReport=null,lastAt=0;
 const activeMusic=()=>active&&prefs.music&&!helpPaused&&!document.hidden;
 const canPlay=()=>!!track&&!host&&activeMusic();
 // The native game supplies its current state, not the musical clock. This
 // makes a quiet puzzle keep playing through 30 seconds of player thought.
 function report(force=false){if(!host)return;const now=performance.now(),on=activeMusic(),pressure=Math.round(threat*20)/20;
   if(force||!lastReport||lastReport.active!==on||(now-lastAt>=250&&(lastReport.threat!==pressure||now-lastAt>=900))){lastReport={active:on,threat:pressure};lastAt=now;parent.postMessage({type:"elf-arcade-music-state",game,...lastReport},"*");}
 }
 function unlock(e){if(!e.isTrusted||!track||!AC||host)return;try{if(!context){context=new AC();gain=context.createGain();gain.gain.value=0;gain.connect(context.destination);player=window.ElfArcadeMusic.create(game,context,gain);}
   if(context.state!=="running"&&!waking)waking=Promise.resolve(context.resume()).catch(()=>{}).finally(()=>{waking=null;reconcile()});else reconcile();}catch{}}
 function stopMusic(){if(clock!==null){clearInterval(clock);clock=null;}if(context&&audible)gain.gain.setValueAtTime(0,context.currentTime);audible=false;player?.stop();}
 function pump(){if(!canPlay()||!context||context.state!=="running"){stopMusic();return;}if(!audible){gain.gain.setValueAtTime(.22,context.currentTime);audible=true;}player?.update({active:true,threat});}
 function reconcile(){report(true);if(!canPlay()||!context||context.state!=="running"){stopMusic();return;}if(clock===null){pump();clock=setInterval(pump,25);}}
 function musicUpdate(state={}){const before=active;active=state.active===true;threat=Math.max(0,Math.min(1,Number(state.threat)||0));
   if(before!==active)reconcile();else if(host)report();else if(canPlay()&&clock===null)reconcile();
 }
 for(const t of ["pointerdown","keydown"])window.addEventListener(t,unlock,{capture:true,passive:true});
 document.addEventListener("visibilitychange",reconcile);window.addEventListener("pagehide",()=>{active=false;report(true);stopMusic();});
 window.addEventListener("message",e=>{if(e.source!==parent||!embedded)return;const d=e.data;if(!d||typeof d!=="object")return;
   if(d.type==="elf-arcade-init"&&d.game===game){host=d.musicHost===true;stopMusic();apply(d.audioPreferences);reconcile();}
   else if(d.type==="elf-arcade-audio-preferences"&&d.game===game)apply(d.preferences||d.audioPreferences);
   else if(d.type==="elf-arcade-help-pause"){helpPaused=true;reconcile();}
   else if(d.type==="elf-arcade-help-resume"){helpPaused=false;reconcile();}
 });
 window.ElfArcadeSound=Object.freeze({game,prefs:snapshot,enabled,set,subscribe,musicUpdate,hosted:()=>host});
})();
