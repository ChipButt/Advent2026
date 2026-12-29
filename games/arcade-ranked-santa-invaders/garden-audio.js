/* Garden Guard original synthesized soundscape. No samples, external requests,
   game randomness, rules or score state. The renderer supplies read-only events. */
(()=>{"use strict";
 const AC=window.AudioContext||window.webkitAudioContext;
 let context=null,master=null,fxBus=null,musicBus=null,noise=null,butter=null;
 let enabled=true,sfxEnabled=true,musicEnabled=true,active=false,visibleButterfly=false,threat=0,tempoThreat=0,lastTime=0,nextNote=0,step=0;
 let waking=null,audible=false;const voices=new Set();
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),hz=n=>440*Math.pow(2,(n-69)/12);
 function unlock(){
   if(!AC)return;
   try{if(!context){
     context=new AC();master=context.createGain();master.gain.value=0;
     fxBus=context.createGain();fxBus.gain.value=.70;musicBus=context.createGain();musicBus.gain.value=.30;
     fxBus.connect(master);musicBus.connect(master);master.connect(context.destination);
     noise=context.createBuffer(1,Math.round(context.sampleRate*.22),context.sampleRate);
     const data=noise.getChannelData(0);let seed=17419;for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/2147483648-1);}
   }
   if(context.state!=="running"&&!waking)waking=Promise.resolve(context.resume()).catch(()=>{}).finally(()=>{waking=null});
   }catch{}
 }
 function register(node,...downstream){voices.add(node);node.onended=()=>{voices.delete(node);for(const n of [node,...downstream])try{n.disconnect()}catch{}}}
 function tone(type,startFreq,endFreq,dur,volume,at,bus=fxBus){
   if(!context||context.state!=="running")return;
   const o=context.createOscillator(),g=context.createGain();o.type=type;
   o.frequency.setValueAtTime(Math.max(35,startFreq),at);o.frequency.exponentialRampToValueAtTime(Math.max(35,endFreq),at+dur);
   g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(volume,at+Math.min(.006,dur*.15));g.gain.exponentialRampToValueAtTime(.0001,at+dur);
   o.connect(g);g.connect(bus);register(o,g);o.start(at);o.stop(at+dur+.008);
 }
 function puff(freq,end,dur,volume,at){
   if(!context||context.state!=="running"||!noise)return;
   const n=context.createBufferSource(),g=context.createGain(),filter=context.createBiquadFilter();n.buffer=noise;
   filter.type="bandpass";filter.Q.value=.65;filter.frequency.setValueAtTime(freq,at);filter.frequency.exponentialRampToValueAtTime(end,at+dur);
   g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(volume,at+.003);g.gain.exponentialRampToValueAtTime(.0001,at+dur);
   n.connect(filter);filter.connect(g);g.connect(fxBus);register(n,filter,g);n.start(at);n.stop(at+dur+.006);
 }
 const pest={ginger:[810,1150,660],slime:[350,510,270],rabbit:[1550,1890,1150],devil:[220,370,145]};
 function cue(which,kind){
   if(!sfxEnabled||!active||document.hidden||!context||context.state!=="running")return;
   const t=context.currentTime+.003;
   switch(which){
     case "acorn":tone("triangle",710,240,.045,.075,t);puff(1800,700,.036,.045,t);break;
     case "pest":{const [a,b,c]=pest[kind]||pest.ginger;tone("sine",a,b,.045,.038,t);tone("triangle",b,c,.055,.042,t+.038);break;}
     case "splat":puff(1100,220,.11,.12,t);tone("sine",210,80,.10,.07,t);break;
     case "armor":tone("triangle",1400,410,.062,.055,t);puff(2400,920,.028,.037,t);break;
     case "hurt":tone("triangle",470,700,.055,.085,t);tone("sine",700,250,.13,.10,t+.047);break;
     case "shield":tone("sine",430,830,.13,.065,t);tone("triangle",880,1320,.075,.04,t+.055);break;
     case "power":for(const [i,n] of [72,76,79,84].entries())tone("triangle",hz(n),hz(n),.105,.065,t+i*.065);break;
     case "jam":tone("triangle",170,90,.09,.05,t);break;
     case "wave":for(const [i,n] of [67,72,76].entries())tone("triangle",hz(n),hz(n),.13,.05,t+i*.08);break;
     case "end":for(const [i,n] of [69,65,60].entries())tone("triangle",hz(n),hz(n),.13,.055,t+i*.09);break;
   }
 }
 // Original four-bar, 32-eighth-note loop. Sparse plucked treble, alternating
 // low roots and fifths. The same musical phase is kept as proximity changes.
 const melody=[72,null,76,79,74,null,71,74, 67,null,71,74,76,74,null,71, 69,null,72,76,74,null,72,69, 65,null,69,72,71,67,null,71];
 const roots=[48,43,45,41];
 function music(at,index,interval){
   const n=melody[index%melody.length],bar=Math.floor(index/8)%4;
   if(n!==null)tone("triangle",hz(n),hz(n),Math.min(.16,interval*.78),.075,at,musicBus);
   if(index%4===0){const root=roots[bar]+(index%8===4?7:0);tone("sine",hz(root),hz(root),Math.min(.22,interval*1.25),.10,at,musicBus);}
 }
 function stopButter(){
   if(!butter)return;const old=butter;butter=null;
   try{old.g.gain.cancelScheduledValues(context.currentTime);old.g.gain.setTargetAtTime(.0001,context.currentTime,.012);
   old.o.stop(context.currentTime+.075);old.l.stop(context.currentTime+.075);}catch{}
 }
 function startButter(){
   if(butter||!context||context.state!=="running")return;
   const o=context.createOscillator(),l=context.createOscillator(),depth=context.createGain(),flutter=context.createGain(),g=context.createGain(),now=context.currentTime;
   o.type="sine";o.frequency.value=1040;l.type="sine";l.frequency.value=9.2;depth.gain.value=80;flutter.gain.value=.012;g.gain.value=.022;
   l.connect(depth);depth.connect(o.frequency);l.connect(flutter);flutter.connect(g.gain);o.connect(g);g.connect(fxBus);
   o.start(now);l.start(now);butter={o,l,g};o.onended=()=>{for(const n of [o,l,depth,flutter,g])try{n.disconnect()}catch{}};
 }
 function silence(){
   if(context){if(audible)master.gain.setValueAtTime(0,context.currentTime);audible=false;for(const v of voices)try{v.stop()}catch{}voices.clear();stopButter();}
   nextNote=0;lastTime=0;
 }
 function update(state={}){
   const was=enabled&&active&&!document.hidden;
   sfxEnabled=state.sfx??(state.enabled===true);musicEnabled=state.music??(state.enabled===true);enabled=sfxEnabled||musicEnabled;active=state.active===true;visibleButterfly=!!state.butterfly;
   threat=clamp(Number(state.threat)||0,0,1);
   if(!enabled||!active||document.hidden){if(was||voices.size||butter)silence();return;}
   if(!context||context.state!=="running")return;
   if(!audible){master.gain.setValueAtTime(.7,context.currentTime);audible=true;}
   const fxTarget=sfxEnabled?.70:0,musicTarget=musicEnabled?.30:0;if(Math.abs(fxBus.gain.value-fxTarget)>.00001)fxBus.gain.setValueAtTime(fxTarget,context.currentTime);if(Math.abs(musicBus.gain.value-musicTarget)>.00001)musicBus.gain.setValueAtTime(musicTarget,context.currentTime);if(sfxEnabled&&visibleButterfly)startButter();else stopButter();
   const now=context.currentTime,dt=lastTime?clamp(now-lastTime,0,.12):0;lastTime=now;
   tempoThreat+=(threat-tempoThreat)*(1-Math.exp(-dt*3));
   const interval=30/(86+tempoThreat*68);
   // Don't queue backlogged notes on hidden/suspended/resumed tabs.
   if(!musicEnabled){nextNote=0;return;}if(!nextNote||nextNote<now-.08)nextNote=now+.015;
   if(nextNote<now+.025){music(nextNote,step++,interval);nextNote+=interval;}
 }
 for(const t of ["pointerdown","keydown"])window.addEventListener(t,e=>{if(e.isTrusted)unlock()},{capture:true,passive:true});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)silence()});
 window.addEventListener("pagehide",silence);
 window.GardenAudio=Object.freeze({cue,update});
})();
