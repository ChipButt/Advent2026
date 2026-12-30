// Scrap Rescue path-rules v1. Legacy campaign engine remains unchanged.
const W=31,H=27,T=42,SUB=12,MW=W*SUB,MH=H*SUB,F={x:5.7,y:5.6};
const HEROES=[{id:'Pip',x:12,y:8,level:1,coat:'#d6504e',hat:'#e4c177'},{id:'Merry',x:23,y:10,level:1,coat:'#508f88',hat:'#dfefce'},{id:'Holly',x:11,y:21,level:2,coat:'#bb5d89',hat:'#f1cb8d'},{id:'Jingle',x:26,y:19,level:3,coat:'#d79942',hat:'#e5e8da'},{id:'Noel',x:6,y:19,level:4,coat:'#617ac3',hat:'#e7c28d'}];
const UPGRADE=[{id:'power',name:'SNOW VAC',desc:'CLEAR SNOW FASTER',base:42,scale:1.78,max:9},{id:'capacity',name:'VAC CAPACITY',desc:'CARRY MORE SNOW',base:38,scale:1.68,max:10},{id:'pouches',name:'HELPER PACKS',desc:'BIGGER HELPER LOADS',base:68,scale:1.78,max:8},{id:'boots',name:'HELPER BOOTS',desc:'FASTER HELPERS',base:90,scale:1.86,max:7}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b,c,d)=>Math.hypot(a-c,b-d),hash=(x,y,n)=>{const s=Math.sin(x*127.17+y*313.21+n*91.37)*43758.5453;return s-Math.floor(s);};
const fresh=()=>({level:1,coins:0,fraction:0,up:{power:1,capacity:1,pouches:1,boots:1},saved:[],player:{x:F.x+1.4,y:F.y+1.4,dx:1,dy:0,bag:0},snow:[],ice:[]});

export const HZ=20, MAX_TICKS=144000, VERSION="snow-campaign-replay-v2", RESCUE_RULES="clear-path-v1", DISTRICTS=10;
export const CLEAR_EPS=.005;
export const MAP=Object.freeze({W,H,T,SUB,MW,MH,F,HEROES,UPGRADE});
export function createSnowRun(seed,hooks={},prior=null){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw Error('Invalid server seed');
 // Seed selects the original density pattern's phase with no change to district progression.
 let field=new Float32Array(MW*MH),baseline=new Float32Array(MW*MH),snowDirty=true,eventEarned=0,state=fresh(),helpers=[],travelers=[],initialSnow=1,stageDone=false,ticks=0,districtStart=0,completed=0,banked=0,stageHelperStart=0,restarted=!!prior?.restarted_district;
 const densityPhase=(seed>>>0)%97/97*2*Math.PI;
 function blocked(x,y){return (x<1||y<1||x>=W-1||y>=H-1)||(x>=2&&x<=4&&y>=15&&y<=18)||(x>=24&&x<=28&&y>=3&&y<=6);}
const tileClear=(x,y)=>!blocked(x,y)&&state.snow[y*W+x]<=CLEAR_EPS;
 const passable=(x,y)=>!blocked(x,y);
 const steps4=[[0,-1],[-1,0],[1,0],[0,1]];
 function graphFrom(tx,ty,test){
  const prev=new Int32Array(W*H).fill(-1),queue=[ty*W+tx];prev[queue[0]]=queue[0];
  for(let n=0;n<queue.length;n++){const k=queue[n],x=k%W,y=Math.floor(k/W);for(const [dx,dy] of steps4){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H||!test(xx,yy))continue;const j=yy*W+xx;if(prev[j]!==-1)continue;prev[j]=k;queue.push(j);}}
  return prev;
 }
 const dockTile=[Math.floor(F.x),Math.floor(F.y)];
 function pathFrom(prev,x,y){let k=y*W+x;if(k<0||k>=prev.length||prev[k]<0)return null;const route=[];while(prev[k]!==k){k=prev[k];route.push({x:k%W+.5,y:Math.floor(k/W)+.5});}return route;}
 function around(i){const x=Math.floor(i.x),y=Math.floor(i.y),cells=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)cells.push({x:x+dx,y:y+dy});return cells;}
 function rescueStatus(i,graph){const cells=around(i),cleared=cells.filter(q=>tileClear(q.x,q.y)).length;return {cleared,total:cells.length,connected:graph[Math.floor(i.y)*W+Math.floor(i.x)]>=0};}
 function generateSnow(){
 state.snow=new Array(W*H).fill(0);initialSnow=0;initField();
 state.ice=HEROES.filter(h=>!state.saved.includes(h.id)).map(h=>({id:h.id,x:h.x+.5,y:h.y+.5,hp:9,max:9,connected:false}));travelers.length=0;
 districtStart=ticks;stageHelperStart=helpers.length;state.player.x=F.x+1.4;state.player.y=F.y+1.4;state.player.bag=0;
 for(const h of helpers){h.x=F.x;h.y=F.y;h.bag=0;h.mode='work';h.target=null;}
 stageDone=false;
}
function cap(){return 25+(state.up.capacity-1)*23;}
function helperCap(){return 13+(state.up.pouches-1)*12;}
function cost(u){return Math.round(u.base*Math.pow(u.scale,state.up[u.id]-1)/5)*5;}

 function makeHelper(id,x,y){const a=HEROES.find(h=>h.id===id);return{id,x,y,dx:1,dy:0,bag:0,mode:'work',target:null,retarget:0,coat:a.coat,hat:a.hat};}
function remaining(){let r=0;for(const n of state.snow)r+=n;return r;}
function clearedFraction(){return remaining()<=.05?1:clamp(1-remaining()/Math.max(initialSnow,1),0,1);}
function progress(){return Math.floor(clearedFraction()*100);}

 function tileIndex(x,y){return y*W+x;}
function roundedRectDistance(x,y,l,t,r,b,c){
 const qx=Math.abs(x-(l+r)/2)-((r-l)/2-c),qy=Math.abs(y-(t+b)/2)-((b-t)/2-c);
 return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-c;
}
function smoothstep(a,b,x){const q=clamp((x-a)/(b-a),0,1);return q*q*(3-2*q);}
function initField(){
 field=new Float32Array(MW*MH);baseline=new Float32Array(MW*MH);state.snow.fill(0);initialSnow=0;
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
  const wx=(x+.5)/SUB,wy=(y+.5)/SUB,i=y*MW+x,k=Math.floor(y/SUB)*W+Math.floor(x/SUB);
  const border=Math.min(wx-1,wy-1,W-1-wx,H-1-wy),furnace=dist(wx,wy,F.x,F.y)-3.15;
  const cottageA=roundedRectDistance(wx,wy,2,15,5,19,.55),cottageB=roundedRectDistance(wx,wy,24,3,29,7,.55);
  const cover=smoothstep(0,.25,Math.min(border,furnace,cottageA,cottageB));
  const level=state.level, angle=(level-1)*Math.PI/10, ridge=Math.sin((wx*Math.cos(angle)+wy*Math.sin(angle))*(.35+.055*level)+level*.71), drift=level===1?0:(.25+.075*level)*(ridge+1);
  const density=2.15+.48*Math.sin(wx*.58+wy*.31+level+densityPhase)+.36*Math.cos(wy*.72-wx*.18+densityPhase)+(level-1)*.4+drift;
  field[i]=baseline[i]=cover*density/(SUB*SUB);state.snow[k]+=field[i];initialSnow+=field[i];
 }
 snowDirty=true;
}

 function harvest(a,rate,dt,radius){
 const maxBag=a===state.player?cap():helperCap();a.sucking=false;
 if(a.bag>=maxBag-.0001||dt<=0)return 0;
 const cx=a.x+a.dx*.82,cy=a.y+a.dy*.82,r=.72+(a===state.player?(state.up.power-1)*.065:0),candidates=[];
 let total=0,mass=0;
 for(let y=Math.max(0,Math.floor((cy-r)*SUB));y<Math.min(MH,Math.ceil((cy+r)*SUB));y++)for(let x=Math.max(0,Math.floor((cx-r)*SUB));x<Math.min(MW,Math.ceil((cx+r)*SUB));x++){
  const i=y*MW+x,v=field[i];if(v<=0)continue;const dx=(x+.5)/SUB-cx,dy=(y+.5)/SUB-cy;if(dx*dx+dy*dy>r*r+1e-12)continue;const d=Math.hypot(dx,dy);
  if(d>=r)continue;
  const weight=Math.max(.1,Math.min(1,(1-d/r)*4)),take=v*weight;candidates.push({i,k:Math.floor(y/SUB)*W+Math.floor(x/SUB),v,take});total+=take;mass+=v;
 }
 const budget=Math.min(rate*dt,maxBag-a.bag,mass);if(budget<=0)return 0;
 let removed=0;
 for(const c of candidates){const amount=budget>=mass?c.v:Math.min(c.v,c.take*budget/total),next=c.v-amount;field[c.i]=next;const actual=c.v-field[c.i],k=c.k;state.snow[k]=Math.max(0,state.snow[k]-actual);removed+=actual;}
 a.bag=Math.min(maxBag,a.bag+removed);a.sucking=removed>0;snowDirty=true;
 hooks.harvest?.(a,removed,cx,cy);
 return removed;
}
function deposit(a,force=false){
 if(a.bag<=.00001||(!force&&a.bag<.95&&remaining()>.05))return;
 const amount=a.bag,raw=amount*3+state.fraction,coins=Math.floor(raw+1e-8);state.fraction=raw-coins;state.coins+=coins;eventEarned+=coins;a.bag=0;hooks.deposit?.(a,coins);
}
// Seek actual remaining snow rather than an empty coarse tile centre.
function findTarget(a){
 let best=null,score=Infinity;
 for(let y=0;y<MH;y++){const yy=(y+.5)/SUB,dy=yy-a.y;if(dy*dy>score+1)continue;const radius=Math.sqrt(Math.max(0,score+1-dy*dy)),lo=Number.isFinite(radius)?Math.max(0,Math.floor((a.x-radius)*SUB-.5)):0,hi=Number.isFinite(radius)?Math.min(MW,Math.ceil((a.x+radius)*SUB+.5)):MW;for(let x=lo;x<hi;x++){
  const i=y*MW+x,v=field[i];if(v<=1e-8)continue;
  const xx=(x+.5)/SUB,dx=xx-a.x;
  let d=dx*dx+dy*dy;if(d>score+1)continue;
  d+=.16*(1-clamp(v/.014,0,1));
  for(const h of helpers)if(h!==a&&h.target&&dist(xx,yy,h.target.x,h.target.y)<1)d+=3;
  if(d<score){score=d;best={x:xx,y:yy,i};}
 }}
 return best;
}
function standFor(a,t){
 let best=null,score=Infinity;
 for(let j=0;j<16;j++){
  const angle=j*Math.PI/8,x=t.x-Math.cos(angle)*.82,y=t.y-Math.sin(angle)*.82;
  if(x<1.2||y<1.2||x>W-1.2||y>H-1.2||!passable(Math.floor(x),Math.floor(y)))continue;
  const d=dist(x,y,a.x,a.y);if(d<score){score=d;best={x,y};}
 }
 return best||{x:clamp(t.x,1.2,W-1.2),y:clamp(t.y,1.2,H-1.2)};
}
function move(a,tx,ty,speed,dt){
 const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);
 a.moving=d>.04;if(d>.04){a.dx=dx/d;a.dy=dy/d;const step=Math.min(d,speed*dt),nx=clamp(a.x+a.dx*step,1.2,W-1.2),ny=clamp(a.y+a.dy*step,1.2,H-1.2);a.x=passable(Math.floor(nx),Math.floor(a.y))?nx:a.x;a.y=passable(Math.floor(a.x),Math.floor(ny))?ny:a.y;}
 return d;
}
function clearSegment(x,y,tx,ty){const d=Math.hypot(tx-x,ty-y),n=Math.ceil(d*5);for(let j=1;j<=n;j++){const f=j/n;if(!passable(Math.floor(x+(tx-x)*f),Math.floor(y+(ty-y)*f)))return false;}return true;}
 function navigate(a,tx,ty,speed,dt){
  if(clearSegment(a.x,a.y,tx,ty)){a.route=null;return move(a,tx,ty,speed,dt);}
  const gx=Math.floor(tx),gy=Math.floor(ty),key=gx+','+gy;
  if(!a.route||a.routeKey!==key){const graph=graphFrom(gx,gy,passable);a.route=pathFrom(graph,Math.floor(a.x),Math.floor(a.y));a.routeKey=key;}
  if(!a.route?.length)return dist(a.x,a.y,tx,ty);
  const q=a.route[0];move(a,q.x,q.y,speed,dt);if(dist(a.x,a.y,q.x,q.y)<.03)a.route.shift();
  return dist(a.x,a.y,tx,ty);
 }
 function updateHelper(a,dt){
 a.moving=false;a.sucking=false;
 const max=helperCap(),speed=2.15+(state.up.boots-1)*.43;
 if(a.bag>=max-.01)a.mode='deposit';
 if(a.mode==='deposit'){
  if(navigate(a,F.x,F.y,2.45+(state.up.boots-1)*.4,dt)<1.05){deposit(a,true);a.mode='work';a.target=null;a.stall=0;}
  return;
 }
 if(!a.target||field[a.target.i]<=1e-8){a.target=findTarget(a);a.stall=0;if(a.target)a.target.stand=standFor(a,a.target);}
 if(!a.target){if(a.bag>.00001)a.mode='deposit';return;}
 const t=a.target,st=t.stand,prev=dist(a.x,a.y,st.x,st.y);
 if(prev>.025)navigate(a,st.x,st.y,speed,dt);
 const dx=t.x-a.x,dy=t.y-a.y,d=Math.hypot(dx,dy);if(d>.001){a.dx=dx/d;a.dy=dy/d;}
 const got=harvest(a,4.5+(state.up.boots-1)*.48,dt,1.42);
 // A stationary helper can vacuum; if another elf takes its target, select another.
 if(got>1e-8||dist(a.x,a.y,st.x,st.y)<prev-.0001)a.stall=0;else a.stall=(a.stall||0)+dt;
 if(a.stall>.5){a.target=null;a.stall=0;}
 if(a.bag>=max-.01)a.mode='deposit';
}
function rescue(dt){
 // Four-neighbour flood fill from the dock over fully cleared traversable cells.
 // The path can grow but can never shrink during a yard; no diagonal corner cuts.
 if(state.ice.length){
  const graph=graphFrom(...dockTile,tileClear);
  for(let n=state.ice.length-1;n>=0;n--){
   const i=state.ice[n],status=rescueStatus(i,graph);i.hp=status.total-status.cleared;i.connected=status.connected;
   if(i.hp!==0||!status.connected)continue;
   const path=pathFrom(graph,Math.floor(i.x),Math.floor(i.y));if(!path)continue;
   state.ice.splice(n,1);const h={...makeHelper(i.id,i.x,i.y),mode:'walking',path:[...path,{x:F.x,y:F.y}],equipped:false};travelers.push(h);hooks.freed?.(h);
  }
 }
 for(let n=travelers.length-1;n>=0;n--){
  const h=travelers[n],way=h.path[0];
  if(way){move(h,way.x,way.y,2.5+(state.up.boots-1)*.38,dt);if(dist(h.x,h.y,way.x,way.y)<.035)h.path.shift();}
  if(!h.path.length){travelers.splice(n,1);state.saved.push(h.id);h.mode='work';h.equipped=true;h.target=null;h.route=null;helpers.push(h);hooks.rescue?.(h);}
 }
}

 function upgrade(id){const u=UPGRADE.find(x=>x.id===id);if(!u||stageDone||state.up[id]>=u.max||state.coins<cost(u))return false;state.coins-=cost(u);state.up[id]++;return true}
 function step(x,y){if(stageDone)throw Error('Run already ended');if(!Number.isInteger(x)||!Number.isInteger(y)||Math.abs(x)>127||Math.abs(y)>127)throw Error('Invalid movement');let vx=x/127,vy=y/127,n=Math.hypot(vx,vy);if(n>1){vx/=n;vy/=n;n=1}const dt=1/HZ,p=state.player,filling=p.bag>=cap()-.05;p.moving=n>.08;p.sucking=false;
 if(p.moving){p.dx=vx/n;p.dy=vy/n;const speed=3.55*(filling?.83:1);const nx=clamp(p.x+vx*speed*dt,1.3,W-1.3),ny=clamp(p.y+vy*speed*dt,1.3,H-1.3);if(passable(Math.floor(nx),Math.floor(p.y)))p.x=nx;if(passable(Math.floor(p.x),Math.floor(ny)))p.y=ny}
 if(p.moving)harvest(p,6.6+(state.up.power-1)*3.1,dt,1.35+(state.up.power-1)*.07);
 rescue(dt);if(dist(p.x,p.y,F.x,F.y)<1.85)deposit(p);for(const h of helpers)updateHelper(h,dt);
 ticks++;if(remaining()<=.05&&state.ice.length===0&&travelers.length===0){
  // Snow is already removed; bank every remaining bag instead of discarding earned coins.
  deposit(p,true);for(const h of helpers)deposit(h,true);
  const base=districtBase(),bonus=restarted?0:Math.round(base*.3*300/(300+(ticks-districtStart)/HZ));
  banked+=base+bonus+(helpers.length-stageHelperStart)*150;completed++;
  if(completed===DISTRICTS){stageDone=true;hooks.district?.(completed,null);}
  else {restarted=false;state.level++;generateSnow();hooks.district?.(completed,state.level);}
 }
 }
 function districtBase(){return 10000+(state.level-1)*1500;}
 function result(){const elapsed=ticks/HZ,fraction=clearedFraction(),bonus=helpers.length*150,eligible=ticks>=40&&(eventEarned>0||helpers.length>0),score=banked+(stageDone?0:Math.floor(districtBase()*fraction)+(helpers.length-stageHelperStart)*150);return {score:eligible?score:0,elapsed:Math.round(elapsed*10)/10,cleared:Math.round(fraction*1000)/10,helpers:helpers.length,bonus,delivered:eventEarned,objective:eventEarned+helpers.length,eligible,districts:completed,terminal:stageDone?'campaign_clear':ticks===MAX_TICKS?'ranked-cap':null};}
 if(prior?.districts>0){
  completed=prior.districts;banked=prior.banked;ticks=prior.ticks;eventEarned=prior.delivered;state.level=completed+1;state.coins=prior.coins;state.fraction=prior.fraction;state.up={...prior.up};state.saved=[...prior.saved];state.player.dx=prior.direction[0];state.player.dy=prior.direction[1];helpers=prior.helpers.map(h=>({...makeHelper(h.id,F.x,F.y),dx:h.dx,dy:h.dy}));
 }
 generateSnow();
 function checkpoint(){if(!stageDone&&ticks!==districtStart)throw Error('Not a district boundary');return {districts:completed,banked,ticks,delivered:eventEarned,coins:state.coins,fraction:state.fraction,up:{...state.up},saved:[...state.saved],direction:[state.player.dx,state.player.dy],helpers:helpers.map(h=>({id:h.id,dx:h.dx,dy:h.dy}))};}
 return Object.freeze({state,helpers,travelers,tileClear,passable,checkpoint,get field(){return field},get baseline(){return baseline},get initialSnow(){return initialSnow},get snowDirty(){return snowDirty},clearDirty(){snowDirty=false},get ticks(){return ticks},get stageDone(){return stageDone},get eventEarned(){return eventEarned},step,upgrade,result,remaining,clearedFraction,cap,helperCap,cost,progress});
}
