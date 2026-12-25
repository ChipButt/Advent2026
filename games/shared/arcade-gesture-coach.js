/* Optional gesture pilot and non-scoring native practice coach. No auth,
   attempt ID, score, or result information is accepted or transmitted here. */
(() => {
"use strict";
const params=new URLSearchParams(location.search),game=document.documentElement.dataset.eaGame;
if(params.get("gesturePilot")!=="1"||!["snowy-crossing","christmas-dash","santa-invaders","christmas-village-hunt"].includes(game))return;
const coarse=matchMedia("(hover:none),(pointer:coarse)").matches,training=params.get("gestureTraining")==="1",root=document.documentElement;
root.dataset.eaGesture="true";
if(training)root.dataset.eaTraining="true";
const lessons={
 "snowy-crossing":[["up","Tap or swipe up","Hop forward"],["left","Swipe left","Hop one space left"],["right","Swipe right","Hop one space right"]],
 "christmas-dash":[["left","Swipe left","Change lane"],["right","Swipe right","Change lane"],["jump","Swipe up","Jump over obstacles"],["duckTap","Swipe down","Duck under obstacles"]],
 "santa-invaders":[["steer","Drag left or right","Move your snowman"],["fire","Tap to fire","Hold the Fire control for continuous shots"]],
 "christmas-village-hunt":[["move","Drag in the lower-left","Move while your finger is held"],["look","Drag across the right side","Look around"],["jump","Tap Jump","Hop over obstacles"],["sprint","Hold Sprint while moving","Watch your stamina"],["interact","Tap Take near a present","Get close first"]]
};
const startIds={"snowy-crossing":"start","christmas-dash":"startBtn","santa-invaders":"primaryButton","christmas-village-hunt":"startBtn"};
let mode=params.get("controls")==="buttons"?"buttons":"gestures",step=-1,coach,done=false,started=false;
const post=(type,extra={})=>parent.postMessage({type,game,...extra},"*");
function setMode(value,save=false){mode=value;root.dataset.eaControlMode=value;if(toggle){toggle.textContent=value==="buttons"?"Gesture controls":"Show controls";toggle.setAttribute("aria-pressed",String(value==="buttons"));}if(save)post("elf-arcade-control-pref",{mode:value});}
const toggle=document.createElement("button");toggle.type="button";toggle.id="eaGestureToggle";toggle.setAttribute("aria-label","Switch between gesture and button controls");
if(coarse){document.body.append(toggle);toggle.onclick=()=>setMode(mode==="buttons"?"gestures":"buttons",true);}
setMode(mode);
if(!training)return;
toggle.hidden=true;
/* The game’s original start and simulation run normally in a separate
   unranked iframe. The parent discards every replay message from it. */
coach=document.createElement("section");coach.id="eaGestureCoach";coach.setAttribute("aria-label","Learn the controls");coach.setAttribute("aria-live","polite");
document.body.append(coach);
root.dataset.eaTrainingPhase="intro";
const list=lessons[game];
function button(text,id,fn){const b=document.createElement("button");b.type="button";b.textContent=text;b.id=id;b.onclick=fn;return b}
function skip(){if(done)return;done=true;post("elf-arcade-training-done",{completed:step>=list.length,mode})}
function renderIntro(){
 coach.replaceChildren();const p=document.createElement("p");p.className="ea-coach-kicker";p.textContent="PRACTICE • NO SCORE";
 const h=document.createElement("h2");h.textContent="Try the controls";const copy=document.createElement("p");copy.textContent="Learn by playing. This practice run does not earn Tickets or affect your high score.";
 const native=document.getElementById(startIds[game]);const begin=button("Try it","eaCoachStart",()=>{if(started||!native||native.disabled)return;started=true;root.dataset.eaTrainingPhase="playing";step=0;native.click();renderStep()});
 begin.disabled=!native||native.disabled;
 if(native){const sync=()=>{begin.disabled=native.disabled};new MutationObserver(sync).observe(native,{attributes:true,attributeFilter:["disabled"]});}
 coach.append(p,h,copy,begin,button("Skip to game","eaCoachSkip",skip));
}
function renderStep(){
 if(done)return;coach.replaceChildren();const p=document.createElement("p");p.className="ea-coach-kicker";p.textContent="PRACTICE • "+Math.min(step+1,list.length)+"/"+list.length;coach.append(p);
 if(step>=list.length){root.dataset.eaTrainingPhase="complete";const h=document.createElement("h2");h.textContent="Ready to play!";coach.append(h,button("Play for Tickets","eaCoachPlay",skip));return}
 const [kind,title,caption]=list[step],h=document.createElement("h2");h.textContent=title;const copy=document.createElement("p");copy.textContent=caption;
 const cue=document.createElement("span");cue.className="ea-coach-cue";cue.dataset.kind=kind;cue.setAttribute("aria-hidden","true");cue.innerHTML='<i></i>';
 coach.append(h,copy,cue,button("Skip to game","eaCoachSkip",skip));
}
window.elfGestureCoach={record(kind){if(!started||done||step<0||step>=list.length)return;if(list[step][0]!==kind)return;step++;renderStep()}};
window.addEventListener("message",e=>{if(e.source!==parent||e.data?.type!=="elf-arcade-training-ended"||e.data.game!==game||done||step>=list.length)return;root.dataset.eaTrainingPhase="complete";coach.replaceChildren();const h=document.createElement("h2");h.textContent="Try again?";const p=document.createElement("p");p.textContent="No score was recorded.";coach.append(h,p,button("Try again","eaCoachRetry",()=>post("elf-arcade-training-retry")),button("Skip to game","eaCoachSkip",skip));});
renderIntro();
})();