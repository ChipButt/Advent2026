import assert from 'node:assert/strict';import fs from 'node:fs';
import {ChimneyDrop,difficulty,verifyChimneyEndurance,packChimneyControl,CONTROL_ALPHABET as A,MAX_TICKS} from '../../supabase/functions/_shared/arcade-chimney-endurance-replay.mjs';
const x=JSON.parse(fs.readFileSync('tests/arcade/tunnel-endurance-long-golden.json')),trace=x.trace;
assert.equal(fs.readFileSync('games/arcade-ranked-chimney-drop-in/engine-endurance.js','utf8'),fs.readFileSync('supabase/functions/_shared/arcade-chimney-engine-v2.mjs','utf8'));
assert.equal(MAX_TICKS,432000);assert.equal(trace.ticks,11034);assert.deepEqual(verifyChimneyEndurance(x.seed,trace,trace.ticks*1000/60+250),x.verified);assert.equal(x.verified.terminal,'over');assert.ok(x.verified.eligible);assert.equal(Math.floor(x.verified.score/3000),16);
assert.throws(()=>verifyChimneyEndurance(x.seed,{ticks:7200,controls:trace.controls.slice(0,14400)},120250),/Incomplete/);
assert.throws(()=>verifyChimneyEndurance(x.seed,{ticks:trace.ticks+1,controls:trace.controls+'AA'},200000),/after terminal/);
assert.throws(()=>verifyChimneyEndurance(x.seed,{ticks:1,controls:'//'},1000),/target/);
assert.throws(()=>verifyChimneyEndurance(x.seed,trace,1),/timing/);
for(const seed of [0,1,2,12345,0xffffffff]){let g=new ChimneyDrop(seed);g.start();g.lookAhead=960;let t=0;while(g.status==='playing'&&t<30000){g.advance(1/60);t++;}assert.equal(g.status,'over');const v=verifyChimneyEndurance(seed,{ticks:t,controls:packChimneyControl(0,-1).repeat(t)},t*1000/60+250);assert.equal(v.rewardTicks,0);assert.equal(v.eligible,false);}
let prev=difficulty(0);for(let d=100;d<50000;d+=100){const now=difficulty(d);assert.ok(now.speed>=prev.speed&&now.interval<=prev.interval);prev=now;}assert.equal(prev.speed,300);assert.equal(prev.interval,145);
console.log('PASS Tunnel Drop 183.9s natural replay, prior cap incomplete, 16 Tickets, progressive speed/spacing and no-input rejection',x.verified);
