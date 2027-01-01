import assert from 'node:assert/strict';
import fs from 'node:fs';
import {verifyKnockdownRoundPrefix,verifySnowDistrictPrefix} from '../../supabase/functions/_shared/arcade-ledger-prefix-verifiers.mjs';
import {verifyKnockdownRound} from '../../supabase/functions/_shared/arcade-knockdown-endurance-replay.mjs';
import {verifySnowDistrict,packSnow} from '../../supabase/functions/_shared/arcade-snow-campaign-replay.mjs';
const E=globalThis.KnockdownEndurance;
let s=E.makeRound(0,1),ticks=0,shots=[[17375,-8853]],checked=0;
assert.equal(E.launch(s,{x:17.375,y:-8.853}),true);
assert.equal(verifyKnockdownRoundPrefix(1,0,{round:0,ticks:0,shots},0).score,0);
while(!s.finished&&!E.ready(s)){
 E.step(s);ticks++;
 if(ticks%8===0||s.finished||s.cleared){
  const t={round:0,ticks,shots},v=verifyKnockdownRoundPrefix(1,0,t,ticks*1000/60);
  assert.equal(v.score,E.points(s));assert.equal(v.objective,s.cleared);assert.equal(v.ticks,ticks);checked++;
 }
}
assert.ok(s.finished);
const full={round:0,ticks,shots,terminal:'cleared'},terminal=verifyKnockdownRound(1,0,full,ticks*1000/60);
assert.deepEqual(verifyKnockdownRoundPrefix(1,0,{round:0,ticks,shots},ticks*1000/60),terminal);
assert.throws(()=>verifyKnockdownRoundPrefix(1,1,{round:0,ticks,shots},10000),/Invalid/);
assert.throws(()=>verifyKnockdownRoundPrefix(1,0,{round:0,ticks,shots,score:999999},10000),/Invalid/);
assert.throws(()=>verifyKnockdownRoundPrefix(1,0,{round:0,ticks,shots},0),/Invalid/);
assert.deepEqual(verifyKnockdownRoundPrefix(1,0,{round:0,ticks:ticks+1,shots},10000),terminal);
assert.throws(()=>verifyKnockdownRoundPrefix(1,0,{round:0,ticks:ticks+1,shots:[...shots,[1000,-1000]]},10000),/Illegal|terminal/);
const {seed,districts}=JSON.parse(fs.readFileSync('tests/arcade/snow-campaign-district-golden.json'));
let prior=null,snowChecked=0;
for(const {trace} of districts){
 const cut=Math.floor(trace.ticks*.75),partial={district:trace.district,ticks:cut,controls:trace.controls.slice(0,cut*4)};
 const v=verifySnowDistrictPrefix(seed,prior,partial,cut*50),r=verifySnowDistrict(seed,prior,trace,trace.ticks*50);
 assert.equal(v.terminal,'cashout');assert.equal(v.districts,trace.district);assert.equal(v.ticks,cut);assert.ok(v.score>=(prior?.banked??0)&&v.score<=r.score);assert.equal(v.deltaScore,v.score-(prior?.banked??0));assert.ok(v.rewardTicks<=v.ticks);
 assert.deepEqual(verifySnowDistrictPrefix(seed,prior,partial,cut*50),v); // retry exact
 const full=verifySnowDistrictPrefix(seed,prior,trace,trace.ticks*50);assert.equal(full.score,r.score);assert.equal(full.objective,r.objective);assert.equal(full.rewardTicks,r.rewardTicks);assert.equal(full.terminal,r.terminal);
 assert.throws(()=>verifySnowDistrictPrefix(seed,prior,{...partial,score:999999},cut*50),/Invalid/);
 assert.throws(()=>verifySnowDistrictPrefix(seed,prior,partial,0),/Invalid/);
 assert.throws(()=>verifySnowDistrictPrefix(seed,prior,{...partial,controls:'!!!!'+partial.controls.slice(4)},cut*50),/encoding/);
 assert.throws(()=>verifySnowDistrictPrefix(seed,prior,{district:trace.district,ticks:trace.ticks+1,controls:trace.controls+packSnow(0,0)},(trace.ticks+1)*50),/after district/);
 prior=r.state;snowChecked++;
}
const idle=verifySnowDistrictPrefix(seed,null,{district:0,ticks:200,controls:packSnow(0,0).repeat(200)},10000);assert.equal(idle.score,0);assert.equal(idle.rewardTicks,0);
const first=districts[0].trace;assert.throws(()=>verifySnowDistrictPrefix(seed,{...districts[0].result.state},first,first.ticks*50),/Invalid/);
console.log('PASS trusted partial ledger verifiers: '+checked+' real intermediate Knockdown physics states, '+snowChecked+' real Snow district prefixes and terminal parity, no client score/invalid time/stale unit/post-terminal/idle exploits.');
