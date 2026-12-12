// Workshop-only Village main navigation integration.
function installVillage(){
 if(!conf.isolated)return;
 const main=document.querySelector(".app-shell > main"),nav=document.querySelector(".bottom-nav");if(!main||!nav)return;
 const host=document.createElement("section");host.id="villageView";host.className="view";host.hidden=true;host.setAttribute("aria-label","Elflympics Village");main.prepend(host);
 const button=document.createElement("button");button.type="button";button.dataset.nav="village";button.innerHTML='<span class="nav-mark"><span class="elf-icon elf-icon--home" aria-hidden="true"></span></span><span class="nav-label">Village</span>';nav.prepend(button);
 const home=nav.querySelector('[data-nav="home"] .nav-label');if(home)home.textContent="Clubhouse";
 const style=document.createElement("style");style.textContent='body.village-main .app-shell{height:100dvh!important;min-height:0!important;display:flex!important;flex-direction:column!important;overflow:hidden!important}body.village-main .app-shell>main{flex:1;min-height:0;overflow:hidden;padding:0!important;margin:0!important;display:flex;flex-direction:column}body.village-main .app-shell>.masthead{flex:none}body.village-main .bottom-nav{position:relative!important;inset:auto!important;flex:none;width:100%!important;margin:0!important;transform:none!important}body.village-main .app-shell>footer{display:none!important}body.village-main .app-shell,body.village-main .app-shell>main{width:100%!important;max-width:none!important;margin:0!important}#villageView{flex:1;min-width:0;max-width:none!important;min-height:0;display:flex;flex-direction:column;width:100%;overflow:hidden;margin:0!important;padding:0!important}#villageView[hidden]{display:none!important}#villageView iframe{width:100%;flex:1;min-height:0;border:0;display:block;background:#dce9ed}@media(max-width:600px){.bottom-nav [data-nav] .nav-mark{width:35px!important;height:35px!important}.bottom-nav [data-nav] .nav-label{font-size:9px!important}.bottom-nav [data-nav]{padding-inline:1px!important}}';document.head.append(style);
 let frame=null,owner=null,autoOwner=null;
 function closeVillage(){frame?.remove();frame=null;owner=null;document.body.classList.remove("village-main");host.hidden=true;}
 const originalShow=show;
 show=function(view){
  if(view!=="village"){if(frame){closeVillage();}return originalShow(view);}
  const id=state.session?.user?.id;if(!id){openAuth("login");return;}
  if(!winterCurrent(id)){toast("Your competitor profile is still loading. Try again.");return;}
  if(frame&&owner===id&&state.view==="village")return;
  if(state.view==="snowball"&&winterServerActive())snowPreviewDrop();
  closeVillage();owner=id;state.view="village";document.querySelectorAll(".view").forEach(x=>x.hidden=x!==host);
  document.querySelectorAll("[data-nav]").forEach(b=>b.classList.toggle("active",b===button));
  const podium=$("championshipPodium");if(podium)podium.dataset.paused="true";
  document.body.classList.add("village-main");host.hidden=false;window.scrollTo(0,0);
  frame=document.createElement("iframe");frame.title="Elflympics Village";frame.referrerPolicy="same-origin";frame.src="./assets/village-house/index.html?connected=1&embedded=1&v=10";host.append(frame);snowPreviewPaint();
 };
 button.onclick=()=>show("village");
 const oldMain=eventRewardMain;eventRewardMain=function(){return state.view==="village"||oldMain();};
 const oldLoad=loadPlayer;loadPlayer=async function(...args){const result=await oldLoad.apply(this,args);const id=state.session?.user?.id;if(winterCurrent(id)&&autoOwner!==id&&introCompleteFor(state.session.user)&&state.view==="home"&&!document.querySelector("dialog[open]")){autoOwner=id;show("village");}return result;};
 const oldAuth=updateAuthUI;updateAuthUI=function(...args){if(frame&&!winterCurrent(owner)){closeVillage();originalShow("home");}if(!state.session)autoOwner=null;return oldAuth.apply(this,args);};
 window.addEventListener("message",async e=>{
  const target=frame,d=e.data,id=owner;if(!target||e.source!==target.contentWindow||e.origin!==location.origin||state.view!=="village"||!winterCurrent(id)||d?.type!=="elf-village-request")return;
  if(d.method==="edit-elf"){show("profile");openAvatarEditor();return;}if(d.method==="exit"){show("home");return;}
  if(d.method==="open-event"){const b=document.querySelector("#homeView .clubhouse-play");if(b&&!b.disabled&&String(b.dataset.event)===String(d.args?.day)){show("home");b.click();}return;}
  if(typeof d.id!=="string"||d.id.length>100)return;
  const reply=(ok,data)=>{if(frame===target&&owner===id&&state.view==="village")target.contentWindow.postMessage({type:"elf-village-reply",id:d.id,ok,...data},location.origin);};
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
installVillage();
