// Christmas Day closing ceremony. Injected inside the player runtime, after
// the village and guide bridges. Workshop preview never edits competition data.
(function installFinale(){
"use strict";
const cutoff=Date.parse("2026-12-25T00:30:00Z");
const isolated=conf.isolated===true&&location.hostname==="elflympics-workshop-2026.pages.dev";
const previewRequested=isolated&&new URLSearchParams(location.search).get("preview-ceremony")==="1";
if(workshop)return;
const awards=[
 ["dedication","Dedicated Competitor","24 events completed","🏅"],
 ["spirit","Spirit of Christmas","Gifts sent","🎁"],
 ["snowball","Snowball Champion","Successful snowball hits","❄️"],
 ["personal","Personal Awards Champion","Personal awards collected","🏆"]
];
const medalNames={3:"Bronze",2:"Silver",1:"Gold"};
const logo="./assets/elflympics-logo-approved.png";
const dialog=document.createElement("dialog");dialog.id="elfFinale";dialog.setAttribute("aria-label","Elflympics Closing Ceremony");
dialog.innerHTML='<div class="finale-shell"><header class="finale-header"><img src="'+logo+'" alt="Elflympics 2026"><strong>Closing Ceremony</strong><button class="finale-close" type="button" aria-label="Close ceremony">×</button></header><main class="finale-main"><div class="finale-arena" aria-label="Elflympics celebration arena"><div class="finale-sky" aria-hidden="true"></div><div class="finale-fireworks" aria-hidden="true"></div><div class="finale-mountains" aria-hidden="true"></div><div class="finale-forest" aria-hidden="true"></div><div class="finale-snowfield" aria-hidden="true"></div><div class="finale-stage-lights" aria-hidden="true"></div><div class="finale-stage"><section class="elf-podium finale-podium" aria-label="Medal podium" data-paused="true"></section></div><div class="finale-crowd-scroll" aria-label="Competitor crowd"><div class="finale-crowd"></div></div></div><div class="finale-announcement"><div class="finale-card"><div class="finale-copy" aria-live="polite"></div><div class="finale-support"></div></div></div></main><footer class="finale-controls"><button type="button" class="finale-back">‹ Back</button><div class="finale-track" role="progressbar" aria-label="Ceremony progress"><i></i></div><span class="finale-counter"></span><button type="button" class="finale-next">Next ›</button></footer></div>';
document.body.append(dialog);
const style=document.createElement("style");style.textContent=`
#elfFinale{position:fixed;inset:0;margin:0!important;width:100%!important;max-width:none!important;height:100%;height:100dvh;max-height:none!important;padding:0!important;border:0!important;border-radius:0!important;color:#fff7e0;background:#0c243a;box-sizing:border-box;overflow:hidden;z-index:9999;font-family:inherit}
#elfFinale::backdrop{background:#071c24}#elfFinale [hidden]{display:none!important}
#elfFinale .finale-shell{height:100%;max-width:680px;margin:auto;display:flex;flex-direction:column;box-sizing:border-box;background:#0b2335;overflow:hidden;position:relative;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}
#elfFinale .finale-header{display:flex;align-items:center;gap:10px;padding:6px 12px;flex:none;background:#071b2b;color:#fff1c9}
#elfFinale .finale-header img{width:42px;height:42px;object-fit:contain}#elfFinale .finale-header strong{flex:1;font-size:20px;text-align:center;line-height:1.1}
#elfFinale button{font-family:inherit;cursor:pointer;border:0;border-radius:30px;min-height:42px;color:#fff4d5;background:#204354;font-weight:800;font-size:15px;padding:8px 15px}
#elfFinale button:disabled{opacity:.35;cursor:default}#elfFinale .finale-close{font-size:25px;padding:0;width:42px;min-width:42px;background:transparent}
#elfFinale .finale-main{min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;text-align:center;position:relative;background:#0a2234}
#elfFinale .finale-arena{position:relative;flex:1 0 275px;min-height:275px;overflow:hidden;isolation:isolate;background:#1c4669}
#elfFinale .finale-sky{position:absolute;inset:0;background:radial-gradient(ellipse at 48% 37%,#76c0c967 0%,transparent 43%),radial-gradient(ellipse at 17% 22%,#a3e0c960 0,transparent 30%),linear-gradient(180deg,#07142e 0%,#15365a 43%,#487f98 77%,#a0c3cc 100%)}
#elfFinale .finale-sky:after{content:"";position:absolute;inset:0;background:radial-gradient(circle,#fff8cc 0 1px,transparent 1.6px) 15px 6px/57px 53px,radial-gradient(circle,#d8efff 0 .6px,transparent 1.3px) 12px 21px/31px 43px;opacity:.62}
#elfFinale .finale-mountains{position:absolute;inset:25% -5% 19%;background:linear-gradient(175deg,#baebfa,#416c8b 42%,#1d4669 100%);clip-path:polygon(0 60%,12% 21%,20% 51%,33% 5%,48% 53%,60% 15%,73% 55%,86% 9%,100% 56%,100% 100%,0 100%);opacity:.64}
#elfFinale .finale-forest{position:absolute;inset:35% 0 22%;pointer-events:none}
#elfFinale .finale-pine{position:absolute;bottom:var(--y);left:var(--x);width:var(--w);height:var(--h);background:linear-gradient(107deg,#1b5361 0 50%,#153c52 51%);clip-path:polygon(50% 0,67% 27%,59% 27%,81% 49%,70% 49%,95% 76%,58% 76%,58% 100%,42% 100%,42% 76%,5% 76%,30% 49%,19% 49%,41% 27%,33% 27%);opacity:.9}
#elfFinale .finale-pine:after{content:"";position:absolute;inset:0;background:#c5e8ed;clip-path:polygon(50% 0,65% 24%,53% 20%,47% 24%,38% 20%,34% 27%,43% 11%);opacity:.8}
#elfFinale .finale-snowfield{position:absolute;left:-12%;right:-12%;bottom:-3%;height:48%;border-radius:48% 48% 0 0 / 24% 24% 0 0;background:radial-gradient(ellipse at 50% 9%,#f8fcfc 0,#bddae4 42%,#698da4 100%);box-shadow:0 -3px 24px #c9f2fc40}
#elfFinale .finale-stage-lights{position:absolute;inset:0;background:conic-gradient(from 350deg at 0% 70%,transparent 0deg,#fff4b12e 25deg,transparent 41deg),conic-gradient(from 315deg at 100% 70%,transparent 0deg,#fff4b12b 21deg,transparent 35deg);pointer-events:none}
#elfFinale .finale-stage{position:absolute;left:0;right:0;top:16%;bottom:29%;display:flex;align-items:end;justify-content:center;z-index:2;pointer-events:none}
#elfFinale .finale-stage:before{position:absolute;content:"";width:82%;max-width:520px;height:20%;bottom:-4%;border-radius:50%;background:radial-gradient(ellipse,#284f6f65,#3b678780 49%,transparent 70%);z-index:-1}
#elfFinale .finale-podium{position:relative!important;z-index:2;width:min(76%,390px);max-width:100%;margin:0!important;min-height:0!important;border:0!important;padding:0!important;border-radius:0!important;overflow:visible!important;box-shadow:none!important;background:transparent!important;isolation:auto!important}
#elfFinale .finale-podium:before,#elfFinale .finale-podium:after,#elfFinale .elf-podium-spark,#elfFinale .elf-podium-title{display:none!important}
#elfFinale .finale-podium .elf-podium-stage{min-height:0!important;max-width:none!important;padding:0!important;gap:1px}
#elfFinale .finale-podium .elf-podium-place.is-revealing .elf-podium-figure{animation:finale-entrance .55s ease-out both}
@keyframes finale-entrance{from{opacity:0;transform:translateY(18px) scale(.85)}to{opacity:1;transform:translateY(0) scale(1)}}
#elfFinale .finale-podium .elf-podium-figure.is-spotlight .podium-elf-svg{filter:drop-shadow(0 0 6px #ffec9c)}
#elfFinale .finale-podium .elf-podium-figure figcaption{font-size:clamp(9px,2.5vw,13px);color:#fff6d5;text-shadow:0 1px 3px #0a2540,0 1px 4px #0a2540}
#elfFinale .finale-crowd-scroll{position:absolute;z-index:4;bottom:0;left:0;right:0;height:33%;display:flex;justify-content:safe center;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;scrollbar-color:#b1d3e3 #244961;overscroll-behavior-x:contain}
#elfFinale .finale-crowd{position:relative;flex:0 0 auto;width:max(100%,var(--crowd-width,100%));min-width:100%;height:100%;max-width:2500px}
#elfFinale .crowd-row{position:absolute;inset-inline:0;bottom:var(--row-bottom);height:var(--row-height);display:flex;justify-content:center;align-items:end;gap:0;z-index:var(--row-z);transform:translateX(var(--row-shift,0px))}
#elfFinale .crowd-elf{position:relative;height:auto;max-height:100%;aspect-ratio:320/492;width:var(--elf-width);min-width:0;flex:0 0 var(--elf-width);margin:0 -3px;display:flex;align-items:end;justify-content:center;transform-origin:50% 95%;animation:crowd-cheer 3.9s ease-in-out infinite;animation-delay:var(--delay)}
#elfFinale .crowd-elf img{width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 2px 1px #2340525c)}
#elfFinale .crowd-elf.is-spotlight img{filter:drop-shadow(0 0 5px #ffec9c) drop-shadow(0 2px 2px #785c1c)}
#elfFinale .crowd-elf.is-you:after{content:"YOU";position:absolute;top:4%;left:50%;transform:translate(-50%,-45%);font-size:8px;color:#203a4f;background:#ffe5a2;padding:1px 4px;border-radius:7px;font-weight:900;white-space:nowrap;line-height:1.2}
#elfFinale .finale-fireworks{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden}
#elfFinale .finale-firework{position:absolute;width:0;height:0;left:var(--x);top:var(--y);animation:finale-burst 4.2s var(--d) infinite both}
#elfFinale .finale-firework i{position:absolute;left:0;top:0;width:3px;height:3px;border-radius:50%;background:var(--c);box-shadow:0 0 5px 1px var(--c);transform:translate(var(--dx),var(--dy));opacity:var(--opacity)}
#elfFinale .finale-firework i:after{content:"";position:absolute;width:2px;height:15px;left:.5px;top:-3px;transform-origin:center 1px;transform:rotate(var(--angle));background:linear-gradient(var(--c),transparent);border-radius:80%}
#elfFinale .finale-announcement{position:relative;flex:0 0 auto;min-height:0;padding:12px 15px 8px;background:linear-gradient(180deg,#183a4f,#0a2335 60%);box-shadow:0 -4px 18px #17354a55}
#elfFinale .finale-copy,#elfFinale .finale-support{position:relative;z-index:1}
#elfFinale .finale-copy{animation:finale-in .4s ease both}
#elfFinale .finale-eyebrow{display:block;color:#ffe0a0;font-size:10px;letter-spacing:.15em;text-transform:uppercase;font-weight:850;margin-bottom:4px}
#elfFinale h1{font-size:clamp(23px,6vw,34px);line-height:1.05;color:#fff3cd;margin:1px 0 4px;text-shadow:0 2px 8px #0007;font-weight:850}
#elfFinale p{font-size:14px;line-height:1.3;margin:4px auto;max-width:39em;color:#fff3dc}
#elfFinale .finale-medal{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;font-size:18px;font-weight:900;box-shadow:0 2px 12px #0008,inset 0 0 0 3px #fff6;color:#42260d;margin:0 0 4px}
#elfFinale .medal-1{background:linear-gradient(140deg,#fff1aa,#e0a432)}#elfFinale .medal-2{background:linear-gradient(140deg,#f4f9ff,#a4b4c6)}#elfFinale .medal-3{background:linear-gradient(140deg,#ffd8a5,#b16a3a)}
#elfFinale .finale-names{display:flex;justify-content:center;flex-wrap:wrap;gap:2px 9px;margin:5px auto 0;font-size:18px;font-weight:850;overflow-wrap:anywhere;color:#fff1bf}
#elfFinale .finale-names span:not(:last-child):after{content:" ·";color:#c7dcea}
#elfFinale .finale-award-icon{font-size:34px;line-height:1}
#elfFinale .finale-stats{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 14px;margin:8px 0 0}
#elfFinale .finale-stat{display:grid;gap:2px;align-content:center;min-width:74px;max-width:140px;padding:0;overflow-wrap:anywhere}
#elfFinale .finale-stat strong{color:#ffdc90;font-size:clamp(18px,5vw,24px);line-height:1.05}#elfFinale .finale-stat small{color:#f7eedd;font-size:10px;line-height:1.2}
#elfFinale .finale-controls{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;background:#071b2b}
#elfFinale .finale-track{height:3px;flex:1;background:#e7d9bf30;border-radius:9px;overflow:hidden}#elfFinale .finale-track i{height:100%;display:block;background:linear-gradient(90deg,#c9943f,#ffdf8c);transition:width .35s}
#elfFinale .finale-counter{font-size:11px;color:#f0d6a1;white-space:nowrap}
#elfFinale .finale-next{background:linear-gradient(#ffe4a2,#cc9542);color:#33200d;min-width:90px}#elfFinale .finale-back{min-width:68px}
#elfFinale .finale-preview{display:block;color:#b3c9d5;font-size:10px;margin-top:3px}
@keyframes finale-burst{0%,8%{opacity:0;transform:scale(.03)}15%{opacity:1;transform:scale(.3)}38%{opacity:.95;transform:scale(1)}72%,100%{opacity:0;transform:scale(1.26) translateY(14px)}}
@keyframes crowd-cheer{0%,100%{transform:translateY(0) rotate(-1deg)}28%{transform:translateY(-2%) rotate(1.5deg)}34%{transform:translateY(-7%) rotate(-2deg)}41%,65%{transform:translateY(0) rotate(1deg)}}
@keyframes finale-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
@media(max-height:640px){#elfFinale .finale-header img{width:32px;height:32px}#elfFinale .finale-header strong{font-size:17px}#elfFinale .finale-arena{min-height:230px;flex-basis:230px}#elfFinale .finale-announcement{padding:7px 10px 5px}#elfFinale h1{font-size:22px}#elfFinale p{font-size:12px}#elfFinale .finale-podium{width:min(66%,330px)}#elfFinale .finale-stat{min-width:65px}}
@media(min-width:600px){#elfFinale .finale-stage{top:18%;bottom:27%}#elfFinale .finale-podium{width:min(62%,410px)}#elfFinale .finale-crowd-scroll{height:31%}}
@media(prefers-reduced-motion:reduce){#elfFinale *,#elfFinale *::before,#elfFinale *::after{animation:none!important;transition:none!important}#elfFinale .finale-firework{opacity:.4}}

/* Special awards and personal totals are discrete celebration cards over
   the completed medal ceremony; the background is not another result card. */
#elfFinale .finale-main.is-popup{overflow:hidden}
#elfFinale .finale-main.is-popup .finale-announcement{position:absolute;inset:0;z-index:10;display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;background:rgba(5,20,34,.70);box-shadow:none;overflow:hidden}
#elfFinale .finale-main.is-popup .finale-card{width:min(100%,375px);max-height:100%;box-sizing:border-box;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;border-radius:25px;border:2px solid #d6b775;background:radial-gradient(ellipse at 50% 1%,#416573 0,transparent 55%),linear-gradient(155deg,#183b4c,#102a39 63%,#16313f);box-shadow:0 12px 45px #0009,inset 0 0 0 3px #efd08e19;position:relative;padding:22px 16px 17px;animation:finale-card-in .32s ease-out both}
#elfFinale .finale-main.is-popup .finale-card:before{content:"";position:absolute;top:0;left:25%;right:25%;height:3px;background:linear-gradient(90deg,transparent,#fff1ab,transparent);pointer-events:none}
#elfFinale .finale-main.is-popup .finale-eyebrow{font-size:11px;margin:5px 0 8px}
#elfFinale .finale-main.is-popup h1{font-size:clamp(23px,6.5vw,32px);margin-bottom:7px}
#elfFinale .finale-main.is-popup p{font-size:14px;line-height:1.35}
#elfFinale .finale-main.is-popup .finale-award-icon{font-size:53px;line-height:1.05;margin-bottom:8px;filter:drop-shadow(0 0 10px #fbd4817a)}
#elfFinale .finale-winners{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:15px 0 9px}
#elfFinale .finale-winner{display:grid;justify-items:center;align-content:start;gap:6px;min-width:80px;max-width:145px;flex:1 1 86px;padding:4px;overflow-wrap:anywhere}
#elfFinale .finale-winner img.competitor-avatar,#elfFinale .finale-player img.competitor-avatar{display:block;object-fit:contain;border-radius:50%;background:#d8eef1;border:3px solid #ecd09b;box-shadow:0 3px 8px #081d2a90}
#elfFinale .finale-winner img.competitor-avatar{width:76px!important;height:76px!important}
#elfFinale .finale-winner strong{font-size:15px;color:#fff1ce;line-height:1.2}
#elfFinale .finale-player{display:grid;place-items:center;margin:12px 0}
#elfFinale .finale-player img.competitor-avatar{width:90px!important;height:90px!important}
#elfFinale .finale-main.is-popup .finale-stats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 4px}
#elfFinale .finale-main.is-popup .finale-stat{max-width:none;min-height:64px;padding:8px 4px;border:1px solid #d6b77566;border-radius:12px;background:#ffffff0a;box-sizing:border-box}
#elfFinale .finale-main.is-popup .finale-stat:last-child{grid-column:1/-1}
#elfFinale .finale-main.is-popup .finale-stat strong{font-size:clamp(22px,6vw,28px)}
#elfFinale .finale-main.is-popup .finale-stat small{font-size:11px}
#elfFinale .finale-main.is-popup .finale-arena .crowd-elf,#elfFinale .finale-main.is-popup .finale-firework{animation-play-state:paused!important}
#elfFinale .finale-popup-value{color:#ffdf90;font-size:31px!important;line-height:1.05!important;margin:10px 0 3px!important;font-weight:800}
#elfFinale .finale-popup-label{color:#fff1d3}
@keyframes finale-card-in{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}
@media(max-height:620px){#elfFinale .finale-main.is-popup .finale-card{padding:12px 13px 10px}#elfFinale .finale-player img.competitor-avatar{width:64px!important;height:64px!important}#elfFinale .finale-main.is-popup .finale-stat{min-height:47px;padding:5px 3px}#elfFinale .finale-main.is-popup .finale-award-icon{font-size:37px}#elfFinale .finale-winner img.competitor-avatar{width:62px!important;height:62px!important}}
@media(prefers-reduced-motion:reduce){#elfFinale .finale-main.is-popup .finale-card{animation:none!important}}
`;
document.head.append(style);
const copy=dialog.querySelector(".finale-copy"),support=dialog.querySelector(".finale-support"),podium=dialog.querySelector(".finale-podium"),main=dialog.querySelector(".finale-main"),crowd=dialog.querySelector(".finale-crowd"),crowdScroll=dialog.querySelector(".finale-crowd-scroll"),forest=dialog.querySelector(".finale-forest"),fireworkLayer=dialog.querySelector(".finale-fireworks");
const next=dialog.querySelector(".finale-next"),back=dialog.querySelector(".finale-back"),close=dialog.querySelector(".finale-close"),track=dialog.querySelector(".finale-track"),counter=dialog.querySelector(".finale-counter");
const entry=document.createElement("button");entry.id="elfFinaleEntry";entry.type="button";entry.className="primary full";entry.hidden=true;
const entryHost=document.querySelector("#standingsView .workshop-standing-menu")||document.querySelector("#standingsView .wrap.content");entryHost?.prepend(entry);
let owner=null,payload=null,slides=[],index=0,loading=false,lastTry=0,previewOpened=false,autoPausedOwner=null,previouslyFocused=null;
const finalReady=()=>Date.now()>=cutoff;
const current=()=>state.session?.user?.id;
const seenKey=id=>"elflympics-final-ceremony-v1:"+id;
const seen=id=>{try{return localStorage.getItem(seenKey(id))==="complete"}catch{return false}};
const safeToOpen=id=>winterCurrent(id)&&introCompleteFor(state.session.user)&&!document.hidden&&!state.race&&!document.querySelector("dialog[open]")&&!awardPlaying&&!eventRewardVisual&&!dailyGiftVisual&&!officialStartBusy&&!pendingOfficialSaves&&!familyAuthPending&&!familyBusyFlag&&eventRewardMain();
const mark=()=>{if(owner&&current()===owner&&finalReady()){try{localStorage.setItem(seenKey(owner),"complete")}catch{}}};
const title=(eyebrow,heading,body="")=>'<span class="finale-eyebrow">'+clean(eyebrow)+'</span><h1>'+clean(heading)+'</h1>'+(body?'<p>'+clean(body)+'</p>':'');
const names=rows=>'<div class="finale-names">'+rows.map(r=>'<span>'+clean(r.display_name)+'</span>').join("")+'</div>';
const portrait=r=>portraitMarkup(r.avatar_config,"",r.team_flag||null,null);
const points=r=>standingNumber(r.total_points_display,r.total_points);
const stat=(value,label)=>'<div class="finale-stat"><strong>'+clean(value)+'</strong><small>'+clean(label)+'</small></div>';
const ordinal=n=>{const k=Number(n);return k>0?k+([11,12,13].includes(k%100)?"th":({1:"st",2:"nd",3:"rd"}[k%10]||"th")):"Unranked"};
const makeSlides=d=>[
 {type:"intro"},
 ...[3,2,1].map(rank=>({type:"medal",rank})).filter(s=>d.medals.some(r=>Number(r.position)===s.rank)),
 ...awards.filter(a=>d.awards.some(r=>r.kind===a[0])).map(a=>({type:"award",award:a})),
 {type:"personal"},{type:"farewell"},{type:"complete"}
];
// The scenery is persistent: the same real elves remain in the arena as
// medals are awarded. Only the three physically represented podium elves
// per place leave the crowd (additional tied participants remain visible).
const avatarCache=new Map();
let crowdSignature="";
function buildScenery(){
 forest.replaceChildren();
 for(let i=0;i<18;i++){
  const p=document.createElement("i"),x=(i*37+2)%100;
  p.className="finale-pine";p.style.cssText="--x:"+x+"%;--y:"+(i%4)*7+"%;--w:"+(5+(i*3%7))+"%;--h:"+(35+(i*11%57))+"%";forest.append(p);
 }
 fireworkLayer.replaceChildren();
 const colors=["#ffd47e","#ff9b9e","#a4e9ff","#f9f3ca","#93f2cd"];
 for(let b=0;b<6;b++){
  const burst=document.createElement("div");burst.className="finale-firework";
  burst.style.cssText="--x:"+[17,79,49,29,66,94][b]+"%;--y:"+[20,13,10,34,33,28][b]+"%;--d:"+(-b*.76)+"s;--c:"+colors[b%colors.length];
  for(let k=0;k<26;k++){
   const p=document.createElement("i"),a=(k%13)*Math.PI*2/13+(k>=13?.15:0),radius=(k>=13?31:59)+(k%4)*4;
   p.style.cssText="--dx:"+Math.round(Math.cos(a)*radius)+"px;--dy:"+Math.round(Math.sin(a)*radius)+"px;--angle:"+(a*180/Math.PI-90)+"deg;--opacity:"+(k>=13?.62:.95);
   burst.append(p);
  }fireworkLayer.append(burst);
 }
}
function crowdImage(r,i){
 const id=String(r.player_id);
 if(avatarCache.has(id))return avatarCache.get(id);
 const svg=window.ElfAvatar?.celebration(r.avatar_config,r.team_flag||null,i,[]);
 // The approved transparent full-body renderer is used as an image, not
 // inserted as dozens of animated SVG DOM trees. The dance is composited.
 const src=svg?"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg):"";
 avatarCache.set(id,src);return src;
}
function renderCrowd(revealed,spot){
 const placed=new Set([1,2,3].flatMap(rank=>revealed.filter(r=>Number(r.position)===rank).sort((a,b)=>String(a.player_id).localeCompare(String(b.player_id))).slice(0,3).map(r=>r.player_id)));
 const rows=(payload.crowd||[]).filter(r=>!placed.has(r.player_id));
 const signature=JSON.stringify(rows.map(r=>r.player_id)); 
 if(crowdSignature!==signature){
  crowdSignature=signature;crowd.replaceChildren();
  const people=rows.filter(r=>r.player_id!==owner),me=rows.find(r=>r.player_id===owner);
  // Arrange smaller, more distant rows behind a larger foreground row.
  const count=rows.length,n=count<=3?1:count<=12?2:count<=24?3:4,maxCols=Math.ceil(count/n);
  const width=Math.max(0,maxCols*44+16);crowd.style.setProperty("--crowd-width",width+"px");
  const groups=Array.from({length:n},()=>[]);
  for(let i=0;i<people.length;i++)groups[i%n].push(people[i]);
  if(me){const idx=n-1;groups[idx].splice(Math.floor(groups[idx].length/2),0,me);}
  const sizes={1:[94],2:[66,88],3:[55,69,84],4:[46,57,68,82]}[n];
  const bottoms={1:[0],2:[34,0],3:[43,23,0],4:[53,36,17,0]}[n];
  for(let j=0;j<n;j++){
   const row=document.createElement("div");row.className="crowd-row";
   row.style.cssText="--row-height:"+sizes[j]+"%;--row-bottom:"+bottoms[j]+"%;--row-z:"+(j+1)+";--row-shift:"+(j%2===0&&j<n-1?12:0)+"px;--elf-width:clamp(36px,"+(100/Math.max(1,maxCols))+"%, "+(j===n-1?95:78)+"px)";
   for(const [i,r] of groups[j].entries()){
    const fig=document.createElement("figure");fig.className="crowd-elf"+(r.player_id===owner?" is-you":"");fig.dataset.playerId=r.player_id;fig.title=r.display_name;fig.setAttribute("aria-label",r.display_name+(r.player_id===owner?" (you)":""));fig.style.setProperty("--delay",(-((i*1.17+j*.63)%3.9))+"s");
    const img=document.createElement("img");img.alt=r.display_name;img.decoding="async";img.src=crowdImage(r,i+j*11);fig.append(img);row.append(fig);
   }
   crowd.append(row);
  }
  requestAnimationFrame(()=>{crowdScroll.scrollLeft=Math.max(0,(crowdScroll.scrollWidth-crowdScroll.clientWidth)/2);});
 }
 for(const elf of crowd.querySelectorAll(".crowd-elf"))elf.classList.toggle("is-spotlight",spot.has(elf.dataset.playerId));
}
function paint(){
 if(!payload||!slides[index])return;
 const s=slides[index],me=payload.me||{},last=index===slides.length-1;
 copy.innerHTML="";support.innerHTML="";
 const popup=s.type==="award"||s.type==="personal";main.classList.toggle("is-popup",popup);
 const ranks=slides.slice(0,index+1).filter(x=>x.type==="medal").map(x=>x.rank);
 const revealed=payload.medals.filter(r=>ranks.includes(Number(r.position)));
 const spot=new Set();
 if(s.type==="award")for(const r of payload.awards.filter(r=>r.kind===s.award[0]))spot.add(r.player_id);
 if(s.type==="personal")spot.add(owner);
 podium.hidden=false;podium.dataset.paused=String(popup);
 window.ElfPodium?.render(podium,revealed,false,()=>[],id=>revealed.find(r=>r.player_id===id)?.companion);
 renderCrowd(revealed,spot);
 for(const place of podium.querySelectorAll(".elf-podium-place")){
  place.classList.toggle("is-revealing",s.type==="medal"&&Number(place.dataset.rank)===s.rank);
  const ranked=revealed.filter(r=>Number(r.position)===Number(place.dataset.rank)).sort((a,b)=>String(a.player_id).localeCompare(String(b.player_id)));
  place.querySelectorAll(".elf-podium-figure").forEach((f,i)=>f.classList.toggle("is-spotlight",spot.has(ranked[i]?.player_id)));
 }
 if(s.type==="intro"){
  copy.innerHTML=title("The closing address","Welcome, competitors!","Twenty-four days of festive challenges, friendship and Christmas magic. Today we celebrate every elf who took part.");
  support.innerHTML='<p>Let the awards ceremony begin!</p>';
 }else if(s.type==="medal"){
  const rows=payload.medals.filter(r=>Number(r.position)===s.rank);
  copy.innerHTML='<span class="finale-medal medal-'+s.rank+'">'+s.rank+'</span>'+title("Championship medals",medalNames[s.rank]+" Medal"+(rows.length>1?"s":""),rows.length>1?"Joint "+ordinal(s.rank)+" place":ordinal(s.rank)+" place");
  support.innerHTML=names(rows)+'<p><strong>'+clean(points(rows[0]))+' '+(Number(rows[0].total_points)===1?"point":"points")+'</strong></p>';
 }else if(s.type==="award"){
  const [kind,name,label,symbol]=s.award,rows=payload.awards.filter(r=>r.kind===kind);
  copy.innerHTML='<div class="finale-award-icon" aria-hidden="true">'+symbol+'</div>'+title("Special awards",name,kind==="dedication"?"For completing every official event":rows.length>1?"Joint winners":"Congratulations!");
  support.innerHTML='<div class="finale-winners">'+rows.map(r=>'<div class="finale-winner">'+portrait(r)+'<strong>'+clean(r.display_name)+'</strong></div>').join("")+'</div><p class="finale-popup-value">'+clean(rows[0].value)+'</p><p class="finale-popup-label">'+clean(kind==="dedication"?"events completed":label.toLowerCase())+'</p>';
 }else if(s.type==="personal"){
  copy.innerHTML=title("Your Elflympics",me.display_name||"Competitor","Your championship in numbers");
  support.innerHTML='<div class="finale-player">'+portrait(me)+'</div><div class="finale-stats">'+stat(ordinal(me.position),"Final position")+stat(points(me),"Championship points")+stat((me.events_finished||0)+" / 24","Events completed")+stat(me.podiums||0,"Top-three finishes")+stat(me.personal_awards||0,"Personal awards")+'</div>';
 }else if(s.type==="farewell"){
  copy.innerHTML=title("Elflympics 2026","Merry Christmas!","Thank you for being part of the Elflympics 2026. You made the North Pole a little brighter.");
  support.innerHTML='<p>Until next time, keep the Christmas spirit alive!</p>';
 }else{
  copy.innerHTML=title("Elflympics 2026","That’s a wrap!","The ceremony is complete. You can watch it again from Standings.");
  support.innerHTML='<p>Thank you for competing, '+clean(me.display_name||"elf")+'!</p>';mark();
 }
 if(isolated&&!finalReady())support.insertAdjacentHTML("beforeend",'<span class="finale-preview">Workshop preview · results are not final</span>');
 track.setAttribute("aria-valuemin","1");track.setAttribute("aria-valuemax",String(slides.length));track.setAttribute("aria-valuenow",String(index+1));track.firstElementChild.style.width=((index+1)/slides.length*100)+"%";
 counter.textContent=(index+1)+" / "+slides.length;back.disabled=index===0;next.textContent=last?"Finish":s.type==="intro"?"Begin ›":"Next ›";
 main.scrollTop=0;
}
function dismiss(){
 if(dialog.open)dialog.close();
}
dialog.addEventListener("close",()=>{
 podium.dataset.paused="true";window.ElfPodium?.render(podium,[],false);podium.hidden=true;
 if(owner)autoPausedOwner=owner;
 payload=null;slides=[];owner=null;index=0;crowd.replaceChildren();avatarCache.clear();crowdSignature="";
 if(previouslyFocused?.isConnected)previouslyFocused.focus({preventScroll:true});
 previouslyFocused=null;paintEntry();
});
dialog.addEventListener("cancel",e=>{e.preventDefault();dismiss()});
close.onclick=dismiss;back.onclick=()=>{if(index>0){index--;paint()}};
next.onclick=()=>{if(index+1<slides.length){index++;paint()}else dismiss()};
function paintEntry(){
 entry.hidden=!(winterCurrent(current())&&(finalReady()||isolated));
 entry.disabled=loading;
 entry.textContent=loading?"Loading ceremony…":isolated&&!finalReady()?"Preview Closing Ceremony":seen(current())?"Replay Closing Ceremony":"Closing Ceremony";
}
async function loadCrowd(id){
 const rows=[];
 for(let offset=0;;offset+=200){
  const page=await api("overall_standings?select=player_id,display_name,avatar_config,team_flag&order=player_id.asc&limit=200&offset="+offset,{expectedOwner:id});
  if(!Array.isArray(page))throw Error("Competitor crowd unavailable.");
  rows.push(...page);if(page.length<200)return rows;
 }
}
async function openCeremony(manual=false){
 const id=current(),preview=isolated&&!finalReady();
 if(loading||(!finalReady()&&!preview)||!safeToOpen(id))return;
 if(!manual&&!(preview?previewRequested&&!previewOpened:!seen(id)&&autoPausedOwner!==id))return;
 loading=true;lastTry=Date.now();paintEntry();
 try{
  const [d,participants]=await Promise.all([api("rpc/"+(preview?"elf_workshop_finale_summary":"elf_finale_summary"),{method:"POST",body:{},expectedOwner:id}),loadCrowd(id)]);
  if(!d||d.owner!==id||!Array.isArray(d.medals)||!Array.isArray(d.awards)||!d.me)throw Error("Ceremony results unavailable.");
  if(!Array.isArray(participants))throw Error("Competitor crowd unavailable.");
  // The public championship standings include every eligible competitor, including zero-score players.
  d.crowd=participants;
  if(!safeToOpen(id))return;
  buildScenery();crowdSignature="";avatarCache.clear();
  previouslyFocused=document.activeElement;owner=id;payload=d;slides=makeSlides(d);index=0;
  dialog.showModal();if(preview)previewOpened=true;paint();next.focus({preventScroll:true});
 }catch(e){if(manual)toast("Could not open the ceremony. Please try again.");console.warn("Elflympics ceremony:",e?.message||e)}
 finally{loading=false;paintEntry()}
}
entry.onclick=()=>void openCeremony(true);
function tick(){
 if(dialog.open&&(!winterCurrent(owner)||owner!==current())){dismiss();return}
 paintEntry();
 if(dialog.open||Date.now()-lastTry<15000)return;
 if(finalReady()||(previewRequested&&!previewOpened))void openCeremony(false);
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)tick()});
window.addEventListener("focus",tick);setInterval(tick,1500);
})();
