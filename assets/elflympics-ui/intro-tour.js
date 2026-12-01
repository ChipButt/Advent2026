(function(){
"use strict";
// Read-only, isolated excerpts of the actual interface. No parallel mock UI.
const labels={home:"Clubhouse",events:"Event calendar",guide:"How to play",practice:"Practice and Event Attempt",standings:"Championship standings (no results yet)",profile:"Competitor profile",team:"Elf Creator · Team Flag",family:"Family Clubhouse",install:"Elflympics app icon",help:"How it works and event Settings"};
const exampleFlag={id:"intro-example",name:"Example team",design:{shape:"rectangle",pattern:"horizontal",symbol:"snowflake",primary:"#b92f45",secondary:"#22663e",emblem:"#f8f5ee"}};
let cleanup=()=>{};
const clone=s=>document.querySelector(s)?.cloneNode(true);
const shellTemplate=clone(".app-shell"),entryTemplate=clone("#eventDialog"),settingsTemplate=clone("#sharedRaceSettingsDialog");
const mark=(root,s)=>root.querySelectorAll(s).forEach(n=>n.classList.add("intro-focus"));
const remove=(root,s)=>root.querySelectorAll(s).forEach(n=>n.remove());
function page(kind,source){
 const shell=shellTemplate.cloneNode(true),view=shell.querySelector("#"+(kind==="family"?"profile":kind)+"View");
 remove(shell,"main > .view:not(#"+(kind==="family"?"profile":kind)+"View),footer");
 const account=shell.querySelector("#accountButton");
 account.hidden=false;account.title="Player";account.setAttribute("aria-label","Player");account.innerHTML=source.portrait()+'<span class="account-name">Player</span>';
 view.hidden=false; const nav=shell.querySelector(".bottom-nav");
 nav.querySelectorAll("[data-nav]").forEach(b=>b.classList.toggle("active",b.dataset.nav===(kind==="family"?"profile":kind)));
 mark(nav,".active");
 if(kind==="home"){
  remove(view,".clubhouse-bottom");
  view.querySelector("#clubhouseDate").textContent="Tuesday, 1 December 2026";
  view.querySelector("#todayHeading").textContent=source.cookieName;
  source.homeEvent(view.querySelector("#todayEvent"));
  view.querySelector("#todayLeaderboard").innerHTML='<p class="clubhouse-empty">No official results yet.</p>';
  view.querySelector("#homeOverall").innerHTML='<p class="clubhouse-empty">No official results yet.</p>';
  mark(view,".clubhouse-play");
 }else if(kind==="events"){
  const tiles=view.querySelector("#allEvents");
  tiles.replaceChildren(...Array.from({length:4},(_,i)=>source.tile(i+1)));
  mark(tiles,".active-day");
 }else if(kind==="standings"){
  view.querySelector("#championshipPodium").hidden=true;
  view.querySelector("#overallTable").innerHTML='<div class="empty">No official results yet.</div>';
  view.querySelector("#leaderboardEvents").replaceChildren(source.tile(1,true));
  remove(view,"#standingsInfo");
 }else if(kind==="profile"){
  view.querySelector("#profileContent").innerHTML=source.profile();
  mark(view,"#editElfAvatar,#profileNameToggle");
 }else if(kind==="family"){
  const section=document.createElement("section");section.className="profile-card family-controls clubhouse-profile-card";section.dataset.familyControls="true";
  section.innerHTML=source.family();view.querySelector("#profileContent").append(section);
  mark(view,"[data-family-manage],[data-family-login]");
 }
 return shell;
}
function entry(kind,source){
 const dialog=entryTemplate.cloneNode(true),flow=dialog.querySelector(".entry-flow");
 dialog.open=true;dialog.removeAttribute("data-warming");dialog.removeAttribute("data-settings-help");
 flow.querySelector("#eventEyebrow").textContent="EVENT 01";
 flow.querySelector("#eventName").textContent=source.cookieName;
 flow.querySelector("#entryEmblem").innerHTML=source.cookieGlyph;
 flow.querySelector("#entryStepTitle").textContent="How to play";
 flow.querySelector("#entryHow").hidden=false;
 flow.querySelector("#demoNav").hidden=false;
 flow.querySelector("#entryModes").hidden=false;
 flow.querySelector("#officialButton").disabled=false;
 flow.querySelector("#officialButton").textContent="Event Attempt";
 flow.querySelector("#practiceButton").disabled=false;
 flow.querySelector("#demoPrev").disabled=false;
 flow.querySelector("#demoNext").disabled=false;
 remove(flow,"#entryHelpClose,#entryStart,#entrySetup,#demoCaptionArea,#eventDescription,#eventStatus");
 // The actual Cookie Creation demonstration, captured from the workshop.
 const demo=flow.querySelector("#entryDemo");demo.replaceChildren();demo.classList.add("intro-cookie-demo","is-ready");
 const picture=document.createElement("img");picture.src="./assets/elflympics-ui/intro-cookie-demo.webp";picture.alt="Actual Cookie Creation gameplay demonstration";picture.width=318;picture.height=477;demo.append(picture);
 if(kind==="guide")mark(flow,"#demoPrev,#demoNext");
 else mark(flow,"#practiceButton,#officialButton");
 dialog.classList.add("intro-entry-excerpt");
 return dialog;
}
function help(){
 const wrap=document.createElement("div"),head=shellTemplate.querySelector(".masthead").cloneNode(true),settings=settingsTemplate.cloneNode(true);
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
 '<style>html,body{height:auto!important;min-height:0!important;overflow:hidden!important}body{margin:0!important}.app-shell{height:auto!important;min-height:0!important;padding-bottom:0!important}.app-shell main{min-height:0!important;padding-bottom:0!important}.bottom-nav{position:relative!important;inset:auto!important;width:100%!important;transform:none!important;margin:0!important}.view{min-height:0!important}.intro-focus{outline:3px solid #f1c24e!important;outline-offset:-3px!important}.intro-entry-excerpt,#sharedRaceSettingsDialog{position:relative!important;inset:auto!important;margin:6px auto!important;max-height:none!important;height:auto!important;overflow:visible!important}.intro-entry-excerpt .entry-flow{height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important}.intro-entry-excerpt .entry-heading{flex:none}.intro-entry-excerpt .entry-footer{flex:none}.intro-entry-excerpt .entry-content{flex:none!important;height:auto!important;min-height:0!important;overflow:visible!important}.intro-entry-excerpt #entryHow{display:block!important;height:auto!important;min-height:0!important}.intro-entry-excerpt .intro-cookie-demo{height:auto!important;max-height:none!important;min-height:0!important;aspect-ratio:auto!important;display:block!important;overflow:hidden!important}.intro-cookie-demo img{display:block;width:100%;height:auto;object-fit:contain}.masthead{position:relative!important;inset:auto!important}.elf-podium{animation:none!important}*{animation-play-state:paused!important;transition:none!important}</style></head><body class="'+body+'">'+node.outerHTML+'</body></html>';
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
  const image=document.createElement("img");image.className="intro-install-icon";image.src="./icon-192.png?v=3";image.alt="Elflympics app icon";host.append(image);return;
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