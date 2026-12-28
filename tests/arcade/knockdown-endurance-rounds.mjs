import assert from 'node:assert/strict';
import fs from 'node:fs';
import {verifyKnockdownRound,VERSION} from '../../supabase/functions/_shared/arcade-knockdown-endurance-replay.mjs';
const E=globalThis.KnockdownEndurance;
assert.equal(fs.readFileSync('games/arcade-ranked-snowball-knockdown/physics-endurance.js','utf8'),fs.readFileSync('supabase/functions/_shared/arcade-knockdown-endurance-engine.mjs','utf8'));
const seed=1,rounds=[[[17375,-8853]],[[21006,-8063]],[[15588,-9000]],[[18652,-15104],[15096,-9804]],[[18203,-13225],[20284,-5435]],[[19605,-7526],[8172,-16038]],[[17486,-14160],[15154,-12272],[17607,-3742]],[[16989,-12343],[17612,-11437]]];
function run(index,shots){let s=E.makeRound(index,seed),ticks=0;for(const [x,y] of shots){assert.ok(E.ready(s));assert.ok(E.launch(s,{x:x/1000,y:y/1000}));while(!s.finished&&!E.ready(s)){E.step(s);ticks++;assert.ok(ticks<3601);}}return {s,trace:{round:index,ticks,shots,terminal:s.cleared===s.cans.length?'cleared':'out-of-shots'}};}
let score=0,total=0,cans=0;
for(const [index,shots] of rounds.entries()){const {s,trace}=run(index,shots);assert.ok(s.finished);assert.equal(trace.terminal,'cleared');const got=verifyKnockdownRound(seed,index,trace,trace.ticks*1000/60);assert.equal(got.terminal,'cleared');assert.equal(got.score,E.points(s));score+=got.score;total+=got.ticks;cans+=got.objective;}
assert.equal(total,1690);assert.ok(total>1500&&rounds.length>3);
const failed=E.makeRound(rounds.length,seed),shots=[];
while(!failed.finished){if(E.ready(failed)){shots.push([3000,-24000]);assert.ok(E.launch(failed,{x:3,y:-24}));}else E.step(failed);}
const {trace}=run(rounds.length,shots);
assert.equal(trace.terminal,'out-of-shots');const loss=verifyKnockdownRound(seed,rounds.length,trace,trace.ticks*1000/60);assert.equal(loss.terminal,'out-of-shots');assert.equal(failed.balls,0);
assert.throws(()=>verifyKnockdownRound(seed,0,{round:0,ticks:1,shots:[[18000,-11000]],terminal:'cleared'},10000),/Incomplete/);
assert.throws(()=>verifyKnockdownRound(seed,1,{...trace,round:0},100000),/Invalid/);
assert.throws(()=>verifyKnockdownRound(seed,8,{...trace,terminal:'cleared'},100000),/Incomplete/);
for(let i=0;i<15;i++){const r=E.roundSpec(i,seed);assert.equal(r.tier,Math.floor(i/3));}
assert.ok(E.roundSpec(60,seed).stacks[0].density>E.roundSpec(12,seed).stacks[0].density);
console.log('PASS Knockdown exact Matter replay: eight real clears beyond old 3 rounds/1500 ticks, cumulative physics '+total+' ticks, raw score '+score+', '+cans+' cans; genuine out-of-shots terminal verified. All five authored tiers retained, escalating weight/stability after tier 5.');
