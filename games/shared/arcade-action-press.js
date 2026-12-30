/* Physical button feedback only. Native games retain every input handler,
   action, repeat rate, pointer capture, focus rule and ranked proof. */
(()=>{"use strict";
const ids={'arcade-ranked-fourfold':'fourfold','arcade-ranked-cookie-co':'north-pole-pizzeria','arcade-ranked-tiny-ski-run':'tiny-ski-run','arcade-ranked-santa-invaders':'santa-invaders','arcade-ranked-workshop-watch':'workshop-watch','arcade-ranked-christmas-dash':'christmas-dash','arcade-ranked-snowball-knockdown':'snowball-knockdown','arcade-ranked-sorting-shift':'santas-sorting-shift','arcade-ranked-snowy-crossing':'snowy-crossing','arcade-ranked-block-breaker':'block-breaker','arcade-ranked-snow-shoveller':'snow-shoveller','arcade-ranked-bubble-shooter':'gift-bubble-shooter','arcade-ranked-letter-sort':'santa-letter-sort','arcade-ranked-chimney-drop-in':'chimney-drop-in','arcade-ranked-present-stack':'present-stack','arcade-ranked-village-hunt':'christmas-village-hunt','arcade-ranked-syrup-sort':'christmas-potion-sort'};
const game=ids[location.pathname.split('/').filter(Boolean).find(x=>Object.hasOwn(ids,x))];if(!game)return;
const root=document.documentElement;root.dataset.eaPressUi=game;
/* Real, local CC0 recordings. Offline decoding does not start playback or an
   audible context. The actual audio context is unlocked only by trusted input. */
const files={down:'button-press.wav',up:'button-release.wav',joystick:'joystick-detent.wav'},base=new URL('arcade-action-audio/',document.currentScript.src),buffers=new Map(),sources=new Set();
const enabled=()=>{try{return !document.hidden&&!root.hasAttribute('data-ea-parent-help')&&window.ElfArcadeSound?.enabled('sfx')!==false&&window.elfArcadeActionAudioEnabled?.()===true;}catch{return false;}};
let audioContext=null,master=null,epoch=0,decodeContext=null,unlocking=null;
try{const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(Offline)decodeContext=new Offline(1,1,44100);}catch{}
const bytes={};for(const [kind,name] of Object.entries(files))bytes[kind]=fetch(new URL(name,base),{mode:'cors',credentials:'omit'}).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
const decoded=Object.fromEntries(Object.keys(files).map(kind=>[kind,bytes[kind].then(data=>data&&decodeContext?decodeContext.decodeAudioData(data.slice(0)):null).then(b=>{if(b)buffers.set(kind,b);return b;}).catch(()=>null)]));
function unlockAudio(){try{if(!audioContext){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;audioContext=new AC();master=audioContext.createGain();master.gain.value=.65;master.connect(audioContext.destination);}if(audioContext.state==='running')return Promise.resolve();if(!unlocking)unlocking=Promise.resolve(audioContext.resume()).catch(()=>{}).finally(()=>{unlocking=null;});return unlocking;}catch{return null;}}
function playSound(kind){if(!enabled())return false;const unlocked=unlockAudio();if(!unlocked||!audioContext)return false;const requestEpoch=epoch,at=performance.now(),vol=kind==='up'?.66:.50;
 const start=buffer=>{if(!buffer||epoch!==requestEpoch||performance.now()-at>150||!enabled()||audioContext.state!=='running')return;try{const node=audioContext.createBufferSource(),gain=audioContext.createGain();node.buffer=buffer;gain.gain.value=vol;node.connect(gain);gain.connect(master);sources.add(node);node.onended=()=>{sources.delete(node);try{node.disconnect();gain.disconnect()}catch{}};node.start();}catch{}};
 const b=buffers.get(kind);if(b&&audioContext.state==='running')start(b);else Promise.all([unlocked,decoded[kind]]).then(async([,buf])=>{if(!buf){const data=await bytes[kind];if(data)try{buf=await audioContext.decodeAudioData(data.slice(0));buffers.set(kind,buf);}catch{}}start(buf);}).catch(()=>{});return true;
}
function silence(){epoch++;for(const node of sources)try{node.stop();}catch{}sources.clear();}
let detent=null;window.elfArcadeActionDetent=(direction,x=0,y=0,trusted=false)=>{let next=direction;if(direction==='analog'){const magnitude=Math.hypot(x,y),angle=Math.atan2(y,x),previous=typeof detent==='string'&&detent.startsWith('sector-')?Number(detent.slice(7)):-1;next=magnitude>0?('sector-'+((Math.round(angle/(Math.PI/4))+8)%8)):null;if(next&&previous>=0){const delta=angle-previous*Math.PI/4;if(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<Math.PI/8+.10)next=detent;}}if(next===detent)return;detent=next;if(trusted===true)playSound('joystick');};
const sounded=new Set();
window.ElfArcadeSound?.subscribe(({sfx})=>{if(!sfx){sounded.clear();silence();}});

const buttonSelector='button,[role="button"],input[type="button"],input[type="submit"],input[type="reset"]',pointers=new Map(),keys=new Map();
const retained=el=>el?.isConnected&&!el.hidden&&!el.closest('[hidden],[inert]');
const active=el=>retained(el)&&!el.disabled&&el.getAttribute('aria-disabled')!=='true';
const button=target=>target instanceof Element&&!target.closest("[data-ea-direct-object]")?target.closest(buttonSelector):null;
/* Logical input and hardware audio still release immediately. A visual-only
   latch keeps a sub-frame tap depressed through one paint; it cannot issue a
   game action, extend a hold, or delay the next physical key/pointer. */
const visual=new Map();
const held=el=>[...pointers.values(),...keys.values()].includes(el);
function clearVisual(el){const v=visual.get(el);if(v?.frame)cancelAnimationFrame(v.frame);visual.delete(el);if(el)delete el.dataset.eaActionPressed;}
function pressVisual(el){const previous=visual.get(el);if(previous?.frame)cancelAnimationFrame(previous.frame);const v={painted:false,frame:0};visual.set(el,v);el.dataset.eaActionPressed='true';v.frame=requestAnimationFrame(()=>{if(visual.get(el)!==v)return;v.frame=0;v.painted=true;if(!held(el))v.frame=requestAnimationFrame(()=>{if(visual.get(el)===v&&!held(el))clearVisual(el);});});}
function releaseVisual(el,normal){if(!el||held(el))return;const v=visual.get(el);if(!normal||!v||v.painted||!retained(el))clearVisual(el);}
function release(map,id,trustedRelease=false){const el=map.get(id);map.delete(id);releaseVisual(el,trustedRelease);if(el&&sounded.has(el)&&!held(el)){sounded.delete(el);if(trustedRelease)playSound('up');}}
function hold(map,id,el,accepted=false,trusted=false){if(!(accepted?retained(el):active(el)))return;const previous=map.get(id);if(previous===el)return;if(previous)release(map,id);const first=!held(el);map.set(id,el);if(first)pressVisual(el);if(first&&trusted&&playSound('down'))sounded.add(el);}
function clear(){pointers.clear();keys.clear();sounded.clear();detent=null;silence();for(const el of visual.keys())clearVisual(el);}
function matchKey(e){const k=e.code||({ ' ':'Space',Shift:'ShiftLeft',a:'KeyA',d:'KeyD',w:'KeyW',s:'KeyS',e:'KeyE',f:'KeyF'}[e.key]||e.key),left=['ArrowLeft','KeyA'].includes(k),right=['ArrowRight','KeyD'].includes(k),up=['ArrowUp','KeyW'].includes(k);let q=null;
 if(game==='santa-invaders')q=k==='Space'?'#fire':left?'#moveLeft':right?'#moveRight':null;
 else if(game==='snowy-crossing')q=left?'[data-move=left]':right?'[data-move=right]':up?'[data-move=up]':null;
 else if(game==='christmas-dash')q=up||k==='Space'?'.jumpControl':['ArrowDown','KeyS'].includes(k)?'.duckControl':null;
 else if(game==='christmas-village-hunt')q=k==='Space'?'#jumpBtn':['ShiftLeft','ShiftRight'].includes(k)?'#runBtn':['KeyE','KeyF'].includes(k)?'#interactBtn':null;
 else if(game==='present-stack')q=left?'[data-hold=left]':right?'[data-hold=right]':up||k==='Space'?'[data-hold=jump]':null;
 else if(game==='chimney-drop-in')q=left?'#moveLeft':right?'#moveRight':null;
 else if(game==='block-breaker'&&k==='Space')q='#eaLaunchBall';
 else if(game==='santa-letter-sort'&&/^[1-6]$/.test(e.key))return document.querySelectorAll('.sack-button[data-zone]')[Number(e.key)-1]||null;
 if(q)return document.querySelector(q);
 return null;
}
window.addEventListener('pointerdown',e=>{if(e.button!==0)return;if(e.isTrusted)unlockAudio();hold(pointers,e.pointerId,button(e.target),false,e.isTrusted);},{capture:true,passive:true});
for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>release(pointers,e.pointerId,e.isTrusted&&e.type==='pointerup'),{capture:true,passive:true});
window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&e.buttons===0)release(pointers,e.pointerId)},{capture:true,passive:true});
window.addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;if(e.isTrusted)unlockAudio();const id=e.code||e.key,mapped=matchKey(e);if(mapped){hold(keys,id,mapped,false,e.isTrusted);return;}if(['Escape','KeyP'].includes(id)&&['christmas-dash','chimney-drop-in','present-stack','gift-bubble-shooter','snow-shoveller','tiny-ski-run','christmas-village-hunt'].includes(game)){clear();return;}if(!['Space','Enter',' '].includes(id))return;const focused=button(document.activeElement);if(!active(focused))return;/* Canvas games may consume Space/Enter as a real shot. Only paint a focused native button if the actual game did not consume its key. */queueMicrotask(()=>{if(!e.defaultPrevented)hold(keys,id,focused,true,e.isTrusted)});},{capture:true,passive:true});
window.addEventListener('keyup',e=>release(keys,e.code||e.key,e.isTrusted),{capture:true,passive:true});
window.addEventListener('blur',clear);window.addEventListener('pagehide',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
window.addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='elf-arcade-help-pause')clear()});
/* If the native game opens a menu while holding a remapped physical key,
   removed/hidden button states are cleared without a synthetic input. A button
   disabled by its own accepted action still stays depressed until release. */
new MutationObserver(()=>{for(const [id,el] of pointers)if(!retained(el))release(pointers,id);for(const [id,el] of keys)if(!retained(el))release(keys,id);for(const el of visual.keys())if(!retained(el))clearVisual(el);}).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','hidden','inert','aria-disabled']});
})();

