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
function warmRig(){if(rigPromise)return rigPromise;rigPromise=new Promise((resolve,reject)=>{const f=document.createElement('iframe');rigFrame=f;f.title='Podium companion artwork';f.setAttribute('aria-hidden','true');f.tabIndex=-1;f.style.cssText='position:fixed;left:-10000px;top:0;width:240px;height:240px;visibility:hidden;pointer-events:none';f.src='./assets/companion-rig/index.html?garden=1&v=102-podium-cottage-scale';document.body.append(f);const deadline=Date.now()+25000;function check(){try{const rig=f.contentWindow?.preview;if(rig?.ready&&rig.gardenDraw){resolve(rig);return;}if(rig?.error)throw Error(rig.error);}catch(e){reject(e);return;}if(Date.now()>deadline){reject(Error('Companion artwork unavailable'));return;}setTimeout(check,100);}check();}).catch(()=>{rigFrame?.remove();rigFrame=null;rigPromise=null;return null;});return rigPromise;}
function stopPetTimer(){if(petTimer){clearTimeout(petTimer);petTimer=0;}}
async function paintPets(){stopPetTimer();for(const [host,entries] of companionEntries){if(!host.isConnected||!entries.length)companionEntries.delete(host);}const active=()=>[...companionEntries].filter(([host])=>!document.hidden&&host.dataset.paused!=='true'&&!host.hidden&&host.getClientRects().length);if(!active().length)return;const rig=await warmRig();if(!rig||petTimer)return;function tick(){petTimer=0;const hosts=active();if(!hosts.length)return;const now=performance.now(),reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;for(const [host,entries] of hosts){for(const e of entries){if(!e.canvas.isConnected)continue;try{if(!e.drawn||!reduced){const drawn=rig.gardenDraw(e,(now/1000+e.phase)%6.7,e.canvas);if(drawn&&!e.drawn){layoutPair(e);e.drawn=true;e.canvas.classList.add('podium-pet-ready');}}}catch{}}}if(!reduced)petTimer=setTimeout(tick,Math.max(16,66-(performance.now()-now)));}tick();}
function watchHost(host){if(host.dataset.petWatched)return;host.dataset.petWatched='true';new MutationObserver(()=>{if(host.dataset.paused==='true')return;void paintPets();}).observe(host,{attributes:true,attributeFilter:['data-paused']});}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPetTimer();else void paintPets();});
function render(host,rows,preview=false,hitLookup=null,companionLookup=null){
 if(!host)return;
 const ranked=(preview?demo:rows||[]).filter(r=>Number(r.events_finished)>0&&[1,2,3].includes(Number(r.position))).sort((a,b)=>Number(a.position)-Number(b.position)||String(a.player_id).localeCompare(String(b.player_id)));
 if(ranked.length&&!window.ElfAvatar?.celebration){host.hidden=true;host.replaceChildren();signatures.delete(host);companionEntries.delete(host);return;}
 const hitsFor=r=>!preview&&typeof hitLookup==='function'?(hitLookup(r.player_id)||[]):[];
 const petFor=r=>!preview&&typeof companionLookup==='function'?safePet(companionLookup(r.player_id)):null;
 const signature=JSON.stringify([preview,ranked.map(r=>[r.player_id,r.position,r.display_name,r.total_points,r.total_points_display,r.avatar_config,r.team_flag?.design,hitsFor(r),petFor(r)])]);
 host.hidden=false;if(signatures.get(host)===signature)return;signatures.set(host,signature);
 const uid=++stageSerial,entries=[];
 let html='<h2 class="elf-podium-title">'+(preview?'Podium preview':'Championship podium')+'</h2><span aria-hidden="true" class="elf-podium-spark">✦</span><span aria-hidden="true" class="elf-podium-spark">✧</span><span aria-hidden="true" class="elf-podium-spark">✦</span><div class="elf-podium-stage">';
 for(const rank of [2,1,3]){
  const group=ranked.filter(r=>Number(r.position)===rank),visible=group.slice(0,3),count=visible.length,ordinal=rank===1?'1st':rank===2?'2nd':'3rd';
  html+='<section class="elf-podium-place" data-rank="'+rank+'" aria-label="'+ordinal+' place'+(group.length>1?' (tied)':'')+'"><div class="elf-podium-occupants" data-count="'+count+'">';
  visible.forEach((r,i)=>{
   const pet=petFor(r),index=entries.length;
   // Scale from the real species and saved size. The canvas has a square
   // transparent backing, grounded at the same deck as the elf.
   const scale=pet?petScale(pet):0,elfFraction=pet?visibleElfFraction(r.avatar_config,r.team_flag):1,layout=pet?pairLayout(scale,1,elfFraction):null;
   html+='<figure class="elf-podium-figure'+(pet?' has-companion':'')+'" style="--podium-delay:-'+(rank*1.23+i*.87).toFixed(2)+'s'+(layout?';--podium-pet-height:'+(layout.height*100).toFixed(1)+'%;--podium-pair-scale:'+layout.fit+';--podium-elf-x:'+(layout.elfX*100)+'%;--podium-pet-x:'+(layout.petX*100)+'%':'')+'"><figcaption title="'+safe(r.display_name)+'">'+safe(r.display_name)+'</figcaption>'+ElfAvatar.celebration(r.avatar_config,r.team_flag,rank+i,hitsFor(r));
   if(pet){html+='<canvas class="elf-podium-companion" width="384" height="384" data-podium-pet="'+index+'" role="img" aria-label="'+safe(pet.name||pet.species)+'"></canvas>';entries.push({spec:pet.species,appearance:pet.appearance||{},snowHits:pet.snowHits||[],asleep:false,podium:true,ratio:scale,elfFraction,rect:null,phase:rank*.57+i*.82});}
   html+='</figure>';
  });
  if(group.length>visible.length)html+='<span class="elf-podium-extra">+'+(group.length-visible.length)+' tied</span>';
  html+='</div><div class="elf-podium-tier">'+tierArt(rank,ordinal,group.length?String(group[0].total_points_display??group[0].total_points).replace(/^(-?\d+)/,digits=>digits.replace(/\B(?=(\d{3})+(?!\d))/g,",")):null,uid)+'</div></section>';
 }
 host.innerHTML=html+'</div>';const canvases=host.querySelectorAll('[data-podium-pet]');for(const c of canvases){const entry=entries[Number(c.dataset.podiumPet)];if(entry)entry.canvas=c;}companionEntries.set(host,entries.filter(e=>e.canvas));watchHost(host);void paintPets();
}
window.ElfPodium=Object.freeze({render});
})();