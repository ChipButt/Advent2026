import assert from 'node:assert/strict';
import {makeSyrupBoard,syrupCanPour,syrupPour,verifySyrupBoard,syrupClearPoints,MAX_POURS} from '../../supabase/functions/_shared/arcade-syrup-endurance-engine.mjs';
import {syrupBoardProof} from './syrup-endurance-test-routes.mjs';
const key=b=>b.map(x=>x.join(',')).sort().join('|');
function shortest(seed,board){
 const start=makeSyrupBoard(seed,board),q=[start],seen=new Set([key(start.bottles)]);
 for(let i=0;i<q.length;i++){
  const s=q[i];if(s.terminal==='cleared')return s.moves;if(s.terminal)continue;
  for(let a=0;a<s.bottles.length;a++)for(let b=0;b<s.bottles.length;b++){
   const n=syrupPour(s,a,b);if(!n)continue;const k=key(n.bottles);if(seen.has(k))continue;seen.add(k);q.push(n);
  }
 }
 throw Error('No solution');
}
const minima=[6,8,9,10,11,12];
assert.deepEqual(minima.map((_,i)=>shortest(0,i+1)),minima,'early exact optimum');
let score=0,previousColours=0,previousReference=0,totalMoves=0;
for(const seed of [0,1,7,4294967295])for(let board=1;board<=100;board++){
 const s=makeSyrupBoard(seed,board),proof=syrupBoardProof(seed,board),again=makeSyrupBoard(seed,board);
 assert.deepEqual(s,again);assert.equal(s.bottles.length,s.colours+2);assert.equal(s.bottles.filter(b=>!b.length).length,2);assert.ok(s.allowance>=s.reference&&s.allowance<=MAX_POURS);
 for(let c=0;c<s.colours;c++)assert.equal(s.bottles.flat().filter(x=>x===c).length,4);
 const v=verifySyrupBoard(seed,board,{board,pours:proof});
 assert.equal(v.terminal,'cleared');assert.equal(v.moves,proof.length);assert.equal(v.points,Math.ceil(v.reference*7/10));
 assert.throws(()=>verifySyrupBoard(seed,board,{board,pours:proof.slice(0,-1)}),/Incomplete/);
 assert.throws(()=>verifySyrupBoard(seed,board,{board,pours:[...proof,proof[0]]}),/post-terminal|Invalid/);
 assert.throws(()=>verifySyrupBoard(seed,board,{board,pours:proof,points:999}),/Invalid/);
 if(seed===0){assert.ok(v.colours>=previousColours);assert.ok(v.reference>=previousReference);previousColours=v.colours;previousReference=v.reference;score+=v.points;totalMoves+=v.moves;if(board===1)assert.equal(score,5);if(board===2)assert.equal(score,11);}
}
assert.notDeepEqual(makeSyrupBoard(0,17).bottles,makeSyrupBoard(1,17).bottles);
const initial=makeSyrupBoard(0,1),empties=initial.bottles.flatMap((a,i)=>a.length?[]:[i]),src=initial.bottles.findIndex(a=>a.length>0);
let s=initial,trace=[[src,empties[0]]];s=syrupPour(s,...trace[0]);
while(!s.terminal){const f=empties[s.moves%2===1?0:1],t=empties[s.moves%2===1?1:0];assert(syrupCanPour(s.bottles,f,t));trace.push([f,t]);s=syrupPour(s,f,t);}
assert.equal(s.terminal,'out-of-pours');assert.equal(s.moves,initial.allowance);assert.equal(s.points,0);assert.equal(verifySyrupBoard(0,1,{board:1,pours:trace}).points,0);
assert.throws(()=>verifySyrupBoard(0,1,{board:1,pours:[[0,0]]}),/Illegal/);
// Level 5 is the previous fixed-level-four board; find an actual legal trap.
const start=makeSyrupBoard(0,5),q=[[start,[]]],seen=new Set([key(start.bottles)]);let dead=null;
for(let i=0;i<q.length&&!dead;i++){const [s,p]=q[i];if(s.terminal==='deadlock'){dead=p;break;}if(s.terminal)continue;
 for(let a=0;a<s.bottles.length;a++)for(let b=0;b<s.bottles.length;b++){const n=syrupPour(s,a,b);if(!n)continue;const k=key(n.bottles);if(seen.has(k))continue;seen.add(k);q.push([n,[...p,[a,b]]]);}}
assert.ok(dead);const stop=verifySyrupBoard(0,5,{board:5,pours:dead});assert.equal(stop.terminal,'deadlock');assert.equal(stop.points,0);
assert.equal(syrupClearPoints(20,20),14);assert.equal(syrupClearPoints(20,24),12);assert.equal(syrupClearPoints(20,16),16);assert.equal(syrupClearPoints(20,40),7);
console.log('PASS 400 authored board routes, seed parity, exact first-six minima, progression, cap/deadlock zero, invalid and post-terminal reject',{score,totalMoves,tickets:Math.floor(score/10),bestAnimationOnlyTicketsPerMinute:Math.floor(score/10)/(totalMoves*1.15/60),human2SecondThinkTicketsPerMinute:Math.floor(score/10)/(totalMoves*3.15/60),human5SecondThinkTicketsPerMinute:Math.floor(score/10)/(totalMoves*6.15/60),deadlock:dead});
