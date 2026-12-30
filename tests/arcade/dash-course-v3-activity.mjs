import assert from 'node:assert/strict';
import {seeded} from '../../supabase/functions/_shared/arcade-dash-replay.mjs';
import {createRun,startRun,advance,steer,jump,duck,releaseDuck,PLAYER_Z} from '../../supabase/functions/_shared/arcade-dash-engine-v3.mjs';
import {verifyDashCourseReplay,encodeDashControls} from '../../supabase/functions/_shared/arcade-dash-course-replay.mjs';
function trial(seed,policy,dir=1){
 const r=createRun(seeded(seed));startRun(r);let controls='',heldUntil=0,ops,starts=0;
 for(let t=0;t<12000&&r.status==='running';t++){
  ops=[];const send=op=>{ops.push(op);if(op==='left'||op==='right'){steer(r,op==='left'?-1:1);starts++;}if(op==='jump'){if(jump(r))starts++;}if(op==='duckDown'){if(duck(r,true))starts++;heldUntil=t+34;}if(op==='duckUp')releaseDuck(r);};
  if(policy==='nudge'&&t===5)send(dir<0?'left':'right');
  if(policy==='late'&&t===360)send(dir<0?'left':'right');
  if(policy==='single-duck'&&t===5)send('duckDown');
  if(policy==='single-duck'&&t===340)send('duckUp');
  if(policy==='stationary'){
   const h=r.objects.filter(o=>o.kind!=='gift'&&!o.hit&&o.lane===r.lane&&o.z<=PLAYER_Z+.65).sort((a,b)=>b.z-a.z)[0],tt=h?(PLAYER_Z-h.z)/r.speed:99;
   if(['crate','manhole'].includes(h?.kind)&&tt<.26&&tt>.08&&r.jumpY===0&&r.slide===0)send('jump');
   if(h?.kind==='arch'&&tt<.4&&tt>-.05&&!r.slideHeld&&r.jumpY===0)send('duckDown');
   if(r.slideHeld&&t>=heldUntil&&(h?.kind!=='arch'||tt<-.05))send('duckUp');
  }
  controls+=encodeDashControls(ops);advance(r,1/60);
 }
 const trace={ticks:controls.length,controls},v=verifyDashCourseReplay(seed,trace,controls.length/60*1000+250,r.status==='running');
 return {trace,v,starts};
}
for(let seed=1;seed<=500;seed++)for(const dir of [-1,1]){
 for(const policy of ['nudge','idle','late'])assert.equal(trial(seed,policy,dir).v.eligible,false,policy+' '+seed);
}
for(let seed=1;seed<=100;seed++)assert.equal(trial(seed,'single-duck').v.eligible,false,'One held duck is not two intentional reactions');
// No requirement to change lane: legitimate fixed-lane jumps and crouches
// earn tickets on a traversable course, if the genuine activity gate is met.
let eligible=0,example;
for(let seed=1;seed<=1000;seed++){
 const r=trial(seed,'stationary');
 if(r.v.eligible&&r.v.score>=2500){eligible++;if(!example)example={seed,ticks:r.v.ticks,score:r.v.score,rewardTicks:r.v.rewardTicks,starts:r.starts};}
}
assert.ok(eligible>0,'Stationary skilled route must remain eligible');
console.log('PASS 1000 idle, 1000 initial-nudge, 1000 late-nudge, 100 one-duck proofs ineligible; stationary-skill examples',eligible,example);
