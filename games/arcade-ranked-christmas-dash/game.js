import * as THREE from 'three';
import {GLTFLoader} from 'https://cdn.jsdelivr.net/npm/three@0.166.1/examples/jsm/loaders/GLTFLoader.js';
import {FBXLoader} from 'https://cdn.jsdelivr.net/npm/three@0.166.1/examples/jsm/loaders/FBXLoader.js';
import {loadThreeAsset} from '../shared/asset-pool/gamebox-asset-pool.js';
import {LANES, PLAYER_Z, createRun as legacyCreateRun, startRun, advance as legacyAdvance, steer, jump, duck, releaseDuck, togglePause} from '../christmas-dash/engine.mjs?v=9';
import {createRun as courseCreateRun,advance as courseAdvance} from './engine-v3.mjs';
import {createDashAudio} from './audio.mjs?v=global1';
import {createArcadeArt,loadPremiumArt} from './arcade-art.mjs?v=8';

const $ = id => document.getElementById(id);
const canvas = $('world'), startBtn = $('startBtn');
// Render-only review scale: 1 original, 2 retro (candidate), 3 stronger retro.
// The camera and deterministic game simulation always use the CSS viewport.
const pixelArtMode=new URLSearchParams(location.search).get('arcadeArt')!=='0';
const artChoice=new URLSearchParams(location.search).get('arcadeArt');
const premiumMode=pixelArtMode&&artChoice!=='3';
const countrysideMode=premiumMode&&artChoice!=='4';
const groundedCadence=countrysideMode&&artChoice!=='5';
let arcadeArt,premiumAssets;
const requestedVisualScale=Number(new URLSearchParams(location.search).get('retroPixels'));
const retroVisualScale=[1,2,3].includes(requestedVisualScale)?requestedVisualScale:2;
canvas.dataset.retroPixels=String(retroVisualScale);
let best=0,challenge=null,actions=[],commands=[],controls='',tick=0,accumulator=0,lastSteer=-999,lastJump=-999,lastDuck=-999,pendingInputs=[],ended=false,rankedPrefixSent=false,rankedStats=null,savedResume=null,restoring=false,checkpointAt=0;
const STEP=1/60,MAX_TICKS=432000,LEGACY_TICKS=7200,CONTROL_ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',COMMANDS=['left','right','jump','duckDown','duckUp','duckTap'];
const course=()=>challenge?.version==='dash-endurance-replay-v3';
const endurance=()=>['dash-endurance-replay-v2','dash-endurance-replay-v3'].includes(challenge?.version);
const createRun=random=>course()?courseCreateRun(random):legacyCreateRun(random);
const advance=(run,dt)=>run.courseVersion===3?courseAdvance(run,dt):legacyAdvance(run,dt);
function packCommands(ops){if(!ops.length)return CONTROL_ALPHABET[0];const i=COMMANDS.indexOf(ops[0]);if(ops.length===1)return CONTROL_ALPHABET[1+i];const j=COMMANDS.indexOf(ops[1]);return CONTROL_ALPHABET[7+i*5+j-(j>i?1:0)];}
function replayTrace(){return endurance()?{ticks:Math.min(tick,MAX_TICKS),controls}:{ticks:tick,actions};}
function rankedPrefix(){if(rankedPrefixSent)return;rankedPrefixSent=true;rankedStats={score:currentRun.score,distance:Math.floor(currentRun.distance),gifts:currentRun.gifts};parent.postMessage({type:'elf-arcade-ranked-prefix',game:'christmas-dash',trace:replayTrace()},'*');showToast('RANKED SCORE LIMIT REACHED · KEEP PLAYING');}
function publishCheckpoint(){if(endurance()&&challenge&&!rankedPrefixSent&&!ended&&!restoring&&currentRun.status!=='ready')parent.postMessage({type:'elf-arcade-run-checkpoint',game:'christmas-dash',checkpoint:{version:1,seed:challenge.seed,trace:replayTrace(),pending:[...commands]}},'*');}
function decodeCommands(c){const n=CONTROL_ALPHABET.indexOf(c);if(n<0||n>36)throw Error('invalid control');if(!n)return [];if(n<=6)return [COMMANDS[n-1]];const i=Math.floor((n-7)/5),j=(n-7)%5;return [COMMANDS[i],COMMANDS[j>=i?j+1:j]];}
function restoreCommand(op){if(!COMMANDS.includes(op))throw Error('invalid action');if(op==='left'||op==='right'){if(tick-lastSteer<4)throw Error('steer frequency');lastSteer=tick;steer(currentRun,op==='left'?-1:1);}if(op==='jump'){if(tick-lastJump<2)throw Error('jump frequency');lastJump=tick;jump(currentRun);}if(op==='duckDown'||op==='duckTap'){if(tick-lastDuck<2)throw Error('duck frequency');lastDuck=tick;duck(currentRun,op==='duckDown');}if(op==='duckUp')releaseDuck(currentRun);}
function tryRestore(){if(loaded&&savedResume&&challenge&&currentRun.status==='ready'){const saved=savedResume;savedResume=null;void begin(saved);}}
window.addEventListener('message',e=>{if(e.source!==parent||e.data?.game!=='christmas-dash')return;const d=e.data;if(d.type==='elf-arcade-resume-checkpoint'&&currentRun.status==='ready'){savedResume=d.checkpoint;tryRestore();}if(d.type==='elf-arcade-checkpoint-flush'){publishCheckpoint();parent.postMessage({type:'elf-arcade-checkpoint-ack',game:'christmas-dash',token:d.token},'*');}});
window.addEventListener('pagehide',publishCheckpoint);
function seeded(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;}}
window.addEventListener('message',e=>{const c=e.data?.challenge;if(e.source!==parent||e.data?.type!=='elf-arcade-init'||e.data.game!=='christmas-dash'||!['christmas-dash-replay-v1','dash-endurance-replay-v2','dash-endurance-replay-v3'].includes(c?.version)||(['dash-endurance-replay-v2','dash-endurance-replay-v3'].includes(c.version)&&(c.tick_hz!==60||c.max_ticks!==MAX_TICKS||c.rules!=='endurance-v2'))||!Number.isSafeInteger(c.seed)||c.seed<0||c.seed>0xffffffff)return;if(currentRun.status!=='ready')return;challenge=c;savedResume=e.data.checkpoint||null;if(loaded){startBtn.disabled=false;startBtn.textContent='START RUNNING';tryRestore();}});
$('startBest').textContent = (window.elfArcadeDisplayPoints?.(best)??(best)).toLocaleString('en-GB');

let renderer, scene, camera, clock, player, elfModel, mixer, currentRun = legacyCreateRun();
const audio = createDashAudio({disabled:new URLSearchParams(location.search).get('elfDemo')==='1'});
function eaMusicSync(){const api=window.ElfArcadeSound;if(!api)return;const active=currentRun.status==='running'&&!ended&&!eaHelpOwned&&!restoring,threat=Math.max(0,Math.min(1,Math.floor(currentRun.distance/250)/10));api.musicUpdate({active,threat});}
let loaded = false, lastUi = 0, toastTimeout = 0;
const visuals = new Map(), snowTrees = [], groundStripes = [], decorations = [];
let snowField;
const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({color, roughness:0.78, metalness:0, ...opts});
const M = {
  snow:mat('#f1fbf8'), snowBlue:mat('#d7ebec'), icy:mat('#b8e9ef', {roughness:.24}),
  path:mat('#9cbdca'), pale:mat('#eaf8f6'),
  red:mat('#dd4047'), darkRed:mat('#942c3e'), mint:mat('#13766a'), pine:mat('#196352'),
  green:mat('#238876'), gold:mat('#ffcd62',{metalness:.12,roughness:.36}),
  ribbon:mat('#fff2ce'), wood:mat('#825246'), night:mat('#225269'),
  window:mat('#ffe79a',{emissive:'#f8ad3c',emissiveIntensity:.65}), white:mat('#ffffff'),parcelHalo:mat('#ffdb77',{emissive:'#e7aa24',emissiveIntensity:.6,transparent:true,opacity:.85})
};
const geo = {
  box: new THREE.BoxGeometry(1,1,1),
  sphere: new THREE.SphereGeometry(1,12,9),
  cone: new THREE.ConeGeometry(1,1,8),
  cylinder: new THREE.CylinderGeometry(1,1,1,10),
  torus: new THREE.TorusGeometry(.3,.07,7,18), parcelHalo:new THREE.RingGeometry(.65,.76,22)
};
function mesh(g,m,x=0,y=0,z=0, scale=1, parent=scene) {
  const o = new THREE.Mesh(g,m); o.position.set(x,y,z);
  if (Array.isArray(scale)) o.scale.set(...scale); else o.scale.setScalar(scale);
  o.castShadow=true; o.receiveShadow=true; parent.add(o);return o;
}
function box(parent,m,x,y,z,sx,sy,sz) {return mesh(geo.box,m,x,y,z,[sx,sy,sz],parent);}
function ball(parent,m,x,y,z,r=1) {return mesh(geo.sphere,m,x,y,z,r,parent);}
function cone(parent,m,x,y,z,r,h) {return mesh(geo.cone,m,x,y,z,[r,h,r],parent);}
function setup() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color('#9ad4ee');
  scene.fog = new THREE.FogExp2('#b9e1ef', .012);
  renderer = new THREE.WebGLRenderer({canvas,antialias:retroVisualScale===1,powerPreference:'high-performance'});
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.30;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(retroVisualScale===1?Math.min(window.devicePixelRatio || 1,1.7):1);
  clock = new THREE.Clock();
  camera = new THREE.PerspectiveCamera(63,1,.1,240);
  scene.add(new THREE.HemisphereLight('#d9f5ff','#9dbfa9',2.15));
  const sun = new THREE.DirectionalLight('#fff0d2',2.3);
  sun.position.set(-10,22,-22);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  sun.shadow.camera.left=-28;sun.shadow.camera.right=28;sun.shadow.camera.top=34;sun.shadow.camera.bottom=-34;
  sun.shadow.camera.near=1;sun.shadow.camera.far=100;
  sun.shadow.bias=-.0006;scene.add(sun);
  const ground=mesh(new THREE.PlaneGeometry(160,320),M.snow,0,-.14,-30,1);
  ground.rotation.x=-Math.PI/2;ground.castShadow=false;
  const path = mesh(new THREE.PlaneGeometry(9.35,310),M.path,0,-.105,-30,1);
  path.rotation.x=-Math.PI/2;path.castShadow=false;
  for(let i=0;i<40;i++)for(const x of [-1.5,1.5]){
    const stripe=mesh(new THREE.PlaneGeometry(.075,1.8),M.white,x,-.091,-105+i*7,1);
    stripe.rotation.x=-Math.PI/2;stripe.castShadow=false;groundStripes.push(stripe);
  }
  // Snow banks give the road a rounded, readable silhouette at mobile scale.
  for(const x of [-4.8,4.8]){
    const bank = mesh(new THREE.CylinderGeometry(.6,.6,310,10),M.snowBlue,x,-.12,-30);
    bank.rotation.x=Math.PI/2;
  }
  // Coloured mountain forms, distant buildings and warm lanterns create depth.
  for(let i=0;i<18;i++){
    const x=(i%2?1:-1)*(28+i%5*6), z=-155+Math.floor(i/2)*18;
    cone(scene,i%3?M.snowBlue:M.pale,x,7,z,12,18+i%4*5);
  }
  for(let i=0;i<12;i++){
    const z=-115+i*14;
    const side=i%2?1:-1;
    const cottage=makeCottage(i);
    cottage.position.set(side*(13+(i%3)*3),0,z);
    cottage.rotation.y=side*.14;scene.add(cottage);
    decorations.push(cottage);
  }
  for(let i=0;i<44;i++){
    const tree=makePine();
    const side=i%2?1:-1;
    tree.position.set(side*(6.5+(i*7%5)*.42),0,-129+i*3.7);
    tree.rotation.y=(i*1.9)%6;
    tree.scale.setScalar(.8+(i%4)*.14);
    tree.userData.side=side;snowTrees.push(tree);scene.add(tree);
  }
  for(let i=0;i<30;i++){
    const z=-115+i*4.8;
    for(let side of [-1,1]){
      const post=makeCandyPost();
      post.position.set(side*5.2,0,z);
      scene.add(post);decorations.push(post);
    }
  }
  const snowPositions = new Float32Array(260*3);
  for(let i=0;i<260;i++){const n=i*3;snowPositions[n]=(Math.random()-.5)*48;snowPositions[n+1]=Math.random()*23;snowPositions[n+2]=-150+Math.random()*180;}
  const snowGeo=new THREE.BufferGeometry();snowGeo.setAttribute('position',new THREE.BufferAttribute(snowPositions,3));
  snowField=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:'#ffffff',size:.17,opacity:.85,transparent:true,depthWrite:false}));
  snowField.frustumCulled=false;scene.add(snowField);
  player=new THREE.Group();player.position.set(0,0,PLAYER_Z);scene.add(player);
  elfModel=makeFallbackElf();player.add(elfModel);
  if(pixelArtMode)arcadeArt=createArcadeArt(canvas,camera,premiumAssets,countrysideMode,groundedCadence);
  resize();
  window.addEventListener('resize',resize);
}
function makePine() {
  const g=new THREE.Group();
  mesh(geo.cylinder,M.wood,0,1.15,0,[.2,2.3,.2],g);
  for(let j=0;j<3;j++)cone(g,j%2?M.green:M.pine,0,2.1+j*.8,0,1.5-j*.21,2.8-j*.25);
  for(let j=0;j<3;j++)cone(g,M.pale,0,2.43+j*.8,0,1.15-j*.15,.34);
  return g;
}
function makeCottage(i=0){
  const g=new THREE.Group(),wall=[M.wood,M.mint,M.snowBlue,M.darkRed][i%4];
  box(g,wall,0,1.6,0,4.5,3.2,3.5);
  // Coherent pitched roof, snow cap and chimney; decoration only.
  const slope=Math.atan2(1.45,2.4),roofLength=Math.hypot(1.45,2.4);
  for(const side of [-1,1]){
   const panel=box(g,M.night,side*1.15,3.88,0,roofLength,.18,3.82);panel.rotation.z=-side*slope;
   const snow=box(g,M.pale,side*1.15,4.00,0,roofLength,.16,3.90);snow.rotation.z=-side*slope;
  }
  box(g,M.wood,0,.93,1.79,1.15,1.85,.15);
  for(const x of [-1.4,1.4]){
    box(g,M.window,x,2,1.81,.85,.85,.11);
    box(g,M.ribbon,x,2,1.89,.08,.85,.08);
    box(g,M.ribbon,x,2,1.89,.85,.08,.08);
  }
  box(g,M.wood,1.3,4.65,-.8,.48,1.12,.48);box(g,M.pale,1.3,5.25,-.8,.63,.14,.63);
  return g;
}
function makeCandyPost(){
  const g=new THREE.Group();
  mesh(geo.cylinder,M.night,0,1,0,[.10,2,.10],g);
  box(g,M.wood,0,.14,0,.23,.25,.23);
  box(g,M.window,0,2.13,0,.32,.39,.32);
  box(g,M.night,0,2.36,0,.42,.11,.42);
  return g;
}
function makeFallbackElf(){
  const g=new THREE.Group();
  box(g,M.red,0,1.55,0,1,.96,.53);
  cone(g,M.pine,0,2.65,0,.45,.95);
  ball(g,mat('#ffc99a'),0,2.25,.05,.38);
  cone(g,M.pine,-.32,.39,.02,.22,.72);
  cone(g,M.pine,.32,.39,.02,.22,.72);
  box(g,M.darkRed,-.23,1.09,0,.3,.68,.3);
  box(g,M.darkRed,.23,1.09,0,.3,.68,.3);
  box(g,M.green,-.72,1.6,0,.3,.73,.3);
  box(g,M.green,.72,1.6,0,.3,.73,.3);
  return g;
}
function makeGift(lane,elevated=false){
 const g=new THREE.Group();
 // A sealed delivery parcel, no bow or festive wrapping.
 box(g,M.wood,0,.85,0,.89,.89,.89);
 box(g,M.gold,0,1.32,0,.94,.13,.94);
 box(g,M.ribbon,-.15,1.39,0,.19,.02,.91);
 box(g,M.ribbon,-.15,.85,.452,.19,.89,.018);
 box(g,M.pale,.20,.86,.46,.31,.24,.022);
 const halo=mesh(geo.parcelHalo,M.parcelHalo,0,.08,0,1,g);
 halo.rotation.x=-Math.PI/2;if(elevated)halo.position.y=.48;g.userData.spin=true;return g;
}
function makeCrate(){
  const g=new THREE.Group();
  box(g,M.wood,0,.58,0,1.9,1.12,1.12);
  for(const x of [-.65,.65])box(g,M.gold,x,.62,.59,.18,.86,.05);
  box(g,M.pale,0,1.15,0,2.05,.18,1.22);
  return g;
}
function makeSnowman(){
  const g=new THREE.Group();
  ball(g,M.pale,0,.83,0,.85);ball(g,M.white,0,1.9,0,.59);
  for(let i=0;i<3;i++)ball(g,M.night,0,.66+i*.33,.77,.075);
  ball(g,M.night,-.19,2.04,.48,.07);ball(g,M.night,.19,2.04,.48,.07);
  cone(g,M.gold,0,1.93,.61,.12,.39).rotation.x=Math.PI/2;
  box(g,M.red,0,1.5,.1,1.3,.17,.2);
  const hat=mesh(geo.cylinder,M.night,0,2.62,0,[.4,.63,.4],g);
  box(g,M.night,0,2.32,0,1.08,.12,1.06);
  return g;
}
function makeArch(){
 const g=new THREE.Group();
 for(const x of [-.86,.86])box(g,M.night,x,1.46,0,.19,2.92,.35);
 box(g,M.wood,0,2.67,0,1.9,.38,.36);
 for(let i=-2;i<=2;i++)box(g,M.pale,i*.36,2.68,.2,.13,.4,.07);
 return g;
}
function makeVisual(o) {
  const hole=()=>{const g=new THREE.Group();const ring=new THREE.Mesh(new THREE.RingGeometry(.72,1.05,24),M.night);ring.rotation.x=-Math.PI/2;ring.position.y=.025;g.add(ring);const disk=new THREE.Mesh(new THREE.CircleGeometry(.73,24),mat('#18181d'));disk.rotation.x=-Math.PI/2;disk.position.y=.021;g.add(disk);return g;};
  const g = o.kind==='manhole'?hole():o.kind==='gift'?makeGift(o.lane,(o.height||0)>0):o.kind==='crate'?makeCrate():o.kind==='snowman'?makeSnowman():makeArch();
  g.position.set(LANES[o.lane],o.height||0,o.z);scene.add(g);visuals.set(o.id,g);
}
function clearVisuals(){for(const obj of visuals.values())scene.remove(obj);visuals.clear();}
function resize(){
  const w=canvas.clientWidth||window.innerWidth,h=canvas.clientHeight||window.innerHeight;
  renderer.setSize(Math.max(1,Math.round(w/retroVisualScale)),Math.max(1,Math.round(h/retroVisualScale)),false);
  camera.aspect=w/h;camera.fov=w<h?61:53;camera.updateProjectionMatrix();
  camera.position.set(0,w<h?7.2:7.6,w<h?17.2:17.5);
  camera.lookAt(0,0,-5);
  arcadeArt?.resize();
}
function getScore(){const raw=rankedStats?.score??currentRun.score;return (window.elfArcadeDisplayPoints?.(raw)??raw).toLocaleString('en-GB');}
function refreshHUD(){
  $('score').textContent=String(getScore());
  $('gifts').textContent=currentRun.gifts;
  const metres=Math.floor(currentRun.distance);
  $('distance').textContent=String(metres);
}
function showToast(message){
  const t=$('toast');t.textContent=message;t.classList.add('show');
  window.clearTimeout(toastTimeout);toastTimeout=window.setTimeout(()=>t.classList.remove('show'),590);
}
function showOverlay(id) {
  for(const name of ['startOverlay','overOverlay','pauseOverlay'])$(name).classList.toggle('shown',name===id);
}
async function begin(saved=null){
  if(!loaded||!challenge||ended||currentRun.status!=='ready')return;
  tick=0;actions=[];commands=[];pendingInputs=[];controls='';rankedStats=null;rankedPrefixSent=false;accumulator=0;lastSteer=lastJump=lastDuck=-999;
  currentRun=createRun(seeded(challenge.seed));clearVisuals();startRun(currentRun);
  if(saved?.version===1&&saved.seed===challenge.seed&&endurance()){
    const tr=saved.trace;restoring=true;
    try{if(!Number.isInteger(tr?.ticks)||tr.ticks<0||tr.ticks>MAX_TICKS||typeof tr.controls!=='string'||tr.controls.length!==tr.ticks)throw Error('invalid checkpoint');
      for(tick=0;tick<tr.ticks;tick++){if(currentRun.status!=='running')throw Error('postterminal checkpoint');for(const op of decodeCommands(tr.controls[tick]))restoreCommand(op);advance(currentRun,STEP);if(tick%600===599)await new Promise(r=>setTimeout(r,0));}
      controls=tr.controls;const pending=saved.pending??[];if(!Array.isArray(pending)||pending.length>2||new Set(pending).size!==pending.length||(currentRun.status!=='running'&&pending.length))throw Error('invalid pending');for(const op of pending)restoreCommand(op);commands=[...pending];
    }catch{currentRun=createRun(seeded(challenge.seed));startRun(currentRun);tick=0;controls='';commands=[];lastSteer=lastJump=lastDuck=-999;}
    finally{restoring=false;}
  }
  mixer?.stopAllAction();
  if(elfModel.userData.runnerClip&&mixer) mixer.clipAction(elfModel.userData.runnerClip).play();
  showOverlay(null);refreshHUD();clock.getDelta();audio.start(true);if(!saved)audio.play('start');eaMusicSync();publishCheckpoint();if(currentRun.status==='over')endRun();else if(tick===MAX_TICKS)rankedPrefix();
}
function endRun(){
  if(ended)return;publishCheckpoint();ended=true;const previous=best,newBest=false;
  $('finalScore').textContent=getScore();
  $('finalDistance').textContent=rankedStats?.distance??Math.floor(currentRun.distance);
  $('finalGifts').textContent=rankedStats?.gifts??currentRun.gifts;
  $('finalBest').textContent=(window.elfArcadeDisplayPoints?.(best)??(best)).toLocaleString('en-GB');
  $('startBest').textContent=(window.elfArcadeDisplayPoints?.(best)??(best)).toLocaleString('en-GB');
  $('newRecord').textContent=rankedPrefixSent?'Only the first 2 hours count towards score and rewards.':'Submitting verified run…';
  showOverlay('overOverlay');audio.pause();audio.play('crash');eaMusicSync();
  parent.postMessage({type:'elf-arcade-replay',game:'christmas-dash',trace:replayTrace()},'*');

  if(navigator.vibrate) navigator.vibrate([100,70,100]);
}
function pause(){
  pendingInputs=[];if(!restoring&&currentRun.status==='running'){togglePause(currentRun);audio.pause();showOverlay('pauseOverlay');eaMusicSync();publishCheckpoint();}
}
function resume(){if(currentRun.status==='paused'){togglePause(currentRun);showOverlay(null);clock.getDelta();audio.start();eaMusicSync();}}
function record(op){
 if(restoring||(currentRun.status!=='running'&&!(currentRun.status==='paused'&&op==='duckUp')))return false;
 if(!endurance()&&actions.length>=900)return false;
 if(commands.length>=2||commands.includes(op))return false;
 if(op==='left'||op==='right'){if(tick-lastSteer<4)return false;lastSteer=tick;}
 if(op==='jump'){if(tick-lastJump<2)return false;lastJump=tick;}
 if(op==='duckDown'||op==='duckTap'){if(tick-lastDuck<2)return false;lastDuck=tick;}
 commands.push(op);if(!endurance())actions.push([tick,op]);window.elfGestureCoach?.record(op);
 if(op==='left'||op==='right')steer(currentRun,op==='left'?-1:1);
 if(op==='jump'&&jump(currentRun))audio.play('jump');
 if((op==='duckDown'||op==='duckTap')&&duck(currentRun,op==='duckDown'))audio.play('duck');
 if(op==='duckUp')releaseDuck(currentRun);publishCheckpoint();return true;
}
// A genuine new press may land inside the verifier's four-tick steering or
// two-command budget. Keep the latest intentional direction briefly rather
// than silently losing it. All accepted input still passes record() and
// uses the identical replay encoding / rate limits.
function requestInput(op){
 if(restoring||currentRun.status!=='running'&&!(currentRun.status==='paused'&&op==='duckUp'))return;
 const steering=op==='left'||op==='right';
 if(steering)pendingInputs=pendingInputs.filter(p=>p.op!=='left'&&p.op!=='right');
 if(!pendingInputs.length&&record(op))return;
 if(!pendingInputs.some(p=>p.op===op))pendingInputs.push({op,tick});
}
function drainInputs(){
 const old=pendingInputs;pendingInputs=[];
 for(const p of old){if(p.op!=='duckUp'&&tick-p.tick>18)continue;if(!record(p.op))pendingInputs.push(p);}
}
function action(name,held=false){requestInput(name==='slide'?(held?'duckDown':'duckTap'):name);}
function inputs(){
  window.addEventListener('keydown',e=>{
    const actions={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump',ArrowDown:'slide',KeyS:'slide'};
    if(actions[e.code]){e.preventDefault();if(!e.repeat)action(actions[e.code],actions[e.code]==='slide');}
    else if(['Escape','KeyP'].includes(e.code)){e.preventDefault();currentRun.status==='paused'?resume():pause();}
    else if(e.code==='Enter'&&!e.repeat&&currentRun.status==='ready')begin();
  });
  window.addEventListener('keyup',e=>{if(e.code==='ArrowDown'||e.code==='KeyS')requestInput('duckUp');});
  // A drag is a responsive, relative steering gesture anywhere in the
  // playfield. The first lane move occurs before lifting the finger;
  // continuing horizontally can intentionally move one more lane.
  const gesturePilot=new URLSearchParams(location.search).get('gesturePilot')==='1';
  let gesture=null;
  const playfield=$('game'),threshold=()=>Math.max(16,Math.min(24,canvas.clientWidth*.058));
  window.elfArcadeJoystickInput=dir=>{if(dir){gesture=null;requestInput(dir)}};
  playfield.addEventListener('pointerdown',e=>{
    if(window.elfArcadeJoystickActive?.()||gesture||currentRun.status!=='running'||e.button!==0||e.target.closest?.('button,a,input,select,textarea,[role="button"],.overlay,#eaUnifiedJoystick'))return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,axis:null,fired:false};
    e.preventDefault();try{canvas.setPointerCapture(e.pointerId)}catch{}
  },{passive:false});
  function steerDrag(e){
    if(!gesture||gesture.id!==e.pointerId)return;
    if(currentRun.status!=='running'){gesture=null;return;}
    e.preventDefault();
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y,min=threshold();
    if(!gesture.axis){if(Math.abs(dx)>=min&&Math.abs(dx)>Math.abs(dy)*1.15)gesture.axis='x';else if(gesturePilot&&Math.abs(dy)>=min&&Math.abs(dy)>Math.abs(dx)*1.25)gesture.axis='y';}
    if(gesture.axis==='x'&&Math.abs(dx)>=(gesture.fired?min*1.45:min)){
      requestInput(dx<0?'left':'right');gesture.x=e.clientX;gesture.y=e.clientY;gesture.fired=true;
    }else if(gesture.axis==='y'&&!gesture.fired){
      action(dy<0?'jump':'slide',false);gesture.fired=true;
    }
  }
  // Window fallback handles interrupted pointer capture and leaving the
  // canvas bounds (including iOS touch move/cancel dispatch).
  window.addEventListener('pointermove',steerDrag,{passive:false});
  window.addEventListener('pointerup',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    steerDrag(e);gesture=null;
  },{passive:false});
  for(const type of ['pointercancel','lostpointercapture'])window.addEventListener(type,e=>{if(gesture?.id===e.pointerId)gesture=null;},{passive:true});
  let duckPointerId=null;
  for(const b of document.querySelectorAll('[data-action]')){
    b.addEventListener('pointerdown',e=>{
      e.preventDefault();
      if(b.dataset.action==='slide'){
        duckPointerId=e.pointerId;
        try{b.setPointerCapture?.(e.pointerId)}catch{}
        action('slide',true);
      }else action(b.dataset.action);
    });
    if(b.dataset.action==='slide'){
      const release=e=>{
        if(e.pointerId!==duckPointerId)return;
        duckPointerId=null;requestInput('duckUp');
      };
      b.addEventListener('pointerup',release);
      b.addEventListener('pointercancel',release);
      b.addEventListener('lostpointercapture',release);
      window.addEventListener('pointerup',release);
    }
  }
  window.addEventListener('blur',()=>{gesture=null;pendingInputs=[];duckPointerId=null;requestInput('duckUp');});
  $('pauseBtn').onclick=()=>currentRun.status==='paused'?resume():pause();
  $('resumeBtn').onclick=resume;$('startBtn').onclick=()=>begin();$('retryBtn').hidden=true;$('restartBtn').hidden=true;
  $('soundBtn').textContent='SOUND: '+(audio.muted()?'OFF':'ON');
  $('soundBtn').onclick=()=>{$('soundBtn').textContent='SOUND: '+(audio.toggle()?'OFF':'ON');};
  window.ElfArcadeSound?.subscribe(p=>{$('soundBtn').textContent='SOUND: '+(p.sfx?'ON':'OFF');});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
}
async function loadModels(){
  // Reuse the already-committed CC0 3D elf and snow-covered Quaternius pines.
  try {
    const asset=await loadThreeAsset('quaternius:ultimate-animated-character:Elf',{GLTFLoader});
    const obj=asset.object;
    if(!obj)throw Error('Elf scene missing');
    let recolouredSkin = 0;
    obj.traverse(node=>{
      if(!node.isMesh)return;
      node.castShadow=true;node.receiveShadow=true;
      // Quaternius Elf.gltf defines Skin as [0.0134, 0.0134, 0.0134].
      // Keep the original animated mesh and correct just the faulty material.
      const recolour = original=>{
        if(original?.name?.trim().toLowerCase()!=='skin')return original;
        const corrected=original.clone();
        corrected.color.set('#eeb38e');
        corrected.roughness=0.92;
        corrected.needsUpdate=true;
        recolouredSkin++;
        return corrected;
      };
      node.material=Array.isArray(node.material)?node.material.map(recolour):recolour(node.material);
    });
    if(!recolouredSkin)console.warn('The imported elf did not expose its named Skin material');
    canvas.dataset.skinCorrected = String(recolouredSkin);
    const box3=new THREE.Box3().setFromObject(obj);
    const size=new THREE.Vector3();box3.getSize(size);
    if(size.y<.0001)throw Error('Elf model has no bounds');
    obj.scale.multiplyScalar(2.75/size.y);
    box3.setFromObject(obj);
    const center=new THREE.Vector3();box3.getCenter(center);
    obj.position.set(-center.x,-box3.min.y,-center.z);
    const holder=new THREE.Group();holder.add(obj);holder.rotation.y=Math.PI;
    player.remove(elfModel);elfModel=holder;player.add(elfModel);
    if(asset.animations?.length){
      mixer=new THREE.AnimationMixer(obj);
      const clip=asset.animations.find(c=>/run/i.test(c.name))
        ||asset.animations.find(c=>/walk/i.test(c.name))||asset.animations[0];
      elfModel.userData.runnerClip=clip;mixer.clipAction(clip).play();
    }
  }catch(err){console.warn('GameBox elf model unavailable; using a local fallback:',err);}
  // Replace initial trees in place only after successfully loading the original assets.
  const treeAssets=['quaternius:ultimate-nature:PineTree_Snow_2','quaternius:ultimate-nature:PineTree_Snow_4'];
  const results=await Promise.allSettled(treeAssets.map(id=>loadThreeAsset(id,{FBXLoader})));
  const sources=results.filter(r=>r.status==='fulfilled').map(r=>r.value.object);
  if(sources.length){
    snowTrees.forEach((old,i)=>{
      try {
        const source=sources[i%sources.length],newTree=source.clone(true);
        const bounds=new THREE.Box3().setFromObject(newTree),size=new THREE.Vector3();
        bounds.getSize(size);
        if(size.y<=.00001)return;
        const factor=5.3/size.y;newTree.scale.setScalar(factor);
        bounds.setFromObject(newTree);
        newTree.position.set(-bounds.min.x, -bounds.min.y, -bounds.min.z);
        newTree.traverse(node=>{if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}});
        // Keeping a wrapper preserves each tree's game-relative position.
        const holder=new THREE.Group();
        holder.add(newTree);holder.position.copy(old.position);holder.rotation.copy(old.rotation);holder.scale.copy(old.scale);
        scene.remove(old);scene.add(holder);snowTrees[i]=holder;
      }catch(err){console.warn('Unable to instance snowy tree',err);}
    });
  }
  if(results.every(x=>x.status==='rejected'))console.warn('GameBox snowy tree files could not load; procedural snowy trees remain visible.');
}
function moveWorld(dt,travel){
  for(const s of groundStripes){s.position.z+=travel;if(s.position.z>20)s.position.z-=280;}
  for(const t of snowTrees){t.position.z+=travel;if(t.position.z>22)t.position.z-=160;}
  for(const d of decorations){d.position.z+=travel;if(d.position.z>22)d.position.z-=169;}
  if(snowField){
    const attribute=snowField.geometry.attributes.position,points=attribute.array;
    for(let i=0;i<points.length;i+=3){
      points[i+1]-=dt*.52;points[i+2]+=travel*.42;
      if(points[i+1]<0)points[i+1]=20+Math.random()*4;
      if(points[i+2]>20)points[i+2]=-150;
    }
    attribute.needsUpdate=true;
  }
}
function frame(){
  requestAnimationFrame(frame);
  // Advance with real elapsed time, not frame count. Substeps preserve
  // accurate metres and collision detection on slower WebGL/mobile devices.
  const dt=Math.min(clock.getDelta(),.25),running=currentRun.status==='running';eaMusicSync();if(eaHelpOwned||restoring)return;
  if(running){
    const before=currentRun.distance;
    accumulator+=dt;let crashed=false;
    while(accumulator+1e-9>=STEP&&!crashed&&(endurance()||tick<LEGACY_TICKS)){
      accumulator-=STEP;drainInputs();if(endurance()&&tick<MAX_TICKS)controls+=packCommands(commands);commands=[];const events=advance(currentRun,STEP);tick++;
      for(const e of events){
        if(e.type==='gift'){audio.play('gift');showToast(window.elfArcadePointsActive?.()?'COIN COLLECTED':'COIN +25');}
        if(e.type==='dodge')audio.play('dodge');
        if(e.type==='crash'){crashed=true;break;}
      }
      if(endurance()&&!crashed&&tick===MAX_TICKS)rankedPrefix();
    }
    moveWorld(dt,currentRun.distance-before);if(performance.now()-checkpointAt>=500){checkpointAt=performance.now();publishCheckpoint();}
    if(crashed||(!endurance()&&tick===LEGACY_TICKS)){currentRun.status='over';if(currentRun.crashKind==='manhole'){currentRun.fallVisual=0;showToast('WATCH YOUR STEP!');}else endRun();}
  }
  if(currentRun.fallVisual!==undefined&&!ended){currentRun.fallVisual=Math.min(1,currentRun.fallVisual+dt/.42);if(currentRun.fallVisual>=1)endRun();}
  for(const obj of currentRun.objects){
    if(!visuals.has(obj.id))makeVisual(obj);
    const v=visuals.get(obj.id);
    v.position.z=obj.z;
    if(v.userData.spin)v.rotation.y+=dt*1.8;
  }
  for(const [id,visual] of visuals){
    if(!currentRun.objects.some(o=>o.id===id)){scene.remove(visual);visuals.delete(id);}
  }
  // Read-only lane state lets mobile browser smoke tests verify real swipes.
  canvas.dataset.lane=String(currentRun.lane);
  canvas.dataset.status=currentRun.status;
  const tx=LANES[currentRun.lane];
  player.position.x+=(tx-player.position.x)*Math.min(1,dt*12);
  player.position.y=currentRun.fallVisual!==undefined?-3.7*currentRun.fallVisual:currentRun.jumpY;
  // Recover to running posture promptly after the Duck button is released.
  if(currentRun.slide>.01){player.scale.y+=(.56-player.scale.y)*Math.min(1,dt*28);}
  else player.scale.y+=(1-player.scale.y)*Math.min(1,dt*28);
  const pose=currentRun.jumpY>0?'jump':currentRun.slide>.01?'duck':'run';
  if(canvas.dataset.pose!==pose)canvas.dataset.pose=pose;
  if(running){
    elfModel.rotation.z = (tx-player.position.x)*.048;
    if(!mixer)elfModel.position.y=Math.sin(currentRun.seconds*17)*.06;
    mixer?.update(dt);
  }
  camera.position.x+=(player.position.x*.46-camera.position.x)*Math.min(1,dt*5);
  camera.lookAt(camera.position.x*.3,0,-5);
  if(running||currentRun.status==='ready'){refreshHUD();lastUi=currentRun.seconds;}
  if(arcadeArt)arcadeArt.render(currentRun,player,snowTrees,decorations,LANES,PLAYER_Z);else renderer.render(scene,camera);
}
async function boot(){
  try{
    if(premiumMode)premiumAssets=await loadPremiumArt(countrysideMode,groundedCadence);
    setup();inputs();
    // Always show a complete playable scene, while model imports use the repo asset pool.
    if(!pixelArtMode)await loadModels();loaded=true;tryRestore();
    startBtn.disabled=!challenge;startBtn.textContent=challenge?'START RUNNING':'WAITING FOR ARCADE';
    parent.postMessage({type:'elf-arcade-ready'},'*');frame();
  }catch(err){
    console.error('Village Dash failed:',err);
    $('fatal').hidden=false;
    startBtn.textContent='GRAPHICS UNAVAILABLE';
  }
}

/* Parent-owned controls guide: freeze active simulation without resetting run. */
let eaHelpOwned=false;window.elfArcadeActionAudioEnabled=()=>!!(!audio.muted()&&currentRun.status==='running');
window.elfArcadeHelpPause=(on)=>{if(on){if(eaHelpOwned)return true;eaHelpOwned=(currentRun.status==='running');if(eaHelpOwned){record('duckUp');pause();accumulator=0;}return true;}if(eaHelpOwned){eaHelpOwned=false;accumulator=0;resume();}return true;};
boot();

