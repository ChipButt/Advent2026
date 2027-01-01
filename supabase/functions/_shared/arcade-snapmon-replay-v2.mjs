import {makeGame,start,nextLevel,turn,step} from './arcade-snapmon-engine-v2.mjs';
export const VERSION='snapmon-endurance-replay-v2',MAX_TICKS=432000,HZ=60,CONTROLS='ABCD',DIFFICULTIES=['easy','normal','hard'];
const integer=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
// This transition is also the browser's fixed-step contract. Waiting on a
// life or level screen consumes no simulation ticks; the next actual tick
// starts the surviving life or next level from the same state.
export function replayTick(s,d){if(s.phase==='over')throw Error('Control after terminal');if(s.phase==='level')nextLevel(s);if(s.phase==='ready')start(s);turn(s,d);step(s,1/HZ);}
export function replayState(seed,ticks,controls,difficulty=2){const s=makeGame(DIFFICULTIES[difficulty-1],seed);for(let i=0;i<ticks;i++)replayTick(s,CONTROLS.indexOf(controls[i]));return s;}
export function verifySnapMonReplay(seed,trace,elapsed,allowPartial=false,difficulty=2){
 if(!integer(seed,0,0xffffffff)||!integer(difficulty,1,3)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='controls,ticks')throw Error('Invalid SnapMon replay shape');
 const {ticks,controls}=trace;
 if(!integer(ticks,1,MAX_TICKS)||typeof controls!=='string'||controls.length!==ticks||!/^[ABCD]+$/.test(controls)||!Number.isFinite(elapsed)||ticks*1000/HZ>elapsed+250)throw Error('Invalid SnapMon timing or controls');
 const s=replayState(seed,ticks,controls,difficulty);
 if(!allowPartial&&s.phase!=='over'&&ticks!==MAX_TICKS)throw Error('Incomplete SnapMon replay');
 if(!integer(s.score,0,100000000)||!integer(s.eaten,0,432000))throw Error('Invalid verified score');
 return {version:VERSION,ticks,score:s.score,objective:s.eaten,rewardTicks:s.eaten>0?ticks:0,eligible:s.eaten>=5&&ticks>=300&&s.score>=50,terminal:s.phase==='over'?'over':allowPartial?'cashout':'ranked-cap'};
}
