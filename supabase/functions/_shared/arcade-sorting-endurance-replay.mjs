// Exact V2 conveyor mechanics; one held parcel and at most two actions per tick.
import './arcade-sorting-engine-v2.mjs';
const {SortingShift,BINS}=globalThis.SortingShiftEnduranceEngine;
export {SortingShift,BINS};
export const VERSION='sorting-shift-replay-v2',HZ=60,MAX_TICKS=432000;
export const CONTROL_ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const integer=(v,l,h)=>Number.isSafeInteger(v)&&v>=l&&v<=h;
export function verifySortingReplay(seed,trace,elapsed,allowPartial=false){
 if(!integer(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='controls,ticks')throw Error('Invalid replay shape');
 const {ticks,controls}=trace;if(!integer(ticks,1,MAX_TICKS)||typeof controls!=='string'||controls.length!==ticks*2||!Number.isFinite(elapsed)||ticks*1000/HZ>elapsed+250)throw Error('Invalid replay timing');
 const game=new SortingShift(Math.random,{event:true,seed});game.start();let held=null,heldAt=-1,rewardTicks=0;
 for(let t=0;t<ticks;t++){
  const first=CONTROL_ALPHABET.indexOf(controls[t*2]),second=CONTROL_ALPHABET.indexOf(controls[t*2+1]);if(first<0||second<0||!first&&second||game.status!=='playing')throw Error('Invalid conveyor controls');
  const prior=game.sorted;for(const op of [first,second]){if(!op)continue;if(game.status!=='playing')throw Error('Action after terminal shift');
   if(op>=8){const item=game.items[op-8];if(held!==null||!item||item.x<-44||item.x>378||!game.hold(item.id))throw Error('Invalid held parcel');held=item.id;heldAt=t;}
   else{if(held===null)throw Error('Parcel not held');if(op===1)game.release(held);else{if(t-heldAt<1)throw Error('Parcel must be carried');const r=game.sort(held,BINS[op-2]);if(r.type==='ignored')throw Error('Invalid bin');game.consume();}held=null;}
  }
  if(game.status==='playing')game.step(1/HZ);if(first||second||game.sorted>prior)rewardTicks++;
  if(game.status!=='playing'&&t!==ticks-1)throw Error('Replay continued after terminal shift');
 }
 const terminal=game.status==='failed';if(!allowPartial&&!terminal&&ticks!==MAX_TICKS||!integer(game.score,0,6700000))throw Error('Incomplete sorting replay');
 return {version:VERSION,ticks,score:game.score,objective:game.sorted,rewardTicks,eligible:game.sorted>=6&&game.score>=600,terminal:terminal?'failed':allowPartial?'cashout':'ranked-cap'};
}
