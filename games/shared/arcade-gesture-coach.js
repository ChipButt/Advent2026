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
  const axis=game==="snowy-crossing"?"three":game==="snow-shoveller"?"analog2":game==="tiny-ski-run"?"analogX":"horizontal",repeat=game==="snowy-crossing"?220:game==="christmas-dash"?270:0;
  const pad=document.createElement("div");pad.id="eaUnifiedJoystick";pad.className="ea-unified-joystick";pad.dataset.axis=axis;pad.setAttribute("role","group");pad.setAttribute("aria-label",axis==="three"?"Joystick: left, right or forward":axis==="analog2"?"Joystick: move in any direction":"Joystick: left or right");
  pad.innerHTML='<span class="ea-joy-ring"></span><span class="ea-joy-direction ea-joy-left" aria-hidden="true">‹</span><span class="ea-joy-direction ea-joy-right" aria-hidden="true">›</span>'+((axis==="three"||axis==="analog2")?'<span class="ea-joy-direction ea-joy-up" aria-hidden="true">⌃</span>':'')+(axis==="analog2"?'<span class="ea-joy-direction ea-joy-down" aria-hidden="true">⌄</span>':'')+'<span class="ea-joy-knob" aria-hidden="true"></span>';
  document.body.append(pad);
  let pointer=null,direction=null,timer=null;
  const send=(d,x=0,y=0)=>window.elfArcadeJoystickInput?.(d,x,y);
  window.elfArcadeJoystickActive=()=>pointer!==null;
  const change=(d,trusted=false)=>{if(direction===d)return;direction=d;window.elfArcadeActionDetent?.(d,0,0,trusted);if(timer){clearInterval(timer);timer=null}send(d);if(repeat&&d)timer=setInterval(()=>send(direction),repeat)};
  function update(e){const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,range=r.width*.28;
   let dx=x,dy=axis==="three"?Math.min(0,y):axis==="analog2"?y:0;
   if(axis==="three"&&Math.abs(dx)>Math.abs(dy)){dy=0}else if(axis==="three"&&dy<0){dx=0}
   const length=Math.hypot(dx,dy),factor=length>range?range/length:1;dx*=factor;dy*=factor;
   pad.style.setProperty("--joy-x",dx+"px");pad.style.setProperty("--joy-y",dy+"px");
   const dead=Math.max(9,r.width*.095);if(axis==="analog2"||axis==="analogX"){const mag=length<=dead?0:Math.min(1,(length-dead)/(range-dead));const ax=length?x/length*mag:0,ay=axis==="analog2"&&length?y/length*mag:0;direction=mag?"analog":null;window.elfArcadeActionDetent?.(direction,ax,ay,e.isTrusted);send(direction,ax,ay);}else change(length<dead?null:axis==="three"&&dy<0?"up":dx<0?"left":"right",e.isTrusted);
  }
  function release(e){if(e&&e.pointerId!==pointer)return;pointer=null;pad.removeAttribute("data-held");pad.style.setProperty("--joy-x","0px");pad.style.setProperty("--joy-y","0px");change(null,!!(e?.isTrusted&&e.type==="pointerup"))}
  pad.addEventListener("pointerdown",e=>{if(pointer!==null||e.button!==0)return;e.preventDefault();e.stopPropagation();pointer=e.pointerId;pad.dataset.held="true";try{pad.setPointerCapture(pointer)}catch(_){}update(e)});
  pad.addEventListener("pointermove",e=>{if(e.pointerId===pointer){e.preventDefault();update(e)}});
  for(const evt of ["pointerup","pointercancel","lostpointercapture"])pad.addEventListener(evt,release);
  window.addEventListener("blur",()=>release());document.addEventListener("visibilitychange",()=>{if(document.hidden)release()});
 }
}
})();
