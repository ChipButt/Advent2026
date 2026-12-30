import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createSnowRun,MAP} from '../../games/arcade-ranked-snow-shoveller/engine-beach-sweep.mjs';
const {SUB,MW,MH,F}=MAP,run=createSnowRun(1),p=run.state.player,r=.8;
let samples=0,steps=0;
for(let t=0;t<55;t++){
 const before=run.field.slice(),oldX=p.x,oldY=p.y,room=run.cap()-p.bag;
 run.step(127,0);const mx=p.x-oldX,my=p.y-oldY,d=Math.hypot(mx,my);if(d<1e-7||room<.05)continue;
 const dx=mx/d,dy=my/d,ax=oldX+.82*dx,ay=oldY+.82*dy;
 let n=0,mass=0;const ids=[];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
  const i=y*MW+x;if(before[i]<=0)continue;
  const px=(x+.5)/SUB,py=(y+.5)/SUB,q=Math.min(1,Math.max(0,((px-ax)*dx+(py-ay)*dy)/d));
  if(Math.hypot(px-(ax+mx*q),py-(ay+my*q))<=r){ids.push(i);mass+=before[i];n++;}
 }
 if(mass<=room-1e-5){for(const i of ids)assert.equal(run.field[i],0);samples+=n;steps++;}
 if(p.bag>=run.cap()-.01)break;
}
assert.ok(samples>100&&steps>10,{samples,steps});
const held=run.field.slice(),oil=run.remaining(),coins=run.state.coins,bag=p.bag;
assert.ok(bag>0);for(let t=0;t<200;t++)run.step(0,0);assert.deepEqual(run.field,held);assert.equal(run.remaining(),oil);assert.equal(run.state.coins,coins);assert.equal(p.bag,bag);assert.equal(p.sucking,false);
// Holding against an impassable boundary also cannot clear or credit oil.
// Controlled fixture repositions only the player to reproduce a wall collision.
const wall=createSnowRun(1),q=wall.state.player;q.x=5.01;q.y=16.5;const old=wall.field.slice(),oldOil=wall.remaining();for(let t=0;t<60;t++)wall.step(-127,0);assert.equal(q.x,5.01);assert.equal(q.moving,false);assert.deepEqual(wall.field,old);assert.equal(wall.remaining(),oldOil);assert.equal(q.bag,0);assert.equal(wall.state.coins,0);
// Actual ranked trace is almost entirely moving, not an idle/wait strategy.
const g=JSON.parse(fs.readFileSync('tests/arcade/beach-sweep-golden.json'));let all=0,moving=0,first=0,firstMoving=0;const a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
for(const [z,{trace}] of g.districts.entries())for(let i=0;i<trace.controls.length;i+=4){let n=0;for(let k=0;k<4;k++)n=n*64+a.indexOf(trace.controls[i+k]);const dx=(n>>>11)-127,dy=((n>>>3)&255)-127;all++;if(!z&&first<740){first++;if(dx||dy)firstMoving++;}if(dx||dy)moving++;}
console.log({samples,steps,stationaryTicks:200,wallBlockedTicks:60,moving,all,activeRatio:moving/all,firstMoving,first});assert.ok(firstMoving/first>.90);assert.ok(moving/all>.90);
