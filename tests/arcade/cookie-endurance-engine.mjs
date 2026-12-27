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
assert.equal(shapes.size,4);assert.equal(b.patienceMs(100),12000);assert.equal(b.ovenTier(14),2);assert.equal(b.ovenTier(100),3);
assert.equal(b.bakeTarget({shape:'round'},0),3600);
assert.equal(b.bakeScore(3600,3900),1);assert.equal(b.bakeScore(3600,3901),0);
console.log('PASS Cookie Creation endurance v2: deterministic order progression; all four actual shapes; 40 geometry-verified recipes; oven timing/upgrades; score; incomplete, expiry, malformed proofs; browser/server byte parity');

// Golden result from the unoptimized geometry, 60k point pairs and 50k marks.
let state=91232123;const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};const hash=createHash('sha256');
for(const shape of Object.keys(b.shapes))for(let i=0;i<15000;i++){const x=rnd(),y=rnd();hash.update([b.inside(shape,x,y),b.insideFrost(shape,x,y)].map(Number).join(''));}
for(let i=0;i<100;i++){
 const order=b.makeOrder(19,i,i),cookie=b.newCookie();cookie.shape=order.shape;cookie.bake=order.bake;
 const kinds=[order.frost,order.frost,'red','green','blue','white','sprinkles','chocolate','gummy','stars'];
 for(let k=0;k<500;k++){const x=Math.round(rnd()*10000)/10000,y=Math.round(rnd()*10000)/10000,kind=kinds[Math.floor(rnd()*kinds.length)],op=b.sweetKinds.includes(kind)?'place':'brush';hash.update(String(Number(b[op](cookie,kind,x,y))));}
 hash.update(JSON.stringify(b.evaluate(order,cookie,i)));hash.update(JSON.stringify(cookie.frost));hash.update(JSON.stringify(cookie.sprinkles));hash.update(JSON.stringify(cookie.sprinklePieces.map(p=>[Math.round(p.x*1e9),Math.round(p.y*1e9),Math.round(p.angle*1e9),p.color,Math.round(p.length*1e9)])));
}
assert.equal(hash.digest('hex'),'ef60be65bbd8721c5cab50fb86e68334e1b45753d1f35a89dcdfa377f31791f9','Original geometry and deterministic strokes must retain their outcome');

