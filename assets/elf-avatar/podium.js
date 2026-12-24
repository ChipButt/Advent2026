(function(){
"use strict";
const safe=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const demo=[
 {player_id:"demo-gold",position:1,display_name:"Elf One",total_points:100,events_finished:1,avatar_config:{hat:2,outfit:3,outfitColor:2},team_flag:{design:{shape:"rectangle",pattern:"horizontal",symbol:"snowflake",primary:"#b92f45",secondary:"#22663e",emblem:"#f8f5ee"}}},
 {player_id:"demo-silver",position:2,display_name:"Elf Two",total_points:76,events_finished:1,avatar_config:{skin:4,hair:4,hat:1,outfit:2,outfitColor:3}},
 {player_id:"demo-bronze",position:3,display_name:"Elf Three",total_points:58,events_finished:1,avatar_config:{skin:2,hair:5,hat:3,outfit:5,outfitColor:4}}
];

let stageSerial=0;
function tierArt(rank,ordinal,points,uid){
 const H=rank===1?188:rank===2?145:114,Y=H-5;
 const palette={1:["#fff3ad","#e8b748","#ab6816","#75430c","#f8d775","#fff8d2","#63400f"],2:["#f7fcff","#b4c6d5","#657d90","#364c60","#d4e3ed","#ffffff","#293f53"],3:["#ffe4be","#d99a65","#a35c34","#743b21","#f2b882","#ffe9ce","#663a24"]};
 const [light,mid,dark,deep,edge,shine,ink]=palette[rank],id="podium-"+uid+"-"+rank,g=n=>"url(#"+id+"-"+n+")",cy=34+(H-34)/2,hasPoints=points!==null;
 const path=(d,fill,stroke="none",sw=1,extra="")=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" '+extra+'/>';
 const grad=(n,x2,y2,stops)=>'<linearGradient id="'+id+'-'+n+'" x1="0%" y1="0%" x2="'+x2+'%" y2="'+y2+'%">'+stops.map(([offset,color])=>'<stop offset="'+offset+'" stop-color="'+color+'"/>').join("")+'</linearGradient>';
 let leaves="";
 for(const side of [-1,1]){
  const base=H-17,span=Math.min(61,H-54),x=120+side*76;
  leaves+=path("M"+(120+side*37)+" "+base+" Q"+(x+side*10)+" "+(base-12)+" "+x+" "+(base-span),"none",deep,1.8,'opacity=".8"');
  for(let i=0;i<5;i++){
   const yy=base-7-i*span/5,xx=120+side*(49+4.8*i),angle=side*(40-i*6);
   const ellipse=(ex,ey,rx,ry,a)=>'<ellipse cx="'+ex+'" cy="'+ey+'" rx="'+rx+'" ry="'+ry+'" transform="rotate('+a+' '+ex+' '+ey+')" fill="'+g("leaf")+'" stroke="'+deep+'" stroke-width=".6"/>';
   leaves+=ellipse(xx,yy,4.4,8,angle)+ellipse(xx+side*10,yy-4,3.7,7,-side*31);
  }
 }
 const face="M16 32H224V"+(Y-8)+"L216 "+Y+"H24L16 "+(Y-8)+"Z";
 let svg='<svg class="podium-metal" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 '+H+'" role="img" aria-label="'+ordinal+' place'+(hasPoints?', '+safe(points)+' points':'')+'"><defs>';
 svg+=grad("front",100,90,[[0,deep],[.13,mid],[.35,light],[.50,mid],[.73,dark],[.89,mid],[1,deep]])+grad("deck",40,100,[[0,deep],[.22,mid],[.58,light],[1,edge]])+grad("bevel",0,100,[[0,shine],[.22,light],[.62,mid],[1,deep]])+grad("leaf",100,100,[[0,shine],[.47,edge],[1,dark]]);
 svg+='<pattern id="'+id+'-brush" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 1H3" stroke="#fff" stroke-opacity=".10" stroke-width=".4"/><path d="M0 2.4H3" stroke="#000" stroke-opacity=".09" stroke-width=".4"/></pattern></defs>';
 svg+=path("M8 28H232V"+(Y-4)+"L222 "+Y+"H18L8 "+(Y-4)+"Z",deep,deep,1.4)+path(face,g("front"),dark,1.2)+path(face,g("brush"));
 svg+=path("M8 29L16 35V"+(Y-8)+"L8 "+(Y-4)+"Z",dark)+path("M224 35L232 29V"+(Y-4)+"L224 "+(Y-8)+"Z",deep);
 svg+=path("M28 43H212L219 50V"+(Y-14)+"L211 "+(Y-9)+"H29L21 "+(Y-14)+"V50Z","none",deep,2,'opacity=".67"');
 svg+=path("M29 45H211L217 51V"+(Y-15)+"L210 "+(Y-11)+"H30L23 "+(Y-15)+"V51Z","none",shine,1,'opacity=".72"');
 svg+=path("M3 23L19 2Q20 1 25 1H215Q220 1 221 2L237 23L227 31H13Z",g("deck"),shine,1.4,'stroke-linejoin="round"');
 svg+=path("M3 23L13 31H227L237 23V31L227 40H13L3 31Z",g("bevel"),deep,1.2,'stroke-linejoin="round"');
 svg+=path("M3 23L13 31H227L237 23","none",shine,2.2,'stroke-linejoin="round"')+path("M24 5H216L230 22H10Z","none",shine,.85,'opacity=".58"')+path("M18 "+(Y-4)+"H222","none",shine,1.2,'opacity=".45"');
 svg+=leaves+'<g font-family="Fredoka,system-ui,sans-serif" font-weight="750" text-anchor="middle" fill="'+ink+'"><text x="120" y="'+(hasPoints?cy-1:cy+10)+'" font-size="'+(rank===1?43:36)+'" stroke="'+shine+'" stroke-opacity=".35" stroke-width=".75" paint-order="stroke">'+ordinal+'</text>';
 if(hasPoints)svg+='<text x="120" y="'+(cy+21)+'" font-size="'+(rank===1?17:15)+'">'+safe(points)+' pts</text>';
 svg+='</g>';
 if(rank===1)svg+=path("M120 "+(Y-27)+"l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1Z",g("leaf"),deep,.8);
 return svg+'</svg>';
}

// A freestanding metal cup on its own stone plinth, only shown on final standings.
function trophyArt(rank,uid){
 const name={1:"Gold",2:"Silver",3:"Bronze"}[rank],p={1:["#fff9c6","#e9b942","#a36412","#69460c"],2:["#f6fcff","#b7c9da","#71879d","#445a70"],3:["#fff1d4","#da955d","#995125","#663819"]}[rank],id="final-trophy-"+uid,g=n=>"url(#"+id+"-"+n+")";
 const [shine,mid,shadow,edge]=p;
 const stops=(rows)=>rows.map(([offset,color])=>'<stop offset="'+offset+'" stop-color="'+color+'"/>').join("");
 return '<svg class="elf-final-trophy" viewBox="0 0 100 154" role="img" aria-label="'+name+' trophy on a podium" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="'+id+'-metal" x2="100%" y2="20%">'+stops([[0,shadow],[.2,mid],[.4,shine],[.55,mid],[.82,shadow],[1,mid]])+'</linearGradient><linearGradient id="'+id+'-rim" x2="0%" y2="100%">'+stops([[0,shine],[.4,mid],[1,edge]])+'</linearGradient><linearGradient id="'+id+'-stone" x2="100%" y2="0%">'+stops([[0,"#213948"],[.32,"#637683"],[.58,"#3f5361"],[1,"#142d3b"]])+'</linearGradient><linearGradient id="'+id+'-base" x2="0%" y2="100%">'+stops([[0,"#f1f8fc"],[.3,"#9db5c9"],[1,"#647e94"]])+'</linearGradient></defs>'+
 '<ellipse cx="50" cy="147" rx="42" ry="5" fill="#203943" opacity=".24"/>'+
 '<path d="M17 117 26 111H74L83 117V145H17Z" fill="'+g("stone")+'" stroke="#304553" stroke-width="1"/>'+
 '<path d="M9 108 20 100H80L91 108 84 117H16Z" fill="'+g("base")+'" stroke="#556c7b" stroke-width="1.4"/><path d="M9 108 16 117H84L91 108V113L84 121H16L9 113Z" fill="#4b6273" stroke="#304553"/>'+
 '<path d="M22 145H78V149H22Z" fill="#233e4d"/><rect x="31" y="124" width="38" height="14" rx="2" fill="'+g("rim")+'" stroke="'+edge+'" stroke-width="1"/><path d="M38 129H62M42 133H58" stroke="'+edge+'" stroke-width="1.2" opacity=".75"/>'+
 '<path d="M22 22H10C10 48 23 61 39 58M78 22H90C90 48 77 61 61 58" stroke="'+edge+'" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M22 21H10C10 46 23 58 38 55M78 21H90C90 46 77 58 62 55" stroke="'+g("metal")+'" stroke-width="6" stroke-linecap="round" fill="none"/>'+
 '<path d="M24 13H76L73 41C71 56 62 69 55 73L53 85 65 91H35L47 85 45 73C33 65 26 52 24 41Z" fill="'+g("metal")+'" stroke="'+edge+'" stroke-width="1.8" stroke-linejoin="round"/>'+
 '<path d="M31 24 33 41C35 52 39 59 45 64" fill="none" stroke="'+shine+'" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/><path d="M64 30 61 45C59 54 57 59 54 62" fill="none" stroke="'+edge+'" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>'+
 '<path d="M19 12Q50 3 81 12V19Q50 25 19 19Z" fill="'+g("rim")+'" stroke="'+edge+'" stroke-width="1.5"/><ellipse cx="50" cy="12" rx="31" ry="5.5" fill="'+shadow+'" stroke="'+shine+'" stroke-width="1.4"/><ellipse cx="50" cy="12" rx="25" ry="2.8" fill="'+edge+'"/>'+
 '<path d="M50 29 53 36 61 37 55 42 56 50 50 46 44 50 45 42 39 37 47 36Z" fill="'+shine+'" stroke="'+shadow+'" stroke-width="1" stroke-linejoin="round"/>'+
 '<path d="M35 88H65L70 95H30Z" fill="'+g("metal")+'" stroke="'+edge+'" stroke-width="1"/><rect x="26" y="94" width="48" height="10" rx="2.5" fill="'+g("rim")+'" stroke="'+edge+'" stroke-width="1.3"/><path d="M30 96H70" stroke="'+shine+'" stroke-width="1.2" stroke-linecap="round"/></svg>';
}
const signatures=new WeakMap();
const companionEntries=new Map();let rigFrame=null,rigPromise=null,petTimer=0;
const speciesSizes={husky:45,deer:51.75,penguin:40,fox:36,polar:60.75,owl:35,hare:20.25};
const speciesHeight={husky:.43,deer:.66,penguin:.36,fox:.34,polar:.62,owl:.29,hare:.24};
const presets={mini:.78,small:.89,regular:1,large:1.17,giant:1.32};
function petScale(p){const look=p.appearance||{},factor=Number.isFinite(look.manual)?look.manual/speciesSizes[p.species]:presets[look.size]||1;return speciesHeight[p.species]*Math.max(.6,Math.min(1.5,factor));}
// The elf retains its original full-size centred viewBox and foreground.
// Keep the companion at the side of the deck, behind the elf's gestures.
// The cottage sizes the square companion canvas against the measured elf artwork,
// not its padded 492-unit SVG viewBox. Measure the same neutral pose here.
function visibleElfFraction(config,flag){const fixture=document.createElement('div');fixture.style.cssText='position:fixed;left:-10000px;top:0;width:320px;height:492px;visibility:hidden;pointer-events:none';try{fixture.innerHTML=ElfAvatar.playtestPose(config,1,0,flag||null,[]);document.body.append(fixture);const b=fixture.querySelector('.elf-reaction')?.getBBox();return b&&b.height>0?b.height/492:.84;}catch{return .84;}finally{fixture.remove();}}
function pairLayout(ratio,aspect=1,elfFraction=.84){const height=ratio*elfFraction,visibleWidth=height*492/320*Math.max(.2,Math.min(1,aspect));return {fit:1,elfX:.58,petX:Math.max(.16,Math.min(.30,.025+visibleWidth/2)),height};}
function layoutPair(e){const f=e.canvas.closest('figure');if(!f)return;const r=e.rect,aspect=r?Math.min(1,r[2]/r[3]):1;const l=pairLayout(e.ratio,aspect,e.elfFraction);f.style.setProperty('--podium-pair-scale',l.fit);f.style.setProperty('--podium-elf-x',(l.elfX*100)+'%');f.style.setProperty('--podium-pet-x',(l.petX*100)+'%');f.style.setProperty('--podium-pet-height',(l.height*100)+'%');}
const safePet=p=>p&&Object.hasOwn(speciesHeight,p.species)?p:null;
function warmRig(){if(rigPromise)return rigPromise;rigPromise=new Promise((resolve,reject)=>{const f=document.createElement('iframe');rigFrame=f;f.title='Podium companion artwork';f.setAttribute('aria-hidden','true');f.tabIndex=-1;f.style.cssText='position:fixed;left:-10000px;top:0;width:240px;height:240px;visibility:hidden;pointer-events:none';f.src='./assets/companion-rig/index.html?garden=1&v=110-podium-native-resolution';document.body.append(f);const deadline=Date.now()+25000;function check(){try{const rig=f.contentWindow?.preview;if(rig?.ready&&rig.gardenDraw){resolve(rig);return;}if(rig?.error)throw Error(rig.error);}catch(e){reject(e);return;}if(Date.now()>deadline){reject(Error('Companion artwork unavailable'));return;}setTimeout(check,100);}check();}).then(rig=>{petRig=rig;return rig;}).catch(()=>{rigFrame?.remove();rigFrame=null;rigPromise=null;petRig=null;return null;});return rigPromise;}
// Lossless, native-resolution APNG frames. The browser's native image decoder
// plays the compressed animation; the game does not copy or retain hundreds
// of full-size canvas surfaces during steady playback.
const PET_DURATION=6.7,PET_FRAMES=160;
const petFrameOrder=[...Array.from({length:20},(_,i)=>i*8),...Array.from({length:20},(_,i)=>i*8+4),...Array.from({length:40},(_,i)=>i*4+2),...Array.from({length:80},(_,i)=>i*2+1)];
let captureIdle=0,activePets=[],petRig=null,lastCaptureMs=0,capturePending=false;
const motionQuery=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const petKey=e=>JSON.stringify([e.playerId,e.spec,e.appearance,e.snowHits]);
const visibleHost=host=>host.isConnected&&!document.hidden&&host.dataset.paused!=='true'&&host.dataset.podiumInView!=='false'&&!host.hidden&&host.getClientRects().length>0;
function stopPetTimer(){if(petTimer){clearTimeout(petTimer);petTimer=0;}if(captureIdle){window.cancelIdleCallback?.(captureIdle);captureIdle=0;}}
function releaseUnusedCaches(entries){
 const candidates=new Set(entries.map(e=>e.cache).filter(Boolean));
 for(const live of companionEntries.values())for(const e of live)candidates.delete(e.cache);
 for(const cache of candidates){cache.disposed=true;if(cache.still)URL.revokeObjectURL(cache.still);if(cache.animation)URL.revokeObjectURL(cache.animation);cache.frames.length=0;cache.scratch.width=cache.scratch.height=cache.staging.width=cache.staging.height=1;}
}
function removeHostEntries(host){const old=companionEntries.get(host)||[];companionEntries.delete(host);releaseUnusedCaches(old);}
function getActivePets(){
 const list=[];for(const [host,entries] of companionEntries){if(!host.isConnected||!entries.length){removeHostEntries(host);continue;}if(visibleHost(host))for(const e of entries)if(e.canvas.isConnected)list.push(e);}return list;
}
function requiredCell(e){const css=Math.max(e.canvas.offsetWidth,e.canvas.offsetHeight,1),dpr=Math.max(1,window.devicePixelRatio||1);return Math.max(128,Math.ceil(css*dpr*1.15/8)*8);}
function cacheFor(e){
 if(e.cache)return e.cache;
 const cell=requiredCell(e),captureSize=Math.max(384,cell),scratch=document.createElement('canvas'),staging=document.createElement('canvas');scratch.width=scratch.height=captureSize;staging.width=staging.height=cell;
 e.cache={frames:[],scratch,staging,cell,pose:{spec:e.spec,appearance:e.appearance,snowHits:e.snowHits,asleep:false,podium:true,podiumDpr:Math.max(2,captureSize/240),rect:null},made:0,failures:0,still:null,animation:null,disposed:false};
 return e.cache;
}
function ensureResolution(e){if(e.cache&&requiredCell(e)>e.cache.cell){const old=e.cache;e.cache=null;e.drawn=false;releaseUnusedCaches([{cache:old}]);}}
function present(e,animate){
 const cache=e.cache;if(!cache?.still||!e.canvas.isConnected)return;
 if(!e.drawn){e.canvas.width=e.canvas.height=cache.cell;e.rect=cache.pose.rect;layoutPair(e);e.drawn=true;e.canvas.classList.add('podium-pet-ready');}
 const url=animate&&cache.animation?cache.animation:cache.still;
 if(e.currentUrl!==url){e.currentUrl=url;e.canvas.src=url;}
}
function reconcileDisplays(){const active=new Set(activePets);for(const entries of companionEntries.values())for(const e of entries)present(e,active.has(e)&&!motionQuery?.matches);}
const pngCRC=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function pngChunk(type,data){
 const out=new Uint8Array(data.length+12),dv=new DataView(out.buffer);dv.setUint32(0,data.length);for(let i=0;i<4;i++)out[4+i]=type.charCodeAt(i);out.set(data,8);let crc=0xffffffff;for(let i=4;i<out.length-4;i++)crc=pngCRC[(crc^out[i])&255]^(crc>>>8);dv.setUint32(out.length-4,(crc^0xffffffff)>>>0);return out;
}
function pngParts(bytes){
 const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),parts={signature:bytes.subarray(0,8),header:null,ancillary:[],idat:[],end:null};let seen=false;
 if(dv.getUint32(0)!==0x89504e47||dv.getUint32(4)!==0x0d0a1a0a)throw Error('Invalid PNG capture');
 for(let p=8;p+12<=bytes.length;){const n=dv.getUint32(p),end=p+n+12;if(end>bytes.length)throw Error('Truncated PNG capture');const type=String.fromCharCode(...bytes.subarray(p+4,p+8)),data=bytes.subarray(p+8,p+8+n),full=bytes.subarray(p,end);if(type==='IHDR')parts.header=data;else if(type==='IDAT'){parts.idat.push(data);seen=true;}else if(type==='IEND'){parts.end=full;break;}else if(!seen&&type!=='acTL'&&type!=='fcTL'&&type!=='fdAT')parts.ancillary.push(full);p=end;}
 if(!parts.header||!parts.idat.length||!parts.end)throw Error('Incomplete PNG capture');return parts;
}
function sameHeader(a,b){return a.length===b.length&&a.every((x,i)=>x===b[i]);}
function animatedPNG(cache,e,count){
 const stride=PET_FRAMES/count,phase=((performance.now()/1000+e.phase)%PET_DURATION+PET_DURATION)%PET_DURATION,start=Math.floor(phase/PET_DURATION*count)*stride;
 const frames=Array.from({length:count},(_,i)=>cache.frames[(start+i*stride)%PET_FRAMES]);
 if(frames.some(f=>!f))throw Error('Missing animation pose');
 const first=frames[0],ctl=new Uint8Array(8),cv=new DataView(ctl.buffer);cv.setUint32(0,count);cv.setUint32(4,0);
 // A captured canvas always produces the same native dimensions and PNG
 // format. Abort rather than assemble mismatched streams.
 const chunks=[first.signature,pngChunk('IHDR',first.header),...first.ancillary,pngChunk('acTL',ctl)];let sequence=0;
 for(let i=0;i<count;i++){
  const f=frames[i];if(!sameHeader(first.header,f.header))throw Error('PNG format changed between animation poses');
  const fc=new Uint8Array(26),view=new DataView(fc.buffer);view.setUint32(0,sequence++);view.setUint32(4,cache.cell);view.setUint32(8,cache.cell);view.setUint16(20,67);view.setUint16(22,count*10);fc[24]=0;fc[25]=0;chunks.push(pngChunk('fcTL',fc));
  for(const idat of f.idat)if(i===0)chunks.push(pngChunk('IDAT',idat));else{const fd=new Uint8Array(idat.length+4);new DataView(fd.buffer).setUint32(0,sequence++);fd.set(idat,4);chunks.push(pngChunk('fdAT',fd));}
 }
 chunks.push(first.end);return new Blob(chunks,{type:'image/png'});
}
function needsCapture(e){return !e.cache||e.cache.failures<3&&e.cache.made<(motionQuery?.matches?1:PET_FRAMES);}
// A finished (or offscreen) podium needs no hidden rig. Keep native APNG/still
// buffers, but release the independent skeleton document and its canvases.
function releaseIdleRig(){if(capturePending||!petRig||activePets.some(needsCapture))return;stopPetTimer();rigFrame?.remove();rigFrame=null;rigPromise=null;petRig=null;}
async function captureOne(){
 captureIdle=0;if(capturePending||document.hidden||!petRig||!activePets.length)return;
 const e=activePets.filter(needsCapture).sort((a,b)=>(a.cache?.made||0)-(b.cache?.made||0))[0];if(!e)return;
 const cache=cacheFor(e),index=petFrameOrder[cache.made],start=performance.now();capturePending=true;
 try{
  if(!petRig.gardenDraw(cache.pose,index/PET_FRAMES*PET_DURATION,cache.scratch))throw Error('Companion artwork unavailable');
  const ctx=cache.staging.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.clearRect(0,0,cache.cell,cache.cell);ctx.drawImage(cache.scratch,0,0,cache.cell,cache.cell);
  // PNG encoding is asynchronous. Keep a single scratch and staging surface
  // per pet, not a surface for every frame.
  const blob=await new Promise((resolve,reject)=>cache.staging.toBlob(b=>b?resolve(b):reject(Error('PNG encoding unavailable')),'image/png'));
  if(cache.disposed)return;
  const parts=pngParts(new Uint8Array(await blob.arrayBuffer()));if(cache.disposed)return;
  cache.frames[index]=parts;cache.made++;cache.failures=0;
  if(cache.made===1){cache.still=URL.createObjectURL(blob);}
  if([20,40,80,160].includes(cache.made)){
   const animation=URL.createObjectURL(animatedPNG(cache,e,cache.made)),previous=cache.animation;cache.animation=animation;
   reconcileDisplays();if(previous)URL.revokeObjectURL(previous);
  }
  if(cache.made===PET_FRAMES){cache.frames.length=0;cache.scratch.width=cache.scratch.height=cache.staging.width=cache.staging.height=1;}
 }catch(err){if(!cache.disposed){cache.failures++;console.warn('Podium animation capture:',err?.message||err);}}
 finally{lastCaptureMs=performance.now()-start;capturePending=false;reconcileDisplays();releaseIdleRig();scheduleCapture();}
}
function scheduleCapture(){if(petTimer||captureIdle||capturePending||document.hidden||!petRig||!activePets.some(needsCapture))return;
 petTimer=setTimeout(()=>{petTimer=0;if(window.requestIdleCallback)captureIdle=window.requestIdleCallback(captureOne,{timeout:400});else void captureOne();},Math.max(45,Math.min(400,Math.ceil(lastCaptureMs*5))));
}
async function paintPets(){
 activePets=getActivePets();if(!activePets.length){stopPetTimer();reconcileDisplays();releaseIdleRig();return;}
 for(const e of activePets)ensureResolution(e);reconcileDisplays();
 if(!activePets.some(needsCapture)){releaseIdleRig();return;}
 if(!petRig)await warmRig();
 activePets=getActivePets();if(!activePets.length){stopPetTimer();reconcileDisplays();releaseIdleRig();return;}
 if(petRig)scheduleCapture();
}
const podiumObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(rows=>{for(const row of rows)row.target.dataset.podiumInView=String(row.isIntersecting);void paintPets();}):null;
const podiumResizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(()=>void paintPets()):null;
function watchHost(host){if(host.dataset.petWatched)return;host.dataset.petWatched='true';new MutationObserver(()=>void paintPets()).observe(host,{attributes:true,attributeFilter:['data-paused','hidden']});podiumObserver?.observe(host);podiumResizeObserver?.observe(host);}
window.addEventListener('resize',()=>void paintPets(),{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){activePets=[];stopPetTimer();reconcileDisplays();releaseIdleRig();}else void paintPets();});
motionQuery?.addEventListener?.('change',()=>{stopPetTimer();void paintPets();});
function render(host,rows,preview=false,hitLookup=null,companionLookup=null,final=false,ceremony=false){
 if(!host)return;
 const ranked=(preview?demo:rows||[]).filter(r=>Number(r.events_finished)>0&&[1,2,3].includes(Number(r.position))).sort((a,b)=>Number(a.position)-Number(b.position)||String(a.player_id).localeCompare(String(b.player_id)));
 if(ranked.length&&!window.ElfAvatar?.celebration){host.hidden=true;host.replaceChildren();signatures.delete(host);removeHostEntries(host);void paintPets();return;}
 const hitsFor=r=>!preview&&typeof hitLookup==='function'?(hitLookup(r.player_id)||[]):[];
 const petFor=r=>!preview&&typeof companionLookup==='function'?safePet(companionLookup(r.player_id)):null;
 const signature=JSON.stringify([preview,final,ceremony,ranked.map(r=>[r.player_id,r.position,r.display_name,r.total_points,r.total_points_display,r.avatar_config,r.team_flag?.design,hitsFor(r),petFor(r)])]);
 host.hidden=false;host.dataset.final=String(final);if(signatures.get(host)===signature)return;signatures.set(host,signature);
 const uid=++stageSerial,entries=[];
 let html='<h2 class="elf-podium-title">'+(final?(preview?'Final podium preview':'Final championship podium'):(preview?'Podium preview':'Championship podium'))+'</h2><span aria-hidden="true" class="elf-podium-spark">✦</span><span aria-hidden="true" class="elf-podium-spark">✧</span><span aria-hidden="true" class="elf-podium-spark">✦</span><div class="elf-podium-stage">';
 for(const rank of [2,1,3]){
  const group=ranked.filter(r=>Number(r.position)===rank),visible=group.slice(0,3),count=visible.length,ordinal=rank===1?'1st':rank===2?'2nd':'3rd';
  html+='<section class="elf-podium-place" data-rank="'+rank+'" aria-label="'+ordinal+' place'+(group.length>1?' (tied)':'')+'"><div class="elf-podium-occupants" data-count="'+count+'">';
  visible.forEach((r,i)=>{
   const pet=petFor(r),index=entries.length;
   // Scale from the real species and saved size. The canvas has a square
   // transparent backing, grounded at the same deck as the elf.
   const scale=pet?petScale(pet):0,elfFraction=pet?visibleElfFraction(r.avatar_config,r.team_flag):1,layout=pet?pairLayout(scale,1,elfFraction):null;
   html+='<figure class="elf-podium-figure'+(pet?' has-companion':'')+'" style="--podium-delay:-'+(rank*1.23+i*.87).toFixed(2)+'s'+(layout?';--podium-pet-height:'+(layout.height*100).toFixed(1)+'%;--podium-pair-scale:'+layout.fit+';--podium-elf-x:'+(layout.elfX*100)+'%;--podium-pet-x:'+(layout.petX*100)+'%':'')+'"><figcaption title="'+safe(r.display_name)+'">'+safe(r.display_name)+'</figcaption>'+ElfAvatar.celebration(r.avatar_config,r.team_flag,rank+i,hitsFor(r),ceremony?rank:0);
   if(pet){html+='<img class="elf-podium-companion podium-native-image" width="384" height="384" alt="" data-podium-pet="'+index+'" role="img" aria-label="'+safe(pet.name||pet.species)+'">';entries.push({playerId:String(r.player_id),spec:pet.species,appearance:pet.appearance||{},snowHits:pet.snowHits||[],asleep:false,podium:true,ratio:scale,elfFraction,rect:null,phase:rank*.57+i*.82});}
   if(final)html+=trophyArt(rank,uid+'-'+rank+'-'+i);
   html+='</figure>';
  });
  if(group.length>visible.length)html+='<span class="elf-podium-extra">+'+(group.length-visible.length)+' tied</span>';
  html+='</div><div class="elf-podium-tier">'+tierArt(rank,ordinal,group.length?String(group[0].total_points_display??group[0].total_points).replace(/^(-?\d+)/,digits=>digits.replace(/\B(?=(\d{3})+(?!\d))/g,",")):null,uid)+'</div></section>';
 }
 const previous=companionEntries.get(host)||[];
 host.innerHTML=html+'</div>';ceremonyCache.delete(host);const canvases=host.querySelectorAll('[data-podium-pet]');for(const c of canvases){const entry=entries[Number(c.dataset.podiumPet)];if(entry){entry.canvas=c;const old=previous.find(e=>e.cache&&petKey(e)===petKey(entry));if(old)entry.cache=old.cache;}}companionEntries.set(host,entries.filter(e=>e.canvas));releaseUnusedCaches(previous);watchHost(host);void paintPets();
}

/* Trophy pose controller for the closing ceremony. Receives the canonical
 * music/playback time, so seeking, pausing and replay have identical poses.
 * The cup and both grips share one rigid SVG coordinate system; both sleeves
 * are solved to the transformed wrist endpoints (no independent float). */
const ceremonyCache=new WeakMap();
const mix=(a,b,t)=>a+(b-a)*t;
const eased=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const point=(x,y)=>[x,y],plus=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,v)=>[a[0]*v,a[1]*v],norm=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return [-dy/l,dx/l]},pt=a=>a.map(x=>x.toFixed(1)).join(' ');
function sleeveShape(a,b,c,w0,w1,w2){
 const n1=norm(a,b),n2=norm(b,c),n=plus(n1,n2),nl=Math.hypot(n[0],n[1])||1,nm=mul(n,1/nl),off=(q,v,w)=>plus(q,mul(v,w));
 const m1=point(mix(a[0],b[0],.70),mix(a[1],b[1],.70)),m2=point(mix(b[0],c[0],.28),mix(b[1],c[1],.28));
 const d1=point(n1[1],-n1[0]),cap=plus(a,mul(d1,-w0*.85)),d2=point(n2[1],-n2[0]),tip=plus(c,mul(d2,w2*.3));
 // Round native shoulder cap, smooth curved elbow and gently tapered cuff.
 // The elbow has a real rounded segment rather than a single quadratic
 // which used to make the arm look like a straight, oversized tube.
 return 'M'+pt(off(a,n1,w0))+' Q'+pt(off(m1,n1,mix(w0,w1,.7)))+' '+pt(off(b,nm,w1))+
 ' Q'+pt(off(m2,n2,mix(w1,w2,.28)))+' '+pt(off(c,n2,w2))+
 ' Q'+pt(tip)+' '+pt(off(c,n2,-w2))+
 ' Q'+pt(off(m2,n2,-mix(w1,w2,.28)))+' '+pt(off(b,nm,-w1))+
 ' Q'+pt(off(m1,n1,-mix(w0,w1,.7)))+' '+pt(off(a,n1,-w0))+
 ' Q'+pt(cap)+' '+pt(off(a,n1,w0))+'Z';
}
// The sleeve shape is filled through the shoulder, but its edge is OPEN.
// Do not draw the closed dark cap over the torso. Split the exact quadratic
// shoulder segments so the remaining outer edge still matches the sleeve.
function sleeveVisibleEdge(a,b,c,w0,w1,w2){
 const n1=norm(a,b),n2=norm(b,c),n=plus(n1,n2),nl=Math.hypot(n[0],n[1])||1,nm=mul(n,1/nl),off=(q,v,w)=>plus(q,mul(v,w));
 const m1=point(mix(a[0],b[0],.70),mix(a[1],b[1],.70)),m2=point(mix(b[0],c[0],.28),mix(b[1],c[1],.28));
 const d2=point(n2[1],-n2[0]),tip=plus(c,mul(d2,w2*.3));
 const lerp=(x,y,t)=>point(mix(x[0],y[0],t),mix(x[1],y[1],t));
 const split=(x,q,y,t)=>{const l=lerp(x,q,t),r=lerp(q,y,t);return {at:lerp(l,r,t),left:l,right:r}};
 const outerA=off(a,n1,w0),outerM=off(m1,n1,mix(w0,w1,.7)),outerB=off(b,nm,w1);
 const innerA=off(a,n1,-w0),innerM=off(m1,n1,-mix(w0,w1,.7)),innerB=off(b,nm,-w1);
 const outer=split(outerA,outerM,outerB,.38),inner=split(innerB,innerM,innerA,.62);
 return 'M'+pt(outer.at)+' Q'+pt(outer.right)+' '+pt(outerB)+' Q'+pt(off(m2,n2,mix(w1,w2,.28)))+' '+pt(off(c,n2,w2))+' Q'+pt(tip)+' '+pt(off(c,n2,-w2))+' Q'+pt(off(m2,n2,-mix(w1,w2,.28)))+' '+pt(innerB)+' Q'+pt(inner.left)+' '+pt(inner.at);
}
function ceremonyPose(host,starts,elapsed,reduced=false){
 if(!host||host.hidden||!Number.isFinite(elapsed))return;
 let cache=ceremonyCache.get(host);
 if(!cache){cache={last:NaN,entries:[...host.querySelectorAll('.elf-ceremony-rig')].map(r=>{
  const svg=r.closest('svg'),d=r.dataset;return {r,svg,arrivals:[...svg.querySelectorAll('.elf-ceremony-arrival')],rank:Number(d.ceremonyRank),sx:Number(d.shoulder),sy:Number(d.shoulderY),upper:Number(d.upper),fore:Number(d.fore),hem:Number(d.hem),y0:Number(d.y0),cup:r.querySelector('[data-ceremony-cup]'),trophy:r.querySelector('[data-ceremony-trophy]'),arms:[...r.querySelectorAll('[data-ceremony-arm]')].map(g=>({side:Number(g.dataset.ceremonyArm),shape:g.querySelector('[data-arm-shape]'),outline:g.querySelector('[data-arm-outline]'),seam:g.querySelector('[data-arm-seam]'),short:g.querySelector('[data-arm-short]'),shortOutline:g.querySelector('[data-arm-short-outline]'),cuff:g.querySelector('[data-arm-cuff]')}))};
 })};ceremonyCache.set(host,cache);}
 // 15 Hz geometric solve: keep ceremony's existing 30 Hz audio/firework
 // tick untouched, and do no work between equal/near-equal pose samples.
 if(Number.isFinite(cache.last)&&Math.abs(cache.last-elapsed)<.062)return;
 cache.last=elapsed;
 for(const e of cache.entries){
  const start=starts[e.rank],t=Number.isFinite(start)?elapsed-start:-1;
  const active=t>=.65;
  if(e.active!==active){e.active=active;e.r.style.display=active?'':'none';for(const a of e.arrivals)a.style.display=active?'none':'';e.svg.dataset.ceremonyAward=active?'awarded':'arrival';}
  if(!active)continue;
  // Arms receive at waist height (after the entrance), raise to chest, then
  // lift gold overhead or gently sway silver/bronze from side to side.
  const receive=reduced?1:eased((t-.65)/.85),hold=eased((t-1.35)/.43),lift=e.rank===1?(reduced?1:eased((t-1.75)/1.25)):0;
  const sway=reduced?0:Math.sin((t-1.65)*Math.PI*1.05)*hold*(e.rank===1?11:25);
  const angle=reduced?0:Math.sin((t-1.65)*Math.PI*1.05)*hold*(e.rank===1?6:10);
  const cx=160+sway,cy=mix(mix(e.hem+(e.rank===1?12:49),e.sy+(e.rank===1?66:104),receive),123,lift)+(reduced?0:Math.cos((t-1.65)*Math.PI*2.1)*hold*2.8);
  // A received trophy fades in at the exact grip point, in both hands.
  e.cup.setAttribute('transform','translate('+cx.toFixed(2)+' '+cy.toFixed(2)+') rotate('+angle.toFixed(2)+')');
  e.trophy.style.opacity=String(reduced?1:eased((t-.72)/.35));
  const rad=angle*Math.PI/180,cs=Math.cos(rad),sn=Math.sin(rad),rotate=(x,y)=>point(cx+x*cs-y*sn,cy+x*sn+y*cs);
  for(const arm of e.arms){
   const side=arm.side,a=point(160+side*(e.sx-6),e.sy+3),c=e.rank===1?rotate(side*34,9):rotate(side*49,-42);
   // Elbows travel OUT around the large elf head when the gold cup rises.
   // The wrist remains geometrically attached to the corresponding hand.
   const rest=point(160+side*(e.sx+14),mix(e.sy+43,e.sy+37,receive));
   const dx=c[0]-a[0],dy=c[1]-a[1],dist=Math.hypot(dx,dy)||1;
   // Gold grips the base at the forehead. Solve a two-bone bent elbow
   // from native shoulder-to-hem proportions, not an extended sleeve.
   const length=Math.max(106,e.hem-e.sy+38),half=Math.min(length/2,dist/2),bend=Math.sqrt(Math.max(0,(length/2)**2-half**2));
   const raised=point((a[0]+c[0])/2+side*(-dy/dist)*bend,(a[1]+c[1])/2+side*(dx/dist)*bend);
   const b=point(mix(rest[0],raised[0],lift),mix(rest[1],raised[1],lift));
   arm.shape.setAttribute('d',sleeveShape(a,b,c,e.upper*.94,e.upper*.73,e.fore*.8));
   arm.outline?.setAttribute('d',sleeveVisibleEdge(a,b,c,e.upper*.94,e.upper*.73,e.fore*.8));
   const seam=point(mix(a[0],b[0],.76),mix(a[1],b[1],.76));arm.seam.setAttribute('d','M'+pt(seam)+' Q'+pt(b)+' '+pt(point(mix(b[0],c[0],.84),mix(b[1],c[1],.84))));
   if(arm.short){const k=point(mix(a[0],b[0],.54),mix(a[1],b[1],.54)),j=point(mix(a[0],k[0],.65),mix(a[1],k[1],.65));arm.short.setAttribute('d',sleeveShape(a,j,k,e.upper*.96,e.upper*.88,e.fore+1));arm.shortOutline?.setAttribute('d',sleeveVisibleEdge(a,j,k,e.upper*.96,e.upper*.88,e.fore+1));}
   if(arm.cuff){const k=point(mix(b[0],c[0],.83),mix(b[1],c[1],.83)),j=point(mix(k[0],c[0],.55),mix(k[1],c[1],.55));arm.cuff.setAttribute('d',sleeveShape(k,j,c,e.fore+1,e.fore+1,e.fore));}
  }
 }
}
window.ElfPodium=Object.freeze({render,ceremonyPose,previewRows:()=>demo.map(r=>({...r}))});
})();