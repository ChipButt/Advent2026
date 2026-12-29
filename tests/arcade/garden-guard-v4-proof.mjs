import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createInvaders,verifyInvadersReplay,CONTROL_ALPHABET as I,MAX_TICKS} from '../../supabase/functions/_shared/arcade-garden-guard-replay.mjs';
import {difficultyFor} from '../../supabase/functions/_shared/arcade-invaders-engine-v4.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function encode(A,target,bits){const n=((target+1)<<3)|bits;return A[n>>6]+A[n&63]}
for(const seed of [0,1,2]){
// Defence bot drives legal pointer position and deliberate fire bursts; it
// targets moving enemies, dodges incoming shots, then stops firing after 400s.
const sim=createInvaders(seed);let controls='',tick=0,atOldLimit=null,maxWave=1,pickup=null;
for(;tick<36000&&sim.state.game.state!=='over';tick++){
 const {game:g,player:p}=sim.state,alive=g.invaders.filter(x=>x.alive);let x=-1,fire=0;
 if(g.state==='playing'){
  const speed=g.rules.speed*(1+(1-alive.length/g.startCount)*.72),min=Math.min(...alive.map(e=>e.col)),max=Math.max(...alive.map(e=>e.col)),lo=33-min*32,hi=327-max*32-24;
  const targets=alive.map(e=>{const delay=Math.max(.1,(p.y-23-(g.gridY+e.row*32+12))/490);let gx=g.gridX+g.direction*speed*delay;for(let k=0;k<4;k++){if(gx<lo)gx=lo+(lo-gx);else if(gx>hi)gx=hi-(gx-hi);else break;}let target=clamp(Math.round(gx+e.col*32+12),25,335),blocked=g.forts.some(f=>f.hp>0&&target>=f.x-4&&target<=f.x+17);return{target,score:e.row*5-(blocked?12:0)-Math.abs(target-p.x)*.005};}).sort((a,b)=>b.score-a.score);
  const safe=x=>p.hurt>0||!g.enemyShots.some(b=>{let dy=p.y-b.y;if(dy< -20||dy>70)return false;let tx=b.x+(b.vx||0)*Math.max(0,dy/b.vy);return Math.abs(x-tx)<24;});
  let a=targets.find(z=>safe(z.target));x=Math.round(a?.target??Array.from({length:63},(_,i)=>25+5*i).filter(safe).sort((a,b)=>Math.abs(a-p.x)-Math.abs(b-p.x))[0]??p.x);fire=a&&!p.jammed&&p.heat<.62?4:0;if(tick>24000)fire=0;
 }
 controls+=encode(I,x,fire);sim.step(tick,x<0?-1:x*10,fire);maxWave=Math.max(maxWave,sim.state.game.wave);
 const v=sim.state.game;if(v.state==="playing")for(const e of v.invaders.filter(e=>e.alive)){const left=v.gridX+e.col*32;assert.ok(left>=33-1e-8&&left+24<=327+1e-8,JSON.stringify({tick,left}));}if(!pickup&&['rapid','spread','shield'].some(k=>sim.state.player[k]>0))pickup={tick:tick+1,kind:['rapid','spread','shield'].find(k=>sim.state.player[k]>0)};
 if(tick===9599)atOldLimit={state:sim.state.game.state,wave:sim.state.game.wave,objective:sim.state.objective};
}
const v=verifyInvadersReplay(seed,{ticks:tick,controls},tick*1000/60+250);console.log(seed,maxWave,pickup,v);
assert.equal(v.terminal,'over');assert.ok(v.eligible);assert.throws(()=>verifyInvadersReplay(seed,{ticks:tick+1,controls:controls+'AA'},1e6),/terminal/);
if(seed===0&&process.env.UPDATE_ENDURANCE_GOLDENS)fs.writeFileSync('tests/arcade/garden-guard-v4-golden.json',JSON.stringify({seed,trace:{ticks:tick,controls},verified:v})+'\n');
}

// Equal horizontal pace including mixed inputs; identical position at every step.
for(const [target,direction] of [[335,2],[25,1]]){const a=createInvaders(9),b=createInvaders(9),c=createInvaders(9);for(let t=0;t<60;t++){let before=a.state.player.x;a.step(t,target*10,0);b.step(t,-1,direction);c.step(t,target*10,direction);assert.ok(Math.abs(a.state.player.x-before)<=4);assert.equal(a.state.player.x,b.state.player.x);assert.equal(b.state.player.x,c.state.player.x);}}
const W15=difficultyFor(15),W28=difficultyFor(28);assert.ok(W28.speed>W15.speed&&W28.volleyTime<W15.volleyTime&&W28.projectileSpeed>W15.projectileSpeed&&W28.drop>W15.drop&&W28.grace<W15.grace);assert.deepEqual(difficultyFor(1000),W28);
for(let i=2;i<=28;i++){const a=difficultyFor(i-1),b=difficultyFor(i);assert.ok(b.speed>=a.speed&&b.volleyTime<=a.volleyTime&&b.projectileSpeed>=a.projectileSpeed&&b.drop>=a.drop&&b.grace<=a.grace);}
console.log('PASS matched pointer/keyboard/mixed motion every tick and bounded master pressure',W15,W28);

// Legal held-FIRE throughout ingress: no score or shots, grace and clocks persist.
const entrant=createInvaders(0),initial=entrant.state.game;const initialGrace=initial.grace,fireClock=initial.fireClock,specialClock=initial.specialClock;
let t=0;while(entrant.state.game.state==='ingress'){entrant.step(t++,3350,4);const g=entrant.state.game;assert.equal(g.score,0);assert.equal(g.shots.length,0);assert.equal(g.enemyShots.length,0);assert.equal(g.grace,initialGrace);assert.equal(g.fireClock,fireClock);assert.equal(g.specialClock,specialClock);}
assert.equal(t,71);assert.equal(entrant.state.game.state,'playing');assert.equal(entrant.state.game.gridY,110);assert.equal(entrant.state.player.x,335);
// Observe real unhit butterfly route, including reflection and arch return, without firing.
const wander=createInvaders(0);let seen=new Set(),reflected=false,prior=null,expired=false;
for(let i=0;i<2500&&wander.state.game.state!=='over';i++){wander.step(i,i%180<90?250:3350,0);const b=wander.state.game.special;if(b){seen.add(b.phase);if(b.phase==='entering'){assert.equal(b.x,180);assert.ok(b.y>=35&&b.y<=86);}if(b.phase==='flying'){assert.equal(b.y,86);assert.ok(b.x>=47&&b.x<=313);if(prior?.phase==='flying'&&Math.sign(prior.vx)!==Math.sign(b.vx))reflected=true;}if(b.phase==='exiting'){assert.ok(b.y>=35&&b.y<=86);if(b.y<86)assert.equal(b.x,180);}prior={...b};}else if(prior?.phase==='exiting'){expired=true;break;}}
assert.deepEqual([...seen],['entering','flying','exiting']);assert.ok(reflected&&expired);assert.equal(wander.state.game.score,0);console.log('PASS arch ingress 71 ticks, frozen combat, fenced real swarms, butterfly reflection and return with no unearned score');
