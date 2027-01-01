/* Standard Arcade mobile controls. The Arcade launches directly after the cabinet instructions. */
(() => {
"use strict";
const params=new URLSearchParams(location.search),game=document.documentElement.dataset.eaGame;
if(params.get("gesturePilot")!=="1"||!["snowy-crossing","christmas-dash","santa-invaders","christmas-village-hunt","tiny-ski-run","chimney-drop-in","present-stack","block-breaker","snow-shoveller"].includes(game))return;
const coarse=matchMedia("(hover:none),(pointer:coarse)").matches,root=document.documentElement;
root.dataset.eaGesture="true";
let mode="gestures";
const post=(type,extra={})=>parent.postMessage({type,game,...extra},"*");
function setMode(value,save=false){mode=value;root.dataset.eaControlMode=value;if(toggle){toggle.textContent=value==="buttons"?"Gesture controls":"Show controls";toggle.setAttribute("aria-pressed",String(value==="buttons"));}if(save)post("elf-arcade-control-pref",{mode:value});}
const toggle=document.createElement("button");toggle.type="button";toggle.id="eaGestureToggle";toggle.setAttribute("aria-label","Switch between gesture and button controls");
setMode(mode);
if(coarse){
 root.dataset.eaUnifiedControls="true";
 let prime=game==="santa-invaders"?document.getElementById("fire"):game==="christmas-dash"?document.querySelector(".jumpControl"):game==="christmas-village-hunt"?document.getElementById("jumpBtn"):game==="present-stack"?document.querySelector('[data-hold=jump]'):null;
 if(game==="block-breaker"){prime=document.createElement("button");prime.type="button";prime.id="eaLaunchBall";prime.textContent="GO";prime.setAttribute("aria-label","GO: launch the ball");prime.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();window.elfArcadeLaunchBall?.()});document.body.append(prime)}
 if(game==="present-stack"&&prime){prime.classList.add('ea-unified-action');}
 if(game==="block-breaker"&&prime){prime.classList.add('ea-unified-action');}
 const second=game==="christmas-dash"?document.querySelector(".duckControl"):game==="christmas-village-hunt"?document.getElementById("runBtn"):null;
 const tertiary=game==="christmas-village-hunt"?document.getElementById("interactBtn"):null;
 for(const [el,slot] of [[prime,0],[second,1],[tertiary,2]])if(el){el.dataset.eaActionControl="true";el.dataset.eaActionKind=slot===2?"take":slot===1?(game==="christmas-village-hunt"?"sprint":"duck"):game==="santa-invaders"?"fire":game==="block-breaker"?"launch":"jump";const word=el.dataset.eaActionKind,caption=word==='sprint'?'Run':word[0].toUpperCase()+word.slice(1);for(const n of el.childNodes)if(n.nodeType===3&&n.nodeValue.trim().toLowerCase()===word)n.nodeValue=caption;for(const n of el.querySelectorAll("span,strong"))if(n.childElementCount===0&&n.textContent.trim().toLowerCase()===word)n.textContent=caption;el.style.setProperty("position","fixed","important");el.style.setProperty("right",slot===2?"calc(var(--ea-touch-right) + var(--ea-action-size) + 12px)":"var(--ea-touch-right)","important");el.style.setProperty("bottom",slot===1?"calc(var(--ea-touch-bottom) + var(--ea-action-size) + 12px)":"var(--ea-touch-bottom)","important");el.style.setProperty("left","auto","important");el.style.setProperty("top","auto","important");}
 if(game==="christmas-village-hunt"){const knob=document.getElementById("knob"),pad=document.getElementById("joystick");knob?.style.setProperty("opacity","1","important");knob?.style.setProperty("margin","0","important");if(pad&&!pad.querySelector(".ea-joy-ring")){const ring=document.createElement("span");ring.className="ea-joy-ring";ring.setAttribute("aria-hidden","true");pad.insertBefore(ring,knob)}for(const el of document.querySelectorAll(".controls .desktop-key"))el.style.setProperty("display","none","important");}

 if(game!=="christmas-village-hunt"){
  const axis=game==="snowy-crossing"?"three":game==="snow-shoveller"?"analog2":game==="tiny-ski-run"?"analogX":"horizontal",repeat=game==="snowy-crossing"?360:game==="christmas-dash"?270:0,firstRepeat=game==="snowy-crossing"?500:repeat;
  const pad=document.createElement("div");pad.id="eaUnifiedJoystick";pad.className="ea-unified-joystick";pad.dataset.axis=axis;pad.setAttribute("role","group");pad.setAttribute("aria-label",axis==="three"?"Joystick: left, right or forward":axis==="analog2"?"Joystick: move in any direction":"Joystick: left or right");
  pad.innerHTML='<span class="ea-joy-ring"></span><span class="ea-joy-direction ea-joy-left" aria-hidden="true">‹</span><span class="ea-joy-direction ea-joy-right" aria-hidden="true">›</span>'+((axis==="three"||axis==="analog2")?'<span class="ea-joy-direction ea-joy-up" aria-hidden="true">⌃</span>':'')+(axis==="analog2"?'<span class="ea-joy-direction ea-joy-down" aria-hidden="true">⌄</span>':'')+'<span class="ea-joy-knob" aria-hidden="true"></span>';
  document.body.append(pad);
  let pointer=null,direction=null,timer=null;
  const send=(d,x=0,y=0)=>window.elfArcadeJoystickInput?.(d,x,y);
  window.elfArcadeJoystickActive=()=>pointer!==null;
  const change=(d,trusted=false)=>{if(direction===d)return;direction=d;window.elfArcadeActionDetent?.(d,0,0,trusted);if(timer!==null){clearTimeout(timer);clearInterval(timer);timer=null}send(d);
   if(repeat&&d&&game!=="snowy-crossing"){timer=setInterval(()=>send(direction),repeat);return;}
   if(repeat&&d){const held=d;const tick=()=>{if(pointer===null||direction!==held){timer=null;return;}send(held);timer=setTimeout(tick,repeat);};timer=setTimeout(tick,firstRepeat);}
  };
  function update(e){const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,visualRange=r.width*.28;
   // Previously tuned Frost Peak and Village Dash retain their input mapping.
   if(game==="tiny-ski-run"||game==="christmas-dash"){
    const length=Math.abs(x),dx=Math.max(-visualRange,Math.min(visualRange,x)),dead=Math.max(9,r.width*.095);
    pad.style.setProperty("--joy-x",dx+"px");pad.style.setProperty("--joy-y","0px");
    if(axis==="analogX"){const mag=length<=dead?0:Math.min(1,(length-dead)/(visualRange-dead)),ax=length?x/length*mag:0;direction=mag?"analog":null;window.elfArcadeActionDetent?.(direction,ax,0,e.isTrusted);send(direction,ax,0);}
    else change(length<dead?null:dx<0?"left":"right",e.isTrusted);
    return;
   }
   if(axis==="analog2"){
    // Beach Cleaners: longer radial thumb travel and a soft exponential
    // ramp, leaving the original full-speed movement and replay input intact.
    const length=Math.hypot(x,y),range=Math.max(42,r.width*.42),dead=Math.max(10,r.width*.10);
    const mag=length<=dead?0:Math.pow(Math.min(1,(length-dead)/(range-dead)),1.4);
    const ax=length?x/length*mag:0,ay=length?y/length*mag:0;
    pad.style.setProperty("--joy-x",ax*visualRange+"px");pad.style.setProperty("--joy-y",ay*visualRange+"px");
    direction=mag?"analog":null;window.elfArcadeActionDetent?.(direction,ax,ay,e.isTrusted);send(direction,ax,ay);return;
   }
   // Native digital/lane games accept deliberate direction steps rather than
   // treating tiny centre jitter as full speed. A smaller release threshold
   // prevents unwanted repeated steps while hovering around the engage edge.
   const three=axis==="three",horizontal=Math.abs(x),up=three?Math.max(0,-y):0;
   const previousMagnitude=direction==="up"?up:direction==="left"?Math.max(0,-x):direction==="right"?Math.max(0,x):0;
   let target=three&&up>horizontal?"up":x<0?"left":"right",length=target==="up"?up:horizontal;
   const engage=three?Math.max(22,r.width*.22):Math.max(14,r.width*.14),release=three?Math.max(12,r.width*.12):Math.max(9,r.width*.09);
   // At a diagonal Meadow Hop retains a held direction until the other axis
   // is decisively stronger, preventing accidental lane/forward oscillation.
   if(three&&direction&&previousMagnitude>=release&&target!==direction&&length<previousMagnitude*1.40+3){target=direction;length=previousMagnitude;}
   const threshold=target===direction?release:engage,active=length>=threshold?target:null;
   const travel=Math.min(visualRange,three&&!active?0:length),dx=target==="left"?-travel:target==="right"?travel:0,dy=target==="up"?-travel:0;
   pad.style.setProperty("--joy-x",dx+"px");pad.style.setProperty("--joy-y",dy+"px");
   change(active,e.isTrusted);
  }
  function release(e){if(e&&e.pointerId!==pointer)return;pointer=null;pad.removeAttribute("data-held");pad.style.setProperty("--joy-x","0px");pad.style.setProperty("--joy-y","0px");change(null,!!(e?.isTrusted&&e.type==="pointerup"))}
  pad.addEventListener("pointerdown",e=>{if(pointer!==null||e.button!==0)return;e.preventDefault();e.stopPropagation();pointer=e.pointerId;pad.dataset.held="true";try{pad.setPointerCapture(pointer)}catch(_){}update(e)});
  pad.addEventListener("pointermove",e=>{if(e.pointerId===pointer){e.preventDefault();update(e)}});
  for(const evt of ["pointerup","pointercancel","lostpointercapture"])pad.addEventListener(evt,release);
  if(game==="snowy-crossing")window.elfArcadeJoystickReset=()=>release();
  window.addEventListener("blur",()=>release());document.addEventListener("visibilitychange",()=>{if(document.hidden)release()});
 }
}
})();
