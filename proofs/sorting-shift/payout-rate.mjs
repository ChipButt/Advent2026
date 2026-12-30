import {SortingShift} from '../../supabase/functions/_shared/arcade-sorting-endurance-replay.mjs';
// Deterministic skilled solver, not human data. No scores or tickets granted.
for(const delay of [18,33,48,66]){
 const g=new SortingShift(Math.random,{event:true,seed:7});g.start();let held=null,at=0;const rows=[];
 for(let t=0;t<7200&&g.status==='playing';t++){
  if(held!==null&&t>=at){const item=g.items.find(i=>i.id===held);if(item)g.sort(held,item.type);g.consume();held=null;}
  else if(held===null){const i=g.items.find(i=>i.x>=55);if(i){held=i.id;g.hold(held);at=t+delay;}}
  g.step(1/60);if([1799,3599,7199].includes(t))rows.push({seconds:(t+1)/60,stage:g.level,raw:g.score,points:Math.floor(g.score/1200),tickets:Math.floor(g.score/12000),alternative9k:Math.floor(g.score/9000),sorted:g.sorted,lives:g.lives});
 }
 console.log(JSON.stringify({dragMs:delay/60*1000,elapsed:g.elapsed,status:g.status,rows,terminalRaw:g.score,terminalTickets:Math.floor(g.score/12000)}));
}
