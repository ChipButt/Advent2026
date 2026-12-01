(function(){
"use strict";
const safe=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const demo=[
 {player_id:"demo-gold",position:1,display_name:"Elf One",total_points:100,events_finished:1,avatar_config:{hat:2,outfit:3,outfitColor:2},team_flag:{design:{shape:"rectangle",pattern:"horizontal",symbol:"snowflake",primary:"#b92f45",secondary:"#22663e",emblem:"#f8f5ee"}}},
 {player_id:"demo-silver",position:2,display_name:"Elf Two",total_points:76,events_finished:1,avatar_config:{skin:4,hair:4,hat:1,outfit:2,outfitColor:3}},
 {player_id:"demo-bronze",position:3,display_name:"Elf Three",total_points:58,events_finished:1,avatar_config:{skin:2,hair:5,hat:3,outfit:5,outfitColor:4}}
];
const signatures=new WeakMap();
function render(host,rows,preview=false){
 if(!host)return;
 const ranked=(preview?demo:rows||[]).filter(r=>Number(r.events_finished)>0&&[1,2,3].includes(Number(r.position))).sort((a,b)=>Number(a.position)-Number(b.position)||String(a.player_id).localeCompare(String(b.player_id)));
 if(!ranked.length||!window.ElfAvatar?.celebration){host.hidden=true;host.replaceChildren();signatures.delete(host);return;}
 const signature=JSON.stringify([preview,ranked.map(r=>[r.player_id,r.position,r.display_name,r.total_points,r.avatar_config,r.team_flag?.design])]);
 host.hidden=false;if(signatures.get(host)===signature)return;signatures.set(host,signature);
 let html='<h2 class="elf-podium-title">'+(preview?'Podium preview':'Championship podium')+'</h2><span aria-hidden="true" class="elf-podium-spark">✦</span><span aria-hidden="true" class="elf-podium-spark">✧</span><span aria-hidden="true" class="elf-podium-spark">✦</span><div class="elf-podium-stage">';
 for(const rank of [2,1,3]){
  const group=ranked.filter(r=>Number(r.position)===rank),visible=group.slice(0,3),count=visible.length,ordinal=rank===1?'1st':rank===2?'2nd':'3rd';
  html+='<section class="elf-podium-place" data-rank="'+rank+'" aria-label="'+ordinal+' place'+(group.length>1?' (tied)':'')+'"><div class="elf-podium-occupants" data-count="'+count+'">';
  visible.forEach((r,i)=>{html+='<figure class="elf-podium-figure" style="--podium-delay:-'+(rank*1.23+i*.87).toFixed(2)+'s"><figcaption title="'+safe(r.display_name)+'">'+safe(r.display_name)+'</figcaption>'+ElfAvatar.celebration(r.avatar_config,r.team_flag,rank+i)+'</figure>';});
  if(group.length>visible.length)html+='<span class="elf-podium-extra">+'+(group.length-visible.length)+' tied</span>';
  html+='</div><div class="elf-podium-tier"><strong class="elf-podium-rank">'+ordinal+'</strong>'+(group.length?'<span class="elf-podium-points">'+safe(Number(group[0].total_points).toLocaleString("en-GB"))+' pts</span>':'')+'</div></section>';
 }
 host.innerHTML=html+'</div>';
}
window.ElfPodium=Object.freeze({render});
})();