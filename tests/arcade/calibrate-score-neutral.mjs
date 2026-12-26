import fs from 'node:fs';
import {makeDash,verifyDashReplay} from '../../supabase/functions/_shared/arcade-dash-replay.mjs';
import {advance} from '../../supabase/functions/_shared/arcade-dash-engine-v1.mjs';
import {verifyTwoGames,CHIMNEY,STACK} from '../../supabase/functions/_shared/arcade-two-replay.mjs';
import {createSki,verifySkiReplay} from '../../supabase/functions/_shared/arcade-ski-replay.mjs';
import {createCrossing,verifyCrossingReplay} from '../../supabase/functions/_shared/arcade-crossing-replay.mjs';
import {createInvaders,verifyInvadersReplay} from '../../supabase/functions/_shared/arcade-invaders-replay.mjs';
import {createBubble,verifyBubbleReplay} from '../../supabase/functions/_shared/arcade-bubble-replay.mjs';
import {createBlockBreaker,verifyBlockReplay} from '../../supabase/functions/_shared/arcade-block-replay.mjs';
const seedRng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const results={};
for(let seed=0;seed<64;seed++){
 let d=makeDash(seed),t=0;while(t<7200&&d.status==='running'){advance(d,1/60);t++}
 const v=verifyDashReplay(seed,{ticks:t,actions:[]},t*1000/60+1000);(results.dash??=[]).push({seed,...v});
 for(const version of [CHIMNEY,STACK]){
  const chimney=version===CHIMNEY,g=chimney?new globalThis.ChimneyEngine.ChimneyDrop(seed):new globalThis.PresentStackEngine.Game(seedRng(seed));if(chimney){g.start();g.lookAhead=960;}let t=0;while(t<7200&&g.status==='playing'){if(chimney){g.setTarget(null);g.advance(1/60)}else{g.step(1/60,{left:false,right:false,jump:false});g.drainEvents();}t++}
  const v=verifyTwoGames(version,seed,{ticks:t,actions:[]},t*1000/60+1000);(results[version]??=[]).push({seed,...v});
 }
 let ski=createSki(seed);t=0;while(t<9600&&!ski.state.gameOver){ski.step(t,0);t++}let sv=verifySkiReplay(seed,{ticks:t,actions:[]},t*1000/60+1000);(results.ski??=[]).push({seed,...sv});
}
for(const [g,rows] of Object.entries(results)){console.log(g,rows.length,'max',Math.max(...rows.map(r=>r.score)),'median',rows.map(r=>r.score).sort((a,b)=>a-b)[Math.floor(rows.length/2)],'any eligible',rows.some(r=>r.eligible),'max pace',Math.max(...rows.map(r=>r.score*60/Math.max(10,r.ticks/60))))}
fs.writeFileSync('neutral-score-probes.json',JSON.stringify(results,null,2));
