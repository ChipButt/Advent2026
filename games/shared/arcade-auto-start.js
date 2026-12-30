/* Arcade V4 display only. The game simulation retains its original
   raw scoring; the score service verifies the trace and settles final points. */
(()=>{"use strict";let policy=null;window.elfArcadePointsActive=()=>policy?.version==="score-v4"&&policy.points_basis==="native";
window.elfArcadeDisplayPoints=raw=>{if(!window.elfArcadePointsActive())return raw;const n=Number(raw);return Number.isFinite(n)?Math.max(0,Math.floor(n*10/policy.raw_score_step)):0};
if(new URLSearchParams(location.search).get("arcade")!=="ranked"||parent===window)return;
addEventListener("message",e=>{const m=e.data,d=m?.display_policy;if(e.source!==parent||m?.type!=="elf-arcade-init"||!d||d.version!=="score-v4"||d.points_basis!=="native"||!Number.isSafeInteger(d.raw_score_step)||d.raw_score_step<1||d.raw_score_step>1000000)return;policy=Object.freeze({version:d.version,points_basis:d.points_basis,raw_score_step:d.raw_score_step});});
})();
/* Ranked game help bridge. Only the actual parent can hold or resume the
 * native simulation. The opaque child never sees attempt credentials. */
(()=>{"use strict";if(new URLSearchParams(location.search).get("arcade")!=="ranked"||window.parent===window)return;
let holdToken=null;const hidePause=document.createElement("style");hidePause.textContent=`html[data-ea-parent-help] :is(#pauseOverlay,#pauseSheet,#menuSheet,#settingsSheet,#overlay,#paused){visibility:hidden!important}`+(new URLSearchParams(location.search).get("arcadeGame")==="snow-shoveller"?`html[data-ea-parent-help] #menu{visibility:hidden!important}`:"")+``;document.documentElement.append(hidePause);
window.addEventListener("message",e=>{const m=e.data;if(e.source!==parent||!m||!/^elf-arcade-help-(pause|resume)$/.test(m.type)||typeof m.token!=="string"||!/^[0-9a-f-]{36}$/i.test(m.token))return;
const phase=m.type.slice("elf-arcade-help-".length);let ok=false;
try{if(phase==="pause"){if(holdToken===m.token)ok=true;else if(!holdToken&&typeof window.elfArcadeHelpPause==="function"){ok=window.elfArcadeHelpPause(true,null,{previouslyFocused:m.previouslyFocused===true})===true;if(ok){holdToken=m.token;document.documentElement.dataset.eaParentHelp="true"}}}else if(holdToken===m.token){ok=window.elfArcadeHelpPause(false,m.receipt||null)===true;if(ok){holdToken=null;delete document.documentElement.dataset.eaParentHelp}}else if(!holdToken)ok=true;}catch(_){ok=false}
parent.postMessage({type:"elf-arcade-help-state",token:m.token,phase,ok},"*")});
})();
/* The player's single branded Start Game tap already authorised the
   ranked run. This adapter removes only duplicate native menu confirmation.
   It never creates an attempt, challenge, score or trace. */
(()=>{"use strict";
const p=new URLSearchParams(location.search),game=p.get("arcadeGame");
if(p.get("arcadeAutoStart")!=="1"||p.get("gestureTraining")==="1"||p.get("arcade")!=="ranked")return;
const buttons={"christmas-dash":"startBtn","north-pole-pizzeria":"playBtn","chimney-drop-in":"primaryButton","present-stack":"start","santas-sorting-shift":"primaryButton","snowball-knockdown":"playBtn","gift-bubble-shooter":"startBtn","block-breaker":"startGameButton","santa-invaders":"primaryButton","snow-shoveller":"startBtn","snowy-crossing":"start","tiny-ski-run":"startButton","christmas-village-hunt":"startBtn","snowy-sweets":"playButton","workshop-watch":"playButton","santas-arrow-escape":"playBtn","jigsaw":"startPuzzleButton","santa-letter-sort":"startButton"};
const id=buttons[game];if(!id)return;
let authorised=false,started=false,observer;
function check(){if(!authorised||started)return;const b=document.getElementById(id);if(!b||b.disabled||b.hidden||!b.isConnected||!b.getClientRects().length||getComputedStyle(b).visibility==="hidden")return;
 started=true;observer?.disconnect();b.click();requestAnimationFrame(()=>parent.postMessage({type:"elf-arcade-auto-started",game},"*"));
}
window.addEventListener("message",e=>{const m=e.data;if(e.source!==parent||m?.type!=="elf-arcade-init"||m.game!==game||!m.challenge||authorised)return;authorised=true;requestAnimationFrame(check)});
function observe(){observer=new MutationObserver(()=>requestAnimationFrame(check));observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["disabled","hidden","class","style"]});requestAnimationFrame(check)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",observe,{once:true});else observe();
})();
/* Reward currency is presentation only, pinned to the authoritative start.
   Featured runs use the same score and 10:1 rate, subject to the daily cap.
   No game logic, proof, or settlement relies on this URL display flag. */
(()=>{"use strict";const q=new URLSearchParams(location.search),snow=q.get("arcade")==="ranked"&&q.get("arcadeReward")==="snowball"&&parent!==window;
window.elfArcadeRewardCount=n=>snow?Math.min(10,Math.max(0,Math.floor(Number(n)||0))):n;
window.elfArcadeRewardWord=(n=2,upper=false)=>{const word=snow?(n===1?"Snowball":"Snowballs"):(n===1?"Ticket":"Tickets");return upper?word.toUpperCase():word;};
if(!snow)return;
function apply(){for(const el of document.querySelectorAll('[data-ea-snowball-label]'))el.textContent=el.dataset.eaSnowballLabel;}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();})();
