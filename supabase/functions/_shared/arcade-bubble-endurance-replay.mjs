// Exact native continuous bubble rules; legacy V1 remains independently replayable.
import {createBubble} from './arcade-bubble-engine-v2.mjs';
export {createBubble};
export const VERSION='bubble-replay-v2',MAX_TICKS=432000;
export const CONTROL_ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const integer=(v,l,h)=>Number.isSafeInteger(v)&&v>=l&&v<=h;
export function verifyBubbleReplay(seed,trace,elapsed,allowPartial=false){
 if(!integer(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='controls,ticks')throw Error('Invalid replay shape');
 const {ticks,controls}=trace;if(!integer(ticks,1,MAX_TICKS)||typeof controls!=='string'||controls.length!==ticks*2||!Number.isFinite(elapsed)||ticks*1000/60>elapsed+250)throw Error('Invalid replay timing');
 const g=createBubble(seed);let rewardTicks=0;
 for(let t=0;t<ticks;t++){
  const hi=CONTROL_ALPHABET.indexOf(controls[t*2]),lo=CONTROL_ALPHABET.indexOf(controls[t*2+1]);if(hi<0||lo<0)throw Error('Invalid cannon control');
  const n=hi*64+lo;if(n>2903||g.state.mode!=='playing')throw Error('Invalid or terminal cannon control');
  const prior=g.state.objective;if(n===1||n>=1453)g.swap();if(n>=2)g.fire((-3020+2*(n>=1453?n-1453:n-2))/1000);g.step(1/60);
  if(n||g.state.objective>prior)rewardTicks++;
 }
 const s=g.state,terminal=s.mode==='lose';if(!allowPartial&&!terminal&&ticks!==MAX_TICKS||!integer(s.score,0,700000000))throw Error('Incomplete bubble replay');
 return {version:VERSION,ticks,score:s.score,objective:s.objective,rewardTicks,eligible:s.objective>=1&&s.score>=300,terminal:terminal?'lose':allowPartial?'cashout':'ranked-cap',...(allowPartial?{completed_levels:s.completed}:{})};
}
