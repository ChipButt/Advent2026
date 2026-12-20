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
const cal="./assets/elflympics-ui/judges/cal-full-right.png",ad="./assets/elflympics-ui/judges/ad-full-left.png";
const dialog=document.createElement("dialog");dialog.id="elfFinale";dialog.setAttribute("aria-label","Elflympics Closing Ceremony");
dialog.innerHTML='<div class="finale-shell"><header class="finale-header"><img src="'+logo+'" alt="Elflympics 2026"><div><small>NORTH POLE WINTER CHAMPIONSHIP</small><strong>Closing Ceremony</strong></div><button class="finale-close" type="button" aria-label="Close ceremony">×</button></header><div class="finale-track" role="progressbar" aria-label="Ceremony progress"><i></i></div><main class="finale-main"><div class="finale-copy"></div><section class="elf-podium finale-podium" aria-label="Medal podium" data-paused="true" hidden></section><div class="finale-support"></div></main><footer class="finale-controls"><button type="button" class="finale-back">‹ Back</button><span class="finale-counter"></span><button type="button" class="finale-next">Next ›</button></footer></div>';
document.body.append(dialog);
const style=document.createElement("style");style.textContent=`
#elfFinale{position:fixed;inset:0;margin:0!important;width:100%!important;max-width:none!important;height:100%;height:100dvh;max-height:none!important;padding:0!important;border:0!important;border-radius:0!important;color:#fff7e0;background:#092630;box-sizing:border-box;overflow:hidden;z-index:9999;font-family:inherit}
#elfFinale::backdrop{background:#071c24}#elfFinale [hidden]{display:none!important}
#elfFinale .finale-shell{height:100%;max-width:620px;margin:auto;display:flex;flex-direction:column;box-sizing:border-box;background:radial-gradient(ellipse at 50% 23%,#37606b 0,transparent 57%),linear-gradient(155deg,#092a37,#101f28 64%,#411b26);overflow:hidden;position:relative;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}
#elfFinale .finale-header{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #d4af6b4d;flex:none}
#elfFinale .finale-header img{width:54px;height:54px;object-fit:contain}#elfFinale .finale-header>div{flex:1;min-width:0;display:grid;gap:3px}#elfFinale .finale-header small{font-size:9px;letter-spacing:.06em;color:#eed9a3;line-height:1.2}#elfFinale .finale-header strong{font-size:20px;font-weight:850;line-height:1.1}
#elfFinale button{font-family:inherit;cursor:pointer;border-radius:12px;border:1px solid #cfb77b;min-height:43px;box-sizing:border-box;color:#fff4d5;background:#173942;font-weight:800;font-size:15px;padding:9px 15px}
#elfFinale button:disabled{opacity:.35;cursor:default}#elfFinale .finale-close{font-size:25px;padding:0;width:43px;min-width:43px;border-color:#ac8f6480}
#elfFinale .finale-track{height:4px;background:#e7d9bf22;flex:none}#elfFinale .finale-track i{height:100%;display:block;background:linear-gradient(90deg,#c9943f,#ffdf8c);transition:width .35s}
#elfFinale .finale-main{min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;justify-content:safe center;gap:12px;padding:14px 14px 18px;text-align:center;position:relative}
#elfFinale .finale-main:has(.finale-podium:not([hidden])){justify-content:flex-start}
#elfFinale .finale-copy,#elfFinale .finale-support{position:relative;z-index:1;flex:none}
#elfFinale .finale-copy{animation:finale-in .45s ease both}
#elfFinale .finale-eyebrow{display:block;color:#ffe0a0;font-size:12px;letter-spacing:.16em;text-transform:uppercase;font-weight:900;margin-bottom:5px}
#elfFinale h1{font-size:clamp(25px,7vw,39px);line-height:1.05;color:#fff3cd;margin:3px 0 7px;text-shadow:0 2px 8px #0007;font-weight:850}
#elfFinale p{font-size:15px;line-height:1.35;margin:7px auto;max-width:32em;color:#fff3dc}
#elfFinale .finale-judges{display:flex;justify-content:center;align-items:flex-end;gap:6px;margin:6px auto;max-height:32dvh}
#elfFinale .finale-judges img{max-width:45%;max-height:30dvh;object-fit:contain;filter:drop-shadow(0 5px 9px #0005)}
#elfFinale .finale-podium{flex:none;margin:0!important;min-height:0!important;border-radius:16px;overflow:hidden}
#elfFinale .finale-podium .elf-podium-title{display:none}
#elfFinale .finale-podium .elf-podium-stage{min-height:0!important}
#elfFinale .finale-medal{display:inline-grid;place-items:center;width:53px;height:53px;border-radius:50%;font-size:30px;font-weight:900;box-shadow:0 2px 12px #0008,inset 0 0 0 4px #fff6;line-height:1;color:#42260d;margin:0 auto 5px}
#elfFinale .medal-1{background:linear-gradient(140deg,#fff1aa,#e0a432)}#elfFinale .medal-2{background:linear-gradient(140deg,#f4f9ff,#a4b4c6)}#elfFinale .medal-3{background:linear-gradient(140deg,#ffd8a5,#b16a3a)}
#elfFinale .finale-names{display:grid;gap:3px;margin:3px auto 0;max-width:100%;font-size:17px;font-weight:800;overflow-wrap:anywhere}
#elfFinale .finale-award-icon{font-size:58px;line-height:1.1;filter:drop-shadow(0 0 13px #ffd98085)}
#elfFinale .finale-winners{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:8px 0}
#elfFinale .finale-winner{background:#ffffff0f;border:1px solid #d3b47670;border-radius:14px;padding:7px 9px;min-width:98px;max-width:150px;flex:1;display:grid;justify-items:center;gap:4px;overflow-wrap:anywhere}
#elfFinale .finale-winner img.competitor-avatar{width:68px!important;height:68px!important;border-radius:50%;object-fit:contain;background:#d4e7e6;border:2px solid #efd29c}
#elfFinale .finale-winner strong{font-size:15px;line-height:1.2}
#elfFinale .finale-player img.competitor-avatar{width:90px!important;height:90px!important;object-fit:contain;border-radius:50%;background:#d4e7e6;border:3px solid #efd29c}
#elfFinale .finale-stats{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:9px 0 0}
#elfFinale .finale-stat{display:grid;gap:3px;align-content:center;min-height:63px;border:1px solid #d3b47666;background:#ffffff0c;border-radius:12px;padding:7px;overflow-wrap:anywhere}
#elfFinale .finale-stat strong{color:#ffdc90;font-size:clamp(21px,6vw,29px);line-height:1.05}#elfFinale .finale-stat small{color:#f7eedd;font-size:12px}
#elfFinale .finale-stat:last-child{grid-column:1/-1}
#elfFinale .finale-controls{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px solid #d3b47666;padding:11px 13px;background:#102a30}
#elfFinale .finale-counter{font-size:12px;color:#f0d6a1;white-space:nowrap}
#elfFinale .finale-next{background:linear-gradient(#ffe4a2,#cc9542);color:#33200d;border-color:#ffe3a5;min-width:106px}
#elfFinale .finale-back{min-width:78px}
#elfFinale .finale-preview{display:block;color:#d9e8e8;font-size:11px;margin-top:4px}
#elfFinale .finale-fireworks{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}
#elfFinale .finale-fireworks i{position:absolute;left:var(--x);top:var(--y);color:var(--c);font-size:18px;animation:finale-fire 2.1s var(--d) infinite ease-out;text-shadow:0 0 12px currentColor}
@keyframes finale-fire{0%{opacity:0;transform:translate(0,0) scale(.25)}18%{opacity:1}78%,100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.6)}}@keyframes finale-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@media(max-height:650px){#elfFinale .finale-header img{width:40px;height:40px}#elfFinale .finale-main{gap:7px;padding:9px 12px}#elfFinale .finale-judges img{max-height:23dvh}#elfFinale .finale-podium{max-height:39dvh}#elfFinale .finale-stat{min-height:49px}#elfFinale .finale-player img.competitor-avatar{width:65px!important;height:65px!important}}
@media(prefers-reduced-motion:reduce){#elfFinale *,#elfFinale *::before,#elfFinale *::after{animation:none!important;transition:none!important}#elfFinale .finale-fireworks{display:none}}
`;
document.head.append(style);
const copy=dialog.querySelector(".finale-copy"),support=dialog.querySelector(".finale-support"),podium=dialog.querySelector(".finale-podium"),main=dialog.querySelector(".finale-main");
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
const judges=()=>'<div class="finale-judges"><img src="'+cal+'" alt="Cal"><img src="'+ad+'" alt="Ad"></div>';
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
function fireworks(){
 const el=document.createElement("div");el.className="finale-fireworks";el.setAttribute("aria-hidden","true");
 for(let i=0;i<36;i++){const burst=Math.floor(i/12),k=i%12,a=k*Math.PI/6,p=document.createElement("i");p.textContent=k%2?"✧":"✦";p.style.cssText="--x:"+[22,74,48][burst]+"%;--y:"+[22,30,13][burst]+"%;--dx:"+Math.round(Math.cos(a)*72)+"px;--dy:"+Math.round(Math.sin(a)*72)+"px;--d:"+burst*.46+"s;--c:"+["#ffdf7e","#f4a0a5","#caf7ff"][burst];el.append(p)}main.prepend(el);
}
function paint(){
 if(!payload||!slides[index])return;
 const s=slides[index],me=payload.me||{},last=index===slides.length-1;
 main.querySelector(".finale-fireworks")?.remove();copy.innerHTML="";support.innerHTML="";
 podium.hidden=true;podium.dataset.paused="true";
 if(s.type==="intro"){
  copy.innerHTML=title("The closing address","Welcome, competitors!","Twenty-four days of festive challenges, friendship and Christmas magic. Cal and Ad are here to celebrate every elf who took part.");
  support.innerHTML=judges()+'<p>Let the awards ceremony begin!</p>';
 }else if(s.type==="medal"){
  const rows=payload.medals.filter(r=>Number(r.position)===s.rank);
  copy.innerHTML='<span class="finale-medal medal-'+s.rank+'">'+s.rank+'</span>'+title("Championship medals",medalNames[s.rank]+" Medal"+(rows.length>1?"s":""),rows.length>1?"Joint "+ordinal(s.rank)+" place":ordinal(s.rank)+" place");
  podium.hidden=false;podium.dataset.paused="false";
  const revealed=payload.medals.filter(r=>Number(r.position)>=s.rank);
  window.ElfPodium?.render(podium,revealed,false,()=>[],id=>revealed.find(r=>r.player_id===id)?.companion);
  support.innerHTML=names(rows)+'<p><strong>'+clean(points(rows[0]))+' '+(Number(rows[0].total_points)===1?"point":"points")+'</strong></p>';
 }else if(s.type==="award"){
  const [kind,name,label,symbol]=s.award,rows=payload.awards.filter(r=>r.kind===kind);
  copy.innerHTML='<div class="finale-award-icon" aria-hidden="true">'+symbol+'</div>'+title("Special awards",name,kind==="dedication"?"For completing every official event":rows.length>1?"Joint winners":"Congratulations!");
  support.innerHTML='<div class="finale-winners">'+rows.map(r=>'<div class="finale-winner">'+portrait(r)+'<strong>'+clean(r.display_name)+'</strong></div>').join("")+'</div><p><strong>'+clean(rows[0].value)+'</strong> '+clean(kind==="dedication"?"events completed":label.toLowerCase())+'</p>';
 }else if(s.type==="personal"){
  copy.innerHTML=title("Your Elflympics",me.display_name||"Competitor","Your championship in numbers");
  support.innerHTML='<div class="finale-player">'+portrait(me)+'</div><div class="finale-stats">'+stat(ordinal(me.position),"Final position")+stat(points(me),"Championship points")+stat((me.events_finished||0)+" / 24","Events completed")+stat(me.podiums||0,"Top-three finishes")+stat(me.personal_awards||0,"Personal awards")+'</div>';
 }else if(s.type==="farewell"){
  copy.innerHTML=title("From Cal & Ad","Merry Christmas!","Thank you for being part of the Elflympics 2026. You made the North Pole a little brighter.");
  support.innerHTML=judges()+'<p>Until next time, keep the Christmas spirit alive!</p>';fireworks();
 }else{
  copy.innerHTML=title("Elflympics 2026","That’s a wrap!","The ceremony is complete. You can watch it again from Standings.");
  support.innerHTML='<div class="finale-award-icon" aria-hidden="true">🎄</div><p>Thank you for competing, '+clean(me.display_name||"elf")+'!</p>';mark();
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
 payload=null;slides=[];owner=null;index=0;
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
async function openCeremony(manual=false){
 const id=current(),preview=isolated&&!finalReady();
 if(loading||(!finalReady()&&!preview)||!safeToOpen(id))return;
 if(!manual&&!(preview?previewRequested&&!previewOpened:!seen(id)&&autoPausedOwner!==id))return;
 loading=true;lastTry=Date.now();paintEntry();
 try{
  const d=await api("rpc/"+(preview?"elf_workshop_finale_summary":"elf_finale_summary"),{method:"POST",body:{},expectedOwner:id});
  if(!d||d.owner!==id||!Array.isArray(d.medals)||!Array.isArray(d.awards)||!d.me)throw Error("Ceremony results unavailable.");
  if(!safeToOpen(id))return;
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
