/* Scoped presentation only. No game state, scores, timers, proof, or message changes. */
(()=>{"use strict";
const game=document.documentElement.dataset.eaGame, map={
 "snowy-crossing":{hud:["#hud"],stat:[".hudStat"],featured:[".hudStat.gold"],move:[".move"],action:["[data-move=up]"],primary:["#start","#resume","#again"],secondary:["#sound"],danger:["#restart"],panel:[".overlay .panel"],dock:["#controls"],hide:["#hud>a","#pause",".overlay .kicker","#startOverlay .title",".overlay a[href='../']"]},
 "santa-invaders":{hud:[".hud"],stat:[".hudStat"],featured:[".hudStat:first-of-type"],move:["#moveLeft","#moveRight"],action:["#fire"],primary:["#primaryButton"],secondary:["#secondaryButton","#soundButton"],panel:[".menuCard"],dock:[".controls"],hide:[".hud>a","#menuButton",".homeLink",".menuCard .eyebrow"]},
 "christmas-dash":{hud:[".hud"],stat:[".hudscore",".hudgifts",".huddistance"],featured:[".hudscore"],move:[".duckControl"],action:[".jumpControl"],icon:["#pauseBtn"],primary:["#startBtn","#resumeBtn","#retryBtn"],secondary:["#soundBtn"],danger:["#restartBtn"],panel:[".overlay .menu"],hide:[".hud>a","#startOverlay .kicker","#startOverlay h1","#startOverlay .smallprint","#pauseOverlay .kicker"]},
 "christmas-village-hunt":{primary:["#startBtn","#resumeBtn"],secondary:["#rankedFinishBtn","#helpBtn"],move:["#runBtn"],action:["#jumpBtn"],panel:[".overlay .panel"],hide:[".hud>a"]},
 "fleet-battle":{hud:[".top-controls"],primary:["#start"],secondary:["#view","#retry","#sound","#random","#rotate","#closeResults"],caption:["#status","#ownCount","#enemyCount"],panel:["#results"],hide:["main>header"]},
 "word-tiles":{hud:[".scores"],stat:[".player-card",".match-info"],featured:["#p0"],primary:["#play"],secondary:["#undo","#mix","#exchange","#pass","#retry","#cancelBlank"],caption:["#status"],panel:["#blankDialog"],hide:["main>header",".ranked-settings>strong"]},
 "star-battle":{hud:[".stats"],stat:[".stats>span"],featured:["#time"],primary:["#star"],secondary:["#mark","#undo"],caption:["#status"],hide:["main>h1","main>header","#reset"]}
};

const keyLayouts={
 "snowy-crossing":{dock:"#controls",buttonMap:{"[data-move=left]":"left","[data-move=right]":"right","[data-move=up]":"up"},keys:[["←","→","Move"],["↑","Forward"]],surface:"#game",start:"#start"},
 "santa-invaders":{dock:".controls",buttonMap:{"#moveLeft":"left","#moveRight":"right","#fire":"fire"},keys:[["←","→","Move"],["Space","Fire"]],surface:"#game",start:"#primaryButton"},
 "christmas-village-hunt":{dock:".controls",buttonMap:{"#runBtn":"sprint","#jumpBtn":"jump"},keys:[["WASD","↑","←","↓","→","Move"],["Shift","Sprint"],["Space","Jump"],["E","Investigate"],["Drag","Look"],["Esc","Pause"]],surface:"#world",start:"#startBtn"},
 "christmas-dash":{dock:".game",buttonMap:{".duckControl":"duck",".jumpControl":"jump"},keys:[["←","→","Steer"],["↑","Space","Jump"],["↓","Duck"],["Esc","Pause"]],surface:"#world",start:"#startBtn"}
};
/* Visual-only shaft. Native game joystick still owns pointer capture, movement,
   transform coordinates and replay actions. This follows that existing transform. */
function decorateRenderedJoystick(){
 if(game!=="christmas-village-hunt")return;
 const pad=document.getElementById("joystick"),knob=document.getElementById("knob");if(!pad||!knob||pad.querySelector(".ea-joystick-shaft"))return;
 const stem=document.createElement("span");stem.className="ea-joystick-shaft";stem.setAttribute("aria-hidden","true");pad.insertBefore(stem,knob);
 const sync=()=>{const m=knob.style.transform.match(/translate\(\s*([-+.\d]+)px\s*,\s*([-+.\d]+)px\s*\)/);const rise=parseFloat(getComputedStyle(pad).getPropertyValue("--ea-joy-rise"))||40;const x=m?Number(m[1]):0,y=(m?Number(m[2]):0)-rise;const length=Math.max(6,Math.hypot(x,y));stem.style.height=length.toFixed(2)+"px";stem.style.transform="translateX(-50%) rotate("+Math.atan2(-x,y)*180/Math.PI+"deg)";};
 sync();new MutationObserver(sync).observe(knob,{attributes:true,attributeFilter:["style"]});window.addEventListener("resize",sync,{passive:true});
}
function decorateKeys(){
 decorateRenderedJoystick();
 const k=keyLayouts[game];if(!k)return;
 for(const [selector,symbol] of Object.entries(k.buttonMap)){
  const el=document.querySelector(selector);if(!el)continue;el.dataset.eaDeckButton=symbol;
  // Pure visual pointer-held state. Do not preventDefault, capture, dispatch,
  // or change the native input events. Each button independently tracks its
  // actual finger so a second finger can hold another control at the same time.
  if(!el.dataset.eaHardwareBound){el.dataset.eaHardwareBound="1";let held=null;
   const clear=e=>{if(!e||e.pointerId===held){held=null;delete el.dataset.eaHardwarePressed}};
   el.addEventListener("pointerdown",e=>{if(held===null&&(e.pointerType!=="mouse"||e.button===0)){held=e.pointerId;el.dataset.eaHardwarePressed="true"}},{capture:true,passive:true});
   for(const type of ["pointerup","pointercancel"])window.addEventListener(type,clear,{capture:true,passive:true});
   el.addEventListener("lostpointercapture",clear,{passive:true});for(const type of ["touchend","touchcancel"])window.addEventListener(type,e=>{if(e.touches.length===0)clear()},{capture:true,passive:true});window.addEventListener("blur",()=>clear());
  }

  if(["left","right","up"].includes(symbol)&&!el.querySelector(".ea-button-symbol")){
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 32 32");svg.setAttribute("aria-hidden","true");svg.setAttribute("focusable","false");svg.setAttribute("class","ea-button-symbol");const path=document.createElementNS("http://www.w3.org/2000/svg","path");path.setAttribute("d","M5 13H18V7L29 16L18 25V19H5Z");path.setAttribute("fill","currentColor");svg.append(path);el.append(svg);
  }
 }
 const dock=document.querySelector(k.dock);if(dock&&!dock.querySelector(".ea-key-legend")){
  const legend=document.createElement("div");legend.className="ea-key-legend";legend.setAttribute("aria-label","Keyboard controls");
  for(const keys of k.keys){const group=document.createElement("span");group.className="ea-key-group";for(const key of keys.slice(0,-1)){const cap=document.createElement("kbd");cap.textContent=key;group.append(cap)}const label=document.createElement("span");label.className="ea-key-label";label.textContent=keys.at(-1);group.append(label);legend.append(group)}dock.append(legend);
 if(game==="christmas-village-hunt"){const native=document.getElementById("staminaValue");if(native&&!native.closest("#villageStaminaHud")){const meter=document.createElement("span");meter.className="ea-stamina";const sync=()=>{const next="STAMINA "+native.textContent;if(meter.textContent!==next)meter.textContent=next};sync();legend.append(meter);new MutationObserver(sync).observe(native,{childList:true,characterData:true,subtree:true})}}
 }
 const start=document.querySelector(k.start),surface=document.querySelector(k.surface);
 if(start&&surface&&!start.dataset.eaFocusBound){start.dataset.eaFocusBound="1";if(!surface.hasAttribute("tabindex"))surface.tabIndex=-1;start.addEventListener("click",()=>{if(matchMedia("(hover:hover) and (pointer:fine)").matches)requestAnimationFrame(()=>{if(surface.isConnected)surface.focus({preventScroll:true})})});}
}

const roles={primary:1,secondary:1,danger:1,move:1,action:1,icon:1};
function activate(){const conf=map[game];if(!conf)return;document.documentElement.dataset.elfArcadeUi=game;
 for(const [role,selectors] of Object.entries(conf))for(const selector of selectors)document.querySelectorAll(selector).forEach(el=>{if(roles[role])el.dataset.eaControl=role;else if(role==="hide")el.setAttribute("data-ea-hidden","");else if(role==="featured")el.dataset.eaStat="featured";else if(role==="stat")el.dataset.eaStat="";else el.setAttribute("data-ea-"+role,"")});
 decorateKeys();
 // Existing 3D renderers measure actual canvas.clientHeight/Width. Recalculate
 // projection once after the reserved deck changes that real viewport.
 if(game==="christmas-dash"||game==="christmas-village-hunt")requestAnimationFrame(()=>window.dispatchEvent(new Event("resize")));
}
function start(){if(new URLSearchParams(location.search).get("arcade")==="ranked")activate();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
window.addEventListener("message",e=>{if(e.source===parent&&e.data?.type==="elf-arcade-init"&&e.data.game===game&&e.data.challenge)activate()});
})();