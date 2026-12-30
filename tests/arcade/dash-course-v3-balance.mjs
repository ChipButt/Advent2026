import {seeded} from '../../supabase/functions/_shared/arcade-dash-replay.mjs';
import {createRun,startRun,advance,steer,jump,duck,releaseDuck,PLAYER_Z} from '../../supabase/functions/_shared/arcade-dash-engine-v3.mjs';
import {verifyDashCourseReplay,encodeDashControls} from '../../supabase/functions/_shared/arcade-dash-course-replay.mjs';
import assert from 'node:assert/strict';
function trial(seed,policy){
 const r=createRun(seeded(seed)),decision=seeded(seed^0xf5392a6d);startRun(r);
 let last=-100,hold=0,control='',reactions=new Map(),ops;
 const miss={weak:.38,steady:.08,strong:0,idle:1}[policy];
 for(let t=0;t<12000&&r.status==='running';t++){
  ops=[];const op=c=>{if(ops.length>=2)return;ops.push(c);if(c==='left'||c==='right'){steer(r,c==='left'?-1:1);last=t}else if(c==='jump')jump(r);else if(c==='duckDown'){duck(r,true);hold=t+34}else if(c==='duckUp')releaseDuck(r)};
  if(policy!=='idle'){
   const closest=r.objects.filter(o=>o.kind!=='gift'&&!o.hit&&o.z<=PLAYER_Z+.65).sort((a,b)=>b.z-a.z)[0];
   if(closest){
    const around=r.objects.filter(o=>!o.hit&&Math.abs(o.z-closest.z)<=14&&o.z<=PLAYER_Z+.65),reward=around.find(o=>o.kind==='gift'),safe=reward?.lane??[0,1,2].find(l=>!around.some(o=>o.kind!=='gift'&&o.lane===l))??[0,1,2].find(l=>!around.some(o=>o.kind==='snowman'&&o.lane===l));
    if(safe!==undefined&&r.lane!==safe&&closest.z<PLAYER_Z-8&&t-last>=8)op(safe<r.lane?'left':'right');
    const h=r.objects.filter(o=>o.kind!=='gift'&&!o.hit&&o.lane===r.lane&&o.z<=PLAYER_Z+.65).sort((a,b)=>b.z-a.z)[0],tt=h?(PLAYER_Z-h.z)/r.speed:99;
    if(h&&tt<.45&&!reactions.has(h.id))reactions.set(h.id,decision()>=miss);
    if(reactions.get(h?.id)){
     if(['crate','manhole'].includes(h?.kind)&&tt<.26&&tt>.08&&r.jumpY===0&&r.slide===0)op('jump');
     if(h?.kind==='arch'&&tt<.4&&tt>-.05&&!r.slideHeld&&r.jumpY===0)op('duckDown');
    }
    if(r.slideHeld&&t>=hold&&(h?.kind!=='arch'||tt<-.05))op('duckUp');
   }else if(r.slideHeld&&t>=hold)op('duckUp');
  }
  control+=encodeDashControls(ops);advance(r,1/60);
 }
 const ticks=control.length,verified=verifyDashCourseReplay(seed,{ticks,controls:control},ticks/60*1000+250,r.status==='running');
 const pts=verified.eligible?Math.floor(verified.score/250):0,tickets=Math.floor(pts/10),seconds=ticks/60;
 return {policy,seed,ticks,seconds,tickets,points:pts,raw:verified.score,coins:verified.gifts,distance:verified.distance,eligible:verified.eligible,terminal:verified.terminal,ticketsPerMin:tickets/(seconds/60)};
}
const data={};
for(const policy of ['idle','weak','steady','strong']){
 const rows=Array.from({length:60},(_,i)=>trial(i+1,policy));
 const avg=k=>rows.reduce((s,r)=>s+r[k],0)/rows.length;
 const med=k=>rows.map(r=>r[k]).sort((a,b)=>a-b)[30];
 const stats={attempts:rows.length,eligible:rows.filter(r=>r.eligible).length,paid:rows.filter(r=>r.tickets>0).length,medianSeconds:Math.round(med('seconds')),medianPoints:med('points'),medianTickets:med('tickets'),meanTickets:Number(avg('tickets').toFixed(2)),meanTicketsPerMinute:Number(avg('ticketsPerMin').toFixed(2)),medianTicketsPerMinute:Number(med('ticketsPerMin').toFixed(2)),weightedTicketsPerMinute:Number((avg('tickets')/(avg('seconds')/60)).toFixed(2)),maxTickets:Math.max(...rows.map(r=>r.tickets))};
 if(policy==='idle')assert.equal(stats.paid,0);
 data[policy]={stats,rows};
 console.log(policy,JSON.stringify(stats));
}
import fs from 'node:fs';if(process.env.DASH_BALANCE_REPORT)fs.writeFileSync(process.env.DASH_BALANCE_REPORT,JSON.stringify(data,null,2));
