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
function render(host,rows,preview=false,hitLookup=null){
 if(!host)return;
 const ranked=(preview?demo:rows||[]).filter(r=>Number(r.events_finished)>0&&[1,2,3].includes(Number(r.position))).sort((a,b)=>Number(a.position)-Number(b.position)||String(a.player_id).localeCompare(String(b.player_id)));
 if(!ranked.length||!window.ElfAvatar?.celebration){host.hidden=true;host.replaceChildren();signatures.delete(host);return;}
 const hitsFor=r=>!preview&&typeof hitLookup==='function'?(hitLookup(r.player_id)||[]):[];
 const signature=JSON.stringify([preview,ranked.map(r=>[r.player_id,r.position,r.display_name,r.total_points,r.total_points_display,r.avatar_config,r.team_flag?.design,hitsFor(r)])]);
 host.hidden=false;if(signatures.get(host)===signature)return;signatures.set(host,signature);
 const uid=++stageSerial;
 let html='<h2 class="elf-podium-title">'+(preview?'Podium preview':'Championship podium')+'</h2><span aria-hidden="true" class="elf-podium-spark">✦</span><span aria-hidden="true" class="elf-podium-spark">✧</span><span aria-hidden="true" class="elf-podium-spark">✦</span><div class="elf-podium-stage">';
 for(const rank of [2,1,3]){
  const group=ranked.filter(r=>Number(r.position)===rank),visible=group.slice(0,3),count=visible.length,ordinal=rank===1?'1st':rank===2?'2nd':'3rd';
  html+='<section class="elf-podium-place" data-rank="'+rank+'" aria-label="'+ordinal+' place'+(group.length>1?' (tied)':'')+'"><div class="elf-podium-occupants" data-count="'+count+'">';
  visible.forEach((r,i)=>{html+='<figure class="elf-podium-figure" style="--podium-delay:-'+(rank*1.23+i*.87).toFixed(2)+'s"><figcaption title="'+safe(r.display_name)+'">'+safe(r.display_name)+'</figcaption>'+ElfAvatar.celebration(r.avatar_config,r.team_flag,rank+i,hitsFor(r))+'</figure>';});
  if(group.length>visible.length)html+='<span class="elf-podium-extra">+'+(group.length-visible.length)+' tied</span>';
  html+='</div><div class="elf-podium-tier">'+tierArt(rank,ordinal,group.length?String(group[0].total_points_display??group[0].total_points).replace(/^(-?\d+)/,digits=>digits.replace(/\B(?=(\d{3})+(?!\d))/g,",")):null,uid)+'</div></section>';
 }
 host.innerHTML=html+'</div>';
}
window.ElfPodium=Object.freeze({render});
})();