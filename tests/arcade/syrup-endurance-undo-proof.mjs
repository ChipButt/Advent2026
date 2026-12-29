import assert from 'node:assert/strict';
import {makeSyrupBoard,syrupCanPour,syrupCanUndo,syrupHasPour,syrupPour,syrupUndo,verifySyrupBoard,syrupClearPoints,VERSION,RULES} from '../../supabase/functions/_shared/arcade-syrup-endurance-engine-v3.mjs';
import {makeSyrupBoard as oldBoard,verifySyrupBoard as oldVerify} from '../../supabase/functions/_shared/arcade-syrup-endurance-engine.mjs';
import {syrupBoardProof} from './syrup-endurance-test-routes.mjs';
assert.equal(VERSION,'potion-sort-endurance-v3');assert.equal(RULES,'board-ledger-undo-v3');
for(const seed of [0,1,7,4294967295])for(let board=1;board<=100;board++){
 const s=makeSyrupBoard(seed,board),{history,...noHistory}=s;assert.deepEqual(noHistory,oldBoard(seed,board));assert.deepEqual(history,[]);
 const proof=syrupBoardProof(seed,board);
 assert.deepEqual(verifySyrupBoard(seed,board,{board,pours:proof}),oldVerify(seed,board,{board,pours:proof}));
 const paid=[proof[0],['undo'],...proof],v=verifySyrupBoard(seed,board,{board,pours:paid});assert.equal(v.cleared,true);assert.equal(v.moves,proof.length+2);assert.equal(v.points,syrupClearPoints(v.reference,v.moves));
 assert.throws(()=>verifySyrupBoard(seed,board,{board,pours:[['undo']]}),/Illegal/);
 assert.throws(()=>verifySyrupBoard(seed,board,{board,pours:[proof[0],['undo'],['undo'],...proof]}),/Illegal/);
 assert.throws(()=>verifySyrupBoard(seed,board,{board,pours:[...proof,['undo']]}),/post-terminal|Invalid/);
 assert.throws(()=>verifySyrupBoard(seed,board,{board,pours:[['undo',0],...proof]}),/Illegal/);
}
const start=makeSyrupBoard(0,1),proof=syrupBoardProof(0,1),one=syrupPour(start,...proof[0]),two=syrupPour(one,...proof[1]);assert.equal(syrupCanUndo(start),false);assert.equal(syrupCanUndo(two),true);
const u1=syrupUndo(two),u2=syrupUndo(u1);assert.deepEqual(u1.bottles,one.bottles);assert.deepEqual([u1.from,u1.to,u1.moved,u1.color],[two.to,two.from,two.moved,two.color]);assert.deepEqual([u2.from,u2.to,u2.moved,u2.color],[one.to,one.from,one.moved,one.color]);assert.deepEqual(u2.bottles,start.bottles);assert.equal(u2.moves,4);assert.equal(u2.history.length,0);assert.equal(syrupUndo(u2),null);assert.equal(start.moves,0);assert.equal(two.moves,2);
let budget=start,actions=[];while(!budget.terminal){actions.push(proof[0]);budget=syrupPour(budget,...proof[0]);assert(budget);actions.push(['undo']);budget=syrupUndo(budget);assert(budget);}
assert.equal(budget.terminal,'out-of-pours');assert.equal(budget.moves,start.allowance);assert.equal(budget.points,0);assert.equal(syrupUndo(budget),null);assert.deepEqual(budget.bottles,start.bottles);
assert.equal(verifySyrupBoard(0,1,{board:1,pours:actions}).terminal,'out-of-pours');
// The formerly terminal level 5 deadlock is recoverable with a paid undo.
const trap=[[2,0],[3,2],[3,4]];let dead=makeSyrupBoard(0,5);for(const p of trap)dead=syrupPour(dead,...p);
assert.equal(syrupHasPour(dead.bottles),false);assert.equal(dead.terminal,null);assert.equal(syrupCanUndo(dead),true);assert.equal(dead.moves,3);assert.throws(()=>verifySyrupBoard(0,5,{board:5,pours:trap}),/Incomplete/);
const recovered=syrupUndo(dead);assert.equal(recovered.moves,4);assert.equal(syrupHasPour(recovered.bottles),true);assert.equal(recovered.terminal,null);
const key=b=>b.map(x=>x.join(',')).sort().join('|'),q=[[recovered,[]]],seen=new Set([key(recovered.bottles)]);let solution=null;for(let i=0;i<q.length&&!solution;i++){const [s,route]=q[i];if(s.terminal==='cleared'){solution=route;break;}if(s.terminal)continue;for(let a=0;a<s.bottles.length;a++)for(let b=0;b<s.bottles.length;b++){const n=syrupPour(s,a,b);if(!n)continue;const k=key(n.bottles);if(seen.has(k))continue;seen.add(k);q.push([n,[...route,[a,b]]]);}}
assert(solution);const recoveredTrace=[...trap,['undo'],...solution],r=verifySyrupBoard(0,5,{board:5,pours:recoveredTrace});assert.equal(r.cleared,true);assert.equal(r.moves,recoveredTrace.length);assert.equal(r.points,syrupClearPoints(r.reference,r.moves));assert(r.points>0);
assert.throws(()=>oldVerify(0,5,{board:5,pours:recoveredTrace}),/Invalid|Illegal/);
console.log('PASS 400 legacy-equivalent clear proofs, 400 paid-undo proofs, invalid/repeated/post-terminal rejection, nested undo, exact budget exhaustion and actual deadlock recovery',{budgetActions:actions.length,deadlockRecovered:r,trace:recoveredTrace});

