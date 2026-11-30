/* Run with: node present-stack/engine.test.cjs */
const assert=require('node:assert/strict');
const {Game,ROWS,COLS}=require('./engine.js');
const g=new Game(()=>.1);
assert.equal(g.board.length,ROWS);
assert.equal(g.board[0].length,COLS);
assert.equal(g.status,'playing');
assert.equal(g.lives,3);
g.board=Array.from({length:ROWS},()=>Array(COLS).fill(0));
g.board[ROWS-1].fill(2);g.clearRows();
assert.equal(g.lines,1);
assert.equal(g.score,1500);
assert.equal(g.board[ROWS-1].every(n=>n===0),true);
g.board[ROWS-1][2]=1;g.pushWait=0;
assert.equal(g.tryPush(2,ROWS-1,1),true);
assert.equal(g.board[ROWS-1][3],1);
assert.equal(g.board[ROWS-1][2],0);
g.board[ROWS-2][2]=3;
assert.equal(g.hitBox(2,ROWS-2),true);
assert.equal(g.board[ROWS-2][2],0);
g.board[ROWS-2][5]=4;g.settleBoard();
assert.equal(g.board[ROWS-1][5],4);
g.reset();g.player.invulnerable=0;g.loseLife();
assert.equal(g.lives,2);
g.loseLife();assert.equal(g.lives,2);
g.player.invulnerable=0;g.loseLife();
g.player.invulnerable=0;g.loseLife();
assert.equal(g.status,'over');
g.reset();
for(let i=0;i<600;i++)g.step(1/60,{});
assert.ok(g.score>=0);
assert.ok(g.incoming.length<=2);
assert.equal(g.board.length,ROWS);
console.log('Present Stack engine tests passed');

const {H,POWERS}=require('./engine.js');const empty=()=>Array.from({length:ROWS},()=>Array(COLS).fill(0));
g.reset();g.board=empty();g.incoming=[{col:4,y:5,kind:1}];g.player.x=4.15;g.player.y=5-H;g.player.vy=0;g.step(.03,{});assert.equal(g.lives,3);assert.ok(Math.abs(g.player.y+H-g.incoming[0].y)<.001);
g.player.y=5.5;g.player.vy=0;g.player.grounded=false;g.updateIncoming(.03);assert.equal(g.lives,2);
g.reset();g.powers.shield=60;g.loseLife();assert.equal(g.lives,3);
g.board=empty();g.board[10][2]=1;g.board[10][3]=2;g.powers.strength=20;assert.equal(g.tryPush(2,10,1),true);assert.deepEqual(g.board[10].slice(2,5),[0,1,2]);
g.reset();g.pickups=[{type:'smash',col:4,y:g.player.y,age:0}];g.updatePowers(.01);assert.equal(g.powers.smash,POWERS.smash);assert.equal(g.pickups.length,0);

// Competition: no movement or smash farming, meaningful row/combination rewards.
{const a=new Game(()=>.1);a.board=empty();a.board[10][2]=1;
for(let i=0;i<100;i++){a.pushWait=0;assert.equal(a.tryPush(i%2?3:2,10,i%2?-1:1),true);}
assert.equal(a.score,0);assert.equal(a.hitBox(2,10),true);assert.equal(a.score,0);
a.board[10].fill(1);a.clearRows();assert.equal(a.score,1500);
const b=new Game(()=>.1);b.board=empty();b.board[10].fill(1);b.board[9].fill(2);b.clearRows();assert.equal(b.score,6000);
const c=new Game(()=>.1);c.launchGift=()=>{};for(let i=0;i<10000;i++)c.step(.04,{});assert.equal(c.score,299);assert.equal(c.lines,0);
const results=[];for(let j=0;j<20;j++){let seed=j+1;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const d=new Game(rng);for(let k=0;k<18000&&d.status==='playing';k++)d.step(1/60,{left:k%180<60,right:k%180>=120,jump:k%117===0});assert.ok(Number.isSafeInteger(d.score)&&d.score>=0);results.push(d.score);}
assert.ok(new Set(results).size>=12,'simulated runs need score spread');console.log('Present Stack 20 simulated scores:',results.join(', '));}
