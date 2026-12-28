import {rewardActivity} from './arcade-reward-activity.mjs';
import {createSnowRun,HZ,MAX_TICKS,VERSION,DISTRICTS} from './arcade-snow-campaign-engine-v2.mjs';
export {HZ,MAX_TICKS,VERSION};
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', upgrades=[null,'power','capacity','pouches','boots'];
export function packSnow(x,y,upgrade=0){const n=((x+127)<<11)|((y+127)<<3)|upgrade;return alphabet[n>>>18]+alphabet[(n>>>12)&63]+alphabet[(n>>>6)&63]+alphabet[n&63];}
export function verifySnowReplay(seed,trace,elapsed){
 if(!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='controls,ticks')throw Error('Invalid replay shape');
 const {ticks,controls}=trace;if(!Number.isSafeInteger(ticks)||ticks<1||ticks>MAX_TICKS||typeof controls!=='string'||controls.length!==ticks*4||!Number.isFinite(elapsed)||elapsed<0||ticks*1000/HZ>elapsed+250)throw Error('Invalid replay limits');
 const run=createSnowRun(seed),reward=rewardActivity(ticks,HZ);
 for(let t=0;t<ticks;t++){if(run.stageDone)throw Error('Replay continued after campaign clear');let n=0;for(let j=0;j<4;j++){const v=alphabet.indexOf(controls[t*4+j]);if(v<0)throw Error('Invalid movement encoding');n=n*64+v;}
 const x=(n>>>11)-127,y=((n>>>3)&255)-127,u=n&7;if(Math.abs(x)>127||Math.abs(y)>127||u>4)throw Error('Invalid movement or upgrade');
 if(u){if(!run.upgrade(upgrades[u]))throw Error('Unavailable upgrade');reward.mark(t);}
 const p=run.state.player,px=p.x,py=p.y,d=run.eventEarned,h=run.helpers.length;run.step(x,y);if(Math.hypot(p.x-px,p.y-py)>.001||run.eventEarned!==d||run.helpers.length!==h)reward.mark(t);
 }
 if(!run.stageDone&&ticks!==MAX_TICKS)throw Error('Incomplete snow campaign replay');
 const result=run.result();if(!Number.isSafeInteger(result.score)||result.score<0||result.score>500000||result.districts<0||result.districts>DISTRICTS)throw Error('Invalid computed score');
 return {version:VERSION,ticks,rewardTicks:reward.ticks,...result};
}
// The prior state comes exclusively from the server's previous verified stage receipt.
export function verifySnowDistrict(seed,prior,trace,elapsed){
 if(!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='controls,district,ticks'||trace.district!==(prior?.districts??0))throw Error('Invalid district replay');
 const {ticks,controls}=trace;if(!Number.isSafeInteger(ticks)||ticks<1||ticks>MAX_TICKS||typeof controls!=='string'||controls.length!==ticks*4||!Number.isFinite(elapsed)||elapsed<0||ticks*1000/HZ>elapsed+250)throw Error('Invalid district replay limits');
 const run=createSnowRun(seed,{},prior),reward=rewardActivity(ticks,HZ),start=prior?.districts??0;
 for(let t=0;t<ticks;t++){if(run.result().districts!==start)throw Error('Replay continued after district clear');let n=0;for(let j=0;j<4;j++){const v=alphabet.indexOf(controls[t*4+j]);if(v<0)throw Error('Invalid movement encoding');n=n*64+v;}
 const x=(n>>>11)-127,y=((n>>>3)&255)-127,u=n&7;if(Math.abs(x)>127||Math.abs(y)>127||u>4)throw Error('Invalid movement or upgrade');if(u){if(!run.upgrade(upgrades[u]))throw Error('Unavailable upgrade');reward.mark(t);}
 const p=run.state.player,px=p.x,py=p.y,d=run.eventEarned,h=run.helpers.length;run.step(x,y);if(Math.hypot(p.x-px,p.y-py)>.001||run.eventEarned!==d||run.helpers.length!==h)reward.mark(t);}
 const result=run.result();if(result.districts!==start+1||!Number.isSafeInteger(result.score)||result.score<0||result.score>500000)throw Error('Incomplete or invalid district');
 return {version:VERSION,ticks,score:result.score,objective:result.objective,rewardTicks:reward.ticks,eligible:result.eligible,terminal:run.stageDone?'campaign_clear':'district_clear',state:run.checkpoint()};
}
