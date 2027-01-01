import assert from 'node:assert/strict';import fs from 'node:fs';
import {deal,validate,copy,move,draw,won,moves,canMove,getRun,rank,suit,red,key} from '../../games/table-solitaire/engine.mjs';
const proof=JSON.parse(fs.readFileSync(new URL('./known-solvable.json',import.meta.url)));
let s=deal(proof.seed);
assert.ok(validate(s));assert.deepEqual(s.tableau.map(p=>p.length),[1,2,3,4,5,6,7]);assert.equal(s.stock.length,24);assert.equal(s.tableau.flat().filter(x=>x.up).length,7);
assert.equal(key(deal(proof.seed)),key(s));assert.notEqual(key(deal(proof.seed+1)),key(s));
assert.equal(move(s,{kind:'tableau',col:6,index:0},{kind:'tableau',col:0}),null);
assert.equal(move(s,{kind:'tableau',col:0,index:0},{kind:'tableau',col:0}),null);
let before=key(s),recycled=copy(s);
for(let i=0;i<24;i++)recycled=draw(recycled).state;assert.equal(recycled.stock.length,0);assert.equal(recycled.waste.length,24);recycled=draw(recycled).state;assert.equal(recycled.waste.length,0);assert.equal(key(recycled),before);assert.equal(key(s),before);
let flips=0,multi=0,empty=0,recycles=0;
for(const a of proof.path){const prev=key(s),r=a.draw?draw(s):move(s,a.from,a.to);assert.ok(r,'proof action legal');assert.equal(key(s),prev,'pure transition');if(r.recycled)recycles++;if(r.flipped?.length&&!a.draw)flips++;if(r.run?.length>1)multi++;if(a.to?.kind==='tableau'&&!s.tableau[a.to.col].length)empty++;s=r.state;assert.ok(validate(s),'unique deck after each transition');}
assert.ok(won(s));assert.equal(s.moves,proof.path.length);assert.equal(s.stock.length+s.waste.length+s.tableau.flat().length,0);assert.ok(flips===21&&multi>0&&empty>0&&recycles>0);console.log('SOLITAIRE ENGINE PASS',{moves:s.moves,flips,multi,empty,recycles});
import {SEEDS} from '../../games/table-solitaire/deals.mjs';
const bank=JSON.parse(fs.readFileSync(new URL('./deal-proofs.json',import.meta.url)));
const kind={w:'waste',f:'foundation',t:'tableau'};
assert.equal(SEEDS.length,80);assert.equal(new Set(SEEDS).size,80);assert.equal(Object.keys(bank).length,80);
for(const seed of SEEDS){let b=deal(seed);for(const [k,col,index,tk,tc] of bank[seed]){const r=k==='d'?draw(b):move(b,{kind:kind[k],col,index},{kind:kind[tk],col:tc});assert.ok(r,'bank proof legal for seed '+seed);b=r.state;}assert.ok(won(b),'bank seed '+seed+' solvable');}
console.log('ALL 80 SOLITAIRE DEALS PROVEN SOLVABLE');
import {autoFinishPlan} from '../../games/table-solitaire/engine.mjs';
import {encodeMove,replay} from '../../games/table-solitaire/ranked-proof.mjs';
let autoWins=0,stockWins=0;
for(const seed of SEEDS){let s=deal(seed),prefix=[];
 assert.equal(autoFinishPlan(s),null,'face-down cards forbid automatic finish');
 for(const a of bank[seed]){const r=a[0]==='d'?draw(s):move(s,{kind:kind[a[0]],col:a[1],index:a[2]},{kind:kind[a[3]],col:a[4]});s=r.state;prefix.push(a);const plan=autoFinishPlan(s);if(!plan)continue;
  const full=[...prefix,...plan.map(v=>v.draw?['d']:encodeMove(v.from,v.to))];assert.ok(won(replay({version:1,seed,suit_map:[0,1,2,3]},full).state));autoWins++;if(s.stock.length||s.waste.length)stockWins++;break;}
}
assert.equal(autoWins,80);assert.ok(stockWins>50);console.log('SAFE AUTOMATIC FOUNDATION FINISH PROVEN',autoWins,'including',stockWins,'with stock/waste');
