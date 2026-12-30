import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArrowRun,verifyArrowEndurance} from '../../supabase/functions/_shared/arcade-arrow-endurance-replay.mjs';

const E=globalThis.ArrowEscapeEndurance;
const trace=run=>({ticks:run.moves,controls:run.trace});
const solve=run=>{
 const board=run.board;
 let moves=0;
 while(run.board===board&&!run.terminal){
  const path=run.paths.find(p=>!E.blockerIds(board,p,run.paths).length);
  assert.ok(path,'Every generated board must have an escape.');
  assert.ok(run.step(path.id).accepted);
  moves++;
 }
 assert.equal(moves,board.paths.length);
};
assert.equal(readFileSync(new URL('../../games/arcade-ranked-arrow-endurance/engine-endurance.js',import.meta.url),'utf8'),readFileSync(new URL('../../supabase/functions/_shared/arcade-arrow-endurance-engine-v2.mjs',import.meta.url),'utf8'));
const signatures=new Set(),steps=Array.from({length:8},()=>({depth:0,free:0,count:0}));
for(let i=0;i<200;i++){
 const r=new ArrowRun((i*2654435761)>>>0);
 for(let stage=0;stage<8;stage++){
  const {board}=r;
  assert.ok(!signatures.has(board.signature));signatures.add(board.signature);
  assert.equal(board.paths.length,E.settings(stage).target);
  steps[stage].depth+=board.depth;steps[stage].free+=board.initialFree;steps[stage].count++;
  const occupied=new Set();
  for(const p of board.paths){
   assert.ok(p.points.length>=2);
   for(const point of p.points){
    const k=point.join(',');assert.ok(!occupied.has(k),'Arrow hit targets overlap.');occupied.add(k);
   }
  }
  solve(r);
 }
}
assert.equal(signatures.size,1600);
const depth=steps.map(x=>x.depth/x.count);
assert.ok(depth.at(-1)>depth[0]+2.5);
const r=new ArrowRun(2027);
assert.equal(r.step(62).accepted,false);assert.equal(r.moves,0);assert.equal(r.hearts,3);
assert.throws(()=>verifyArrowEndurance(r.seed,trace(r),r.moves*300,true));
solve(r);assert.equal(r.score,14);
assert.equal(verifyArrowEndurance(r.seed,trace(r),r.moves*300,true).score,14);
const resumed=E.verify(r.seed,trace(r),true).run;
assert.equal(resumed.boardMoves,0);assert.equal(resumed.lastAward,14);assert.equal(resumed.board.signature,r.board.signature);
solve(r);assert.equal(r.score,33);assert.equal(verifyArrowEndurance(r.seed,trace(r),r.moves*300,true).objective,2);
assert.throws(()=>verifyArrowEndurance(r.seed,trace(r),100,true),/ahead of active play/);
assert.equal(verifyArrowEndurance(r.seed,trace(r),(r.moves-1)*275-750,true).score,33);
assert.throws(()=>verifyArrowEndurance(r.seed,trace(r),(r.moves-1)*275-751,true),/ahead of active play/);
const blocked=r.paths.find(p=>E.blockerIds(r.board,p,r.paths).length);
r.step(blocked.id);assert.equal(r.hearts,2);assert.equal(r.score,33);
assert.throws(()=>verifyArrowEndurance(r.seed,trace(r),r.moves*300,true),/boundary/);
assert.throws(()=>verifyArrowEndurance(r.seed,trace(r),r.moves*300,false),/Incomplete/);
r.step(blocked.id);r.step(blocked.id);
assert.equal(r.terminal,'out-of-lives');const settled=verifyArrowEndurance(r.seed,trace(r),r.moves*300,false);assert.equal(settled.score,33);assert.equal(settled.objective,2);assert.throws(()=>verifyArrowEndurance(r.seed,trace(r),100,false),/ahead of active play/);
assert.throws(()=>verifyArrowEndurance(r.seed,trace(r),r.moves*300,true),/boundary/);
const empty=new ArrowRun(42),b=empty.paths.find(p=>E.blockerIds(empty.board,p,empty.paths).length);for(let i=0;i<3;i++)empty.step(b.id);
assert.equal(verifyArrowEndurance(empty.seed,trace(empty),empty.moves*300,false).eligible,false);
assert.equal(verifyArrowEndurance(empty.seed,trace(empty),empty.moves*300,false).score,0);
console.log('Arrow Escape endurance: 1,600 unique boards solved; deterministic checkpoint, legal cash-out, failures, no idle rewards and engine parity passed.',depth);
