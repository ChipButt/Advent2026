/* Optional gesture pilot and non-scoring native practice coach. No auth,
   attempt ID, score, or result information is accepted or transmitted here. */
(() => {
"use strict";
const params=new URLSearchParams(location.search),game=document.documentElement.dataset.eaGame;
if(params.get("gesturePilot")!=="1"||!["snowy-crossing","christmas-dash","santa-invaders","christmas-village-hunt","tiny-ski-run","chimney-drop-in","present-stack","block-breaker","snow-shoveller"].includes(game))return;
const coarse=matchMedia("(hover:none),(pointer:coarse)").matches,training=params.get("gestureTraining")==="1",root=document.documentElement;
root.dataset.eaGesture="true";
if(training)root.dataset.eaTraining="true";
const lessons={
 "snowy-crossing":[["up","Push joystick forward","Hop forward"],["left","Push joystick left","Hop one space left"],["right","Push joystick right","Hop one space right"]],
 "christmas-dash":[["left","Push joystick left","Change lane"],["right","Push joystick right","Change lane"],["jump","Tap Jump","Jump over obstacles"],["duckDown","Hold Duck","Duck under obstacles"]],
 "santa-invaders":[["steer","Move the joystick","Move your snowman"],["fire","Hold Fire","Release Fire to cool down"]],
 "christmas-village-hunt":[["move","Move","Push the joystick in any direction."],["look","Look around","Drag across the scene to turn."],["jump","Jump","Tap JUMP to hop."],["sprint","Run","Hold RUN and move at the same time."],["interact","Collect a parcel","Walk into a parcel, or tap TAKE when close."]]
};
const startIds={"snowy-crossing":"start","christmas-dash":"startBtn","santa-invaders":"primaryButton","christmas-village-hunt":"startBtn"};
let mode="gestures",step=-1,coach,done=false,started=false;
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
  const change=d=>{if(direction===d)return;direction=d;if(timer){clearInterval(timer);timer=null}send(d);if(repeat&&d)timer=setInterval(()=>send(direction),repeat)};
  function update(e){const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,range=r.width*.28;
   let dx=x,dy=axis==="three"?Math.min(0,y):axis==="analog2"?y:0;
   if(axis==="three"&&Math.abs(dx)>Math.abs(dy)){dy=0}else if(axis==="three"&&dy<0){dx=0}
   const length=Math.hypot(dx,dy),factor=length>range?range/length:1;dx*=factor;dy*=factor;
   pad.style.setProperty("--joy-x",dx+"px");pad.style.setProperty("--joy-y",dy+"px");
   const dead=Math.max(9,r.width*.095);if(axis==="analog2"||axis==="analogX"){const mag=length<=dead?0:Math.min(1,(length-dead)/(range-dead));const ax=length?x/length*mag:0,ay=axis==="analog2"&&length?y/length*mag:0;direction=mag?"analog":null;send(direction,ax,ay);}else change(length<dead?null:axis==="three"&&dy<0?"up":dx<0?"left":"right");
  }
  function release(e){if(e&&e.pointerId!==pointer)return;pointer=null;pad.removeAttribute("data-held");pad.style.setProperty("--joy-x","0px");pad.style.setProperty("--joy-y","0px");change(null)}
  pad.addEventListener("pointerdown",e=>{if(pointer!==null||e.button!==0)return;e.preventDefault();e.stopPropagation();pointer=e.pointerId;pad.dataset.held="true";try{pad.setPointerCapture(pointer)}catch(_){}update(e)});
  pad.addEventListener("pointermove",e=>{if(e.pointerId===pointer){e.preventDefault();update(e)}});
  for(const evt of ["pointerup","pointercancel","lostpointercapture"])pad.addEventListener(evt,release);
  window.addEventListener("blur",()=>release());document.addEventListener("visibilitychange",()=>{if(document.hidden)release()});
 }
}
if(!training||!lessons[game])return;
toggle.hidden=true;
/* The game’s original start and simulation run normally in a separate
   unranked iframe. The parent discards every replay message from it. */
coach=document.createElement("section");coach.id="eaGestureCoach";coach.setAttribute("aria-label","Learn the controls");coach.setAttribute("aria-live","polite");
document.body.append(coach);
root.dataset.eaTrainingPhase="intro";
const list=lessons[game];
const village=game==="christmas-village-hunt";
const villageDesktop=[["Move","Hold W A S D or the arrow keys."],["Look around","Click and drag across the scene."],["Jump","Press Space to hop."],["Run","Hold Shift while moving."],["Collect a parcel","Walk into a parcel, or press E when close."]];
function villageCue(kind){
 const box=document.createElement("span");box.className="ea-village-cue";box.dataset.cue=kind;box.setAttribute("aria-hidden","true");
 const key=(t)=>'<kbd>'+t+'</kbd>';
 const joystick='<span class="ea-village-mini-joystick"><b>↑</b><b>←</b><i></i><b>→</b><b>↓</b></span>';
 const drag='<svg viewBox="0 0 76 36" fill="none" aria-hidden="true"><path d="M6 9H70M6 9l7-6M6 9l7 6M70 9l-7-6M70 9l-7 6" stroke="#f6d389" stroke-width="2" stroke-linecap="square"/><path d="M32 33l-5-8c-1-3 2-4 4-2l4 4V10c0-4 5-4 5 0v10l5-2 5 2 3 4-2 9" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';
 const parcel='<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M3 9 20 2l17 7v20l-17 6L3 29Z" fill="#d3b463" stroke="#fce0a0" stroke-width="2"/><path d="M3 9l17 8 17-8M20 17v18M12 6l17 8v8" fill="none" stroke="#5c4527" stroke-width="2"/></svg>';
 const cap=(label,cls)=>'<span class="ea-village-mini-button '+cls+'">'+label+'</span>';
 if(kind==="look")box.innerHTML=drag;
 else if(!coarse){box.innerHTML=kind==="move"?'<span class="ea-village-key-grid">'+key("W")+key("A")+key("S")+key("D")+'</span>':kind==="jump"?key("SPACE"):kind==="sprint"?key("SHIFT")+key("W"):parcel+key("E");}
 else box.innerHTML=kind==="move"?joystick:kind==="jump"?cap("JUMP","jump"):kind==="sprint"?joystick+cap("RUN","run"):parcel+cap("TAKE","take");
 return box;
}
function villageBanner(total){
 const row=document.createElement("div");row.className="ea-village-practice-row";const p=document.createElement("p");p.className="ea-coach-kicker";p.textContent="PRACTICE · NO SCORE";row.append(p);
 if(total){const progress=document.createElement("span");progress.className="ea-village-progress";progress.setAttribute("aria-label","Step "+Math.min(step+1,list.length)+" of "+list.length);for(let i=0;i<list.length;i++){const seg=document.createElement("i");seg.dataset.state=i<step?"done":i===step?"active":"next";progress.append(seg)}row.append(progress)}
 return row;
}
function villageCard(title,copy,control){
 coach.dataset.villageCoach="true";coach.replaceChildren(villageBanner(step>=0&&step<list.length));const h=document.createElement("h2");h.textContent=title;const p=document.createElement("p");p.className="ea-village-copy";p.textContent=copy;
 if(control){const line=document.createElement("div");line.className="ea-village-instruction";const words=document.createElement("div");words.append(h,p);line.append(control,words);coach.append(line)}else coach.append(h,p);
}

function button(text,id,fn){const b=document.createElement("button");b.type="button";b.textContent=text;b.id=id;b.onclick=fn;return b}
function skip(){if(done)return;done=true;post("elf-arcade-training-done",{completed:step>=list.length,mode})}
function renderIntro(){
 coach.replaceChildren();const p=document.createElement("p");p.className="ea-coach-kicker";p.textContent="PRACTICE • NO SCORE";
 const h=document.createElement("h2");h.textContent="Try the controls";const copy=document.createElement("p");copy.textContent="Learn by playing. This practice run does not earn Tickets or affect your high score.";
 const native=document.getElementById(startIds[game]);const begin=button("Try it","eaCoachStart",()=>{if(started||!native||native.disabled)return;started=true;root.dataset.eaTrainingPhase="playing";step=0;native.click();renderStep()});
 begin.disabled=!native||native.disabled;
 if(native){const sync=()=>{begin.disabled=native.disabled};new MutationObserver(sync).observe(native,{attributes:true,attributeFilter:["disabled"]});}
 if(village){villageCard("Learn the controls","Five quick actions. No Tickets or high score.");coach.append(begin,button("Skip to game","eaCoachSkip",skip));}else coach.append(p,h,copy,begin,button("Skip to game","eaCoachSkip",skip));
}
function renderStep(){
 if(done)return;
 if(village){
  if(step>=list.length){root.dataset.eaTrainingPhase="complete";villageCard("Ready to play!","All five controls learned.");coach.append(button("Play for Tickets","eaCoachPlay",skip));return}
  const [kind,mobileTitle,mobileCopy]=list[step], [title,copy]=coarse?[mobileTitle,mobileCopy]:villageDesktop[step];villageCard(title,copy,villageCue(kind));coach.append(button("Skip to game","eaCoachSkip",skip));return;
 }
 coach.replaceChildren();const p=document.createElement("p");p.className="ea-coach-kicker";p.textContent="PRACTICE • "+Math.min(step+1,list.length)+"/"+list.length;coach.append(p);
 if(step>=list.length){root.dataset.eaTrainingPhase="complete";const h=document.createElement("h2");h.textContent="Ready to play!";coach.append(h,button("Play for Tickets","eaCoachPlay",skip));return}
 const [kind,title,caption]=list[step],h=document.createElement("h2");h.textContent=title;const copy=document.createElement("p");copy.textContent=caption;
 const cue=document.createElement("span");cue.className="ea-coach-cue";cue.dataset.kind=kind;cue.setAttribute("aria-hidden","true");cue.innerHTML='<i></i>';
 coach.append(h,copy,cue,button("Skip to game","eaCoachSkip",skip));
}
window.elfGestureCoach={record(kind){if(!started||done||step<0||step>=list.length)return;if(list[step][0]!==kind)return;step++;renderStep()}};
window.addEventListener("message",e=>{if(e.source!==parent||e.data?.type!=="elf-arcade-training-ended"||e.data.game!==game||done||step>=list.length)return;root.dataset.eaTrainingPhase="complete";if(village){villageCard("Try again?","No score was recorded.");coach.append(button("Try again","eaCoachRetry",()=>post("elf-arcade-training-retry")),button("Skip to game","eaCoachSkip",skip));return}coach.replaceChildren();const h=document.createElement("h2");h.textContent="Try again?";const p=document.createElement("p");p.textContent="No score was recorded.";coach.append(h,p,button("Try again","eaCoachRetry",()=>post("elf-arcade-training-retry")),button("Skip to game","eaCoachSkip",skip));});
renderIntro();
})();