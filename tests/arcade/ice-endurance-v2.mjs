import assert from 'node:assert/strict';
import fs from 'node:fs';
import { IceRun, verifyIceEndurance, MAX_MOVES } from '../../supabase/functions/_shared/arcade-ice-endurance-replay.mjs';
const E=globalThis.IceLinksEndurance;
assert.equal(fs.readFileSync('games/arcade-ranked-ice-links/engine-endurance.js','utf8'),fs.readFileSync('supabase/functions/_shared/arcade-ice-endurance-engine-v2.mjs','utf8'));
const clear=r=>{const b=r.board;for(let i=0;i<b.solution.length;i++)for(let j=0;j<b.solution[i];j++)assert.ok(r.step(i).accepted);return b;};
let maxSteps=0,total=0;
for(let seed=0;seed<200;seed++){
 const run=new IceRun(seed),second=new IceRun(seed);
 for(let k=0;k<8;k++){
  const b=run.board,other=second.board;
  assert.deepEqual(b,other);
  assert.equal(E.solveUnique(b).count,1);
  assert.equal(b.optimum,b.solution.reduce((s,n)=>s+n,0));
  assert.equal(b.budget,b.optimum+b.slack);assert.ok(b.size<=7);
  clear(run);clear(second);assert.equal(run.completed,k+1);maxSteps=Math.max(maxSteps,b.solverSteps);total++;
 }
 assert.equal(run.seen.size,9);
}
const r=new IceRun(0);clear(r);assert.equal(r.score,19);
assert.equal(r.board.slack,6);for(let i=0;i<6;i++)assert.ok(r.step(0).accepted);
clear(r);assert.equal(r.completed,2);assert.equal(r.score,39);assert.equal(r.terminal,null,'success before exhaustion');
clear(r);assert.equal(r.score,78);const cp={ticks:r.moves,controls:r.trace};const restored=E.verify(r.seed,cp,true).run;assert.equal(restored.score,r.score);assert.deepEqual(restored.board,r.board);
while(!restored.terminal)assert.ok(restored.step(0).accepted);
assert.equal(restored.completed,3);assert.equal(restored.terminal,'out-of-moves');
const t={ticks:restored.moves,controls:restored.trace},v=verifyIceEndurance(r.seed,t);assert.deepEqual([v.score,v.objective,v.eligible,v.terminal],[78,3,true,'out-of-moves']);
assert.throws(()=>verifyIceEndurance(r.seed,{...t,ticks:t.ticks+1,controls:t.controls+'A'}),/after terminal/);assert.throws(()=>verifyIceEndurance(r.seed,cp),/Incomplete/);assert.throws(()=>verifyIceEndurance(r.seed,{...t,score:9999}),/Invalid/);
const early=new IceRun(9);while(!early.terminal)early.step(0);assert.equal(early.score,0);assert.equal(verifyIceEndurance(early.seed,{ticks:early.moves,controls:early.trace}).eligible,false);
let hit=false;for(let seed=0;seed<50&&!hit;seed++){let g=new IceRun(seed),ix=g.board.edges.findIndex(e=>e.cross.length);if(ix<0)continue;let j=g.board.edges[ix].cross[0];g.step(ix);let before=g.moves;assert.equal(g.step(j).accepted,false);assert.equal(g.moves,before);assert.equal(g.trace.length,before);hit=true;}assert.ok(hit);
console.log('PASS',total,'unique deterministic generated boards, max solver steps',maxSteps,'exact last-move success, free invalid crossing, no-clear zero, terminal, replay and checkpoint parity');
