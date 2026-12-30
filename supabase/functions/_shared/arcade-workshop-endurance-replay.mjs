import {rewardActivity} from './arcade-reward-activity.mjs';
import {VERSION,HZ,MAX_TICKS,MAX_ACTIONS,createWorkshopRun} from './arcade-workshop-endurance-engine.mjs';
export {VERSION,HZ,MAX_TICKS,MAX_ACTIONS};
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export function verifyWorkshopEnduranceReplay(seed,trace,elapsedMs,allowPartial=false){
 if(!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='actions,ticks'||!integer(trace.ticks,1,MAX_TICKS)||!Array.isArray(trace.actions)||trace.actions.length>MAX_ACTIONS||JSON.stringify(trace).length>1048576)throw Error('Malformed workshop endurance replay');
 if(!Number.isFinite(elapsedMs)||elapsedMs+500<trace.ticks*1000/HZ)throw Error('Impossible elapsed');
 const game=createWorkshopRun(seed),reward=rewardActivity(trace.ticks,HZ);let pos=0;
 for(let tick=0;tick<trace.ticks;tick++){let n=0;while(pos<trace.actions.length&&trace.actions[pos]?.[0]===tick){const a=trace.actions[pos++];if(!Array.isArray(a)||++n>4)throw Error('Excess actions');game.action(a.slice(1));reward.mark(tick);}const prev=game.snapshot();game.step();const after=game.snapshot();if(after.defeated>prev.defeated||after.waves>prev.waves)reward.mark(tick);}
 if(pos!==trace.actions.length)throw Error('Invalid action tick');
 const result=game.snapshot();
 if(result.ticks!==trace.ticks||!integer(result.score,0,10000000))throw Error('Terminal state mismatch');
 if(result.done&&result.terminal!=='lost')throw Error('Workshop terminal mismatch');
 if(!allowPartial&&!result.done&&!(trace.ticks===MAX_TICKS||trace.actions.length===MAX_ACTIONS&&trace.actions.at(-1)?.[0]===trace.ticks-1))throw Error('Ranked capacity boundary not reached');
 return {...result,version:VERSION,rewardTicks:reward.ticks,terminal:result.done?'lost':allowPartial?'cashout':'ranked-cap'};
}
