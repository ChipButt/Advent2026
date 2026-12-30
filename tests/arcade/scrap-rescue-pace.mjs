import fs from 'node:fs';
import {createSnowRun,RESCUE_RULES} from '../../games/arcade-ranked-snow-shoveller/engine-scrap-rescue.mjs';
import {verifySnowDistrictPrefix} from '../../supabase/functions/_shared/arcade-ledger-prefix-verifiers.mjs';
import {packSnow} from '../../supabase/functions/_shared/arcade-snow-campaign-replay.mjs';
const seed=1,run=createSnowRun(seed),waypoints=[[5.5,5.5],[12.5,5.5],[12.5,9.75],[10.75,9.75],[10.75,7.25],[11.5,7.25],[11.5,9.75],[12.25,9.75],[12.25,7.25],[13,7.25],[13,9.75],[13.75,9.75],[13.75,7.25],[12.5,5.5]],packed=[];
let next=0,returning=false;
const checkpoints=new Set([600,1200,2400,3600]);
for(let t=0;t<3600;t++){
 const p=run.state.player;if(p.bag>=run.cap()-.07)returning=true;if(returning&&p.bag<.01)returning=false;
 let u=0;if(t%200===0&&run.state.up.power<2&&run.upgrade('power'))u=1;
 const target=returning?[5.7,5.6]:waypoints[next];const dx=target[0]-p.x,dy=target[1]-p.y,d=Math.hypot(dx,dy);let x=0,y=0;
 if(d>.12){x=Math.round(dx/d*127);y=Math.round(dy/d*127);}else if(!returning){next=(next+1)%waypoints.length;}
 packed.push(packSnow(x,y,u));run.step(x,y);
 if(checkpoints.has(t+1)){const result=verifySnowDistrictPrefix(seed,null,{district:0,ticks:t+1,controls:packed.join('')},(t+1)*50,RESCUE_RULES);console.log('coarse route',(t+1)/20+'s',result.score,'raw',Math.floor(result.score/150),'points',Math.floor(result.score/1500),'tickets',run.helpers.length,'helpers',run.travelers.length,'walking',run.result().cleared+'% cleared');}
}
const golden=JSON.parse(fs.readFileSync('tests/arcade/scrap-rescue-golden.json'));const first=golden.districts[0].trace;
for(const ticks of [600,1200,1800]){const v=verifySnowDistrictPrefix(seed,null,{district:0,ticks,controls:first.controls.slice(0,ticks*4)},ticks*50,RESCUE_RULES);console.log('targeted route',ticks/20+'s',v.score,'raw',Math.floor(v.score/150),'points',Math.floor(v.score/1500),'tickets');}
const idle=verifySnowDistrictPrefix(seed,null,{district:0,ticks:1200,controls:packSnow(0,0).repeat(1200)},60000,RESCUE_RULES);console.log('idle 60s',idle.score,idle.eligible);
