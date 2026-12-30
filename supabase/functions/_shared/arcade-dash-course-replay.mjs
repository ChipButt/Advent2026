// Village Dash: exact existing physics, compact ordered controls, no gameplay timeout.
import {seeded,applyDash} from './arcade-dash-replay.mjs';
import {advance,createRun,startRun} from './arcade-dash-engine-v3.mjs';
export function makeDash(seed){const run=createRun(seeded(seed));startRun(run);return run}
import {rewardActivity} from './arcade-reward-activity.mjs';
export const VERSION='dash-endurance-replay-v3',HZ=60,MAX_TICKS=432000;
export const CONTROL_ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
export const COMMANDS=['left','right','jump','duckDown','duckUp','duckTap'];
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
export function encodeDashControls(ops){
 if(!Array.isArray(ops)||ops.length>2||ops.some(x=>!COMMANDS.includes(x))||(ops.length===2&&ops[0]===ops[1]))throw Error('Invalid controls');
 if(!ops.length)return CONTROL_ALPHABET[0];
 const i=COMMANDS.indexOf(ops[0]);if(ops.length===1)return CONTROL_ALPHABET[1+i];
 const j=COMMANDS.indexOf(ops[1]);return CONTROL_ALPHABET[7+i*5+j-(j>i?1:0)];
}
export function decodeDashControls(c){
 if(typeof c!=='string'||c.length!==1)throw Error('Invalid dash control');
 const n=CONTROL_ALPHABET.indexOf(c);if(n<0||n>36)throw Error('Invalid dash control');
 if(!n)return [];if(n<=6)return [COMMANDS[n-1]];
 const q=n-7,i=Math.floor(q/5),j=q%5;return [COMMANDS[i],COMMANDS[j>=i?j+1:j]];
}
export function verifyDashCourseReplay(seed,trace,elapsed,allowPartial=false){
 if(!int(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='controls,ticks')throw Error('Invalid replay shape');
 const {ticks,controls}=trace;
 if(!int(ticks,1,MAX_TICKS)||typeof controls!=='string'||controls.length!==ticks||!Number.isFinite(elapsed)||elapsed<0||ticks*1000/HZ>elapsed+250)throw Error('Invalid replay timing or limits');
 const run=makeDash(seed),activity=rewardActivity(ticks,HZ);let lastSteer=-999,lastJump=-999,lastDuck=-999,starts=0;
 for(let t=0;t<ticks;t++){
  if(run.status!=='running')throw Error('Replay continued after crash');
  for(const op of decodeDashControls(controls[t])){
   if(op==='left'||op==='right'){if(t-lastSteer<4)throw Error('Steering rate exceeded');lastSteer=t;}
   if(op==='jump'){if(t-lastJump<2)throw Error('Jump input rate exceeded');lastJump=t;}
   if(op==='duckDown'||op==='duckTap'){if(t-lastDuck<2)throw Error('Duck input rate exceeded');lastDuck=t;}
   const lane=run.lane,jumpY=run.jumpY,slide=run.slide,held=run.slideHeld;
   applyDash(run,op);
   const start=run.lane!==lane||(!jumpY&&run.jumpY>0)||(!slide&&run.slide>0)||(!held&&run.slideHeld);
   if(start)starts++; // A release alone is not a second deliberate control.
   if(start||run.slideHeld!==held)activity.mark(t);
  }
  // 60Hz authoritative simulation uses the identical original engine.
  advance(run,1/HZ);
 }
 if(!allowPartial&&run.status!=='over'&&ticks!==MAX_TICKS)throw Error('Incomplete dash replay');
 const distance=Math.floor(run.distance),score=run.score;
 if(!int(score,0,2000000)||!int(distance,0,309600)||!int(run.gifts,0,40000))throw Error('Invalid computed dash score');
 return {version:VERSION,ticks,score,distance,gifts:run.gifts,objective:distance,rewardTicks:activity.ticks,eligible:starts>=2&&activity.ticks>=600&&ticks>=600&&score>=500,terminal:run.status==='over'?'crash':allowPartial?'cashout':'ranked-cap'};
}
