// Village main navigation integration.
let villageAwardRefreshTimer=0;
function queueVillageAwardRefresh(owner){clearTimeout(villageAwardRefreshTimer);villageAwardRefreshTimer=setTimeout(()=>{villageAwardRefreshTimer=0;if(winterCurrent(owner)&&!document.hidden&&!state.race&&!winterShotBusy)void winterRefresh(true);},800);}
function installVillage(){
 if(!expandedFeatures)return;
 const main=document.querySelector(".app-shell > main"),nav=document.querySelector(".bottom-nav");if(!main||!nav)return;
 const host=document.createElement("section");host.id="villageView";host.className="view";host.hidden=true;host.setAttribute("aria-label","Elflympics Village");main.prepend(host);
 const cottageHero=document.createElement("div");cottageHero.className="clubhouse-banner workshop-cottage-hero";cottageHero.hidden=true;cottageHero.innerHTML='<div class="wrap clubhouse-heading"><div><span class="clubhouse-kicker">NORTH POLE WINTER CHAMPIONSHIP</span><h1 class="cottage-title-line"><span id="cottageHeading">My Cottage</span><button type="button" id="renameCottage" aria-label="Name your cottage" title="Name your cottage"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 3 5 5-12 12-6 1 1-6L16 3Z M13 6l5 5"/></svg></button></h1><p id="cottageDate"></p></div></div>';host.append(cottageHero);cottageHero.querySelector('#renameCottage').onclick=()=>{if(frame&&winterCurrent(owner)&&!cottageHero.hidden)frame.contentWindow.postMessage({type:'elf-cottage-rename'},location.origin);};
 function syncCottageDate(){const date=new Intl.DateTimeFormat("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"Europe/London"}).format(new Date());
 for(const banner of main.querySelectorAll(".view>.page-banner,.view>.clubhouse-banner")){
 const h=banner.querySelector("h1");if(!h)continue;
 for(const node of h.childNodes)if(node.nodeType===3)node.textContent=node.textContent.replace(/(^|\s)(\p{L})/gu,(_,space,letter)=>space+letter.toLocaleUpperCase("en-GB"));
 const headingStyle=getComputedStyle(h);banner.style.setProperty("--workshop-hero-ink",headingStyle.color);banner.style.setProperty("--workshop-hero-shadow",headingStyle.textShadow);
 let top=banner.querySelector(".kicker,.clubhouse-kicker");if(!top){top=document.createElement("span");h.before(top)}top.classList.add("workshop-hero-kicker");top.textContent=elfingtonWorldActive()?"":"NORTH POLE WINTER CHAMPIONSHIP";top.hidden=elfingtonWorldActive();
 let bottom=banner.querySelector(".workshop-hero-date");if(!bottom){bottom=banner.querySelector("#clubhouseDate,#cottageDate")||document.createElement("p");bottom.classList.add("workshop-hero-date");h.after(bottom);}
 bottom.hidden=false;bottom.textContent=banner.closest("#standingsView.elfington-hall-active")?"2026 Championship Archive":date;
 for(const p of banner.querySelectorAll("p:not(.workshop-hero-date)"))p.hidden=true;
 h.querySelectorAll(".elf-icon").forEach(el=>el.hidden=true);
 }}
 new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.(".page-banner,.clubhouse-banner,.view")||n.querySelector?.(".page-banner,.clubhouse-banner")))))syncCottageDate();}).observe(main,{childList:true,subtree:true});
 syncCottageDate();
 const originalClubhouseRender=renderClubhouseEvent;renderClubhouseEvent=function(...args){const result=originalClubhouseRender.apply(this,args);syncCottageDate();return result;};
 const button=document.createElement("button");button.type="button";button.dataset.nav="village";button.innerHTML='<span class="nav-mark"><span class="village-three-houses" aria-hidden="true"><span class="elf-icon elf-icon--home"></span><span class="elf-icon elf-icon--home"></span><span class="elf-icon elf-icon--home"></span></span></span><span class="nav-label">Village</span>';const cottageTab=nav.querySelector('[data-nav="home"]');if(cottageTab)cottageTab.after(button);else nav.prepend(button);
 // Wellness review in the isolated January world; live opens only on 1 January.
 const wellnessEnabled=()=>elfingtonWorldActive()&&(Date.now()>=Date.parse("2027-01-01T00:00:00Z")||isolatedFinalPreview);
 window.ElfWellnessEnabled=wellnessEnabled;
 window.ElfWellnessPreviewAllowed=()=>isolatedFinalPreview;
 const wellnessTab=document.createElement("button");wellnessTab.type="button";wellnessTab.dataset.nav="wellness";wellnessTab.setAttribute("aria-label","Wellness Centre");wellnessTab.innerHTML='<span class="nav-mark"><img class="wellness-tab-icon" src="./assets/village-house/wellness-tab.svg" alt=""></span><span class="nav-label">Wellness Centre</span>';const standingsTab=nav.querySelector('[data-nav="standings"]');const eventsTab=nav.querySelector('[data-nav="events"]');(eventsTab||button).after(wellnessTab);wellnessTab.onclick=()=>show("wellness");
 const syncWellnessNav=()=>{const open=wellnessEnabled(),feb=!!window.ElfSeasonPreview?.nativeSnapshot();wellnessTab.querySelector(".nav-label").textContent=feb?"Cupid’s Court":"Wellness Centre";wellnessTab.setAttribute("aria-label",feb?"Cupid’s Court":"Wellness Centre");const icon=wellnessTab.querySelector("img"),src=feb?"./assets/elfington/seasons/2027-02/feb-heart-v1/art/heart-tab.svg":"./assets/village-house/wellness-tab.svg";if(icon.getAttribute("src")!==src)icon.setAttribute("src",src);wellnessTab.hidden=!open;if(standingsTab)standingsTab.hidden=open;};syncWellnessNav();
 const wellnessNavStyle=document.createElement("style");wellnessNavStyle.textContent='.bottom-nav [data-nav="wellness"][hidden],.bottom-nav [data-nav="standings"][hidden]{display:none!important}.bottom-nav [data-nav="wellness"] .wellness-tab-icon{width:100%;height:100%;object-fit:contain;display:block}.elfington-world .bottom-nav [data-nav="wellness"] .nav-label{font-size:clamp(7px,2.3vw,11px)!important;white-space:normal;line-height:1.05}.elfington-world .bottom-nav [data-nav="wellness"]{min-width:0!important;}.elfington-world .bottom-nav:has([data-nav="wellness"]:not([hidden])) .nav-label{font-size:clamp(8px,2.5vw,11px)!important;min-height:20px;display:flex;align-items:center;justify-content:center;line-height:1.05;text-align:center}';document.head.append(wellnessNavStyle);
 const home=nav.querySelector('[data-nav="home"] .nav-label');if(home){home.textContent="My Cottage";nav.querySelector('[data-nav="home"]').setAttribute("aria-label","My Cottage");}
 const style=document.createElement("style");style.textContent='body.village-main .app-shell{height:100dvh!important;min-height:0!important;display:flex!important;flex-direction:column!important;overflow:hidden!important}body.village-main .app-shell>main{flex:1;min-height:0;overflow:hidden;padding:0!important;margin:0!important;display:flex;flex-direction:column}body.village-main .app-shell>.masthead{flex:none}body.village-main .bottom-nav{position:relative!important;inset:auto!important;flex:none;width:100%!important;margin:0!important;transform:none!important}body.village-main .app-shell>footer{display:none!important}body.village-main .app-shell,body.village-main .app-shell>main{width:100%!important;max-width:none!important;margin:0!important}#villageView{flex:1;min-width:0;max-width:none!important;min-height:0;display:flex;flex-direction:column;width:100%;overflow:hidden;margin:0!important;padding:0!important}#villageView[hidden]{display:none!important}#villageView iframe{width:100%;flex:1;min-height:0;border:0;display:block;background:#dce9ed}@media(max-width:600px){.bottom-nav [data-nav] .nav-mark{width:35px!important;height:35px!important}.bottom-nav [data-nav] .nav-label{font-size:9px!important}.bottom-nav [data-nav]{padding-inline:1px!important}}';document.head.append(style);
 const heroStyle=document.createElement("style");heroStyle.textContent='#villageView>.workshop-cottage-hero{flex:0 0 auto!important;flex-shrink:0!important;width:100%;background-image:linear-gradient(90deg,#3a2119b8 0%,#3a211966 32%,transparent 75%),url("./assets/elflympics-ui/clubhouse-banner.webp"),url("./assets/elflympics-village-desktop.avif")!important;background-size:cover!important;background-position:center!important;border-bottom-color:#a87945!important;color:#fff8e9!important}#villageView>.workshop-cottage-hero :is(h1,p,.clubhouse-kicker){color:#fff8e9!important;text-shadow:0 2px 4px #3a2119!important}#villageView>.workshop-cottage-hero .cottage-title-line{display:block;max-width:100%;overflow-wrap:anywhere}#villageView>.workshop-cottage-hero #renameCottage{display:inline-flex!important;vertical-align:middle;align-items:center;justify-content:center;background:transparent!important;border:0!important;box-shadow:none!important;color:inherit!important;margin:0 0 0 .18em;padding:4px!important;min-width:28px;min-height:28px;width:auto;line-height:1}#villageView>.workshop-cottage-hero #renameCottage svg{width:.58em;height:.58em;min-width:16px;min-height:16px;filter:drop-shadow(0 1px 2px #3a2119)}#villageView>.workshop-cottage-hero #renameCottage:focus-visible{outline:2px solid currentColor;outline-offset:2px}#villageView>.workshop-cottage-hero[hidden]{display:none!important}';document.head.append(heroStyle);
 const sharedStyle=document.createElement("style");sharedStyle.textContent=`
 .bottom-nav [data-nav="home"] .nav-label{font-size:clamp(7px,2.05vw,12px)!important;letter-spacing:-.02em;white-space:nowrap}
 .bottom-nav [data-nav="village"] .village-three-houses{display:block;position:relative;width:100%;height:100%;overflow:visible}
 .elf-w3.elf-frost-ui .bottom-nav [data-nav="village"] .village-three-houses .elf-icon{position:absolute!important;display:block!important;width:62%!important;height:62%!important;min-width:0!important;min-height:0!important;background-color:transparent!important;border:0!important;border-radius:0!important;padding:0!important;box-shadow:none!important;filter:none!important}
 .bottom-nav [data-nav="village"] .village-three-houses .elf-icon:nth-child(1){left:0;top:0}
 .bottom-nav [data-nav="village"] .village-three-houses .elf-icon:nth-child(2){right:0;top:0}
 .bottom-nav [data-nav="village"] .village-three-houses .elf-icon:nth-child(3){left:19%;bottom:0}
 .elf-w3.elf-frost-ui .view>.page-banner .workshop-hero-kicker,.elf-w3.elf-frost-ui .view>.clubhouse-banner .workshop-hero-kicker{display:block!important;font:600 11px/1.15 Fredoka,system-ui,sans-serif!important;letter-spacing:.065em!important;color:var(--workshop-hero-ink,currentColor)!important;text-shadow:var(--workshop-hero-shadow,none)!important;margin:0!important}
 .elf-w3.elf-frost-ui .view>.page-banner .workshop-hero-date,.elf-w3.elf-frost-ui .view>.clubhouse-banner .workshop-hero-date{display:block!important;font:500 13px/1.15 Fredoka,system-ui,sans-serif!important;color:var(--workshop-hero-ink,currentColor)!important;text-shadow:var(--workshop-hero-shadow,none)!important;margin:0!important}
 .elf-w3.elf-frost-ui .view>.page-banner h1 .elf-icon[hidden]{display:none!important}
 `;document.head.append(sharedStyle);syncCottageDate();
 let frame=null,owner=null,autoOwner=null,activeVillageTab="village";
 // January completion presentation uses the same centre-sparkle / shrink
 // language as Personal Awards. A confirmed source receipt remains the sole
 // authority; this queue only controls decoration.
 const resolutionPresented=new Set(),resolutionQueue=[];let resolutionPresenting=false;
 function resolutionRefresh(target=frame){if(target===frame&&target?.contentWindow)target.contentWindow.postMessage({type:'elf-resolution-refresh'},location.origin);}
 // Recovered shot settlement can happen while Village is hidden or before
 // the cottage iframe has loaded. One event-driven refresh keeps its ticks
 // current; a verified false→true snapshot can announce a genuinely new
 // receipt without replaying an earlier completion on reload.
 window.ElfResolutionBeforeRecoveredShot=async id=>{
  if(!winterCurrent(id))return null;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),1500);
  try{const data=await api('rpc/elf_resolutions_state',{method:'POST',body:{},expectedOwner:id,signal:controller.signal});
   if(winterCurrent(id)&&data?.enabled===true&&data.progress?.some(x=>x.key==='snowball-throw'&&!x.completed_today))return {season:data.season,day:data.uk_day};
  }catch{}finally{clearTimeout(timer);}return null;
 };
 window.ElfResolutionRecoveredShot=(id,before)=>{
  if(!winterCurrent(id))return;if(frame&&owner===id)resolutionRefresh(frame);
  if(before)void resolutionCompletion({season:before.season,day:before.day,key:'snowball-throw'},id);
 };
 function resolutionDestination(id){
  if(activeVillageTab==='home'&&state.view==='village'&&frame&&owner===id&&!host.hidden&&!cottageHero.hidden){
   try{const el=frame.contentDocument?.getElementById('resolutionButton'),a=(el?.querySelector('.res-scroll-art')||el)?.getBoundingClientRect(),f=frame.getBoundingClientRect();
    if(el&&!el.hidden&&a?.width>0&&a.height>0&&a.left>=0&&a.right<=frame.clientWidth+1&&a.top>=0&&a.bottom<=frame.clientHeight+1&&f.width>0&&f.height>0){const sx=f.width/frame.clientWidth,sy=f.height/frame.clientHeight;return {el,x:f.left+a.left*sx,y:f.top+a.top*sy,width:a.width*sx,height:a.height*sy,kind:'scroll'};}
   }catch{}
  }
  const el=nav.querySelector('[data-nav="home"] .nav-mark')||nav.querySelector('[data-nav="home"]'),r=el?.getBoundingClientRect();return r?.width>0?{el,x:r.x,y:r.y,width:r.width,height:r.height,kind:'cottage-tab'}:null;
 }
 const resolutionWait=ms=>new Promise(r=>setTimeout(r,ms));
 async function playResolution(q){
  if(!winterCurrent(q.owner)||document.hidden||state.race)return;
  awardStyle();const overlay=document.createElement('div');overlay.className='award-unlock-overlay resolution-unlock-overlay';overlay.dataset.resolutionKey=q.key;overlay.setAttribute('role','status');overlay.setAttribute('aria-live','polite');overlay.style.pointerEvents='none';
  const stage=document.createElement('div');stage.className='award-unlock-stage';
  const glow=document.createElement('div');glow.className='award-unlock-glow';glow.setAttribute('aria-hidden','true');stage.append(glow);
  const spark=document.createElement('div');spark.className='award-unlock-sparkles';spark.setAttribute('aria-hidden','true');for(let i=0;i<18;i++){const p=document.createElement('i'),angle=i*Math.PI*2/18;p.style.setProperty('--sx',Math.cos(angle)*(92+(i*19)%48)+'px');p.style.setProperty('--sy',Math.sin(angle)*(92+(i*19)%48)+'px');p.style.setProperty('--delay',((i%4)*.045)+'s');spark.append(p);}stage.append(spark);
  const art=document.createElement('img');art.className='award-unlock-badge';art.src='./assets/village-house/resolutions-scroll-'+Math.max(1,Math.min(5,q.count))+'.svg';art.alt='';stage.append(art);
  const heading=document.createElement('h2');heading.className='award-unlock-name';heading.textContent='Resolution complete!';const subtitle=document.createElement('p');subtitle.className='award-unlock-name';subtitle.style.cssText='font-size:clamp(1rem,4.7vw,1.3rem);margin:0';subtitle.textContent=q.title;stage.append(heading,subtitle);overlay.append(stage);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,valid=()=>winterCurrent(q.owner)&&!document.hidden&&!state.race;
  try{document.body.append(overlay);await resolutionWait(reduced?1100:1550);if(!valid())return;
   const z=resolutionDestination(q.owner),a=art.getBoundingClientRect();overlay.classList.add('award-unlock-depart');if(z)overlay.dataset.destination=z.kind;
   if(z&&a.width&&!reduced&&art.animate){const dx=z.x+z.width/2-a.x-a.width/2,dy=z.y+z.height/2-a.y-a.height/2,k=Math.max(.1,Math.min(.5,z.width/a.width*.9,z.height/a.height*.9));const anim=art.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale('+k+')',opacity:.9,offset:.92},{transform:'translate('+dx+'px,'+dy+'px) scale('+k+')',opacity:0}],{duration:700,easing:'cubic-bezier(.3,.05,.2,1)',fill:'forwards'});await Promise.race([anim.finished.catch(()=>{}),resolutionWait(850)]);}
   else await resolutionWait(100);
   if(valid()&&z?.el){if(z.kind==='scroll'){z.el.classList.remove('resolution-scroll-pulse');void z.el.offsetWidth;z.el.classList.add('resolution-scroll-pulse');}else pulseCollectionTarget(z.el);}
  }finally{overlay.remove();}
 }
 async function drainResolutionQueue(){if(resolutionPresenting)return;resolutionPresenting=true;try{while(resolutionQueue.length){const q=resolutionQueue.shift();await playResolution(q).catch(()=>{});}}finally{resolutionPresenting=false;}}
 async function resolutionCompletion(d,id){
  if(!d||!/^2027-01$/.test(d.season)||!/^\d{4}-\d{2}-\d{2}$/.test(d.day)||typeof d.key!=='string'||!/^([a-z][a-z0-9-]{1,47})$/.test(d.key))return;
  const token=id+'|'+d.season+'|'+d.day+'|'+d.key;if(resolutionPresented.has(token))return;resolutionPresented.add(token);
  try{const data=await api('rpc/elf_resolutions_state',{method:'POST',body:{},expectedOwner:id}),item=data?.progress?.find(x=>x.key===d.key&&x.completed_today);
   if(!winterCurrent(id)||data?.enabled!==true||data.season!==d.season||data.uk_day!==d.day||!item){resolutionPresented.delete(token);return;}
   resolutionQueue.push({owner:id,key:item.key,title:item.title,count:data.progress.filter(x=>x.completed_today).length});void drainResolutionQueue();
  }catch{resolutionPresented.delete(token);}
 }

 // A same-origin cottage return must switch both hero layers before either window paints.
 const hydrationStyle=document.createElement("style");hydrationStyle.textContent='body.village-main.village-hydration .app-shell>.masthead{display:none!important}';document.head.append(hydrationStyle);
 window.ElfVillageHydrationMode=(source,visible)=>{if(!frame||source!==frame.contentWindow||!winterCurrent(owner))return false;if(visible===true&&(state.view!=="village"||host.hidden))return false;document.body.classList.toggle("village-hydration",visible===true);return true;};
 window.ElfVillageCottageHero=(source,visible,name)=>{if(!frame||source!==frame.contentWindow||!winterCurrent(owner)||state.view!=="village"||host.hidden)return false;cottageHero.hidden=visible!==true;if(visible===true)cottageHero.querySelector('#cottageHeading').textContent=typeof name==='string'&&name?name:'My Cottage';return true;};
 // Medals are presentation-only; never included in the cottage save payload.
 // The Workshop uses the exact preview winners; live uses the same post-lock ranked view as the ceremony.
 function cottageMedals(rows){return (rows||[]).filter(r=>Number(r.events_finished)>0&&[1,2,3].includes(Number(r.position))&&r.player_id).map(r=>({id:r.player_id,rank:Number(r.position)}));}
 let liveMedals=null,liveMedalsOwner=null,liveMedalsFlight=null;
 function currentCottageMedals(id){if(elfingtonWorldActive())return [];if(finalPreviewActive()&&isolatedFinalPreview&&id===finalPreviewMedalsOwner)return cottageMedals(finalPreviewMedals);if(!workshop&&!conf.isolated&&Date.now()>=finalEventCutoff&&id===liveMedalsOwner)return liveMedals;return [];}
 function publishCottageMedals(){if(!frame||!winterCurrent(owner))return;const id=owner,target=frame,medals=currentCottageMedals(id);if(medals!==null)target.contentWindow?.postMessage({type:"elf-cottage-medals",owner:id,medals},location.origin);
  if(elfingtonWorldActive()||workshop||conf.isolated||Date.now()<finalEventCutoff||(liveMedalsOwner===id&&liveMedals!==null)||liveMedalsFlight===id)return;
  liveMedalsFlight=id;void api("rpc/elf_finale_summary",{method:"POST",body:{},expectedOwner:id}).then(d=>{if(!winterCurrent(id)||d?.owner!==id||!Array.isArray(d.medals))return;liveMedalsOwner=id;liveMedals=cottageMedals(d.medals);publishCottageMedals();}).catch(()=>{}).finally(()=>{if(liveMedalsFlight===id)liveMedalsFlight=null;});
 }
 window.ElfCottageMedalsChanged=publishCottageMedals;
 window.ElfSeasonVillageSnapshot=source=>frame&&source===frame.contentWindow&&winterCurrent(owner)?window.ElfSeasonPreview?.nativeSnapshot():null;
 window.ElfSeasonVillageSave=(source,data)=>frame&&source===frame.contentWindow&&winterCurrent(owner)&&window.ElfSeasonPreview?.saveSynthetic(data);
 window.ElfVillageWorldBrand=()=>{syncWellnessNav();if(frame&&winterCurrent(owner))frame.contentWindow?.postMessage({type:"elf-village-world-brand",elfington:elfingtonWorldActive(),arcadeOpen:window.ElfArcadeHub?.status().open===true},location.origin);};
 function villageNav(action){if(!frame||!winterCurrent(owner))return;const w=winterSnapshot(owner),row=state.standings?.find(r=>r.player_id===owner);frame.contentWindow?.postMessage({type:"elf-village-navigation",action,owner,avatar:state.profile?.avatar_config||row?.avatar_config,flag:row?.team_flag,balance:w?.balance,ownSnowHits:w?Array.isArray(w.hits?.[owner])?w.hits[owner]:[]:undefined},location.origin);publishCottageMedals();window.ElfVillageWorldBrand?.();}
 // The retained cottage iframe must receive authoritative avatar snow changes, including an empty array after a wipe.
 const originalSnowArtworkRefresh=snowPreviewRefreshArtwork;snowPreviewRefreshArtwork=function(...args){const result=originalSnowArtworkRefresh.apply(this,args);villageNav("sync-snow");return result;};
 function suspendVillage(){cottageHero.hidden=true;frame?.contentWindow?.postMessage({type:"elf-village-visibility",active:false},location.origin);if(state.view==="village")villageNav(activeVillageTab==="home"?"cottage":activeVillageTab==="wellness"?"gym":"map");document.body.classList.remove("village-main","village-hydration");host.hidden=true;}
 const standingsMenu=installWorkshopStandings(),newspaper=installWorkshopNewspaper();
 // Post-ceremony special edition: one announcement per competitor on this device.
 // The paper always remains available from the real garden noticeboard.
 const transitionNewsStyle=document.createElement("style");transitionNewsStyle.textContent="/* A genuine paper announcement, always landing on the cottage's actual destination. */\n#elfingtonTransitionNews{position:fixed!important;inset:0!important;margin:0!important;padding:0!important;width:100vw!important;max-width:none!important;height:100dvh!important;max-height:none!important;overflow:hidden!important;background:transparent!important;border:0!important;box-shadow:none!important;align-items:center;justify-content:center}\n#elfingtonTransitionNews[open]{display:flex!important}\n#elfingtonTransitionNews::backdrop{background:#152c2ac2;transition:background .6s ease}\n#elfingtonTransitionNews.flying::backdrop{background:transparent}\n#elfingtonTransitionNews .transition-paper{box-sizing:border-box;position:relative;width:min(84vw,326px);max-height:88dvh;background:repeating-linear-gradient(0deg,#705f3d06 0 1px,transparent 1px 4px),linear-gradient(120deg,#fff9e9,#eee1c6);border:1px solid #b5a287;color:#30281e;padding:14px 15px 13px;text-align:center;font:400 15px/1.3 Georgia,serif;box-shadow:3px 4px 0 #c1af8e,5px 6px 0 #f3ead5,8px 14px 23px #0e292a66;transform-origin:center}\n#elfingtonTransitionNews .transition-news-edition{display:flex;justify-content:space-between;gap:4px;border-top:3px double #827253;padding-top:6px;font:bold 9px/1.2 Georgia,serif;letter-spacing:.06em;color:#8a292f}\n#elfingtonTransitionNews .transition-news-name{font:900 clamp(23px,7.5vw,34px)/1 Georgia,serif;letter-spacing:-1.5px;margin:8px 0 9px}\n#elfingtonTransitionNews .transition-news-rule{font:bold 9px Georgia,serif;letter-spacing:.05em;border-top:1px solid #827253;border-bottom:1px solid #827253;padding:5px 0;color:#614f3c}\n#elfingtonTransitionNews h2{font:900 clamp(25px,8vw,38px)/.99 Georgia,serif;text-transform:uppercase;letter-spacing:-1px;color:#30281e;margin:12px 0 10px}\n#elfingtonTransitionNews .transition-news-illustration{border-block:1px solid #ad9b7b;padding:8px 0;background:#d8cfb333}\n#elfingtonTransitionNews img{width:min(78%,210px);height:auto;display:block;margin:auto}\n#elfingtonTransitionNews p{font:400 14px/1.35 Georgia,serif;color:#30281e;margin:10px 0}\n#elfingtonTransitionNews .transition-news-ok{display:block;margin:auto;min-height:36px;border:1px solid #917854;background:#f8edcf;color:#382d23;border-radius:4px;padding:6px 24px;box-shadow:none;font:700 14px Fredoka,system-ui,sans-serif}\n#elfingtonTransitionNews.flying .transition-news-ok{visibility:hidden}\n#workshopNewspaper .elfington-key-updates{margin:9px 0 20px;padding:12px 11px 11px;border-block:3px double #a78e70;background:#e9ddc23b;text-align:left;color:#29231e}\n#workshopNewspaper .elfington-key-updates .news-action-label{display:block;font:700 10px Georgia,serif;letter-spacing:.06em;color:#8a292f}\n#workshopNewspaper .elfington-key-updates h3{font:900 23px/1.1 Georgia,serif;color:#29231e;margin:7px 0 10px}\n#workshopNewspaper .elfington-key-updates ul{margin:0;padding-left:17px;display:grid;gap:9px;font:400 14px/1.4 Georgia,serif}\n#workshopNewspaper .elfington-key-updates li::marker{color:#8a292f}\n#workshopNewspaper .news-help-note{border-top:1px solid #b5a287;color:#514635;margin:10px 0 0;padding-top:8px;font:italic 13px/1.35 Georgia,serif}\n";document.head.append(transitionNewsStyle);
 transitionNewsStyle.textContent+="\n/* Post-ceremony paper remains ink on parchment, not the frosty game-card palette. */\n.elfington-world body.elf-w3.elf-frost-ui #workshopNewspaper .clubhouse-event.news-story,\n.elfington-world body.elf-w3.elf-frost-ui #workshopNewspaper .news-article,\n.elfington-world body.elf-w3.elf-frost-ui #workshopNewspaper .final-village-report{background:transparent!important;box-shadow:none!important;border-radius:0!important}\n.elfington-world body.elf-w3.elf-frost-ui #workshopNewspaper .elfington-key-updates{background:#f1e8d3!important;border-radius:0!important;box-shadow:none!important}\n.elfington-world body.elf-w3.elf-frost-ui #workshopNewspaper .clubhouse-board th{background:#e7dac0!important;color:#4e4031!important}\n.elfington-world #workshopNewspaper .bulletin-name{letter-spacing:-.045em}\n@media(max-width:360px){.elfington-world #workshopNewspaper .bulletin-name{font-size:25px}.elfington-world #workshopNewspaper .noticeboard-top strong{font-size:14px;white-space:nowrap}.elfington-world #workshopNewspaper .noticeboard-top button{white-space:nowrap!important;font-size:12px!important;padding-inline:10px!important;min-width:132px}}\n";
 const transitionNewsKey=id=>"elfington-special-edition-v1:"+id;
 const transitionNewsSeen=new Set();
 let transitionNewsDialog=null,transitionNewsTimer=0,transitionNewsOwner=null,transitionNewsFlying=false;
 function transitionSeen(id){try{return transitionNewsSeen.has(id)||localStorage.getItem(transitionNewsKey(id))==="1"}catch{return transitionNewsSeen.has(id)}}
 function markTransitionSeen(id){transitionNewsSeen.add(id);try{localStorage.setItem(transitionNewsKey(id),"1")}catch{}}
 window.ElfResetTransitionNews=id=>{if(!isolatedFinalPreview||!id)return;transitionNewsSeen.delete(id);try{localStorage.removeItem(transitionNewsKey(id))}catch{}};
 function transitionTarget(){
  if(activeVillageTab==="home"&&state.view==="village"&&!host.hidden&&!cottageHero.hidden&&frame){
   try{const group=frame.contentDocument.querySelector('#garden [data-zone="newspaper"]'),node=group?.querySelector(".zone-hit,rect")||group;const r=node?.getBoundingClientRect(),f=frame.getBoundingClientRect();
    if(r&&r.width>0&&r.height>0&&!node.closest("[hidden]")&&f.width>0&&f.height>0&&r.bottom>0&&r.top<frame.clientHeight){
     const sx=f.width/(frame.clientWidth||f.width),sy=f.height/(frame.clientHeight||f.height);
     return {x:f.left+(r.left+r.width/2)*sx,y:f.top+(r.top+r.height/2)*sy,w:Math.max(18,r.width*sx*.7),kind:"noticeboard"};
    }
   }catch{}
   return null;
  }
  const navButton=nav.querySelector('[data-nav="home"]'),r=navButton?.getBoundingClientRect();
  return r&&r.width>0?{x:r.left+r.width/2,y:r.top+r.height/2,w:Math.min(32,r.width*.45),kind:"cottage-tab"}:null;
 }
 function openTransitionPaper(){
  const id=state.session?.user?.id;
  if(!elfingtonWorldActive()||!winterCurrent(id)||document.querySelector('dialog[open]'))return;
  show("home");if(state.view==="village"&&activeVillageTab==="home")newspaper?.open();
 }
 window.ElfOpenTransitionNewspaper=openTransitionPaper;
 function transitionSafe(id){
  if(!id||!elfingtonWorldActive()||!winterCurrent(id)||!introCompleteFor(state.session.user)||document.hidden||state.race||awardPlaying||eventRewardVisual||dailyGiftVisual||updateJourneyPreview||officialStartBusy||pendingOfficialSaves||winterShotBusy||finaleExclusive()||!eventRewardMain()||document.querySelector("dialog[open]")||document.querySelector("#elfGuidePanel:not([hidden])"))return false;
  // Wait until the player has actually finished the closing ceremony, not merely the date cutoff.
  try{const key=(isolatedFinalPreview?"elflympics-workshop-final-ceremony-v1:":"elflympics-final-ceremony-v1:")+id;if(localStorage.getItem(key)!=="complete")return false}catch{return false}
  if(state.view==="village"&&frame&&!host.hidden){try{if(frame.contentWindow?.ElfVillageUpdateSafe?.()!==true)return false}catch{return false}}
  return !!transitionTarget();
 }
 function finishTransitionNews(){
  if(!transitionNewsDialog?.open||transitionNewsFlying)return;
  clearTimeout(transitionNewsTimer);transitionNewsFlying=true;
  const id=transitionNewsOwner,d=transitionNewsDialog,paper=d.querySelector(".transition-paper"),target=transitionTarget();
  if(!winterCurrent(id)||!elfingtonWorldActive()){d.close();return}
  const r=paper.getBoundingClientRect(),reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  d.classList.add("flying");d.dataset.destination=target?.kind||"none";
  const anim=paper.animate(target&&!reduced?[{transform:"none",opacity:1},{transform:`translate(${target.x-(r.left+r.width/2)}px,${target.y-(r.top+r.height/2)}px) scale(${target.w/r.width}) rotate(-8deg)`,opacity:.25}]:[{opacity:1},{opacity:0}],{duration:reduced?160:800,easing:"cubic-bezier(.3,.08,.25,1)",fill:"forwards"});
  const done=()=>{if(d.open&&transitionNewsOwner===id){if(winterCurrent(id)&&elfingtonWorldActive())markTransitionSeen(id);d.close()}};
  anim.finished.then(done,done);
 }
 function maybeTransitionNews(){
  const id=state.session?.user?.id;
  if(transitionNewsDialog?.open){if(!winterCurrent(transitionNewsOwner)||!elfingtonWorldActive())transitionNewsDialog.close();return}
  if(!id||transitionSeen(id)||!transitionSafe(id))return;
  if(!transitionNewsDialog){
   const d=document.createElement("dialog");d.id="elfingtonTransitionNews";d.setAttribute("aria-labelledby","transitionNewsHeadline");d.innerHTML='<article class="transition-paper"><div class="transition-news-edition"><span>CHRISTMAS DAY</span><span>SPECIAL EDITION</span></div><div class="transition-news-name">The Elfington Times</div><div class="transition-news-rule">25 DECEMBER 2026 · NO. 25</div><h2 id="transitionNewsHeadline">A new chapter<br>for Elfington</h2><div class="transition-news-illustration"><img src="./assets/elfington/wordmark.svg" alt="" aria-hidden="true"></div><p>What’s changed? Read the special edition on your cottage noticeboard.</p><button class="transition-news-ok" type="button">Got it</button></article>';
   document.body.append(d);d.querySelector("button").onclick=finishTransitionNews;
   d.addEventListener("cancel",e=>{e.preventDefault();finishTransitionNews()});d.addEventListener("close",()=>{clearTimeout(transitionNewsTimer);transitionNewsOwner=null;transitionNewsFlying=false;d.classList.remove("flying");delete d.dataset.destination;d.querySelector(".transition-paper").getAnimations().forEach(a=>a.cancel())});
   transitionNewsDialog=d;
  }
  transitionNewsOwner=id;transitionNewsFlying=false;const d=transitionNewsDialog;d.showModal();
  const paper=d.querySelector(".transition-paper"),reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  paper.animate(reduced?[{opacity:0},{opacity:1}]:[{transform:"rotate(-360deg) scale(.08)",opacity:0},{transform:"rotate(12deg) scale(1.045)",opacity:1,offset:.79},{transform:"rotate(0deg) scale(1)",opacity:1}],{duration:reduced?160:1050,easing:"cubic-bezier(.2,.75,.3,1)"});
  transitionNewsTimer=setTimeout(finishTransitionNews,6200);
 }
 // Low-frequency check only; never interrupts an event, dialogue, ceremony, or editor.
 setInterval(maybeTransitionNews,1800);
 document.addEventListener("close",()=>setTimeout(maybeTransitionNews,300),true);
 window.addEventListener("focus",maybeTransitionNews);

 homeVisible=function(){return !!document.querySelector("#workshopNewspaper[open]")&&!document.hidden;};
 document.querySelector("#homeView .clubhouse-overall")?.setAttribute("hidden","");
 const cottageStyle=document.createElement("style");cottageStyle.textContent="#homeView .clubhouse-content{display:none!important}#profileView #editElfAvatar{display:none!important}";document.head.append(cottageStyle);
 function closeVillage(){cottageHero.hidden=true;frame?.remove();frame=null;owner=null;document.body.classList.remove("village-main","village-hydration");host.hidden=true;}
 const originalShow=show;
 let avatarTabNavigation=false;
 show=function(view){
  if(avatarDialog.open&&avatarDialog.classList.contains('workshop-avatar-cottage')){if(avatarTabNavigation)return;avatarTabNavigation=true;void(async()=>{try{await closeAvatarEditor();if(!avatarDialog.open){document.documentElement.classList.remove('workshop-elf-editor-open');main.inert=false;show(view);}}finally{avatarTabNavigation=false;}})();return;}
  syncCottageDate();
  const cottage=view==="home"&&winterCurrent(state.session?.user?.id)&&introCompleteFor(state.session.user);
  const wellness=view==="wellness"&&wellnessEnabled();if(view==="wellness"&&!wellness)return;
  if(view!=="village"&&!cottage&&!wellness){newspaper?.close();if(frame)suspendVillage();if(view==="standings")standingsMenu("menu");const result=originalShow(view);if(view==="standings"&&elfingtonWorldActive())nav.querySelector('[data-nav="village"]')?.classList.add("active");return result;}
  newspaper?.close();activeVillageTab=cottage?"home":wellness?"wellness":"village";const destination=cottage?"cottage":wellness?"gym":"map";syncCottageDate();cottageHero.hidden=!cottage;
  const id=state.session?.user?.id;if(!id){openAuth("login");return;}
  if(!winterCurrent(id)){toast("Your competitor profile is still loading. Try again.");return;}
  if(frame&&owner!==id)closeVillage();
  if(state.view==="snowball"&&winterServerActive())snowPreviewDrop();
  owner=id;state.view="village";document.querySelectorAll(".view").forEach(x=>x.hidden=x!==host);
  document.querySelectorAll("[data-nav]").forEach(b=>b.classList.toggle("active",b.dataset.nav===activeVillageTab));
  const podium=$("championshipPodium");if(podium)podium.dataset.paused="true";
  document.body.classList.add("village-main");host.hidden=false;window.scrollTo(0,0);
  if(!frame){frame=document.createElement("iframe");frame.title="Elflympics Village and Clubhouse";frame.referrerPolicy="same-origin";frame.src="./assets/village-house/index.html?connected=1&embedded=1&v=elfington-tickets-ammo-v1&parentHero=1&start="+destination+"&shell="+encodeURIComponent(loadedShell);// The map/cottage/gym request can change before the iframe has registered
  // its message listener. Replay only the latest selected tab on load, scoped
  // to this exact frame and competitor (never an old owner or hidden view).
  const createdFrame=frame,createdOwner=id;
  frame.addEventListener("load",()=>{
   if(frame!==createdFrame||owner!==createdOwner||!winterCurrent(createdOwner))return;
   window.ElfVillageWorldBrand?.();
   const visible=state.view==="village"&&!host.hidden;
   if(visible)villageNav(activeVillageTab==="home"?"cottage":activeVillageTab==="wellness"?"gym":"map");
   createdFrame.contentWindow?.postMessage({type:"elf-village-visibility",active:visible},location.origin);
  });host.append(frame);}else{villageNav(destination);frame.contentWindow?.postMessage({type:"elf-village-visibility",active:true},location.origin);}snowPreviewPaint();
 };
 button.onclick=()=>show("village");
 window.ElfSnowAmmoChanged=(id,data)=>{if(frame&&owner===id&&winterCurrent(id)&&ticketsActive())frame.contentWindow?.postMessage({type:"elf-village-ammo-update",balance:data.balance,ammo:data.ammo},location.origin);};

 // The banner snowball is now the currency guide, not a separate fight launcher.
 let snowVillageOpening=false;
 const openWalletGuide=async()=>{
  if(snowVillageOpening||!snowPreviewEnabled()||updateJourneyPreview||dailyGiftVisual||state.race||awardPlaying||document.querySelector("dialog[open]:not(#elfAvatarDialog)"))return;
  const id=state.session?.user?.id;if(!winterCurrent(id))return;
  if(eventRewardBlocksSnow(id)){void eventRewardPump();return;}
  snowVillageOpening=true;
  try{
   if(avatarDialog.open){await closeAvatarEditor();if(avatarDialog.open)return;}
   if(!winterCurrent(id)||eventRewardBlocksSnow(id)||document.querySelector("dialog[open]"))return;
   show("village");if(state.view!=="village"||activeVillageTab!=="village"||host.hidden)return;
   const balance=giftDisplayBalance(id,winterSnapshot(id)||snowPreviewData||snowPreviewRead(id));
   if(!snowEmptyDialog){snowEmptyDialog=document.createElement("dialog");snowEmptyDialog.id="snowEmptyDialog";snowEmptyDialog.className="dialog";document.body.append(snowEmptyDialog);}
   snowEmptyDialog.setAttribute("aria-labelledby","snowVillageTitle");
   snowEmptyDialog.innerHTML=ticketsActive()?'<div class="modal snow-empty-card snow-village-guide"><img src="'+walletIcon()+'" alt="" aria-hidden="true"><h2 id="snowVillageTitle">Your Tickets</h2><p><strong>'+walletAmount(balance)+'</strong> in your village wallet.</p><div class="snow-village-uses"><p><strong>General Store</strong><br>Redeem Tickets for clothing, cottage decorations and companion accessories.</p><p><strong>Adoption Center</strong><br>Redeem Tickets to adopt a companion.</p><p><strong>Snowball fights</strong><br>Snowballs are a separate supply. Buy more with Tickets at 1 ticket per snowball. Weekly game snowball rewards and Arcade Ticket earning are coming soon.</p></div><button class="primary full" type="button" id="snowVillageAmmo">Buy snowballs</button><button class="secondary full" type="button" id="snowVillageClose">Explore the Village</button></div>':'<div class="modal snow-empty-card snow-village-guide"><img src="./assets/elflympics-ui/snowball-icon.png" alt="" aria-hidden="true"><h2 id="snowVillageTitle">Your Snowballs</h2><p>Snowballs are the currency of the Elflympics Village!</p><div class="snow-village-uses"><p><strong>Adoption Center</strong><br>Adopt your very own companion.</p><p><strong>General Store</strong><br>Buy clothing, cottage decorations and companion accessories.</p><p><strong>Players’ Accommodation</strong><br>Visit other competitors and throw snowballs at their elves.</p></div>'+(balance===0?'<p>You’re out of snowballs! Earn more by playing events or collecting your daily gift.</p><button class="secondary full" type="button" id="snowVillageEvents">Go to Events</button>':'')+'<button class="primary full" type="button" id="snowVillageClose">Explore the Village</button></div>';
   const events=$("snowVillageEvents");if(events)events.onclick=()=>{snowEmptyDialog.close();if(winterCurrent(id))show("events");};
   const ammo=$("snowVillageAmmo");if(ammo)ammo.onclick=()=>{snowEmptyDialog.close();if(winterCurrent(id))void openElfSnowAmmoShop();};
   $("snowVillageClose").onclick=()=>snowEmptyDialog.close();
   snowEmptyDialog.showModal();
  }finally{snowVillageOpening=false;}
 };
 $("snowballButton").onclick=()=>ticketsActive()?void openElfSnowAmmoShop():void openWalletGuide();if($("ticketButton"))$("ticketButton").onclick=()=>void openWalletGuide();
 const snowVillageStyle=document.createElement("style");snowVillageStyle.textContent=".snow-village-guide .snow-village-uses{display:grid;gap:8px;text-align:left;margin:10px 0}.snow-village-guide .snow-village-uses p{margin:0!important;padding:8px 10px;background:#e7f3f8;border-radius:7px;font-size:14px;line-height:1.3;color:#23415d}.snow-village-guide .snow-village-uses strong{font-size:15px}.snow-village-guide>img{width:54px!important;height:54px!important}.snow-village-guide>p{margin:6px 0!important}.snow-village-guide>button{margin-top:6px!important}";document.head.append(snowVillageStyle);

 // The autosaving Workshop editor is a page, not a viewport-positioned modal.
 // Make it a permanent sibling of main in the same flex shell as the masthead and nav.
 // Moving it before opening also avoids reloading its iframe.
 const shell=main.parentElement;
 main.before(avatarDialog);
 const originalOpenAvatarEditor=openAvatarEditor;
 openAvatarEditor=function(...args){
  const result=originalOpenAvatarEditor.apply(this,args);
  if(!avatarDialog.open)return result;
  const head=avatarDialog.querySelector(".avatar-dialog-head"),back=$("avatarClose");
  if(!head||!back)return result;
  avatarDialog.classList.add("workshop-avatar-cottage");
  document.documentElement.classList.add("workshop-elf-editor-open");main.inert=true;
  frame?.contentWindow?.postMessage({type:"elf-village-visibility",active:false},location.origin);
  window.scrollTo({top:0,left:0,behavior:"instant"});
  main.scrollTop=0;
  const heading=document.createElement("div");heading.className="village-title";
  const kicker=document.createElement("span");kicker.className="workshop-hero-kicker";kicker.textContent=elfingtonWorldActive()?"":"NORTH POLE WINTER CHAMPIONSHIP";kicker.hidden=elfingtonWorldActive();
  const h=document.createElement("h1");h.textContent="Edit My Elf";
  const date=document.createElement("p");date.className="workshop-hero-date";date.textContent=new Intl.DateTimeFormat("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"Europe/London"}).format(new Date());
  heading.append(kicker,h,date);
  const controls=document.createElement("div");controls.className="workshop-avatar-toolbar";controls.setAttribute("aria-label","Elf editor actions");back.textContent="‹ My Cottage";back.setAttribute("aria-label","Back to My Cottage");
  const editorFrame=$("avatarFrame");
  for(const [id,label] of [["reset","Reset"],["random","Randomise"]]){
   const button=document.createElement("button");button.type="button";button.id="avatarToolbar"+id;button.className="secondary";button.textContent=label;button.disabled=true;
   button.onclick=()=>{if(!avatarDialog.open||$("avatarFrame")!==editorFrame||avatarEditClosing)return;try{const target=editorFrame.contentDocument?.getElementById(id);if(editorFrame.contentWindow?.ElfAvatarEditor?.snapshot()?.ready&&target&&!target.disabled)target.click();}catch(_){}};
   controls.append(button);
  }
  controls.append(back);
  head.classList.add("workshop-avatar-hero");head.replaceChildren(heading);head.after(controls);
  return result;
 }
 window.addEventListener("message",e=>{if(e.origin!==location.origin||!avatarDialog.open||e.source!==$("avatarFrame")?.contentWindow||e.data?.type!=="elf-avatar-toolbar-ready")return;for(const id of ["avatarToolbarreset","avatarToolbarrandom"]){const button=$(id);if(button)button.disabled=false;}});
 const avatarHeroStyle=document.createElement("style");
 avatarHeroStyle.textContent=`html.workshop-elf-editor-open,html.workshop-elf-editor-open body{width:100%;height:100%;max-height:100%;overflow:hidden!important;overscroll-behavior:none!important;scroll-behavior:auto!important}
 html.workshop-elf-editor-open .app-shell{display:flex!important;flex-direction:column!important;height:100dvh!important;min-height:0!important;max-height:100dvh!important;overflow:hidden!important;overscroll-behavior:none!important;gap:0!important;justify-content:flex-start!important}
 html.workshop-elf-editor-open .app-shell>main,html.workshop-elf-editor-open .app-shell>footer{display:none!important}
 html.workshop-elf-editor-open .app-shell>.masthead{flex:0 0 auto!important;margin-block-end:0!important;touch-action:manipulation!important}
 html.workshop-elf-editor-open .app-shell>.bottom-nav{position:relative!important;inset:auto!important;flex:0 0 auto!important;width:100%!important;margin:0!important;transform:none!important;touch-action:manipulation!important}
 .app-shell>#elfAvatarDialog:not([open]){display:none!important}
 .app-shell>#elfAvatarDialog.workshop-avatar-cottage[open]{position:static!important;display:flex!important;flex-direction:column!important;flex:1 1 0!important;min-height:0!important;min-width:0!important;width:100%!important;height:auto!important;max-width:none!important;max-height:none!important;box-sizing:border-box;inset:auto!important;border:0!important;border-radius:0!important;padding:0!important;margin:0!important;transform:none!important;translate:none!important;overflow:hidden;background:#f7f1e5;gap:0!important;justify-content:flex-start!important;align-items:stretch!important}
 .elf-w3.elf-frost-ui #elfAvatarDialog.workshop-avatar-cottage>.workshop-avatar-hero{position:relative;flex:0 0 var(--elf-tab-hero-height);margin:0!important;inset:auto!important;transform:none!important;height:var(--elf-tab-hero-height)!important;min-height:0!important;max-height:none!important;width:100%;box-sizing:border-box;display:flex;flex-direction:row;align-items:center;justify-content:space-between;padding:12px max(15px,calc((100vw - 1100px)/2))!important;gap:8px;border-bottom:2px solid #a87945;background-image:linear-gradient(90deg,#3a2119b8 0%,#3a211966 32%,transparent 75%),url("./assets/elflympics-ui/clubhouse-banner.webp"),url("./assets/elflympics-village-desktop.avif")!important;background-size:cover!important;background-position:center!important}
 #elfAvatarDialog .workshop-avatar-hero .village-title{display:flex;flex:1;min-width:0;flex-direction:column;align-items:flex-start;gap:0;color:#fff8e9;text-shadow:0 2px 4px #142c3a}
 #elfAvatarDialog .workshop-avatar-hero .hero-controls{align-self:flex-end;display:flex;flex:none;justify-content:flex-end;align-items:flex-end;gap:4px}
 #elfAvatarDialog .workshop-avatar-hero :is(h1,p,.workshop-hero-kicker){color:#fff8e9!important;text-shadow:0 2px 4px #142c3a!important}
 #elfAvatarDialog .workshop-avatar-hero h1{font:650 clamp(25px,5vw,44px)/1.08 Fredoka,system-ui,sans-serif!important;margin:4px 0!important}
 #elfAvatarDialog .workshop-avatar-hero .workshop-hero-kicker{display:block!important;font:600 11px/1.15 Fredoka,system-ui,sans-serif!important;letter-spacing:.065em;margin:0!important}
 #elfAvatarDialog .workshop-avatar-hero .workshop-hero-date{display:block!important;font:500 13px/1.15 Fredoka,system-ui,sans-serif!important;margin:0!important}
 .elf-w3.elf-frost-ui #elfAvatarDialog.workshop-avatar-cottage .workshop-avatar-toolbar button{position:relative!important;inset:auto!important;transform:none!important;flex:0 1 auto;width:auto!important;max-width:none!important;min-width:0!important;min-height:42px!important;margin:0!important;padding:8px 12px 11px!important;border:1px solid transparent!important;border-image:var(--frost-button) 40 40 32 40 fill / 12px 13px 11px 13px / 0 stretch!important;background:transparent!important;border-radius:0!important;box-shadow:none!important;color:#23415d!important;text-shadow:none!important;font:600 clamp(11px,2.8vw,14px)/1.15 Fredoka,system-ui,sans-serif!important;white-space:normal;text-align:center}
 
 #elfAvatarDialog .workshop-avatar-toolbar{display:flex;flex:0 0 auto;align-items:center;gap:5px;min-width:0;padding:3px 9px;background:#edf4f1;box-sizing:border-box}
 #elfAvatarDialog .workshop-avatar-toolbar #avatarClose{margin-left:auto!important}
 .elf-w3.elf-frost-ui #elfAvatarDialog .workshop-avatar-toolbar #avatarToolbarreset{border-image-source:url("./assets/elflympics-ui/frost-red-normal.png")!important;color:#fff!important}
 .elf-w3.elf-frost-ui #elfAvatarDialog .workshop-avatar-toolbar #avatarToolbarreset:hover{border-image-source:url("./assets/elflympics-ui/frost-red-hover.png")!important}
 #elfAvatarDialog .workshop-avatar-toolbar button:disabled{opacity:.5}
 @media(max-width:360px){.elf-w3.elf-frost-ui #elfAvatarDialog.workshop-avatar-cottage .workshop-avatar-toolbar button{padding-inline:8px!important;font-size:11px!important}}
 #elfAvatarDialog.workshop-avatar-cottage>iframe{width:100%;flex:1;min-height:0;border:0;display:block;overscroll-behavior:none}`;
 document.head.append(avatarHeroStyle);
 avatarDialog.addEventListener("close",()=>{document.documentElement.classList.remove("workshop-elf-editor-open");main.inert=false;if(frame&&state.view==="village"&&!avatarTabNavigation){frame.contentWindow?.postMessage({type:"elf-village-visibility",active:true},location.origin);villageNav("refresh-cottage")}});

 // Player gifts share the existing account-safe request and notification lifecycle.
 let giftRefreshBusy=false,giftNotice=null,giftOwner=null,giftNoticeRows=[],giftRows=[];
 const giftArtReady=new Promise(resolve=>{const a=document.createElement("script");a.src="./assets/village-house/gift-art.js?v=1";a.onload=resolve;a.onerror=resolve;document.head.append(a);});
 const giftNoticeStyle=document.createElement("style");giftNoticeStyle.textContent=".village-gift-notice{border:0!important;background:transparent!important;padding:0!important;max-width:min(90vw,400px)!important;color:#fff8e2!important;overflow:visible!important}.village-gift-notice::backdrop{background:#0a2330ac}.village-gift-card{display:grid;justify-items:center;gap:12px;text-align:center;background:linear-gradient(160deg,#1c5567,#153844);border:2px solid #f4d18a;border-radius:20px;padding:20px;box-shadow:0 8px 36px #081c2f99;color:#fff8e2}.village-gift-card h2,.village-gift-card p{margin:0!important;color:inherit!important}.village-gift-card canvas{width:180px;height:180px;filter:drop-shadow(0 0 16px #ffde80);animation:villageGiftTwinkle 1.6s ease-in-out infinite}.village-gift-card button{min-width:120px}@keyframes villageGiftTwinkle{50%{filter:drop-shadow(0 0 25px #fff3bd);transform:scale(1.05)}}";giftNoticeStyle.textContent+=".village-gift-notice.gift-flight{overflow:visible!important}.village-gift-notice.gift-flight::backdrop{background:transparent!important}.village-gift-flying{position:fixed!important;max-width:none!important;max-height:none!important;margin:0!important;pointer-events:none!important;animation:none!important;transform-origin:center;filter:drop-shadow(0 0 8px #ffdc83)}";document.head.append(giftNoticeStyle);
 function publishGiftRows(id){
  if(frame&&owner===id)frame.contentWindow?.postMessage({type:"elf-village-gifts",rows:giftRows},location.origin);
  if(avatarDialog.open&&avatarEditFrame?.contentWindow)avatarEditFrame.contentWindow.postMessage({type:"elf-avatar-gifts",items:[...new Set(giftRows.filter(g=>g.opened).flatMap(g=>Object.keys(g.contents||{}).filter(k=>!(g.viewed||[]).includes(k)&&k.startsWith("clothing:"))))]},location.origin);
 }
 function incomingGiftTarget(){
  if(state.view==="village"&&frame&&!host.hidden&&owner===giftOwner){
   try{
    const icon=frame.contentDocument?.getElementById("cottageGiftButton"),art=icon?.querySelector("canvas")||icon;
    if(icon&&!icon.hidden&&art&&art.getClientRects().length&&frame.getClientRects().length){
     const a=art.getBoundingClientRect(),f=frame.getBoundingClientRect();
     if(a.width>0&&a.height>0&&a.left>=0&&a.top>=0&&a.right<=frame.clientWidth+1&&a.bottom<=frame.clientHeight+1){
      const sx=f.width/frame.clientWidth,sy=f.height/frame.clientHeight;
      return {x:f.left+a.left*sx,y:f.top+a.top*sy,width:a.width*sx,height:a.height*sy};
     }
    }
   }catch{}
  }
  const target=nav.querySelector('[data-nav="home"] .nav-mark')||nav.querySelector('[data-nav="home"]');
  return target?.getBoundingClientRect();
 }
 async function flyIncomingGift(card){
  const art=card.querySelector("canvas"),z=incomingGiftTarget();
  if(!art||!z||z.width<=0||z.height<=0||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const a=art.getBoundingClientRect();if(!a.width||!a.height)return;
  const dx=z.x+z.width/2-a.x-a.width/2,dy=z.y+z.height/2-a.y-a.height/2;
  const scale=Math.min(z.width/a.width,z.height/a.height)*.85;
  art.classList.add("village-gift-flying");art.style.cssText="left:"+a.left+"px;top:"+a.top+"px;width:"+a.width+"px;height:"+a.height+"px";
  giftNotice.append(art);card.hidden=true;card.style.display="none";giftNotice.classList.add("gift-flight");
  try{await art.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+dx*.14+"px,"+dy*.14+"px) scale(.92)",opacity:1,offset:.24},{transform:"translate("+dx+"px,"+dy+"px) scale("+scale+")",opacity:1}],{duration:800,easing:"cubic-bezier(.3,0,.6,1)",fill:"forwards"}).finished.catch(()=>{});}
  finally{art.remove();giftNotice.classList.remove("gift-flight");}
 }
 let thanksPollBusy=false,thanksNotice=null,thanksOwner=null;
 async function refreshVillageThanks(){
  const id=state.session?.user?.id;if(document.hidden||!winterCurrent(id)||thanksPollBusy)return;
  if(thanksOwner!==id){thanksOwner=id;thanksNotice?.close();}
  thanksPollBusy=true;
  try{
   const data=await api("rpc/elf_village_thanks_list",{method:"POST",body:{},expectedOwner:id});
   if(!winterCurrent(id)||!Array.isArray(data?.received))return;
   if(frame&&owner===id)frame.contentWindow?.postMessage({type:"elf-village-thanks",rows:{...data,name:state.profile?.display_name||""}},location.origin);
   const pending=data.received.filter(c=>!c.announced&&!c.read);
   if(!pending.length||state.race||awardPlaying||dailyGiftVisual||updateJourneyPreview||document.hidden||document.querySelector("dialog[open]"))return;
   if(!thanksNotice){thanksNotice=document.createElement("dialog");thanksNotice.className="village-gift-notice";thanksNotice.setAttribute("aria-label","Thank-you cards");thanksNotice.addEventListener("cancel",e=>e.preventDefault());document.body.append(thanksNotice);}
   const card=document.createElement("div");card.className="village-gift-card";
   const h=document.createElement("h2");h.textContent=pending.length===1?"You’ve received a thank-you card!":"You’ve received "+pending.length+" thank-you cards!";card.append(h);
   const art=document.createElement("img");art.src="./assets/village-house/thank-you-envelope.svg";art.alt="";art.style.cssText="width:156px;height:126px;filter:drop-shadow(0 0 12px #ffdc80)";card.append(art);
   const p=document.createElement("p");p.textContent="From "+[...new Set(pending.map(c=>c.sender))].join(" and ");card.append(p);
   const b=document.createElement("button");b.type="button";b.textContent="Tap to continue";card.append(b);thanksNotice.replaceChildren(card);thanksNotice.showModal();
   b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{
    await api("rpc/elf_village_thanks_announce",{method:"POST",body:{p_ids:pending.map(c=>c.id)},expectedOwner:id});if(!winterCurrent(id)){thanksNotice.close();return;}
    const z=(()=>{try{const icon=frame?.contentDocument?.getElementById("cottageThanksButton"),f=frame?.getBoundingClientRect(),a=icon?.getBoundingClientRect();if(state.view==="village"&&!host.hidden&&icon&&!icon.hidden&&a?.width&&f?.width)return {x:f.left+a.left*f.width/frame.clientWidth,y:f.top+a.top*f.height/frame.clientHeight,width:a.width*f.width/frame.clientWidth,height:a.height*f.height/frame.clientHeight};}catch{}return nav.querySelector('[data-nav="home"] .nav-mark')?.getBoundingClientRect();})();
    if(z?.width&&!matchMedia("(prefers-reduced-motion: reduce)").matches){const a=art.getBoundingClientRect();art.classList.add("village-gift-flying");art.style.cssText="left:"+a.left+"px;top:"+a.top+"px;width:"+a.width+"px;height:"+a.height+"px";thanksNotice.append(art);card.style.display="none";thanksNotice.classList.add("gift-flight");await art.animate([{transform:"translate(0,0) scale(1)"},{transform:"translate("+(z.x+z.width/2-a.x-a.width/2)+"px,"+(z.y+z.height/2-a.y-a.height/2)+"px) scale("+Math.min(z.width/a.width,z.height/a.height)+")"}],{duration:800,easing:"ease-in-out",fill:"forwards"}).finished.catch(()=>{});art.remove();thanksNotice.classList.remove("gift-flight");}
    thanksNotice.close();void refreshVillageThanks();
   }catch(e){p.textContent=e.message;b.disabled=false;}};
  }catch(e){/* A failed poll never acknowledges a card. */}finally{thanksPollBusy=false;}
 }
 async function refreshVillageGifts(){
  const id=state.session?.user?.id;if(document.hidden||!winterCurrent(id)||giftRefreshBusy)return;
  if(giftOwner!==id){giftOwner=id;giftRows=[];giftNotice?.close();giftNoticeRows=[];}
  giftRefreshBusy=true;
  try{const rows=await api("rpc/elf_village_gift_inbox",{method:"POST",body:{},expectedOwner:id});if(!winterCurrent(id)||!Array.isArray(rows))return;giftRows=rows;publishGiftRows(id);
   const pending=rows.filter(g=>!g.announced&&!g.opened);
   if(!pending.length||giftNotice?.open||state.race||awardPlaying||dailyGiftVisual||updateJourneyPreview||document.hidden||document.querySelector("dialog[open]"))return;
   await giftArtReady;if(!winterCurrent(id)||state.race||document.querySelector("dialog[open]"))return;
   if(!giftNotice){giftNotice=document.createElement("dialog");giftNotice.className="village-gift-notice";giftNotice.setAttribute("aria-label","You have received a gift");giftNotice.addEventListener("cancel",e=>e.preventDefault());document.body.append(giftNotice);}
   giftNoticeRows=pending;const card=document.createElement("div");card.className="village-gift-card";const h=document.createElement("h2");h.textContent=pending.length===1?"You’ve received a gift!":"You’ve received "+pending.length+" gifts!";card.append(h);if(window.ElfGiftArt)card.append(window.ElfGiftArt(0));
   const senders=new Map();for(const g of pending)senders.set(g.sender,(senders.get(g.sender)||0)+1);const p=document.createElement("p");p.textContent="From "+[...senders].map(([name,n])=>name+(n>1?" ×"+n:"")).join(" and ");card.append(p);const b=document.createElement("button");b.type="button";b.textContent="Tap to continue";card.append(b);giftNotice.replaceChildren(card);giftNotice.showModal();
   b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await api("rpc/elf_village_gift_ack",{method:"POST",body:{p_ids:giftNoticeRows.map(g=>g.id)},expectedOwner:id});if(!winterCurrent(id))return;
   await flyIncomingGift(card);
   giftNotice.close();giftNoticeRows=[];void refreshVillageGifts();}catch(e){p.textContent=e.message;b.disabled=false;}};
  }catch(e){/* A failed poll never consumes or acknowledges a gift. */}finally{giftRefreshBusy=false;}
 }
 // Finale clothing is already owned by the entitled player; this is only a
 // presentation receipt, never a gift row or a client-side ownership grant.
 const earnedClothingItems=[
  {key:"clothing:hat:10:5",title:"2026 commemorative beanie",field:"hat",config:{hat:10,hatColor:5}},
  {key:"clothing:outerwear:2:4",title:"Gold champion jacket",field:"outerwear",config:{outerwear:2,outerColor:4}},
  {key:"clothing:outerwear:3:6",title:"Silver champion jacket",field:"outerwear",config:{outerwear:3,outerColor:6}},
  {key:"clothing:outerwear:4:1",title:"Bronze champion jacket",field:"outerwear",config:{outerwear:4,outerColor:1}}
 ];
 let earnedNotice=null,earnedOwner=null,earnedBusy=false,earnedFlying=null;
 const earnedInventory=new Map(),earnedReceiptMemory=new Set();
 const earnedReceiptKey=(id,key)=>"elfington-earned-clothing-presentation-v1:"+id+":"+key;
 function earnedReceiptSeen(id,key){const k=earnedReceiptKey(id,key);if(earnedReceiptMemory.has(k))return true;try{return localStorage.getItem(k)==="1"}catch{return false}}
 function markEarnedReceipt(id,key){const k=earnedReceiptKey(id,key);earnedReceiptMemory.add(k);try{localStorage.setItem(k,"1")}catch{}}
 function earnedClothingTarget(id){
  if(activeVillageTab==="home"&&state.view==="village"&&frame&&owner===id&&!host.hidden&&!cottageHero.hidden){
   try{const art=frame.contentDocument?.querySelector('#garden [data-zone="elf"] .podium-elf-svg')||frame.contentDocument?.querySelector('#garden [data-zone="elf"]'),a=art?.getBoundingClientRect(),f=frame.getBoundingClientRect();
    if(a?.width>0&&a.height>0&&a.left>=0&&a.right<=frame.clientWidth+1&&a.top>=0&&a.bottom<=frame.clientHeight+1&&f.width>0&&f.height>0){const sx=f.width/frame.clientWidth,sy=f.height/frame.clientHeight;return{x:f.left+a.left*sx,y:f.top+a.top*sy,width:a.width*sx,height:a.height*sy,kind:"elf"}}
   }catch{}
  }
  const target=nav.querySelector('[data-nav="home"] .nav-mark')||nav.querySelector('[data-nav="home"]'),r=target?.getBoundingClientRect();return r?.width>0?{x:r.x,y:r.y,width:r.width,height:r.height,kind:"cottage-tab"}:null;
 }
 function closeEarnedNotice(){if(earnedFlying){earnedFlying.cancel();earnedFlying=null}if(earnedNotice?.open)earnedNotice.close();earnedNotice?.classList.remove("gift-flight");if(earnedNotice)delete earnedNotice.dataset.destination;earnedNotice?.replaceChildren();earnedOwner=null;}
 async function collectEarnedClothing(id,item,art,card){
  if(!earnedNotice?.open||earnedOwner!==id||!winterCurrent(id)||!elfingtonWorldActive()||earnedFlying)return;
  // The player has explicitly collected this already-owned item; record the
  // presentation receipt before the decorative animation.
  markEarnedReceipt(id,item.key);const a=art.getBoundingClientRect(),z=earnedClothingTarget(id),reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(z&&a.width&&a.height&&!reduce&&art.animate){
   const dx=z.x+z.width/2-a.x-a.width/2,dy=z.y+z.height/2-a.y-a.height/2,scale=Math.min(.45,z.width/a.width,z.height/a.height)*.85;
   art.classList.add("village-gift-flying");art.style.cssText="left:"+a.x+"px;top:"+a.y+"px;width:"+a.width+"px;height:"+a.height+"px";
   earnedNotice.append(art);card.hidden=true;card.style.display="none";earnedNotice.classList.add("gift-flight");
   earnedNotice.dataset.destination=z.kind;
   const motion=art.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+dx*.14+"px,"+dy*.14+"px) scale(.92)",opacity:1,offset:.24},{transform:"translate("+dx+"px,"+dy+"px) scale("+scale+")",opacity:.2}],{duration:800,easing:"cubic-bezier(.3,0,.6,1)",fill:"forwards"});earnedFlying=motion;
   try{await motion.finished}catch{}finally{if(earnedFlying===motion)earnedFlying=null;}
  }
  if(earnedOwner===id){closeEarnedNotice();setTimeout(()=>void refreshEarnedClothing(),250);}
 }
 async function refreshEarnedClothing(){
  const id=state.session?.user?.id;
  if(earnedNotice?.open){if(!winterCurrent(earnedOwner)||!elfingtonWorldActive())closeEarnedNotice();return}
  if(earnedBusy||!transitionSafe(id)||!window.ElfAvatar?.clothingItem)return;
  if(earnedClothingItems.every(item=>earnedReceiptSeen(id,item.key)))return;
  earnedBusy=true;
  try{
   let inventory=earnedInventory.get(id);
   if(!inventory){const response=await api("rpc/elf_village_shop",{method:"POST",body:{},expectedOwner:id});if(!winterCurrent(id)||!response?.inventory||typeof response.inventory!=="object")return;inventory=response.inventory;earnedInventory.set(id,inventory);}
   if(!transitionSafe(id))return;
   const item=earnedClothingItems.find(item=>Number.isSafeInteger(inventory[item.key])&&inventory[item.key]>0&&!earnedReceiptSeen(id,item.key));
   if(!item)return;
   if(!earnedNotice){earnedNotice=document.createElement("dialog");earnedNotice.id="elfingtonEarnedClothing";earnedNotice.className="village-gift-notice";earnedNotice.setAttribute("aria-label","Your Elflympics commemorative award");earnedNotice.addEventListener("cancel",e=>{e.preventDefault();});document.body.append(earnedNotice);}
   const card=document.createElement("div");card.className="village-gift-card earned-clothing-card";
   const title=document.createElement("h2");title.textContent="You’ve earned a reward!";card.append(title);
   const art=document.createElement("div");art.className="earned-clothing-art";art.innerHTML=window.ElfAvatar.clothingItem({...window.ElfAvatar.defaults(),...item.config},item.field);art.setAttribute("aria-hidden","true");card.append(art);
   const name=document.createElement("p");name.textContent=item.title;card.append(name);
   const b=document.createElement("button");b.type="button";b.textContent="Collect";b.className="primary";card.append(b);
   earnedNotice.replaceChildren(card);earnedOwner=id;earnedNotice.showModal();
   b.onclick=()=>{if(b.disabled)return;b.disabled=true;void collectEarnedClothing(id,item,art,card);};
   if(!matchMedia("(prefers-reduced-motion: reduce)").matches)art.animate([{transform:"scale(.78)",opacity:0},{transform:"scale(1.04)",opacity:1,offset:.7},{transform:"scale(1)",opacity:1}],{duration:420,easing:"ease-out"});
  }catch{/* The server inventory remains authoritative; retry a failed read later. */}finally{earnedBusy=false;}
 }
 const earnedClothingStyle=document.createElement("style");earnedClothingStyle.textContent=".earned-clothing-card .earned-clothing-art{width:min(210px,62vw);height:164px;display:grid;place-items:center;filter:drop-shadow(0 0 12px #f5cc7c65)}.earned-clothing-art svg{width:100%;height:100%;overflow:visible}.earned-clothing-card p{font-weight:700;font-size:17px!important}.earned-clothing-card .primary{min-height:44px}.earned-clothing-art.village-gift-flying{display:grid;place-items:center}.earned-clothing-art.village-gift-flying svg{width:100%;height:100%}";document.head.append(earnedClothingStyle);
 document.addEventListener("close",()=>setTimeout(()=>void refreshEarnedClothing(),450),true);
 // One foreground poll per signed-in client, with jitter to avoid simultaneous bursts.
 let giftPollTimer=0;
 function scheduleGiftPoll(delay=7000+Math.random()*3000){
  clearTimeout(giftPollTimer);giftPollTimer=0;if(document.hidden)return;
  giftPollTimer=setTimeout(async()=>{giftPollTimer=0;try{await refreshEarnedClothing();await refreshVillageGifts();await refreshVillageThanks();}finally{scheduleGiftPoll();}},delay);
 }
 scheduleGiftPoll(1000+Math.random()*2000);
 document.addEventListener("visibilitychange",()=>scheduleGiftPoll(document.hidden?0:Math.random()*500));
 window.addEventListener("focus",()=>scheduleGiftPoll(Math.random()*500));
 window.addEventListener("message",async e=>{if(e.origin!==location.origin)return;const id=state.session?.user?.id;if(!winterCurrent(id))return;
  if(e.source===avatarEditFrame?.contentWindow&&e.data?.type==="elf-avatar-gift-inventory"){await closeAvatarEditor();if(!avatarDialog.open&&winterCurrent(id)&&frame&&owner===id){show('home');frame.contentWindow.postMessage({type:'elf-village-owned-gift'},location.origin);}return;}
  if(e.source===avatarEditFrame?.contentWindow&&e.data?.type==="elf-avatar-gifts-ready"){publishGiftRows(id);void refreshVillageGifts();return;}
  if(e.source===avatarEditFrame?.contentWindow&&e.data?.type==="elf-avatar-gift-view"&&typeof e.data.item==="string"&&/^clothing:/.test(e.data.item)){try{await api("rpc/elf_village_gift_view",{method:"POST",body:{p_item:e.data.item},expectedOwner:id});void refreshVillageGifts();}catch{}}
 });

 const oldMain=eventRewardMain;eventRewardMain=function(){return state.view==="village"||oldMain();};
 const oldLoad=loadPlayer;loadPlayer=async function(...args){const result=await oldLoad.apply(this,args);const id=state.session?.user?.id;if(winterCurrent(id)&&introCompleteFor(state.session.user)&&state.view==="home"){autoOwner=id;show("home");}return result;};
 const oldAuth=updateAuthUI;updateAuthUI=function(...args){const previewOwnerBefore=finalPreviewMedalsOwner;finalPreviewActive();if(previewOwnerBefore!==finalPreviewMedalsOwner){calendarRevision="";if(isolatedFinalPreview)paintElfingtonBrand();}if(frame&&!winterCurrent(owner)){closeVillage();originalShow("home");}if(!winterCurrent(thanksOwner))thanksNotice?.close();if(earnedNotice?.open&&!winterCurrent(earnedOwner))closeEarnedNotice();if(!state.session)autoOwner=null;const startup=$("cottageStartup");if(startup)startup.textContent=state.session||familyDevice?"Opening your cottage…":"Sign in to open your cottage.";return oldAuth.apply(this,args);};
 window.addEventListener("message",async e=>{
  const target=frame,d=e.data,id=owner;if(!target||e.source!==target.contentWindow||e.origin!==location.origin||!winterCurrent(id))return;if(d?.type==="elf-resolution-completion"){void resolutionCompletion(d,id);return;}if(d?.type!=="elf-village-request")return;
  if(d.method==="cottage-hero"){cottageHero.hidden=!(d.visible===true&&state.view==="village");if(!cottageHero.hidden)cottageHero.querySelector('#cottageHeading').textContent=typeof d.name==='string'&&d.name?d.name:'My Cottage';return;}
  if(d.method==="edit-elf"){if(state.view==="village"&&!avatarDialog.open)openAvatarEditor();return;}if(d.method==="exit"){if(state.view==="village")show("home");return;}
  if(d.method==="open-newspaper"){if(state.view==="village")newspaper?.open();return;}
  if(d.method==="open-ammo-shop"){if(ticketsActive()&&state.view==="village"&&!host.hidden)void openElfSnowAmmoShop();return;}
  if(d.method==="open-hall"){if(elfingtonWorldActive()&&state.view==="village"&&activeVillageTab==="village"&&!host.hidden)show("standings");return;}
  if(d.method==="open-arcade"){if(elfingtonWorldActive()&&state.view==="village"&&activeVillageTab==="village"&&!host.hidden)show("events");return;}
  if(d.method==="open-event"){if(state.view!=="village")return;const b=document.querySelector("#workshopNewspaper .clubhouse-play");if(b&&!b.disabled&&String(b.dataset.event)===String(d.args?.day)){newspaper?.close();b.click();}return;}
  if(typeof d.id!=="string"||d.id.length>100)return;
  const reply=(ok,data)=>{if(frame===target&&owner===id&&winterCurrent(id))target.contentWindow.postMessage({type:"elf-village-reply",id:d.id,ok,...data},location.origin);};
  if(d.method==="arenaState"||d.method==="arenaShot"){
  try{const a=d.args||{},target=a.target;if(!winterUUID(target)||(d.method==="arenaShot"&&target===id)||(!ticketsActive()&&target===id))throw Error("Invalid competitor");if(d.method==="arenaState"){const separate=ticketsActive();const [data,supply]=await Promise.all([winterRPC(id,"elf_winter_sync",{},1),separate?winterRPC(id,"elf_snowball_supply",{},1):Promise.resolve(null)]);if(!data?.enabled||!Number.isSafeInteger(data.balance)||(separate&&!validSnowAmmo(supply)))throw Error("Snowball arena unavailable");if(separate)updateSnowAmmoWallet(id,supply);reply(true,{data:{balance:separate?supply.snowballs:data.balance,ammoSeparate:separate,ticketBalance:separate?supply.tickets:data.balance,hits:data.hits||{},companionHits:data.companion_hits||{}}});return;}
   if(!winterUUID(a.id)||!["reserve","resolve"].includes(a.action))throw Error("Invalid shot");winterShotBusy++;try{if(a.action==="reserve"){const separate=ticketsActive(),balance=await winterRPC(id,separate?"elf_snowball_reserve":"elf_winter_reserve",{p_id:a.id,p_target:target},2);if(!Number.isSafeInteger(balance)||balance<0)throw Error("Balance unavailable");const w=winterSnapshot(id);if(separate)updateAmmoHeader(id,balance);else if(w){w.balance=balance;snowPreviewPaint();}reply(true,{data:{balance,ammoSeparate:separate}});}else{const hit=a.hit;if(hit!==null&&(!hit||!Number.isFinite(hit.x)||hit.x<0||hit.x>320||!Number.isFinite(hit.y)||hit.y<0||hit.y>492||!Number.isFinite(hit.seed)||hit.seed<0||hit.seed>2147483647||!["body","head","arm","left","companion"].includes(hit.part)))throw Error("Invalid shot");const pending={owner:id,id:a.id,hit,expiresAt:Date.now()+110000};winterStore(winterShotPrefix,winterShotMemory,pending);const landed=await winterRPC(id,"elf_winter_resolve",{p_id:a.id,p_hit:hit},2);if(typeof landed!=="boolean")throw Error("Invalid result");winterForget(winterShotPrefix,winterShotMemory,pending);reply(true,{data:{landed}});resolutionRefresh(frame);}}finally{winterShotBusy--;if(a.action==="resolve"&&winterCurrent(id))void winterRefresh(true);}
  }catch(err){reply(false,{error:err.message||"Snowball service unavailable"});}return;
 }
 const methods={resolutionState:"elf_resolutions_state",resolutionChoose:"elf_resolutions_choose",kitchenStart:"elf_kitchen_start",kitchenStep:"elf_kitchen_step",kitchenBook:"elf_kitchen_owned_recipe_book",hydrationStart:"elf_hydration_start",hydrationFinish:"elf_hydration_finish",wellnessStart:"elf_wellness_start",wellnessStep:"elf_wellness_step",companionDiagnostic:"elf_companion_display_status",awardAction:"elf_village_award_action",companionSnow:"elf_winter_companion_snow",directory:"elf_village_directory",store:"elf_village_store",purchase:"elf_village_purchase",look:"elf_village_save_look",cottage:"elf_village_save_cottage",renameCottage:"elf_village_rename_cottage",shop:"elf_village_shop",shopBuy:"elf_village_shop_buy",shopEquip:"elf_village_shop_equip",checkout:"elf_village_checkout",giftInventory:"elf_village_gift_inventory",giftTransferQuote:"elf_village_gift_transfer_quote",giftTransfer:"elf_village_gift_transfer",thanksList:"elf_village_thanks_list",thanksSend:"elf_village_thanks_send",thanksRead:"elf_village_thanks_read",giftInbox:"elf_village_gift_inbox",giftQuote:"elf_village_gift_quote",giftSend:"elf_village_gift_send",giftOpen:"elf_village_gift_open",giftView:"elf_village_gift_view"};
  if(!Object.hasOwn(methods,d.method)){reply(false,{error:"Unknown village operation"});return;}
  try{const body=d.args&&typeof d.args==="object"?d.args:{};
   let result;
   if(d.method==="directory"){
    const rankedRequestAt=Date.now();
    const [directory,shop,standings]=await Promise.all([
     api("rpc/"+methods[d.method],{method:"POST",body,expectedOwner:id}),
     api("rpc/elf_village_shop",{method:"POST",body:{},expectedOwner:id}),
     api("overall_standings?select=position,player_id,display_name,total_points,total_points_display,events_finished,avatar_config,team_flag&order=position.asc",{expectedOwner:id})
    ]);
    if(!winterCurrent(id))return;
    if(!workshop&&!conf.isolated&&rankedRequestAt>=finalEventCutoff){liveMedalsOwner=id;liveMedals=cottageMedals(standings);}
    result={...directory,finalMedals:currentCottageMedals(id)||[],hits:winterSnapshot(id)?.hits||{},companionHits:winterSnapshot(id)?.companion_hits||{},shop,standings};
   }else result=await api("rpc/"+methods[d.method],{method:"POST",body,expectedOwner:id});
   if(d.method==="companionSnow"&&Array.isArray(result)){const w=winterSnapshot(id);if(w&&winterUUID(body.p_target)){w.companion_hits={...(w.companion_hits||{}),[body.p_target]:result};}}
   if(!winterCurrent(id))return;
   if(["purchase","shopBuy","shopEquip","shop","checkout","giftSend","giftTransfer","giftOpen"].includes(d.method)){const n=Number(result?.shop?.balance??result?.balance),w=winterSnapshot(id);if(w&&Number.isSafeInteger(n)&&n>=0){w.balance=n;snowPreviewPaint();}}
   if(d.method==="shopEquip"&&result?.avatar){const cfg=ElfAvatar.normalize(result.avatar);if(state.profile)state.profile.avatar_config=cfg;profileRevision++;profileLoadSerial++;for(const row of state.standings||[])if(row.player_id===id)row.avatar_config=cfg;for(const row of homeOverallRows||[])if(row.player_id===id)row.avatar_config=cfg;homeBoardLast=0;fullBoardLast=0;updateAuthUI();}
   if(d.method==="thanksList")result={...result,name:state.profile?.display_name||""};reply(true,{data:result});if(["thanksSend","thanksRead"].includes(d.method))void refreshVillageThanks();if(["giftOpen","giftView","giftSend","giftTransfer"].includes(d.method))void refreshVillageGifts();
   if((d.method==="awardAction"&&result===true&&body.p_action!=="begin")||["purchase","shopBuy","checkout","giftSend"].includes(d.method))queueVillageAwardRefresh(id);if((d.method==="awardAction"&&result===true&&body.p_action!=="begin")||["giftSend","giftTransfer"].includes(d.method))resolutionRefresh(target);
  }catch(err){reply(false,{error:["purchase","shopBuy","checkout","giftSend","giftQuote","giftTransferQuote"].includes(d.method)?commerceError(err?.message||"Village unavailable"):err?.message||"Village unavailable"});}
 });
}
function installWorkshopStandings(){
 const root=$("standingsView"),content=root.querySelector(".wrap.content"),banner=root.querySelector(".page-banner");
 const podium=$("championshipPodium"),info=$("standingsInfo"),table=$("overallTable"),events=$("leaderboardEvents"),heading=events.previousElementSibling;
 const menu=document.createElement("div");menu.className="workshop-standing-menu";podium.after(menu);
 const hallArt=document.createElement("link");hallArt.rel="stylesheet";hallArt.href="./assets/village-house/hall-of-fame.css";document.head.append(hallArt);
 const hallTrophy=document.createElement("section");hallTrophy.id="hallTrophies";hallTrophy.setAttribute("aria-label","2026 Championship display cabinet");hallTrophy.hidden=true;
 hallTrophy.innerHTML='<img id="hallPhoto" class="hall-complete-cabinet" src="./assets/village-house/hall-cabinet-complete.svg" alt="Final Championship Podium. The Amazing Miss J, first; G-ippee Ki-Yay, second; Coggers, third. Original Elflympics logo, skis, event memories and gold, silver and bronze trophies.">';
 menu.before(hallTrophy);
 const overall=document.createElement("button");overall.type="button";overall.className="primary full";overall.textContent="Overall Leaderboard";menu.append(overall);
 const event=document.createElement("button");event.type="button";event.className="primary full";event.textContent="Event Leaderboards";menu.append(event);
 const detail=document.createElement("section");detail.className="workshop-standing-detail";detail.hidden=true;
 const top=document.createElement("div");top.className="workshop-standing-top";const back=document.createElement("button");back.type="button";back.className="secondary";back.textContent="‹ Back to Standings";const title=document.createElement("h2");back.classList.add("workshop-hero-back");back.hidden=true;banner.append(back);top.append(title);detail.append(top);
 const overallPanel=document.createElement("div");overallPanel.append(info,table);const eventPanel=document.createElement("div");eventPanel.append(events);detail.append(overallPanel,eventPanel);content.append(detail);if(heading&&heading!==podium&&heading!==menu&&heading!==table)heading.remove();
 function setView(view){const isMenu=view==="menu",hall=elfingtonWorldActive();root.classList.toggle("elfington-hall-active",hall);banner.querySelector("h1").textContent=hall?"Elflympics Hall of Fame":"Standings";const archiveDate=banner.querySelector(".workshop-hero-date");if(archiveDate&&hall)archiveDate.textContent="2026 Championship Archive";hallTrophy.hidden=!hall||!isMenu;if(hall&&isMenu)window.ElfFinalePaintEntry?.();back.textContent=hall?"Back to Hall of Fame":"‹ Back to Standings";back.classList.toggle("hall-below-hero-back",hall);if(hall)top.prepend(back);else banner.append(back);menu.hidden=!isMenu;detail.hidden=isMenu;banner.hidden=false;back.hidden=isMenu;banner.classList.toggle("workshop-has-back",!isMenu&&!hall);podium.classList.toggle("workshop-podium-suppressed",!isMenu);overallPanel.hidden=view!=="overall";eventPanel.hidden=view!=="events";title.textContent=view==="overall"?"Overall Leaderboard":"Event Leaderboards";podium.dataset.paused=String(!isMenu||document.hidden||state.view!=="standings");window.scrollTo(0,0);}
 overall.onclick=()=>{setView("overall");void refreshFullStandings(true);};event.onclick=()=>{renderCalendar();setView("events");};back.onclick=()=>setView("menu");
 const originalAwardPaint=awardEntryPaint;awardEntryPaint=function(...args){const result=originalAwardPaint.apply(this,args);const award=$("elfAwardsEntry");if(award&&award.parentElement!==menu)menu.insertBefore(award,event);return result;};awardEntryPaint();
 const originalOpenAwards=openAwards;openAwards=function(...args){const result=originalOpenAwards.apply(this,args);const awardView=$("awardsView"),awardBack=$("awardsBack"),awardBanner=awardView?.querySelector(".page-banner");if(awardBack&&awardBanner){awardBack.classList.remove("full");awardBack.classList.add("workshop-hero-back");const hall=elfingtonWorldActive();awardBack.classList.toggle("hall-below-hero-back",hall);awardBanner.classList.toggle("workshop-has-back",!hall);if(hall){if(awardBack.textContent==="Hall of Fame")awardBack.textContent="Back to Hall of Fame";awardView.querySelector(".wrap.content")?.prepend(awardBack);}else awardBanner.append(awardBack);}return result;};
 const style=document.createElement("style");style.textContent='#standingsView .workshop-standing-menu{display:grid;gap:10px;margin:14px 0 22px}#standingsView .workshop-standing-menu>button{margin:0!important;min-height:49px}#standingsView .workshop-standing-menu[hidden],#standingsView .workshop-standing-detail[hidden],#standingsView .workshop-standing-detail [hidden],#standingsView .page-banner[hidden],#standingsView .workshop-podium-suppressed{display:none!important}#standingsView .workshop-standing-top{display:flex;flex-direction:column;gap:12px;margin:0 0 14px}#standingsView .workshop-standing-top button{align-self:flex-start;min-height:40px}#standingsView .workshop-standing-top h2{font-size:clamp(22px,5vw,32px);margin:0;color:#244e47}#standingsView .workshop-standing-detail{padding-top:10px}.elf-w3.elf-frost-ui :is(#standingsView,#awardsView)>.page-banner.workshop-has-back{position:relative;padding-right:calc(max(15px,(100vw - 1100px)/2) + clamp(100px,30vw,148px))!important}.elf-w3.elf-frost-ui .workshop-hero-back{position:absolute!important;right:max(15px,calc((100vw - 1100px)/2));bottom:12px;top:auto!important;transform:none!important;width:auto!important;max-width:clamp(96px,33vw,152px)!important;min-height:42px!important;margin:0!important;padding:8px 12px 11px!important;white-space:normal!important;line-height:1.15!important;text-align:center!important;font:600 clamp(11px,2.8vw,14px)/1.15 Fredoka,ui-rounded,system-ui,sans-serif!important;border:1px solid transparent!important;border-image:var(--frost-button) 40 40 32 40 fill / 12px 13px 11px 13px / 0 stretch!important;background:transparent!important;border-radius:0!important;box-shadow:none!important;color:#23415d!important;text-shadow:none!important;z-index:2}.elf-w3.elf-frost-ui .workshop-hero-back.hall-below-hero-back{position:static!important;align-self:flex-start;display:block;max-width:100%!important;min-height:44px!important;margin:0!important;padding-inline:16px!important}.elf-w3.elf-frost-ui #awardsView .workshop-hero-back.hall-below-hero-back{margin:0 0 12px!important}.workshop-hero-back[hidden]{display:none!important}.elf-w3.elf-frost-ui #awardsView>.page-banner{background-image:linear-gradient(90deg,#192a40ad 0%,#192a4055 32%,transparent 70%),url(./assets/elflympics-ui/standings-banner.webp),url(./assets/elflympics-village-desktop.avif)!important;background-size:cover!important;background-position:center 52%!important;border-bottom-color:#c49b54!important}.elf-w3.elf-frost-ui #awardsView>.page-banner :is(h1,.kicker){color:#fff!important;text-shadow:0 2px 4px #15273e!important}';document.head.append(style);
 setView("menu");return setView;
}
function installWorkshopNewspaper(){
 const paper=document.querySelector("#homeView .clubhouse-today");if(!paper)return null;
 const dialog=document.createElement("dialog");dialog.id="workshopNewspaper";dialog.setAttribute("aria-label","The Elflympics Times noticeboard");
 const top=document.createElement("div");top.className="noticeboard-top";const title=document.createElement("strong");title.textContent="Village Noticeboard";const back=document.createElement("button");back.type="button";back.textContent="Back to Cottage";back.className="secondary";top.append(title,back);
 const scroll=document.createElement("div");scroll.className="noticeboard-scroll";const sheet=document.createElement("div");sheet.className="noticeboard-sheet";sheet.append(paper);scroll.append(sheet);dialog.append(top,scroll);document.body.append(dialog);
 const style=document.createElement("style");style.textContent="/* North Pole sports daily — editorial front page. Loaded after the tab theme. */\n.elf-w3.elf-frost-ui #workshopNewspaper .clubhouse-today{\n  --news-ink:#29231e;--news-rule:#776a56;--news-red:#8a292f;\n  background:repeating-linear-gradient(0deg,#57432305 0px,#57432305 1px,transparent 1px,transparent 4px),linear-gradient(110deg,#fffdf4 0%,#f6eedc 65%,#ece0c7 100%)!important;\n  color:var(--news-ink);border:1px solid #b3a18a!important;border-radius:1px!important;\n  padding:clamp(12px,2.2vw,22px)!important;box-shadow:2px 3px 0 #d1c3a8,4px 6px 0 #f3e9d7,5px 8px 10px #513a222b!important;\n}\n#workshopNewspaper .bulletin-masthead{display:block;text-align:center;border:0;border-top:3px double var(--news-rule);padding:7px 0 0;color:var(--news-ink);letter-spacing:0}\n#workshopNewspaper .bulletin-edition{display:flex;justify-content:space-between;align-items:center;gap:6px;font:700 9px/1.2 Georgia,serif;letter-spacing:.08em;text-transform:uppercase;color:var(--news-red)}\n#workshopNewspaper .bulletin-name{font:900 clamp(29px,7vw,49px)/.98 Georgia,'Times New Roman',serif;letter-spacing:-.07em;text-transform:none;margin:7px 0 8px;white-space:normal;text-shadow:.35px 0 currentColor}\n#workshopNewspaper .bulletin-issue{display:flex;justify-content:space-between;align-items:center;gap:6px;border-top:1px solid var(--news-rule);border-bottom:3px double var(--news-rule);padding:5px 0;color:var(--news-ink);font:700 10px/1.2 Georgia,serif;text-transform:uppercase;letter-spacing:.035em}\n#workshopNewspaper .bulletin-headline{margin:14px 0 8px;text-align:left}\n#workshopNewspaper .bulletin-headline #todayKicker{color:var(--news-red);font:800 10px/1.2 system-ui,sans-serif;letter-spacing:.12em;margin:0 0 5px}\n#workshopNewspaper .bulletin-headline h2{font:900 clamp(32px,7.7vw,53px)/.95 Georgia,'Times New Roman',serif;letter-spacing:-.045em;color:var(--news-ink);margin:0;overflow-wrap:normal;text-wrap:balance;text-shadow:.45px 0 currentColor}\n#workshopNewspaper .bulletin-standfirst{font:700 clamp(15px,3.8vw,19px)/1.25 Georgia,serif;color:#3c352b;margin:8px 0 0;text-wrap:pretty}\n#workshopNewspaper .clubhouse-today .clubhouse-event.news-story{display:block!important;grid-template-columns:none!important;border:0!important;margin:10px 0 14px!important;padding:0!important}\n#workshopNewspaper .news-feature{margin:0 0 10px}\n#workshopNewspaper .news-illustration{height:clamp(126px,34vw,172px);display:grid;place-items:center;position:relative;overflow:hidden;border-block:1px solid var(--news-rule);background:repeating-linear-gradient(135deg,#44321b08 0px,#44321b08 1px,transparent 1px,transparent 5px),radial-gradient(ellipse at center,#fff9e9,#d3c2a3);isolation:isolate}\n#workshopNewspaper .news-illustration:before{content:\"\";position:absolute;inset:7px;border:1px solid #87765a66;pointer-events:none}\n#workshopNewspaper .news-art{width:clamp(112px,32vw,156px);height:clamp(112px,32vw,156px);z-index:1;display:grid;place-items:center}\n#workshopNewspaper .news-art .event-sprite{filter:saturate(.76) contrast(1.08);mix-blend-mode:multiply}\n#workshopNewspaper .news-art svg{width:74%;height:74%;color:#554432}\n#workshopNewspaper .news-illustration .news-day{position:absolute;bottom:9px;right:12px;font:900 clamp(42px,12vw,70px)/1 Georgia,serif;color:#6c553825;letter-spacing:-.08em}\n#workshopNewspaper .news-illustration .news-sport{position:absolute;top:11px;left:12px;font:700 9px/1 Georgia,serif;letter-spacing:.13em;text-transform:uppercase;color:#65513c;z-index:2}\n#workshopNewspaper .news-feature figcaption{border-bottom:1px solid #b8a78c;padding:5px 0;font:italic 11px/1.25 Georgia,serif;color:#645647}\n#workshopNewspaper .news-byline{font:800 10px/1.3 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.055em;color:var(--news-red);margin:0 0 6px}\n#workshopNewspaper .news-copy{font:400 15px/1.48 Georgia,'Times New Roman',serif;color:var(--news-ink);margin:0 0 12px;text-align:left;hyphens:auto}\n#workshopNewspaper .news-copy:first-letter{float:left;font:900 44px/.79 Georgia,serif;margin:4px 5px 0 0;color:var(--news-red)}\n#workshopNewspaper .news-action{border-block:1px solid var(--news-rule);padding:9px 0;margin-top:8px;display:grid;gap:5px}\n#workshopNewspaper .news-action .clubhouse-play{width:100%;min-height:43px!important}\n#workshopNewspaper .news-action-label{font:700 11px/1.2 Georgia,serif;letter-spacing:.07em;text-align:center;color:#65513c;text-transform:uppercase}\n#workshopNewspaper .clubhouse-today .clubhouse-board-heading{border-top:3px double var(--news-rule);padding-top:9px}\n#workshopNewspaper .clubhouse-today .clubhouse-board-heading h3{font:900 19px/1.1 Georgia,serif!important;color:var(--news-ink)!important}\n#workshopNewspaper .clubhouse-today .clubhouse-board{min-height:0}\n@media(min-width:1020px){#workshopNewspaper .news-copy{column-count:2;column-gap:18px;column-rule:1px solid #b9aa90;font-size:15px}}\n@media(max-width:360px){#workshopNewspaper .bulletin-name{font-size:29px}#workshopNewspaper .bulletin-headline h2{font-size:29px}#workshopNewspaper .bulletin-issue{font-size:9px}#workshopNewspaper .news-copy{font-size:14px}}\n\n/* V2: a single fitted banner headline and a real newspaper text flow. */\n#workshopNewspaper .bulletin-headline h2{white-space:nowrap;text-wrap:nowrap;overflow-wrap:normal;word-break:normal;line-height:1.07;letter-spacing:-.045em}\n#workshopNewspaper .news-article{display:flow-root;min-width:0;margin:0 0 7px}\n#workshopNewspaper .news-article .news-feature{float:right;width:39%;max-width:182px;margin:2px 0 7px 12px}\n#workshopNewspaper .news-article .news-illustration{height:auto;aspect-ratio:1.03;border:1px solid var(--news-rule)}\n#workshopNewspaper .news-article .news-illustration:before{inset:4px}\n#workshopNewspaper .news-article .news-art{width:86%;height:86%;max-width:146px;max-height:146px}\n#workshopNewspaper .news-article .news-day{font-size:35px;right:6px;bottom:4px}\n#workshopNewspaper .news-article .news-sport{display:none}\n#workshopNewspaper .news-article figcaption{font-size:10px;line-height:1.2;padding:4px 0}\n#workshopNewspaper .news-article .news-copy{column-count:auto;column-width:auto;column-rule:none;margin:0;font:400 15px/1.46 Georgia,'Times New Roman',serif;text-align:left;hyphens:auto}\n#workshopNewspaper .news-article .news-copy:first-letter{float:left;font:900 40px/.84 Georgia,serif;margin:3px 4px 0 0;color:var(--news-red)}\n@media(min-width:1020px){#workshopNewspaper .news-article .news-feature{width:35%}#workshopNewspaper .news-article .news-copy{font-size:16px}}\n@media(max-width:360px){#workshopNewspaper .news-article .news-feature{width:37%;margin-left:9px}#workshopNewspaper .news-article .news-copy{font-size:14px}}\n\n#workshopNewspaper{position:fixed;inset:0;width:100%;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#583820;color:#fff5dd;overflow:hidden;box-sizing:border-box}\n#workshopNewspaper::backdrop{background:#3c2a1b}\n#workshopNewspaper[open]{display:flex;flex-direction:column}\n#workshopNewspaper .noticeboard-top{flex:none;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px max(14px,env(safe-area-inset-right)) 10px max(14px,env(safe-area-inset-left));background:linear-gradient(#805532,#54351f);border-bottom:3px solid #332015;box-shadow:0 3px 5px #33201580;z-index:1}\n#workshopNewspaper .noticeboard-top strong{font:700 clamp(16px,4vw,24px) Georgia,serif;text-shadow:0 2px 2px #382216}\n#workshopNewspaper #workshopNewspaper .noticeboard-top button{flex:none;min-height:44px;padding:8px 12px 11px!important;border:1px solid transparent!important;border-image:var(--frost-button) 40 40 32 40 fill / 12px 13px 11px 13px / 0 stretch!important;background:transparent!important;border-radius:0!important;box-shadow:none!important;color:#23415d!important;text-shadow:none!important;font:600 14px/1.15 Fredoka,system-ui,sans-serif!important;white-space:normal}\n#workshopNewspaper .noticeboard-scroll{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:clamp(12px,3vw,30px) clamp(10px,3vw,30px) max(24px,env(safe-area-inset-bottom));background:repeating-linear-gradient(90deg,#0000 0 74px,#36201066 75px,#d5a46a35 77px,#0000 80px 145px),repeating-linear-gradient(4deg,#7c512c 0 2px,#855833 3px 8px,#98673c 9px 13px);border:clamp(4px,1.5vw,12px) solid #604126;box-shadow:inset 0 0 20px #352014aa}\n#workshopNewspaper .noticeboard-sheet{max-width:780px;margin:auto;position:relative;padding:7px 0}\n#workshopNewspaper .noticeboard-sheet:before,#workshopNewspaper .noticeboard-sheet:after{content:\"\";position:absolute;z-index:2;top:12px;width:11px;height:11px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#e9d59a,#a17a37 60%,#50381d);box-shadow:1px 2px 3px #39261d99;pointer-events:none}\n#workshopNewspaper .noticeboard-sheet:before{left:9px}#workshopNewspaper .noticeboard-sheet:after{right:9px}\n#workshopNewspaper .clubhouse-today{width:100%;margin:0;min-width:0;box-sizing:border-box;color:var(--news-ink);--news-ink:#29231e;--news-rule:#776a56;--news-red:#8a292f;background:linear-gradient(110deg,#fffdf4,#f6eedc 65%,#ece0c7)!important;border:1px solid #b3a18a!important;border-radius:1px!important;padding:clamp(13px,3vw,25px)!important;box-shadow:2px 4px 6px #39261e88!important;display:block!important}\n#workshopNewspaper .clubhouse-board{color:#29231e}#workshopNewspaper .clubhouse-today .clubhouse-board-heading{margin-top:12px}\n#homeView .clubhouse-grid{grid-template-columns:minmax(0,1fr)!important}\n";document.head.append(style);
 const finalePaperStyle=document.createElement("style");finalePaperStyle.textContent='#workshopNewspaper .final-village-report{margin-top:14px;gap:7px}#workshopNewspaper .final-village-report .news-action-label{font-size:13px;text-align:left;color:#8a292f}#workshopNewspaper .final-village-report p{font:400 14px/1.45 Georgia,"Times New Roman",serif;color:#29231e;margin:0}';document.head.append(finalePaperStyle);

 // Live renderer keeps the original source IDs; only the final Elfington edition
 // is cloned into complete, measured sheets. No duplicate IDs or scroll layer.
 const pagerStyle=document.createElement("style");pagerStyle.textContent="#workshopNewspaper[data-page-mode=\"true\"] .noticeboard-top{padding-block:6px}\n#workshopNewspaper[data-page-mode=\"true\"] .noticeboard-scroll{overflow:hidden;display:flex;padding:5px clamp(6px,2.2vw,24px);min-height:0}\n#workshopNewspaper[data-page-mode=\"true\"] .noticeboard-sheet{display:flex;flex:1;min-height:0;height:100%;width:100%;box-sizing:border-box;padding:2px 0 5px;margin:0 auto;max-width:720px}\n#workshopNewspaper[data-page-mode=\"true\"] .noticeboard-sheet:before,#workshopNewspaper[data-page-mode=\"true\"] .noticeboard-sheet:after{top:7px}\n#workshopNewspaper[data-page-mode=\"true\"] .newspaper-source{display:none!important}\n#workshopNewspaper .newspaper-stage[hidden],#workshopNewspaper .newspaper-controls[hidden]{display:none!important}\n#workshopNewspaper .newspaper-stage{flex:1;min-width:0;min-height:0;width:100%;position:relative;touch-action:pan-y;perspective:900px}\n#workshopNewspaper .newspaper-page.clubhouse-today{height:100%;max-height:100%;min-height:0!important;display:flex!important;flex-direction:column;overflow:hidden;padding:clamp(12px,2.6vw,20px)!important;transform-origin:50% 50%;gap:0!important}\n#workshopNewspaper .newspaper-page .bulletin-headline{margin:9px 0 6px}\n#workshopNewspaper .newspaper-page .bulletin-headline h2{font-size:clamp(23px,6vw,40px);white-space:normal!important;text-wrap:balance;line-height:1.02;overflow-wrap:anywhere}\n#workshopNewspaper .newspaper-page .bulletin-standfirst{font-size:clamp(14px,3.7vw,18px);margin-top:5px}\n#workshopNewspaper .newspaper-page .bulletin-masthead{padding-top:5px}\n#workshopNewspaper .newspaper-page .bulletin-name{margin:5px 0 6px}\n#workshopNewspaper .newspaper-page .bulletin-masthead,#workshopNewspaper .newspaper-page .bulletin-headline{flex-shrink:0}\n#workshopNewspaper .newspaper-running-head{display:flex;flex-shrink:0;justify-content:space-between;align-items:baseline;gap:8px;padding:0 0 6px;border-bottom:3px double var(--news-rule);margin-bottom:9px;font:700 14px/1.1 Georgia,serif;color:var(--news-ink)}\n#workshopNewspaper .newspaper-running-head small{font:700 9px/1.1 Georgia,serif;letter-spacing:.04em;text-transform:uppercase;color:var(--news-red);text-align:right}\n#workshopNewspaper .newspaper-page-body{flex:1;min-width:0;min-height:0;overflow:hidden}\n#workshopNewspaper .newspaper-combined-section{margin-top:14px;padding-top:10px;border-top:1px solid var(--news-rule)}\n#workshopNewspaper .newspaper-page-body h2.newspaper-section-title{margin:0 0 8px;font:900 clamp(23px,5.5vw,32px)/1.05 Georgia,serif;color:var(--news-ink);letter-spacing:-.03em}\n#workshopNewspaper .newspaper-page .elfington-key-updates{margin:0!important;padding:8px 10px!important}\n#workshopNewspaper .newspaper-page .elfington-key-updates h3{margin:4px 0 5px!important;font-size:clamp(18px,4.7vw,24px)!important}\n#workshopNewspaper .newspaper-page .elfington-key-updates ul{margin:5px 0!important;padding-left:16px!important}\n#workshopNewspaper .newspaper-page .elfington-key-updates li{margin:0 0 8px!important;font:400 clamp(13px,3.6vw,15px)/1.32 Georgia,serif!important;overflow-wrap:anywhere}\n#workshopNewspaper .newspaper-page .elfington-key-updates li:last-child{margin-bottom:0!important}\n#workshopNewspaper .newspaper-page .news-help-note{font:600 clamp(12px,3.3vw,14px)/1.3 Georgia,serif!important;margin:8px 0 0!important}\n#workshopNewspaper .newspaper-page .news-copy{overflow-wrap:anywhere;hyphens:auto}\n#workshopNewspaper .newspaper-page .news-copy.is-continued:first-letter{float:none;font:inherit;color:inherit;margin:0}\n#workshopNewspaper .newspaper-page .clubhouse-board-heading{margin:0!important;padding-top:6px}\n#workshopNewspaper .newspaper-page .clubhouse-board{overflow:hidden!important;min-height:0!important}\n#workshopNewspaper .newspaper-page .clubhouse-board table{width:100%!important;table-layout:fixed!important}\n#workshopNewspaper .newspaper-page .clubhouse-board th,#workshopNewspaper .newspaper-page .clubhouse-board td{overflow-wrap:anywhere;white-space:normal!important;padding:7px 4px!important}\n#workshopNewspaper .newspaper-page .clubhouse-board th:first-child{width:18%}\n#workshopNewspaper .newspaper-page .clubhouse-board th:last-child{width:26%}\n#workshopNewspaper .newspaper-page .clubhouse-board .avatar-name{min-width:0;max-width:100%;white-space:normal!important}\n#workshopNewspaper .newspaper-page .clubhouse-board .avatar-name>span:last-child{min-width:0;white-space:normal!important;overflow-wrap:anywhere}\n#workshopNewspaper .newspaper-controls{display:flex;flex:none;align-items:center;justify-content:center;gap:8px;background:linear-gradient(#775031,#4a2f1d);border-top:2px solid #392314;padding:5px max(9px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(9px,env(safe-area-inset-left));box-sizing:border-box}\n#workshopNewspaper .newspaper-controls button{min-width:0!important;min-height:44px!important;flex:1 1 0;max-width:124px;padding:5px 7px!important;margin:0!important;border:1px solid #a78b61!important;border-radius:3px!important;box-shadow:0 1px 2px #2a1a10!important;background:linear-gradient(#f6edd9,#e3d0ad)!important;color:#4b3524!important;font:700 clamp(12px,3.4vw,15px)/1.1 Georgia,serif!important;text-shadow:none!important;white-space:nowrap!important}\n#workshopNewspaper .newspaper-controls button:disabled{opacity:.42}\n#workshopNewspaper .newspaper-controls .newspaper-page-count{white-space:nowrap;font:700 12px/1.1 Georgia,serif;color:#fff4de;min-width:66px;text-align:center}\n@media(max-width:360px){#workshopNewspaper .newspaper-page .bulletin-name{font-size:25px} #workshopNewspaper .newspaper-page .bulletin-headline h2{font-size:23px}}\n@media(prefers-reduced-motion:reduce){#workshopNewspaper .newspaper-page{animation:none!important}}";document.head.append(pagerStyle); const editorialStyle=document.createElement("style");editorialStyle.textContent="\n#workshopNewspaper[data-page-mode=\"true\"] .noticeboard-scroll{padding:5px clamp(6px,2.2vw,24px) max(5px,env(safe-area-inset-bottom))}\n#workshopNewspaper[data-page-mode=\"true\"] .noticeboard-sheet{padding:2px 0 5px}\n#workshopNewspaper[data-page-mode=\"true\"] .newspaper-page.clubhouse-today{padding-bottom:56px!important;background:repeating-linear-gradient(0deg,#4e351403 0px,#4e351403 1px,transparent 1px,transparent 3px),radial-gradient(ellipse at 10% 4%,#fffdf1,#f3ead3 78%,#e4d4b6)!important}\n#workshopNewspaper .newspaper-page .bulletin-headline{margin:10px 0 9px;padding-bottom:7px;border-bottom:1px solid #8b7961}\n#workshopNewspaper .newspaper-page .bulletin-headline h2{font-size:clamp(26px,7.2vw,52px);letter-spacing:-.05em}\n#workshopNewspaper .newspaper-page .bulletin-standfirst{font-style:italic;font-weight:500;font-size:clamp(13px,3.6vw,18px)}\n#workshopNewspaper .newspaper-page .bulletin-edition{letter-spacing:.15em}\n#workshopNewspaper .newspaper-page .bulletin-name{letter-spacing:-.06em}\n#workshopNewspaper .newspaper-page .news-story{margin:0!important}\n#workshopNewspaper .newspaper-page .news-article{margin:0!important}\n#workshopNewspaper .newspaper-page .news-copy{font:400 clamp(14px,3.6vw,17px)/1.38 Georgia,'Times New Roman',serif;margin:0 0 8px!important;color:#322a20;text-align:justify;hyphens:auto}\n#workshopNewspaper .newspaper-page .news-copy.is-continued:first-letter,#workshopNewspaper .newspaper-page .editorial-paragraph:first-letter{float:none;font:inherit;margin:0;color:inherit}\n#workshopNewspaper .newspaper-page .news-copy.editorial-first:first-letter{float:left;font:900 38px/.85 Georgia,serif;color:#463226;margin:2px 5px 0 0}\n#workshopNewspaper .newspaper-page .editorial-article{margin:0;display:flow-root;min-width:0}\n#workshopNewspaper .newspaper-page .editorial-body{display:flow-root}\n#workshopNewspaper .newspaper-page .editorial-section{font:700 9px/1.1 Georgia,serif;text-transform:uppercase;letter-spacing:.14em;color:#8a292f;margin:0 0 4px;padding-bottom:4px;border-bottom:1px solid #a59475}\n#workshopNewspaper .newspaper-page .editorial-deck{font:italic 13px/1.3 Georgia,serif;color:#514430;margin:0 0 7px}\n#workshopNewspaper .newspaper-page .newspaper-section-title{font:900 clamp(22px,5.8vw,33px)/1.04 Georgia,serif;letter-spacing:-.045em;margin:0 0 5px!important;text-wrap:balance}\n#workshopNewspaper .newspaper-page .editorial-note{border-top:1px solid #a59475;padding-top:5px;font:italic 12px/1.35 Georgia,serif;margin:6px 0}\n#workshopNewspaper .newspaper-page .final-village-report{background:none!important;border:0!important;border-radius:0!important;padding:0!important;display:block!important;margin:0}\n#workshopNewspaper .newspaper-page .clubhouse-board{border:0!important;background:none!important;box-shadow:none!important}\n#workshopNewspaper .newspaper-page .clubhouse-board th{color:#392f22!important;background:transparent!important;border-top:2px solid #7f6b4f;font:700 11px/1.1 Georgia,serif!important}\n#workshopNewspaper .newspaper-page .clubhouse-board td{background:transparent!important;border-bottom:1px solid #9f8c6d73;font:600 13px/1.2 Georgia,serif!important}\n#workshopNewspaper .newspaper-page .clubhouse-board .avatar-name{font-family:Georgia,serif!important;color:#392f22}\n#workshopNewspaper .newspaper-page .clubhouse-board-heading{border-top:0!important;padding-top:0!important}\n#workshopNewspaper .newspaper-page .news-article .news-feature{width:36%;margin-top:2px}\n#workshopNewspaper .newspaper-page .news-article .news-illustration{filter:grayscale(.85) sepia(.25);box-shadow:none}\n#workshopNewspaper .newspaper-page .newspaper-running-head{font-size:15px;letter-spacing:-.02em}\n#workshopNewspaper .newspaper-controls{position:absolute;z-index:5;inset:auto 0 5px;height:49px;display:flex;justify-content:space-between;align-items:stretch;padding:0!important;gap:0;background:none!important;border:0!important;box-shadow:none!important;pointer-events:none}\n#workshopNewspaper .newspaper-controls button{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:flex-end;flex:none;max-width:none;min-width:44px!important;width:130px;min-height:44px!important;height:49px;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:#5b4933!important;font:italic 700 13px/1 Georgia,serif!important;text-shadow:none!important;padding:0 52px 0 0!important;pointer-events:auto;overflow:visible;white-space:nowrap!important}\n#workshopNewspaper .newspaper-controls button::after{content:\"\";position:absolute;right:0;bottom:0;width:49px;height:49px;clip-path:polygon(100% 0,100% 100%,0 100%,35% 91%,65% 63%,75% 28%);background:linear-gradient(135deg,#d6c298 4%,#a78c5d 34%,#fff9e5 49%,#e9d8b4 65%,#c3a778);filter:drop-shadow(-3px -2px 2px #67523570);border-radius:26% 0 0 0}\n#workshopNewspaper .newspaper-controls button::before{content:\"\";position:absolute;right:0;bottom:0;width:43px;height:43px;clip-path:polygon(100% 0,100% 100%,0 100%);background:linear-gradient(135deg,#f2e7cb 0%,#8c7550 98%);opacity:.55}\n#workshopNewspaper .newspaper-controls button:first-child{justify-content:flex-start;padding:0 0 0 51px!important}\n#workshopNewspaper .newspaper-controls button:first-child::after,#workshopNewspaper .newspaper-controls button:first-child::before{right:auto;left:0;transform:scaleX(-1)}\n#workshopNewspaper .newspaper-controls button:disabled{visibility:hidden}\n#workshopNewspaper .newspaper-controls button:focus-visible{outline:2px solid #8a292f!important;outline-offset:-4px}\n#workshopNewspaper .newspaper-controls .newspaper-page-count{position:absolute;clip-path:inset(50%);height:1px;width:1px;min-width:0;overflow:hidden}\n#workshopNewspaper .newspaper-page-folio{position:absolute;bottom:22px;left:50%;transform:translateX(-50%);font:italic 11px/1 Georgia,serif;color:#8c795d}\n#workshopNewspaper .newspaper-turn-leaf{position:absolute!important;inset:0;z-index:3;pointer-events:none;backface-visibility:visible;transform-style:preserve-3d;box-shadow:-10px 8px 14px #4d351b80!important}\n#workshopNewspaper .newspaper-turn-leaf::after{content:\"\";position:absolute;inset:0;background:linear-gradient(125deg,transparent 35%,#a28b6350 68%,#fff5cc99 88%,#52422960);pointer-events:none}\n@media(min-width:390px){#workshopNewspaper .newspaper-page .editorial-body{column-count:2;column-gap:15px;column-rule:1px solid #a5947560}#workshopNewspaper .newspaper-page .editorial-body .editorial-paragraph{font-size:clamp(13px,3.35vw,16px)}}\n@media(max-width:360px){#workshopNewspaper .newspaper-page .bulletin-headline h2{font-size:24px}#workshopNewspaper .newspaper-controls button{width:118px;font-size:12px!important}}\n";document.head.append(editorialStyle);const newsprintStyle=document.createElement("style");newsprintStyle.textContent="\n/* Printed newsprint: neutral stock, carbon ink, double rules and shared columns. */\n.elfington-world body.elf-w3.elf-frost-ui #workshopNewspaper[data-page-mode=\"true\"] .newspaper-page.clubhouse-today,\n#workshopNewspaper[data-page-mode=\"true\"] .newspaper-page.clubhouse-today{\n --news-ink:#242522;--news-rule:#565751;--news-red:#454641;\n background:radial-gradient(ellipse at 18% 12%,#f8f8f3 0%,#eeeee8 77%,#e2e3dc 100%)!important;\n color:#242522!important;border:1px solid #a4a49a!important;\n box-shadow:none!important;border-radius:0!important;padding:clamp(10px,2.5vw,20px)!important;padding-bottom:66px!important;\n position:relative;z-index:2;\n}\n#workshopNewspaper[data-page-mode=\"true\"] .noticeboard-sheet{padding:2px 0 6px}\n#workshopNewspaper .newspaper-stage{perspective:1000px;isolation:isolate;box-shadow:2px 4px 5px #271b1370}\n#workshopNewspaper .newspaper-page .bulletin-masthead{border-top:4px double #242522;padding-top:5px}\n#workshopNewspaper .newspaper-page .bulletin-edition{font:700 8px/1 Georgia,serif;letter-spacing:.16em;color:#31312e}\n#workshopNewspaper .newspaper-page .bulletin-name{font-family:\"Baskerville\",\"Times New Roman\",Georgia,serif!important;font-variant:small-caps;letter-spacing:-.065em!important;font-size:clamp(30px,9vw,66px)!important;font-weight:900!important;line-height:.96;margin:7px 0 6px;text-shadow:.35px .25px currentColor;white-space:nowrap}\n#workshopNewspaper .newspaper-page .bulletin-issue{font:700 10px/1.1 Georgia,serif;border-top:1px solid #4b4c46;border-bottom:3px double #4b4c46;color:#272824}\n#workshopNewspaper .newspaper-page .bulletin-headline{margin:9px 0 8px;border-bottom:2px solid #3d3e38;padding-bottom:6px}\n#workshopNewspaper .newspaper-page .bulletin-headline h2{font:900 clamp(27px,7.4vw,52px)/.93 Georgia,\"Times New Roman\",serif;letter-spacing:-.055em;color:#1d1e1b;text-align:center;text-wrap:balance}\n#workshopNewspaper .newspaper-page .bulletin-standfirst{font:600 italic clamp(13px,3.3vw,17px)/1.23 Georgia,serif;color:#34352f}\n#workshopNewspaper .newspaper-page .news-byline{font:700 9px/1.15 Georgia,serif;letter-spacing:.12em;color:#30312d;margin:0 0 6px}\n#workshopNewspaper .newspaper-page .news-copy{font:400 clamp(13px,3.5vw,16px)/1.31 Georgia,\"Times New Roman\",serif;color:#272824;text-align:justify;hyphens:auto;margin:0 0 7px!important}\n#workshopNewspaper .newspaper-page .news-copy:first-letter,#workshopNewspaper .newspaper-page .news-copy.editorial-first:first-letter{color:#252623}\n#workshopNewspaper .newspaper-page .editorial-section{color:#2f312c;letter-spacing:.14em;border-bottom:1px solid #595a52}\n#workshopNewspaper .newspaper-page .newspaper-section-title{font:900 clamp(23px,5.5vw,32px)/1 Georgia,serif;color:#242522;letter-spacing:-.045em;text-align:center}\n#workshopNewspaper .newspaper-page .editorial-deck{color:#44453e;font-size:13px}\n#workshopNewspaper .newspaper-page .newspaper-running-head{font:700 15px/1 Georgia,serif;border-bottom:3px double #363832;letter-spacing:-.02em}\n#workshopNewspaper .newspaper-page .newspaper-running-head small{color:#383932}\n#workshopNewspaper .newspaper-page .newspaper-combined-section{margin-top:10px;padding-top:8px;border-top:1px solid #4a4b45}\n#workshopNewspaper .newspaper-page .editorial-body{column-rule:1px solid #86877d}\n#workshopNewspaper .newspaper-page .news-story .news-article{display:contents}\n#workshopNewspaper .newspaper-page .news-feature.newsprint-photo{float:none;width:100%;max-width:none;margin:0 0 7px;break-inside:avoid;column-span:all}\n#workshopNewspaper .newspaper-page .newsprint-photo .news-illustration{height:auto;aspect-ratio:650/175;display:block;border:1px solid #71736b;position:relative;background:#cfcec5;filter:grayscale(1);overflow:hidden}\n#workshopNewspaper .newspaper-page .newsprint-photo .news-illustration::before{display:none}\n#workshopNewspaper .newspaper-page .newsprint-photo .news-illustration::after{content:\"\";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,#1114 .45px,transparent .9px) 0 0/2px 2px;mix-blend-mode:multiply;opacity:.35}\n#workshopNewspaper .newspaper-page .newsprint-photo img{display:block;width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(.93)}\n#workshopNewspaper .newspaper-page .newsprint-photo figcaption{font:italic 10px/1.1 Georgia,serif;color:#454641;border-bottom:1px solid #73746d;padding:3px 0}\n#workshopNewspaper .newspaper-page .clubhouse-board th,#workshopNewspaper .newspaper-page .clubhouse-board td{font-family:Georgia,serif!important;color:#292b25!important;border-color:#8f9087!important;background:transparent!important}\n.elfington-world body.elf-w3.elf-frost-ui #workshopNewspaper[data-page-mode=\"true\"] .newspaper-page .clubhouse-board th{background:#d9dad1!important;color:#242522!important}\n#workshopNewspaper .newspaper-page .clubhouse-board .avatar-name img{filter:grayscale(1)}\n#workshopNewspaper .newspaper-page .newspaper-page-folio{color:#55564e}\n#workshopNewspaper[data-page-mode=\"true\"] .newspaper-controls{position:absolute;inset:auto 0 6px;z-index:8;height:64px;pointer-events:none;background:none!important}\n#workshopNewspaper[data-page-mode=\"true\"] .newspaper-controls button{color:transparent!important;opacity:1!important;width:114px;height:64px;padding:0!important;pointer-events:auto}\n#workshopNewspaper[data-page-mode=\"true\"] .newspaper-controls button::before,#workshopNewspaper[data-page-mode=\"true\"] .newspaper-controls button::after{content:none!important;display:none!important}\n#workshopNewspaper[data-page-mode=\"true\"] .newspaper-controls button:disabled{visibility:hidden}\n#workshopNewspaper .newspaper-under-sheet{position:absolute;inset:0;z-index:1;border:1px solid #999a91;background:linear-gradient(120deg,#f6f6ef,#e1e2da);box-shadow:1px 2px 0 #a9aa9f,2px 4px 0 #eaebe5;pointer-events:none}\n#workshopNewspaper .newspaper-under-print{position:absolute;bottom:6px;right:7px;font:700 italic 12px/1 Georgia,serif;color:#31322e;letter-spacing:.015em;white-space:nowrap}\n#workshopNewspaper .newspaper-under-print.is-previous{right:auto;left:7px}\n#workshopNewspaper .newspaper-curl{position:absolute;bottom:0;width:113px;height:65px;z-index:4;pointer-events:none;overflow:visible}\n#workshopNewspaper .newspaper-curl.is-next{right:0}\n#workshopNewspaper .newspaper-curl.is-previous{left:0;transform:scaleX(-1)}\n#workshopNewspaper .newspaper-turn-leaf{z-index:7}\n#workshopNewspaper .newspaper-turn-leaf::after{background:linear-gradient(125deg,transparent 35%,#33332938 63%,#fff8 86%,#41423766)}\n@media(min-width:375px){\n #workshopNewspaper .newspaper-page .news-story{column-count:2;column-gap:13px;column-rule:1px solid #87887f}\n #workshopNewspaper .newspaper-page .news-story .news-byline{column-span:all}\n #workshopNewspaper .newspaper-page .editorial-body{column-count:2;column-gap:13px}\n #workshopNewspaper .newspaper-page .news-copy{font-size:clamp(13px,3.5vw,16px)}\n #workshopNewspaper .newspaper-page .editorial-body .editorial-paragraph{font-size:clamp(13px,3.5vw,16px)}\n}\n@media(max-width:360px){#workshopNewspaper .newspaper-page .bulletin-name{font-size:27px!important}#workshopNewspaper .newspaper-page .bulletin-headline h2{font-size:24px}}\n";document.head.append(newsprintStyle);const stableColumnStyle=document.createElement("style");stableColumnStyle.textContent="\n/* Safari can duplicate fragments with column-span under display:contents.\n   Use physical, non-fragmenting columns; the photo always reserves its own block. */\n#workshopNewspaper[data-page-mode=\"true\"]{height:min(100dvh,var(--newspaper-viewport-height,100dvh));max-height:min(100dvh,var(--newspaper-viewport-height,100dvh));-webkit-text-size-adjust:100%;text-size-adjust:100%}\n#workshopNewspaper[data-page-mode=\"true\"] .noticeboard-top{padding-top:max(6px,env(safe-area-inset-top))}\n#workshopNewspaper .newspaper-page .news-story,#workshopNewspaper .newspaper-page .editorial-body{column-count:auto!important;column-width:auto!important;column-rule:none!important;column-span:none!important;display:block!important}\n#workshopNewspaper .newspaper-page .news-story .news-article{display:block!important}\n#workshopNewspaper .newspaper-page .newspaper-columns{display:grid!important;grid-template-columns:minmax(0,1fr);align-items:start;gap:0;min-width:0;width:100%;column-count:auto!important;column-width:auto!important;column-rule:none!important}\n#workshopNewspaper .newspaper-page .newspaper-columns[data-count=\"2\"]{grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:13px;position:relative}\n#workshopNewspaper .newspaper-page .newspaper-columns[data-count=\"2\"]::before{content:\"\";position:absolute;inset:0 auto 0 50%;width:1px;background:#87887f;pointer-events:none}\n#workshopNewspaper .newspaper-page .newspaper-column{min-width:0;display:flow-root;overflow:visible;column-count:auto!important;column-width:auto!important}\n#workshopNewspaper .newspaper-page .newspaper-column .news-copy{max-width:100%;overflow-wrap:anywhere;word-break:normal;hyphens:auto;white-space:normal}\n#workshopNewspaper .newspaper-page .newsprint-photo{float:none!important;display:block!important;column-span:none!important}\n#workshopNewspaper .newspaper-page .newsprint-photo .news-illustration{display:block!important;position:relative!important;width:100%;height:0!important;aspect-ratio:auto!important;padding-top:26.923077%;overflow:hidden}\n#workshopNewspaper .newspaper-page .newsprint-photo .news-illustration img{position:absolute!important;inset:0;width:100%;height:100%;object-fit:cover}\n#workshopNewspaper .newspaper-page .newsprint-photo .news-illustration::after{inset:0}\n";document.head.append(stableColumnStyle);const stableUnderStyle=document.createElement("style");stableUnderStyle.textContent="\n#workshopNewspaper .newspaper-under-window{position:absolute;bottom:0;width:113px;height:65px;z-index:3;background:linear-gradient(120deg,#f6f6ef,#e1e2da);pointer-events:none;overflow:visible}\n#workshopNewspaper .newspaper-under-window.is-next{right:0;clip-path:path(\"M113 0 C94 12 52 44 0 65 H113 Z\")}\n#workshopNewspaper .newspaper-under-window.is-previous{left:0;clip-path:path(\"M0 0 C19 12 61 44 113 65 H0 Z\")}\n#workshopNewspaper .newspaper-under-window .newspaper-under-print{bottom:3px;right:4px;font:700 italic 12px/1 Georgia,serif;color:#252622;white-space:nowrap}\n#workshopNewspaper .newspaper-under-window .newspaper-under-print.is-previous{right:auto;left:4px}\n";document.head.append(stableUnderStyle);const physicalCornerStyle=document.createElement("style");physicalCornerStyle.textContent="\n#workshopNewspaper .newspaper-page .news-copy.is-continued:first-letter{float:none!important;font:inherit!important;font-size:inherit!important;margin:0!important;color:inherit!important}\n#workshopNewspaper .newspaper-physical-corner{position:absolute;bottom:6px;width:113px;height:65px;z-index:7;pointer-events:none;overflow:visible}\n#workshopNewspaper .newspaper-physical-corner.is-next{right:0}\n#workshopNewspaper .newspaper-physical-corner.is-previous{left:0}\n#workshopNewspaper .newspaper-physical-corner svg{display:block;width:113px;height:65px;overflow:visible}\n#workshopNewspaper[data-page-mode=\"true\"] .newspaper-controls button{appearance:none!important;-webkit-appearance:none!important;border-image:none!important;background-image:none!important;background:none!important;box-shadow:none!important}\n";document.head.append(physicalCornerStyle);const illustratedEdition=document.createElement("style");illustratedEdition.textContent="\n/* Editorial illustrations use the real application artwork. Sizes are reserved\n   before images load; each printed caption follows its figure, never overlaps text. */\n#workshopNewspaper .newspaper-page .newspaper-asset-figure{display:block!important;margin:7px 0 9px!important;padding:5px 0 0;border-top:1px solid #777970;break-inside:avoid;min-width:0}\n#workshopNewspaper .newspaper-page .newspaper-asset-figure figcaption{font:italic 11px/1.25 Georgia,serif;color:#3f413a;border-bottom:1px solid #777970;padding:5px 0 4px;text-align:left}\n#workshopNewspaper .newspaper-page .newspaper-asset-strip{display:flex;align-items:center;justify-content:space-evenly;gap:12px;width:100%;min-width:0}\n#workshopNewspaper .newspaper-page .newspaper-asset-item{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;gap:4px;flex:1}\n#workshopNewspaper .newspaper-page .newspaper-asset-item span{font:700 11px/1.12 Georgia,serif;letter-spacing:.035em;text-align:center;color:#30312d}\n#workshopNewspaper .newspaper-page .newspaper-currency-figure .newspaper-asset-item img{display:block;width:min(100%,110px);height:68px;object-fit:contain;filter:none!important}\n#workshopNewspaper .newspaper-page .newspaper-currency-figure .newspaper-asset-item:last-child img{width:68px;height:68px}\n#workshopNewspaper .newspaper-page .newspaper-currency-figure .newspaper-asset-strip{min-height:93px}\n#workshopNewspaper .newspaper-page .newspaper-arcade-figure .newspaper-asset-image{display:block;position:relative;height:clamp(136px,50vw,205px);background:radial-gradient(ellipse at center,#eeeeea,#dedfd7);border:1px solid #9a9b90;overflow:hidden}\n#workshopNewspaper .newspaper-page .newspaper-arcade-figure img{display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:saturate(.85)}\n#workshopNewspaper .newspaper-page .newspaper-trophy-figure .newspaper-asset-strip{min-height:130px;gap:7px}\n#workshopNewspaper .newspaper-page .newspaper-trophy-figure img{display:block;height:110px;width:73px;object-fit:contain}\n@media(max-width:360px){#workshopNewspaper .newspaper-page .newspaper-trophy-figure img{height:86px;width:58px}#workshopNewspaper .newspaper-page .newspaper-trophy-figure .newspaper-asset-strip{min-height:106px}#workshopNewspaper .newspaper-page .newspaper-arcade-figure .newspaper-asset-image{height:145px}#workshopNewspaper .newspaper-page .newspaper-currency-figure .newspaper-asset-item img{height:56px}#workshopNewspaper .newspaper-page .newspaper-currency-figure .newspaper-asset-strip{min-height:78px}}\n";document.head.append(illustratedEdition);const wardrobeEditorial=document.createElement("style");wardrobeEditorial.textContent="\n#workshopNewspaper .newspaper-page .newspaper-wardrobe-figure .newspaper-asset-strip{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px 12px;min-height:173px}\n#workshopNewspaper .newspaper-page .newspaper-wardrobe-figure img{display:block;width:100%;max-width:112px;height:72px;object-fit:contain;filter:none!important}\n#workshopNewspaper .newspaper-page .newspaper-wardrobe-figure .newspaper-asset-item{min-height:82px}\n@media(min-width:600px){#workshopNewspaper .newspaper-page .newspaper-wardrobe-figure .newspaper-asset-strip{grid-template-columns:repeat(4,minmax(0,1fr));min-height:94px}}\n@media(max-width:360px){#workshopNewspaper .newspaper-page .newspaper-wardrobe-figure img{height:60px}#workshopNewspaper .newspaper-page .newspaper-wardrobe-figure .newspaper-asset-item{min-height:72px}#workshopNewspaper .newspaper-page .newspaper-wardrobe-figure .newspaper-asset-strip{min-height:150px}}\n";document.head.append(wardrobeEditorial);
 const compactEditorial=document.createElement("style");compactEditorial.textContent="\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page.clubhouse-today{padding:9px 10px 46px!important}\n#workshopNewspaper[data-compact-paper=\"true\"] .noticeboard-scroll{padding:3px 4px max(3px,env(safe-area-inset-bottom))}\n#workshopNewspaper[data-compact-paper=\"true\"] .noticeboard-sheet{padding:0 0 3px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .bulletin-masthead{padding-top:3px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .bulletin-name{margin:3px 0 4px;font-size:clamp(25px,8.4vw,35px)!important}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .bulletin-issue{padding:3px 0;font-size:9px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .bulletin-headline{margin:5px 0 5px;padding-bottom:4px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .bulletin-headline h2{font-size:clamp(23px,6.7vw,28px);line-height:1}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .bulletin-standfirst{font-size:13px;line-height:1.18;margin-top:3px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-running-head{margin-bottom:5px;padding-bottom:4px;font-size:13px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-section-title{font-size:clamp(21px,5.7vw,24px)!important;line-height:1.03;margin-bottom:4px!important}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .editorial-section{font-size:8px;margin-bottom:3px;padding-bottom:3px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .editorial-deck{font-size:12px;line-height:1.2;margin-bottom:4px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .news-copy,#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .editorial-body .editorial-paragraph{font-size:13px!important;line-height:1.25;margin-bottom:5px!important}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .news-copy.editorial-first:first-letter{font-size:31px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .news-byline{font-size:8px;margin-bottom:4px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newsprint-photo .news-illustration{padding-top:22%!important}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-asset-figure{margin:4px 0 5px!important;padding-top:3px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-asset-figure figcaption{font-size:10px;line-height:1.15;padding:3px 0}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-asset-strip{gap:5px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-asset-item{gap:2px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-asset-item span{font-size:10px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-currency-figure .newspaper-asset-strip{min-height:61px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-currency-figure .newspaper-asset-item img{height:44px;width:80px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-currency-figure .newspaper-asset-item:last-child img{width:44px;height:44px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-arcade-figure .newspaper-asset-image{height:clamp(105px,35vw,135px)}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-trophy-figure .newspaper-asset-strip{min-height:81px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-trophy-figure img{height:65px;width:44px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-wardrobe-figure .newspaper-asset-strip{min-height:116px;gap:4px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-wardrobe-figure img{height:43px;max-width:90px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-wardrobe-figure .newspaper-asset-item{min-height:55px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .newspaper-combined-section{margin-top:7px;padding-top:6px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-physical-corner,#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-curl{width:94px;height:54px;bottom:3px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-physical-corner svg,#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-curl svg{width:100%;height:100%}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-controls button{height:54px;min-height:54px!important;width:94px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-controls{bottom:3px;height:54px}\n#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .clubhouse-board th,#workshopNewspaper[data-compact-paper=\"true\"] .newspaper-page .clubhouse-board td{padding:4px 3px!important}\n";document.head.append(compactEditorial);const viewportEditorial=document.createElement("style");viewportEditorial.textContent='#workshopNewspaper[data-page-mode="true"] .noticeboard-top{padding-top:max(6px,var(--newspaper-safe-top,env(safe-area-inset-top)))}#workshopNewspaper[data-page-mode="true"] .noticeboard-scroll{padding-bottom:max(5px,var(--newspaper-safe-bottom,env(safe-area-inset-bottom)))}#workshopNewspaper[data-compact-paper="true"] .noticeboard-scroll{padding-bottom:max(3px,var(--newspaper-safe-bottom,env(safe-area-inset-bottom)))}';document.head.append(viewportEditorial);const roomyEditorial=document.createElement("style");roomyEditorial.textContent='#workshopNewspaper .newspaper-page.newspaper-roomier-print .newspaper-column .news-copy{font-size:14.5px!important;line-height:1.34!important}#workshopNewspaper[data-compact-paper="true"] .newspaper-page.newspaper-roomier-print .newspaper-column .news-copy{font-size:14px!important;line-height:1.32!important}#workshopNewspaper .newspaper-page.newspaper-roomier-art .newspaper-arcade-figure .newspaper-asset-image{height:clamp(160px,54vw,225px)}#workshopNewspaper[data-compact-paper="true"] .newspaper-page.newspaper-roomier-art .newspaper-arcade-figure .newspaper-asset-image{height:clamp(125px,42vw,170px)}#workshopNewspaper .newspaper-page.newspaper-roomier-art .newspaper-trophy-figure img{height:122px;width:80px}#workshopNewspaper[data-compact-paper="true"] .newspaper-page.newspaper-roomier-art .newspaper-trophy-figure img{height:82px;width:56px}#workshopNewspaper .newspaper-page.newspaper-roomier-art .newspaper-wardrobe-figure img{height:82px}#workshopNewspaper[data-compact-paper="true"] .newspaper-page.newspaper-roomier-art .newspaper-wardrobe-figure img{height:55px}#workshopNewspaper[data-compact-paper="true"] .newspaper-page.newspaper-roomier-art .newspaper-currency-figure .newspaper-asset-item img{height:54px}#workshopNewspaper[data-compact-paper="true"] .newspaper-page.newspaper-roomier-art .newspaper-currency-figure .newspaper-asset-item:last-child img{height:54px;width:54px}';document.head.append(roomyEditorial);const tightEditorial=document.createElement("style");tightEditorial.textContent='#workshopNewspaper[data-tight-paper="true"] .newspaper-page.clubhouse-today{padding-top:8px!important;padding-bottom:45px!important}#workshopNewspaper[data-tight-paper="true"] .newspaper-page .newspaper-section-title{font-size:20px!important;line-height:1.04}#workshopNewspaper[data-tight-paper="true"] .newspaper-page .newspaper-running-head{font-size:12px;margin-bottom:4px}#workshopNewspaper[data-tight-paper="true"] .newspaper-page .editorial-deck{font-size:12px;line-height:1.16}#workshopNewspaper[data-tight-paper="true"] .newspaper-page .newsprint-photo .news-illustration{padding-top:21%!important}#workshopNewspaper[data-tight-paper="true"] .newspaper-page .newspaper-arcade-figure .newspaper-asset-image{height:104px}#workshopNewspaper[data-tight-paper="true"] .newspaper-page .newspaper-trophy-figure img{height:60px;width:40px}#workshopNewspaper[data-tight-paper="true"] .newspaper-page .newspaper-trophy-figure .newspaper-asset-strip{min-height:75px}#workshopNewspaper[data-tight-paper="true"] .newspaper-page .newspaper-wardrobe-figure img{height:40px}#workshopNewspaper[data-tight-paper="true"] .newspaper-page .newspaper-wardrobe-figure .newspaper-asset-item{min-height:51px}#workshopNewspaper[data-tight-paper="true"] .newspaper-page .newspaper-wardrobe-figure .newspaper-asset-strip{min-height:108px}';document.head.append(tightEditorial);
 const stage=document.createElement("div");stage.className="newspaper-stage";stage.hidden=true;sheet.append(stage);
 const controls=document.createElement("nav");controls.className="newspaper-controls";controls.setAttribute("aria-label","Newspaper pages");controls.hidden=true;
 const previous=document.createElement("button"),next=document.createElement("button"),pageCount=document.createElement("span");
 previous.type=next.type="button";previous.textContent="Previous";next.textContent="Turn Page";previous.setAttribute("aria-label","Previous page");next.setAttribute("aria-label","Next page");pageCount.className="newspaper-page-count";pageCount.setAttribute("aria-live","polite");controls.append(previous,pageCount,next);sheet.append(controls);
 paper.classList.add("newspaper-source");
 let pages=[],pageIndex=0,pageFrame=0,compactPaper=false,tightPaper=false;
 const clone=n=>{const c=n.cloneNode(true);[c,...c.querySelectorAll("*")].forEach(x=>{x.removeAttribute("id");x.removeAttribute("aria-labelledby");x.removeAttribute("aria-describedby")});return c};
 const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n};
 // Keep the single source of each paragraph detached from the rendered columns.
 // Browser fragmentation is deliberately disabled; each word appears in one leaf only.
 // Dated January editions use the same physical paper, page turns and archive.
 // All activity claims originate from the authenticated read-only issue RPC.
 const januaryCss=el("link");januaryCss.rel="stylesheet";januaryCss.href="./assets/elfington/january-times.css";document.head.append(januaryCss);
 const issuePicker=el("div","january-issue-picker");issuePicker.hidden=true;const issueLabel=el("label","","Newspaper edition"),issueSelect=el("select");issueSelect.id="elfingtonTimesEdition";issueLabel.htmlFor=issueSelect.id;issueSelect.setAttribute("aria-label","Newspaper edition");issuePicker.append(issueLabel,issueSelect);top.insertBefore(issuePicker,back);
 let januaryEdition=null,januaryData=null,januaryRequest=0,januaryLoading=false,januaryError=false;
 const januaryAvailable=()=>elfingtonWorldActive()&&(isolatedFinalPreview||Date.now()>=Date.parse("2027-01-01T00:00:00Z"));
 const issueDate=d=>/^2027-01-\d{2}$/.test(String(d||""));
 const dateText=(d,short=false)=>{if(!d)return "";const t=Date.parse(String(d).slice(0,10)+"T12:00:00Z");return Number.isFinite(t)?new Intl.DateTimeFormat("en-GB",{day:"numeric",month:short?"short":"long",year:short?undefined:"numeric",timeZone:"UTC"}).format(t):""};
 const issueKind=x=>x?.kind==="opening"?"Opening edition":x?.kind==="midweek"?"Midweek edition":"Weekly edition";
 const number=n=>typeof n==="number"&&Number.isFinite(n)&&n>=0?Math.round(n):null;
 const plural=(n,a,b=a+"s")=>n+" "+(n===1?a:b);
 function issueOptions(){
  issuePicker.hidden=!januaryAvailable();issueSelect.replaceChildren();
  const list=Array.isArray(januaryData?.issues)?januaryData.issues.filter(x=>issueDate(x.date)):[];
  for(const item of list.slice().sort((a,b)=>b.date.localeCompare(a.date))){const option=el("option","",dateText(item.date,true)+" · "+(innerWidth<=374?issueKind(item).replace(" edition",""):issueKind(item)));option.value=item.date;issueSelect.append(option);}
  if(!list.length){const placeholder=el("option","",januaryLoading?"Loading January…":"January edition");placeholder.value="pending";issueSelect.append(placeholder);}
  const archive=el("option","","25 Dec · Christmas special");archive.value="archive";issueSelect.append(archive);
  issueSelect.value=januaryEdition||"pending";if(issueSelect.selectedIndex<0)issueSelect.selectedIndex=0;
 }
 function selectJanuaryIssue(value){januaryEdition=value;pageIndex=0;clearTurn();if(value==="archive"){delete dialog.dataset.januaryIssue;buildPages(true);}else buildJanuaryPages(true);issueOptions();}
 issueSelect.onchange=()=>selectJanuaryIssue(issueSelect.value);
 async function fetchJanuaryIssues(){
  if(!januaryAvailable())return;const id=state.session?.user?.id,serial=++januaryRequest;if(!id)return;
  januaryLoading=true;januaryError=false;januaryData=null;januaryEdition="pending";issueOptions();buildJanuaryPages(true);
  try{
   const data=await api("rpc/elf_january_times",{method:"POST",body:{},expectedOwner:id});
   if(serial!==januaryRequest||!dialog.open||!winterCurrent(id))return;
   if(!data||typeof data.enabled!=="boolean"||!Array.isArray(data.issues))throw Error("Edition unavailable");
   januaryData=data;const issues=data.issues.filter(x=>issueDate(x.date)),current=issues.find(x=>x.current===true)||issues.find(x=>x.date===data.current_issue?.date||x.date===data.current_issue)||issues.slice().sort((a,b)=>b.date.localeCompare(a.date))[0];
   if(januaryEdition!=="archive")januaryEdition=current?.date||"pending";
  }catch(_){if(serial!==januaryRequest)return;januaryError=true;}
  finally{if(serial===januaryRequest&&dialog.open){januaryLoading=false;issueOptions();if(januaryEdition!=="archive")buildJanuaryPages(true);}}
 }
 const columnModels=new WeakMap(),columnVersions=new WeakMap();
 function columnGroup(parent,cls=""){
  const group=el("div","newspaper-columns"+(cls?" "+cls:"")),source=document.createDocumentFragment();columnModels.set(group,source);parent.append(group);return source;
 }
 function flowColumnGroup(group){
  const source=columnModels.get(group);if(!source)return;
  const models=[...source.children],width=Math.floor(group.getBoundingClientRect().width),count=width>=300?2:1;
  const version=JSON.stringify([width,count,group.closest(".newspaper-page")?.classList.contains("newspaper-roomier-print"),models.map(x=>[x.className,x.textContent,x.dataset.updateKey||"",x.dataset.championshipCopy??null])]);
  if(columnVersions.get(group)===version)return;
  columnVersions.set(group,version);group.dataset.count=String(count);
  const left=el("div","newspaper-column"),right=count===2?el("div","newspaper-column"):null;group.replaceChildren(left);if(right)group.append(right);
  if(!right){left.append(...models.map(clone));return;}
  // Keep the short Arcade and wardrobe news items as two complete editorial paragraphs.
  // At this width both paragraphs fit independently; do not strand a few
  // words of the original lead at the top of the neighbouring column.
  if(models.length===2&&((models[0].dataset.updateKey==="arcade"&&models[1].textContent.startsWith("The Arcade building stands"))||(models[0].dataset.updateKey==="wardrobe"&&models[1].textContent.startsWith("The waist-length jackets")))){
   left.append(clone(models[0]));right.append(clone(models[1]));return;
  }
  left.append(...models.map(clone));const total=left.getBoundingClientRect().height;left.replaceChildren();
  const target=Math.ceil(total/2)+4;let useRight=false;
  for(const model of models){
   if(useRight){right.append(clone(model));continue;}
   const complete=clone(model);left.append(complete);
   if(left.getBoundingClientRect().height<=target)continue;
   complete.remove();const words=model.textContent.match(/\S+\s*/g)||[];
   const partial=clone(model);left.append(partial);let lo=1,hi=words.length,best=0;
   while(lo<=hi){const mid=(lo+hi)>>1;partial.textContent=words.slice(0,mid).join("").trim();if(left.getBoundingClientRect().height<=target){best=mid;lo=mid+1}else hi=mid-1;}
   if(best){partial.textContent=words.slice(0,best).join("").trim();if(best===words.length)continue;}else partial.remove();
   const rest=clone(model);if(rest.classList.contains("is-continued"))rest.classList.remove("editorial-first");rest.textContent=words.slice(best).join("").trim();if(best){rest.classList.remove("editorial-first");rest.classList.add("is-continued");}if(rest.textContent)right.append(rest);useRight=true;
  }
 }
 function flowPage(p){p.querySelectorAll(".newspaper-columns").forEach(flowColumnGroup);}
 function makePage(section,front=false){
  const p=el("article","clubhouse-today newspaper-page");p.dataset.section=section;
  if(front){p.append(clone(paper.querySelector(".bulletin-masthead")),clone(paper.querySelector(".bulletin-headline")));p.querySelector(".bulletin-headline h2").style.removeProperty("font-size");}
  else{const running=el("div","newspaper-running-head");running.append(el("span","","The Elfington Times"),el("small","","25 December 2026"));p.append(running);}
  const body=el("div","newspaper-page-body");p.append(body);p.append(el("span","newspaper-page-folio"));pages.push(p);stage.replaceChildren(p);return {p,body};
 }
 function fits({p,body}){
  flowPage(p);if(body.scrollHeight>body.clientHeight+1||p.scrollHeight>p.clientHeight+1||body.scrollWidth>body.clientWidth+1)return false;
  // WebKit's scrollHeight can round text/drop-cap overflow. Measure actual
  // rendered glyph line rectangles and reserved illustration frames as well.
  const limit=body.getBoundingClientRect().bottom+1;
  for(const el of body.querySelectorAll(".newspaper-columns,.newspaper-asset-figure,.newsprint-photo"))if(el.getBoundingClientRect().bottom>limit)return false;
  for(const paragraph of body.querySelectorAll(".newspaper-column p")){if(!paragraph.textContent.trim())continue;const range=document.createRange();range.selectNodeContents(paragraph);for(const r of range.getClientRects())if(r.bottom>limit)return false;}
  return true;
 }
 let turnAnimation=null,turnDeadline=0,turnTimer=0,turnLeaf=null;
 function clearTurn(){clearTimeout(turnTimer);turnTimer=0;turnDeadline=0;const animation=turnAnimation;turnAnimation=null;if(animation)animation.cancel();turnLeaf?.remove();turnLeaf=null;}
 let curlWidth=113,curlHeight=65;
 function outline(w,h,left=0,right=0,leftHeight=0,rightHeight=0){
  left=Math.min(left,w-right);const lx=left,rx=w-right,lh=h-leftHeight,rh=h-rightHeight;
  return "path('M 0 0 H "+w+" V "+rh+" C "+(w-right*.17)+" "+(rh+rightHeight*.18)+" "+(w-right*.54)+" "+(rh+rightHeight*.68)+" "+rx+" "+h+" H "+lx+" C "+(left*.54)+" "+(lh+leftHeight*.68)+" "+(left*.17)+" "+(lh+leftHeight*.18)+" 0 "+lh+" Z')";
 }
 function curledReverse(side){
  const d=document.createElement("div");d.className="newspaper-curl is-"+side;d.setAttribute("aria-hidden","true");
  const id="paper-"+side+"-"+Math.random().toString(36).slice(2,8);
  d.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="113" height="65" viewBox="0 0 113 65" aria-hidden="true"><defs><linearGradient id="'+id+'a" x1="0" y1="1" x2=".72" y2="0"><stop stop-color="#686a61"/><stop offset=".22" stop-color="#d7d8d0"/><stop offset=".41" stop-color="#fcfcf8"/><stop offset=".61" stop-color="#e8e9e2"/><stop offset=".83" stop-color="#a6a79f"/><stop offset="1" stop-color="#f3f4ee"/></linearGradient><linearGradient id="'+id+'b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#252720" stop-opacity=".45"/><stop offset="1" stop-color="#55574e" stop-opacity="0"/></linearGradient><filter id="'+id+'s" x="-30%" y="-40%" width="180%" height="170%"><feGaussianBlur stdDeviation="2.7"/></filter></defs><path d="M113 0 C94 12 52 44 0 65 C27 43 42 13 51 7 C80 15 100 8 113 0Z" fill="#23251f" opacity=".46" filter="url(#'+id+'s)" transform="translate(1 2.8)"/><path d="M113 0 C94 12 52 44 0 65 C27 43 42 13 51 7 C80 15 100 8 113 0Z" fill="url(#'+id+'a)" stroke="#989a90" stroke-width=".45"/><path d="M51 7 Q42 29 12 57 Q40 34 57 14 Q83 20 113 0 Q79 16 51 7Z" fill="url(#'+id+'b)" opacity=".35"/><path d="M113 0 C94 12 52 44 0 65" fill="none" stroke="#fff" stroke-opacity=".72" stroke-width=".8"/></svg>';
  return d;
 }
 function physicalCorner(side){
  const d=el("div","newspaper-physical-corner is-"+side);d.setAttribute("aria-hidden","true");
  const id="paper-visible-"+side+"-"+Math.random().toString(36).slice(2,8),previous=side==="previous";
  const mirror=previous?' transform="translate(113 0) scale(-1 1)"':'';
  d.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="113" height="65" viewBox="0 0 113 65"><defs><linearGradient id="'+id+'paper" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f9f9f4"/><stop offset="1" stop-color="#dfe0d8"/></linearGradient><linearGradient id="'+id+'reverse" x1="0" y1="1" x2=".72" y2="0"><stop stop-color="#686a61"/><stop offset=".22" stop-color="#d7d8d0"/><stop offset=".41" stop-color="#fcfcf8"/><stop offset=".61" stop-color="#e8e9e2"/><stop offset=".83" stop-color="#a6a79f"/><stop offset="1" stop-color="#f3f4ee"/></linearGradient><filter id="'+id+'shadow" x="-30%" y="-40%" width="180%" height="170%"><feGaussianBlur stdDeviation="2.7"/></filter></defs><g'+mirror+'><path class="newspaper-under-reveal" d="M113 0 C94 12 52 44 0 65 H113Z" fill="url(#'+id+'paper)"/></g><text class="newspaper-print-label" x="'+(previous?4:109)+'" y="60" text-anchor="'+(previous?'start':'end')+'" font-family="Georgia,Times New Roman,serif" font-size="12" font-style="italic" font-weight="700" fill="#252622">'+(previous?'Previous':'Turn Page')+'</text><g'+mirror+'><path d="M113 0 C94 12 52 44 0 65 C27 43 42 13 51 7 C80 15 100 8 113 0Z" fill="#252720" opacity=".46" filter="url(#'+id+'shadow)" transform="translate(1 2.8)"/><path d="M113 0 C94 12 52 44 0 65 C27 43 42 13 51 7 C80 15 100 8 113 0Z" fill="url(#'+id+'reverse)" stroke="#989a90" stroke-width=".45"/><path d="M113 0 C94 12 52 44 0 65" fill="none" stroke="#fff" stroke-opacity=".72" stroke-width=".8"/></g></svg>';
  sheet.append(d);
 }
 function updatePage(direction=0){
  if(!pages.length)return;
  if(turnAnimation)clearTurn();
  const outgoing=stage.querySelector(".newspaper-page:not(.newspaper-turn-leaf)");
  pageIndex=Math.max(0,Math.min(pages.length-1,pageIndex));const p=pages[pageIndex];
  previous.disabled=pageIndex===0;next.disabled=pageIndex===pages.length-1;pageCount.textContent="Page "+(pageIndex+1)+" of "+pages.length;
  const under=el("div","newspaper-under-sheet");under.setAttribute("aria-hidden","true");
  // The revealed corner is the exposed portion of the paper beneath. Draw it
  // separately with the identical curved boundary, so WebKit composites it on
  // every turn; the opaque top sheet still has the actual matching cut-out.
  stage.replaceChildren(under,p);flowPage(p);
  const size=p.getBoundingClientRect(),w=Math.round(size.width),h=Math.round(size.height),left=previous.disabled?0:curlWidth,right=next.disabled?0:curlWidth;
  p.style.clipPath=outline(w,h,left,right,left?curlHeight:0,right?curlHeight:0);
  p.dataset.curlLeft=String(!!left);p.dataset.curlRight=String(!!right);
  sheet.querySelectorAll(".newspaper-physical-corner").forEach(x=>x.remove());if(left)physicalCorner("previous");if(right)physicalCorner("next");
  p.setAttribute("aria-label","Newspaper page "+(pageIndex+1)+" of "+pages.length);p.querySelector(".newspaper-page-folio").textContent=String(pageIndex+1);
  if(direction&&outgoing&&outgoing!==p&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&outgoing.animate){
   const leaf=clone(outgoing);leaf.classList.add("newspaper-turn-leaf");leaf.setAttribute("aria-hidden","true");stage.append(leaf);
   const forward=direction>0;leaf.style.transformOrigin=forward?"left center":"right center";
   const initialL=outgoing.dataset.curlLeft==="true"?curlWidth:0,initialR=outgoing.dataset.curlRight==="true"?curlWidth:0;
   const shape=amount=>{const cw=Math.min(w,Math.round(Math.max(curlWidth,w*amount))),ch=Math.min(h,Math.round(Math.max(curlHeight,h*amount)));return forward?outline(w,h,Math.min(initialL,w-cw),cw,initialL?curlHeight:0,ch):outline(w,h,cw,Math.min(initialR,w-cw),ch,initialR?curlHeight:0);};
   leaf.append(curledReverse(forward?"next":"previous"));
   turnAnimation=leaf.animate([{clipPath:outline(w,h,initialL,initialR,initialL?curlHeight:0,initialR?curlHeight:0),transform:"rotateY(0deg)",opacity:1},{clipPath:shape(.44),transform:"rotateY("+(-direction*17)+"deg) skewY("+direction*2+"deg)",opacity:1,offset:.30},{clipPath:shape(.78),transform:"rotateY("+(-direction*52)+"deg) skewY("+direction*4+"deg)",opacity:.98,offset:.70},{clipPath:shape(.995),transform:"rotateY("+(-direction*83)+"deg)",opacity:.4}],{duration:570,easing:"cubic-bezier(.31,.03,.28,1)",fill:"forwards"});
   const animation=turnAnimation;turnLeaf=leaf;turnDeadline=performance.now()+610;turnTimer=setTimeout(()=>{if(turnAnimation===animation)clearTurn();},620);animation.finished.then(()=>{if(turnAnimation===animation){clearTimeout(turnTimer);turnTimer=0;turnAnimation=null;turnDeadline=0;turnLeaf=null;}leaf.remove();},()=>leaf.remove());
  }
 }
 function changePage(direction){const i=pageIndex+direction;if(turnAnimation&&performance.now()>=turnDeadline)clearTurn();if(i<0||i>=pages.length||turnAnimation)return;pageIndex=i;updatePage(direction);}
 previous.onclick=()=>changePage(-1);next.onclick=()=>changePage(1);
 document.addEventListener("keydown",e=>{if(!dialog.open||dialog.dataset.pageMode!=="true")return;if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();changePage(e.key==="ArrowLeft"?-1:1)}});
 let swipe=null;
 stage.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"||e.pointerType==="pen")swipe={x:e.clientX,y:e.clientY,id:e.pointerId}});
 stage.addEventListener("pointerup",e=>{if(!swipe||swipe.id!==e.pointerId)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)changePage(dx<0?1:-1)});
 stage.addEventListener("pointercancel",()=>swipe=null);
 function buildJanuaryPages(reset=false){
  if(!dialog.open)return;
  dialog.dataset.januaryIssue="true";dialog.dataset.pageMode="true";paper.setAttribute("aria-hidden","true");stage.hidden=controls.hidden=false;scroll.scrollTop=0;
  const oldSection=pages[pageIndex]?.dataset.section;pages=[];stage.replaceChildren();
  const paperHeight=stage.getBoundingClientRect().height||sheet.getBoundingClientRect().height;compactPaper=innerWidth<=374||(window.visualViewport?.height||innerHeight)<=720||paperHeight<650;tightPaper=paperHeight<540;compactPaper=compactPaper||tightPaper;
  dialog.dataset.compactPaper=String(compactPaper);dialog.dataset.tightPaper=String(tightPaper);dialog.dataset.measuredPaperHeight=String(Math.round(paperHeight));curlWidth=compactPaper?94:113;curlHeight=compactPaper?54:65;
  const issue=(januaryData?.issues||[]).find(x=>x.date===januaryEdition);
  function janPage(section,front=false){
   const p=el("article","clubhouse-today newspaper-page january-times-page");p.dataset.section=section;
   if(front){const mast=el("header","bulletin-masthead"),ed=el("div","bulletin-edition"),issueRow=el("div","bulletin-issue");ed.append(el("span","","Village news"),el("span","",issue?issueKind(issue):"January edition"));issueRow.append(el("span","",issue?dateText(issue.date):"January 2027"),el("span","","Elfington"));mast.append(ed,el("div","bulletin-name","The Elfington Times"),issueRow);p.append(mast);}
   else{const running=el("div","newspaper-running-head");running.append(el("span","","The Elfington Times"),el("small","",issue?dateText(issue.date):"January 2027"));p.append(running);}
   const body=el("div","newspaper-page-body");p.append(body,el("span","newspaper-page-folio"));pages.push(p);stage.replaceChildren(p);return {p,body};
  }
  const figure=(src,alt,caption)=>{const f=el("figure","january-figure"),img=el("img");img.src=src;img.alt=alt;img.width=400;img.height=180;f.append(img,el("figcaption","",caption));return f;};
  const para=t=>el("p","news-copy",t);
  const stories=[];
  function article(section,kicker,heading,blocks,front=false){
   const story=el("section","january-story"+(front?" january-feature":""));story.dataset.section=section;story.append(el("div","editorial-section",kicker),el("h2","newspaper-section-title",heading));
   if(front){
    const byline=blocks.find(x=>x.matches?.(".january-byline"));if(byline)story.append(byline);
    const layout=el("div","january-feature-layout"),copy=el("div","january-feature-copy"),photo=blocks.find(x=>x.matches?.("figure"));if(photo)layout.append(photo);
    for(const b of blocks)if(b!==byline&&b!==photo)copy.append(b);layout.append(copy);story.append(layout);
   }else story.append(...blocks);
   stories.push(story);return story;
  }
  function layOut(){
   // Compose two intentional editorial leaves, rather than greedily placing
   // short articles into narrow columns and leaving half a sheet blank.
   const front=janPage(stories[0]?.dataset.section||"front",true);
   const books=stories.splice(0),lead=books.shift();if(lead)front.body.append(lead);
   const briefs=books.filter(x=>x.dataset.section==="cottage"||x.dataset.section==="village-brief");
   front.body.append(...briefs);
   function measure(page){const box=page.body.getBoundingClientRect();return Math.max(0,...[...page.body.children].map(x=>x.getBoundingClientRect().bottom-box.top));}
   function tune(page){
    // Find the largest comfortable print size that leaves room for every
    // whole word, then devote the remaining room to the genuine print photo.
    let scale=compactPaper?1:1.17;const min=compactPaper?.83:.9;
    page.p.style.setProperty("--jan-photo-extra","0px");page.p.style.setProperty("--jan-scale",scale);
    while(!fits(page)&&scale>min){scale=Math.max(min,scale-.04);page.p.style.setProperty("--jan-scale",scale);}
    if(!fits(page))return false;
    const figure=page.body.querySelector(".january-figure img");
    if(figure){const spare=Math.max(0,page.body.clientHeight-measure(page)-3);page.p.style.setProperty("--jan-photo-extra",Math.round(spare)+"px");}
    if(!fits(page))page.p.style.setProperty("--jan-photo-extra","0px");
    return fits(page);
   }
   if(!tune(front)&&briefs.length){for(const brief of briefs)brief.remove();tune(front);}
   const remaining=books.filter(x=>!front.body.contains(x));
   if(remaining.length){
    let page=janPage(remaining[0].dataset.section);for(const story of remaining){page.body.append(story);if(!tune(page)){story.remove();if(!page.body.children.length){page.body.append(story);tune(page);}else{tune(page);page=janPage(story.dataset.section);page.body.append(story);}}}
    tune(page);
   }
  }
  if(!issue){
   article("loading","From the noticeboard",januaryLoading?"The presses are rolling":januaryError?"The Times is taking a moment":"No January edition just yet",[para(januaryLoading?"We’re fetching the latest verified village news.":januaryError?"The latest edition couldn’t be loaded. Close and reopen the noticeboard to try again.":"There is no published January edition available. The Christmas special is still in the edition archive.")],true);
   layOut();pageIndex=0;updatePage();return;
  }
  const arcade=issue.arcade||{},wellness=issue.wellness||{},featured=issue.featured||{},opening=issue.kind==="opening",weekly=issue.kind==="weekly",label=typeof featured.label==="string"?featured.label:"",status=featured.status,completed=number(arcade.completed_games),players=number(arcade.players),sessions=number(wellness.completed_sessions);
  let lead,leadParagraph;
  if(opening){lead="A fresh start for Elfington";leadParagraph="Happy New Year, neighbours! The Arcade and Wellness Centre are open. Visit the Hall of Fame to remember our first Elflympics."; }
  else if(weekly&&label){lead="A new game takes the spotlight";leadParagraph=label+(status==="confirmed"?" is this week’s confirmed snowball game.":" is the scheduled snowball game; the Arcade confirms the actual rotation.")+" Earn snowballs in the featured game and tickets in the rest of the Arcade.";}
  else if(weekly){lead="A fresh week in Elfington";leadParagraph="The weekly Arcade game is due to change. No confirmed featured game was available for this edition; check the Arcade for the live choice.";}
  else{lead=completed>0?"A busy week at the Arcade":"News from around the village";leadParagraph=label&&status==="confirmed"?label+" is this week’s featured game. There’s time to try it before the next weekly rotation.":"A little midweek news from the village. Check the Arcade for the current featured game.";}
  const editionEditorial={
   "2027-01-01":["New year, same competitive elves!",""],
   "2027-01-04":["The great tinsel shuffle","Twelfth Night approaches. A fresh mantelpiece is in order, and there’s still time to try this week’s featured game."],
   "2027-01-08":["Operation: find my trainers","If those January trainers are still under the bed, the gym is a good place to give them an outing."],
   "2027-01-11":["The sofa can wait","A new week is a good excuse to try a cabinet you’ve never played. The sofa will still be there when you return."],
   "2027-01-15":["Lettuce make dinner!","Mid-January menu inspiration: head to the Wellness Centre kitchen for a recipe. It might even rescue dinner from another round of leftovers."],
   "2027-01-18":["A little less hibernation","Halfway through January is no time for gloomy elves. Pick a small adventure around the village, or challenge yourself at the Arcade."],
   "2027-01-22":["The great cottage catch-up","Put the kettle on, metaphorically at least. Why not pop into a friend’s cottage and see how they’ve made it their own?"],
   "2027-01-25":["One more week, elves!","January is nearing its finale. There’s still time to tick off today’s resolutions and have a go at a new featured game."],
   "2027-01-29":["Farewell, January blues","The final Friday of January calls for a little celebration. Take some time for yourself, enjoy the village and see out the month in style."]
  };
  const rotationCopy=opening?"":leadParagraph;const editorial=editionEditorial[issue.date];if(editorial){lead=editorial[0];if(editorial[1])leadParagraph=editorial[1];}
  const topicPhotos={
   "2027-01-08":["./assets/village-house/wellness-gym.svg","The Wellness Centre gym","A little exercise at the village gym."],
   "2027-01-15":["./assets/village-house/wellness-kitchen.svg","The Wellness Centre kitchen","Pick a recipe in the kitchen."],
   "2027-01-18":["./assets/village-house/wellness-lobby.svg","Wellness Centre reception","Three rooms and a warm welcome."],
   "2027-01-29":["./assets/village-house/wellness-sauna.svg","The Wellness Centre sauna","A quiet moment in the sauna."]
  },leadPhoto=topicPhotos[issue.date]||["./assets/elfington/arcade-room-wide.svg","The Elfington Arcade","Inside the Arcade."];
  article("front",opening?"A message from May Aura":"The village desk",lead,[el("p","january-byline",opening?"May Aura, Mayor":"The Elfington Times"),figure(leadPhoto[0],leadPhoto[1],leadPhoto[2]),para(leadParagraph)],true);
  const startMs=Date.parse(arcade.period_start),endMs=Date.parse(arcade.period_end),startDate=dateText(arcade.period_start,true),lastDate=Number.isFinite(endMs)?dateText(new Date(endMs-86400000).toISOString(),true):"";const period=Number.isFinite(startMs)&&Number.isFinite(endMs)&&endMs>startMs&&startDate&&lastDate?(startDate===lastDate?startDate:startDate+" to "+lastDate):"this edition’s period";
  const gameCopy=completed===null?"Verified Arcade activity was unavailable for this edition.":completed===0?"No completed Arcade games were recorded for "+period+".":"The Arcade recorded "+plural(completed,"completed game")+(players!==null?" by "+plural(players,"player"):"")+" for "+period+".";
  const highlights=Array.isArray(arcade.featured_highlights)?arcade.featured_highlights.filter(x=>x&&typeof x.name==="string"&&number(x.score)!==null).slice(0,3):[];
  const sportBlocks=[];if(rotationCopy)sportBlocks.push(para(rotationCopy));
  if(opening){
   sportBlocks.push(para(label&&status==="confirmed"?"Meet our first Game of the Week: "+label+"!":label&&status==="scheduled"?"Our first Game of the Week is set to be "+label+".":"Look out for our first Game of the Week in the Arcade."));
   sportBlocks.push(para("Every Friday a new featured game takes the spotlight. It’s the only Arcade game that awards snowballs; all other games award tickets. The first starts today, 1 January. Next up: Friday 8 January!"));
  }else sportBlocks.push(para(gameCopy));
  if(!opening&&highlights.length){const highlightStart=dateText(arcade.highlights_period_start,true),highlightEnd=Date.parse(arcade.highlights_period_end),highlightLast=Number.isFinite(highlightEnd)?dateText(new Date(highlightEnd-86400000).toISOString(),true):"";const highlightPeriod=highlightStart&&highlightLast?(highlightStart===highlightLast?highlightStart:highlightStart+" to "+highlightLast):"";sportBlocks.push(el("p","january-byline","Published game standings"+(highlightPeriod?" · "+highlightPeriod:"")));const list=el("ul","january-sports-list");for(const row of highlights){const item=el("li"),rank=number(row.rank),level=number(row.level),game=row.game_label||arcade.reported_featured?.label||"";item.append(el("strong","",(rank>0?"#"+rank+" ":"")+row.name),document.createTextNode(" — "+number(row.score)+" points"+(game?" in "+game:"")+(level>0?" · Level "+level:"")));list.append(item);}sportBlocks.push(list);}
  else if(!opening) sportBlocks.push(para("No published featured-game scores were available for this edition."));
  if(!opening&&januaryData?.next_rotation&&issue.current===true){const d=typeof januaryData.next_rotation==="string"?januaryData.next_rotation:januaryData.next_rotation.date;if(dateText(d))sportBlocks.push(el("p","january-footnote","Next weekly rotation: "+dateText(d)+"."));}
  article("sport","Arcade & leisure",opening?"Snowball season is here!":"From the Arcade floor",sportBlocks);
  let wellnessCopy=sessions===null?"No publishable Wellness Centre totals are available for this edition.":sessions===0?"No verified completed Wellness sessions were recorded for this edition.":"The Wellness Centre recorded "+plural(sessions,"completed session")+(number(wellness.participants)!==null?" by "+plural(number(wellness.participants),"visitor"):"")+".";
  const details=[];for(const [key,noun] of [["gym","Gym workouts"],["sauna","Sauna sessions"],["kitchen","completed recipes"],["hydration","water-glass activities"]]){const n=number(wellness[key]);if(n!==null&&n>0)details.push(n+" "+noun);}
  if(details.length)wellnessCopy+=" Recorded activities included "+details.join(", ")+".";
  const villageBlocks=[figure("./assets/elfington/january-tour/wellness-exterior.jpg","The approved Wellness Centre facade","The Wellness Centre, in the village."),para(opening?"Willow welcomes you! Try the gym, kitchen, sauna or reception water cooler.":wellnessCopy)];
  if(opening&&sessions!==null&&sessions>0)villageBlocks.push(para(wellnessCopy));
  else if(!opening&&wellness.suppressed===true)villageBlocks.push(el("p","january-footnote","Small activity totals are not published."));

  if(issue.current===true&&januaryData?.next_issue){const d=typeof januaryData.next_issue==="string"?januaryData.next_issue:januaryData.next_issue.date;if(dateText(d))villageBlocks.push(el("p","january-footnote","Next edition: "+dateText(d)+"."));}
  article("village","Around the village",opening?"Welcome to Wellness":"A little time for Wellness",villageBlocks);
  const practical={
   "2027-01-01":["Five resolutions for a fresh start","Choose five January resolutions at My Cottage. Each one completed today adds to your Arcade ticket boost until midnight UK time. Tap the scroll in your cottage to see what is left to do."],
   "2027-01-04":["Tinsel withdrawal?","As the festive season winds down, now’s a lovely time to freshen up your cottage. Pack away your Christmas decorations at My Cottage, or keep a little festive sparkle if you prefer."],
   "2027-01-08":["Small steps count","Choose the treadmill, weights or star jumps at the gym. Your daily resolutions scroll shows which activity counts towards your chosen goals."],
   "2027-01-11":["A different sort of game","Take your pick from classic table games or the arcade machines. The Game of the Week awards snowballs; other Arcade games award tickets."],
   "2027-01-15":["What’s for dinner?","Open the recipe cards in the Wellness Centre kitchen. Choose your recipe and dietary option, then catch the ingredients you need to add a new card to your collection."],
   "2027-01-18":["A moment to yourself","Try the hot rocks in the Sauna for a minute of calm, or visit the water cooler in reception for a virtual glass of water."],
   "2027-01-22":["Looking in on neighbours","Explore the village to visit other players’ cottages. If you have chosen Stay in touch, your resolutions scroll tracks your visits for today."],
   "2027-01-25":["Keep going!","Check your resolution scroll in My Cottage. Every completed goal adds to today's ticket multiplier, which lasts until midnight UK time."],
   "2027-01-29":["One last January challenge","Make a little time for your favourite village activity before the month ends. If you have chosen resolutions, the scroll shows today's progress."]
  }[issue.date];
  if(practical)article("cottage","From the cottage desk",practical[0],[para(practical[1])]);
  layOut();
  const matching=pages.findIndex(p=>p.dataset.section===oldSection);pageIndex=reset?0:matching>=0?matching:Math.min(pageIndex,pages.length-1);updatePage();
 }
 function buildPages(reset=false,forceMode=0,anchor=null){
  if(!dialog.open)return;
  if(januaryAvailable()&&januaryEdition!=="archive"){buildJanuaryPages(reset);return;}delete dialog.dataset.januaryIssue;
  const active=elfingtonWorldActive()&&paper.dataset.finalEdition==="true"&&!!paper.querySelector(".elfington-key-updates");
  if(!active){delete dialog.dataset.pageMode;sheet.querySelectorAll(".newspaper-physical-corner").forEach(x=>x.remove());stage.hidden=controls.hidden=true;paper.removeAttribute("aria-hidden");pages=[];pageIndex=0;stage.replaceChildren();return;}
  const oldSection=anchor?.oldSection??pages[pageIndex]?.dataset.section,oldWithin=anchor?.oldWithin??pages.slice(0,pageIndex).filter(p=>p.dataset.section===oldSection).length;pages=[];
  dialog.dataset.pageMode="true";paper.setAttribute("aria-hidden","true");stage.hidden=controls.hidden=false;scroll.scrollTop=0;stage.replaceChildren();
  // Measure the actual mounted paper after safe areas, the noticeboard header,
  // PWA viewport and app styles have taken their space. Raw viewport height
  // alone does not describe an installed iPhone's available sheet.
  const paperHeight=stage.getBoundingClientRect().height||sheet.getBoundingClientRect().height;
  compactPaper=forceMode>=1||innerWidth<=374||(window.visualViewport?.height||innerHeight)<=720||paperHeight<650;
  tightPaper=forceMode>=2||paperHeight<540;compactPaper=compactPaper||tightPaper;
  dialog.dataset.compactPaper=String(compactPaper);dialog.dataset.tightPaper=String(tightPaper);dialog.dataset.measuredPaperHeight=String(Math.round(paperHeight));
  curlWidth=compactPaper?94:113;curlHeight=compactPaper?54:65;
  // The source retains the official rendered data and identifiers. Reflow it into
  // an actual editorial edition: news lead, village and economy articles, sports.
  const article=paper.querySelector(".news-article"),copy=article?.querySelector(".news-copy"),byline=paper.querySelector(".news-byline");
  function sportsPage(continued=false,figure=false){
   const page=makePage("sports",!continued),wrap=el("div","clubhouse-event news-story");
   if(continued)page.body.append(el("h2","newspaper-section-title","Champions crowned (continued)"));
   page.body.append(wrap);
   if(byline&&!continued)wrap.append(clone(byline));
   if(figure){const photo=el("figure","news-feature newsprint-photo"),frame=el("div","news-illustration"),image=el("img");image.width=650;image.height=175;image.dataset.editorialAsset="village";image.src="./assets/elfington/newspaper-village.svg";image.alt="Elfington village, as seen in the village artwork";frame.append(image);photo.append(frame,el("figcaption","","ELFINGTON TODAY — The village enters a new chapter."));wrap.append(photo);}
   const copyBody=columnGroup(wrap),paragraph=el("p","news-copy"+(continued?" is-continued":""));paragraph.setAttribute("data-championship-copy","");copyBody.append(paragraph);return {...page,wrap,paragraph,copyBody};
  }
  let sports=sportsPage(false,true);
  if(copy){
   const words=copy.textContent.match(/\S+\s*/g)||[];let at=0;
   while(at<words.length){
    let lo=1,hi=words.length-at,best=0;
    while(lo<=hi){const mid=(lo+hi)>>1;sports.paragraph.textContent=words.slice(at,at+mid).join("").trim();if(fits(sports)){best=mid;lo=mid+1}else hi=mid-1;}
    if(!best){if(sports.wrap.querySelector("figure")){sports.wrap.querySelector("figure").remove();continue;}best=1;}
    sports.paragraph.textContent=words.slice(at,at+best).join("").trim();fits(sports);at+=best;if(at<words.length)sports=sportsPage(true);
   }
  }
  // Substantive follow-up to the actual championship lead. The copy describes
  // confirmed competition rules, ceremony features and awards rather than imagined interviews.
  const microPaper=compactPaper&&(innerWidth<=330||tightPaper);
  const closingReport=microPaper?[]:[
   compactPaper?"Christmas Village Hunt closed the first championship on Christmas Eve. The Elflympics will return as an annual event.":"Twenty-four days of official competition concluded with the Christmas Village Hunt on Christmas Eve. The final standings record the results of the winter championship, including the individual event leaderboards. The village can now look back on its first Elflympics as the games become an annual event.",
  ];
  let deferredRecap=microPaper;
  for(const text of closingReport){
   let p=el("p","news-copy editorial-paragraph");p.textContent=text;sports.copyBody.append(p);
   if(!fits(sports)){p.remove();deferredRecap=true;flowPage(sports.p);}
  }
  function nativeIllustration(key,src,alt,w,h){const img=el("img");img.dataset.editorialAsset=key;img.src=src;img.alt=alt;img.width=w;img.height=h;return img;}
  function currencyIllustration(){
   const figure=el("figure","newspaper-asset-figure newspaper-currency-figure"),strip=el("div","newspaper-asset-strip");
   const ticket=el("div","newspaper-asset-item"),ammo=el("div","newspaper-asset-item");
   ticket.append(nativeIllustration("tickets","./assets/elfington/ticket-price.svg","The approved purple Elfington Ticket",80,44),el("span","","Tickets"));
   ammo.append(nativeIllustration("snowballs","./assets/elflympics-ui/snowball-icon.png","The snowball ammunition icon",64,64),el("span","","Snowballs"));
   strip.append(ticket,ammo);const caption=el("figcaption","","Tickets (left), snowball supply (right). Tap ? in the top banner for help.");caption.dataset.updateKey="help";figure.append(strip,caption);return figure;
  }
  function arcadeIllustration(){
   const figure=el("figure","newspaper-asset-figure newspaper-arcade-figure"),image=el("div","newspaper-asset-image");
   image.append(nativeIllustration("arcade","./assets/elflympics-ui/arcade-construction-still.svg","The actual Elfington Arcade building with giant controller and scaffolding",985,870));figure.append(image,el("figcaption","","The new Arcade facade, still under construction."));return figure;
  }
  function trophyIllustration(){
   const figure=el("figure","newspaper-asset-figure newspaper-trophy-figure"),strip=el("div","newspaper-asset-strip");
   for(const medal of ["Gold","Silver","Bronze"]){const item=el("div","newspaper-asset-item"),key=medal.toLowerCase();item.append(nativeIllustration("trophy-"+key,"./assets/elfington/newspaper-trophy-"+key+".svg",medal+" championship trophy on its actual cottage podium",100,154),el("span","",medal));strip.append(item);}
   figure.append(strip,el("figcaption","","The championship trophies, as displayed at the medal winners’ cottages."));return figure;
  }
  function wardrobeIllustration(){
   const figure=el("figure","newspaper-asset-figure newspaper-wardrobe-figure"),strip=el("div","newspaper-asset-strip");
   for(const [key,label,w,h] of [["beanie","2026 beanie",150,97],["gold","1st · Gold jacket",170,130],["silver","2nd · Silver jacket",170,130],["bronze","3rd · Bronze jacket",170,130]]){const item=el("div","newspaper-asset-item");item.append(nativeIllustration("wardrobe-"+key,"./assets/elfington/newspaper-wardrobe-"+key+".svg",label+" — actual earned Elflympics wardrobe artwork",w,h),el("span","",label));strip.append(item);}
   figure.append(strip,el("figcaption","","Commemorative clothing for competitors and the three champion places."));return figure;
  }
  function editorialPage(section,title,deck,continued=false,visual=null){
   const page=makePage(section),report=el("section","editorial-article");
   report.append(el("div","editorial-section",section==="updates"?"VILLAGE NEWS":section==="economy"?"VILLAGE COMMERCE":section==="arcade"?"VILLAGE & LEISURE":"SPORT"));
   report.append(el("h2","newspaper-section-title",title+(continued?" (continued)":"")));
   if(deck&&!continued)report.append(el("p","editorial-deck",deck));if(visual&&!continued)report.append(visual());
   const copyBody=columnGroup(report,"editorial-body");page.body.append(report);return {...page,copyBody,report};
  }
  function addReport(section,title,deck,paragraphs,visual=null){
   let page=editorialPage(section,title,deck,false,visual);
   // Compact sheets are a continuous editorial sequence, not a compulsory
   // new page per article. Start the next news story on a preceding partial
   // sheet only when its full heading, illustration and meaningful initial
   // text fit. Then flow the rest through actual remaining measured space.
   if(compactPaper&&pages.length>=2&&paragraphs.length){
    const previousPage=pages[pages.length-2],previousBody=previousPage.querySelector(".newspaper-page-body");
    const [key,text]=paragraphs[0],probe=el("p","news-copy editorial-paragraph editorial-first");
    if(key)probe.dataset.updateKey=key;probe.textContent=(text.match(/\S+\s*/g)||[]).slice(0,12).join("").trim();
    page.copyBody.append(probe);page.report.classList.add("newspaper-combined-section");previousBody.append(page.report);stage.replaceChildren(previousPage);
    if(fits({p:previousPage,body:previousBody})){
     probe.remove();pages.pop();previousPage.dataset.sections=[previousPage.dataset.sections||previousPage.dataset.section,section].join(" ");
     if(pages.length>1)previousPage.dataset.section=section;
     page={...page,p:previousPage,body:previousBody};flowPage(previousPage);
    }else{
     probe.remove();page.report.classList.remove("newspaper-combined-section");page.body.append(page.report);stage.replaceChildren(page.p);flowPage(page.p);
    }
   }
   for(const [key,text] of paragraphs){
    let paragraph=el("p","news-copy editorial-paragraph"+(!page.copyBody.children.length?" editorial-first":""));if(key)paragraph.dataset.updateKey=key;paragraph.textContent=text;page.copyBody.append(paragraph);
    if(fits(page))continue;
    paragraph.remove();
    if(page.copyBody.children.length&&!compactPaper){page=editorialPage(section,title,"",true);page.copyBody.append(paragraph);if(fits(page))continue;paragraph.remove();}
    // An exceptionally narrow/short display can continue a paragraph at a word boundary.
    const words=text.match(/\S+\s*/g)||[];let at=0;
    while(at<words.length){let lo=1,hi=words.length-at,best=0;page.copyBody.append(paragraph);
     while(lo<=hi){const mid=(lo+hi)>>1;paragraph.textContent=words.slice(at,at+mid).join("").trim();if(fits(page)){best=mid;lo=mid+1}else hi=mid-1;}
     if(!best){
      paragraph.remove();flowPage(page.p);
      if(page.copyBody.children.length||page.body.querySelector("figure,.editorial-deck")){
       page=editorialPage(section,title,"",true);paragraph=el("p","news-copy editorial-paragraph is-continued");if(key)paragraph.dataset.updateKey=key;continue;
      }
      best=1;page.copyBody.append(paragraph);
     }
     paragraph.textContent=words.slice(at,at+best).join("").trim();fits(page);at+=best;
     if(at<words.length){page=editorialPage(section,title,"",true);paragraph=el("p","news-copy editorial-paragraph is-continued");if(key)paragraph.dataset.updateKey=key;}
    }
   }
  }
  const around=paper.querySelector(".final-village-report p");
  const compactWorldText="The village is now Elfington, a year-round home. Your elf, cottage, companion, purchases and awards remain yours.";
  let worldOnFront=false;
  if(microPaper){const p=el("p","news-copy editorial-paragraph");p.dataset.updateKey="world";p.textContent=compactWorldText;sports.copyBody.append(p);if(fits(sports))worldOnFront=true;else{p.remove();flowPage(sports.p);}}
  addReport("updates",microPaper?"Tickets and snowballs":"Elfington enters a new era",microPaper?"":"A year-round village and a new prize currency.",[
   ...worldOnFront?[]:[["world",compactPaper?compactWorldText:"The village takes its new name: Elfington, a home throughout the year. Your elf, cottage, companion, purchases and awards remain yours."]],
   ["village",compactPaper?"Word around the village is that the games will return for laughter and friendly challenges rather than medals.":"Word around the village is that the games may not be packed away for long. There are whispers of their return for laughter and friendly challenges, rather than medals."],
   ["tickets",compactPaper?"Old snowball balances became purple Tickets, one for one. Spend them at the General Store or Adoption Center.":"The old snowball wallet has been exchanged, one for one, for purple Tickets. They are the village's new currency and may be spent at the General Store and Adoption Center."],
   ["snowballs",compactPaper?"Snowballs are separate ammunition: each throw uses one; one Ticket buys one. Both balances share the top banner. Tap snowballs to buy more or Tickets for the guide.":"Snowballs now have a separate supply: each throw uses one. One Ticket buys one snowball. The two balances sit side by side at the top: tap the snowball to buy more, or the Ticket for its guide."],
   
  ],currencyIllustration);
  addReport("arcade","Work under way at the Arcade","The games will return for enjoyment.",[
   ["arcade","Work is under way at the Arcade, which replaces the Events tab. When the games open, players will be able to earn Tickets by playing. A weekly game will award snowballs."],
   ["","The Arcade building stands below the General Store in the village. Tap the building or the Arcade tab to see the construction view. Games are not available there just yet."]
  ],arcadeIllustration);
  const sportsLife=[
   compactPaper?"Gold, silver and bronze winners have brought their trophies home. The silverware stands proudly on little plinths beside its owners.":"The gold, silver and bronze trophies did not stay on the podium for long. Each medal winner has taken their trophy home, where it now stands proudly beside them on its own little plinth.",
   compactPaper?"Residents can pay the champions a visit at their cottages and admire the silverware for themselves. The trophies recall the village’s first championship.":"Residents can pay the champions a visit at their cottages and admire the silverware for themselves. The trophies are a lasting reminder of the village’s first winter championship.",
   compactPaper?"Congratulations are always welcome; anyone nursing a narrow defeat may prefer to deliver their compliments by snowball.":"A warm congratulations is always welcome, though anyone still nursing a narrow defeat might prefer to deliver their compliments by snowball."
  ];
  addReport("village-sport","Trophies find a home","Champions bring their silverware back to the village.",sportsLife.map(text=>["",text]),trophyIllustration);
  addReport("wardrobe",compactPaper?"Commemorative kit":"Commemorative kit for the competitors","Exclusive clothing marks the first championship.",[
   ["wardrobe","Every elf who took part in an official 2026 Elflympics event has earned the commemorative 2026 beanie. The podium finishers have also earned a gold, silver or bronze champion jacket with their place number."],
   ["",compactPaper?"The waist-length jackets fit over existing clothes. Both awards belong to their recipients: neither is sold or giftable. Find them in Edit My Elf.":"The waist-length jackets can be worn over existing clothes. Both kinds of award belong to their recipients and are not sold or available to gift. Open Edit My Elf to find them in your wardrobe."]
  ],wardrobeIllustration);
  const board=paper.querySelector(".clubhouse-board"),tableSource=board?.querySelector("table");
  function standingsPage(continued=false){
   const page=makePage("standings"),heading=clone(paper.querySelector(".clubhouse-board-heading")),container=el("div","clubhouse-board");
   page.body.append(el("div","editorial-section","SPORT · OFFICIAL RESULTS"));
   if(!continued){const record=el("p","editorial-deck",(deferredRecap?"Christmas Village Hunt closed the first championship on Christmas Eve. The Elflympics will return annually. ":"")+(compactPaper?"The final table, event leaderboards and Personal Awards form the official record of all 24 events.":"The final championship table records the results from all twenty-four events. The individual event leaderboards and Personal Awards also form part of the official record."));record.dataset.updateKey="results";page.body.append(record);}
   if(continued)heading.querySelector("h3").textContent+=" (continued)";page.body.append(heading,container);
   const t=tableSource?.cloneNode(false),tbody=el("tbody");
   if(t){if(tableSource.tHead)t.append(clone(tableSource.tHead));t.append(tbody);container.append(t);}
   return {...page,container,tbody};
  }
  let standings=standingsPage();
  if(tableSource){for(const tr of tableSource.querySelectorAll("tbody tr")){const row=clone(tr);standings.tbody.append(row);if(!fits(standings)&&standings.tbody.children.length>1){row.remove();standings=standingsPage(true);standings.tbody.append(row)}}}
  else if(board)for(const child of board.children)standings.container.append(clone(child));
  // The results sheet is a proper sports page, with context around the medals.
  let resultFeature=el("section","editorial-article newspaper-combined-section");
  resultFeature.append(el("div","editorial-section","SPECIAL HONOURS"),el("h2","newspaper-section-title","Beyond the podium"));
  standings.body.append(resultFeature);let resultCopy=columnGroup(resultFeature);
  const extraSports=[
   compactPaper?"Dedicated Competitor: all 24 events completed. Spirit of Christmas: generosity through gifts sent. Snowball Champion: successful snowball hits. Personal Awards Champion: awards collected across the games.":"Success at the Elflympics was not only measured in points. The Dedicated Competitor award celebrates completing the twenty-four events, while the Spirit of Christmas award recognises generosity through gifts sent. Snowball Champion recognises successful snowball hits and Personal Awards Champion recognises awards collected across the games.",
  ];
  for(const text of extraSports){
   const p=el("p","news-copy editorial-paragraph");p.textContent=text;resultCopy.append(p);
   if(!fits(standings)){p.remove();if(!resultCopy.children.length)resultFeature.remove();standings=makePage("standings");resultFeature=el("section","editorial-article");resultFeature.append(el("div","editorial-section","SPECIAL HONOURS"),el("h2","newspaper-section-title","Beyond the podium"));standings.body.append(resultFeature);resultCopy=columnGroup(resultFeature);resultCopy.append(p);fits(standings);}
  }
  // Combine complete adjacent editorial sections rather than leave a thin page
  // at every section boundary. Each candidate stays whole unless it fits.
  for(let i=0;i<pages.length-1;){
   const first=pages[i],following=pages[i+1],body=first.querySelector(".newspaper-page-body"),other=following.querySelector(".newspaper-page-body");
   if(first.dataset.section===following.dataset.section||(i===0&&pages.length===2)){i++;continue;}
   stage.replaceChildren(first);
   const group=el("section","newspaper-combined-section");group.append(...other.children);body.append(group);
   if(fits({p:first,body})){
    first.dataset.sections=[first.dataset.sections||first.dataset.section,following.dataset.sections||following.dataset.section].join(" ");
    if(i!==0)first.dataset.section=following.dataset.section;
    pages.splice(i+1,1);
   }else{other.append(...group.children);group.remove();i++;}
  }
  // A measured content spill on a device must trigger typesetting again,
  // not leave a tiny continuation simply because its nominal viewport was
  // large enough. Actual tied standings and long winner lists still retain
  // every name; retry is bounded and never drops text or images.
  const articleContinuation=pages.some(p=>[...p.querySelectorAll(".newspaper-section-title")].some(h=>/\(continued\)/i.test(h.textContent)));
  if(articleContinuation&&innerWidth<600&&forceMode<2){
   const nextMode=tightPaper?2:compactPaper?2:1;
   if(nextMode>forceMode){buildPages(reset,nextMode,{oldSection,oldWithin});return;}
  }
  // Use available paper, rather than leaving a wide blank band. On a fully
  // composed mobile leaf, increase type and then illustration size only when
  // actual measured text and images still fit. Never shrink type, alter page
  // content, or create a new sheet merely to fill whitespace.
  if(innerWidth<600){
   const fill=body=>{const top=body.getBoundingClientRect().top,bottom=Math.max(top,...[...body.children].map(x=>x.getBoundingClientRect().bottom));return (bottom-top)/Math.max(1,body.clientHeight)};
   for(const p of pages){const body=p.querySelector(".newspaper-page-body");stage.replaceChildren(p);flowPage(p);
    if(fill(body)<.88){p.classList.add("newspaper-roomier-print");if(!fits({p,body})){p.classList.remove("newspaper-roomier-print");flowPage(p);}}
    if(fill(body)<.86&&body.querySelector(".newspaper-asset-figure")){p.classList.add("newspaper-roomier-art");if(!fits({p,body}))p.classList.remove("newspaper-roomier-art");}
   }
  }
  const matching=pages.map((p,i)=>p.dataset.section===oldSection?i:-1).filter(i=>i>=0);
  if(reset)pageIndex=0;else if(matching.length)pageIndex=matching[Math.min(oldWithin,matching.length-1)];else pageIndex=Math.min(pageIndex,pages.length-1);
  updatePage();
 }
 const safeProbe=el("div","newspaper-safe-probe");safeProbe.setAttribute("aria-hidden","true");safeProbe.style.cssText="position:absolute;visibility:hidden;pointer-events:none;width:0;height:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)";dialog.append(safeProbe);
 function updatePaperViewport(){
  const height=window.visualViewport?.height||window.innerHeight;if(!Number.isFinite(height)||height<=0)return;
  dialog.style.setProperty("--newspaper-viewport-height",Math.floor(height)+"px");
  const style=getComputedStyle(safeProbe),top=parseFloat(style.paddingTop)||0,bottom=parseFloat(style.paddingBottom)||0;
  // iOS installed mode may already reduce the visual viewport by the system
  // bars while continuing to report the full safe-area env values. Reserving
  // them a second time wastes two large strips of usable paper.
  const standalone=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true,missing=Math.max(0,screen.height-height),alreadyInset=standalone&&top+bottom>0&&missing>=top+bottom-6;
  dialog.style.setProperty("--newspaper-safe-top",(alreadyInset?0:top)+"px");dialog.style.setProperty("--newspaper-safe-bottom",(alreadyInset?0:bottom)+"px");dialog.dataset.safeAreaAlreadyInset=String(alreadyInset);
 }
 function schedulePages(){if(!dialog.open||pageFrame)return;pageFrame=requestAnimationFrame(()=>{pageFrame=0;updatePaperViewport();buildPages()})}
 new MutationObserver(schedulePages).observe(paper,{subtree:true,childList:true,characterData:true});
 window.addEventListener("resize",schedulePages,{passive:true});window.visualViewport?.addEventListener("resize",schedulePages,{passive:true});
 document.fonts?.ready.then(schedulePages);
 function close(){januaryRequest++;if(turnAnimation)clearTurn();if(dialog.open)dialog.close()}
 back.onclick=close;
 dialog.addEventListener("click",e=>{const play=e.target.closest(".clubhouse-play");if(play&&!play.disabled)close()},true);
 function open(){if(dialog.open)return;renderClubhouseEvent();dialog.showModal();updatePaperViewport();if(januaryAvailable()){void fetchJanuaryIssues();}else{januaryEdition="archive";issueOptions();buildPages(true);}void refreshHomeBoards(true);scroll.scrollTop=0;requestAnimationFrame(()=>{if(dialog.dataset.pageMode!=="true")fitClubhouseHeadline();back.focus()});}
 return {open,close};
}
installVillage();
