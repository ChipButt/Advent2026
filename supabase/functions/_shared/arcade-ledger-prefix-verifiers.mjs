import {createVersionedSnowRun} from './arcade-snow-campaign-replay.mjs';
// Pure verifier for an explicitly requested cash-out of the CURRENT
// incomplete ledger unit. The caller must obtain seed, prior ledger and
// active elapsed time from the authenticated, server-owned attempt and
// atomically recheck its unit/revision at receipt commit. Never trust score.
import './arcade-matter-0200.mjs';
import './arcade-knockdown-endurance-engine.mjs';
import {VERSION as KNOCKDOWN,HZ as KNOCK_HZ,MAX_ROUND_TICKS,MAX_ROUNDS,MAX_BYTES} from './arcade-knockdown-endurance-replay.mjs';
import {createSnowRun,HZ as SNOW_HZ,MAX_TICKS,DISTRICTS,VERSION as SNOW} from './arcade-snow-campaign-engine-v2.mjs';
import {rewardActivity} from './arcade-reward-activity.mjs';
const E=globalThis.KnockdownEndurance;
const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const shape=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join(',')===keys;
const elapsedOk=(ticks,hz,elapsed,slack)=>Number.isFinite(elapsed)&&elapsed>=0&&ticks*1000/hz<=elapsed+slack;
export function verifyKnockdownRoundPrefix(seed,index,trace,elapsed){
 if(!int(seed,0,0xffffffff)||!int(index,0,MAX_ROUNDS)||!shape(trace,'round,shots,ticks')||trace.round!==index||!int(trace.ticks,0,MAX_ROUND_TICKS)||!Array.isArray(trace.shots)||trace.shots.length>6||JSON.stringify(trace).length>MAX_BYTES||!elapsedOk(trace.ticks,KNOCK_HZ,elapsed,750))throw Error('Invalid Knockdown cash-out proof');
 const s=E.makeRound(index,seed),shots=trace.shots;
 if(shots.length>s.spec.balls||!shots.every(p=>Array.isArray(p)&&p.length===2&&int(p[0],1,25000)&&int(p[1],-25000,-1)&&Math.hypot(...p)<=25001))throw Error('Illegal snowball launch');
 let tick=0,i=0;
 const launch=()=>{const p=shots[i++];return !!p&&E.launch(s,{x:p[0]/1000,y:p[1]/1000});};
 while(tick<trace.ticks){
  // A saved browser checkpoint may have extra settling ticks after the
  // independently reproduced terminal. Ignore ONLY the remainder with no
  // unconsumed launches; score and ticks come from the authoritative world.
  if(s.finished){if(i!==shots.length)throw Error('Knockdown proof continued after terminal');break;}
  if(E.ready(s)&&!launch())throw Error('Knockdown proof continued without a launch');
  E.step(s);tick++;
 }
 // A checkpoint can capture a real launch before the next physics tick.
 if(i<shots.length&&E.ready(s)&&!launch())throw Error('Illegal final snowball launch');
 if(i!==shots.length)throw Error('Unconsumed snowball launch');
 // Partial score is the exact native points already earned. Never grant
 // the full-clear bonus before the server's physics establishes all cans.
 const score=E.points(s),objective=s.cleared;
 if(!int(score,0,100000)||!int(objective,0,1000))throw Error('Invalid computed cash-out score');
 return {version:KNOCKDOWN,ticks:tick,score,objective,terminal:s.finished?(objective===s.cans.length?'cleared':'out-of-shots'):'cashout',eligible:objective>=3&&score>=300};
}
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',upgrades=[null,'power','capacity','pouches','boots'];
export function verifySnowDistrictPrefix(seed,prior,trace,elapsed,rules=null){
 const district=prior?.districts??0,banked=prior?.banked??0;
 if(!int(seed,0,0xffffffff)||!int(district,0,DISTRICTS-1)||!int(banked,0,500000)||!shape(trace,'controls,district,ticks')||trace.district!==district||!int(trace.ticks,0,MAX_TICKS)||typeof trace.controls!=='string'||trace.controls.length!==trace.ticks*4||!elapsedOk(trace.ticks,SNOW_HZ,elapsed,250))throw Error('Invalid Snow district cash-out proof');
 const {ticks,controls}=trace,run=createVersionedSnowRun(seed,{},prior,rules),reward=rewardActivity(ticks,SNOW_HZ);
 for(let t=0;t<ticks;t++){
  if(run.result().districts!==district)throw Error('Snow proof continued after district clear');
  let n=0;for(let j=0;j<4;j++){const v=alphabet.indexOf(controls[t*4+j]);if(v<0)throw Error('Invalid movement encoding');n=n*64+v;}
  const x=(n>>>11)-127,y=((n>>>3)&255)-127,u=n&7;
  if(Math.abs(x)>127||Math.abs(y)>127||u>4)throw Error('Invalid movement or upgrade');
  if(u){if(!run.upgrade(upgrades[u]))throw Error('Unavailable upgrade');reward.mark(t);}
  const p=run.state.player,px=p.x,py=p.y,d=run.eventEarned,h=run.helpers.length;
  run.step(x,y);if(Math.hypot(p.x-px,p.y-py)>.001||run.eventEarned!==d||run.helpers.length!==h)reward.mark(t);
 }
 const result=run.result(),score=Math.max(banked,result.score);
 if(!int(score,0,500000)||!int(result.objective,0,Number.MAX_SAFE_INTEGER)||!int(result.districts,district,district+1))throw Error('Invalid computed Snow cash-out score');
 return {version:SNOW,ticks,score,deltaScore:score-banked,objective:result.objective,rewardTicks:reward.ticks,eligible:result.eligible||banked>0,terminal:result.districts!==district?(run.stageDone?'campaign_clear':'district_clear'):'cashout',districts:result.districts};
}
