// V3 speed-limits pointer steering to the same 4 px/tick as joystick/keyboard.
// Adds bounded master-tier combat pressure, keeping scoring caps and historic V1/V2 receipts.
import {createInvaders} from './arcade-invaders-engine-v3.mjs';
export {createInvaders};
export const VERSION='invaders-replay-v3',MAX_TICKS=432000;
export const CONTROL_ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const integer=(v,l,h)=>Number.isSafeInteger(v)&&v>=l&&v<=h;
export function verifyInvadersReplay(seed,trace,elapsed,allowPartial=false){
 if(!integer(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='controls,ticks')throw Error('Invalid replay shape');
 const {ticks,controls}=trace;if(!integer(ticks,1,MAX_TICKS)||typeof controls!=='string'||controls.length!==ticks*2||!Number.isFinite(elapsed)||ticks*1000/60>elapsed+250)throw Error('Invalid replay timing or limits');
 const g=createInvaders(seed);let rewardTicks=0;
 for(let t=0;t<ticks;t++){
  const hi=CONTROL_ALPHABET.indexOf(controls[t*2]),lo=CONTROL_ALPHABET.indexOf(controls[t*2+1]);if(hi<0||lo<0)throw Error('Invalid invader control');
  const n=hi*64+lo,x=n>>3,bits=n&7;if(x>361)throw Error('Invalid invader control');
  if(g.state.game.state==='over')throw Error('Replay continued after terminal');
  const prior=g.state.objective;g.step(t,x?(x-1)*10:-1,bits);
  if(x||bits||g.state.objective>prior)rewardTicks++;
 }
 const {game,objective}=g.state,terminal=game.state==='over';
 if(!allowPartial&&!terminal&&ticks!==MAX_TICKS||!integer(game.score,0,7200000))throw Error('Incomplete invaders replay');
 return {version:VERSION,ticks,score:game.score,objective,rewardTicks,eligible:game.score>=100&&objective>=5,terminal:terminal?game.state:allowPartial?'cashout':'ranked-cap'};
}
