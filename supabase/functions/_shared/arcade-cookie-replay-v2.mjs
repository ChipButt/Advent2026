import {createOrderStream,levelForSuccess,patienceMs,validateOutcome,MAX_ORDERS,MAX_FROST_MARKS,MAX_SPRINKLE_MARKS,MAX_SWEETS} from './arcade-cookie-engine-v2.mjs';
export const VERSION='cookie-co-replay-v1',RULES='endurance-v2',PREFIX_RULES='endurance-prefix-v3',PREFIX_BYTES=1040384,MAX_PROOF_MS=7200000,MAX_PROOF_BYTES=1048576;
const integer=(n,l,h)=>Number.isSafeInteger(n)&&n>=l&&n<=h;
function unpack(value,width,limit,kinds=[]){
 if(typeof value!=='string'||value.length>Math.ceil(width*limit/3)*4||! /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value))throw Error('Invalid packed marks');
 const raw=atob(value);if(raw.length%width||raw.length>width*limit||btoa(raw)!==value)throw Error('Invalid packed marks');
 const marks=[];for(let i=0;i<raw.length;i+=width){let j=i;const row=[];if(width===5){const kind=kinds[raw.charCodeAt(j++)];if(kind===undefined)throw Error('Invalid packed mark kind');row.push(kind);}row.push(raw.charCodeAt(j)*256+raw.charCodeAt(j+1),raw.charCodeAt(j+2)*256+raw.charCodeAt(j+3));marks.push(row);}return marks;
}
function unpackOutcome(value){
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid packed order');
 if(Object.keys(value).join(',')==='expired')return value;
 if(Object.keys(value).sort().join(',')!=='bake,frost,oven,serve,shape,sprinkles,sweets')throw Error('Invalid packed order');
 return {...value,frost:unpack(value.frost,5,MAX_FROST_MARKS,['red','green','blue','white']),sprinkles:unpack(value.sprinkles,4,MAX_SPRINKLE_MARKS),sweets:unpack(value.sweets,5,MAX_SWEETS,['chocolate','gummy','stars'])};
}
export function verifyCookieEndurance(seed,trace,elapsed,rules=RULES,allowPartial=false){
 if(rules!==RULES&&rules!==PREFIX_RULES)throw Error('Invalid cookie rules');
 if(!integer(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='orders,ticks'||!integer(trace.ticks,1,MAX_PROOF_MS)||!Array.isArray(trace.orders)||trace.orders.length<(allowPartial?0:rules===PREFIX_RULES?1:3)||trace.orders.length>MAX_ORDERS||JSON.stringify(trace).length>MAX_PROOF_BYTES)throw Error('Invalid cookie endurance replay');
 if(!Number.isFinite(elapsed)||elapsed+250<trace.ticks)throw Error('Replay runs ahead of server time');
 const nextOrder=createOrderStream(seed);
 let openedMs=0,hearts=3,successful=0,score=0,rewardTicks=0,endedMs=0;
 for(const outcome of trace.orders){
  if(hearts===0)throw Error('Cookie replay continued after terminal');
  const order=nextOrder(successful),result=validateOutcome(order,unpackOutcome(outcome),successful,openedMs);
  if(!integer(result.endedMs,openedMs,trace.ticks)||!integer(result.nextOpenedMs,result.endedMs,trace.ticks+MAX_PROOF_MS))throw Error('Invalid order time');
  endedMs=result.endedMs;
  if(result.accepted){if(!integer(result.points,1,1000000))throw Error('Invalid order points');successful++;score+=result.points;rewardTicks+=endedMs-openedMs;}else{hearts--;}
  openedMs=result.nextOpenedMs;
 }
 const proofBytes=JSON.stringify(trace).length;
 let terminal='out-of-hearts',prefixReason=null;
 if(hearts===0){if(endedMs!==trace.ticks)throw Error('Cookie replay is not complete');}
 else if(allowPartial){
  if(trace.ticks>=openedMs+patienceMs(levelForSuccess(successful)))throw Error('Missing expired order');
  terminal='cashout';
 }else{
  if(rules!==PREFIX_RULES)throw Error('Cookie replay is not complete');
  terminal='ranked-cap';
  if(trace.ticks===MAX_PROOF_MS&&endedMs<=trace.ticks&&trace.ticks<openedMs+patienceMs(levelForSuccess(successful)))prefixReason='time';
  else if(endedMs===trace.ticks&&trace.orders.length===MAX_ORDERS)prefixReason='orders';
  else if(endedMs===trace.ticks&&proofBytes>=PREFIX_BYTES)prefixReason='bytes';
  else throw Error('Cookie replay has not reached a ranked proof limit');
 }

 if(!integer(score,0,1000000)||!integer(rewardTicks,0,trace.ticks)||((successful>0)!=(rewardTicks>0)))throw Error('Invalid verified cookie score');
 return {version:VERSION,rules,ticks:trace.ticks,score,successful,objective:successful,level:levelForSuccess(successful),terminal,rewardTicks,eligible:successful>0&&rewardTicks>0,...(rules===PREFIX_RULES?{prefixReason,lastOrderMs:endedMs,proofBytes}:{})};
}
