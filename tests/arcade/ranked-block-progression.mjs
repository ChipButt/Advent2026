import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createBlockBreaker,verifyBlockReplay} from '../../supabase/functions/_shared/arcade-block-replay.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));const reflect=x=>{let d=((x-14)%724+724)%724;return 14+Math.min(d,724-d)};
let wins=0;for(let seed of [1,7,42,123,2027]){
 let b=createBlockBreaker(seed),actions=[],t=0,last=0,aimx=0;
 for(;t<21600&&!['gameOver','victory'].includes(b.state.state);t++){
  let s=b.state,ball=s.balls.find(x=>!x.stuck&&x.vy>0),target=-1,launch=0,bricks=s.bricks.filter(x=>x.alive&&!x.unbreakable);
  if(s.balls.some(x=>x.stuck)){if(t%3===0){let brick=bricks.sort((a,b)=>b.y-a.y)[0];target=clamp(brick.x+brick.w/2,48,342);launch=1;}}
  else if(ball && ball.y>435){let hit=reflect(ball.x+ball.vx*(593-ball.y)/ball.vy);let best=null;for(let brick of bricks){let dest=brick.x+brick.w/2;let angle=Math.atan((dest-hit)/(593-(brick.y+brick.h)));let pad=clamp(hit-41*angle/1.12,48,342);let error=Math.abs(41*angle/1.12-(hit-pad));if(!best||error<best.error){best={pad,error}}}target=best?.pad??hit;}
  if(target>=0||launch){target=target<0?-1:Math.round(target*10);actions.push([t,target,0,launch])}b.step(t,target,0,launch);
  if(b.state.levelIndex>last){last=b.state.levelIndex;console.log(seed,'level complete',last,(t/60).toFixed(1))}
 }
 const verified=verifyBlockReplay(seed,{ticks:t,actions},361000);console.log(seed,b.state.levelIndex,t/60,verified);if(verified.terminal==='victory'){wins++;assert.equal(b.state.levelIndex,12);assert.equal(verified.objective,421);assert(t<=21600)}if(seed===7){assert.equal(verified.terminal,'victory');if(process.env.UPDATE_BLOCK_GOLDEN)fs.writeFileSync('tests/arcade/block-breaker-12-golden.json',JSON.stringify({seed,trace:{ticks:t,actions},verified}));}
}

assert(wins===5,'Expected designed campaign to be beatable but difficult');
