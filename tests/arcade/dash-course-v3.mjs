import assert from 'node:assert/strict';
import fs from 'node:fs';
import {seeded} from '../../supabase/functions/_shared/arcade-dash-replay.mjs';
import {createRun,startRun,spawnRow,advance,steer,jump,duck,releaseDuck,PLAYER_Z} from '../../supabase/functions/_shared/arcade-dash-engine-v3.mjs';
import {verifyDashEnduranceReplay} from '../../supabase/functions/_shared/arcade-dash-endurance-replay.mjs';
import {verifyDashCourseReplay,encodeDashControls} from '../../supabase/functions/_shared/arcade-dash-course-replay.mjs';
assert.equal(fs.readFileSync('games/arcade-ranked-christmas-dash/engine-v3.mjs','utf8'),fs.readFileSync('supabase/functions/_shared/arcade-dash-engine-v3.mjs','utf8'));
const golden=JSON.parse(fs.readFileSync('tests/arcade/dash-endurance-long-golden.json','utf8'));
const legacy=verifyDashEnduranceReplay(golden.seed,golden.trace,golden.trace.ticks/60*1000+250);
assert.equal(legacy.version,'dash-endurance-replay-v2');
let count=0,rows=0,forced=0,manholes=0,kinds=new Set(),sizes=new Set();
for(let seed=1;seed<=100;seed++){
 const r=createRun(seeded(seed));startRun(r);
 for(let i=0;i<200;i++){
  r.distance=i*50;r.objects=[];spawnRow(r);const coins=r.objects.filter(o=>o.kind==='gift');
  const hazards=r.objects.filter(o=>o.kind!=='gift');sizes.add(coins.length);count+=coins.length;rows++;
  for(const o of hazards){kinds.add(o.kind);if(o.kind==='manhole')manholes++;}
  const safe=[0,1,2].filter(l=>!hazards.some(o=>o.lane===l));if(i<5)assert.ok(safe.length>=1,'Opening must have a clear route');
  if(!safe.length){forced++;assert.ok(hazards.some(o=>['crate','arch','manhole'].includes(o.kind)));assert.ok(coins.length&&hazards.filter(o=>o.lane===coins[0].lane).every(o=>o.kind!=='snowman'));}
 }
}
assert.deepEqual([...sizes].sort(),[1,2,4,5]);assert.ok(Math.abs(count/rows-3)<.05);assert.equal(kinds.size,4);
console.log('20,000 deterministic course rows:',{rows,forced,manholes,meanCoins:count/rows,sizes:[...sizes].sort()});
// Actual integration: exercise each hazard in an isolated deterministic engine
// with genuine controls at sane lead time; failed manhole must actually end.
for(const kind of ['crate','arch','manhole']){
 const run=createRun(()=>.5);startRun(run);run.spawnIn=1e9;
 run.objects=[{id:1,kind,lane:1,z:PLAYER_Z-3,hit:false}];
 if(kind==='arch')duck(run,true);else jump(run);
 let ev=[];for(let t=0;t<50&&run.status==='running';t++)ev.push(...advance(run,1/60));
 assert.equal(run.status,'running');assert.ok(ev.some(e=>e.type==='dodge'&&e.kind===kind));
}
const bad=createRun(()=>.5);startRun(bad);bad.spawnIn=1e9;bad.objects=[{id:1,kind:'manhole',lane:1,z:PLAYER_Z-3,hit:false}];
for(let t=0;t<50&&bad.status==='running';t++)advance(bad,1/60);
assert.equal(bad.crashKind,'manhole');assert.equal(bad.status,'over');
// Continuous seeded replay and actual collision sequence, not a visual proxy.
const plan=JSON.parse(fs.readFileSync(process.env.DASH_COURSE_PLAN||'tests/arcade/dash-course-v3-golden.json','utf8'));
const verified=verifyDashCourseReplay(plan.seed,{ticks:plan.ticks,controls:plan.controls},plan.ticks/60*1000+250);
assert.equal(verified.score,plan.score);assert.equal(verified.gifts,plan.gifts);assert.equal(verified.terminal,'crash');
assert.throws(()=>verifyDashCourseReplay(plan.seed,{ticks:plan.ticks+1,controls:plan.controls+'A'},plan.ticks/60*1000+300),/continued after crash/);
console.log('V3 replay success/terminal',verified);
// Strong deterministic route-choice audit at real 60 Hz, not a promise of
// perfect human play. Each seed uses the same public encounter geometry; no
// look-ahead into future RNG draws. Follow coin lanes / clear paths and respond
// to actual obstacles. All 60 must remain mechanically traversable to 200 s.
let scoreTotal=0,ticketRate=0;
for(let seed=1;seed<=60;seed++){
 const r=createRun(seeded(seed));startRun(r);let last=-100,hold=0;
 for(let t=0;t<12000&&r.status==='running';t++){
  const closest=r.objects.filter(o=>o.kind!=='gift'&&!o.hit&&o.z<=PLAYER_Z+.65).sort((a,b)=>b.z-a.z)[0];
  if(closest){
   const around=r.objects.filter(o=>!o.hit&&Math.abs(o.z-closest.z)<=14&&o.z<=PLAYER_Z+.65);
   const reward=around.find(o=>o.kind==='gift');
   const safe=reward?.lane??[0,1,2].find(l=>!around.some(o=>o.kind!=='gift'&&o.lane===l))??[0,1,2].find(l=>!around.some(o=>o.kind==='snowman'&&o.lane===l));
   if(safe!==undefined&&r.lane!==safe&&closest.z<PLAYER_Z-8&&t-last>=8){steer(r,safe-r.lane);last=t;}
   const h=r.objects.filter(o=>o.kind!=='gift'&&!o.hit&&o.lane===r.lane&&o.z<=PLAYER_Z+.65).sort((a,b)=>b.z-a.z)[0];
   const tt=h?(PLAYER_Z-h.z)/r.speed:99;
   if(['crate','manhole'].includes(h?.kind)&&tt<.26&&tt>.08&&r.jumpY===0&&r.slide===0)jump(r);
   if(h?.kind==='arch'&&tt<.4&&tt>-.05&&!r.slideHeld&&r.jumpY===0){duck(r,true);hold=t+34}
   if(r.slideHeld&&t>=hold&&(h?.kind!=='arch'||tt<-.05))releaseDuck(r);
  }else if(r.slideHeld&&t>=hold)releaseDuck(r);
  advance(r,1/60);
 }
 assert.equal(r.status,'running','Course safety failed at seed '+seed);assert.equal(r.speed,43);
 scoreTotal+=r.score;ticketRate+=Math.floor(r.score/2500)/(200/60);
}
console.log('60 seeded 200s safe-route trials', {meanRaw:Math.round(scoreTotal/60),meanTicketsPerMinute:(ticketRate/60).toFixed(2)});
