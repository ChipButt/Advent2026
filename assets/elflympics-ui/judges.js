/* Elflympics official judges: shared, optional art-backed speech system. */
(function(){
"use strict";
const base=new URL("./judges/",document.currentScript.src);
const cast=Object.freeze({cal:{name:"Callie Ender",short:"Cal"},ad:{name:"Adam Venting",short:"Ad"}});
// Normalized vertical mouth coordinates measured on the eight approved PNGs.
const mouthY=Object.freeze({
 "cal-badge-right":.312,"cal-badge-left":.350,
 "ad-badge-right":.324,"ad-badge-left":.308,
 "cal-full-right":.180,"cal-full-left":.181,
 "ad-full-right":.180,"ad-full-left":.179
});
const paths=[];for(const c of Object.keys(cast))for(const p of ["full","badge"])for(const d of ["left","right"])paths.push(c+"-"+p+"-"+d+".png");
const asset=(id,pose,direction)=>new URL(id+"-"+pose+"-"+direction+".png",base).href;
let verified=null;
function ready(){
 if(!verified)verified=fetch(new URL("manifest.json",base),{cache:"no-cache"}).then(async r=>{
  if(!r.ok)return false;
  const m=await r.json();
  return paths.every(p=>Object.values(m.characters||{}).some(c=>Object.values(c.poses||{}).some(a=>a.file===p)));
 }).catch(()=>false);
 return verified;
}
const artCache=new Map();
const load=url=>{if(!artCache.has(url))artCache.set(url,new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>{artCache.delete(url);resolve(null)};img.src=url;}));return artCache.get(url)};
const preload=()=>Promise.all(paths.map(p=>load(new URL(p,base).href)));
function create(host,{mode="overlay"}={}){
 const root=document.createElement("div");root.className="elf-judge elf-judge--"+mode;root.hidden=true;
 const portrait=document.createElement("img");portrait.className="elf-judge-portrait";portrait.alt="";portrait.draggable=false;
 const bubble=document.createElement("div");bubble.className="elf-judge-bubble";
 const copy=document.createElement("span");copy.className="elf-judge-copy";bubble.append(copy);
 root.append(portrait,bubble);host.append(root);
 let generation=0,activeAnchor=null,activeMouth=.31,scheduled=0;
 function align(){
  if(root.hidden)return;
  const p=portrait.getBoundingClientRect(),b=bubble.getBoundingClientRect();
  if(!p.height||!b.height)return;
  // Place the bubble around the mouth when possible. Long dialogue sits higher,
  // with its pointer still located at the mouth, not the midpoint of the bubble.
  const y=p.height*activeMouth;
  const inset=Math.max(0,y-b.height/2);
  bubble.style.marginTop=inset.toFixed(2)+"px";
  const compact=host.id==="demoCaptionArea";
  if(compact){
   bubble.style.setProperty("--caption-shift","0px");
   const natural=bubble.getBoundingClientRect(),bounds=host.getBoundingClientRect();
   const shift=Math.max(bounds.top+3-natural.top,Math.min(bounds.bottom-3-natural.bottom,p.top+y-(natural.top+natural.height/2)));
   bubble.style.setProperty("--caption-shift",shift.toFixed(2)+"px");
  }
  const bp=bubble.getBoundingClientRect();
  const target=p.top+y-bp.top-2;
  const min=Math.min(compact?14:22,bp.height/2);const tail=Math.max(min,Math.min(bp.height-min,target));
  bubble.style.setProperty("--tail-y",tail.toFixed(2)+"px");
  if(activeAnchor&&mode==="overlay"){
   const h=host.getBoundingClientRect(),r=root.getBoundingClientRect();
   const top=Math.max(4,Math.min(h.height-r.height-4,activeAnchor.y-r.height-12));
   root.style.top=top+"px";root.style.bottom="auto";
  }
 }
 function scheduleAlign(){
  if(scheduled)return;
  scheduled=requestAnimationFrame(()=>{scheduled=0;align()});
 }
 const observer=new ResizeObserver(scheduleAlign);
 observer.observe(portrait);observer.observe(bubble);observer.observe(host);
 if(document.fonts)document.fonts.ready.then(scheduleAlign);
 async function show({judge="cal",pose="badge",side="left",text="",anchor=null}={}){
  const g=++generation;
  if(!cast[judge]||!["full","badge"].includes(pose)||!["left","right"].includes(side)||!await ready()||g!==generation)return false;
  const direction=side==="left"?"right":"left",url=asset(judge,pose,direction);
  const art=await load(url);if(!art||g!==generation)return false;
  activeMouth=mouthY[judge+"-"+pose+"-"+direction];activeAnchor=anchor;
  root.dataset.side=side;root.dataset.pose=pose;portrait.src=url;portrait.alt=cast[judge].name;
  portrait.style.aspectRatio=art.naturalWidth+" / "+art.naturalHeight;
  root.style.top="";root.style.bottom="";bubble.style.marginTop="0px";
  copy.textContent=text;root.hidden=false;align();scheduleAlign();
  return true;
 }
 function hide(){generation++;root.hidden=true;}
 function destroy(){hide();observer.disconnect();if(scheduled)cancelAnimationFrame(scheduled);root.remove();}
 return {show,hide,destroy,root};
}
window.ElfJudges=Object.freeze({cast,asset,ready,create,preload});
})();