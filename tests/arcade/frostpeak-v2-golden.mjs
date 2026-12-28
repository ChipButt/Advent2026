// Exact deterministic Frostpeak v2 regression; historic v1 goldens remain independent.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createSki,verifySkiReplay,MAX_TICKS,CONTROL_ALPHABET as A} from '../../supabase/functions/_shared/arcade-ski-endurance-replay.mjs';
const golden=JSON.parse(fs.readFileSync('tests/arcade/frostpeak-v2-golden.json','utf8'));
assert.equal(golden.verified.version,'ski-endurance-replay-v2');assert.equal(MAX_TICKS,432000);
const {seed,trace,verified}=golden,elapsed=trace.ticks*1000/60+250;
assert.deepEqual(verifySkiReplay(seed,trace,elapsed),verified);
assert.equal(verified.terminal,'wipeout');assert.equal(verified.eligible,true);
assert.equal(Math.floor(verified.score/25),10);assert.equal(Math.floor(verified.score/250),1);
assert.throws(()=>verifySkiReplay(seed,{...trace,score:999999},elapsed),/shape/);
assert.throws(()=>verifySkiReplay(seed,trace,100),/timing/);
assert.throws(()=>verifySkiReplay(seed,{ticks:trace.ticks+1,controls:trace.controls+'Po'},elapsed+1000),/terminal/);
assert.throws(()=>verifySkiReplay(seed,{ticks:1,controls:'//' },1000),/control/);
assert.throws(()=>verifySkiReplay(seed,{ticks:1,controls:'!o'},1000),/control/);
assert.throws(()=>verifySkiReplay(seed,{ticks:1,controls:'P'},1000),/timing/);
assert.throws(()=>verifySkiReplay(seed,{ticks:1,controls:'Po'},1000),/Incomplete/);
assert.throws(()=>verifySkiReplay(seed,{ticks:MAX_TICKS+1,controls:'Po'.repeat(MAX_TICKS+1)},8e6),/timing/);
const game=createSki(seed);let terminalTick=null;
for(let t=0;t<trace.ticks;t++){assert.equal(game.state.gameOver,false);const steer=A.indexOf(trace.controls[t*2])*64+A.indexOf(trace.controls[t*2+1])-1000;game.step(t,steer);if(game.state.gameOver)terminalTick=t+1}
assert.equal(terminalTick,trace.ticks);assert.equal(game.state.score,verified.score);
console.log('PASS v2 natural wipeout golden and malformed/forged proof rejections',verified);

// Long legal steering trace crosses the historical 160s boundary, reaches
// late-stage maximum speed, then genuinely wipes out. Never force terminal.
const long=JSON.parse(fs.readFileSync('tests/arcade/frostpeak-endurance-long-golden.json','utf8'));
const lt=long.trace,lg=createSki(long.seed);let maxSpeed=0;
for(let t=0;t<lt.ticks;t++){
 assert.equal(lg.state.gameOver,false);const steer=A.indexOf(lt.controls[t*2])*64+A.indexOf(lt.controls[t*2+1])-1000;
 lg.step(t,steer);maxSpeed=Math.max(maxSpeed,lg.state.speed);
 if(t===9599)assert.equal(lg.state.gameOver,false,'no old timed terminal');
}
assert.equal(lg.state.gameOver,true);assert.ok(lt.ticks>18000);assert.ok(maxSpeed>=360);
const result=verifySkiReplay(long.seed,lt,lt.ticks*1000/60+250);
assert.equal(result.score,13713);assert.equal(result.gates,334);assert.equal(result.metres,5363);assert.equal(result.eligible,true);
assert.throws(()=>verifySkiReplay(long.seed,{ticks:9600,controls:lt.controls.slice(0,19200)},161000),/Incomplete/);
// Idle or microscopic inputs cannot gain rank, even reaching early gates.
for(const seed of [0,1,2,3,42,123,987654,0xffffffff])for(const steer of [0,1]){
 const g=createSki(seed),n=steer+1000;let t=0;for(;t<5000&&!g.state.gameOver;t++)g.step(t,steer);
 assert.ok(g.state.gameOver);const r=verifySkiReplay(seed,{ticks:t,controls:(A[n>>6]+A[n&63]).repeat(t)},t*1000/60+250);
 assert.equal(r.rewardTicks,0);assert.equal(r.eligible,false);
}
console.log('PASS genuine 302.6-second endurance, historical cap crossed, max speed, idle/micro-input rejected',result);
// Controlled replay-boundary test uses the exact engine with ONLY the proof
// bound shortened in-memory. It proves branch semantics, not a 2h survival.
const shortSource=fs.readFileSync('supabase/functions/_shared/arcade-ski-endurance-replay.mjs','utf8').replace('MAX_TICKS=432000','MAX_TICKS=9600');
const short=await import('data:text/javascript;base64,'+Buffer.from(shortSource).toString('base64'));
const prefix=short.verifySkiReplay(long.seed,{ticks:9600,controls:lt.controls.slice(0,19200)},160250);
assert.equal(prefix.terminal,'ranked-cap');assert.equal(prefix.eligible,true);
assert.throws(()=>short.verifySkiReplay(long.seed,{ticks:9599,controls:lt.controls.slice(0,19198)},160250),/Incomplete/);
assert.throws(()=>short.verifySkiReplay(long.seed,{ticks:9601,controls:lt.controls.slice(0,19202)},160250),/timing/);
console.log('PASS exact nonterminal proof-boundary branch (controlled shortened cap only)');
