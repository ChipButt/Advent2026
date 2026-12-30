// Village Hunt v2: 25Hz, exact shared stage engine, five 6-bit symbols per tick.
import {createVillageRun,VERSION,HZ,MAX_TICKS} from './arcade-village-endurance-engine-v2.mjs';
import {rewardActivity} from './arcade-reward-activity.mjs';
export {VERSION,HZ,MAX_TICKS};
export const CONTROL_ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
export function encodeVillageControls(x,z,heading,sprint,jump,interact){
 if(!int(x,-127,127)||!int(z,-127,127)||!int(heading,0,65535)||heading%32!==0||[sprint,jump,interact].some(x=>typeof x!=='boolean'))throw Error('Invalid village control');
 const n=(x+127)*4194304+(z+127)*16384+(heading/32)*8+(sprint?1:0)+(jump?2:0)+(interact?4:0);
 return CONTROL_ALPHABET[(n>>>24)&63]+CONTROL_ALPHABET[(n>>>18)&63]+CONTROL_ALPHABET[(n>>>12)&63]+CONTROL_ALPHABET[(n>>>6)&63]+CONTROL_ALPHABET[n&63];
}
export function verifyVillageEnduranceReplay(seed,trace,elapsed,allowPartial=false){
 if(!int(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='controls,ticks')throw Error('Invalid replay shape');
 const {ticks,controls}=trace;
 if(!int(ticks,1,MAX_TICKS)||typeof controls!=='string'||controls.length!==ticks*5||!Number.isFinite(elapsed)||elapsed<0||ticks*1000/HZ>elapsed+250)throw Error('Invalid replay timing or limits');
 const run=createVillageRun(seed),reward=rewardActivity(ticks,HZ);let lastJump=-100,lastInteract=-100;
 for(let t=0;t<ticks;t++){
  if(run.terminal)throw Error('Replay continued after terminal');
  let n=0;for(let j=0;j<5;j++){const v=CONTROL_ALPHABET.indexOf(controls[t*5+j]);if(v<0)throw Error('Invalid village control');n=n*64+v;}
  const x=(n>>>22)-127,z=((n>>>14)&255)-127,heading=((n>>>3)&2047)*32,sprint=!!(n&1),jump=!!(n&2),interact=!!(n&4);
  if(x>127||z>127)throw Error('Invalid village movement');
  if(jump){if(t-lastJump<3)throw Error('Jump input rate exceeded');lastJump=t;}
  if(interact){if(t-lastInteract<3)throw Error('Interaction input rate exceeded');lastInteract=t;}
  const p=run.hero.group.position,px=p.x,py=p.y,pz=p.z,objective=run.state.totalDepot+run.state.totalHouses,gifts=run.state.totalGifts;
  run.step(x,z,heading,sprint,jump,interact);
  if(Math.hypot(p.x-px,p.y-py,p.z-pz)>.001||run.state.totalDepot+run.state.totalHouses!==objective||run.state.totalGifts!==gifts)reward.mark(t);
 }
 if(!allowPartial&&!run.terminal&&ticks!==MAX_TICKS)throw Error('Incomplete village replay');
 const result=run.result();
 if(!int(result.score,0,5000000)||!int(result.objective,0,MAX_TICKS)||!int(result.stages,0,MAX_TICKS/12)||!int(result.gifts,0,MAX_TICKS)||!int(result.lives,0,3)||result.delivered<result.stages*12||result.delivered>=result.stages*12+12||result.houses>7*(result.stages+1))throw Error('Invalid computed village result');
 return {version:VERSION,rewardTicks:reward.ticks,...result,...(allowPartial&&!run.terminal?{terminal:"cashout"}:{})};
}
