import {rewardActivity} from './arcade-reward-activity.mjs';
import {createVillageRun,VERSION,HZ,MAX_TICKS} from './arcade-village-engine-v1.mjs';
export {VERSION,HZ,MAX_TICKS};
export const MAX_ACTIONS=MAX_TICKS+1200;
export function verifyVillageReplay(seed,trace,serverElapsedMs){
 if(!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='actions,ticks')throw Error('Invalid replay shape');
 const {ticks,actions}=trace;if(!Number.isSafeInteger(ticks)||ticks<1||ticks>MAX_TICKS||!Array.isArray(actions)||actions.length>MAX_ACTIONS)throw Error('Replay exceeds limits');
 if(!Number.isFinite(serverElapsedMs)||serverElapsedMs<0||ticks*1000/HZ>serverElapsedMs+250)throw Error('Replay runs ahead of server time');
 let prev=-1,ops=new Set(),lastJump=-100,lastInteract=-100;
 for(const a of actions){if(!Array.isArray(a)||!Number.isInteger(a[0])||a[0]<prev||a[0]<0||a[0]>=ticks)throw Error('Invalid action tick');if(a[0]!==prev){prev=a[0];ops=new Set()}if(ops.has(a[1]))throw Error('Repeated action on tick');ops.add(a[1]);
 if(a[1]==='move'){if(a.length!==6||!Number.isInteger(a[2])||!Number.isInteger(a[3])||Math.abs(a[2])>127||Math.abs(a[3])>127||!Number.isInteger(a[4])||a[4]<0||a[4]>65535||typeof a[5]!=='boolean')throw Error('Invalid movement')}
 else if(a[1]==='jump'||a[1]==='interact'){if(a.length!==2)throw Error('Invalid action');if(a[1]==='jump'){if(a[0]-lastJump<3)throw Error('Jump input rate exceeded');lastJump=a[0]}else{if(a[0]-lastInteract<3)throw Error('Interaction input rate exceeded');lastInteract=a[0]}}
 else throw Error('Unknown input')}
 const run=createVillageRun(seed),reward=rewardActivity(ticks,HZ);let x=0,z=0,heading=Math.round(run.profile.dock*16384)%65536,sprint=false,cursor=0;
 for(let t=0;t<ticks;t++){if(run.terminal)throw Error('Replay continued after terminal');let jump=false,interact=false;while(cursor<actions.length&&actions[cursor][0]===t){const a=actions[cursor++];reward.mark(t);if(a[1]==='move'){[x,z,heading,sprint]=a.slice(2)}else if(a[1]==='jump')jump=true;else interact=true}
 const p=run.hero.group.position,px=p.x,py=p.y,pz=p.z,objective=run.state.sleighGifts+run.state.houseCount;run.step(x,z,heading,sprint,jump,interact);if(Math.hypot(p.x-px,p.y-py,p.z-pz)>.001||run.state.sleighGifts+run.state.houseCount!==objective)reward.mark(t)}
 if(!run.terminal)run.finish();const result=run.result();if(!Number.isSafeInteger(result.score)||result.score<0||result.score>10000)throw Error('Invalid computed score');
 return {version:VERSION,rewardTicks:reward.ticks,...result};
}
