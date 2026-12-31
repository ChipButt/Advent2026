import assert from 'node:assert/strict';
import {createCrossing} from '../../supabase/functions/_shared/arcade-crossing-replay.mjs';
import {verifyCrossingEnduranceReplay,HZ} from '../../supabase/functions/_shared/arcade-crossing-endurance-replay.mjs';
assert.equal(HZ,60);
// Candidate routes use current visible lane positions and rough velocity
// prediction, no future RNG or trace search. Reaction cadence and mistake
// probabilities are assumptions, not measured human behaviour.
const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
const mod=(n,m)=>((n%m)+m)%m;
const RNG=seed=>{let v=seed>>>0;return()=>((v=(Math.imul(v,1664525)+1013904223)>>>0)/4294967296);};
function visibleSafety(s,x,row,horizon,margin){
 if(x<0||x>=7)return false;const l=s.lanes.get(row);if(!l||l.trees.includes(x))return false;
 const px=(x+(s.player.floater||0)+.5)*32, now=s.worldTime+horizon;
 if(l.type==='snow')return true;
 if(l.type==='express'){let phase=mod(now+l.offset,l.period),d=(224+l.width+16)/l.speed;if(phase<1.35||phase>1.35+d)return true;const pos=l.dir>0?-l.width-8+l.speed*(phase-1.35):224+8-l.speed*(phase-1.35);return px<pos-8-margin||px>pos+l.width+8+margin;}
 if(l.type==='river')return l.objects.some(o=>[-368,0,368].some(z=>{const pos=mod(o.x+o.speed*now+48,368)-48+z;return px>pos+margin&&px<pos+o.width-margin}));
 return l.objects.every(o=>[-368,0,368].every(z=>Math.abs(mod(o.x+o.speed*now+48,368)-48+z+16-px)>21+margin));
}
const modes=[{name:'weak',period:42,error:.18,margin:3,horizon:.08},{name:'steady',period:25,error:.05,margin:5,horizon:.23},{name:'strong',period:16,error:.01,margin:6,horizon:.29}];
for(const m of modes){
 const sample=[];for(let seed=0;seed<60;seed++){
  const g=createCrossing(seed),rng=RNG(seed+5151);let controls='',t=0,next=0;
  for(;t<21600&&g.state.mode!=='over';t++){const s=g.state,p=s.player;let cmd=null;
   if(s.mode==='playing'&&p.hop<=0&&t>=next){
    const safe=(x,r)=>visibleSafety(s,x,r,m.horizon,m.margin),up=safe(p.x,p.row+1),left=safe(p.x-1,p.row),right=safe(p.x+1,p.row);
    if(rng()<m.error)cmd=['up','left','right'][Math.floor(rng()*3)];
    else if(up)cmd='up';
    else {let candidates=[];if(left)candidates.push([-1,safe(p.x-1,p.row+1)]);if(right)candidates.push([1,safe(p.x+1,p.row+1)]);const options=candidates.filter(c=>c[1]);if(options.length)cmd=options[Math.floor(rng()*options.length)][0]===-1?'left':'right';else if(candidates.length&&s.lanes.get(p.row)?.type!=='snow')cmd=candidates[Math.floor(rng()*candidates.length)][0]===-1?'left':'right';}
    next=t+m.period;
   }
   controls+='ABCD'[[null,'left','right','up'].indexOf(cmd)];g.step(t,cmd);
  }
  const v=verifyCrossingEnduranceReplay(seed,{ticks:t,controls},t*1000/HZ,g.state.mode!=='over');const dur=t/HZ,rs=[80,100,120,160].map(d=>v.eligible?Math.floor(v.score/d):0);
  sample.push({dur,score:v.score,eligible:v.eligible,rs,terminal:v.terminal});
 }
 const rate=d=>sample.reduce((a,x)=>a+x.rs[d],0)*60/sample.reduce((a,x)=>a+x.dur,0);
 console.log(m.name,JSON.stringify({n:sample.length,eligible:sample.filter(x=>x.eligible).length,medianSeconds:median(sample.map(x=>x.dur)),medianScore:median(sample.map(x=>x.score)),medianRates:[0,1,2,3].map(i=>median(sample.map(x=>x.rs[i]*60/x.dur))),weightedRates:[0,1,2,3].map(rate),earnedMedian:[0,1,2,3].map(i=>median(sample.map(x=>x.rs[i])))}));
}
