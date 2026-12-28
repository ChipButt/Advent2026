// Ranked Village Hunt: original map layouts, collision, movement, routes and scoring.
const villageProfiles=[
 {id:'lantern-square',name:'Lantern Square',dock:0,hill:0,roof:0,seed:1741,roads:[[0,0,8,69],[0,0,69,8],[-18,0,5,68],[18,0,5,68],[0,-18,70,5],[0,18,70,5]]},
 {id:'frostpine-lanes',name:'Frostpine Lanes',dock:2,hill:1,roof:1,seed:7823,roads:[[-11,0,6,69],[11,0,6,69],[0,-10,69,5],[0,10,69,5],[0,0,4,69]]},
 {id:'candy-cane-crossing',name:'Candy Cane Crossing',dock:1,hill:3,roof:3,seed:3169,roads:[[0,0,9,69],[0,0,69,9],[-20,0,5,69],[0,20,69,5]]},
 {id:'snowdrift-heights',name:'Snowdrift Heights',dock:3,hill:2,roof:0,seed:9421,roads:[[0,-15,69,6],[0,15,69,6],[-15,0,6,69],[15,0,6,69],[0,0,5,32]]},
 {id:'winter-market',name:'Winter Market',dock:0,hill:3,roof:1,seed:6217,roads:[[0,0,69,7],[0,-12,69,5],[-12,0,6,69],[12,0,6,69],[0,13,30,8]]},
 {id:'santas-secret-village',name:'Santa’s Secret Village',dock:1,hill:0,roof:2,seed:12024,roads:[[0,0,7,69],[0,0,69,7],[-18,0,5,69],[0,-18,69,5],[0,18,69,5],[18,0,5,35]]}
];
const classicProfile={...villageProfiles[0],id:'classic',name:'Classic Village'};
function rotatePoint(x,z,q){switch((q%4+4)%4){case 1:return [z,-x];case 2:return [-x,-z];case 3:return [-z,x];default:return [x,z];}}
function localPoint(x,z,q){return rotatePoint(x,z,-q);}
const hillSteps=[[-19,26,1.05,3.4,4.5,true],[-15.6,26,2.2,3.4,4.5,true],[-12.2,26,3.4,3.4,4.5,true],[-8.8,26,4.65,3.4,4.5,true],[-8.8,22.2,3.4,3.4,3.4,true],[-8.8,18.8,2.15,3.4,3.4,true],[-8.8,15.4,1.05,3.4,3.4,true]];
const roofSteps=[[22.5,22.2,1.05,2.8,2.9],[22.5,19.3,2.2,2.8,2.9],[22.5,16.4,3.4,2.8,2.9],[22.5,13.5,4.5,2.8,2.9],[19.5,13.5,5.3,2.7,2.8],[16.5,13.5,6.8,2.65,2.7],[10.7,13.5,3.9,2.8,2.8],[7.9,13.5,2.65,2.8,2.8],[7.9,16.3,1.35,2.8,2.8]];
const hillGifts=hillSteps.slice(0,4).map(p=>p.slice(0,3));
const roofGifts=[[22.5,19.3,2.2],[22.5,16.4,3.4],[19.5,13.5,5.3],[16.5,13.5,6.8]];
function seeded(seed){let v=seed>>>0;return()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296;};}
function shuffled(items,rng){const out=items.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function createVillageLayout(profile){
 const rng=seeded(profile.seed);
 const transformSteps=(steps,q)=>steps.map(([x,z,h,w,d,hill])=>{const [a,b]=rotatePoint(x,z,q);return {x:a,z:b,h,w:q%2?d:w,d:q%2?w:d,hill:!!hill};});
 const terrain=[...transformSteps(hillSteps,profile.hill),...transformSteps(roofSteps,profile.roof)];
 const [rx,rz]=rotatePoint(16,16,profile.roof),[sx,sz]=rotatePoint(0,23,profile.dock);
 const cottage=(x,z,q,roof=false)=>({x,z,q,roof,hx:q%2?3.3:3.9,hz:q%2?3.9:3.3});
 const houses=[cottage(rx,rz,profile.roof,true)];
 const reserved=(x,z,r=0)=>{const [a,b]=localPoint(x,z,profile.dock);return Math.abs(a)<3.35+r&&b>18.5-r&&b<29.1+r;};
 const overlaps=(x,z,hx,hz,p,pad=0)=>Math.abs(x-p.x)<hx+p.w/2+pad&&Math.abs(z-p.z)<hz+p.d/2+pad;
 const candidates=[];for(let x=-26;x<=26;x+=6.5)for(let z=-26;z<=26;z+=6.5)if(Math.hypot(x,z)>8)candidates.push([x,z]);
 for(const [x,z] of shuffled(candidates,rng)){
  if(houses.length===7)break;
  const dirs=shuffled([0,1,2,3],rng).sort((a,b)=>{const [ax,az]=rotatePoint(0,1,a),[bx,bz]=rotatePoint(0,1,b);return (x*ax+z*az)-(x*bx+z*bz);});
  for(const q of dirs){
   const c=cottage(x,z,q),[dx,dz]=rotatePoint(0,5.1,q),ex=x+dx,ez=z+dz;
   if(Math.abs(x)+c.hx>30.8||Math.abs(z)+c.hz>30.8||Math.abs(ex)>30.5||Math.abs(ez)>30.5||Math.hypot(x,z)<9||Math.hypot(ex,ez)<3.5)continue;
   if(reserved(x,z,Math.max(c.hx,c.hz)+1)||reserved(ex,ez,1.2))continue;
   if(terrain.some(p=>overlaps(x,z,c.hx,c.hz,p,.9)||overlaps(ex,ez,1,1,p,.5)))continue;
   if(houses.some(b=>{const [bx,bz]=rotatePoint(0,5.1,b.q);return Math.abs(x-b.x)<c.hx+b.hx+2.7&&Math.abs(z-b.z)<c.hz+b.hz+2.7||Math.abs(ex-b.x)<b.hx+1.35&&Math.abs(ez-b.z)<b.hz+1.35||Math.abs(b.x+bx-x)<c.hx+1.35&&Math.abs(b.z+bz-z)<c.hz+1.35;}))continue;
   houses.push(c);break;
  }
 }
 const elevated=[...hillGifts.map(([x,z,y])=>[...rotatePoint(x,z,profile.hill),y]),...roofGifts.map(([x,z,y])=>[...rotatePoint(x,z,profile.roof),y])];
 const clear=(x,z,r)=>Math.abs(x)<32-r&&Math.abs(z)<32-r&&Math.hypot(x,z)>2.6+r&&!reserved(x,z,r)&&!terrain.some(p=>overlaps(x,z,r,r,p,.22))&&!houses.some(b=>{const [dx,dz]=rotatePoint(0,4.6,b.q);return Math.abs(x-b.x)<b.hx+r&&Math.abs(z-b.z)<b.hz+r||Math.hypot(x-b.x-dx,z-b.z-dz)<r+1.5;});
 const grid=[];for(let x=-29;x<=29;x+=2.7)for(let z=-29;z<=29;z+=2.7)grid.push([x,z]);
 const choices=shuffled(grid,rng),ground=[];
 for(const [x,z] of choices){if(ground.length===11)break;if(clear(x,z,1)&&ground.every(p=>Math.hypot(x-p[0],z-p[1])>5.2)&&elevated.every(p=>Math.hypot(x-p[0],z-p[1])>2.8))ground.push([x,z,0]);}
 const gifts=[...ground.slice(0,4),...elevated,...ground.slice(4)];
 const fixtures=[],add=(count,r,gap,kind)=>{for(const [x,z] of shuffled(grid,rng)){if(fixtures.filter(p=>p.kind===kind).length>=count)break;if(clear(x,z,r+1)&&gifts.every(p=>Math.hypot(x-p[0],z-p[1])>r+2.2)&&fixtures.every(p=>Math.hypot(x-p.x,z-p.z)>r+p.r+gap)&&Math.hypot(x,z)>5)fixtures.push({x,z,r,kind});}};
 add(8,.26,4,'lamp');add(4,.55,3,'snowman');add(6,.55,2.5,'stump');add(24,.95,2.5,'tree');
 const starts=[];for(const [x,z] of shuffled(grid,rng)){if(starts.length===4)break;if(clear(x,z,1)&&Math.hypot(x-sx,z-sz)>16&&fixtures.every(p=>Math.hypot(x-p.x,z-p.z)>p.r+1)&&starts.every(p=>Math.hypot(x-p[0],z-p[1])>14))starts.push([x,z]);}
 if(houses.length!==7||gifts.length!==19||starts.length!==4)throw Error('Incomplete village layout '+profile.id);
 return {profile,terrain,houses,gifts,fixtures,starts,roads:profile.roads,sleigh:{x:sx,z:sz},roof:{x:rx,z:rz}};
}

export const HZ=25,MAX_TICKS=45000,VERSION='village-endurance-replay-v2';
export function profileForSeed(seed){if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw Error('Invalid server seed');return villageProfiles[seed%villageProfiles.length]}
export function layoutForSeed(seed){return createVillageLayout(profileForSeed(seed))}
const targetCount=12,deckHeight=.68,HOUSE_BONUS=50,ALL_BONUS=100,COMPLETION_BONUS=350,HEART_BONUS=50,TREE_Z=-1.55;
export function createVillageRun(seed,hooks={}){
 const profile=profileForSeed(seed),layout=layoutForSeed(seed),sleigh=layout.sleigh,platforms=layout.terrain,treeBlockers=layout.fixtures.map((f,i)=>({...f,radius:f.kind==='snowman'?.67:f.kind==='tree'?(layout.fixtures.filter(t=>t.kind==='tree').findIndex(t=>t===f)%2?.95:.8):f.r,height:f.kind==='lamp'?4.2:f.kind==='snowman'?2.345:f.kind==='stump'?.8:3,top:f.kind==='snowman'?2.345:f.kind==='stump'?.8:0})).concat([{x:0,z:0,radius:1.65}]);
 const buildings=layout.houses.map(b=>({...b,dx:Math.sin(b.q*Math.PI/2),dz:Math.cos(b.q*Math.PI/2),delivered:false})),gifts=layout.gifts.map(([x,z,y],i)=>({x,z,y,i,active:true}));
 // Broad phase only: preserve the original ordered, exact geometry tests.
 // Bounds deliberately over-cover the largest hero/foe collision radius.
 const BIN=4,BIN_ORIGIN=-40,BIN_DIM=20;
 function spatialBins(items,extent){
  const bins=Array.from({length:BIN_DIM*BIN_DIM},()=>[]);
  for(const item of items){const [hx,hz]=extent(item),x0=Math.max(0,Math.floor((item.x-hx-BIN_ORIGIN)/BIN)),x1=Math.min(BIN_DIM-1,Math.floor((item.x+hx-BIN_ORIGIN)/BIN)),z0=Math.max(0,Math.floor((item.z-hz-BIN_ORIGIN)/BIN)),z1=Math.min(BIN_DIM-1,Math.floor((item.z+hz-BIN_ORIGIN)/BIN));for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)bins[x+z*BIN_DIM].push(item);}
  return bins;
 }
 const houseBins=spatialBins(buildings,()=>[5.5,5.5]),treeBins=spatialBins(treeBlockers,t=>[t.radius+1,t.radius+1]),platformBins=spatialBins(platforms,p=>[p.w/2+.01,p.d/2+.01]);
 function nearby(bins,all,x,z){const bx=Math.floor((x-BIN_ORIGIN)/BIN),bz=Math.floor((z-BIN_ORIGIN)/BIN);return bx>=0&&bz>=0&&bx<BIN_DIM&&bz<BIN_DIM?bins[bx+bz*BIN_DIM]:all;}
 const patrol=[...layout.starts,...layout.gifts.filter(p=>p[2]===0).slice(0,4).map(p=>p.slice(0,2))];
 const node=(x,y,z)=>({position:{x,y,z},rotation:{y:0}}),hero={group:node(sleigh.x,deckHeight,sleigh.z)},foes=layout.starts.map(([x,z],index)=>({index,group:node(x,0,z),face:{position:{z:0},rotation:{x:0,z:0}},patrol:index,path:[],pathTimer:0,chasing:false,lost:0,cooldown:0,attackTime:0,attackElapsed:0,didStrike:false}));
 hero.group.rotation.y=profile.dock*Math.PI/2;
 let canvasYaw=profile.dock*Math.PI/2,ticks=0,terminal=null,edges=[0,0,0,0],nearest=99;
 let stageStartTick=0;const state={mode:'running',playMode:'challenge',stage:1,completedStages:0,stageElapsed:0,totalGifts:0,totalDepot:0,totalHouses:0,time:240,activeElapsed:0,elapsed:0,score:0,baseScore:0,deliveryTimePoints:0,heartPoints:0,gifts:0,carried:[],sleighGifts:0,houseCount:0,house:null,lives:3,stamina:100,invulnerable:0,jump:0,jumpVel:0,grounded:true,near:null,chase:false,hitTime:0,insideSecret:false,delivered:false};
 const dockLocal=(x,z)=>localPoint(x,z,profile.dock),safeSleigh=(x,z)=>{const [a,b]=dockLocal(x,z);return Math.abs(a)<=2.9&&b>=21&&b<=28.7},foeExclusion=(x,z,r=0)=>{const [a,b]=dockLocal(x,z);return Math.abs(a)<3.15+r&&b>18.9-r&&b<28.95+r};
 function sleighGround(x,z){const [a,b]=dockLocal(x,z);if(Math.abs(a)>2.9||b<18.8||b>28.7)return 0;return b>=21?deckHeight:deckHeight*(b-18.8)/2.2}
 function roofCottage(b){return Math.abs(b.x-layout.roof.x)<.01&&Math.abs(b.z-layout.roof.z)<.01}
 const elfDifficulty=()=>{const n=Math.min(12,state.stage-1);return {detect:13.3+n*.55,lose:19+n*.35,patrol:1.75+n*.12,chase:3.1+n*.19,max:4.55+n*.12,attackCooldown:Math.max(1.35,2.1-n*.065)}},carriedCount=()=>state.carried.length;
 const playAnim=()=>{},toast=()=>{},setThreatEdges=v=>{edges=v},$=()=>({classList:{toggle(){},remove(){}},textContent:''});
 function threatEdges(px,pz,fx,fz,yaw){const dx=fx-px,dz=fz-pz,d=Math.hypot(dx,dz);if(!d||d>=9)return [0,0,0,0];const right=dx*Math.cos(yaw)-dz*Math.sin(yaw),forward=-dx*Math.sin(yaw)-dz*Math.cos(yaw),strength=.24+.76*(1-d/9);return [Math.max(0,-right/d)*strength,Math.max(0,right/d)*strength,Math.max(0,forward/d)*strength,Math.max(0,-forward/d)*strength]}
 function localHouse(b,x,z){const dx=x-b.x,dz=z-b.z;return {x:dx*b.dz-dz*b.dx,z:dx*b.dx+dz*b.dz};}
function housePoint(b,x,z){return {x:b.x+x*b.dz+z*b.dx,z:b.z-x*b.dx+z*b.dz};}
function buildingAt(x,z){return nearby(houseBins,buildings,x,z).find(b=>{const p=localHouse(b,x,z);return Math.abs(p.x)<3.9&&Math.abs(p.z)<3.3;})||null;}
function rectHit(x,z,r,cx,cz,hx,hz){const dx=Math.max(Math.abs(x-cx)-hx,0),dz=Math.max(Math.abs(z-cz)-hz,0);return dx*dx+dz*dz<r*r;}
function canWalk(x,z,r=.38,foot=0){
 if(state.insideSecret)return x>-6.85+r&&x<6.85-r&&z>68.1+r&&z<89.8-r;
 if(x<-33+r||x>33-r||z<-33+r||z>33-r)return false;
 if(groundAt(x,z,foot)>foot+.22)return false;
 for(const b of nearby(houseBins,buildings,x,z)){
  const p=localHouse(b,x,z);
  if(Math.abs(p.x)>4.4+r||Math.abs(p.z)>3.9+r)continue;
  if(roofCottage(b)&&foot>=4.05&&foot>=groundAt(x,z,foot)-.22)continue;
  if(foot>=4.05&&Math.abs(p.x)<3.9&&Math.abs(p.z)<3.3)return false;
  if(rectHit(p.x,p.z,r,0,-3.24,3.9,.15)||rectHit(p.x,p.z,r,3.84,0,.15,3.3)||rectHit(p.x,p.z,r,-3.84,0,.15,3.3))return false;
  if(rectHit(p.x,p.z,r,2.48,3.24,1.45,.18)||rectHit(p.x,p.z,r,-2.48,3.24,1.45,.18))return false;
  if(foot<2.7&&Math.hypot(p.x,p.z-TREE_Z)<.83+r)return false;
  if(foot<1.2&&([-2.8,2.8].some(a=>rectHit(p.x,p.z,r,a,-2.45,.55,.38))))return false;
 }
 for(const t of nearby(treeBins,treeBlockers,x,z)){const dx=x-t.x,dz=z-t.z;if(dx*dx+dz*dz<(t.radius+r)*(t.radius+r)&&foot<(t.height||3)-.02)return false;}
 return true;
}
function clearPath(ax,az,bx,bz,r=.45,foot=0){const len=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(len/.28));for(let i=1;i<=n;i++)if(!canWalk(ax+(bx-ax)*i/n,az+(bz-az)*i/n,r,foot))return false;return true;}

 function groundAt(x,z,foot=0){
 if(state.insideSecret)return 0;
 const inside=buildingAt(x,z);
 if(inside&&foot<3.75)return 0;
 let y=sleighGround(x,z);
 for(const p of nearby(platformBins,platforms,x,z))if(Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2)y=Math.max(y,p.h);
 for(const p of nearby(treeBins,treeBlockers,x,z))if(p.top&&Math.hypot(x-p.x,z-p.z)<p.radius+.38)y=Math.max(y,p.top);
 if(foot>=3.75){const [rx,rz]=localPoint(x,z,profile.roof);if(Math.abs(rx-16)<=4.38&&Math.abs(rz-16)<=3.85)y=Math.max(y,6.55-Math.abs(rx-16)*.52);}
 return y;
}
function atSleigh(){return !state.insideSecret&&!state.house&&hero&&Math.hypot(hero.group.position.x-sleigh.x,hero.group.position.z-sleigh.z)<2.25&&hero.group.position.y<deckHeight+.8;}

 const CELL=2,GRID=33,foeGridEdges=new Map();
function gridPos(x){return Math.min(GRID-1,Math.max(0,Math.round((x+32)/CELL)));}
function gridWorld(i){return i*CELL-32;}
function canFoeWalk(x,z,r=.52){
 if(foeExclusion(x,z,r))return false;
 if(r!==.52||state.insideSecret)return canWalk(x,z,r,0);
 if(x<-33+r||x>33-r||z<-33+r||z>33-r)return false;
 // Exact foot-zero specialization: the depot is excluded above. A tree top's
 // radius+.38 is already inside the .52-radius trunk collision. Cottage
 // interiors suppress platform height in the original groundAt().
 let inside=false;
 for(const b of nearby(houseBins,buildings,x,z)){
  const p=localHouse(b,x,z),ax=Math.abs(p.x),az=Math.abs(p.z);
  if(ax<3.9&&az<3.3)inside=true;
  if(ax>4.4+r||az>3.9+r)continue;
  if(rectHit(p.x,p.z,r,0,-3.24,3.9,.15)||rectHit(p.x,p.z,r,3.84,0,.15,3.3)||rectHit(p.x,p.z,r,-3.84,0,.15,3.3))return false;
  if(rectHit(p.x,p.z,r,2.48,3.24,1.45,.18)||rectHit(p.x,p.z,r,-2.48,3.24,1.45,.18))return false;
  if(Math.hypot(p.x,p.z-TREE_Z)<.83+r||rectHit(p.x,p.z,r,-2.8,-2.45,.55,.38)||rectHit(p.x,p.z,r,2.8,-2.45,.55,.38))return false;
 }
 if(!inside)for(const p of nearby(platformBins,platforms,x,z))if(p.h>.22&&Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2)return false;
 for(const t of nearby(treeBins,treeBlockers,x,z)){const dx=x-t.x,dz=z-t.z;if(dx*dx+dz*dz<(t.radius+r)*(t.radius+r))return false;}
 return true;
}
// A conservative open-segment certificate skips the original discrete samples
// only if the entire segment avoids every inflated static obstacle bound.
// Otherwise use the unchanged exact .28 spacing and narrow-phase tests.
const blockBounds=[...buildings.map(b=>[b.x-5.5,b.x+5.5,b.z-5.5,b.z+5.5]),...platforms.map(p=>[p.x-p.w/2-.01,p.x+p.w/2+.01,p.z-p.d/2-.01,p.z+p.d/2+.01]),...treeBlockers.map(t=>[t.x-t.radius-.53,t.x+t.radius+.53,t.z-t.radius-.53,t.z+t.radius+.53])];
const depotA=rotatePoint(-3.68,18.37,profile.dock),depotB=rotatePoint(3.68,29.48,profile.dock);
blockBounds.push([Math.min(depotA[0],depotB[0]),Math.max(depotA[0],depotB[0]),Math.min(depotA[1],depotB[1]),Math.max(depotA[1],depotB[1])]);
function segmentMayHit(ax,az,bx,bz,b){
 if(Math.max(ax,bx)<b[0]||Math.min(ax,bx)>b[1]||Math.max(az,bz)<b[2]||Math.min(az,bz)>b[3])return false;
 const dx=bx-ax,dz=bz-az;let lo=0,hi=1;
 if(dx===0){if(ax<b[0]||ax>b[1])return false}else{const a=(b[0]-ax)/dx,c=(b[1]-ax)/dx;lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c));}
 if(lo>hi)return false;
 if(dz===0){if(az<b[2]||az>b[3])return false}else{const a=(b[2]-az)/dz,c=(b[3]-az)/dz;lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c));}
 return lo<=hi;
}
function clearFoePath(ax,az,bx,bz,r=.52){
 if(r===.52&&!state.insideSecret&&Math.max(Math.abs(ax),Math.abs(az),Math.abs(bx),Math.abs(bz))<=32.48){
  let possible=false;for(const b of blockBounds)if(segmentMayHit(ax,az,bx,bz,b)){possible=true;break;}if(!possible)return true;
 }
 const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/.28));for(let i=1;i<=n;i++)if(!canFoeWalk(ax+(bx-ax)*i/n,az+(bz-az)*i/n,r))return false;return true;
}
function cottageRoute(b,ax,az,bx,bz){
 const nodes=[[ax,az],[bx,bz]];
 for(const x of [-2.45,-1.55,0,1.55,2.45])for(const z of [-1.75,-.45,.85,2.1,3.2,4.85]){
  const p=housePoint(b,x,z);if(canFoeWalk(p.x,p.z,.52))nodes.push([p.x,p.z]);
 }
 const n=nodes.length,dist=Array(n).fill(Infinity),prev=Array(n).fill(-1),used=Array(n).fill(false);dist[0]=0;
 for(let i=0;i<n;i++){
  let u=-1;for(let j=0;j<n;j++)if(!used[j]&&(u<0||dist[j]<dist[u]))u=j;
  if(u<0||!Number.isFinite(dist[u]))break;
  if(u===1){const out=[];while(u>0){out.unshift(nodes[u]);u=prev[u];}return out;}
  used[u]=true;
  for(let v=1;v<n;v++){
   const d=dist[u]+Math.hypot(nodes[u][0]-nodes[v][0],nodes[u][1]-nodes[v][1]);
   if(!used[v]&&d<dist[v]&&clearFoePath(...nodes[u],...nodes[v],.52)){dist[v]=d;prev[v]=u;}
  }
 }
 return [];
}
function findRoute(ax,az,bx,bz){
 const from=buildingAt(ax,az),to=buildingAt(bx,bz);
 if(from||to){const route=cottageRoute(from||to,ax,az,bx,bz);if(route.length)return route;}
 const prev=new Int32Array(GRID*GRID);prev.fill(-1);
 const seen=new Uint8Array(GRID*GRID),q=new Int32Array(GRID*GRID);
 let front=0,back=0;const sx=gridPos(ax),sz=gridPos(az);
 for(let r=0;r<=2;r++)for(let gz=Math.max(0,sz-r);gz<=Math.min(GRID-1,sz+r);gz++)for(let gx=Math.max(0,sx-r);gx<=Math.min(GRID-1,sx+r);gx++){
  const ni=gx+gz*GRID;if(seen[ni]||!clearFoePath(ax,az,gridWorld(gx),gridWorld(gz),.52))continue;seen[ni]=1;q[back++]=ni;
 }
 let best=-1,bestDist=Infinity,finished=false;
 while(front<back){
  const here=q[front++],gx=here%GRID,gz=Math.floor(here/GRID),x=gridWorld(gx),z=gridWorld(gz),d=Math.hypot(x-bx,z-bz);
  if(d<bestDist){best=here;bestDist=d;}
  if(d<4.5&&clearFoePath(x,z,bx,bz,.52)){best=here;finished=true;break;}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=gx+dx,nz=gz+dz,ni=nx+nz*GRID;
   if(nx<0||nz<0||nx>=GRID||nz>=GRID||seen[ni])continue;const key=Math.min(here,ni)*GRID*GRID+Math.max(here,ni);if(!foeGridEdges.has(key))foeGridEdges.set(key,clearFoePath(x,z,gridWorld(nx),gridWorld(nz),.52));if(!foeGridEdges.get(key))continue;seen[ni]=1;prev[ni]=here;q[back++]=ni;
  }
 }
 if(best<0)return [];
 const result=[];let index=best;
 while(index>=0){result.push([gridWorld(index%GRID),gridWorld(Math.floor(index/GRID))]);index=prev[index];}
 result.reverse();if(finished)result.push([bx,bz]);return result;
}

 function endRun(reason){if(terminal)return;terminal=reason;state.mode='ended'}
 const award=n=>{state.baseScore+=Math.round(n*(1+Math.min(1.5,(state.stage-1)*.15)));state.score=state.baseScore},timeBonus=()=>Math.floor(Math.max(0,state.time));
 function completeStage(){
  award(COMPLETION_BONUS);
  const bonus=Math.max(0,Math.min(3,state.lives))*HEART_BONUS;state.heartPoints+=bonus;award(bonus);
  state.completedStages++;state.stage++;stageStartTick=ticks;
  state.stageElapsed=0;state.time=240;state.sleighGifts=0;state.houseCount=0;state.gifts=0;state.carried=[];state.house=null;state.near=null;state.delivered=false;
  state.lives=Math.min(3,state.lives+1);state.stamina=100;state.invulnerable=1.5;state.chase=false;state.hitTime=0;state.jump=0;state.jumpVel=0;state.grounded=true;
  const p=hero.group.position;p.y=groundAt(p.x,p.z,p.y);
  for(const b of buildings)b.delivered=false;for(const g of gifts)g.active=true;
  // Same approved village, with a predictable rotation of foe start posts.
  for(const f of foes){const [x,z]=layout.starts[(f.index+state.completedStages)%layout.starts.length];Object.assign(f.group.position,{x,y:0,z});f.group.rotation.y=0;f.face.position.z=0;f.face.rotation.x=f.face.rotation.z=0;Object.assign(f,{patrol:(f.index+state.completedStages)%layout.starts.length,path:[],pathTimer:0,chasing:false,lost:0,cooldown:0,attackTime:0,attackElapsed:0,didStrike:false});}
  edges=[0,0,0,0];nearest=99;hooks.stage?.(state.stage,state.completedStages);
 }
 function collect(g){if(!g||!g.active||terminal)return false;const p=hero.group.position;if(Math.hypot(g.x-p.x,g.z-p.z)>1.7||Math.abs(g.y-p.y)>.85)return false;g.active=false;state.gifts++;state.totalGifts++;state.carried.push({i:g.i});award(10);hooks.pickup?.(g.i);return true}
 function nearGift(){if(state.house)return null;const p=hero.group.position;let best=null,d=1.65;for(const g of gifts){if(!g.active||Math.abs(g.y-p.y)>.85)continue;const dist=Math.hypot(g.x-p.x,g.z-p.z);if(dist<d){best=g;d=dist}}return best}
 function deliver(){if(!atSleigh()||terminal)return;const load=state.carried.splice(0),time=timeBonus();for(const g of load){const i=state.sleighGifts;if(i>=targetCount)break;state.sleighGifts++;state.totalDepot++;award(20+time);state.deliveryTimePoints+=time;hooks.delivery?.(g.i,i)}if(state.sleighGifts>=targetCount)completeStage()}
 function placeCottage(){const p=hero.group.position,b=state.house;if(!b||b.delivered||!carriedCount()||p.y>.7)return;const local=localHouse(b,p.x,p.z);if(Math.hypot(local.x,local.z-TREE_Z)>=1.65)return;const g=state.carried.shift();b.delivered=true;state.houseCount++;state.totalHouses++;const time=timeBonus();state.deliveryTimePoints+=time;award(HOUSE_BONUS+time+(state.houseCount===buildings.length?ALL_BONUS:0));hooks.cottage?.(g.i,buildings.indexOf(b))}
 function damageHero(f){
 if(state.mode!=='running'||state.invulnerable>0)return;
 const p=hero.group.position,q=f.group.position;
 const distance=Math.hypot(p.x-q.x,p.z-q.z);
 if(safeSleigh(p.x,p.z)||distance>2.12||Math.abs(p.y-q.y)>1.15||!clearPath(q.x,q.z,p.x,p.z,.08,Math.min(p.y,q.y)))return; // attacks can miss if the player escaped the swipe
 state.invulnerable=2.3;state.hitTime=.58;state.lives--;
 const nx=(p.x-q.x)/Math.max(distance,.001),nz=(p.z-q.z)/Math.max(distance,.001);
 const bx=p.x+nx*2.2,bz=p.z+nz*2.2;
 if(canWalk(bx,bz,.38,p.y)){p.x=bx;p.z=bz;}
 playAnim(hero,'hit');
 
 if(state.lives<=0){endRun('caught');return;}
 toast('MISCHIEF ELF ATTACK! '+state.lives+' HEART'+(state.lives===1?'':'S')+' LEFT',1.6);
}

 function updateFoes(dt){
 
 nearest=99;let anyChase=false,threat=[0,0,0,0];
 const px=hero.group.position.x,pz=hero.group.position.z,protectedPlayer=safeSleigh(px,pz),diff=elfDifficulty();
 for(const f of foes){
  const x=f.group.position.x,z=f.group.position.z;
  const d=Math.hypot(px-x,pz-z), sameHeight=Math.abs(hero.group.position.y-f.group.position.y)<1.25;
  
  const currentHouse=buildingAt(x,z),playerHouse=hero.group.position.y<3.75?buildingAt(px,pz):null;
  if(protectedPlayer){f.chasing=false;f.lost=0;f.attackTime=0;f.face.position.z=0;f.face.rotation.x=f.face.rotation.z=0;if(f.swipe)f.swipe.visible=false;}
  else if(d<diff.detect){f.chasing=true;f.lost=0;}
  else if(f.chasing){f.lost+=dt;if(f.lost>4.5&&d>diff.lose)f.chasing=false;}
  if(f.chasing){anyChase=true;if(!protectedPlayer&&sameHeight){nearest=Math.min(nearest,d);const e=threatEdges(px,pz,x,z,canvasYaw);threat=threat.map((v,i)=>Math.max(v,e[i]));}}
  f.cooldown=Math.max(0,(f.cooldown||0)-dt);
  const current=patrol[f.patrol%patrol.length];
  const target=f.chasing?[px,pz]:current;
  if(!f.chasing&&Math.hypot(current[0]-x,current[1]-z)<2.3)f.patrol=(f.patrol+1+f.index)%patrol.length;
  if(!protectedPlayer&&!f.attackTime&&sameHeight&&d<2.02&&f.cooldown<=0&&clearPath(x,z,px,pz,.08,0)){
   f.attackTime=.67;f.attackElapsed=0;f.didStrike=false;f.cooldown=diff.attackCooldown;
  }
  if(f.attackTime>0){
   f.attackElapsed+=dt;f.attackTime=Math.max(0,f.attackTime-dt);
   const progress=Math.min(1,f.attackElapsed/.67),lunge=Math.sin(Math.PI*progress);
   f.face.position.z=-lunge*.65;
   f.face.rotation.x=-lunge*.36;
   f.face.rotation.z=Math.sin(progress*Math.PI*2)*.12;
   if(f.swipe){
    f.swipe.visible=progress>.28&&progress<.77;
    f.swipe.rotation.z=-1.2+progress*2.8;
    f.swipe.material.opacity=Math.max(0,1-Math.abs(progress-.5)*3);
   }
   if(!f.didStrike&&f.attackElapsed>=.33){
    f.didStrike=true;damageHero(f);
   }
   if(f.attackTime===0){
    f.face.position.z=0;f.face.rotation.x=0;f.face.rotation.z=0;
    if(f.swipe)f.swipe.visible=false;
   }
  }else{
   const targetHouse=buildingAt(target[0],target[1]);
   let goal=target;
   if(currentHouse&&currentHouse!==targetHouse){
    const w=housePoint(currentHouse,0,4.85);goal=[w.x,w.z];
   }else if(targetHouse&&!currentHouse){
    const p=localHouse(targetHouse,x,z);
    const w=Math.abs(p.x)<.48&&p.z<5.25&&p.z>3.0?housePoint(targetHouse,0,2.45):housePoint(targetHouse,0,4.85);
    goal=[w.x,w.z];
   }
   f.pathTimer-=dt;
   const direct=clearFoePath(x,z,goal[0],goal[1],.52);
   if(direct){f.path=[];}else if(f.pathTimer<=0){
    f.path=findRoute(x,z,goal[0],goal[1]);f.pathTimer=f.chasing?.45:1.5;
   }
   while(f.path.length&&Math.hypot(f.path[0][0]-x,f.path[0][1]-z)<.16)f.path.shift();
   const to=direct?goal:(f.path[0]||[x,z]),dx=to[0]-x,dz=to[1]-z,len=Math.hypot(dx,dz);
   if(len>.08){
    const speed=f.chasing?Math.min(diff.max,diff.chase+state.stageElapsed/130):diff.patrol;
    const step=Math.min(len,speed*dt),stepx=dx/len*step,stepz=dz/len*step;
    if(canFoeWalk(x+stepx,z+stepz,.52)){f.group.position.x+=stepx;f.group.position.z+=stepz;}else {if(canFoeWalk(x+stepx,z,.52))f.group.position.x+=stepx;
    if(canFoeWalk(f.group.position.x,z+stepz,.52))f.group.position.z+=stepz;}
     if(Math.hypot(f.group.position.x-x,f.group.position.z-z)<.001){f.path=[];f.pathTimer=Math.min(f.pathTimer,.18);}
    const angle=Math.atan2(-stepx,-stepz);
    f.group.rotation.y+=Math.atan2(Math.sin(angle-f.group.rotation.y),Math.cos(angle-f.group.rotation.y))*Math.min(1,dt*8);
   }
  }
  playAnim(f,f.attackTime>0?'attack':'run');
  f.mixer?.update(dt*(f.chasing?1.13:.7));
 }
 state.chase=anyChase;setThreatEdges(protectedPlayer?[0,0,0,0]:threat);
 $('danger').classList.toggle('visible',!protectedPlayer&&nearest<9);
 $('danger').textContent=nearest<4.8?'WATCH OUT! MISCHIEF ELF':nearest<9?'A MISCHIEF ELF IS CLOSE':'';
 $('vignette').classList.toggle('hurt',state.hitTime>0);
}

 function step(mx,mz,heading,run,jump=false,interact=false){if(terminal)throw Error('Run ended');if(!Number.isInteger(mx)||!Number.isInteger(mz)||Math.abs(mx)>127||Math.abs(mz)>127||!Number.isInteger(heading)||heading<0||heading>65535||typeof run!=='boolean')throw Error('Invalid control');
 const dt=1/HZ,p=hero.group.position;canvasYaw=heading/65536*Math.PI*2;ticks++;state.elapsed=state.activeElapsed=ticks/HZ;state.stageElapsed=(ticks-stageStartTick)/HZ;state.time=Math.max(0,240-state.stageElapsed);
 if(state.invulnerable>0)state.invulnerable-=dt;if(state.hitTime>0)state.hitTime=Math.max(0,state.hitTime-dt);
 if(jump&&state.grounded){state.grounded=false;state.jumpVel=9.5}
 mx/=127;mz/=127;const m=Math.hypot(mx,mz),mag=Math.min(1,m),nx=m?mx/m:0,nz=m?mz/m:0,sprint=run&&state.stamina>5&&mag>.1;
 state.stamina=Math.max(0,Math.min(100,state.stamina+(sprint?-27:13)*dt));const speed=sprint?8.5:4.72,dx=(nx*Math.cos(canvasYaw)-nz*Math.sin(canvasYaw))*speed*mag*dt,dz=(-nx*Math.sin(canvasYaw)-nz*Math.cos(canvasYaw))*speed*mag*dt;
 if(!state.grounded){state.jumpVel-=19.5*dt;p.y+=state.jumpVel*dt}
 if(canWalk(p.x+dx,p.z,.38,p.y))p.x+=dx;if(canWalk(p.x,p.z+dz,.38,p.y))p.z+=dz;
 const surface=groundAt(p.x,p.z,p.y);if(state.jumpVel<=0&&p.y<=surface+.20){p.y=surface;state.jumpVel=0;state.grounded=true}else if(state.grounded&&p.y>surface+.20){state.grounded=false;state.jumpVel=0}
 state.jump=state.grounded?0:1;if(mag>.08){const angle=Math.atan2(-dx,-dz);hero.group.rotation.y+=Math.atan2(Math.sin(angle-hero.group.rotation.y),Math.cos(angle-hero.group.rotation.y))*Math.min(1,dt*10)}
 state.house=p.y>=3.75?null:buildingAt(p.x,p.z);placeCottage();state.near=nearGift();const beforeStage=state.stage;if(atSleigh()&&carriedCount())deliver();if(terminal||state.stage!==beforeStage)return;
 if(state.near&&(interact||Math.hypot(state.near.x-p.x,state.near.z-p.z)<1.22))collect(state.near);
 updateFoes(dt);
 }
 function result(){const objective=state.totalDepot+state.totalHouses,eligible=objective>0&&ticks>=25;return {score:eligible?state.score:0,objective,eligible,ticks,terminal:terminal||'ranked-cap',gifts:state.totalGifts,delivered:state.totalDepot,houses:state.totalHouses,stages:state.completedStages,lives:state.lives}}
 return {profile,layout,state,buildings,gifts,hero,foes,get ticks(){return ticks},get terminal(){return terminal},get edges(){return edges},get nearest(){return nearest},step,result};
}
