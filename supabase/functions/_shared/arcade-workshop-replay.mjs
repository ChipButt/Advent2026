import {rewardActivity} from './arcade-reward-activity.mjs';
import {VERSION,HZ,MAX_TICKS,MAX_ACTIONS,createWorkshopRun} from './arcade-workshop-engine-v1.mjs';
export {VERSION};
export function verifyWorkshopReplay(seed,trace,elapsedMs){
 if(!trace||typeof trace!=='object'||Object.keys(trace).sort().join(',')!=='actions,ticks'||!Number.isSafeInteger(trace.ticks)||trace.ticks<1||trace.ticks>MAX_TICKS||!Array.isArray(trace.actions)||trace.actions.length>MAX_ACTIONS)throw Error('Malformed replay');
 if(!Number.isFinite(elapsedMs)||elapsedMs+500<trace.ticks*1000/HZ)throw Error('Impossible elapsed');
 const game=createWorkshopRun(seed),reward=rewardActivity(trace.ticks,HZ);let pos=0;
 for(let tick=0;tick<trace.ticks;tick++){let n=0;while(pos<trace.actions.length&&trace.actions[pos]?.[0]===tick){const a=trace.actions[pos++];if(!Array.isArray(a)||++n>4)throw Error('Excess actions');game.action(a.slice(1));reward.mark(tick);}const prev=game.snapshot();game.step();const after=game.snapshot();if(after.defeated>prev.defeated||after.waves>prev.waves)reward.mark(tick);}
 if(pos!==trace.actions.length)throw Error('Invalid action tick');
 const result=game.snapshot();if(result.ticks!==trace.ticks)throw Error('Terminal tick mismatch');return {version:VERSION,rewardTicks:reward.ticks,...result};
}
