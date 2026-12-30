import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createSnowRun,MAP} from '../../games/arcade-ranked-snow-shoveller/engine-beach-logistics.mjs';
import {verifySnowDistrict} from '../../supabase/functions/_shared/arcade-snow-campaign-replay.mjs';
assert.equal(fs.readFileSync('games/arcade-ranked-snow-shoveller/engine-beach-logistics.mjs','utf8'),fs.readFileSync('supabase/functions/_shared/arcade-beach-logistics-engine-v1.mjs','utf8'));
const g=JSON.parse(fs.readFileSync('tests/arcade/beach-logistics-golden.json')),a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',up=['','power','capacity','pouches','boots'];
let prior=null,hand=0,deliver=0,seal=0,who={};const {F}=MAP;
for(const {trace,result} of g.districts){
 let run,coinsBefore,handAmount=0;
 run=createSnowRun(g.seed,{handoff(h,n){hand++;handAmount+=n;assert.equal(run.state.player.bag,0);assert.equal(h.bag,n);assert.ok(Math.hypot(h.x-run.state.player.x,h.y-run.state.player.y)<=.721);assert.ok(h.equipped);who[h.id]=(who[h.id]||0)+1},deposit(h,coins,amount){assert.ok(Math.hypot(h.x-F.x,h.y-F.y)<=(h===run.state.player?1.85:.61));assert.ok(amount>0);if(h!==run.state.player){deliver++;assert.equal(h.bag,0)}},rescue(h){seal++;assert.equal(h.carryingSeal,false);assert.ok(h.equipped);assert.ok(Math.hypot(h.x-F.x,h.y-F.y)<=.61)}},prior);
 for(let t=0;t<trace.ticks;t++){let n=0;for(let i=0;i<4;i++)n=n*64+a.indexOf(trace.controls[t*4+i]);if(n&7)assert.ok(run.upgrade(up[n&7]));run.step((n>>>11)-127,((n>>>3)&255)-127);for(const h of run.helpers)assert.ok(!h.sucking);for(const h of run.travelers){assert.ok(h.carryingSeal);assert.equal(h.equipped,false)}}
 const v=verifySnowDistrict(g.seed,prior,trace,trace.ticks*50+5000,'beach-logistics-v1');assert.deepEqual(v,result);prior=v.state;
}
assert.ok(hand>=2&&hand===deliver);assert.equal(seal,5);assert.ok(who.Pip&&who.Noel);
const idle=createSnowRun(g.seed);for(let n=0;n<1200;n++)idle.step(0,0);assert.equal(idle.helpers.length,0);assert.equal(idle.state.coins,0);assert.equal(idle.result().score,0);
console.log({hand,deliver,seal,who,banked:prior.banked});
