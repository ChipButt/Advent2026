// Deterministic Sorting Shift: actual seeded conveyor, one held item at a time, valid active bin.
import './arcade-sorting-engine-v1.mjs';
const {SortingShift,BINS}=globalThis.SortingShiftEngine;
export const VERSION='sorting-shift-replay-v1',HZ=60,MAX_TICKS=7200;
const integer=(v,l,h)=>Number.isSafeInteger(v)&&v>=l&&v<=h;
export function verifySortingReplay(seed,trace,elapsed){
 if(!integer(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='actions,ticks')throw Error('Invalid replay shape');
 const {ticks,actions}=trace;if(!integer(ticks,1,MAX_TICKS)||!Array.isArray(actions)||actions.length>800||!Number.isFinite(elapsed)||ticks*1000/HZ>elapsed+250)throw Error('Invalid replay timing or limits');
 let prev=-1,count=0;
 for(const a of actions){
  if(!Array.isArray(a)||!integer(a[0],0,ticks)||a[0]<prev||!integer(a[2],1,500)||!['hold','release','sort'].includes(a[1])||a.length!==(a[1]==='sort'?4:3))throw Error('Invalid conveyor action');
  if(a[0]!==prev){count=0;prev=a[0];}if(++count>2)throw Error('Too many conveyor actions in one tick');
 }
 const game=new SortingShift(Math.random,{event:true,seed});game.start();
 let cursor=0,held=null,heldAt=-1;
 for(let t=0;t<=ticks;t++){
  while(cursor<actions.length&&actions[cursor][0]===t){
   const [,op,id,bin]=actions[cursor++];if(game.status!=='playing')throw Error('Action after terminal state');
   if(op==='hold'){const item=game.items.find(x=>x.id===id);if(held!==null||!item||item.x<-44||item.x>378||!game.hold(id))throw Error('Invalid held parcel');held=id;heldAt=t;}
   else {if(held!==id)throw Error('Parcel not held');if(op==='release')game.release(id);else{if(t-heldAt<1||!BINS.includes(bin))throw Error('Invalid sorting action');const r=game.sort(id,bin);if(r.type==='ignored')throw Error('Invalid parcel');game.consume();}held=null;}
  }
  if(game.status!=='playing'){if(t!==ticks)throw Error('Replay continued after terminal shift');break;}
  if(t===ticks)break;game.step(1/HZ);
 }
 if(cursor!==actions.length||game.status==='playing'||!integer(game.score,0,1000000))throw Error('Run was not complete');
 return {version:VERSION,ticks,score:game.score,objective:game.sorted,eligible:game.sorted>=6&&game.score>=600,terminal:game.status};
}
