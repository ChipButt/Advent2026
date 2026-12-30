/* Reward currency is presentation only, pinned to the authoritative start.
   Featured runs use the same score and 10:1 rate, subject to the daily cap.
   No game logic, proof, or settlement relies on this URL display flag. */
(()=>{"use strict";const q=new URLSearchParams(location.search),snow=q.get("arcade")==="ranked"&&q.get("arcadeReward")==="snowball"&&parent!==window;
window.elfArcadeRewardCount=n=>snow&&q.get("arcadeRewardCap")==="10"?Math.min(10,Math.max(0,Math.floor(Number(n)||0))):n;
window.elfArcadeRewardWord=(n=2,upper=false)=>{const word=snow?(n===1?"Snowball":"Snowballs"):(n===1?"Ticket":"Tickets");return upper?word.toUpperCase():word;};
if(!snow)return;
function apply(){for(const el of document.querySelectorAll('[data-ea-snowball-label]'))el.textContent=el.dataset.eaSnowballLabel;}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();})();
