// Workshop-only Village main navigation integration.
function installVillage(){
 if(!conf.isolated)return;
 const main=document.querySelector(".app-shell > main"),nav=document.querySelector(".bottom-nav");if(!main||!nav)return;
 const host=document.createElement("section");host.id="villageView";host.className="view";host.hidden=true;host.setAttribute("aria-label","Elflympics Village");main.prepend(host);
 const button=document.createElement("button");button.type="button";button.dataset.nav="village";button.innerHTML='<span class="nav-mark"><span class="elf-icon elf-icon--home" aria-hidden="true"></span></span><span class="nav-label">Village</span>';nav.prepend(button);
 const home=nav.querySelector('[data-nav="home"] .nav-label');if(home)home.textContent="Clubhouse";
 const style=document.createElement("style");style.textContent='body.village-main .app-shell{height:100dvh!important;min-height:0!important;display:flex!important;flex-direction:column!important;overflow:hidden!important}body.village-main .app-shell>main{flex:1;min-height:0;overflow:hidden;padding:0!important;margin:0!important;display:flex;flex-direction:column}body.village-main .app-shell>.masthead{flex:none}body.village-main .bottom-nav{position:relative!important;inset:auto!important;flex:none;width:100%!important;margin:0!important;transform:none!important}body.village-main .app-shell>footer{display:none!important}body.village-main .app-shell,body.village-main .app-shell>main{width:100%!important;max-width:none!important;margin:0!important}#villageView{flex:1;min-width:0;max-width:none!important;min-height:0;display:flex;flex-direction:column;width:100%;overflow:hidden;margin:0!important;padding:0!important}#villageView[hidden]{display:none!important}#villageView iframe{width:100%;flex:1;min-height:0;border:0;display:block;background:#dce9ed}@media(max-width:600px){.bottom-nav [data-nav] .nav-mark{width:35px!important;height:35px!important}.bottom-nav [data-nav] .nav-label{font-size:9px!important}.bottom-nav [data-nav]{padding-inline:1px!important}}';document.head.append(style);
 let frame=null,owner=null,autoOwner=null;
 function villageNav(action){if(!frame)return;const w=winterSnapshot(owner),row=state.standings?.find(r=>r.player_id===owner);frame.contentWindow?.postMessage({type:"elf-village-navigation",action,owner,avatar:state.profile?.avatar_config||row?.avatar_config,flag:row?.team_flag,balance:w?.balance},location.origin);}
 function suspendVillage(){if(state.view==="village")villageNav("map");document.body.classList.remove("village-main");host.hidden=true;}
 const standingsMenu=installWorkshopStandings();installWorkshopNewspaper();
 function closeVillage(){frame?.remove();frame=null;owner=null;document.body.classList.remove("village-main");host.hidden=true;}
 const originalShow=show;
 show=function(view){
  if(view!=="village"){if(frame)suspendVillage();if(view==="standings")standingsMenu("menu");return originalShow(view);}
  const id=state.session?.user?.id;if(!id){openAuth("login");return;}
  if(!winterCurrent(id)){toast("Your competitor profile is still loading. Try again.");return;}
  if(frame&&owner!==id)closeVillage();
  if(state.view==="snowball"&&winterServerActive())snowPreviewDrop();
  owner=id;state.view="village";document.querySelectorAll(".view").forEach(x=>x.hidden=x!==host);
  document.querySelectorAll("[data-nav]").forEach(b=>b.classList.toggle("active",b===button));
  const podium=$("championshipPodium");if(podium)podium.dataset.paused="true";
  document.body.classList.add("village-main");host.hidden=false;window.scrollTo(0,0);
  if(!frame){frame=document.createElement("iframe");frame.title="Elflympics Village";frame.referrerPolicy="same-origin";frame.src="./assets/village-house/index.html?connected=1&embedded=1&v=11";host.append(frame);}else villageNav("map");snowPreviewPaint();
 };
 button.onclick=()=>show("village");
 const oldMain=eventRewardMain;eventRewardMain=function(){return state.view==="village"||oldMain();};
 const oldLoad=loadPlayer;loadPlayer=async function(...args){const result=await oldLoad.apply(this,args);const id=state.session?.user?.id;if(winterCurrent(id)&&autoOwner!==id&&introCompleteFor(state.session.user)&&state.view==="home"&&!document.querySelector("dialog[open]")){autoOwner=id;show("village");}return result;};
 const oldAuth=updateAuthUI;updateAuthUI=function(...args){if(frame&&!winterCurrent(owner)){closeVillage();originalShow("home");}if(!state.session)autoOwner=null;return oldAuth.apply(this,args);};
 window.addEventListener("message",async e=>{
  const target=frame,d=e.data,id=owner;if(!target||e.source!==target.contentWindow||e.origin!==location.origin||!winterCurrent(id)||d?.type!=="elf-village-request")return;
  if(d.method==="edit-elf"){if(state.view==="village"){show("profile");openAvatarEditor();}return;}if(d.method==="exit"){if(state.view==="village")show("home");return;}
  if(d.method==="open-event"){if(state.view!=="village")return;const b=document.querySelector("#homeView .clubhouse-play");if(b&&!b.disabled&&String(b.dataset.event)===String(d.args?.day)){show("home");b.click();}return;}
  if(typeof d.id!=="string"||d.id.length>100)return;
  const reply=(ok,data)=>{if(frame===target&&owner===id&&winterCurrent(id))target.contentWindow.postMessage({type:"elf-village-reply",id:d.id,ok,...data},location.origin);};
  if(d.method==="arenaState"||d.method==="arenaShot"){
  try{const a=d.args||{},target=a.target;if(!winterUUID(target)||target===id)throw Error("Invalid competitor");if(d.method==="arenaState"){const data=await winterRPC(id,"elf_winter_sync",{},1);if(!data?.enabled||!Number.isSafeInteger(data.balance))throw Error("Snowball arena unavailable");reply(true,{data:{balance:data.balance,hits:data.hits||{}}});return;}
   if(!winterUUID(a.id)||!["reserve","resolve"].includes(a.action))throw Error("Invalid shot");winterShotBusy++;try{if(a.action==="reserve"){const balance=await winterRPC(id,"elf_winter_reserve",{p_id:a.id,p_target:target},2);if(!Number.isSafeInteger(balance)||balance<0)throw Error("Balance unavailable");const w=winterSnapshot(id);if(w){w.balance=balance;snowPreviewPaint();}reply(true,{data:{balance}});}else{const hit=a.hit;if(hit!==null&&(!hit||!Number.isFinite(hit.x)||hit.x<0||hit.x>320||!Number.isFinite(hit.y)||hit.y<0||hit.y>492||!Number.isFinite(hit.seed)||hit.seed<0||hit.seed>2147483647||!["body","head","arm","left"].includes(hit.part)))throw Error("Invalid shot");const pending={owner:id,id:a.id,hit,expiresAt:Date.now()+110000};winterStore(winterShotPrefix,winterShotMemory,pending);const landed=await winterRPC(id,"elf_winter_resolve",{p_id:a.id,p_hit:hit},2);if(typeof landed!=="boolean")throw Error("Invalid result");winterForget(winterShotPrefix,winterShotMemory,pending);reply(true,{data:{landed}});}}finally{winterShotBusy--;if(a.action==="resolve"&&winterCurrent(id))void winterRefresh(true);}
  }catch(err){reply(false,{error:err.message||"Snowball service unavailable"});}return;
 }
 const methods={directory:"elf_village_directory",store:"elf_village_store",purchase:"elf_village_purchase",look:"elf_village_save_look",cottage:"elf_village_save_cottage",shop:"elf_village_shop",shopBuy:"elf_village_shop_buy",shopEquip:"elf_village_shop_equip",checkout:"elf_village_checkout"};
  if(!Object.hasOwn(methods,d.method)){reply(false,{error:"Unknown village operation"});return;}
  try{const body=d.args&&typeof d.args==="object"?d.args:{};const result=await api("rpc/"+methods[d.method],{method:"POST",body,expectedOwner:id});if(!winterCurrent(id))return;
   if(d.method==="directory"){result.hits=winterSnapshot(id)?.hits||{};result.shop=await api("rpc/elf_village_shop",{method:"POST",body:{},expectedOwner:id});result.standings=await api("overall_standings?select=position,player_id,display_name,total_points,total_points_display,events_finished,avatar_config,team_flag&order=position.asc",{expectedOwner:id});}
   if(["purchase","shopBuy","shopEquip","shop","checkout"].includes(d.method)){const n=Number(result?.balance),w=winterSnapshot(id);if(w&&Number.isSafeInteger(n)&&n>=0){w.balance=n;snowPreviewPaint();}}
   if(d.method==="shopEquip"&&result?.avatar){const cfg=ElfAvatar.normalize(result.avatar);if(state.profile)state.profile.avatar_config=cfg;profileRevision++;profileLoadSerial++;for(const row of state.standings||[])if(row.player_id===id)row.avatar_config=cfg;for(const row of homeOverallRows||[])if(row.player_id===id)row.avatar_config=cfg;homeBoardLast=0;fullBoardLast=0;updateAuthUI();}
   reply(true,{data:result});
  }catch(err){reply(false,{error:err?.message||"Village unavailable"});}
 });
}
function installWorkshopStandings(){
 const root=$("standingsView"),content=root.querySelector(".wrap.content"),banner=root.querySelector(".page-banner");
 const podium=$("championshipPodium"),info=$("standingsInfo"),table=$("overallTable"),events=$("leaderboardEvents"),heading=events.previousElementSibling;
 const menu=document.createElement("div");menu.className="workshop-standing-menu";podium.after(menu);
 const overall=document.createElement("button");overall.type="button";overall.className="primary full";overall.textContent="Overall Leaderboard";menu.append(overall);
 const event=document.createElement("button");event.type="button";event.className="primary full";event.textContent="Event Leaderboards";menu.append(event);
 const detail=document.createElement("section");detail.className="workshop-standing-detail";detail.hidden=true;
 const top=document.createElement("div");top.className="workshop-standing-top";const back=document.createElement("button");back.type="button";back.className="secondary";back.textContent="‹ Back to Standings";const title=document.createElement("h2");top.append(back,title);detail.append(top);
 const overallPanel=document.createElement("div");overallPanel.append(info,table);const eventPanel=document.createElement("div");eventPanel.append(events);detail.append(overallPanel,eventPanel);content.append(detail);if(heading&&heading!==podium&&heading!==menu&&heading!==table)heading.remove();
 function setView(view){const isMenu=view==="menu";menu.hidden=!isMenu;detail.hidden=isMenu;banner.hidden=!isMenu;podium.classList.toggle("workshop-podium-suppressed",!isMenu);overallPanel.hidden=view!=="overall";eventPanel.hidden=view!=="events";title.textContent=view==="overall"?"Overall Leaderboard":"Event Leaderboards";podium.dataset.paused=String(!isMenu||document.hidden||state.view!=="standings");window.scrollTo(0,0);}
 overall.onclick=()=>{setView("overall");void refreshFullStandings(true);};event.onclick=()=>{renderCalendar();setView("events");};back.onclick=()=>setView("menu");
 const originalAwardPaint=awardEntryPaint;awardEntryPaint=function(...args){const result=originalAwardPaint.apply(this,args);const award=$("elfAwardsEntry");if(award&&award.parentElement!==menu)menu.insertBefore(award,event);return result;};awardEntryPaint();
 const style=document.createElement("style");style.textContent='#standingsView .workshop-standing-menu{display:grid;gap:10px;margin:14px 0 22px}#standingsView .workshop-standing-menu>button{margin:0!important;min-height:49px}#standingsView .workshop-standing-menu[hidden],#standingsView .workshop-standing-detail[hidden],#standingsView .workshop-standing-detail [hidden],#standingsView .page-banner[hidden],#standingsView .workshop-podium-suppressed{display:none!important}#standingsView .workshop-standing-top{display:flex;flex-direction:column;gap:12px;margin:0 0 14px}#standingsView .workshop-standing-top button{align-self:flex-start;min-height:40px}#standingsView .workshop-standing-top h2{font-size:clamp(22px,5vw,32px);margin:0;color:#244e47}#standingsView .workshop-standing-detail{min-height:calc(100dvh - 150px);padding-top:10px}';document.head.append(style);
 setView("menu");return setView;
}
function installWorkshopNewspaper(){
 const paper=document.querySelector("#homeView .clubhouse-today");if(!paper)return;
 const holder=document.createElement("details");holder.id="workshopNewspaper";holder.className="workshop-newspaper";
 const roll=document.createElement("summary");roll.className="newspaper-roll";roll.innerHTML='<span class="news-roll-print"><small>North Pole edition</small><strong>The Elflympics Times</strong><span>Tap to unroll your newspaper</span></span><span class="news-roll-end" aria-hidden="true"></span>';
 paper.before(holder);holder.append(roll,paper);holder.addEventListener("toggle",()=>{if(holder.open){requestAnimationFrame(fitClubhouseHeadline);roll.setAttribute("aria-label","Roll up The Elflympics Times");}else roll.setAttribute("aria-label","Unroll The Elflympics Times");});
 const style=document.createElement("style");style.textContent='.workshop-newspaper{min-width:0;align-self:start}.workshop-newspaper>summary{list-style:none;cursor:pointer;position:relative}.workshop-newspaper>summary::-webkit-details-marker{display:none}.workshop-newspaper .newspaper-roll{display:flex;align-items:center;justify-content:center;min-height:94px;margin:10px 7px 18px;padding:9px 30px 9px 15px;border-radius:9px 18px 18px 9px;border:1px solid #b7a17b;background:linear-gradient(180deg,#d4c29d 0%,#f7ecd1 17%,#fff9e7 38%,#e6d7b8 80%,#bdab88 100%);box-shadow:0 6px 8px #344b5530,inset 0 2px 3px #fff9;color:#392f20;transform:rotate(-1deg);overflow:visible}.news-roll-print{text-align:center;display:grid;gap:2px;width:100%;border-top:2px solid #665842;border-bottom:1px solid #665842;padding:4px 0;background:repeating-linear-gradient(90deg,#b0a58e08 0 1px,transparent 1px 4px)}.news-roll-print small{font:600 9px Georgia,serif;letter-spacing:.11em;text-transform:uppercase}.news-roll-print strong{font:bold clamp(20px,5vw,34px)/1 Georgia,serif;letter-spacing:-.03em}.news-roll-print>span{font:600 11px system-ui,sans-serif}.news-roll-end{position:absolute;right:-9px;top:1px;bottom:1px;width:27px;border-radius:50%;background:repeating-radial-gradient(ellipse at center,#7d6b4e 0 1px,#e4d5b5 2px 4px,#b4a07c 5px 6px);border:1px solid #a08b65;box-shadow:2px 2px 3px #47392840}.workshop-newspaper[open] .newspaper-roll{transform:none;min-height:34px;margin:0 0 5px;padding:6px;border-radius:7px}.workshop-newspaper[open] .news-roll-print,.workshop-newspaper[open] .news-roll-end{display:none}.workshop-newspaper[open] .newspaper-roll:after{content:"Roll up newspaper ▲";font:700 12px system-ui,sans-serif}.workshop-newspaper[open] .clubhouse-today{animation:workshopUnroll .38s ease-out;transform-origin:top center}@keyframes workshopUnroll{from{opacity:.25;clip-path:inset(0 0 90% 0);transform:scaleY(.2)}to{opacity:1;clip-path:inset(0);transform:scaleY(1)}}@media(prefers-reduced-motion:reduce){.workshop-newspaper[open] .clubhouse-today{animation:none}}';document.head.append(style);
}
installVillage();
