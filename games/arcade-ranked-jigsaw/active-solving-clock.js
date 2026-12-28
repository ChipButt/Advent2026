/* Only foreground, interactive puzzle time, not a player-visible timer. */
(function(root){'use strict';
function create(now=()=>performance.now(),idleMs=60000,maxGapMs=30000){
 let last=now(),eligible=false,idleUntil=last,pending=0;
 function advance(){const t=now(),gap=t-last;if(eligible&&gap>=0&&gap<=maxGapMs)pending+=Math.max(0,Math.min(t,idleUntil)-last);last=t;}
 return Object.freeze({
  set(on,refresh=false){advance();eligible=!!on;if(refresh&&eligible)idleUntil=last+idleMs;},
  activity(){advance();if(eligible)idleUntil=last+idleMs;},
  drain(){advance();const ms=Math.floor(pending);pending-=ms;return ms;},
  pending(){advance();return Math.floor(pending);},
  reset(){last=now();eligible=false;idleUntil=last;pending=0;}
 });
}
root.ElfJigsawActiveClock=Object.freeze({create});
})(globalThis);
