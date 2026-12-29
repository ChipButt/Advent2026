/* Original, quiet cabinet music and independent per-cabinet sound preferences.
   No samples, network requests, game-rule RNG, timers or ranked proof changes. */
(()=>{"use strict";
 const ids=Object.freeze({
 "arcade-ranked-cookie-co":"north-pole-pizzeria","arcade-ranked-tiny-ski-run":"tiny-ski-run","arcade-ranked-santa-invaders":"santa-invaders","arcade-ranked-workshop-watch":"workshop-watch","arcade-ranked-christmas-dash":"christmas-dash","arcade-ranked-snowball-knockdown":"snowball-knockdown","arcade-ranked-sorting-shift":"santas-sorting-shift","arcade-ranked-snowy-crossing":"snowy-crossing","arcade-ranked-block-breaker":"block-breaker","arcade-ranked-snow-shoveller":"snow-shoveller","arcade-ranked-bubble-shooter":"gift-bubble-shooter","arcade-ranked-letter-sort":"santa-letter-sort","arcade-ranked-chimney-drop-in":"chimney-drop-in","arcade-ranked-present-stack":"present-stack","arcade-ranked-village-hunt":"christmas-village-hunt"});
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
 // Each cabinet has its own authored motif: notes are scale offsets from
 // tonic (null = rest), with deliberately varied bass harmonic rhythm and pace.
 // Garden is excluded here; its approved original proximity loop owns music.
 const tracks={
 "block-breaker":{tempo:106,root:60,bass:[0,5,7,5],lead:[0,4,7,null,9,7,4,null,5,9,12,9,7,null,4,2]},
 "gift-bubble-shooter":{tempo:92,root:65,bass:[0,7,5,7],lead:[7,null,4,2,0,null,2,4,5,null,9,7,5,null,4,2]},
 "present-stack":{tempo:112,root:62,bass:[0,3,5,7],lead:[0,3,null,7,10,7,5,null,3,5,8,10,7,5,null,2]},
 "tiny-ski-run":{tempo:118,root:62,bass:[0,5,3,7],lead:[12,9,7,4,2,4,7,null,9,12,14,12,9,7,4,null]},
 "christmas-dash":{tempo:120,root:67,bass:[0,4,5,7],lead:[0,7,4,7,9,7,4,null,12,11,9,7,5,4,2,null]},
 "north-pole-pizzeria":{tempo:94,root:60,bass:[0,5,0,7],lead:[4,7,9,null,7,4,2,null,5,9,12,null,9,7,5,2]},
 "santas-sorting-shift":{tempo:103,root:64,bass:[0,5,7,4],lead:[0,2,4,7,null,4,2,0,5,7,9,null,7,5,4,2]},
 "santa-letter-sort":{tempo:100,root:65,bass:[0,5,7,0],lead:[0,null,4,7,9,null,7,4,5,9,12,null,11,7,5,2]},
 "snowy-crossing":{tempo:102,root:60,bass:[0,3,5,7],lead:[7,10,12,null,10,7,5,null,3,5,7,null,10,8,7,2]},
 "chimney-drop-in":{tempo:110,root:62,bass:[0,5,7,0],lead:[12,7,9,4,7,4,2,null,5,9,7,5,4,2,0,null]},
 "workshop-watch":{tempo:96,root:57,bass:[0,3,5,7],lead:[0,null,3,7,10,null,7,3,5,null,8,12,10,7,5,2]},
 "snow-shoveller":{tempo:88,root:60,bass:[0,5,4,7],lead:[4,null,7,9,null,7,4,2,5,null,9,12,null,9,7,4]},
 "snowball-knockdown":{tempo:105,root:63,bass:[0,5,7,3],lead:[0,7,null,3,5,7,10,null,8,7,5,3,7,null,5,2]},
 "christmas-village-hunt":{tempo:91,root:60,bass:[0,5,4,7],lead:[0,4,7,9,null,7,4,2,5,9,12,11,null,7,5,2]}
 };
 const track=tracks[game],AC=window.AudioContext||window.webkitAudioContext,hz=n=>440*2**((n-69)/12);
 let context=null,gain=null,waking=null,active=false,helpPaused=false,audible=false,threat=0,filtered=0,last=0,next=0,step=0;
 const voices=new Set();
 const canPlay=()=>!!track&&active&&prefs.music&&!helpPaused&&!document.hidden;
 function unlock(e){if(!e.isTrusted||!track||!AC)return;try{if(!context){context=new AC();gain=context.createGain();gain.gain.value=0;gain.connect(context.destination);}if(context.state!=="running"&&!waking)waking=Promise.resolve(context.resume()).catch(()=>{}).finally(()=>{waking=null});}catch{}}
 function stopMusic(){if(context){if(audible)gain.gain.setValueAtTime(0,context.currentTime);audible=false;for(const v of voices)try{v.stop()}catch{}voices.clear();}next=0;last=0;}
 function reconcile(){if(!canPlay())stopMusic();}
 function note(n,type,duration,volume,time){const o=context.createOscillator(),g=context.createGain();o.type=type;o.frequency.value=hz(n);g.gain.setValueAtTime(.0001,time);g.gain.linearRampToValueAtTime(volume,time+.006);g.gain.exponentialRampToValueAtTime(.0001,time+duration);o.connect(g);g.connect(gain);voices.add(o);o.onended=()=>{voices.delete(o);try{o.disconnect();g.disconnect()}catch{}};o.start(time);o.stop(time+duration+.007);}
 function musicUpdate(state={}){active=state.active===true;threat=Math.max(0,Math.min(1,Number(state.threat)||0));if(!canPlay()){if(audible||voices.size)stopMusic();return;}if(!context||context.state!=="running")return;
   const now=context.currentTime;if(!audible){gain.gain.setValueAtTime(.22,now);audible=true;}
   const dt=last?Math.max(0,Math.min(.12,now-last)):0;last=now;filtered+=(threat-filtered)*(1-Math.exp(-dt*2.5));
   const interval=30/(track.tempo+filtered*24);if(!next||next<now-.08)next=now+.014;
   if(next<now+.025){const i=step++,n=track.lead[i%track.lead.length],bar=Math.floor(i/8)%track.bass.length;if(n!==null)note(track.root+n,"triangle",Math.min(.15,interval*.72),.105,next);
     if(i%4===0)note(track.root-12+track.bass[bar]+(i%8===4?7:0),"sine",Math.min(.22,interval*1.1),.125,next);
     next+=interval;}
 }
 for(const t of ["pointerdown","keydown"])window.addEventListener(t,unlock,{capture:true,passive:true});
 document.addEventListener("visibilitychange",reconcile);window.addEventListener("pagehide",stopMusic);
 window.addEventListener("message",e=>{if(e.source!==parent||!embedded)return;const d=e.data;if(!d||typeof d!=="object")return;
   if(d.type==="elf-arcade-init"&&d.game===game)apply(d.audioPreferences);
   else if(d.type==="elf-arcade-audio-preferences"&&d.game===game)apply(d.preferences||d.audioPreferences);
   else if(d.type==="elf-arcade-help-pause"){helpPaused=true;reconcile();}
   else if(d.type==="elf-arcade-help-resume")helpPaused=false;
 });
 window.ElfArcadeSound=Object.freeze({game,prefs:snapshot,enabled,set,subscribe,musicUpdate});
})();
