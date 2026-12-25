import {rewardActivity} from './arcade-reward-activity.mjs';
import {createSnowRun,HZ,MAX_TICKS} from './arcade-snow-engine-v1.mjs';
export const VERSION='snow-shoveller-replay-v1',MAX_ACTIONS=MAX_TICKS*2;
export {HZ,MAX_TICKS};
const upgrades=new Set(['power','capacity','pouches','boots']);
export function verifySnowReplay(seed,trace,serverElapsedMs){
 if(!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='actions,ticks')throw Error('Invalid replay shape');
 const {ticks,actions}=trace;if(!Number.isSafeInteger(ticks)||ticks<1||ticks>MAX_TICKS||!Array.isArray(actions)||actions.length>MAX_ACTIONS)throw Error('Replay exceeds limits');
 if(!Number.isFinite(serverElapsedMs)||serverElapsedMs<0||ticks*1000/HZ>serverElapsedMs+250)throw Error('Replay runs ahead of server time');
 let last=-1,move=false,upgrade=false;
 for(const a of actions){if(!Array.isArray(a)||!Number.isInteger(a[0])||a[0]<last||a[0]<0||a[0]>=ticks)throw Error('Invalid action tick');if(a[0]!==last){last=a[0];move=false;upgrade=false}
 if(a[1]==='move'){if(move||a.length!==4||!Number.isInteger(a[2])||!Number.isInteger(a[3])||Math.abs(a[2])>127||Math.abs(a[3])>127)throw Error('Invalid movement action');move=true}
 else if(a[1]==='upgrade'){if(upgrade||a.length!==3||!upgrades.has(a[2]))throw Error('Invalid upgrade action');upgrade=true}
 else throw Error('Unknown action')}
 const run=createSnowRun(seed),reward=rewardActivity(ticks,HZ);let x=0,y=0,cursor=0;
 for(let t=0;t<ticks;t++){if(run.stageDone)throw Error('Replay continued after district cleared');
 while(cursor<actions.length&&actions[cursor][0]===t){const a=actions[cursor++];reward.mark(t);if(a[1]==='move'){x=a[2];y=a[3]}else if(!run.upgrade(a[2]))throw Error('Unavailable upgrade')}
 const px=run.state.player.x,py=run.state.player.y,delivered=run.eventEarned;run.step(x,y);if(Math.hypot(run.state.player.x-px,run.state.player.y-py)>.001||run.eventEarned!==delivered)reward.mark(t)}
 const result=run.result();if(!Number.isSafeInteger(result.score)||result.score<0||result.score>11000)throw Error('Invalid computed score');
 return {version:VERSION,ticks,rewardTicks:reward.ticks,...result,score:result.eligible?result.score:0};
}
