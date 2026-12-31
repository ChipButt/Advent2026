import assert from 'node:assert/strict';
import {SortingShift,BINS,verifySortingReplay,CONTROL_ALPHABET as A,HZ} from '../../supabase/functions/_shared/arcade-sorting-endurance-replay.mjs';
assert.equal(HZ,60);
const RNG=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
for(const m of [{name:'weak',hold:45,miss:.04,wait:12},{name:'steady',hold:26,miss:.015,wait:7},{name:'strong',hold:18,miss:.003,wait:4}]){
 let runs=[];for(let seed=0;seed<40;seed++){
  const rng=RNG(seed+91),g=new SortingShift(Math.random,{event:true,seed});g.start();
  let controls='',t=0,h=null,releaseAt=0,next=0;for(;t<36000&&g.status==='playing';t++){
   let op=0;
   if(h!==null&&t>=releaseAt){const item=g.items.find(x=>x.id===h);assert(item);let z=BINS.indexOf(item.type);if(rng()<m.miss)z=(z+1)%BINS.length;op=2+z;g.sort(h,BINS[z]);g.consume();h=null;next=t+m.wait;}
   else if(h===null&&t>=next){const i=g.items.findIndex(x=>x.x>=55);if(i>=0){op=8+i;h=g.items[i].id;g.hold(h);releaseAt=t+m.hold;}}
   controls+=A[op]+'A';if(g.status==='playing')g.step(1/HZ);
  }
  const r=verifySortingReplay(seed,{ticks:t,controls},t*1000/HZ,g.status==='playing');const dur=t/HZ;const tickets=[12000,10000,9000].map(d=>r.eligible?Math.floor(r.score/d):0);
  runs.push({dur,tickets,score:r.score,eligible:r.eligible});
 }
 console.log(m.name,JSON.stringify({n:runs.length,medianSec:median(runs.map(x=>x.dur)),medianRaw:median(runs.map(x=>x.score)),medianT:[0,1,2].map(i=>median(runs.map(x=>x.tickets[i]))),weighted:[0,1,2].map(i=>runs.reduce((a,x)=>a+x.tickets[i],0)*60/runs.reduce((a,x)=>a+x.dur,0))}));
}
