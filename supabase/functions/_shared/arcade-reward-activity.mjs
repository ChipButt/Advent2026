// Payout-only, never changes game score or replay validity.
// Verified interaction/progress time: union of five-second windows on either side of
// validated input / real engine movement / actual defense progress. Long idle gaps
// contribute no time. Marks are chronological; overlaps never pay twice.
export function rewardActivity(total,hz){
 if(!Number.isSafeInteger(total)||total<0||!Number.isSafeInteger(hz)||hz<1)throw Error('Invalid activity window');
 const radius=hz*5;let end=0,active=0,last=-1;
 return {mark(t){
  if(!Number.isSafeInteger(t)||t<0||t>total||t<last)throw Error('Invalid activity marker');
  last=t;const lo=Math.max(0,t-radius),hi=Math.min(total,t+radius);
  if(hi>end){active+=Math.max(0,hi-Math.max(lo,end));end=hi}
 },get ticks(){return active}};
}
export function rewardActiveTicks(version,trace,verified){
 const total=verified.ticks;
 if(['snow-shoveller-replay-v1','village-hunt-replay-v1','workshop-watch-replay-v1'].includes(version)){
  if(!Number.isSafeInteger(verified.rewardTicks)||verified.rewardTicks<0||verified.rewardTicks>total)throw Error('Missing verified activity');
  return verified.rewardTicks;
 }
 if(version==='cookie-co-replay-v1'||version==='knockdown-replay-v1'||version==='sweets-replay-v1')return total;
 const counter=rewardActivity(total,60);
 for(const a of trace.actions||[])counter.mark(a[0]);
 return counter.ticks;
}
