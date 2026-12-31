import {createInvaders,verifyInvadersReplay,CONTROL_ALPHABET as I} from '../../supabase/functions/_shared/arcade-garden-guard-replay.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));function encode(x,b){const n=((x+1)<<3)|b;return I[n>>6]+I[n&63]}
const RNG=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296),median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
for(const m of [{name:'weak',period:45,aimError:30,lead:0,dodge:false,burst:.55},{name:'steady',period:18,aimError:12,lead:.65,dodge:true,burst:.8},{name:'strong',period:5,aimError:4,lead:1,dodge:true,burst:.98}]){
 let runs=[];for(let seed=0;seed<30;seed++){
 const rng=RNG(seed+444),sim=createInvaders(seed);let controls='',tick=0,x=-1,fire=0;
 for(;tick<36000&&sim.state.game.state!=='over';tick++){
 const {game:g,player:p}=sim.state,alive=g.invaders.filter(z=>z.alive);
 if(g.state!=='playing'){x=-1;fire=0;}
 else if(tick%m.period===0||x<0){
  const safe=x=>p.hurt>0||!g.enemyShots.some(b=>{let dy=p.y-b.y;if(dy< -20||dy>70)return false;let tx=b.x+(b.vx||0)*Math.max(0,dy/b.vy);return Math.abs(x-tx)<24});
  const candidates=alive.map(e=>{const speed=g.rules.speed*(1+(1-alive.length/g.startCount)*.72),delay=Math.max(.1,(p.y-23-(g.gridY+e.row*32+12))/490)*m.lead;let target=clamp(Math.round(g.gridX+g.direction*speed*delay+e.col*32+12+(rng()*2-1)*m.aimError),25,335);return {target,score:e.row*5-Math.abs(target-p.x)*.02};}).sort((a,b)=>b.score-a.score);
  const target=m.dodge?candidates.find(q=>safe(q.target)):candidates[0];x=target?.target??Array.from({length:63},(_,i)=>25+5*i).filter(safe).sort((a,b)=>Math.abs(a-p.x)-Math.abs(b-p.x))[0]??Math.round(p.x);
  fire=target&&!p.jammed&&p.heat<.64&&rng()<m.burst?4:0;
 }else if(p.jammed||p.heat>=.8)fire=0;
 controls+=encode(x,fire);sim.step(tick,x<0?-1:x*10,fire);
 }
 const v=verifyInvadersReplay(seed,{ticks:tick,controls},tick*1000/60+250,sim.state.game.state!=='over');const dur=tick/60,t=[350,450,500].map(d=>v.eligible?Math.floor(v.score/d):0);t.push(v.eligible?Math.floor((v.score<350?Math.floor(v.score/35):10+Math.floor((v.score-350)*10/450))/10):0);runs.push({dur,t,score:v.score});
 }
 console.log(m.name,JSON.stringify({n:runs.length,medianSec:median(runs.map(x=>x.dur)),medianRaw:median(runs.map(x=>x.score)),medianT:[0,1,2,3].map(i=>median(runs.map(x=>x.t[i]))),weighted:[0,1,2,3].map(i=>runs.reduce((a,x)=>a+x.t[i],0)*60/runs.reduce((a,x)=>a+x.dur,0))}));
}
