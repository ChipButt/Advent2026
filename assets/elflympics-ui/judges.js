/* Elflympics official judges: shared, optional art-backed speech system. */
(function(){
"use strict";
const base=new URL("./judges/",document.currentScript.src);
const cast=Object.freeze({cal:{name:"Callie Ender",short:"Cal"},ad:{name:"Adam Venting",short:"Ad"}});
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
const load=url=>new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(true);img.onerror=()=>resolve(false);img.src=url;});
function create(host,{mode="overlay"}={}){
 const root=document.createElement("div");root.className="elf-judge elf-judge--"+mode;root.hidden=true;
 const portrait=document.createElement("img");portrait.className="elf-judge-portrait";portrait.alt="";portrait.draggable=false;
 const bubble=document.createElement("div");bubble.className="elf-judge-bubble";
 const copy=document.createElement("span");copy.className="elf-judge-copy";bubble.append(copy);
 root.append(portrait,bubble);host.append(root);
 let generation=0;
 async function show({judge="cal",pose="badge",side="left",text="",anchor=null}={}){
  const g=++generation;root.hidden=true;
  if(!cast[judge]||!["full","badge"].includes(pose)||!["left","right"].includes(side)||!await ready()||g!==generation)return false;
  const url=asset(judge,pose,side==="left"?"right":"left");
  if(!await load(url)||g!==generation)return false;
  root.dataset.side=side;root.dataset.pose=pose;portrait.src=url;portrait.alt=cast[judge].name;
  copy.textContent=text;root.hidden=false;
  if(anchor&&mode==="overlay"){
   const h=host.getBoundingClientRect(),r=root.getBoundingClientRect();
   const y=Math.max(4,Math.min(h.height-r.height-4,anchor.y-r.height-12));
   root.style.top=y+"px";root.style.bottom="auto";
  }else{root.style.top="";root.style.bottom="";}
  return true;
 }
 function hide(){generation++;root.hidden=true;}
 function destroy(){hide();root.remove();}
 return {show,hide,destroy,root};
}
window.ElfJudges=Object.freeze({cast,asset,ready,create});
})();