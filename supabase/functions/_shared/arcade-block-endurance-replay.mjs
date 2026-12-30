// V2 uses the exact 12-stage V1 physics; only the packed input and natural
// termination / two-hour ranked boundary differ. V1 receipts stay immutable.
import {createBlockBreaker} from './arcade-block-replay.mjs';
export {createBlockBreaker};
export const VERSION='block-breaker-replay-v2',MAX_TICKS=432000;
export const CONTROL_ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const integer=(v,l,h)=>Number.isSafeInteger(v)&&v>=l&&v<=h;
export function verifyBlockReplay(seed,trace,elapsed,allowPartial=false){
 if(!integer(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='controls,ticks')throw Error('Invalid replay shape');
 const {ticks,controls}=trace;if(!integer(ticks,1,MAX_TICKS)||typeof controls!=='string'||controls.length!==ticks*2||!Number.isFinite(elapsed)||ticks*1000/60>elapsed+250)throw Error('Invalid replay timing or limits');
 const game=createBlockBreaker(seed);let rewardTicks=0;
 for(let t=0;t<ticks;t++){
  const hi=CONTROL_ALPHABET.indexOf(controls[t*2]),lo=CONTROL_ALPHABET.indexOf(controls[t*2+1]);if(hi<0||lo<0)throw Error('Invalid block control');
  const n=hi*64+lo,x=n>>3,bits=n&7;if(x>391)throw Error('Invalid block control');
  if(['gameOver','victory'].includes(game.state.state))throw Error('Replay continued after terminal');
  const prior=game.state.objective;game.step(t,x?(x-1)*10:-1,bits&3,bits>>2);
  if(x||bits||game.state.objective>prior)rewardTicks++;
 }
 const s=game.state,terminal=['gameOver','victory'].includes(s.state);
 if(!allowPartial&&!terminal&&ticks!==MAX_TICKS||!integer(s.score,0,1000000))throw Error('Incomplete block replay');
 return {version:VERSION,ticks,score:s.score,objective:s.objective,rewardTicks,eligible:s.score>=500&&s.objective>=5,terminal:terminal?s.state:allowPartial?'cashout':'ranked-cap'};
}
