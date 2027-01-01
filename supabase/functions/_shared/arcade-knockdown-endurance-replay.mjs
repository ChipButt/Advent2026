import './arcade-matter-0200.mjs';
import './arcade-knockdown-endurance-engine.mjs';
const E=globalThis.KnockdownEndurance;
export const VERSION='knockdown-endurance-replay-v2',HZ=60,MAX_SHOT_TICKS=600,MAX_ROUND_TICKS=3600,MAX_ROUNDS=100000,MAX_BYTES=4096;
const integer=(x,l,h)=>Number.isSafeInteger(x)&&x>=l&&x<=h;
// Each round starts from the same deterministic authored layout and can be
// independently verified. Unbounded whole-run cost is avoided by checkpointing
// actual round terminals, not by capping a player's gameplay time.
export function verifyKnockdownRound(seed,index,trace,elapsed){
 if(!integer(seed,0,0xffffffff)||!integer(index,0,MAX_ROUNDS)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='round,shots,terminal,ticks'||trace.round!==index||!integer(trace.ticks,1,MAX_ROUND_TICKS)||!Array.isArray(trace.shots)||trace.shots.length<1||trace.shots.length>6||!Number.isFinite(elapsed)||trace.ticks*1000/HZ>elapsed+750||!['cleared','out-of-shots'].includes(trace.terminal)||JSON.stringify(trace).length>MAX_BYTES)throw Error('Invalid knockdown round replay');
 const s=E.makeRound(index,seed);let total=0;
 for(const shot of trace.shots){
  if(!Array.isArray(shot)||shot.length!==2||!integer(shot[0],1,25000)||!integer(shot[1],-25000,-1)||Math.hypot(...shot)>25001||!E.ready(s))throw Error('Illegal snowball launch');
  if(!E.launch(s,{x:shot[0]/1000,y:shot[1]/1000}))throw Error('Invalid launch');
  const before=total;
  while(!s.finished&&!E.ready(s)&&total-before<MAX_SHOT_TICKS){E.step(s);total++;}
  if(!s.finished&&!E.ready(s))throw Error('Unsettled shot');
 }
 // Matter's settling step count differs across JavaScript engines even for
 // identical allowed shots and an identical terminal. The client's tick count
 // is bounded above against elapsed time; the independently simulated tick
 // count is checked separately and exclusively used for scoring/ledger timing.
 const terminal=s.cleared===s.cans.length?'cleared':'out-of-shots',score=E.points(s);
 if(!s.finished||terminal!==trace.terminal||!integer(total,1,MAX_ROUND_TICKS)||total*1000/HZ>elapsed+250||!integer(score,0,100000))throw Error('Incomplete snowball terminal');
 return {version:VERSION,ticks:total,score,objective:s.cleared,terminal,eligible:s.cleared>=3&&score>=300};
}
