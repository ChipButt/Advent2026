import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createSnowRun,MAP} from '../../games/arcade-ranked-snow-shoveller/engine-beach-two-pass.mjs';
const {SUB,MW}=MAP,r=createSnowRun(1),p=r.state.player; // controlled location for isolated two-pass test
p.x=9;p.y=7.5;
const ix=Math.floor(11.4*SUB),iy=Math.floor(7.5*SUB),i=iy*MW+ix,b=r.baseline[i],half=Math.fround(b*.5);assert.ok(b>0);
let firstTick=-1,overlapTicks=0;
for(let t=0;t<20;t++){r.step(127,0);if(r.field[i]<b){if(firstTick<0)firstTick=t;else overlapTicks++;assert.equal(r.field[i],half);}}
assert.ok(firstTick>=0&&overlapTicks>3);assert.equal(r.field[i],half);
const held=r.field.slice(),oil=r.remaining(),bag=p.bag,coins=r.state.coins;for(let t=0;t<200;t++)r.step(0,0);assert.deepEqual(r.field,held);assert.equal(r.remaining(),oil);assert.equal(p.bag,bag);assert.equal(r.state.coins,coins);
let completed=-1;for(let t=0;t<20;t++){r.step(-127,0);if(r.field[i]===0&&completed===-1)completed=t;}
assert.ok(completed>=0);assert.equal(r.field[i],0);
// Tiny repeated direction oscillations while physically in the same spot cannot unlock pass two.
const q=createSnowRun(1),a=q.state.player;a.x=9;a.y=7.5;const j=Math.floor(10.4*SUB)+Math.floor(7.5*SUB)*MW,hh=Math.fround(q.baseline[j]*.5);
for(let t=0;t<5;t++)q.step(127,0);assert.equal(q.field[j],hh);
for(let t=0;t<400;t++)q.step(t%2?15:-15,0);assert.equal(q.field[j],hh);assert.ok(!q.passReady(j));
const wall=createSnowRun(1),w=wall.state.player;w.x=5.01;w.y=16.5;const old=wall.field.slice();for(let t=0;t<60;t++)wall.step(-127,0);assert.equal(w.x,5.01);assert.equal(w.moving,false);assert.deepEqual(wall.field,old);assert.equal(w.bag,0);assert.equal(wall.state.coins,0);
console.log({firstTick,continuousOverlapTicks:overlapTicks,firstHalf:half,secondPassTick:completed,stationaryTicks:200,tinyOscillationTicks:400,blockedTicks:60,final:q.field[j]});
