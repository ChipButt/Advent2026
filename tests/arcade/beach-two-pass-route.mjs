import fs from 'node:fs';
import {createSnowRun,MAP,CLEAR_EPS,RESCUE_RULES} from '../../games/arcade-ranked-snow-shoveller/engine-beach-two-pass.mjs';
import {verifySnowDistrict,packSnow} from '../../supabase/functions/_shared/arcade-snow-campaign-replay.mjs';
const {W,H,SUB,MW,MH,F}=MAP;
const seed=Number(process.env.SEED??1),dirs=[[0,-1],[-1,0],[1,0],[0,1]],up=['','power','capacity','pouches','boots'];
let handoffs=0,cartDeliveries=0;const eventLog=[];const event=(kind,h,amount=0)=>{const e={kind,ticks:run.ticks,id:h.id||'player',amount,stage:run.state.level};eventLog.push(e);if(run.state.level===1)console.log('EVENT',kind,run.ticks,h.id||'player',amount.toFixed(3))};const run=createSnowRun(seed,{freed:h=>event('seal-escort',h),rescue:h=>event('volunteer-ready',h),handoff:(h,v)=>{handoffs++;event('canister-handoff',h,v)},deposit:(h,c,v)=>{if(h!==run.state.player)cartDeliveries++;event('depot-delivery',h,v)}});
function tileKey(x,y){return Math.floor(y)*W+Math.floor(x);}
function graph(tx,ty){const root=tileKey(tx,ty),prev=new Int32Array(W*H).fill(-1),q=[root];prev[root]=root;for(let i=0;i<q.length;i++){let k=q[i],x=k%W,y=Math.floor(k/W);for(const [dx,dy] of dirs){let xx=x+dx,yy=y+dy,j=yy*W+xx;if(!run.passable(xx,yy)||prev[j]>=0)continue;prev[j]=k;q.push(j)}}return prev;}
const dockGraph=graph(F.x,F.y);
function plan(i){let x=Math.floor(i.x),y=Math.floor(i.y),k=tileKey(x,y),set=new Set();for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)set.add(tileKey(x+dx,y+dy));while(dockGraph[k]!==k&&dockGraph[k]>=0){set.add(k);k=dockGraph[k];}set.add(k);return set;}
let currentRescue=null,priority=null,goal=null,lastTile=-1,stuck=0,prevD=Infinity,lastMass=Infinity,detour=null,lastProgress=Infinity,noProgress=0,avoid=new Map(),rotate=0;
function norm(dx,dy,s=127){let n=Math.hypot(dx,dy);if(n<1e-7)return [0,0];return [Math.round(dx/n*s),Math.round(dy/n*s)];}
function segment(p,x,y){if(x<1.3||y<1.3||x>W-1.3||y>H-1.3)return false;let n=Math.ceil(Math.hypot(x-p.x,y-p.y)*5);for(let i=1;i<=n;i++)if(!run.passable(Math.floor(p.x+(x-p.x)*i/n),Math.floor(p.y+(y-p.y)*i/n)))return false;return true;}
function toward(p,x,y){if(!segment(p,x,y)){let g=graph(x,y),k=tileKey(p.x,p.y),n=g[k];if(n>=0&&n!==k){x=n%W+.5;y=Math.floor(n/W)+.5;}}const d=Math.hypot(x-p.x,y-p.y);return norm(x-p.x,y-p.y,Math.min(127,Math.max(15,Math.round(d*127*20/3.55))));}
function pickTile(p,keys,eps){let best=-1,bv=Infinity;for(let k of keys){if(run.state.snow[k]<=eps||(avoid.get(k)||0)>run.ticks)continue;let x=k%W+.5,y=Math.floor(k/W)+.5,v=Math.hypot(x-p.x,y-p.y);if(v>=bv)continue;if(!pointForTile(k,p))continue;if(v<bv){bv=v;best=k;}}return best;}
function pointForTile(k,p){const x=k%W,y=Math.floor(k/W);let best=null,score=Infinity;for(let yy=y*SUB;yy<(y+1)*SUB;yy++)for(let xx=x*SUB;xx<(x+1)*SUB;xx++){const i=yy*MW+xx,v=run.field[i];if(v<=1e-8||!run.passReady(i))continue;const a=(xx+.5)/SUB,b=(yy+.5)/SUB,d=Math.hypot(a-p.x,b-p.y)-Math.min(.3,v*10);if(d<score){score=d;best={x:a,y:b,i:yy*MW+xx};}}return best;}
function stand(p,t){let best=null,d=Infinity;for(let j=0;j<24;j++){const ang=j*Math.PI/12,x=t.x-Math.cos(ang)*.82,y=t.y-Math.sin(ang)*.82;if(x<1.3||y<1.3||x>W-1.3||y>H-1.3||!run.passable(Math.floor(x),Math.floor(y)))continue;let s=Math.hypot(x-p.x,y-p.y)+(segment(p,x,y)?0:3);if(s<d){d=s;best={x,y}}}return best;}
let previousDistrict=0,packed='',districts=[],prior=null,waitTicks=0;const all=Array.from({length:W*H},(_,k)=>k);let returnMode=false;
for(let total=0;total<Number(process.env.LIMIT||220000)&&!run.stageDone;total++){
 const p=run.state.player;
 const remaining=run.remaining();noProgress=Math.abs(remaining-lastProgress)<1e-9?noProgress+1:0;lastProgress=remaining;
 if(noProgress>80){if(goal)avoid.set(goal.k,run.ticks+300);goal=null;detour=null;noProgress=0;for(let j=0;j<16;j++){const a=(j+rotate)*Math.PI/8,q={x:p.x+Math.cos(a)*2.5,y:p.y+Math.sin(a)*2.5};if(segment(p,q.x,q.y)){detour=q;rotate+=3;break;}}}
 let u=0;const order=run.helpers.length?[1,2,4,3]:[1,2];
 for(const j of order){let z=MAP.UPGRADE[j-1];const max=j===1?6:j===2?7:j===3?5:6;if(run.state.up[z.id]<max&&run.state.coins>=run.cost(z)){run.upgrade(z.id);u=j;break;}}
 const full=p.bag>=run.cap()-.01||(run.remaining()<=.05&&p.bag>.00001);
 let wait=false;if(full&&!returnMode&&run.helpers.length){const anyAvailable=run.helpers.some(h=>h.mode!=='deposit');if(anyAvailable||waitTicks<100){wait=true;waitTicks++;}}
 if(full&&!wait)returnMode=true;
 if(!full){waitTicks=0;if(returnMode){returnMode=false;goal=null;}}
 let dx=0,dy=0;
 if(wait){const h=run.helpers.find(h=>h.mode==='collect');[dx,dy]=h?toward(p,h.x,h.y):toward(p,F.x,F.y);goal=null;}
 else if(returnMode){[dx,dy]=toward(p,F.x,F.y);goal=null;}
 else {
  if((!currentRescue&&run.state.ice.length)||currentRescue&&!run.state.ice.some(i=>i.id===currentRescue.id)){
   currentRescue=[...run.state.ice].sort((a,b)=>Math.hypot(a.x-F.x,a.y-F.y)-Math.hypot(b.x-F.x,b.y-F.y))[0]??null;priority=currentRescue?plan(currentRescue):null;goal=null;
  }
  if(goal&&(run.field[goal.i]<=1e-8||!run.passReady(goal.i)))goal=null;
  if(detour&&Math.hypot(p.x-detour.x,p.y-detour.y)<.20)detour=null;
  if(!goal&&!detour){
   let k=priority?pickTile(p,priority,CLEAR_EPS):-1;
   if(k<0&&priority&&[...priority].some(z=>run.state.snow[z]>CLEAR_EPS)){for(let j=0;j<16;j++){const a=j*Math.PI/8,q={x:p.x+Math.cos(a)*2.5,y:p.y+Math.sin(a)*2.5};if(segment(p,q.x,q.y)){detour=q;break;}}}
   if(k<0&&!detour)k=pickTile(p,all,1e-5);
   if(k>=0){let t=pointForTile(k,p);if(t){let st=stand(p,t);if(st)goal={...t,st,k};}}
   else if(run.remaining()>.05){ // actual exit/re-entry unlocks remaining half rather than waiting
    for(let j=0;j<16;j++){const a=j*Math.PI/8,q={x:p.x+Math.cos(a)*2.5,y:p.y+Math.sin(a)*2.5};if(segment(p,q.x,q.y)){detour=q;break;}}
   }
  }
  if(detour){[dx,dy]=toward(p,detour.x,detour.y);goal=null;}
  else if(goal){
   let d=Math.hypot(p.x-goal.st.x,p.y-goal.st.y),mass=run.field[goal.i];
   if(d>.075)[dx,dy]=toward(p,goal.st.x,goal.st.y);else [dx,dy]=norm(goal.x-p.x,goal.y-p.y,127);
   if(Math.abs(d-prevD)<1e-6&&Math.abs(mass-lastMass)<1e-9)stuck++;else stuck=0;
   prevD=d;lastMass=mass;
   if(stuck>40){goal=null;stuck=0;for(let j=0;j<16;j++){const a=j*Math.PI/8,q={x:p.x+Math.cos(a)*2.5,y:p.y+Math.sin(a)*2.5};if(segment(p,q.x,q.y)){detour=q;break;}}[dx,dy]=detour?toward(p,detour.x,detour.y):norm(F.x-p.x,F.y-p.y,80);}
  }else if(p.bag>.00001){returnMode=true;[dx,dy]=toward(p,F.x,F.y);}
 }
 packed+=packSnow(dx,dy,u);run.step(dx,dy);
 const now=run.result();
 if(total%5000===0)console.log('tick',total,'yard',run.state.level,'remaining',run.remaining().toFixed(3),'help',run.helpers.length,'trav',run.travelers.length,'coins',run.state.coins,'target',currentRescue?.id,run.remaining()<.5||total%5000===0?JSON.stringify({p:[p.x,p.y],goal,detour,field:[...run.field.entries()].filter(([i,v])=>v>1e-8).map(([i,v])=>({i,v,ready:run.passReady(i),x:(i%MW+.5)/SUB,y:(Math.floor(i/MW)+.5)/SUB})).slice(0,20)}):'');
 if(now.districts!==previousDistrict){const trace={district:previousDistrict,ticks:packed.length/4,controls:packed};const v=verifySnowDistrict(seed,prior,trace,trace.ticks*50,RESCUE_RULES);districts.push({trace,result:v});prior=v.state;console.log('BEACH',now.districts,'ticks',trace.ticks,'raw',v.score,'helpers',run.helpers.length);previousDistrict=now.districts;packed='';goal=null;detour=null;currentRescue=null;priority=null;returnMode=false;avoid.clear();lastProgress=Infinity;noProgress=0;if(seed===1)fs.writeFileSync('tests/arcade/beach-two-pass-golden.json',JSON.stringify({seed,districts,eventLog}));}
}
console.log('FINAL',run.result(),run.ticks,{handoffs,cartDeliveries});if(!run.stageDone){if(process.env.LIMIT)fs.writeFileSync('/tmp/beach-prefix.json',JSON.stringify({seed,trace:{district:previousDistrict,ticks:packed.length/4,controls:packed},eventLog,result:run.result()}));else process.exitCode=1;}
