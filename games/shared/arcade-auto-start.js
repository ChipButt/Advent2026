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