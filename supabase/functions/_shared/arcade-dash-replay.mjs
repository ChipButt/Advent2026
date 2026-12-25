// Versioned deterministic replay verifier. The imported engine is byte-identical to the native game engine.
import {createRun,startRun,advance,steer,jump,duck,releaseDuck} from './arcade-dash-engine-v1.mjs';
export const VERSION='christmas-dash-replay-v1',HZ=60,MAX_TICKS=7200,MAX_ACTIONS=900;
const commands=new Set(['left','right','jump','duckDown','duckUp','duckTap']);
export function seeded(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
export function makeDash(seed){if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw Error('Invalid server seed');const run=createRun(seeded(seed));startRun(run);return run}
export function applyDash(run,op){switch(op){case'left':steer(run,-1);break;case'right':steer(run,1);break;case'jump':jump(run);break;case'duckDown':duck(run,true);break;case'duckUp':releaseDuck(run);break;case'duckTap':duck(run,false);break;default:throw Error('Invalid input command')}}
export function verifyDashReplay(seed,trace,serverElapsedMs){
 if(!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='actions,ticks')throw Error('Invalid replay shape');
 const {ticks,actions}=trace;
 if(!Number.isSafeInteger(ticks)||ticks<1||ticks>MAX_TICKS||!Array.isArray(actions)||actions.length>MAX_ACTIONS)throw Error('Replay exceeds limits');
 if(!Number.isFinite(serverElapsedMs)||serverElapsedMs<0||ticks*1000/HZ>serverElapsedMs+250)throw Error('Replay runs ahead of server time');
 let lastTick=-1,atTick=new Set(),lastSteer=-999,lastJump=-999,lastDuck=-999;
 for(const e of actions){
  if(!Array.isArray(e)||e.length!==2||!Number.isInteger(e[0])||e[0]<0||e[0]>=ticks||e[0]<lastTick||!commands.has(e[1]))throw Error('Invalid replay input');
  const [t,op]=e;if(t!==lastTick){atTick=new Set();lastTick=t}
  if(atTick.has(op)||atTick.size>=2)throw Error('Too many inputs on one simulation tick');
  if(op==='left'||op==='right'){if(t-lastSteer<4)throw Error('Steering rate exceeded');lastSteer=t}
  if(op==='jump'){if(t-lastJump<2)throw Error('Jump input rate exceeded');lastJump=t}
  if(op==='duckDown'||op==='duckTap'){if(t-lastDuck<2)throw Error('Duck input rate exceeded');lastDuck=t}
  atTick.add(op);
 }
 const run=makeDash(seed);let cursor=0;
 for(let t=0;t<ticks;t++){
  if(run.status!=='running')throw Error('Replay continued after crash');
  while(cursor<actions.length&&actions[cursor][0]===t)applyDash(run,actions[cursor++][1]);
  advance(run,1/HZ);
 }
 if(cursor!==actions.length)throw Error('Unconsumed replay inputs');
 if(run.status!=='over'&&ticks!==MAX_TICKS)throw Error('Run was not complete');
 const score=run.score;if(!Number.isSafeInteger(score)||score<0||score>100000)throw Error('Invalid verified score');
 return {version:VERSION,ticks,score,gifts:run.gifts,distance:Math.floor(run.distance),terminal:run.status==='over'?'crashed':'time_limit'};
}
