import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createBlockBreaker,verifyBlockReplay,CONTROL_ALPHABET as B, MAX_TICKS} from '../../supabase/functions/_shared/arcade-block-endurance-replay.mjs';
import {createInvaders,verifyInvadersReplay,CONTROL_ALPHABET as I} from '../../supabase/functions/_shared/arcade-invaders-endurance-replay.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const reflect=x=>{let d=((x-14)%724+724)%724;return 14+Math.min(d,724-d)};
function encode(A,target,bits){const n=((target+1)<<3)|bits;return A[n>>6]+A[n&63]}
// Campaign solver uses legal drag and serve controls. Deliberate thinking delay
// between two stages ensures the old six-minute cutoff cannot terminate progress.
for(const seed of [7,42,123]){
 let game=createBlockBreaker(seed),controls='',t=0,wait=0,atOldLimit=null;
 for(;t<60000&&!['gameOver','victory'].includes(game.state.state);t++){
  let s=game.state,ball=s.balls.find(x=>!x.stuck&&x.vy>0),target=-1,launch=0,bricks=s.bricks.filter(x=>x.alive&&!x.unbreakable);
  if(s.balls.some(x=>x.stuck)){if(seed===7&&s.levelIndex===5&&wait<4800){wait++;}else if(t%3===0){let brick=bricks.sort((a,b)=>b.y-a.y)[0];target=clamp(brick.x+brick.w/2,48,342);launch=1;}}
  else if(ball&&ball.y>435){let hit=reflect(ball.x+ball.vx*(593-ball.y)/ball.vy),best=null;for(let brick of bricks){let dest=brick.x+brick.w/2,angle=Math.atan((dest-hit)/(593-(brick.y+brick.h))),pad=clamp(hit-41*angle/1.12,48,342),error=Math.abs(41*angle/1.12-(hit-pad));if(!best||error<best.error)best={pad,error};}target=best?.pad??hit;}
  target=target<0?-1:Math.round(target);controls+=encode(B,target,launch<<2);game.step(t,target<0?-1:target*10,0,launch);
  if(t===21599)atOldLimit={state:game.state.state,level:game.state.levelIndex,objective:game.state.objective};
 }
 const verified=verifyBlockReplay(seed,{ticks:t,controls},t*1000/60+250);assert.equal(verified.terminal,'victory');assert.equal(verified.objective,421);assert.equal(game.state.levelIndex,12);
 if(seed===7){assert.ok(t>21600);assert.ok(atOldLimit&&!['victory','gameOver'].includes(atOldLimit.state)&&atOldLimit.objective>0);assert.ok(verified.objective>atOldLimit.objective);}
 console.log('PASS v2 12-stage campaign natural completion',seed,{seconds:t/60,atOldLimit,verified});
 if(seed===7&&process.env.UPDATE_ENDURANCE_GOLDENS)fs.writeFileSync('tests/arcade/block-endurance-golden.json',JSON.stringify({seed,trace:{ticks:t,controls},verified})+'\n');
 if(seed===7){assert.throws(()=>verifyBlockReplay(seed,{ticks:21600,controls:controls.slice(0,43200)},1e6),/Incomplete/);assert.throws(()=>verifyBlockReplay(seed,{ticks:t+1,controls:controls+'AA'},1e6),/terminal/);}
}
// Defence bot drives legal pointer position and deliberate fire bursts; it
// targets moving enemies, dodges incoming shots, then stops firing after 400s.
const sim=createInvaders(0);let controls='',tick=0,atOldLimit=null,maxWave=1;
for(;tick<36000&&sim.state.game.state!=='over';tick++){
 const {game:g,player:p}=sim.state,alive=g.invaders.filter(x=>x.alive);let x=-1,fire=0;
 if(g.state==='playing'){
  const speed=g.rules.speed*(1+(1-alive.length/g.startCount)*.72),min=Math.min(...alive.map(e=>e.col)),max=Math.max(...alive.map(e=>e.col)),lo=14-min*32,hi=360-14-max*32-24;
  const targets=alive.map(e=>{const delay=Math.max(.1,(p.y-23-(g.gridY+e.row*32+12))/490);let gx=g.gridX+g.direction*speed*delay;for(let k=0;k<4;k++){if(gx<lo)gx=lo+(lo-gx);else if(gx>hi)gx=hi-(gx-hi);else break;}let target=clamp(Math.round(gx+e.col*32+12),25,335),blocked=g.forts.some(f=>f.hp>0&&target>=f.x-4&&target<=f.x+17);return{target,score:e.row*5-(blocked?12:0)-Math.abs(target-p.x)*.005};}).sort((a,b)=>b.score-a.score);
  const safe=x=>p.hurt>0||!g.enemyShots.some(b=>{let dy=p.y-b.y;if(dy< -20||dy>70)return false;let tx=b.x+(b.vx||0)*Math.max(0,dy/b.vy);return Math.abs(x-tx)<24;});
  let a=targets.find(z=>safe(z.target));x=Math.round(a?.target??Array.from({length:63},(_,i)=>25+5*i).filter(safe).sort((a,b)=>Math.abs(a-p.x)-Math.abs(b-p.x))[0]??p.x);fire=a&&!p.jammed&&p.heat<.62?4:0;if(tick>24000)fire=0;
 }
 controls+=encode(I,x,fire);sim.step(tick,x<0?-1:x*10,fire);maxWave=Math.max(maxWave,sim.state.game.wave);
 if(tick===9599)atOldLimit={state:sim.state.game.state,wave:sim.state.game.wave,objective:sim.state.objective};
}
const v=verifyInvadersReplay(0,{ticks:tick,controls},tick*1000/60+250);assert.ok(tick>9600&&atOldLimit.state!=='over'&&v.objective>atOldLimit.objective&&maxWave>=20);assert.equal(v.terminal,'over');assert.equal(v.eligible,true);
assert.throws(()=>verifyInvadersReplay(0,{ticks:9600,controls:controls.slice(0,19200)},1e6),/Incomplete/);
assert.throws(()=>verifyInvadersReplay(0,{ticks:tick+1,controls:controls+'AA'},1e6),/terminal/);
for(const verify of [verifyBlockReplay,verifyInvadersReplay]){
 assert.throws(()=>verify(0,{ticks:1,controls:'//'},1000),/control/);
 assert.throws(()=>verify(0,{ticks:1,controls:'!A'},1000),/control/);
 assert.throws(()=>verify(0,{ticks:1,controls:'A'},1000),/timing/);
 assert.throws(()=>verify(0,{ticks:MAX_TICKS+1,controls:'AA'.repeat(MAX_TICKS+1)},8e6),/timing/);
}
console.log('PASS Defence natural loss after progressively harder waves, beyond old cap',{seconds:tick/60,maxWave,atOldLimit,verified:v});
if(process.env.UPDATE_ENDURANCE_GOLDENS)fs.writeFileSync('tests/arcade/invaders-endurance-golden.json',JSON.stringify({seed:0,trace:{ticks:tick,controls},verified:v})+'\n');
