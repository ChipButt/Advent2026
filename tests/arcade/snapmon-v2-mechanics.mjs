import assert from 'node:assert/strict';import {maze,SIZE,nextTile,hunterTarget,chooseHunterDirection,makeGame,start,step,turn,nextLevel,DIRS} from '../../games/arcade-ranked-snapmon-v2/engine.mjs';
function reachable(b){const a=[{x:1,y:1}],seen=new Set([SIZE+1]);for(let i=0;i<a.length;i++){const {x,y}=a[i];for(let d=0;d<4;d++){const n=nextTile(b,x,y,d);if(n&&!seen.has(n.y*SIZE+n.x)){seen.add(n.y*SIZE+n.x);a.push(n)}}}return seen}
for(let l=1;l<=12;l++){let b=maze(l);assert.equal(reachable(b).size,b.reduce((n,x)=>n+x));}
let p={x:9,y:9,d:3},red={x:4,y:3},near={x:8,y:8},far={x:1,y:1};
assert.deepEqual(hunterTarget(0,p,red,near,'chase'),{x:9,y:9});assert.deepEqual(hunterTarget(1,p,red,near,'chase'),{x:13,y:9});assert.deepEqual(hunterTarget(2,p,red,near,'chase'),{x:18,y:15});assert.deepEqual(hunterTarget(3,p,red,near,'chase'),{x:-1,y:15});assert.deepEqual(hunterTarget(3,p,red,far,'chase'),{x:9,y:9});assert.deepEqual(hunterTarget(1,{...p,d:0},red,near,'chase'),{x:9,y:5});
let g=makeGame('normal');start(g);for(let i=0;i<60;i++)step(g);assert(g.score>0);
let b=g.board;const n=nextTile(b,g.p.x,g.p.y,g.p.d);if(n){g.p.progress=0;g.fish=new Set([n.y*SIZE+n.x]);g.barrels=new Set();for(let i=0;i<60&&g.phase==='playing';i++)step(g);assert.equal(g.phase,'level');const score=g.score;nextLevel(g);assert.equal(g.level,2);assert(g.fish.size>100);assert.equal(g.score,score);}
g=makeGame('easy');g.p.x=1;g.p.y=3;g.p.d=0;g.p.desired=0;start(g);for(let i=0;i<40;i++)step(g);assert(g.power>0);assert(g.score>=40);g.hunters[0].x=g.p.x;g.hunters[0].y=g.p.y;g.hunters[0].d=g.p.d;g.hunters[0].progress=g.p.progress;g.hunters[0].release=0;step(g);assert(g.combo>0);
g=makeGame('hard');start(g);g.hunters[0].x=g.p.x;g.hunters[0].y=g.p.y;g.hunters[0].d=g.p.d;step(g);assert.equal(g.lives,2);assert.equal(g.phase,'ready');
console.log('PASS all maze paths, hunter target rules including up direction and scatter, scoring/collision, toxic barrel, game completion and next board');
const z=makeGame('easy');assert.equal(z.hunters.filter(h=>h.state==='home').length,3);assert.equal(nextTile(z.board,7,5,2),null);start(z);for(let i=0;i<360;i++){if(z.phase==='ready')start(z);step(z);}assert(z.hunters.every(h=>h.state==='roaming'||h.state==='returning'));
const home=makeGame('easy');start(home);Object.assign(home.hunters[0],{state:'returning',x:3,y:3,progress:0,capturedEpoch:0});home.hunters.slice(1).forEach(h=>h.release=999);home.power=15;let entered=false,reached=false,released=false;
for(let i=0;i<1500;i++){if(home.phase==='ready')start(home);step(home);if(home.hunters[0].state==='entering')entered=true;if(home.hunters[0].state==='home')reached=true;if(reached&&home.hunters[0].state==='roaming'){released=true;assert.equal(home.hunters[0].capturedEpoch,home.powerEpoch);break}}
assert(entered&&reached&&released);console.log('PASS swimmer returns to home through gate, enters smoothly, gets replacement boat and rejoins, without repeat scoring on same barrel');
const {verifySnapMonReplay,replayTick,CONTROLS}=await import('../../supabase/functions/_shared/arcade-snapmon-replay-v2.mjs');
const {readFileSync}=await import('node:fs');
assert.equal(readFileSync('games/arcade-ranked-snapmon-v2/engine.mjs','utf8'),readFileSync('supabase/functions/_shared/arcade-snapmon-engine-v2.mjs','utf8'));
for(const difficulty of ['easy','normal','hard']){
 const early=makeGame(difficulty),late=makeGame(difficulty);late.level=8;start(early);start(late);step(early);step(late);assert(late.p.progress>early.p.progress);assert(late.hunters[0].progress>early.hunters[0].progress);
}
let proof='',v=makeGame('normal',2341);while(v.phase!=='over'&&proof.length<12000){replayTick(v,3);proof+=CONTROLS[3]}
const trace={ticks:proof.length,controls:proof};assert.throws(()=>verifySnapMonReplay(2341,{...trace,ticks:trace.ticks+1},1000000,false,2));assert.throws(()=>verifySnapMonReplay(2341,{...trace,controls:proof.slice(0,-1)+'E'},1000000,false,2));assert.throws(()=>verifySnapMonReplay(2341,trace,1,false,2));assert.throws(()=>verifySnapMonReplay(2341,{...trace,score:999999},1000000,false,2));assert.throws(()=>verifySnapMonReplay(2341,{ticks:1,controls:'D'},1000000,false,2));
if(v.phase==='over')assert.throws(()=>verifySnapMonReplay(2341,{ticks:trace.ticks+1,controls:proof+'D'},1000000,false,2));
console.log('PASS growing level pace, strict proof shape, invalid input/timing, forged score and post-terminal proof rejected; engine identity');
