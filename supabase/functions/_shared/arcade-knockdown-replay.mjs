import './arcade-matter-0200.mjs';
import './arcade-knockdown-engine-v1.mjs';
const E=globalThis.Knockdown;
export const VERSION='knockdown-replay-v1',MAX_ROUNDS=3,MAX_TICKS=1500;
const integer=(x,l,h)=>Number.isSafeInteger(x)&&x>=l&&x<=h;
export function verifyKnockdownReplay(seed,trace,elapsed){
 if(!integer(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='rounds,ticks'||!integer(trace.ticks,1,MAX_TICKS)||!Array.isArray(trace.rounds)||trace.rounds.length<1||trace.rounds.length>MAX_ROUNDS||!Number.isFinite(elapsed)||trace.ticks*1000/60>elapsed+250)throw Error('Invalid knockdown replay');
 let total=0,score=0,cans=0,clears=0;
 for(let i=0;i<trace.rounds.length;i++){
  const shots=trace.rounds[i];if(!Array.isArray(shots)||shots.length<1||shots.length>6)throw Error('Invalid snowball round');
  let s=E.makeRound(i,seed);
  for(const shot of shots){
   if(!Array.isArray(shot)||shot.length!==2||!integer(shot[0],1,25000)||!integer(shot[1],-25000,-1)||Math.hypot(...shot)>25001||!E.ready(s)||total>=MAX_TICKS)throw Error('Illegal snowball launch');
   if(!E.launch(s,{x:shot[0]/1000,y:shot[1]/1000}))throw Error('Invalid launch');
   while(!s.finished&&!E.ready(s)&&total<MAX_TICKS){E.step(s);total++;}
  }
  const all=s.cleared===s.cans.length;
  if(i<trace.rounds.length-1&&(!s.finished||!all||total>=MAX_TICKS))throw Error('Round not cleared');
  if(i===trace.rounds.length-1&&total<MAX_TICKS&&(!s.finished||all&&i<MAX_ROUNDS-1))throw Error('Snowball run is incomplete');
  score+=E.points(s);cans+=s.cleared;if(all)clears++;
 }
 if(total!==trace.ticks||!integer(score,0,1000000))throw Error('Simulation does not match trace');
 return {version:VERSION,ticks:total,score,objective:cans,cleared_rounds:clears,eligible:cans>=3&&score>=300};
}
