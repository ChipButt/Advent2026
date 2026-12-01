(function(){
"use strict";
// Read-only, isolated excerpts of the actual interface. No parallel mock UI.
const labels={home:"Clubhouse",events:"Event calendar",guide:"How to play",practice:"Practice and Event Attempt",standings:"Championship standings (example results)",profile:"Competitor profile",team:"Elf Creator · Team Flag",family:"Family Clubhouse",install:"Elflympics app icon",help:"How it works and event Settings"};
const exampleFlag={id:"intro-example",name:"Example team",design:{shape:"rectangle",pattern:"horizontal",symbol:"snowflake",primary:"#b92f45",secondary:"#22663e",emblem:"#f8f5ee"}};
let cleanup=()=>{};
const clone=s=>document.querySelector(s)?.cloneNode(true);
const mark=(root,s)=>root.querySelectorAll(s).forEach(n=>n.classList.add("intro-focus"));
const remove=(root,s)=>root.querySelectorAll(s).forEach(n=>n.remove());
function page(kind,source){
 const shell=clone(".app-shell"),view=shell.querySelector("#"+(kind==="family"?"profile":kind)+"View");
 remove(shell,"main > .view:not(#"+(kind==="family"?"profile":kind)+"View),footer");
 view.hidden=false; const nav=shell.querySelector(".bottom-nav");
 nav.querySelectorAll("[data-nav]").forEach(b=>b.classList.toggle("active",b.dataset.nav===(kind==="family"?"profile":kind)));
 mark(nav,".active");
 if(kind==="home"){
  remove(view,".clubhouse-bottom");
  mark(view,".clubhouse-play");
  view.querySelectorAll("tbody").forEach(t=>Array.from(t.children).slice(2).forEach(r=>r.remove()));
  remove(view,".clubhouse-event-copy p");
 }else if(kind==="events"){
  const tiles=view.querySelector("#allEvents");
  const day=Math.max(1,Math.min(24,source.day||1)),start=Math.min(day,21);
  tiles.replaceChildren(...Array.from({length:4},(_,i)=>source.tile(start+i)));
  mark(tiles,".active-day");
 }else if(kind==="standings"){
  const podium=view.querySelector("#championshipPodium");
  const rows=[{position:1,player_id:"intro-a",display_name:"Elf One",total_points:100,events_finished:1,avatar_config:{hat:2,outfit:3,outfitColor:2},team_flag:exampleFlag},{position:2,player_id:"intro-b",display_name:"Elf Two",total_points:75,events_finished:1,avatar_config:{hat:1,outfitColor:1}},{position:3,player_id:"intro-c",display_name:"Elf Three",total_points:50,events_finished:1,avatar_config:{hat:3,outfitColor:3}}];
  window.ElfPodium?.render(podium,rows,false);podium.dataset.paused="true";
  view.querySelector("#overallTable").innerHTML=source.standingsTable(rows);
  remove(view,"#leaderboardEvents,.section-gap,#standingsInfo");
 }else if(kind==="profile"){
  remove(view,"[data-family-controls],.profile-session-actions");
  mark(view,"#editElfAvatar,#profileNameToggle");
 }else if(kind==="family"){
  remove(view,".competitor-card,.profile-session-actions");
  mark(view,"[data-family-manage],[data-family-login]");
 }
 return shell;
}
function entry(kind,source){
 const dialog=clone("#eventDialog"),flow=dialog.querySelector(".entry-flow");
 dialog.open=true;dialog.removeAttribute("data-warming");dialog.removeAttribute("data-settings-help");
 flow.querySelector("#eventEyebrow").textContent="EVENT 04";
 flow.querySelector("#eventName").textContent=source.wordName;
 flow.querySelector("#entryEmblem").innerHTML=source.wordGlyph;
 flow.querySelector("#entryStepTitle").textContent="How to play";
 flow.querySelector("#entryHow").hidden=false;
 flow.querySelector("#demoNav").hidden=false;
 flow.querySelector("#entryModes").hidden=false;
 flow.querySelector("#officialButton").disabled=false;
 flow.querySelector("#officialButton").textContent="Event Attempt";
 flow.querySelector("#practiceButton").disabled=false;
 flow.querySelector("#demoPrev").disabled=false;
 flow.querySelector("#demoNext").disabled=false;
 remove(flow,"#entryHelpClose,#entryStart,#entrySetup,#entryBack");
 // Show only the real controls relevant to this instruction, never an invented game board.
 flow.querySelector(".entry-content").replaceChildren(flow.querySelector("#entryHow"));
 flow.querySelector("#entryHow").replaceChildren();
 flow.querySelector(".entry-content").style.display="none";
 if(kind==="guide"){remove(flow,".entry-footer");mark(flow,"#demoPrev,#demoNext");}
 else{remove(flow,"#demoNav");mark(flow,"#practiceButton,#officialButton");}
 dialog.classList.add("intro-entry-excerpt");
 return dialog;
}
function help(){
 const wrap=document.createElement("div"),head=clone(".masthead"),settings=clone("#sharedRaceSettingsDialog");
 remove(head,"#accountButton");mark(head,"#heroHow");
 settings.open=true;settings.querySelector("#sharedSoundCheck").checked=true;
 settings.querySelector("#sharedSoundState").textContent="On";
 mark(settings,"#sharedHowTo,.shared-sound-row,#sharedSoundCheck");
 wrap.append(head,settings);return wrap;
}
function documentFor(node){
 // The same CSS cascade, theme assets, IDs and mobile layout as the real app.
 const head=Array.from(document.head.querySelectorAll('link[rel="stylesheet"],style')).map(n=>n.outerHTML).join("");
 const classes=document.documentElement.className,body=document.body.className;
 return '<!doctype html><html class="'+classes+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="'+new URL("./",location.href).href+'">'+head+
 '<style>html,body{height:auto!important;min-height:0!important;overflow:hidden!important}body{margin:0!important}.app-shell{height:auto!important;min-height:0!important;padding-bottom:0!important}.app-shell main{min-height:0!important;padding-bottom:0!important}.bottom-nav{position:relative!important;inset:auto!important;width:100%!important;transform:none!important;margin:0!important}.view{min-height:0!important}.intro-focus{outline:3px solid #f1c24e!important;outline-offset:-3px!important}.intro-entry-excerpt,#sharedRaceSettingsDialog{position:relative!important;inset:auto!important;margin:6px auto!important;max-height:none!important;height:auto!important;overflow:visible!important}.intro-entry-excerpt .entry-flow{height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important}.intro-entry-excerpt .entry-heading{flex:none}.intro-entry-excerpt .entry-footer{flex:none}.masthead{position:relative!important;inset:auto!important}.elf-podium{animation:none!important}*{animation-play-state:paused!important;transition:none!important}</style></head><body class="'+body+'">'+node.outerHTML+'</body></html>';
}
function mountFrame(host,frame,width,height,measure){
 const holder=document.createElement("div");holder.className="intro-real-screen";
 frame.className="intro-real-frame";frame.width=String(width);frame.height=String(height);frame.tabIndex=-1;frame.setAttribute("aria-hidden","true");frame.style.width=width+"px";frame.style.height=height+"px";
 holder.append(frame);host.append(holder);
 let observer,disposed=false;
 function fit(){
  if(disposed||!host.isConnected)return;
  if(measure){try{const d=frame.contentDocument;if(d?.body){height=Math.max(120,Math.ceil(d.body.getBoundingClientRect().height),d.body.scrollHeight);frame.style.height=height+"px";}}catch(_){}}
  const scale=Math.min((host.clientWidth-4)/width,(host.clientHeight-4)/height,1);
  if(scale<=0)return;
  holder.style.width=width*scale+"px";holder.style.height=height*scale+"px";frame.style.transform="scale("+scale+")";
 }
 frame.addEventListener("load",()=>{fit();try{frame.contentDocument?.fonts?.ready.then(fit);}catch(_){}});
 observer=new ResizeObserver(fit);observer.observe(host);fit();
 return ()=>{disposed=true;observer.disconnect();frame.remove();};
}
function render(host,kind,source){
 cleanup();cleanup=()=>{};host.replaceChildren();host.setAttribute("aria-label",labels[kind]||"Elflympics");
 if(kind==="install"){
  const image=document.createElement("img");image.className="intro-install-icon";image.src="./icon-192.png?v=2";image.alt="Elflympics app icon";host.append(image);return;
 }
 if(kind==="team"){
  const f=document.createElement("iframe");f.title=labels.team;f.setAttribute("sandbox","allow-scripts allow-same-origin");
  const onMessage=e=>{
   if(e.origin!==location.origin||e.source!==f.contentWindow)return;
   if(e.data?.type==="elf-avatar-ready")f.contentWindow.postMessage({type:"elf-avatar-init",config:null,teamFlag:exampleFlag},location.origin);
   if(e.data?.type==="elf-team-request"){
    const read=["current","browse"].includes(e.data.action);
    f.contentWindow.postMessage({type:"elf-team-result",id:e.data.id,ok:read,result:{current:exampleFlag,owned:null,flags:[exampleFlag]},error:"Read-only introduction"},location.origin);
   }
  };
  window.addEventListener("message",onMessage);
  f.addEventListener("load",()=>{const d=f.contentDocument;if(!d)return;d.querySelector('[data-group="backdrop"]')?.click();d.querySelector("#teamFlagNav")?.click();});
  f.src="./assets/elf-avatar/index.html?v=13.6-closeup-scale";
  const dispose=mountFrame(host,f,390,670,false);cleanup=()=>{window.removeEventListener("message",onMessage);dispose();};return;
 }
 const node=kind==="guide"||kind==="practice"?entry(kind,source):kind==="help"?help():page(kind,source);
 const f=document.createElement("iframe");f.title=labels[kind];f.setAttribute("sandbox","allow-same-origin");f.srcdoc=documentFor(node);
 cleanup=mountFrame(host,f,360,560,true);
}
function clear(){cleanup();cleanup=()=>{};}
window.ElfIntroVisual=Object.freeze({render,clear});
})();