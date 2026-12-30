// Original, handcrafted 2.5D arcade illustration. The render adapter consumes
// the original world coordinates plus the sampled CC0 rig; no gameplay writes.
import {poses} from './arcade-rig-poses.mjs';
import * as THREE from 'three';
import {gaitCycles,gaitIndex,visualStride,visualDistance,visualPace,visualObstacleZ,groundedGaitCycles,groundedGaitIndex} from './gait.mjs?v=6';
const C={ink:'#233144',deep:'#314861',snow:'#e3f5ef',white:'#fff9e4',ice:'#b9dce1',shade:'#91beca',road:'#819fae',road2:'#92aeb9',edge:'#4b778d',pine:'#214d56',pine2:'#34746d',pine3:'#4d8d79',wood:'#7a4d42',wood2:'#b17950',gold:'#f3c76d',gold2:'#fff0ad',brick:'#b55452',red:'#a43f49'};
const R=Math.round,clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function rect(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(R(x),R(y),Math.max(1,R(w)),Math.max(1,R(h)));}
function poly(g,pts,color){g.fillStyle=color;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(R(x),R(y)):g.moveTo(R(x),R(y)));g.closePath();g.fill();}
function pixCanvas(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;const g=a.getContext('2d');g.imageSmoothingEnabled=false;return [a,g];}
// Integer step-line primitives keep the original illustrations on a pixel grid.
function line(g,a,b,width,color){let x=R(a[0]),y=R(a[1]),xx=R(b[0]),yy=R(b[1]);let dx=Math.abs(xx-x),sx=x<xx?1:-1,dy=-Math.abs(yy-y),sy=y<yy?1:-1,err=dx+dy;for(;;){rect(g,x-width/2,y-width/2,width,width,color);if(x===xx&&y===yy)break;const e=err*2;if(e>=dy){err+=dy;x+=sx}if(e<=dx){err+=dx;y+=sy}}}
function chain(g,pts,w,outer,inside){for(let i=1;i<pts.length;i++)line(g,pts[i-1],pts[i],w,outer);for(let i=1;i<pts.length;i++)line(g,pts[i-1],pts[i],w-2,inside);}
function shape(w,h,paint){const [a,g]=pixCanvas(w,h);paint(g);return a;}
const pine=shape(42,61,g=>{
 rect(g,18,49,7,10,C.ink);rect(g,20,50,4,8,C.wood2);
 for(const [top,half,bottom] of [[23,20,54],[12,16,43],[2,12,30]]){
  poly(g,[[21,top],[21+half,bottom-3],[21+half-3,bottom],[3,bottom],[21-half,bottom-3]],C.ink);
  poly(g,[[21,top+3],[21+half-3,bottom-4],[21-half+3,bottom-4]],C.pine);
  poly(g,[[21,top+4],[21,bottom-5],[21-half+5,bottom-5]],C.pine2);
  poly(g,[[21,top+2],[28,top+12],[26,top+14],[20,top+11],[15,top+17],[9,top+19]],C.snow);
  rect(g,19,top+7,3,4,C.white);rect(g,12,bottom-9,4,2,C.ice);rect(g,27,bottom-7,5,2,C.ice);
 }
});
const cottage=shape(68,59,g=>{
 poly(g,[[5,22],[33,7],[62,22],[62,51],[5,51]],C.ink);rect(g,8,24,51,26,'#8d5d49');
 rect(g,10,26,47,23,'#b98962');for(let y=29;y<49;y+=5)rect(g,9,y,49,1,'#92604a');
 rect(g,47,6,10,17,C.ink);rect(g,49,8,6,14,C.brick);rect(g,46,5,13,3,C.white);
 for(const x of [9,41]){rect(g,x,27,15,14,C.ink);rect(g,x+2,29,11,10,'#f9ce7e');rect(g,x+7,29,1,10,C.wood);rect(g,x+2,33,11,1,C.wood);rect(g,x-1,41,17,2,C.ice);}
 rect(g,26,33,15,17,C.ink);rect(g,28,35,11,15,'#3c6e6a');rect(g,35,41,2,2,C.gold);
 poly(g,[[1,23],[33,1],[66,23],[63,26],[33,9],[5,26]],C.ink);poly(g,[[4,22],[33,3],[63,22],[59,22],[33,8],[8,22]],C.snow);
 rect(g,30,4,5,2,C.white);rect(g,4,51,59,3,C.snow);rect(g,26,53,16,2,C.ice);
});
const lantern=shape(14,34,g=>{
 rect(g,6,11,3,21,C.ink);rect(g,4,30,7,2,C.edge);
 rect(g,2,4,11,10,C.ink);rect(g,4,6,7,6,C.gold);rect(g,5,6,3,4,C.gold2);rect(g,7,5,1,7,C.wood);
 rect(g,1,3,13,2,C.ink);rect(g,3,1,9,2,C.ice);rect(g,6,0,3,1,C.white);
});
const parcel=shape(24,25,g=>{
 poly(g,[[1,7],[13,1],[23,6],[23,19],[12,24],[1,18]],C.ink);
 poly(g,[[3,8],[13,3],[21,7],[11,12]],'#e0b16a');
 poly(g,[[3,9],[11,13],[11,22],[3,17]],'#b16f43');
 poly(g,[[12,13],[21,9],[21,18],[12,22]],'#97634a');
 poly(g,[[7,6],[10,4],[18,8],[15,10]],C.gold2);poly(g,[[15,11],[18,10],[18,20],[15,21]],C.gold);
 rect(g,4,13,4,3,C.white);rect(g,4,15,3,1,C.edge);
});
const snowman=shape(38,52,g=>{
 poly(g,[[13,25],[24,24],[31,30],[34,38],[31,46],[25,50],[11,50],[4,45],[3,37],[7,29]],C.ink);
 poly(g,[[12,28],[24,26],[29,31],[32,39],[28,46],[12,48],[6,43],[6,36]],C.snow);
 rect(g,8,33,3,8,C.white);rect(g,12,44,14,3,C.ice);rect(g,17,34,3,3,C.ink);rect(g,17,42,3,3,C.ink);
 line(g,[7,31],[0,25],2,C.wood);line(g,[30,31],[37,22],2,C.wood);
 poly(g,[[10,10],[25,10],[30,16],[30,24],[25,29],[12,29],[6,23],[6,16]],C.ink);
 poly(g,[[12,12],[24,12],[27,16],[27,24],[23,26],[12,26],[9,22],[9,16]],C.snow);
 rect(g,12,17,2,3,C.ink);rect(g,23,17,2,3,C.ink);poly(g,[[17,20],[27,22],[17,24]],'#e68e43');
 rect(g,8,26,22,5,C.red);rect(g,22,30,5,9,C.brick);rect(g,23,31,1,6,'#e79b79');
 rect(g,10,1,18,11,C.ink);rect(g,13,3,12,7,C.deep);rect(g,10,8,18,3,C.red);rect(g,5,11,28,4,C.ink);
});
const crate=shape(43,27,g=>{
 poly(g,[[1,6],[8,1],[40,1],[42,7],[42,25],[2,25]],C.ink);
 poly(g,[[3,7],[9,3],[39,3],[40,7]],'#b8dce0');rect(g,3,8,37,16,C.wood2);rect(g,5,10,33,11,'#a16848');
 for(let y=18;y>9;y-=4)rect(g,5,y,32,1,C.wood);
 rect(g,5,8,4,16,'#6b443b');rect(g,34,8,4,16,'#6b443b');line(g,[8,22],[35,9],3,'#d0a470');
 rect(g,2,4,38,4,C.snow);rect(g,8,4,17,2,C.white);rect(g,4,22,2,2,C.gold);rect(g,36,10,2,2,C.gold);
});
function archArt(){return shape(46,54,g=>{
 rect(g,2,4,7,48,C.ink);rect(g,37,4,7,48,C.ink);rect(g,4,6,3,44,C.wood2);rect(g,39,6,3,44,C.wood2);
 for(let y=15;y<47;y+=9){rect(g,3,y,5,2,C.edge);rect(g,38,y,5,2,C.edge);}
 rect(g,0,3,46,12,C.ink);rect(g,2,5,42,8,C.red);
 for(let x=4;x<42;x+=12)poly(g,[[x,5],[x+4,5],[x+1,13],[x-3,13]],C.gold2);
 rect(g,2,1,42,4,C.snow);rect(g,7,1,29,2,C.white);
 rect(g,0,49,11,4,C.ice);rect(g,35,49,11,4,C.ice);
})}
const arch=archArt();
const runnerCache=new Map();
// Retarget source limb coordinates to a hand-pixelled back-view character.
// Source x flips for the original backwards-facing camera; positive source z
// projects away from camera. The engine, not clip root motion, drives world jump.
function runnerSprite(pose,index,lean){
 const key=pose+index+lean;if(runnerCache.has(key))return runnerCache.get(key);
 const src=pose==='jump'?poses.Jump[index]:pose==='duck'?poses.Roll[index]:poses.Run[index];
 const duck=pose==='duck';const head=src.Head,base=pose==='jump'?Math.min(src.FootL[1],src.FootR[1]):0;
 const [a,g]=pixCanvas(48,56);
 const tilt=lean*2, bob=duck?0:clamp(R((head[1]-base-1.95)*4),-2,2), cy=duck?34:23-bob;
 const cx=24+tilt, cloth='#327d54',clothHi='#50a76d',clothLo='#226043',hat='#2b744d';
 const foot=(side)=>{let v=src['Foot'+side],k=src['LowerLeg'+side];let sign=side==='L'?-1:1;
   const y=duck?49:49-clamp(R((v[1]-base)*12),0,10)+clamp(R(-v[2]*3),-2,2);
   return [[cx+sign*5,cy+13],[cx+sign*(5+(duck?4:1)),duck?44:clamp(43-R((k[1]-base)*7-k[2]*2),37,45)],[cx+sign*(duck?9:6),y]];
 };
 const arm=side=>{const v=src['Fist'+side],e=src['LowerArm'+side],sign=side==='L'?-1:1;
  return [[cx+sign*8,cy+3],[cx+sign*(10+clamp(R(Math.abs(e[0])*4),1,3)),cy+clamp(R(12-(e[1]-base-1.1)*8-e[2]*2),4,13)],[cx+sign*(10+clamp(R(Math.abs(v[0])*6),1,5)),cy+clamp(R(14-(v[1]-base-1.1)*10-v[2]*2),-5,15)]];
 };
 for(const side of ['L','R'].sort((a,b)=>src['Foot'+b][2]-src['Foot'+a][2])){
   const p=foot(side);chain(g,p,7,C.ink,side==='L'?'#814249':'#a95551');const [x,y]=p[2];rect(g,x-4,y-1,8,5,C.ink);rect(g,x-3,y,6,3,'#3a4348');rect(g,x-3,y+1,5,1,'#68736a');rect(g,x-2,y-4,4,2,C.gold2);
 }
 for(const side of ['L','R']){const p=arm(side);chain(g,p,7,C.ink,clothLo);const [x,y]=p[2];rect(g,x-3,y-3,6,6,C.ink);rect(g,x-2,y-2,4,4,'#eeb288');rect(g,x-2,y-2,3,1,'#f9d6aa');}
 // Coat, belt, collar; layered shoulders cover limb joins.
 poly(g,[[cx-9,cy],[cx+9,cy],[cx+11,cy+10],[cx+9,cy+15],[cx-9,cy+15],[cx-11,cy+10]],C.ink);
 poly(g,[[cx-8,cy+2],[cx+7,cy+2],[cx+9,cy+10],[cx+8,cy+13],[cx-8,cy+13],[cx-9,cy+10]],cloth);
 rect(g,cx-7,cy+3,3,7,clothHi);rect(g,cx+5,cy+3,3,9,clothLo);rect(g,cx-8,cy+10,16,3,C.ink);rect(g,cx-7,cy+10,14,1,'#604943');rect(g,cx-2,cy+10,4,3,C.gold);
 rect(g,cx-8,cy-1,16,4,C.red);rect(g,cx-6,cy-1,11,1,'#e17b62');rect(g,cx+5,cy+2,4,6,C.red);
 // Ears, back of head, bent pointed hat. Crouch uses a lowered, rotated cap
 // silhouette and tucked legs rather than scaling down a standing picture.
 const hy=cy-(duck?7:11);rect(g,cx-10,hy+3,5,5,C.ink);rect(g,cx+6,hy+3,5,5,C.ink);
 rect(g,cx-9,hy+4,4,3,'#e9aa80');rect(g,cx+6,hy+4,4,3,'#e9aa80');
 poly(g,[[cx-6,hy+1],[cx+6,hy+1],[cx+7,hy+5],[cx+5,hy+10],[cx-4,hy+10],[cx-7,hy+6]],C.ink);poly(g,[[cx-5,hy+3],[cx+5,hy+3],[cx+5,hy+7],[cx+3,hy+9],[cx-4,hy+9]],'#754c3b');rect(g,cx-4,hy+4,3,3,'#a4784e');rect(g,cx-3,hy+7,2,2,'#8a5c3e');rect(g,cx+3,hy+5,2,3,'#956744');
 const top=duck?hy-4:hy-13;
 poly(g,[[cx-10,hy+3],[cx-8,hy-2],[cx-3,hy-5],[cx+1,top],[cx+5,top+1],[cx+9,hy-4],[cx+13,hy-3],[cx+13,hy],[cx+8,hy+3]],C.ink);
 poly(g,[[cx-8,hy+1],[cx-6,hy-2],[cx-1,hy-5],[cx+2,top+2],[cx+5,top+3],[cx+7,hy-3],[cx+11,hy-2],[cx+10,hy]],hat);
 rect(g,cx-6,hy-1,6,2,clothHi);rect(g,cx-8,hy+1,16,2,C.gold);rect(g,cx+11,hy-3,3,3,C.gold2);
 runnerCache.set(key,a);return a;
}
function scaled(g,s,center,bottom,w,h){g.drawImage(s,R(center-w/2),R(bottom-h),Math.max(1,R(w)),Math.max(1,R(h)));}
function blockSky(g,w,h,vx){
 const sky=h*.43;rect(g,0,0,w,h,'#86b9cf');
 ['#95c7d6','#a9d4dd','#c3e2e2'].forEach((c,i)=>rect(g,0,sky*(.28+i*.23),w,sky*.25,c));
 // Scattered stepped cloud silhouettes and independent mountain layers.
 for(let i=0;i<4;i++){let x=R((i*.27+.02)*w-vx*.05),y=R((i%2?.12:.06)*h);rect(g,x,y+2,w*.16,5,'#d2e9e8');rect(g,x+6,y,w*.09,5,'#d2e9e8');rect(g,x+10,y-3,w*.045,5,'#eaf4ec');}
 for(const [layer,palette] of [[0,['#7899b5','#bacdd8','#dce6e5']],[1,['#6688a0','#92b7c9','#d3e5e7']]]){
  const n=layer?5:6;
  for(let i=0;i<n;i++){const x=w*(i/(n-1))+(layer?0:w*.04)-vx*.12,base=sky+layer*13,wide=w*(layer?.26:.24),top=base-w*(.21+(i*7%4)*.05);poly(g,[[x-wide,base],[x,top],[x+wide,base]],palette[0]);poly(g,[[x,top],[x+wide,base],[x,base]],palette[1]);poly(g,[[x,top],[x+wide*.33,top+(base-top)*.34],[x+wide*.13,top+(base-top)*.27],[x+wide*.04,top+(base-top)*.36],[x-wide*.12,top+(base-top)*.26],[x-wide*.32,top+(base-top)*.34]],palette[2]);}
 }
}

function paintPremiumSky(g,w,h,vx,horizon){
 // A restrained sixteen-step arcade sky ramp, not a large flat blue stripe.
 rect(g,0,0,w,h,'#bcd7db');
 for(let i=0;i<16;i++){
  const a=i/15,rr=R(111+83*a),gg=R(155+58*a),bb=R(188+29*a);
  rect(g,0,Math.floor(i*horizon/16),w,Math.ceil(horizon/16)+2,'rgb('+rr+','+gg+','+bb+')');
 }
 const cloud=(x,y,s)=>{
  const pts=[[0,9],[4,9],[4,6],[9,6],[9,3],[16,3],[17,1],[24,1],[28,4],[34,4],[37,7],[42,7],[42,11],[1,11]];
  poly(g,pts.map(([a,b])=>[x+a*s,y+b*s]),'#b5d3d7');poly(g,pts.slice(0,-2).map(([a,b])=>[x+a*s,y+b*s]),'#e5eee5');
  rect(g,x+11*s,y+3*s,10*s,s,'#fff5dc');rect(g,x+4*s,y+8*s,32*s,2*s,'#d0e4df');
 };
 cloud(w*.08-vx*.3,h*.055,w/315);cloud(w*.55-vx*.3,h*.028,w/270);cloud(w*.32-vx*.3,h*.12,w/370);cloud(w*.85-vx*.3,h*.135,w/400);
 const ranges=[
   {color:'#88a6b9',shadow:'#819caf',snow:'#c0d7dc',base:horizon-2, peaks:[[-.12,.15],[.14,.25],[.34,.14],[.52,.22],[.71,.13],[.92,.28],[1.13,.16]]},
   {color:'#748a9d',shadow:'#647d94',snow:'#d3e1dc',base:horizon+11,peaks:[[-.12,.20],[.10,.30],[.33,.16],[.55,.30],[.76,.23],[1.05,.31]]}
 ];
 for(const layer of ranges){
  for(let i=0;i<layer.peaks.length;i++){
   const p=layer.peaks[i],x=p[0]*w-vx*.6,top=layer.base-p[1]*w,wi=w*.28;
   const ridge=[[x-wi,layer.base],[x-wi*.52,top+(layer.base-top)*.47],[x-wi*.25,top+(layer.base-top)*.29],[x,top],[x+wi*.2,top+(layer.base-top)*.22],[x+wi*.55,top+(layer.base-top)*.61],[x+wi,layer.base]];
   poly(g,ridge,layer.color);
   poly(g,[[x,top],[x+wi*.2,top+(layer.base-top)*.22],[x+wi*.55,top+(layer.base-top)*.61],[x+wi,layer.base],[x+wi*.05,layer.base]],layer.shadow);
   poly(g,[[x,top],[x+wi*.2,top+(layer.base-top)*.22],[x+wi*.38,top+(layer.base-top)*.40],[x+wi*.15,top+(layer.base-top)*.30],[x+wi*.02,top+(layer.base-top)*.38],[x-wi*.13,top+(layer.base-top)*.26],[x-wi*.25,top+(layer.base-top)*.29]],layer.snow);
  }
 }
}


function paintCountrysideSky(g,w,h,vx,horizon){
 rect(g,0,0,w,h,'#a9c1a4');
 for(let i=0;i<18;i++){
  const a=i/17,rr=R(106+98*a),gg=R(163+51*a),bb=R(189+13*a);
  rect(g,0,Math.floor(i*horizon/18),w,Math.ceil(horizon/18)+2,'rgb('+rr+','+gg+','+bb+')');
 }
 const cloud=(x,y,s)=>{
  const pts=[[0,9],[4,9],[4,6],[9,6],[9,3],[16,3],[17,1],[24,1],[28,4],[34,4],[37,7],[42,7],[42,11],[1,11]];
  poly(g,pts.map(([a,b])=>[x+a*s,y+b*s]),'#c5d9d5');poly(g,pts.slice(0,-2).map(([a,b])=>[x+a*s,y+b*s]),'#f3eee0');rect(g,x+11*s,y+3*s,10*s,s,'#fff7de');
 };
 cloud(w*.07-vx*.3,h*.06,w/305);cloud(w*.52-vx*.3,h*.025,w/255);cloud(w*.33-vx*.3,h*.13,w/350);cloud(w*.85-vx*.3,h*.115,w/400);
 // Rounded rolling hills with contour shading and hedgerow clusters instead of snowy peaks.
 const profile=(base,amplitude,phase,color)=>{
  let pts=[[0,base]];for(let x=-4;x<=w+4;x+=4){const y=base-amplitude*(.5+.32*Math.sin(x/w*8+phase)+.18*Math.sin(x/w*17+phase*.7));pts.push([x,y]);}
  pts.push([w+4,horizon+3],[0,horizon+3]);poly(g,pts,color);
 };
 profile(horizon-3,w*.22,1.2,'#8baaa0');profile(horizon+2,w*.18,3.3,'#7c9e83');profile(horizon+4,w*.13,6.8,'#779765');
 // Stable small golden-green meadow clusters at the foot of the hills.
 for(let i=0;i<22;i++){const x=(i*17%w),y=horizon-5-(i%4)*2;rect(g,x,y,2+(i%5),1,'#91aa74');}
}

const premiumNames=['run','jump','duck','pine0','pine1','pine2','cottage0','cottage1','cottage2','lantern','parcel','crate','snowman','arch'];
export async function loadPremiumArt(countryside=false,groundedCadence=false){
 const assets={};
 await Promise.all([...premiumNames,...(countryside?['shrub']:[])].map(async n=>{let img=new Image();img.src=new URL((countryside?'./countryside/':'./premium/')+n+'.png',import.meta.url).href;await img.decode();assets[n]=img;}));
 if(groundedCadence){let img=new Image();img.src=new URL('./paced/run.png',import.meta.url).href;await img.decode();assets.pacedRun=img;}
 await Promise.all(['coin','barrier','roadblock','gantry','manhole'].map(async n=>{let img=new Image();img.src=new URL('./course/'+n+'.png',import.meta.url).href;await img.decode();assets[n]=img;}));
 return assets;
}
export function createArcadeArt(worldCanvas,camera,premium=null,countryside=false,groundedCadence=false){
 const [screen,g]=pixCanvas(194,314);
 screen.id='dashArcadeArt';screen.setAttribute('aria-hidden','true');
 screen.style.cssText='position:absolute;pointer-events:none;image-rendering:pixelated;z-index:1;';
 worldCanvas.after(screen);let width=194,height=314;
 const v=new THREE.Vector3();
 function project(x,y,z){v.set(x,y,z).project(camera);return [(v.x+1)*width/2,(1-v.y)*height/2];}
 function resize(){
  const pixel=premium?1.5:2;width=Math.max(100,Math.round(worldCanvas.clientWidth/pixel));height=Math.max(100,Math.round(worldCanvas.clientHeight/pixel));screen.width=width;screen.height=height;g.imageSmoothingEnabled=false;
  Object.assign(screen.style,{left:worldCanvas.offsetLeft+'px',top:worldCanvas.offsetTop+'px',width:worldCanvas.clientWidth+'px',height:worldCanvas.clientHeight+'px'});
 }
 function render(run,player,trees,decos,lanes,playerZ){
  camera.updateMatrixWorld();const w=width,h=height;
  const travel=groundedCadence?visualDistance(run.distance):run.distance;
  const P=project(0,0,-130);const farY=P[1];
  if(countryside)paintCountrysideSky(g,w,h,camera.position.x,farY);else if(premium)paintPremiumSky(g,w,h,camera.position.x,farY);else blockSky(g,w,h,camera.position.x);
  rect(g,0,farY,w,h-farY,countryside?'#95ad79':premium?'#bcd4d6':C.ice);
  const ground=(x,z)=>project(x,0,z);
  const quad=(left,right,z0,z1,c)=>poly(g,[ground(left,z0),ground(right,z0),ground(right,z1),ground(left,z1)],c);
  // Road width, lane separators and near/far positioning match the existing
  // world rather than moving sprites down a screen at arbitrary speeds.
  quad(-5.5,5.5,-130,13.5,countryside?'#6f8d58':premium?'#7294a9':C.edge);quad(-4.8,4.8,-130,13.5,countryside?'#d1c4a1':premium?'#e8f0e5':C.snow);quad(-4.45,4.45,-130,13.5,countryside?'#b1a48c':premium?'#9bafaf':'#8ba6b0');
  const offset=travel%3;
  const row0=Math.floor(travel/3);
  for(let n=0;n<47;n++){
   const z=-126+n*3+offset;if(z>=13.5)break;const end=Math.min(z+2.67,13.5);
   // Deliberate broad, staggered cobbles, low contrast to avoid masking hazards.
   for(let k=0;k<9;k++){
    const a=-4.45+k+((row0+n)&1)*.5,b=Math.min(a+.91,4.45);
    const col=(countryside?['#bdb196','#b2a58d','#b9ad93','#b5a88e']:premium?['#a8bab6','#9fb2b3','#a4b6b4','#a0b2b2']:['#91acb6','#85a1ac','#8fa9b3','#8aa5ae'])[((k*13+(n-row0)*7)%4+4)%4];
    if(b>a&&a<4.45){
      quad(a,b,z,end,col);
      // Stone inset edge and a few restrained worn cobble highlights,
      // anchored to the row number, not regenerated each frame.
      if(premium&&z>-33){
       const l=a+.08,r=Math.min(b-.05,l+.50+((k+n-row0)%3+3)%3*.08);
       if(r>l)quad(l,r,z+.13,Math.min(z+.25,13.45),countryside?'#c7baa0':'#afbfba');
       if((k+n-row0)%5===0)quad(a+.18,Math.min(b,a+.35),z+1.2,Math.min(z+1.44,13.45),countryside?'#a0937c':'#8ea4a9');
      }
    }
   }
   for(const s of [-1,1]){
    const wiggle=((n-row0)*13%3)*.09;
    const edge=s*(4.49+wiggle);
    quad(edge-.11,edge+.11,z,end,countryside?'#e2d1ac':C.white);
    quad(s*5.5-.15,s*5.5+.15,z+1,Math.min(z+2.2,13.5),countryside?'#7f965e':C.shade);
   }
  }
  const off=travel%7;
  for(let z=-126+off;z<13.5;z+=7)for(const x of [-1.5,1.5])quad(x-.045,x+.045,z,Math.min(z+1.65,13.5),countryside?'#d6c7a2':'#b8cdd0');
  // Subtle snow clumps and packed-snow surface marks, fixed in world coordinates.
  for(let k=0;k<34;k++){let z=-124+k*4.1+travel%4.1;if(z>13)continue;for(const s of [-1,1]){
    let [x,y]=ground(s*(5.6+(k*17%9)*.52),z);let sz=clamp(R(Math.abs(ground(1,z)[0]-ground(0,z)[0])*.65),1,14);
    if(countryside){rect(g,x,y,sz,Math.max(1,sz*.22),'#82a062');if(sz>3){rect(g,x+2,y-1,sz*.65,1,'#afc288');if(k%4===0){rect(g,x+1,y-2,1,1,'#e8c56f');rect(g,x+4,y-1,1,1,'#f1d88d');}}}else{rect(g,x,y,sz,Math.max(1,sz*.22),'#d7e9e6');if(sz>4)rect(g,x+2,y-1,sz*.65,1,C.white);}
  }}
  const items=[];
  if(groundedCadence){
   // Scenery is entirely decorative: fixed natural spacing in visual units,
   // with deterministic world-relative movement. Do not squeeze 160 metres
   // of old artwork into 70; that would create artificial tree/lantern clutter.
   const wrap=(z,period=168)=>((z+travel+144)%period+period)%period-144;
   for(let i=0;i<40;i++){
    const side=i%2?1:-1,n=Math.floor(i/2),z=wrap(-140+n*8.4+(side===1?2.7:0));
    items.push({x:side*(6.65+((i*7)%5)*.35),z,kind:'pine',s:.86+(i%4)*.11,variant:i%3});
   }
   for(let i=0;i<12;i++){
    const side=i%2?1:-1,n=Math.floor(i/2);items.push({x:side*(13+(i%3)*2.2),z:wrap(-136+n*28+(side===1?11:0)),kind:'cottage',variant:i%3});
   }
   for(let i=0;i<28;i++){
    const side=i%2?1:-1,n=Math.floor(i/2);items.push({x:side*5.25,z:wrap(-140+n*12),kind:'lantern'});
   }
   for(let i=0;i<24;i++){
    const side=i%2?1:-1,n=Math.floor(i/2);items.push({x:side*(6+(i%4)*.45),z:wrap(-138+n*14+(side===1?5:0)),kind:'shrub'});
   }
  }else{
   for(let i=0;i<trees.length;i++){const t=trees[i];if(premium&&i%7===4)continue;items.push({x:t.position.x+(premium?(i%3-1)*.6:0),z:t.position.z,kind:'pine',s:t.scale.x,variant:i%3});}
   if(countryside){for(let i=0;i<22;i++){const z=-122+i*7.2+run.distance%7.2;if(z<12)items.push({x:(i%2?1:-1)*(6.0+(i%4)*.45),z,kind:'shrub'});}}
   for(let i=0;i<decos.length;i++){const d=decos[i];if(premium&&i>=12&&Math.floor((i-12)/2)%2===1)continue;items.push({x:d.position.x,z:d.position.z,kind:i<12?'cottage':'lantern',variant:i%3});}
  }
  // Preserve exact collision plane at playerZ, x lane and y height. Only
  // longitudinal perspective changes; original obstacle width/height remains.
  for(const ob of run.objects)items.push({x:lanes[ob.lane],z:groundedCadence?visualObstacleZ(ob.z,playerZ):ob.z,kind:ob.kind,y:ob.height||0});
  if(run.fallVisual!==undefined){const h=items.find(o=>o.kind==='manhole'&&o.x===lanes[run.crashLane]&&Math.abs(o.z-playerZ)<2);if(h)h.z=playerZ;else items.push({x:lanes[run.crashLane],z:playerZ,kind:'manhole',y:0});}
  items.push({x:player.position.x,z:playerZ,kind:'runner',y:run.fallVisual!==undefined?-3.7*run.fallVisual:run.jumpY});
  items.sort((a,b)=>a.z-b.z);
  for(const item of items){
   const {x,z,kind}=item;if(z>12||z<-145)continue;const y=item.y||0,at=project(x,y,z),base=ground(x,z);
   const unit=Math.abs(project(x+1,0,z)[0]-base[0]);if(unit<.8||at[0]<-100||at[0]>w+100)continue;
   const scaleH=wh=>Math.abs(project(x,y+wh,z)[1]-at[1]);
   if(kind==='runner'){
    const falling=run.fallVisual!==undefined;
    if(falling){g.save();g.beginPath();g.rect(0,0,w,base[1]+2);g.clip();}
    const pose=run.jumpY>0?'jump':run.slide>.01?'duck':'run';
    const index=pose==='run'?(countryside?(groundedCadence?groundedGaitIndex(run.distance,16):gaitIndex(run.distance,16)):Math.floor(run.seconds*(7+Math.min(4,run.speed/9)))%8):pose==='jump'?clamp(Math.round((10.8-run.jumpV)/21.6*6),0,6):run.slideHeldTime<.085?1:2;
    const lean=clamp(Math.round((lanes[run.lane]-player.position.x)*.7),-1,1);
    worldCanvas.dataset.arcadeSpritePose=pose+':'+index+':'+lean;
    if(countryside){worldCanvas.dataset.gaitCycles=(groundedCadence?groundedGaitCycles(run.distance):gaitCycles(run.distance)).toFixed(5);worldCanvas.dataset.visualStride=visualStride(run.speed).toFixed(3);worldCanvas.dataset.gaitSpeed=(groundedCadence?visualPace(run.speed):run.speed).toFixed(3);worldCanvas.dataset.visualDistance=travel.toFixed(3);worldCanvas.dataset.engineSpeed=run.speed.toFixed(3);}
    // Flat, small world shadow beneath the player independently of air height.
    const sw=unit*(1.43-run.jumpY*.22),sh=Math.max(1,unit*.21);if(!falling)poly(g,[[base[0]-sw/2,base[1]],[base[0]-sw*.28,base[1]-sh],[base[0]+sw*.3,base[1]-sh],[base[0]+sw/2,base[1]],[base[0]+sw*.28,base[1]+sh],[base[0]-sw*.28,base[1]+sh]],countryside?'#837a68':C.edge);
    // Sprite's fixed transparent 48x56 anchor corresponds to game ground.
    const hh=scaleH(3.0)*1.03;
    if(premium){
      if(groundedCadence&&pose==='run'&&premium.pacedRun){
        const aw=hh*72/72,ah=hh*80/72,left=at[0]-aw/2,top=at[1]-hh+hh*.015;
        // Pure rear projection: no lateral contact offsets independent of
        // the rendered sprite. Ground shadow remains anchored to the player.
        g.drawImage(premium.pacedRun,index*72,(lean+1)*80,72,80,R(left),R(top),R(aw),R(ah));
      }else{
        const ix=pose==='duck'?index-1:index,sy=(lean+1)*72;
        const aw=hh*64/72, ah=hh;g.drawImage(premium[pose],ix*64,sy,64,72,R(at[0]-aw/2),R(at[1]-ah+ah*.04),R(aw),R(ah));
      }
    }else scaled(g,runnerSprite(pose,index,lean),at[0],at[1]+hh*.09,hh*48/56,hh);
    if(falling)g.restore();
   }else if(kind==='gift'){
    const hh=scaleH(.95);scaled(g,premium?.coin||parcel,at[0],at[1]-unit*.18,hh*.82,hh);
    // A clear collectible glint rather than making every object glow.
    const glint=Math.floor(run.seconds*4+z)%5;if(glint===0&&hh>8){rect(g,at[0]+hh*.33,at[1]-hh*.95,1,3,C.gold2);rect(g,at[0]+hh*.33-1,at[1]-hh*.95+1,3,1,C.gold2);}
   }else if(kind==='crate'){const hh=scaleH(1.2);scaled(g,premium?.barrier||crate,at[0],at[1],unit*2.2,hh);}
   else if(kind==='snowman'){const hh=scaleH(2.85);scaled(g,premium?.roadblock||snowman,at[0],at[1],unit*1.9,hh);}
   else if(kind==='arch'){const hh=scaleH(2.5);scaled(g,premium?.gantry||arch,at[0],at[1],unit*2.85,hh);}
   else if(kind==='manhole'){const ww=unit*2.25,hh=Math.max(3,Math.abs(ground(x,z+.8)[1]-ground(x,z-.8)[1]));if(premium?.manhole)g.drawImage(premium.manhole,R(base[0]-ww/2),R(base[1]-hh/2),R(ww),R(hh));else{g.fillStyle='#151720';g.beginPath();g.ellipse(base[0],base[1],ww/2,hh/2,0,0,Math.PI*2);g.fill();}}
   else if(kind==='pine'){const hh=scaleH(5.1*(item.s||1));scaled(g,premium?.['pine'+item.variant]||pine,at[0],at[1],hh*42/61,hh);}
   else if(kind==='lantern'){const hh=scaleH(2.5);scaled(g,premium?.lantern||lantern,at[0],at[1],hh*14/34,hh);}
   else if(kind==='cottage'){const hh=scaleH(5.7);scaled(g,premium?.['cottage'+item.variant]||cottage,at[0],at[1],hh*68/59,hh);}
   else if(kind==='shrub'){const hh=scaleH(.98);scaled(g,premium.shrub,at[0],at[1],hh*1.62,hh);}
  }
 }
 resize();return {resize,render};
}
