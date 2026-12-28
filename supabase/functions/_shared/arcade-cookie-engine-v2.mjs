// Cookie Creation: deterministic all-season endurance recipes and replay geometry.
export const RULES='endurance-v2', COORD_SCALE=10000,MAX_FROST_MARKS=600,MAX_SPRINKLE_MARKS=220,MAX_SWEETS=12,MAX_ORDERS=1200;
const polar=(n,r)=>Array.from({length:n},(_,i)=>{const a=i*Math.PI*2/n-Math.PI/2,d=typeof r==='function'?r(i):r;return [.5+Math.cos(a)*d,.5+Math.sin(a)*d]});
export const shapes={star:polar(10,i=>i%2?.2:.395),heart:Array.from({length:64},(_,i)=>{const t=i*Math.PI*2/64;return [.5+.024*Math.pow(Math.sin(t),3)*16,.5-.024*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]}),flower:polar(48,i=>.32+.075*Math.cos(i*6*Math.PI*2/48)),round:polar(48,.395)};
for(const p of Object.values(shapes)){const r=Math.max(...p.map(([x,y])=>Math.hypot(x-.5,y-.5))),k=.395/r;for(const v of p){v[0]=.5+(v[0]-.5)*k;v[1]=.5+(v[1]-.5)*k;}}
export const names={star:'Star',heart:'Heart',flower:'Flower',round:'Round',red:'Red',green:'Green',blue:'Blue',white:'White',sprinkles:'Sprinkles',chocolate:'Chocolate drops',gummy:'Gummy bears',stars:'Candy stars'};
export const colors={red:'#e34b58',green:'#5bbf78',blue:'#6eace9',white:'#fff5de'};
export const sweetKinds=['chocolate','gummy','stars'];
export const gridSize=32,frostRadius=.055,icingInset=.014;
export const standards=Object.freeze({bakePerfect:300,bakeAmber:600,frostPerfect:.85,sprinklePerfect:.70});
export function edgeDistance(shape,x,y){
 const p=shapes[shape];if(!p)return 0;let min=Infinity;
 for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dy=b[1]-a[1];const t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));min=Math.min(min,Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy));}
 return min;
}
export const levelForSuccess=successful=>1+Math.floor(successful/5);
// The master tier has a playable floor and no unbounded reward inflation.
export const MAX_DIFFICULTY_LEVEL=20;
export const difficultyLevel=level=>Math.min(MAX_DIFFICULTY_LEVEL,level);
export const patienceMs=level=>level<=11?30000-(level-1)*1800:12000-(difficultyLevel(level)-11)*150;
export const pointsForLevel=level=>10+2*(difficultyLevel(level)-1);
export const ovenTier=successful=>Math.min(3,Math.floor(successful/5));
export const ovenSpeeds=[1,.86,.74,.64];
const bakeTimes={star:3800,heart:4000,flower:4100,round:3600};
export function bakeTarget(order,successful=0){return Math.round(bakeTimes[order.shape]*ovenSpeeds[ovenTier(successful)]/50)*50;}
export function bakeZones(target){return {range:target+1400,amberStart:target-600,greenStart:target-300,greenEnd:target+300,amberEnd:target+600};}
export function bakeScore(target,elapsed){return Number.isFinite(elapsed)&&Math.abs(target-elapsed)<=300?1:0;}
export function makeOrder(seed,index,successful=0){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff||!Number.isSafeInteger(index)||index<0||!Number.isSafeInteger(successful)||successful<0||successful>index)throw new RangeError('Invalid order index or seed');
 const level=levelForSuccess(successful);
 let state=(seed^Math.imul(index+1,0x9e3779b9)^Math.imul(level,0x85ebca6b))>>>0;
 const rand=()=>{state=(state+0x6D2B79F5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
 const pick=a=>a[Math.floor(rand()*a.length)];
 const difficulty=difficultyLevel(level);
 const shape=pick(Object.keys(shapes)),frost=pick(Object.keys(colors)),sprinkleChance=difficulty>=20?1:difficulty>11?.85+(difficulty-11)*.015:Math.min(.85,.3+(difficulty-2)*.11),sprinkles=level>1&&rand()<sprinkleChance;
 let available=[...sweetKinds],toppings={};const types=level<3?1:level<5?2:3;
 let count=level===1?1+Math.floor(rand()*2):Math.min(6,types+Math.floor(rand()*Math.min(4,level)));
 // Harder late recipes never lower the minimum candy count. Max eight keeps
 // all four silhouettes physically usable; at Master, every order has sprinkles.
 if(difficulty>11){const min=difficulty>=20?7:difficulty>=18?6:difficulty>=15?5:4,max=difficulty>=18?8:difficulty>=15?7:6;count=min+Math.floor(rand()*(max-min+1));}
 for(let i=0;i<types;i++){const kind=available.splice(Math.floor(rand()*available.length),1)[0],n=i===types-1?count:1+Math.floor(rand()*(count-(types-i-1)));toppings[kind]=n;count-=n;}
 return {index,level,shape,frost,sprinkles,toppings,bake:bakeTarget({shape},successful),patience:patienceMs(level)};
}
export function createOrderStream(seed){let index=0;return (successful=0)=>makeOrder(seed,index++,successful);}
// Rounded icing contour, inset from the baked cookie edge. The same geometry is
// used by the renderer and coverage sampling, including the concave corners.
export function frostCorners(shape){
 const p=shapes[shape];if(!p)return [];
 const points=p.map(([x,y])=>[x,y]);
 return points.map((v,i)=>{const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length];
  const da=Math.hypot(a[0]-v[0],a[1]-v[1]),db=Math.hypot(b[0]-v[0],b[1]-v[1]);
  const r=Math.min(.036,da*.38,db*.38);
  return {entry:[v[0]+(a[0]-v[0])*r/da,v[1]+(a[1]-v[1])*r/da],vertex:v,exit:[v[0]+(b[0]-v[0])*r/db,v[1]+(b[1]-v[1])*r/db]};
 });
}
// Cache row-indexed contour edges. Every potentially crossing edge still uses
// the original crossing equation, in its original order. No approximate masks.
const frostPolys=new Map(),edgeSegments=new Map(),ROW_BINS=128;
function polygonRows(points){
 const rows=Array.from({length:ROW_BINS},()=>[]);
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const edge=[points[i],points[j]],lo=Math.max(0,Math.floor(Math.min(edge[0][1],edge[1][1])*ROW_BINS)),hi=Math.min(ROW_BINS-1,Math.floor(Math.max(edge[0][1],edge[1][1])*ROW_BINS));
  for(let y=lo;y<=hi;y++)rows[y].push(edge);
 }
 return rows;
}
function crosses(rows,x,y){
 let hit=false;for(const [[a,b],[c,d]] of rows[Math.max(0,Math.min(ROW_BINS-1,Math.floor(y*ROW_BINS)))])if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;
 return hit;
}
function nearEdge(shape,x,y,r){
 if(!edgeSegments.has(shape)){const p=shapes[shape];if(!p)return true;edgeSegments.set(shape,p.map((a,i)=>{const b=p[(i+1)%p.length],dx=b[0]-a[0],dy=b[1]-a[1];return {a,dx,dy,den:dx*dx+dy*dy,minX:Math.min(a[0],b[0]),maxX:Math.max(a[0],b[0]),minY:Math.min(a[1],b[1]),maxY:Math.max(a[1],b[1])};}));}
 for(const {a,dx,dy,den,minX,maxX,minY,maxY} of edgeSegments.get(shape)){
  if(x<minX-r-1e-12||x>maxX+r+1e-12||y<minY-r-1e-12||y>maxY+r+1e-12)continue;
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/den));
  if(Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)<r)return true;
 }
 return false;
}
const outerRows=new Map();

export function insideFrost(shape,x,y){
 if(!inside(shape,x,y)||nearEdge(shape,x,y,icingInset))return false;
 if(!frostPolys.has(shape)){const points=[];for(const {entry:a,vertex:v,exit:b} of frostCorners(shape)){for(let i=0;i<=12;i++){const t=i/12,u=1-t;points.push([u*u*a[0]+2*u*t*v[0]+t*t*b[0],u*u*a[1]+2*u*t*v[1]+t*t*b[1]]);}}frostPolys.set(shape,polygonRows(points));}
 return crosses(frostPolys.get(shape),x,y);
}
export function inside(shape,x,y,scale=1){
 if(!shapes[shape]||!Number.isFinite(x)||!Number.isFinite(y))return false;
 x=.5+(x-.5)/scale;y=.5+(y-.5)/scale;
 if(!Number.isFinite(x)||!Number.isFinite(y)||y<0||y>1||x<0||x>1)return false;
 if(!outerRows.has(shape))outerRows.set(shape,polygonRows(shapes[shape]));return crosses(outerRows.get(shape),x,y);
}

export function newCookie(){return {shape:null,bake:null,frost:{},frostMarks:[],sprinkles:{},sprinklePieces:[],sprinkleMarks:[],toppings:[]}}

const cellCache=new Map(),cellGridCache=new Map();
export function cells(shape){
 if(cellCache.has(shape))return cellCache.get(shape);
 let a=[];for(let y=0;y<gridSize;y++)for(let x=0;x<gridSize;x++){let px=(x+.5)/gridSize,py=(y+.5)/gridSize;if(insideFrost(shape,px,py))a.push({x:px,y:py,key:y*gridSize+x});}cellCache.set(shape,a);const grid=new Array(gridSize*gridSize);for(const c of a)grid[c.key]=c;cellGridCache.set(shape,grid);return a;
}

// Enumerate only nearby cells, keeping exact Math.hypot edge comparisons.
// A one-cell margin keeps floating-point grid boundary candidates conservative.
function eachNearbyCell(shape,x,y,r,visit){
 cells(shape);const grid=cellGridCache.get(shape);
 const x0=Math.max(0,Math.floor((x-r)*gridSize-.5)),x1=Math.min(gridSize-1,Math.ceil((x+r)*gridSize-.5)),y0=Math.max(0,Math.floor((y-r)*gridSize-.5)),y1=Math.min(gridSize-1,Math.ceil((y+r)*gridSize-.5));
 for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){const c=grid[cy*gridSize+cx];if(c&&Math.hypot(c.x-x,c.y-y)<=r&&visit(c))return true;}
 return false;
}
function tooClose(points,x,y,r){return points.some(p=>Math.abs(p.x-x)<r&&Math.abs(p.y-y)<r&&Math.hypot(p.x-x,p.y-y)<r);}

// Physical brush marks are separate from the coverage sample grid. Sprinkles
// are individual sweets distributed around the player's actual stroke.
export function brush(cookie,kind,x,y){
 if(!cookie.shape||!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>1||y>1||!(kind==="sprinkles"||Object.hasOwn(colors,kind)))return false;
 x=Math.round(x*COORD_SCALE)/COORD_SCALE;y=Math.round(y*COORD_SCALE)/COORD_SCALE;
 const radius=kind==='sprinkles'?.115:frostRadius;
 if(!eachNearbyCell(cookie.shape,x,y,radius,()=>true))return false;
 if(kind==="sprinkles"){
  const marks=cookie.sprinkleMarks;if(tooClose(marks,x,y,.028)||marks.length>=MAX_SPRINKLE_MARKS)return false;
  marks.push({x,y});let state=((Math.round(x*1e5)*73856093)^(Math.round(y*1e5)*19349663)^marks.length)>>>0;
  const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
  for(let i=0;i<14;i++){const angle=rand()*Math.PI*2,r=Math.sqrt(rand())*.078,px=x+Math.cos(angle)*r,py=y+Math.sin(angle)*r;
   if(!insideFrost(cookie.shape,px,py))continue;
   if(tooClose(cookie.sprinklePieces,px,py,.010))continue;
   cookie.sprinklePieces.push({x:px,y:py,angle:rand()*Math.PI*2,color:Math.floor(rand()*6),length:.009+rand()*.009});
   // Measure the scattered area around visible pieces, not only the tiny candy footprint.
   eachNearbyCell(cookie.shape,px,py,.085,c=>{cookie.sprinkles[c.key]="sprinkles";});
  }
  return true;
 }
 const marks=cookie.frostMarks,last=marks.at(-1);
 if(last&&last.kind===kind&&Math.hypot(last.x-x,last.y-y)<.009)return false;
 if(marks.length>=MAX_FROST_MARKS)return false;
 eachNearbyCell(cookie.shape,x,y,frostRadius,c=>{cookie.frost[c.key]=kind;});
 marks.push({kind,x,y});return true;
}

export function place(cookie,kind,x,y){
 x=Math.round(x*COORD_SCALE)/COORD_SCALE;y=Math.round(y*COORD_SCALE)/COORD_SCALE;
 if(!["chocolate","gummy","stars"].includes(kind)||!insideFrost(cookie.shape,x,y)||nearEdge(cookie.shape,x,y,.030)||cookie.toppings.length>=MAX_SWEETS||cookie.toppings.some(t=>Math.hypot(t.x-x,t.y-y)<.062))return false;
 cookie.toppings.push({kind,x,y});return true;
}

export function coverage(order,cookie){
 const list=cells(cookie.shape),n=Math.max(1,list.length);
 return {correct:list.filter(c=>cookie.frost[c.key]===order.frost).length/n,wrong:list.filter(c=>cookie.frost[c.key]&&cookie.frost[c.key]!==order.frost).length/n,sprinkles:list.filter(c=>cookie.sprinkles[c.key]).length/n};
}

export function evaluate(order,cookie,successful=0){
 const cov=coverage(order,cookie),shapeOk=cookie.shape===order.shape,bakeOk=!!bakeScore(bakeTarget(order,successful),cookie.bake),frostOk=cov.correct>=.85&&cov.wrong===0,sprinkleOk=order.sprinkles?cov.sprinkles>=.70:cookie.sprinkleMarks.length===0,sweetsOk=sweetKinds.every(k=>(order.toppings[k]||0)===cookie.toppings.filter(t=>t.kind===k).length);
 const reasons=[];if(!shapeOk)reasons.push('Wrong shape');if(!bakeOk)reasons.push('Wrong bake');if(!frostOk)reasons.push('Incorrect icing');if(!sprinkleOk)reasons.push('Incorrect sprinkles');if(!sweetsOk)reasons.push('Incorrect sweets');
 const accepted=reasons.length===0;return {accepted,points:accepted?pointsForLevel(levelForSuccess(successful)):0,reason:reasons[0]||'',reasons,coverage:cov,shapeOk,bakeOk,frostOk,sprinkleOk,sweetsOk,sprinklesRequested:order.sprinkles};
}
export const minimumDecorationMs=(frostCount,sprinkleCount,sweetCount)=>Math.min(600,2*(frostCount+sprinkleCount)+35*sweetCount);
function requireProof(cond,message){if(!cond)throw new Error(message)}
function validMs(n){return Number.isSafeInteger(n)&&n>=0;}
export function validateOutcome(order,outcome,successful,openedMs){
 requireProof(outcome&&typeof outcome==='object'&&!Array.isArray(outcome)&&validMs(openedMs),'Invalid proof');
 const deadline=openedMs+patienceMs(levelForSuccess(successful));
 if(Object.hasOwn(outcome,'expired')){requireProof(Object.keys(outcome).length===1&&outcome.expired===deadline,'Invalid expiry');return {accepted:false,points:0,reason:'Order expired',reasons:['Order expired'],expired:true,endedMs:deadline,nextOpenedMs:deadline};}
 const {shape,oven,bake,serve,frost,sprinkles,sweets}=outcome;
 requireProof(Object.keys(outcome).length===7,'Unexpected proof field');
 requireProof(shape===null||Object.hasOwn(shapes,shape),'Invalid shape');
 requireProof(validMs(serve)&&serve>=openedMs&&serve<deadline,'Invalid serve time');
 requireProof(oven===null||(validMs(oven)&&oven>=openedMs&&oven<=serve&&shape!==null),'Invalid oven time');
 requireProof(bake===null||(validMs(bake)&&oven!==null&&bake<=serve-oven),'Invalid bake time');
 const marks=(a,max,kinds)=>{requireProof(Array.isArray(a)&&a.length<=max,'Invalid mark array');return a.map(m=>{requireProof(Array.isArray(m)&&m.length===(kinds?3:2),'Invalid mark');const [k,x,y]=kinds?m:[null,...m];requireProof((!kinds||kinds.includes(k))&&[x,y].every(v=>Number.isSafeInteger(v)&&v>=0&&v<=COORD_SCALE),'Invalid mark value');return [k,x/COORD_SCALE,y/COORD_SCALE];});};
 const f=marks(frost,MAX_FROST_MARKS,Object.keys(colors)),sp=marks(sprinkles,MAX_SPRINKLE_MARKS,null),sw=marks(sweets,MAX_SWEETS,sweetKinds);
 requireProof(!(f.length||sp.length||sw.length)||(bake!==null&&serve-oven-bake>=minimumDecorationMs(f.length,sp.length,sw.length)),'Decoration elapsed time too short');
 const cookie=newCookie();cookie.shape=shape;cookie.bake=bake;
 for(const [k,x,y] of f)requireProof(brush(cookie,k,x,y),'Invalid frosting mark');
 for(const [,x,y] of sp)requireProof(brush(cookie,'sprinkles',x,y),'Invalid sprinkle mark');
 for(const [k,x,y] of sw)requireProof(place(cookie,k,x,y),'Invalid sweet mark');
 return {...evaluate(order,cookie,successful),expired:false,endedMs:serve,nextOpenedMs:serve};
}
