import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../../supabase/functions/_shared/arcade-stack-engine-v2.mjs';
import '../../games/arcade-ranked-present-stack/presentation.js';
const {Game,ROWS,COLS,H}=globalThis.ParcelStackEngineV2;
const {Motion,SLIDE_SECONDS}=globalThis.ParcelLinePresentation;
const blank=()=>{const g=new Game(()=>.5);g.board=Array.from({length:ROWS},()=>Array(COLS).fill(0));g.spawnWait=g.powerWait=1e6;return g};
const at=(g,x,y,vy=0)=>Object.assign(g.player,{x,y,vy,grounded:false,jumpQueued:false,invulnerable:0});
const count=(a,t)=>a.filter(e=>e.type===t).length;
// Combined horizontal+jump input: jump wins, stationary side is harmless.
{const g=blank();g.board[10][4]=1;at(g,3.25,ROWS-H);g.movePlayer(.04,{right:true,jump:true});assert.equal(g.board[10][4],1);assert.equal(g.board[10][5],0);assert.equal(count(g.events,'push'),0);assert.equal(count(g.events,'jump'),1);assert.ok(g.player.vy<0);assert.equal(g.lives,3);}
// Rising and falling side contact cannot displace crates.
for(const vy of [-2,2]){const g=blank();g.board[10][4]=1;at(g,3.25,9.45,vy);g.movePlayer(.04,{right:true});assert.equal(g.board[10][4],1);assert.equal(g.board[10][5],0);assert.equal(count(g.events,'push'),0);assert.equal(g.lives,3);}
// Run and jump over a crate in a natural trajectory, without displacement.
{const g=blank();g.board[10][4]=1;at(g,3.25,ROWS-H);g.step(1/60,{right:true,jump:true});assert.equal(count(g.drainEvents(),'push'),0);let n=0;while(!g.player.grounded&&n++<100){g.step(1/60,{right:true});assert.equal(count(g.drainEvents(),'push'),0);assert.equal(g.board[10][4],1);}assert.ok(g.player.grounded&&g.player.x>5.1);assert.equal(g.lives,3);}
// Standing floor push; two-crate Strength uses same grounded gate.
for(const strength of [false,true]){const g=blank();g.board[10][4]=1;if(strength){g.board[10][5]=2;g.powers.strength=20;}at(g,3.25,ROWS-H);g.movePlayer(.04,{right:true});const ev=g.events.find(e=>e.type==='push');assert.ok(ev);assert.equal(ev.moves.length,strength?2:1);assert.equal(g.board[10][4],0);assert.equal(g.board[10][5],1);if(strength)assert.equal(g.board[10][6],2);assert.equal(g.lives,3);}
// Grounded on a settled crate can push an adjacent crate on same tier.
{const g=blank();g.board[10][3]=1;g.board[9][4]=2;at(g,3.25,10-H);g.movePlayer(.04,{right:true});assert.equal(g.board[9][4],0);assert.equal(g.board[9][5],2);assert.equal(count(g.events,'push'),1);}
// Riding a descending crate does not count as stationary support for pushing.
{const g=blank();g.incoming=[{col:3,y:10,kind:1}];g.board[9][4]=2;at(g,3.25,10-H);g.movePlayer(.04,{right:true});assert.equal(g.board[9][4],2);assert.equal(count(g.events,'push'),0);}
// Press jump immediately after a grounded push: queue through slide, no
// second push or airborne push; actual jump then clears residual visual state.
{const g=blank(),m=new Motion();g.board[10][4]=1;at(g,3.25,ROWS-H);g.step(.04,{right:true});let ev=g.drainEvents();assert.equal(count(ev,'push'),1);ev.forEach(x=>m.event(x));assert.ok(m.slides.size===1);
 let elapsed=0,jumped=false;
 for(let n=0;n<20;n++){g.step(1/60,{right:true,jump:n===0});elapsed+=1/60;ev=g.drainEvents();assert.equal(count(ev,'push'),0);ev.forEach(x=>m.event(x));m.advance(1/60);if(count(ev,'jump')){jumped=true;assert.ok(elapsed>=SLIDE_SECONDS);assert.equal(m.slides.size,0);assert.equal(m.pushTime,0);assert.equal(m.pose(g.player,0).frame,6);break;}assert.ok(g.player.grounded);assert.ok(g.player.jumpQueued);}
 assert.ok(jumped);assert.equal(g.board[10][5],1);assert.equal(g.player.jumpQueued,false);
 for(let i=0;i<10;i++){g.step(1/60,{right:true});assert.equal(count(g.drainEvents(),'push'),0);}
}
// At limit, next push may occur only after cooldown and grounded, never during active slide.
{const g=blank();g.board[10][4]=1;at(g,3.25,ROWS-H);g.movePlayer(.04,{right:true});assert.equal(count(g.drainEvents(),'push'),1);for(let i=0;i<8;i++){g.step(1/60,{right:true});assert.equal(count(g.drainEvents(),'push'),0);}assert.ok(g.pushWait>0);}
assert.equal(fs.readFileSync('games/arcade-ranked-present-stack/engine-v2.js','utf8'),fs.readFileSync('supabase/functions/_shared/arcade-stack-engine-v2.mjs','utf8'));
console.log('PASS grounded push OR jump: combined input, rising/falling, jump over, single/two crates, settled support, falling rider, buffered jump and no extra slide push; browser/server parity.');
