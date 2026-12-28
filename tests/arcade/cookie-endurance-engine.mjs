import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import * as b from '../../games/arcade-ranked-cookie-co/engine-v2.mjs';
import * as s from '../../supabase/functions/_shared/arcade-cookie-engine-v2.mjs';
assert.equal(fs.readFileSync(new URL('../../games/arcade-ranked-cookie-co/engine-v2.mjs',import.meta.url),'utf8'),fs.readFileSync(new URL('../../supabase/functions/_shared/arcade-cookie-engine-v2.mjs',import.meta.url),'utf8'));
const a=b.createOrderStream(92),c=s.createOrderStream(92),shapes=new Set();
const q=x=>Math.round(x*b.COORD_SCALE);
for(let i=0;i<40;i++){
 const order=a(i),other=c(i);assert.deepEqual(order,other);shapes.add(order.shape);
 assert.equal(order.level,1+Math.floor(i/5));
 const cookie=b.newCookie();cookie.shape=order.shape;cookie.bake=b.bakeTarget(order,i);
 for(let y=0;y<1;y+=.04)for(let x=0;x<1;x+=.04)b.brush(cookie,order.frost,x,y);
 if(order.sprinkles)for(let y=.12;y<.89;y+=.06)for(let x=.12;x<.89;x+=.06)b.brush(cookie,'sprinkles',x,y);
 for(const [k,n] of Object.entries(order.toppings)){
  let remain=n;for(const cell of b.cells(cookie.shape)){if(!remain)break;if(b.place(cookie,k,cell.x,cell.y))remain--;}
  assert.equal(remain,0);
 }
 const outcome={shape:cookie.shape,oven:0,bake:cookie.bake,serve:cookie.bake+1000,frost:cookie.frostMarks.map(m=>[m.kind,q(m.x),q(m.y)]),sprinkles:cookie.sprinkleMarks.map(m=>[q(m.x),q(m.y)]),sweets:cookie.toppings.map(m=>[m.kind,q(m.x),q(m.y)])};
 const browser=b.evaluate(order,cookie,i),server=s.validateOutcome(order,outcome,i,0);
 assert.equal(browser.accepted,true,JSON.stringify({order,browser}));assert.equal(server.accepted,true);
 assert.deepEqual(server.coverage,browser.coverage);assert.equal(server.points,10+2*Math.floor(i/5));
 assert.throws(()=>s.validateOutcome(order,{...outcome,serve:outcome.bake},i,0));
 assert.throws(()=>s.validateOutcome(order,{...outcome,sweets:[['bad',5000,5000]]},i,0));
 assert.equal(s.validateOutcome(order,{expired:order.patience},i,0).accepted,false);
 assert.throws(()=>s.validateOutcome(order,{expired:order.patience-1},i,0));
 const incomplete=s.validateOutcome(order,{shape:null,oven:null,bake:null,serve:0,frost:[],sprinkles:[],sweets:[]},i,0);assert.equal(incomplete.accepted,false);assert.equal(incomplete.points,0);
}
assert.equal(shapes.size,4);assert.equal(b.patienceMs(100),10650);assert.equal(b.ovenTier(14),2);assert.equal(b.ovenTier(100),3);
assert.equal(b.bakeTarget({shape:'round'},0),3600);
assert.equal(b.bakeScore(3600,3900),1);assert.equal(b.bakeScore(3600,3901),0);
console.log('PASS Cookie Creation endurance v2: deterministic order progression; all four actual shapes; 40 geometry-verified recipes; oven timing/upgrades; score; incomplete, expiry, malformed proofs; browser/server byte parity');

// Golden result from the unoptimized geometry, 60k point pairs and 50k marks.
// Freeze original recipe samples so future recipe tuning cannot invalidate the geometry golden.
const goldenOrders=[["star","white",false,{"stars":2},3800],["flower","red",false,{"chocolate":2},4100],["star","white",false,{"gummy":2},3800],["star","red",false,{"chocolate":1},3800],["flower","white",false,{"gummy":1},4100],["heart","white",true,{"chocolate":1},3450],["flower","white",true,{"stars":1},3550],["heart","white",false,{"stars":1},3450],["round","green",false,{"gummy":2},3100],["heart","white",false,{"stars":2},3450],["flower","white",false,{"chocolate":2,"gummy":1},3050],["flower","blue",true,{"gummy":2,"stars":2},3050],["flower","red",false,{"chocolate":1,"stars":3},3050],["heart","white",true,{"chocolate":1,"stars":2},2950],["star","blue",false,{"gummy":1,"chocolate":1},2800],["flower","white",false,{"chocolate":1,"stars":4},2600],["flower","green",true,{"stars":1,"chocolate":1},2600],["flower","white",false,{"chocolate":3,"gummy":2},2600],["heart","white",false,{"stars":2,"chocolate":1},2550],["round","white",true,{"gummy":2,"stars":3},2300],["heart","white",true,{"gummy":2,"chocolate":2,"stars":1},2550],["flower","white",false,{"chocolate":3,"gummy":2,"stars":1},2600],["flower","green",false,{"gummy":2,"chocolate":1,"stars":1},2600],["round","red",true,{"stars":1,"chocolate":1,"gummy":2},2300],["star","green",true,{"chocolate":1,"gummy":1,"stars":1},2450],["heart","blue",true,{"chocolate":2,"stars":1,"gummy":1},2550],["flower","white",true,{"gummy":3,"chocolate":2,"stars":1},2600],["flower","red",true,{"gummy":2,"stars":2,"chocolate":1},2600],["heart","red",true,{"gummy":1,"stars":1,"chocolate":1},2550],["round","blue",true,{"chocolate":1,"gummy":1,"stars":2},2300],["star","white",true,{"gummy":1,"stars":1,"chocolate":3},2450],["round","red",true,{"stars":1,"gummy":1,"chocolate":1},2300],["star","green",true,{"stars":3,"chocolate":2,"gummy":1},2450],["round","green",true,{"gummy":3,"stars":1,"chocolate":1},2300],["round","white",true,{"stars":2,"chocolate":1,"gummy":1},2300],["flower","blue",true,{"stars":2,"gummy":1,"chocolate":3},2600],["round","green",true,{"gummy":3,"stars":1,"chocolate":2},2300],["star","green",true,{"stars":2,"gummy":3,"chocolate":1},2450],["round","blue",true,{"chocolate":1,"gummy":1,"stars":1},2300],["flower","blue",true,{"chocolate":1,"stars":1,"gummy":1},2600],["round","blue",true,{"stars":2,"chocolate":1,"gummy":1},2300],["heart","green",true,{"stars":3,"gummy":2,"chocolate":1},2550],["round","white",true,{"stars":1,"chocolate":1,"gummy":2},2300],["round","green",true,{"stars":2,"gummy":2,"chocolate":2},2300],["round","red",false,{"gummy":1,"stars":1,"chocolate":1},2300],["star","white",true,{"stars":1,"chocolate":2,"gummy":1},2450],["star","red",true,{"chocolate":2,"gummy":2,"stars":1},2450],["heart","blue",true,{"gummy":1,"stars":1,"chocolate":1},2550],["round","red",true,{"chocolate":1,"stars":1,"gummy":2},2300],["heart","green",true,{"gummy":2,"chocolate":1,"stars":1},2550],["star","blue",true,{"gummy":1,"chocolate":1,"stars":1},2450],["heart","red",true,{"stars":1,"gummy":1,"chocolate":1},2550],["heart","green",true,{"stars":1,"gummy":2,"chocolate":1},2550],["flower","green",true,{"chocolate":1,"gummy":1,"stars":2},2600],["round","red",true,{"chocolate":2,"stars":1,"gummy":1},2300],["heart","red",true,{"gummy":2,"stars":1,"chocolate":1},2550],["flower","green",true,{"gummy":1,"chocolate":1,"stars":3},2600],["flower","green",true,{"chocolate":1,"stars":1,"gummy":1},2600],["heart","blue",true,{"stars":1,"gummy":1,"chocolate":1},2550],["heart","green",true,{"stars":1,"gummy":1,"chocolate":2},2550],["round","white",true,{"gummy":2,"chocolate":1,"stars":3},2300],["round","green",true,{"gummy":1,"chocolate":1,"stars":1},2300],["star","blue",true,{"chocolate":2,"stars":1,"gummy":1},2450],["round","green",true,{"chocolate":2,"gummy":2,"stars":1},2300],["heart","green",true,{"stars":1,"gummy":1,"chocolate":1},2550],["round","white",true,{"chocolate":2,"gummy":1,"stars":2},2300],["flower","white",true,{"chocolate":1,"gummy":2,"stars":1},2600],["star","white",true,{"stars":1,"chocolate":1,"gummy":1},2450],["star","blue",true,{"chocolate":1,"gummy":2,"stars":2},2450],["round","blue",true,{"chocolate":2,"stars":1,"gummy":1},2300],["flower","red",true,{"gummy":1,"stars":1,"chocolate":1},2600],["star","red",true,{"gummy":2,"stars":1,"chocolate":3},2450],["flower","blue",true,{"gummy":1,"chocolate":1,"stars":2},2600],["heart","blue",true,{"stars":3,"gummy":2,"chocolate":1},2550],["flower","white",true,{"gummy":1,"chocolate":1,"stars":1},2600],["flower","blue",true,{"gummy":1,"stars":1,"chocolate":2},2600],["star","red",true,{"stars":2,"chocolate":1,"gummy":2},2450],["heart","blue",true,{"gummy":1,"chocolate":1,"stars":1},2550],["heart","green",true,{"gummy":2,"stars":1,"chocolate":1},2550],["flower","green",true,{"gummy":1,"chocolate":1,"stars":1},2600],["heart","green",true,{"gummy":2,"stars":1,"chocolate":1},2550],["flower","red",true,{"stars":1,"gummy":2,"chocolate":1},2600],["flower","red",false,{"gummy":4,"chocolate":1,"stars":1},2600],["star","red",true,{"chocolate":2,"stars":2,"gummy":2},2450],["star","green",false,{"stars":1,"gummy":2,"chocolate":1},2450],["star","blue",true,{"chocolate":1,"gummy":1,"stars":1},2450],["flower","red",true,{"stars":4,"gummy":1,"chocolate":1},2600],["flower","red",true,{"stars":1,"gummy":1,"chocolate":1},2600],["star","blue",true,{"stars":1,"chocolate":1,"gummy":1},2450],["star","white",true,{"chocolate":1,"gummy":1,"stars":2},2450],["heart","red",false,{"stars":2,"chocolate":1,"gummy":2},2550],["star","red",true,{"stars":3,"chocolate":2,"gummy":1},2450],["flower","white",true,{"chocolate":1,"gummy":1,"stars":1},2600],["flower","red",true,{"chocolate":1,"stars":2,"gummy":3},2600],["flower","blue",true,{"chocolate":1,"stars":2,"gummy":1},2600],["star","red",true,{"chocolate":2,"stars":1,"gummy":1},2450],["flower","green",true,{"chocolate":1,"stars":1,"gummy":1},2600],["star","green",true,{"chocolate":1,"stars":2,"gummy":1},2450],["flower","red",true,{"gummy":1,"chocolate":4,"stars":1},2600],["round","blue",true,{"stars":1,"gummy":1,"chocolate":1},2300]];
let state=91232123;const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};const hash=createHash('sha256');
for(const shape of Object.keys(b.shapes))for(let i=0;i<15000;i++){const x=rnd(),y=rnd();hash.update([b.inside(shape,x,y),b.insideFrost(shape,x,y)].map(Number).join(''));}
for(let i=0;i<100;i++){
 const [shape,frost,sprinkles,toppings,bake]=goldenOrders[i],order={shape,frost,sprinkles,toppings,bake},cookie=b.newCookie();cookie.shape=order.shape;cookie.bake=order.bake;
 const kinds=[order.frost,order.frost,'red','green','blue','white','sprinkles','chocolate','gummy','stars'];
 for(let k=0;k<500;k++){const x=Math.round(rnd()*10000)/10000,y=Math.round(rnd()*10000)/10000,kind=kinds[Math.floor(rnd()*kinds.length)],op=b.sweetKinds.includes(kind)?'place':'brush';hash.update(String(Number(b[op](cookie,kind,x,y))));}
 hash.update(JSON.stringify(b.evaluate(order,cookie,i)));hash.update(JSON.stringify(cookie.frost));hash.update(JSON.stringify(cookie.sprinkles));hash.update(JSON.stringify(cookie.sprinklePieces.map(p=>[Math.round(p.x*1e9),Math.round(p.y*1e9),Math.round(p.angle*1e9),p.color,Math.round(p.length*1e9)])));
}
assert.equal(hash.digest('hex'),'ef60be65bbd8721c5cab50fb86e68334e1b45753d1f35a89dcdfa377f31791f9','Original geometry and deterministic strokes must retain their outcome');


// Endurance progression: all 4 shapes, 100 deterministic seeds (5 orders/tier).
// Bake upgrade never broadens the remaining time budget for a given shape.
let improvement=0;const samples=[];
for(let level=1;level<=24;level++){
 const success=(level-1)*5;let total=0,bake=0,sprinkles=0,minimum=99,maximum=0;
 for(let seed=0;seed<100;seed++)for(let k=0;k<5;k++){
  const o=b.makeOrder(seed,success+k,success+k),n=Object.values(o.toppings).reduce((acc,num)=>acc+num,0);assert.deepEqual(o,s.makeOrder(seed,success+k,success+k));total+=n;bake+=o.bake;sprinkles+=Number(o.sprinkles);minimum=Math.min(minimum,n);maximum=Math.max(maximum,n);
  if(level>=20){assert.ok(o.sprinkles);assert.ok(n===7||n===8);assert.equal(Object.keys(o.toppings).length,3);}
 }
 if(level>1&&level<=20)for(const shape of Object.keys(b.shapes)){assert.ok(b.patienceMs(level)-b.bakeTarget({shape},success)<b.patienceMs(level-1)-b.bakeTarget({shape},success-5));}
 if(level>=20){assert.equal(b.pointsForLevel(level),48);assert.equal(b.patienceMs(level),10650);}
 if(level<=20)assert.equal(b.pointsForLevel(level),10+2*(level-1));
 samples.push({level,patience:b.patienceMs(level),workTime:Math.round(b.patienceMs(level)-bake/500),minimum,maximum,meanSweets:total/500,sprinkles:sprinkles/500,points:b.pointsForLevel(level)});
}
for(let i=1;i<20;i++)assert.ok(samples[i].workTime<samples[i-1].workTime);
for(let i=11;i<20;i++)assert.ok(samples[i].minimum>=samples[i-1].minimum&&samples[i].maximum>=samples[i-1].maximum);
const longScore=Array.from({length:101},(_,i)=>b.pointsForLevel(b.levelForSuccess(i))).reduce((sum,n)=>sum+n,0);assert.equal(longScore,2948);assert.ok(Math.floor(longScore/10)>101,'Continuing is rewarded above repeating level-one successes even before reset/failure time');
console.log('PASS Cookie Creation progression L1–24, 12000 seeded orders; monotonically tighter per-shape work time L1–20; master cap 48pts; skilled run',longScore,'points',Math.floor(longScore/10),'tickets',JSON.stringify(samples));
