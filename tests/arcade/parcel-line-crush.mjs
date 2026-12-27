import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../../supabase/functions/_shared/arcade-stack-engine-v2.mjs';
const browser=new URL('../../games/arcade-ranked-present-stack/engine-v2.js',import.meta.url);
const server=new URL('../../supabase/functions/_shared/arcade-stack-engine-v2.mjs',import.meta.url);
assert.equal(fs.readFileSync(browser,'utf8'),fs.readFileSync(server,'utf8'));
const {Game,COLS,ROWS,W,H}=globalThis.ParcelStackEngineV2;
const blank=()=>{const g=new Game(()=>.5);g.board=Array.from({length:ROWS},()=>Array(COLS).fill(0));g.spawnWait=1e6;g.powerWait=1e6;return g};
const at=(g,x,y,vy=0)=>Object.assign(g.player,{x,y,vy,grounded:false,invulnerable:0});
const hit=g=>g.events.filter(e=>e.type==='hit').length;
const has=g=>g.fits(g.player.x,g.player.y);
{
 const g=blank();g.board[8][4]=1;at(g,4.15,9.08,-6);
 g.movePlayer(.04,{});
 assert.equal(g.board[8][4],1);assert.equal(g.lives,3);assert.equal(g.score,0);assert.equal(g.player.y,9);assert.equal(g.player.vy,0);
 assert.equal(g.events.some(x=>x.type==='smash'||x.type==='hit'),false);
}
{
 const g=blank();g.incoming=[{col:4,y:8,kind:2}];at(g,4.15,9.08,-6);
 g.movePlayer(.04,{});
 assert.equal(g.incoming.length,1);assert.equal(g.player.y,9);assert.equal(g.player.vy,0);assert.equal(hit(g),0);
}
{
 const g=blank();g.incoming=[{col:4,y:9.05,kind:2}];at(g,3.2,9.2);
 g.movePlayer(.04,{right:true});assert.ok(g.player.x<=3.43);assert.equal(g.lives,3);assert.equal(g.events.length,0);
}
{
 const g=blank();g.board[10][4]=1;at(g,3.25,ROWS-H);g.movePlayer(.04,{right:true});
 assert.equal(g.board[10][4],0);assert.equal(g.board[10][5],1);assert.equal(g.events.filter(x=>x.type==='push').length,1);assert.equal(hit(g),0);
}
{
 const g=blank();g.incoming=[{col:4,y:6.96,kind:1}];at(g,4.15,8);
 g.updateIncoming(.04);assert.ok(g.player.y>8);assert.equal(g.lives,3);assert.equal(hit(g),0);
}
{
 const g=blank();g.incoming=[{col:4,y:9.10,kind:1}];at(g,4.15,ROWS-H);
 g.updateIncoming(.04);assert.equal(g.lives,2);assert.equal(hit(g),1);assert.ok(has(g));
 g.updateIncoming(.04);assert.equal(g.lives,2);assert.equal(hit(g),1);
}
{
 const g=blank();g.board[9][4]=1;g.incoming=[{col:4,y:7.10,kind:1}];at(g,4.15,9-H);
 g.updateIncoming(.04);assert.equal(g.lives,2);assert.equal(hit(g),1);assert.ok(has(g));
}
{
 const g=blank();g.incoming=[{col:4,y:9.10,kind:1}];at(g,4.15,ROWS-H);g.powers.shield=10;
 g.updateIncoming(.04);assert.equal(g.lives,3);assert.equal(hit(g),0);assert.ok(has(g));
 g.updateIncoming(.04);assert.equal(g.lives,3);assert.equal(hit(g),0);
}
{
 const g=blank();g.incoming=[{col:4,y:6,kind:1}];at(g,4.15,6-H);
 g.updateIncoming(.04);assert.ok(g.player.y>6-H);assert.equal(g.player.grounded,true);assert.equal(hit(g),0);
}
{
 const g=blank();g.board[6][4]=1;at(g,4.15,7.1);
 g.settleBoard();assert.equal(g.board[7][4],1);assert.equal(g.player.y,8);assert.equal(hit(g),0);assert.ok(has(g));
}
{
 const g=blank();g.board[9][4]=1;at(g,4.15,ROWS-H);
 g.settleBoard();assert.equal(g.board[10][4],1);assert.equal(g.lives,2);assert.equal(hit(g),1);assert.ok(has(g));
}
{
 const g=blank();g.board[6][4]=1;at(g,4.15,6-H);
 g.settleBoard();assert.equal(g.player.y,7-H);assert.equal(g.player.grounded,true);assert.equal(hit(g),0);
}
{
 const g=blank();g.board[1][4]=1;g.incoming=[{col:4,y:-.04,kind:1}];at(g,.15,ROWS-H);
 g.updateIncoming(.04);assert.equal(g.status,'over');assert.equal(g.terminalReason,'stack-overflow');
}
{
 const g=blank();g.incoming=[{col:4,y:9.10,kind:1}];at(g,4.15,ROWS-H);g.lives=1;
 g.updateIncoming(.04);assert.equal(g.lives,0);assert.equal(g.status,'over');assert.equal(g.terminalReason,'out-of-hearts');
}
{
 // Clearing a support row opens space; the surviving overhead crate
 // pushes down exactly one cell but never teleports the player.
 const g=blank();g.board[9].fill(1);g.board[7][4]=2;at(g,4.15,8.1);
 g.clearRows();assert.equal(g.lines,1);assert.equal(g.board[8][4],2);assert.equal(g.player.x,4.15);assert.equal(g.player.y,9);assert.equal(hit(g),0);assert.ok(has(g));
}
{
 const g=blank();g.board[9].fill(1);g.board[10].fill(2);g.board[6][4]=3;at(g,4.15,6-H);
 g.clearRows();assert.equal(g.lines,2);assert.equal(g.board[8][4],3);assert.equal(g.player.x,4.15);assert.equal(g.player.y,8-H);assert.equal(hit(g),0);assert.ok(has(g));
}
{
 // Row clearance can pin between an overhead shifted crate and a
 // still-present lower incoming crate in the adjacent column.
 const g=blank();g.board[10].fill(1);g.board[6][4]=2;g.incoming=[{col:5,y:8,kind:3}];at(g,4.65,8-H);
 g.clearRows();assert.equal(g.lines,1);assert.equal(g.lives,2);assert.equal(hit(g),1);assert.ok(has(g));
}
{
 // Matching movement of two airborne crates must not crush a rider
 // just because the lower member of the pair hasn't advanced yet.
 const g=blank();g.incoming=[{col:5,y:8,kind:1},{col:4,y:7-H,kind:2}];at(g,4.65,8-H);
 g.updateIncoming(.04);assert.equal(g.lives,3);assert.equal(hit(g),0);assert.equal(g.player.x,4.65);assert.ok(g.player.y>8-H);assert.ok(has(g));
}
{
 // If the lower crate lands and stops, the same situation truly traps.
 const g=blank();g.incoming=[{col:5,y:9.98,kind:1},{col:4,y:9.98-H-1,kind:2}];at(g,4.65,9.98-H);
 g.updateIncoming(.04);assert.equal(g.lives,2);assert.equal(hit(g),1);assert.ok(has(g));
}
{
 const g=blank();g.incoming=[{col:4,y:9.10,kind:1}];at(g,4.15,ROWS-H);g.player.invulnerable=1.8;
 g.updateIncoming(.04);assert.equal(g.lives,3);assert.equal(hit(g),0);assert.ok(has(g));g.updateIncoming(.04);assert.equal(hit(g),0);
}
console.log('Parcel Line crush-only: 20 focused collision/terminal scenarios, browser/server byte parity');
