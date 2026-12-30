import assert from 'node:assert/strict';
import {createSnowRun,CLEAR_EPS,MAP} from '../../games/arcade-ranked-snow-shoveller/engine-scrap-rescue.mjs';
import fs from 'node:fs';
const {W,H,SUB,MW,F}=MAP;
const r=createSnowRun(0);
const first=r.state.ice[0];
function clearTile(run,x,y){assert.ok(run.passable(x,y));for(let yy=y*SUB;yy<(y+1)*SUB;yy++)for(let xx=x*SUB;xx<(x+1)*SUB;xx++)run.field[yy*MW+xx]=0;run.state.snow[y*W+x]=0;}
function clearArea(run,i){for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)clearTile(run,Math.floor(i.x)+dx,Math.floor(i.y)+dy);}
function clearPath(run,i){const x=Math.floor(i.x),y=Math.floor(i.y),startX=Math.floor(F.x),startY=Math.floor(F.y);for(let xx=startX;xx<=x;xx++)clearTile(run,xx,startY);for(let yy=startY;yy<=y;yy++)clearTile(run,x,yy);}
const same=()=>r.state.ice.find(q=>q.id===first.id);
r.state.player.x=first.x;r.state.player.y=first.y;for(let t=0;t<100;t++)r.step(0,0);
assert.ok(same()&&r.helpers.length===0&&r.travelers.length===0,'Touch and wait must not free');
clearArea(r,first);r.step(0,0);assert.ok(same()&&same().hp===0&&!same().connected&&r.helpers.length===0,'Surround cleared but no connected path');
clearPath(r,first);r.step(0,0);assert.ok(!same()&&r.travelers.length===1&&r.helpers.length===0,'Path unlocks unequipped traveler');
assert.equal(r.travelers[0].equipped,false);assert.equal(r.travelers[0].bag,0);
for(let t=0;t<20;t++){r.step(0,0);assert.equal(r.travelers[0].bag,0);assert.equal(r.helpers.length,0);}
let steps=20;while(r.travelers.length){r.step(0,0);steps++;assert.ok(steps<300);if(r.travelers.length){const h=r.travelers[0];assert.ok(r.tileClear(Math.floor(h.x),Math.floor(h.y)));assert.equal(h.bag,0);}}
assert.equal(r.helpers.length,1);assert.ok(r.state.saved.includes(first.id));assert.ok(Math.hypot(r.helpers[0].x-F.x,r.helpers[0].y-F.y)<.25);
console.log('PASS touching, isolated cleared zone, orthogonal path, unequipped walking'+steps+' ticks, recycler equip, active helper only on arrival');
// Diagonal corner is not a connection. Solid buildings cannot be traversed.
const d=createSnowRun(0),i=d.state.ice[0];clearArea(d,i);for(let x=5;x<=10;x++)clearTile(d,x,5);clearTile(d,10,6);d.step(0,0);assert.ok(d.state.ice.find(q=>q.id===i.id),'Diagonal contact must not free');
assert.ok(!d.passable(2,15)&&!d.tileClear(2,15));d.state.player.x=1.95;d.state.player.y=16.5;for(let k=0;k<20;k++)d.step(127,0);assert.ok(d.state.player.x<2,'Player cannot cross solid scrapyard shed');
assert.equal(fs.readFileSync('games/arcade-ranked-snow-shoveller/engine-scrap-rescue.mjs','utf8'),fs.readFileSync('supabase/functions/_shared/arcade-scrap-rescue-engine-v1.mjs','utf8'));console.log('PASS blocked shed and diagonal negatives, client/server exact engine parity');
