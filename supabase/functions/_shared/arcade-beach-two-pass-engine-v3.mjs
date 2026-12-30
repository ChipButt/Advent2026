// Beach Cleaners two distinct moving passes-v3. Prior engines stay untouched; all authoritative actions are deterministic.
const W=31,H=27,T=42,SUB=12,MW=W*SUB,MH=H*SUB,F={x:5.7,y:5.6};
const HEROES=[{id:'Pip',x:10,y:7,level:1,coat:'#d6504e',hat:'#e4c177'},{id:'Merry',x:22,y:10,level:1,coat:'#508f88',hat:'#dfefce'},{id:'Holly',x:12,y:20,level:2,coat:'#bb5d89',hat:'#f1cb8d'},{id:'Jingle',x:24,y:20,level:3,coat:'#d79942',hat:'#e5e8da'},{id:'Noel',x:8,y:11,level:4,coat:'#617ac3',hat:'#e7c28d'}];
const UPGRADE=[{id:'power',name:'MOTOR',desc:'WIDER CLEANING SWATH',base:42,scale:1.78,max:9},{id:'capacity',name:'VAC CAPACITY',desc:'CARRY MORE OIL',base:38,scale:1.68,max:10},{id:'pouches',name:'CART GEARS',desc:'QUICKER LOADED TROLLEYS',base:68,scale:1.78,max:8},{id:'boots',name:'CREW BOOTS',desc:'FASTER VOLUNTEERS',base:90,scale:1.86,max:7}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b,c,d)=>Math.hypot(a-c,b-d),hash=(x,y,n)=>{const s=Math.sin(x*127.17+y*313.21+n*91.37)*43758.5453;return s-Math.floor(s);};
const fresh=()=>({level:1,coins:0,fraction:0,up:{power:1,capacity:1,pouches:1,boots:1},saved:[],player:{x:F.x+1.4,y:F.y+1.4,dx:1,dy:0,bag:0},snow:[],ice:[]});

export const HZ=20, MAX_TICKS=144000, VERSION="snow-campaign-replay-v2", RESCUE_RULES="beach-two-pass-v3", DISTRICTS=10;
export const CLEAR_EPS=.005;
export const MAP=Object.freeze({W,H,T,SUB,MW,MH,F,HEROES,UPGRADE});
export function createSnowRun(seed,hooks={},prior=null){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw Error('Invalid server seed');
 // Seed selects the original density pattern's phase with no change to district progression.
 let field=new Float32Array(MW*MH),baseline=new Float32Array(MW*MH),snowDirty=true,eventEarned=0,state=fresh(),helpers=[],travelers=[],initialSnow=1,stageDone=false,ticks=0,districtStart=0,completed=0,banked=0,stageHelperStart=0,stageDelivered=0,restarted=!!prior?.restarted_district;
 const densityPhase=(seed>>>0)%97/97*2*Math.PI;
 // District-local visual/physics contact state. A half-dose earns a lock
 // until the actual player has moved the nozzle out beyond the expanded
 // swath, then travelled further before entering again.
 let firstDone=new Uint8Array(MW*MH),firstDistance=new Float64Array(MW*MH),exitDistance=new Float64Array(MW*MH),firstBodyX=new Float32Array(MW*MH),firstBodyY=new Float32Array(MW*MH),exitBodyX=new Float32Array(MW*MH),exitBodyY=new Float32Array(MW*MH),locked=new Set(),travel=0;
 function passReady(i){return firstDone[i]===0||(firstDone[i]===2&&travel-exitDistance[i]>=.28&&Math.hypot(state.player.x-exitBodyX[i],state.player.y-exitBodyY[i])>=.20);}

 function blocked(x,y){return (x<1||y<3||x>=W-1||y>=H-1)||(x>=2&&x<=4&&y>=15&&y<=18)||(x>=24&&x<=28&&y>=3&&y<=6);}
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
 state.snow=new Array(W*H).fill(0);initialSnow=0;initField();firstDone.fill(0);firstDistance.fill(0);exitDistance.fill(0);locked.clear();travel=0;
 state.ice=HEROES.filter(h=>!state.saved.includes(h.id)).map(h=>({id:h.id,x:h.x+.5,y:h.y+.5,hp:9,max:9,connected:false}));travelers.length=0;
 districtStart=ticks;stageHelperStart=helpers.length;stageDelivered=0;state.player.x=F.x+1.4;state.player.y=F.y+1.4;state.player.bag=0;
 for(const h of helpers){h.x=F.x;h.y=F.y;h.bag=0;h.mode='idle';h.target=null;h.route=null;h.equipped=true;h.carryingSeal=false;h.deliveries=0;}
 stageDone=false;
}
function cap(){return 25+(state.up.capacity-1)*23;}
function helperCap(){return cap();} // sealed full tank transfers atomically; gear upgrade affects loaded trolley speed
function cost(u){return Math.round(u.base*Math.pow(u.scale,state.up[u.id]-1)/5)*5;}

 function makeHelper(id,x,y){const a=HEROES.find(h=>h.id===id);return{id,x,y,dx:1,dy:0,bag:0,mode:'idle',equipped:true,carryingSeal:false,deliveries:0,target:null,retarget:0,coat:a.coat,hat:a.hat};}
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
 // Curled, patchy oil slicks on sandy beach, with safe sea margin and depot.
 // Every seal lies inside a real oil patch; clearing the marked 3×3 and a
 // connected four-neighbour path is therefore an actual rescue prerequisite.
 const level=state.level,patches=[[11,8,6.5,4.1],[8.6,12,4.5,4.4],[22,10,6.5,4.8],[12,20.5,7.0,4.5],[24.5,20,5.6,5.4]];
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
  const wx=(x+.5)/SUB,wy=(y+.5)/SUB,i=y*MW+x,k=Math.floor(y/SUB)*W+Math.floor(x/SUB);
  const border=Math.min(wx-1,wy-3,W-1-wx,H-1-wy),furnace=dist(wx,wy,F.x,F.y)-3.0;
  const cottageA=roundedRectDistance(wx,wy,2,15,5,19,.55),cottageB=roundedRectDistance(wx,wy,24,3,29,7,.55);
  let slick=0;
  const grow=1+Math.min(.35,(level-1)*.043);
  for(const [cx,cy,rx,ry] of patches){
   const distance=Math.hypot((wx-cx)/(rx*grow),(wy-cy)/(ry*grow));
   const edge=1-distance+.09*Math.sin(wx*.81+wy*.46+densityPhase)+.08*Math.cos(wy*.92-wx*.55+level*.6);
   slick=Math.max(slick,smoothstep(0,.15,edge));
  }
  const cover=slick*smoothstep(0,.25,Math.min(border,furnace,cottageA,cottageB));
  const density=1.58+.28*Math.sin(wx*.58+wy*.31+level+densityPhase)+.19*Math.cos(wy*.72-wx*.18+densityPhase)+(level-1)*.12;
  field[i]=baseline[i]=cover*density/(SUB*SUB);state.snow[k]+=field[i];initialSnow+=field[i];
 }
 snowDirty=true;
}

 // Every real movement sweeps a capsule. First traversal removes exactly
 // half of each baseline oil sample; a second distinct moving traversal
 // clears the rest. Continuous overlap and stationary time do nothing.
 function harvest(a,oldX,oldY,moveX,moveY){
  if(a!==state.player)throw Error('Only the player can remove oil');
  const moved=Math.hypot(moveX,moveY),maxBag=cap();a.sucking=false;
  if(moved<=1e-7)return 0;
  const dx=moveX/moved,dy=moveY/moved,ax=oldX+dx*.82,ay=oldY+dy*.82,bx=a.x+dx*.82,by=a.y+dy*.82,r=.80+(state.up.power-1)*.08,candidates=[];
  travel+=moved;
  // Mandatory physical exit with hysteresis. Merely reversing the aiming
  // vector while barely moving cannot unlock the second pass.
  for(const i of locked){const px=(i%MW+.5)/SUB,py=(Math.floor(i/MW)+.5)/SUB;if(travel-firstDistance[i]>=.95&&Math.hypot(a.x-firstBodyX[i],a.y-firstBodyY[i])>=.60&&Math.hypot(px-bx,py-by)>r+.22){firstDone[i]=2;exitDistance[i]=travel;exitBodyX[i]=a.x;exitBodyY[i]=a.y;locked.delete(i);}}
  if(a.bag>=maxBag-.0001)return 0;
  const minX=Math.max(0,Math.floor((Math.min(ax,bx)-r)*SUB)),maxX=Math.min(MW,Math.ceil((Math.max(ax,bx)+r)*SUB));
  const minY=Math.max(0,Math.floor((Math.min(ay,by)-r)*SUB)),maxY=Math.min(MH,Math.ceil((Math.max(ay,by)+r)*SUB));
  for(let y=minY;y<maxY;y++)for(let x=minX;x<maxX;x++){
   const i=y*MW+x,v=field[i];if(v<=0||!passReady(i))continue;const px=(x+.5)/SUB,py=(y+.5)/SUB,along=clamp(((px-ax)*dx+(py-ay)*dy)/moved,0,1),d=Math.hypot(px-(ax+moveX*along),py-(ay+moveY*along));
   if(d<=r)candidates.push({i,k:Math.floor(y/SUB)*W+Math.floor(x/SUB),v,along,d});
  }
  // If the tank fills part way through a sweep, consume ordered samples
  // rather than thin every sample and leave a halo requiring repeated passes.
  candidates.sort((u,v)=>u.along-v.along||u.d-v.d||u.i-v.i);
  let room=maxBag-a.bag,removed=0;
  for(const c of candidates){
   if(room<=1e-8)break;
   const target=firstDone[c.i]===0?Math.fround(baseline[c.i]*.5):0,dose=Math.max(0,c.v-target),amount=Math.min(dose,room);
   field[c.i]=Math.max(target,c.v-amount);const actual=c.v-field[c.i];state.snow[c.k]=Math.max(0,state.snow[c.k]-actual);removed+=actual;room-=actual;
   if(firstDone[c.i]===0&&field[c.i]<=target){firstDone[c.i]=1;firstDistance[c.i]=travel;firstBodyX[c.i]=a.x;firstBodyY[c.i]=a.y;locked.add(c.i);}
  }
  if(removed<=0)return 0;a.bag=Math.min(maxBag,a.bag+removed);a.sucking=true;snowDirty=true;hooks.harvest?.(a,removed,bx,by);return removed;
 }

function deposit(a,force=false){
 if(a.bag<=.00001||(!force&&a.bag<.95&&remaining()>.05))return;
 const amount=a.bag,raw=amount*3+state.fraction,coins=Math.floor(raw+1e-8);state.fraction=raw-coins;state.coins+=coins;eventEarned+=coins;stageDelivered+=amount;a.bag=0;hooks.deposit?.(a,coins,amount);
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
 // At most one idle volunteer is dispatched to a full tank. Transfer is
 // atomic only when both actors are physically next to each other. Volunteers
 // never harvest; coins are credited only when a loaded trolley reaches depot.
function updateHelpers(dt){
 const p=state.player,needs=()=>p.bag>=cap()-.01||(remaining()<=.05&&state.ice.length===0&&p.bag>.00001);
 const requested=()=>p.bag>=cap()*.72||needs();
 let collector=helpers.find(h=>h.mode==='collect');
 if(collector&&!requested()){collector.mode='idle';collector.route=null;collector=null;}
 if(!collector&&requested()){
  const available=helpers.filter(h=>h.mode==='idle'&&h.bag<=.00001);
  available.sort((a,b)=>(a.deliveries||0)-(b.deliveries||0)||dist(a.x,a.y,p.x,p.y)-dist(b.x,b.y,p.x,p.y)||(a.id<b.id?-1:a.id>b.id?1:0));
  if(available.length){collector=available[0];collector.mode='collect';collector.route=null;hooks.dispatch?.(collector);}
 }
 const emptySpeed=4.35+(state.up.boots-1)*.48,loadedSpeed=2.75+(state.up.pouches-1)*.44;
 for(const h of helpers){
  h.moving=false;h.sucking=false;
  if(h.mode==='deposit'){
   navigate(h,F.x,F.y,loadedSpeed,dt);
   if(dist(h.x,h.y,F.x,F.y)<.60){deposit(h,true);h.deliveries=(h.deliveries||0)+1;h.mode='idle';h.route=null;}
  }else if(h.mode==='collect'){
   if(!requested()){h.mode='idle';h.route=null;continue;}
   if(needs()||dist(h.x,h.y,p.x,p.y)>1.03)navigate(h,p.x,p.y,emptySpeed,dt);
   if(dist(h.x,h.y,p.x,p.y)<.72&&needs()&&h.bag<=.00001){
    const amount=p.bag;h.bag=amount;p.bag=0;h.mode='deposit';h.route=null;hooks.handoff?.(h,amount);
   }
  }else if(dist(h.x,h.y,F.x,F.y)>.65)navigate(h,F.x,F.y,emptySpeed,dt);
 }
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
   state.ice.splice(n,1);const h={...makeHelper(i.id,i.x,i.y),mode:'walking',path:[...path,{x:F.x,y:F.y}],equipped:false,carryingSeal:true};travelers.push(h);hooks.freed?.(h);
  }
 }
 for(let n=travelers.length-1;n>=0;n--){
  const h=travelers[n],way=h.path[0];
  if(way){move(h,way.x,way.y,3.15+(state.up.boots-1)*.38,dt);if(dist(h.x,h.y,way.x,way.y)<.035)h.path.shift();}
  if(!h.path.length){travelers.splice(n,1);state.saved.push(h.id);h.mode='idle';h.equipped=true;h.carryingSeal=false;h.deliveries=0;h.target=null;h.route=null;helpers.push(h);hooks.rescue?.(h);}
 }
}

 function upgrade(id){const u=UPGRADE.find(x=>x.id===id);if(!u||stageDone||state.up[id]>=u.max||state.coins<cost(u))return false;state.coins-=cost(u);state.up[id]++;return true}
 function step(x,y){if(stageDone)throw Error('Run already ended');if(!Number.isInteger(x)||!Number.isInteger(y)||Math.abs(x)>127||Math.abs(y)>127)throw Error('Invalid movement');let vx=x/127,vy=y/127,n=Math.hypot(vx,vy);if(n>1){vx/=n;vy/=n;n=1}const dt=1/HZ,p=state.player,oldX=p.x,oldY=p.y,filling=p.bag>=cap()-.05;p.moving=n>.08;p.sucking=false;
 if(p.moving){p.dx=vx/n;p.dy=vy/n;const speed=3.55*(filling?.83:1);const nx=clamp(p.x+vx*speed*dt,1.3,W-1.3),ny=clamp(p.y+vy*speed*dt,1.3,H-1.3);if(passable(Math.floor(nx),Math.floor(p.y)))p.x=nx;if(passable(Math.floor(p.x),Math.floor(ny)))p.y=ny}
 const mx=p.x-oldX,my=p.y-oldY;p.moving=Math.hypot(mx,my)>1e-7;
 if(p.moving&&!(remaining()<=.05&&state.ice.length===0))harvest(p,oldX,oldY,mx,my);
 rescue(dt);if(dist(p.x,p.y,F.x,F.y)<1.85)deposit(p,remaining()<=.05);updateHelpers(dt);
 ticks++;if(remaining()<=.05&&state.ice.length===0&&travelers.length===0&&p.bag<=.00001&&helpers.every(h=>h.bag<=.00001)){
  // Every last canister already arrived at the depot. No cash or oil teleports.
  const base=districtBase(),bonus=restarted?0:Math.round(base*.23*240/(240+(ticks-districtStart)/HZ));
  banked+=base+bonus+(helpers.length-stageHelperStart)*450;completed++;
  if(completed===DISTRICTS){stageDone=true;hooks.district?.(completed,null);}
  else {restarted=false;state.level++;generateSnow();hooks.district?.(completed,state.level);}
 }
 }
 function districtBase(){return 8400+(state.level-1)*1000;}
 function result(){const elapsed=ticks/HZ,fraction=clearedFraction(),bonus=helpers.length*450,eligible=ticks>=40&&(eventEarned>0||helpers.length>0),score=banked+(stageDone?0:Math.floor(districtBase()*Math.min(fraction,stageDelivered/Math.max(initialSnow,1)))+(helpers.length-stageHelperStart)*450);return {score:eligible?score:0,elapsed:Math.round(elapsed*10)/10,cleared:Math.round(fraction*1000)/10,helpers:helpers.length,bonus,delivered:eventEarned,objective:eventEarned+helpers.length,eligible,districts:completed,terminal:stageDone?'campaign_clear':ticks===MAX_TICKS?'ranked-cap':null};}
 if(prior?.districts>0){
  completed=prior.districts;banked=prior.banked;ticks=prior.ticks;eventEarned=prior.delivered;state.level=completed+1;state.coins=prior.coins;state.fraction=prior.fraction;state.up={...prior.up};state.saved=[...prior.saved];state.player.dx=prior.direction[0];state.player.dy=prior.direction[1];helpers=prior.helpers.map(h=>({...makeHelper(h.id,F.x,F.y),dx:h.dx,dy:h.dy}));
 }
 generateSnow();
 function checkpoint(){if(!stageDone&&ticks!==districtStart)throw Error('Not a district boundary');return {districts:completed,banked,ticks,delivered:eventEarned,coins:state.coins,fraction:state.fraction,up:{...state.up},saved:[...state.saved],direction:[state.player.dx,state.player.dy],helpers:helpers.map(h=>({id:h.id,dx:h.dx,dy:h.dy}))};}
 return Object.freeze({state,helpers,travelers,tileClear,passable,checkpoint,get field(){return field},get baseline(){return baseline},get initialSnow(){return initialSnow},get snowDirty(){return snowDirty},clearDirty(){snowDirty=false},get ticks(){return ticks},get stageDone(){return stageDone},get eventEarned(){return eventEarned},get stageDelivered(){return stageDelivered},step,upgrade,result,remaining,clearedFraction,cap,helperCap,cost,progress,passReady,get sweepTravel(){return travel}});
}
