(function(){
"use strict";
const F=window.ElfTeamFlag;
function mount(host,{request,onPreview}){
 let data={current:null,owned:null,flags:[]},draft=null,mode="menu",tab="shape",busy=false,shown=false,search="";
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const button=(label,act,cls="")=>'<button type="button" class="choice '+cls+'" data-action="'+act+'">'+esc(label)+'</button>';
 const status=msg=>{const n=host.querySelector("[data-status]");if(n)n.textContent=msg||"";};
 const preview=()=>onPreview(shown&&draft?{name:draft.name,design:draft.design}:data.current);
 function setData(d){data={...data,...d};preview();}
 async function run(action,payload={},next="menu"){
  if(busy)return;busy=true;host.querySelectorAll("button,input").forEach(b=>b.disabled=true);status(["current","browse"].includes(action)?"Loading…":"Saving…");
  try{const r=await request(action,payload);if(r.error)throw Error(r.error);draft=null;mode=next;setData(r);if(shown)render();}
  catch(e){status(e.message||"Team flags unavailable.");}
  finally{busy=false;host.querySelectorAll("button,input").forEach(b=>b.disabled=false);}
 }
 function render(){
  if(!shown)return;
  const current=data.current,owned=data.owned;
  let html="";
  if(mode==="menu"){
   html='<div class="team-current">'+(current?F.thumbnail(current.design)+'<strong>'+esc(current.name)+'</strong>':'<strong>No team flag</strong>')+'</div><div class="team-actions">'+button(owned?"Edit My Team Flag":"Create Team Flag","design")+button("Find Team Flag","browse")+button("Enter Team Code","code")+(current?button("Stop Flying Flag","leave"):"")+(owned&&current?.id!==owned.id?button("Fly My Flag","fly-own"):"")+'</div>';
   if(owned?.code)html+='<div class="team-code"><label>My team code<input readonly value="'+esc(owned.code)+'" aria-label="My team code"></label>'+button("Copy","copy")+'</div>';
  }else if(mode==="design"){
   const labels={shape:"Shape",pattern:"Pattern",symbol:"Emblem",colours:"Colours",sharing:"Sharing"};
   html='<div class="team-edit-head"><label class="team-name">Team name<input id="teamName" maxlength="28" value="'+esc(draft.name)+'" placeholder="Team name" autocomplete="off"></label>'+button("Back","back")+'</div><div class="team-tabs">'+Object.entries(labels).map(([k,v])=>button(v,"tab-"+k,k===tab?"selected":"")).join("")+'</div>';
   if(["shape","pattern","symbol"].includes(tab)){const opts={shape:F.shapes,pattern:F.patterns,symbol:F.symbols}[tab];html+='<div class="team-option-grid">'+Object.entries(opts).map(([k,v])=>button(v,"pick-"+k,draft.design[tab]===k?"selected":"")).join("")+'</div>';}
   if(tab==="colours")html+='<div class="team-palette">'+[["primary","Base"],["secondary","Pattern"],["emblem","Emblem"]].map(([k,label])=>'<div><strong>'+label+'</strong><div class="team-dots">'+F.colours.map(c=>'<button type="button" class="team-dot '+(draft.design[k]===c?'selected':'')+'" style="--swatch:'+c+'" data-colour="'+k+'" data-value="'+c+'" aria-label="'+label+' '+c+'" aria-pressed="'+(draft.design[k]===c)+'"></button>').join("")+'</div></div>').join("")+'</div>';
   if(tab==="sharing")html+='<div class="team-option-grid">'+button("Public flag","public",draft.listed?"selected":"")+button("Private · code only","private",!draft.listed?"selected":"")+'</div>';
   html+='<div class="team-submit">'+button(owned?"Save Team Flag":"Create & Fly Flag","save-flag","team-primary")+'</div>';
  }else if(mode==="browse"){
   html='<div class="team-edit-head"><form id="teamSearch"><input name="search" value="'+esc(search)+'" placeholder="Search team flags" aria-label="Search team flags" maxlength="60"><button class="choice" type="submit">Search</button></form>'+button("Back","back")+'</div>';
   html+='<div class="team-list">'+(data.flags.length?data.flags.map((f,i)=>'<div class="team-row">'+F.thumbnail(f.design)+'<strong>'+esc(f.name)+'</strong>'+button(current?.id===f.id?"Flying":"Fly Flag","fly-"+i,current?.id===f.id?"selected":"")+'</div>').join(""):'<p>No matching public flags.</p>')+'</div>';
  }else if(mode==="code"){
   html='<div class="team-edit-head"><strong>Enter Team Code</strong>'+button("Back","back")+'</div><form id="teamJoin"><input name="code" placeholder="8-character code" aria-label="Team code" maxlength="8" autocapitalize="characters" autocomplete="off" required><button type="submit" class="choice team-primary">Join & Fly Flag</button></form>';
  }
  host.innerHTML=html+'<p data-status role="status" class="team-status"></p>';
  host.querySelector("#teamName")?.addEventListener("input",e=>{draft.name=e.target.value;});
  host.querySelectorAll("[data-action]").forEach(b=>b.onclick=()=>act(b.dataset.action));
  host.querySelectorAll("[data-colour]").forEach(b=>b.onclick=()=>{draft.design[b.dataset.colour]=b.dataset.value;preview();render();});
  host.querySelector("#teamSearch")?.addEventListener("submit",e=>{e.preventDefault();search=e.target.elements.search.value;void run("browse",{search},"browse");});
  host.querySelector("#teamJoin")?.addEventListener("submit",e=>{e.preventDefault();void run("join",{code:e.target.elements.code.value});});
  if(busy)host.querySelectorAll("button,input").forEach(b=>b.disabled=true);
 }
 async function act(a){
  if(busy)return;
  if(a==="design"){const f=data.owned;draft={name:f?.name||"",design:F.normalize(f?.design)||F.defaults(),listed:f?.listed??true};tab="shape";mode="design";preview();render();}
  else if(a==="back"){draft=null;mode="menu";preview();render();}
  else if(a==="browse"){mode="browse";search="";render();void run("browse",{},"browse");}
  else if(a==="code"){mode="code";render();}
  else if(a==="leave")void run("leave");
  else if(a==="fly-own")void run("fly",{id:data.owned.id});
  else if(a.startsWith("fly-")){const f=data.flags[Number(a.slice(4))];if(f&&f.id!==data.current?.id)void run("fly",{id:f.id});}
  else if(a.startsWith("tab-")){tab=a.slice(4);render();}
  else if(a.startsWith("pick-")){draft.design[tab]=a.slice(5);preview();render();}
  else if(a==="public"||a==="private"){draft.listed=a==="public";render();}
  else if(a==="save-flag"){const name=draft.name.trim();if([...name].length<3||[...name].length>28){status("Choose a team name of 3–28 characters.");return;}void run(data.owned?"update":"create",{name,design:draft.design,listed:draft.listed});}
  else if(a==="copy"){const i=host.querySelector(".team-code input");try{await navigator.clipboard.writeText(i.value);status("Team code copied.");}catch(_){i.select();status("Copy the selected team code.");}}
 }
 return {show(){if(shown)return;shown=true;mode="menu";draft=null;render();void run("current");},hide(){if(!shown)return;shown=false;draft=null;mode="menu";preview();},setData,get flag(){return data.current},get busy(){return busy},get hasDraft(){return !!draft}};
}
window.ElfFlagUI=Object.freeze({mount});
})();