/* Physical button feedback only. Native games retain every input handler,
   action, repeat rate, pointer capture, focus rule and ranked proof. */
(()=>{"use strict";
const ids={'arcade-ranked-cookie-co':'north-pole-pizzeria','arcade-ranked-tiny-ski-run':'tiny-ski-run','arcade-ranked-santa-invaders':'santa-invaders','arcade-ranked-workshop-watch':'workshop-watch','arcade-ranked-christmas-dash':'christmas-dash','arcade-ranked-snowball-knockdown':'snowball-knockdown','arcade-ranked-sorting-shift':'santas-sorting-shift','arcade-ranked-snowy-crossing':'snowy-crossing','arcade-ranked-block-breaker':'block-breaker','arcade-ranked-snow-shoveller':'snow-shoveller','arcade-ranked-bubble-shooter':'gift-bubble-shooter','arcade-ranked-letter-sort':'santa-letter-sort','arcade-ranked-chimney-drop-in':'chimney-drop-in','arcade-ranked-present-stack':'present-stack','arcade-ranked-village-hunt':'christmas-village-hunt'};
const game=ids[location.pathname.split('/').filter(Boolean).find(x=>Object.hasOwn(ids,x))];if(!game)return;
const root=document.documentElement;root.dataset.eaPressUi=game;
const buttonSelector='button,[role="button"],input[type="button"],input[type="submit"],input[type="reset"]',pointers=new Map(),keys=new Map();
const retained=el=>el?.isConnected&&!el.hidden&&!el.closest('[hidden],[inert]');
const active=el=>retained(el)&&!el.disabled&&el.getAttribute('aria-disabled')!=='true';
const button=target=>target instanceof Element?target.closest(buttonSelector):null;
function refresh(el){if(!el)return;if([...pointers.values(),...keys.values()].includes(el))el.dataset.eaActionPressed='true';else delete el.dataset.eaActionPressed;}
function release(map,id){const el=map.get(id);map.delete(id);refresh(el);}
function hold(map,id,el,accepted=false){if(!(accepted?retained(el):active(el)))return;const previous=map.get(id);if(previous===el)return;if(previous)release(map,id);map.set(id,el);refresh(el);}
function clear(){const set=new Set([...pointers.values(),...keys.values()]);pointers.clear();keys.clear();set.forEach(refresh);}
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
window.addEventListener('pointerdown',e=>{if(e.button!==0)return;hold(pointers,e.pointerId,button(e.target));},{capture:true,passive:true});
for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>release(pointers,e.pointerId),{capture:true,passive:true});
window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&e.buttons===0)release(pointers,e.pointerId)},{capture:true,passive:true});
window.addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;const id=e.code||e.key,mapped=matchKey(e);if(mapped){hold(keys,id,mapped);return;}if(['Escape','KeyP'].includes(id)&&['christmas-dash','chimney-drop-in','present-stack','gift-bubble-shooter','snow-shoveller','tiny-ski-run','christmas-village-hunt'].includes(game)){clear();return;}if(!['Space','Enter',' '].includes(id))return;const focused=button(document.activeElement);if(!active(focused))return;/* Canvas games may consume Space/Enter as a real shot. Only paint a focused native button if the actual game did not consume its key. */queueMicrotask(()=>{if(!e.defaultPrevented)hold(keys,id,focused,true)});},{capture:true,passive:true});
window.addEventListener('keyup',e=>release(keys,e.code||e.key),{capture:true,passive:true});
window.addEventListener('blur',clear);window.addEventListener('pagehide',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
window.addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='elf-arcade-help-pause')clear()});
/* If the native game opens a menu while holding a remapped physical key,
   removed/hidden button states are cleared without a synthetic input. A button
   disabled by its own accepted action still stays depressed until release. */
new MutationObserver(()=>{for(const [id,el] of pointers)if(!retained(el))release(pointers,id);for(const [id,el] of keys)if(!retained(el))release(keys,id);}).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','hidden','inert','aria-disabled']});
})();
