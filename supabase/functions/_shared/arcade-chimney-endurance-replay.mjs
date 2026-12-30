// Versioned Tunnel Drop endless verification. V1 receipts remain dispatchable.
import './arcade-chimney-engine-v2.mjs';
export const VERSION='chimney-endurance-replay-v2',MAX_TICKS=432000,HZ=60,CONTROL_ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
export const {ChimneyDrop,passage,difficulty}=globalThis.ChimneyEnduranceEngine;
const integer=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
export function packChimneyControl(mask,target){const n=(target+1)*4+mask;return CONTROL_ALPHABET[n>>6]+CONTROL_ALPHABET[n&63]}
export function verifyChimneyEndurance(seed,trace,elapsed,allowPartial=false){
 if(!integer(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='controls,ticks')throw Error('Invalid Tunnel replay shape');
 const {ticks,controls}=trace;if(!integer(ticks,1,MAX_TICKS)||typeof controls!=='string'||controls.length!==ticks*2||!Number.isFinite(elapsed)||ticks*1000/HZ>elapsed+250)throw Error('Invalid Tunnel timing or limits');
 const game=new ChimneyDrop(seed);game.start();game.lookAhead=960;let rewardTicks=0,changes=0,prevMask=0,prevTarget=-1;
 for(let t=0;t<ticks;t++){
  if(game.status!=='playing')throw Error('Replay continued after terminal state');
  const hi=CONTROL_ALPHABET.indexOf(controls[t*2]),lo=CONTROL_ALPHABET.indexOf(controls[t*2+1]);if(hi<0||lo<0)throw Error('Invalid Tunnel control');
  const n=hi*64+lo,mask=n&3,target=(n>>2)-1;if(!integer(target,-1,360))throw Error('Invalid Tunnel target');
  if(mask!==prevMask||target!==prevTarget){changes++;prevMask=mask;prevTarget=target}
  if(mask===1||mask===2||target>=0&&Math.abs(target-game.x)>=2)rewardTicks++;
  game.input.left=Boolean(mask&1);game.input.right=Boolean(mask&2);game.setTarget(target===-1?null:target);game.advance(1/HZ);
 }
 if(!allowPartial&&game.status!=='over'&&ticks!==MAX_TICKS)throw Error('Incomplete Tunnel replay');
 if(!integer(game.score,0,6000000))throw Error('Invalid verified score');
 const objective=Object.values(game.collected).reduce((a,b)=>a+b,0);
 return {version:VERSION,ticks,score:game.score,objective,rewardTicks,eligible:changes>=4&&rewardTicks>=30&&ticks>=600&&objective>=2&&game.score>=500,terminal:game.status==='over'?'over':allowPartial?'cashout':'ranked-cap'};
}
