// Parcel Stack endurance v2. The server uses the immutable challenge seed and
// exactly the same engine as the browser. Compact mask pairs are bounded proof,
// never a score or a gameplay timer. Legacy stack-replay-v1 is untouched.
import './arcade-stack-engine-v2.mjs';
import {rewardActivity} from './arcade-reward-activity.mjs';
const {Game}=globalThis.ParcelStackEngineV2;
export const RULES='endurance-v2',PREFIX_RULES='endurance-prefix-v3',VERSION='stack-replay-v1',HZ=60,MAX_PROOF_TICKS=432000,MAX_SCORE=2000000;
export const ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const integer=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
export function seeded(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;}}
export function verifyStackEndurance(seed,trace,elapsed,rules=RULES,allowPartial=false){
 if(rules!==RULES&&rules!==PREFIX_RULES)throw Error('Invalid rules');
 if(!integer(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='controls,ticks')throw Error('Invalid endurance replay shape');
 const {ticks,controls}=trace;
 if(!integer(ticks,1,MAX_PROOF_TICKS)||typeof controls!=='string'||controls.length!==Math.ceil(ticks/2)||!/^[A-Za-z0-9+/]+$/.test(controls)||!Number.isFinite(elapsed)||ticks*1000/HZ>elapsed+250)throw Error('Invalid endurance replay timing or limits');
 if(ticks%2&&(ALPHABET.indexOf(controls.at(-1))&7)!==0)throw Error('Invalid endurance replay padding');
 const game=new Game(seeded(seed)),activity=rewardActivity(ticks,HZ);
 let pushes=0;
 for(let t=0;t<ticks;t++){
  if(game.status!=='playing')throw Error('Replay continued after terminal state');
  const pair=ALPHABET.indexOf(controls[t>>1]),mask=t%2?pair&7:pair>>3;
  game.step(1/HZ,{left:!!(mask&1),right:!!(mask&2),jump:!!(mask&4)});
  // Only a successful crate push counts; jumping into a crate, walking or
  // incidental gravity-cleared rows do not constitute qualified interaction.
  if(game.drainEvents().some(e=>e.type==='push')){pushes++;activity.mark(t);}
 }
 const terminal=game.status==='over'&&['out-of-hearts','stack-overflow'].includes(game.terminalReason);
 if(!allowPartial&&!terminal&&(rules!==PREFIX_RULES||ticks!==MAX_PROOF_TICKS||game.status!=='playing'))throw Error('Run was not complete');
 if(!integer(game.score,0,MAX_SCORE)||!integer(game.lines,0,1200))throw Error('Invalid verified score');
 const rewardTicks=pushes?activity.ticks:0;
 return {version:VERSION,rules,ticks,score:game.score,objective:game.lines,level:game.level,pushes,eligible:game.lines>=1&&game.score>=10&&pushes>0&&rewardTicks>0,terminal:terminal?game.terminalReason:allowPartial?'cashout':'ranked-cap',rewardTicks};
}
