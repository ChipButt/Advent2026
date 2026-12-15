(function(){
"use strict";
// Read-only, isolated excerpts of the actual interface. No parallel mock UI.
const labels={home:"Clubhouse",events:"Event calendar",guide:"How to play",practice:"Practice and Event Attempt",standings:"Championship standings (no results yet)",profile:"Competitor profile",notifications:"Profile · Notifications",team:"Elf Creator · Team Flag",family:"Family Clubhouse",install:"Elflympics app icon",help:"How it works and event Settings"};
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
  const live=document.querySelector("#homeView .clubhouse-today");if(live){view.querySelector(".clubhouse-today").replaceWith(live.cloneNode(true));}
  else{view.querySelector("#clubhouseDate").textContent="Tuesday, 1 December 2026";view.querySelector("#todayHeading").textContent=source.cookieName;source.homeEvent(view.querySelector("#todayEvent"));}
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
  mark(view,"#editElfAvatar,#profileSettingsToggle,#profileNameToggle");
 }else if(kind==="family"){
  const section=document.createElement("section");section.className="profile-card family-controls clubhouse-profile-card";section.dataset.familyControls="true";
  section.innerHTML=source.family();view.querySelector("#profileContent").append(section);
  mark(view,"[data-family-manage],[data-family-login]");
 }
 return shell;
}
function entry(kind,source){
 const dialog=entryTemplate.cloneNode(true),flow=dialog.querySelector(".entry-flow");
 dialog.open=true;dialog.classList.add("intro-entry-excerpt","intro-controls-excerpt",kind==="guide"?"intro-arrows-excerpt":"intro-attempt-excerpt");
 flow.querySelector("#eventEyebrow").textContent="EVENT 01";
 flow.querySelector("#eventName").textContent=source.cookieName;
 flow.querySelector("#entryEmblem").innerHTML=source.cookieGlyph;
 flow.querySelector("#entryStepTitle").textContent="How to play";
 // Retain the real heading grid and button styles without a full-height gameplay iframe.
 const how=flow.querySelector("#entryHow");how.hidden=false;how.replaceChildren();
 remove(flow,"#entryHelpClose,#entryStart,#entrySetup,#entryEmblem");
 if(kind==="guide"){
  remove(flow,".entry-footer");
  flow.querySelector("#demoNav").hidden=false;
  flow.querySelector("#demoPrev").disabled=false;flow.querySelector("#demoNext").disabled=false;
  mark(flow,"#demoPrev,#demoNext");
 }else{
  remove(flow,"#demoNav,#entryStepTitle,#entryBack");
  flow.querySelector("#entryModes").hidden=false;
  flow.querySelector("#practiceButton").disabled=false;
  flow.querySelector("#officialButton").disabled=false;
  flow.querySelector("#officialButton").textContent="Event Attempt";
 }
 return dialog;
}
function notificationExcerpt(source){
 const shell=shellTemplate.cloneNode(true),view=shell.querySelector("#profileView");
 remove(shell,"main > .view:not(#profileView),footer,.masthead");
 view.hidden=false;view.querySelector("#profileContent").innerHTML=source.profile();
 const actions=view.querySelector(".competitor-actions"),settings=view.querySelector("#profileSettingsPanel"),toggle=view.querySelector("#profileSettingsToggle");if(settings&&toggle){settings.hidden=false;toggle.setAttribute("aria-expanded","true");settings.replaceChildren(window.ElfNotifications.preview());actions.replaceChildren(toggle,settings);}else actions.replaceChildren(window.ElfNotifications.preview());
 remove(view,".competitor-identity,#profileInstall");
 const nav=shell.querySelector(".bottom-nav");nav.querySelectorAll("[data-nav]").forEach(b=>b.classList.toggle("active",b.dataset.nav==="profile"));mark(nav,".active");
 mark(view,"[data-push-toggle]");return shell;
}
function help(){
 const wrap=document.createElement("div"),head=shellTemplate.querySelector(".masthead").cloneNode(true),settings=settingsTemplate.cloneNode(true);
 remove(head,"#accountButton");mark(head,"#heroHow");
 settings.open=true;settings.querySelector("#sharedSoundCheck").checked=true;
 settings.querySelector("#sharedSoundState").textContent="On";
 mark(settings,"#sharedHowTo,.shared-sound-row,#sharedSoundCheck");
 wrap.append(head,settings);return wrap;
}
function releaseExcerpt(kind,source){
 const profileKind=kind==="releasefaq"||kind==="releaseawardprofile",standingKind=kind==="releaseawardstandings"||kind==="releaseawardlocation";
 const shell=page(profileKind?"profile":standingKind?"standings":"home",source);
 const old=shell.querySelector("#heroHow"),ball=shell.querySelector("#snowballButton");
 if(old)old.hidden=true;
 if(ball){ball.hidden=false;ball.querySelector("#snowballBalance").textContent="5";}
 // Keep the original app components and CSS, but discard the unrelated screen.
 const crop=document.createElement("div");crop.className="app-shell intro-feature-crop";
 if(kind==="releasesnow"){
  const header=shell.querySelector(".masthead");mark(header,"#snowballButton");crop.append(header);return crop;
 }
 if(kind==="releasesnowhit"){
  // Render the actual elf and the real persistent hit layer, not mock splats.
  const cfg=window.ElfAvatar.defaults(),samples=window.ElfAvatar.snowCoverageSample(cfg,null);
  const hits=[...samples.filter(q=>q.group==="head").filter((_,i)=>[1,3,6].includes(i)),...samples.filter(q=>q.group==="torso").filter((_,i)=>[0,2,5].includes(i)),...samples.filter(q=>q.group==="arms").slice(0,1)];
  const main=document.createElement("main");main.className="intro-feature-panel intro-snow-hit-example";
  const title=document.createElement("h2");title.textContent="DIRECT HIT!";main.append(title);
  const grid=document.createElement("div");grid.className="intro-snow-hit-grid";
  for(const [label,snow] of [["Before",[]],["After a snowball fight",hits]]){
   const fig=document.createElement("figure"),art=document.createElement("div"),cap=document.createElement("figcaption");
   art.innerHTML=window.ElfAvatar.full(cfg,null,snow);cap.textContent=label;fig.append(art,cap);grid.append(fig);
  }
  main.append(grid);crop.append(main);return crop;
 }
 if(kind==="releaseawards"){
  const examples=[{"name":"Event Explorer","file":"01-event-explorer/01-jack-of-all-trades.png"},{"name":"Fashion Icon","file":"02-fashion-icon/01-first-fitting.png"},{"name":"Practice Makes Perfect","file":"03-practice-makes-perfect/01-getting-started.png"},{"name":"Snowball Sniper","file":"04-snowball-sniper/01-snowball-sniper.png"},{"name":"Snow Magnet","file":"05-snow-magnet/01-first-target.png"},{"name":"Creature of Habit","file":"06-creature-of-habit/01-well-started.png"},{"name":"Podium Regular","file":"07-podium-regular/01-first-podium.png"},{"name":"Golden Elf","file":"08-golden-elf/01-golden-elf.png"}];
  const main=document.createElement("main");main.className="intro-feature-panel intro-award-examples";
  const title=document.createElement("h2");title.textContent="PERSONAL AWARDS";main.append(title);
  const grid=document.createElement("div");grid.className="intro-award-example-grid";
  for(const example of examples){const tile=document.createElement("div");const img=document.createElement("img");img.src="./assets/elf-awards/"+example.file;img.alt="";const name=document.createElement("span");name.textContent=example.name;tile.append(img,name);grid.append(tile);}
  main.append(grid);crop.append(main);return crop;
 }
 // Preserve the real page structure, styles and controls rather than combining
 // unrelated buttons into an invented page. The real bottom navigation is a separate crop.
 function appendNavigation(active){
  const nav=shell.querySelector(".bottom-nav");
  nav.querySelectorAll("[data-nav]").forEach(b=>b.classList.toggle("active",b.dataset.nav===active));
  mark(nav,'[data-nav="'+active+'"]');nav.classList.add("intro-cropped-nav");crop.append(nav);
 }
 if(standingKind){
  const view=shell.querySelector("#standingsView"),content=view.querySelector(".wrap.content");
  const podium=view.querySelector("#championshipPodium");
  // Always use the official clean demo podium, never live competitor data.
  window.ElfPodium?.render(podium,[],true);
  const title=podium.querySelector(".elf-podium-title");if(title)title.textContent="Championship podium";
  const button=document.querySelector("#elfAwardsEntry")?.cloneNode(true)||document.createElement("button");
  button.id="elfAwardsEntry";button.type="button";button.className="primary full intro-focus";button.textContent="Personal Awards";button.hidden=false;
  remove(content,"#standingsInfo,#overallTable,.section-title,#leaderboardEvents");content.append(button);
  view.classList.add("intro-feature-panel");crop.append(view);appendNavigation("standings");return crop;
 }
 const view=shell.querySelector("#profileView"),content=view.querySelector("#profileContent");
 const current=document.querySelector("#profileView .competitor-card-modern");
 if(current)content.replaceChildren(current.cloneNode(true));
 const card=content.querySelector(".competitor-card");card.classList.add("competitor-card-modern");
 const actions=card.querySelector(".competitor-actions");
 remove(card,".competitor-identity,#profileSettingsPanel,#profileNameToggle,#profileNameDetails,#setMainProfile,#profileChangePassword,[hidden]");
 function ensureTile(id,classes,label,first=false){
  let b=actions.querySelector("#"+id);
  if(!b){b=document.createElement("button");b.id=id;b.type="button";b.className=classes;b.textContent=label;first?actions.prepend(b):actions.append(b);}
  b.hidden=false;return b;
 }
 const award=ensureTile("creatorAwardsButton","profile-action profile-tile profile-tile-gold","Personal Awards",true);
 const how=ensureTile("creatorHowButton","profile-action profile-tile profile-tile-green","How it works");
 const settings=actions.querySelector("#profileSettingsToggle");if(settings){settings.setAttribute("aria-expanded","false");actions.append(settings);}
 // Existing template focus markers are not relevant to this slide.
 card.querySelectorAll(".intro-focus").forEach(n=>n.classList.remove("intro-focus"));
 (kind==="releasefaq"?how:award).classList.add("intro-focus");
 remove(view,"#profileInstall");view.classList.add("intro-feature-panel");crop.append(view);appendNavigation("profile");return crop;
}
function documentFor(node){
 // The same CSS cascade, theme assets, IDs and mobile layout as the real app.
 const head=Array.from(document.head.querySelectorAll('link[rel="stylesheet"],style')).map(n=>n.outerHTML).join("");
 const classes=document.documentElement.className,body=document.body.className;
 return '<!doctype html><html class="'+classes+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="'+new URL("./",location.href).href+'">'+head+
 '<style>html,body{height:auto!important;min-height:0!important;overflow:hidden!important}body{margin:0!important}.app-shell{height:auto!important;min-height:0!important;padding-bottom:0!important}.app-shell main{min-height:0!important;padding-bottom:0!important}.bottom-nav{position:relative!important;inset:auto!important;width:100%!important;transform:none!important;margin:0!important}.view{min-height:0!important}.intro-focus{outline:3px solid #f1c24e!important;outline-offset:-3px!important}.intro-entry-excerpt,#sharedRaceSettingsDialog{position:relative!important;inset:auto!important;margin:6px auto!important;max-height:none!important;height:auto!important;overflow:visible!important}.intro-entry-excerpt .entry-flow{height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important}.intro-entry-excerpt .entry-heading{flex:none}.intro-entry-excerpt .entry-footer{flex:none}.intro-entry-excerpt .entry-content{flex:none!important;height:auto!important;min-height:0!important;overflow:visible!important}.intro-entry-excerpt #entryHow{display:block!important;height:auto!important;min-height:0!important}.intro-entry-excerpt .intro-cookie-demo{height:auto!important;max-height:none!important;min-height:0!important;aspect-ratio:auto!important;display:block!important;overflow:hidden!important}.intro-cookie-demo img{display:block;width:100%;height:auto;object-fit:contain}.intro-controls-excerpt{width:100%!important;max-width:100%!important;box-sizing:border-box!important}.intro-controls-excerpt .entry-flow{padding:14px 12px!important;gap:8px!important}.intro-controls-excerpt .entry-content{height:0!important;min-height:0!important;padding:0!important;flex:none!important}.intro-controls-excerpt #entryHow{height:0!important;overflow:hidden!important}.intro-arrows-excerpt .entry-heading{grid-template-columns:50px minmax(0,1fr) 50px!important;grid-template-rows:auto 56px auto!important}.intro-arrows-excerpt #demoNav{height:56px!important}.intro-arrows-excerpt #demoNav button.iconButton{width:50px!important;min-width:50px!important;height:50px!important;min-height:50px!important}.intro-arrows-excerpt #demoNav img{width:26px!important;height:26px!important}.intro-attempt-excerpt .entry-heading{display:flex!important;flex-direction:column!important;align-items:center!important}.intro-attempt-excerpt #entryModes{display:grid!important;grid-template-columns:1fr 1fr!important;gap:6px!important}.intro-attempt-excerpt #entryModes button{font-size:16px!important;min-height:54px!important;white-space:nowrap!important;padding:7px 4px 11px!important}.intro-attempt-excerpt .entry-footer{margin-top:8px!important;width:100%!important}.masthead{position:relative!important;inset:auto!important}.intro-feature-crop{display:block!important;min-height:0!important;height:auto!important;width:100%!important;overflow:hidden!important;padding:0!important}.intro-feature-crop .intro-feature-panel{display:block!important;padding:8px!important;min-height:0!important}.intro-feature-crop .page-banner{margin:0 0 8px!important;padding:8px!important}.intro-feature-crop .competitor-card{margin:0!important;padding:10px!important}.intro-feature-crop .profile-tile{width:100%!important;min-height:48px!important}.intro-feature-crop .intro-focus{outline-offset:-2px!important}.intro-feature-crop .intro-feature-panel .wrap.content{width:100%!important;max-width:none!important;padding:0!important;margin:0!important}.intro-feature-crop #elfAwardsEntry{margin:8px 0 0!important}.intro-feature-crop .intro-cropped-nav{margin:8px 0 0!important}.intro-feature-crop #championshipPodium{margin:0!important}.intro-feature-crop .profile-card{width:100%!important;max-width:none!important}.intro-award-examples{background:#f1f7f2;border-radius:12px;color:#245544;text-align:center}.intro-award-examples h2,.intro-award-location-label{font:700 18px Fredoka,system-ui,sans-serif;margin:4px 0 8px;text-align:center}.intro-award-example-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px 4px}.intro-award-example-grid>div{display:flex;flex-direction:column;align-items:center;gap:2px}.intro-award-example-grid img{width:100%;max-width:76px;aspect-ratio:1;object-fit:contain}.intro-award-example-grid span{font:650 10px/1.15 system-ui,sans-serif;text-align:center}.intro-award-location-label{margin-top:12px}.intro-snow-hit-example{background:linear-gradient(155deg,#dceef4,#f6fbff);border:2px solid #9bc6dc;border-radius:12px;text-align:center;color:#193c54}.intro-snow-hit-example h2{margin:5px 0 8px;font:750 25px Fredoka,system-ui,sans-serif;color:#1b5574}.intro-snow-hit-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.intro-snow-hit-grid figure{margin:0;min-width:0}.intro-snow-hit-grid figure>div{width:100%;aspect-ratio:320/492;display:grid;place-items:center}.intro-snow-hit-grid svg{width:100%;height:100%;display:block}.intro-snow-hit-grid figcaption{font:700 14px/1.2 Fredoka,system-ui,sans-serif;padding:6px 0 4px}.elf-podium{animation:none!important}*{animation-play-state:paused!important;transition:none!important}</style></head><body class="'+body+'">'+node.outerHTML+'</body></html>';
}
function mountFrame(host,frame,width,height,measure){
 const release=host.closest("#introStage")?.dataset.releaseAnnouncement==="true";
 const tight=measure&&release;
 const holder=document.createElement("div");holder.className="intro-real-screen";
 frame.className="intro-real-frame";frame.width=String(width);frame.height=String(height);frame.tabIndex=-1;frame.setAttribute("aria-hidden","true");frame.style.width=width+"px";frame.style.height=height+"px";
 holder.append(frame);host.append(holder);
 let observer,themeObserver,disposed=false;
 function syncTheme(){try{const d=frame.contentDocument;if(!d?.body)return;for(const [src,dst] of [[document.body,d.body],[document.documentElement,d.documentElement]]){for(let i=0;i<src.style.length;i++){const prop=src.style.item(i);if(prop.startsWith("--"))dst.style.setProperty(prop,src.style.getPropertyValue(prop),src.style.getPropertyPriority(prop));}}}catch(_){}}
 function fit(){
  if(disposed||!host.isConnected)return;
  if(measure){try{const d=frame.contentDocument;if(d?.body){const root=d.body.firstElementChild;height=tight&&root?Math.max(1,Math.ceil(root.getBoundingClientRect().height)):Math.max(120,Math.ceil(d.body.getBoundingClientRect().height),d.body.scrollHeight);frame.style.height=height+"px";}}catch(_){}}
  const stage=host.closest("#introStage");
  if(stage?.dataset.dualAwards==="true"&&host.clientWidth>0){const desired=Math.round(Math.min(host.clientWidth/width,2)*height)+"px";if(stage.style.getPropertyValue("--award-visual-height")!==desired)stage.style.setProperty("--award-visual-height",desired);}
  const scale=Math.min((host.clientWidth-(release?0:4))/width,(host.clientHeight-(release?0:4))/height,release?2:1);
  if(scale<=0)return;
  holder.style.width=width*scale+"px";holder.style.height=height*scale+"px";frame.style.transform="scale("+scale+")";
 }
 frame.addEventListener("load",()=>{if(measure)syncTheme();fit();try{frame.contentDocument?.fonts?.ready.then(fit);}catch(_){}});
 if(measure){themeObserver=new MutationObserver(()=>{syncTheme();fit()});themeObserver.observe(document.body,{attributes:true,attributeFilter:["style"]});themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:["style"]});}
 observer=new ResizeObserver(fit);observer.observe(host);fit();
 return ()=>{disposed=true;observer.disconnect();themeObserver?.disconnect();frame.remove();};
}
function render(host,kind,source){
 cleanup();cleanup=()=>{};host.replaceChildren();host.setAttribute("aria-label",labels[kind]||"Elflympics");
 const villageViews={"village-map":["map","Elflympics Village"],"village-cottage":["cottage","My Cottage"],"village-tree":["tree","Decorate your tree"],"village-shop":["shop","General Store"],"village-adoption":["adoption","Adoption Center"],"village-companion":["companion","My Companion"],"village-visit":["visit","Players’ Accommodation"],"village-gifts":["gifts","Your presents"]};
 if(Object.hasOwn(villageViews,kind)){
  const [view,label]=villageViews[kind];host.setAttribute("aria-label",label+" — illustrated example");
  const f=document.createElement("iframe");f.title=label;f.setAttribute("sandbox","allow-scripts allow-same-origin");f.style.pointerEvents="none";
  f.src="./assets/village-house/index.html?embedded=1&intro=1&start="+view+"&v=release-tour-2";
  cleanup=mountFrame(host,f,390,540,false);return;
 }
 if(kind==="village-wardrobe"){
  const f=document.createElement("iframe");f.title="Elf wardrobe";f.setAttribute("sandbox","allow-scripts allow-same-origin");f.style.pointerEvents="none";
  const onMessage=e=>{if(e.origin!==location.origin||e.source!==f.contentWindow||e.data?.type!=="elf-avatar-ready")return;
   f.contentWindow.postMessage({type:"elf-avatar-init",config:ElfAvatar.defaults(),wardrobeInventory:{"clothing:hat:3:0":1,"clothing:hat:3:2":1,"clothing:outfit:2:0":1,"clothing:boots:1:0":1}},location.origin);
   const activate=()=>{try{const d=f.contentDocument,b=d?.querySelector('[data-group="wardrobe"]');if(b){b.click();d.body.inert=true;}}catch{}};
   requestAnimationFrame(()=>requestAnimationFrame(activate));
  };
  window.addEventListener("message",onMessage);f.src="./assets/elf-avatar/index.html?intro=1&v=release-tour-4";
  const dispose=mountFrame(host,f,390,600,false);cleanup=()=>{window.removeEventListener("message",onMessage);dispose();};return;
 }
 if(kind==="village-snowballs"||kind==="village-help"){
  const crop=document.createElement("div");crop.className="app-shell intro-feature-crop";
  const shell=page("home",source),head=shell.querySelector(".masthead"),ball=head.querySelector("#snowballButton");
  if(head.querySelector("#heroHow"))head.querySelector("#heroHow").hidden=true;
  if(ball){ball.hidden=false;ball.querySelector("#snowballBalance").textContent="25";}
  crop.append(head);
  if(kind==="village-snowballs"){
   mark(head,"#snowballButton");
   const panel=document.createElement("div");panel.className="daily-gift-dialog intro-feature-panel";panel.style.cssText="display:block;position:relative;width:100%;margin:0;max-width:none;padding:5px;box-sizing:border-box";
   panel.innerHTML=source.snowGift();
   panel.querySelector(".modal")?.style.setProperty("width","100%");
   crop.append(panel);
  }else{
   mark(head,"#elfGuideHelp");
   const event=entry("practice",source),training=event.querySelector("#elfGuideTraining");training.hidden=false;training.classList.add("intro-focus");
   crop.append(event);
  }
  const f=document.createElement("iframe");f.title=kind==="village-snowballs"?"Snowball balance and daily gift":"Help and Play Tutorial";f.setAttribute("sandbox","allow-same-origin");f.srcdoc=documentFor(crop);f.style.pointerEvents="none";
  cleanup=mountFrame(host,f,360,340,true);return;
 }
 // The two approved images are exact screenshots, not reconstructed dialogs.
 if(kind==="guide"||kind==="practice"){
  const screenshot=document.createElement("img");
  screenshot.className="intro-cookie-screenshot";
  screenshot.src="./assets/elflympics-ui/intro-cookie-"+(kind==="guide"?"arrows":"attempts")+".png?v=1";
  screenshot.alt=kind==="guide"?"Cookie Creation event screen with both instruction arrows highlighted":"Cookie Creation event screen with Practice and Event Attempt highlighted";
  screenshot.width=704;screenshot.height=1588;screenshot.draggable=false;
  host.append(screenshot);return;
 }
 if(kind==="snowthrow"){
  const f=document.createElement("iframe");f.title="Snowball Fight — demonstration of touching, aiming and releasing";f.setAttribute("sandbox","allow-scripts allow-same-origin");
  f.src="./assets/snowball-fight/preview.html?tutorial=throw&introCrop=1&v=13-no-caption";
  cleanup=mountFrame(host,f,360,440,false);return;
 }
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
  f.src="./assets/elf-avatar/index.html?v=27-aurora-integrated";
  const dispose=mountFrame(host,f,390,670,false);cleanup=()=>{window.removeEventListener("message",onMessage);dispose();};return;
 }
 const node=["releasefaq","releasesnow","releasesnowhit","releaseawards","releaseawardlocation","releaseawardstandings","releaseawardprofile"].includes(kind)?releaseExcerpt(kind,source):kind==="help"?help():kind==="notifications"?notificationExcerpt(source):page(kind,source);
 const f=document.createElement("iframe");f.title=labels[kind]||(kind==="releasefaq"?"New How it works menu":kind==="releasesnowhit"?"Actual elf appearance before and after being snowballed":kind==="releaseawards"?"Examples of all eight Personal Award collections":kind==="releaseawardprofile"?"Personal Awards in Profile":kind==="releaseawardstandings"||kind==="releaseawardlocation"?"Personal Awards below the Championship podium and Standings tab":"Snowball in the top bar");f.setAttribute("sandbox","allow-same-origin");f.srcdoc=documentFor(node);
 const tight=["releasefaq","releasesnow","releasesnowhit","releaseawards","releaseawardlocation","releaseawardstandings","releaseawardprofile"].includes(kind);
 cleanup=mountFrame(host,f,tight?340:["guide","practice","notifications"].includes(kind)?320:360,tight?120:["guide","practice","notifications"].includes(kind)?200:560,true);
}
function clear(){cleanup();cleanup=()=>{};}
window.ElfIntroVisual=Object.freeze({render,clear});
})();