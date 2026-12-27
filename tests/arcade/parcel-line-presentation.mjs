import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../../games/arcade-ranked-present-stack/presentation.js';
import '../../supabase/functions/_shared/arcade-stack-engine-v2.mjs';
const {Motion,SLIDE_SECONDS,SQUAT_SECONDS,RED_SECONDS}=globalThis.ParcelLinePresentation;
const {Game,ROWS,COLS,H}=globalThis.ParcelStackEngineV2;
const blank=()=>{const g=new Game(()=>.5);g.board=Array.from({length:ROWS},()=>Array(COLS).fill(0));return g};
const p={grounded:true,face:1,walk:0,moving:false,vy:0};
const g=blank(),m=new Motion();
g.board[10][4]=1;assert.ok(g.tryPush(4,10,1));
const push=g.drainEvents().find(x=>x.type==='push');assert.deepEqual(push.moves,[{from:4,to:5,row:10,kind:1}]);assert.equal(g.board[10][5],1);
m.event(push);assert.equal(m.position(5,10,1),4);assert.equal(m.pose(p,0).frame,8);
const seen=[];for(let i=0;i<7;i++){m.advance(SLIDE_SECONDS/8);seen.push(m.position(5,10,1));}assert.ok(seen.every((x,i)=>x>4&&x<5&&(!i||x>seen[i-1])));assert.ok(m.pose(p,0).frame>=10);
m.advance(SLIDE_SECONDS/8+.001);assert.equal(m.position(5,10,1),5);
assert.equal(m.pose(p,0,1).frame,8);assert.equal(m.pose(p,0,1).red,false);
assert.equal(m.pose({...p,grounded:false,vy:-1},0).frame,6);
assert.equal(m.pose({...p,grounded:false,vy:1},0).frame,7);
// Atomic two-crate strength push, distinct colours and starts.
const two=blank();two.board[10][3]=1;two.board[10][4]=2;two.powers.strength=20;
assert.ok(two.tryPush(3,10,1));const e=two.drainEvents().find(x=>x.type==='push');assert.equal(e.moves.length,2);
m.reset();m.event(e);assert.equal(m.position(4,10,1),3);assert.equal(m.position(5,10,2),4);
m.advance(SLIDE_SECONDS/2);assert.equal(m.position(4,10,1),3.5);assert.equal(m.position(5,10,2),4.5);
// Repeated push preserves displayed position exactly, even if previous slide active.
m.event({type:'push',dir:1,moves:[{from:5,to:6,row:10,kind:2}]});assert.equal(m.position(6,10,2),4.5);
// Gravity shift transfers existing horizontal motion to its correct row.
m.event({type:'crate-settle',col:6,fromRow:10,toRow:11,kind:2});assert.equal(m.position(6,11,2),4.5);assert.equal(m.position(6,10,2),6);
m.event({type:'crate-row-clear',row:11});assert.equal(m.position(6,11,2),6);assert.equal(m.position(4,11,1),3.5);
m.prune(Array.from({length:ROWS},()=>Array(COLS).fill(0)));assert.equal(m.slides.size,0);
// Only genuine physical crush triggers crouch; red only for actual damage.
m.reset();m.event({type:'jump'});assert.equal(m.pose(p,0).red,false);assert.notEqual(m.pose(p,0).frame,12);
m.event({type:'crush',damaged:false});assert.equal(m.pose(p,0).frame,12);assert.equal(m.pose(p,0).red,false);
m.advance(SQUAT_SECONDS+.01);assert.notEqual(m.pose(p,0).frame,12);
m.event({type:'crush',damaged:true});assert.deepEqual(m.pose(p,0),{frame:12,red:true,face:1});
m.advance(.17);assert.equal(m.pose(p,0).frame,12);assert.equal(m.pose(p,0).red,false);
m.advance(.16);assert.notEqual(m.pose(p,0).frame,12);assert.equal(m.pose(p,0).red,true);
m.advance(RED_SECONDS);assert.equal(m.pose(p,0).red,false);
// Actual engine floor crush and shield generate presentation events without any eligibility change.
for(const shield of [false,true]){const a=blank();a.player.x=4.16;a.player.y=ROWS-H;a.player.vy=0;if(shield)a.powers.shield=60;a.incoming=[{col:4,y:a.player.y-1.01,kind:1}];a.updateIncoming(.04);const cr=a.drainEvents().find(x=>x.type==='crush');assert.ok(cr);assert.equal(cr.damaged,!shield);assert.equal(a.lives,shield?3:2);}
assert.equal(fs.readFileSync('games/arcade-ranked-present-stack/engine-v2.js','utf8'),fs.readFileSync('supabase/functions/_shared/arcade-stack-engine-v2.mjs','utf8'));
console.log('PASS presentation: real push event, 7 intermediate positions, two-crate move, continuity, settling/clear, jump/fall, protected squat and red damage flash; engine byte parity.');
