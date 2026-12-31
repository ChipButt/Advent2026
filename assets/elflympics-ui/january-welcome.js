/* January welcome: local release notice in the ordinary competitor-message
   dialog. Server organiser messages keep their original queue and RPC ack. */
(()=>{
"use strict";
const notice=Object.freeze({id:"elfington-january-welcome-2027",title:"Happy New Year!",body:"A fresh start in Elfington",localJanuaryWelcome:true});
const from="./assets/";
const pages=Object.freeze([
 {title:"Happy New Year!",image:"",alt:"",copy:"I’m May Aura, the Mayor of Elfington. Welcome back! I hope you had a wonderful Christmas. A fresh year brings a few new surprises!",kind:"mayor"},
 {title:"The Arcade is open!",image:from+"elfington/arcade-room.svg",alt:"The Elfington Arcade",copy:"Step into our new Arcade and enjoy your favourite games all year round. Earn tickets as you play and spend them around the village.",kind:"arcade"},
 {title:"The Wellness Centre",image:from+"village-house/wellness-exterior.svg",alt:"The new Wellness Centre",copy:"Come along for a workout in the gym, make something delicious in the kitchen, relax in the sauna or top up at the water cooler.",kind:"wellness"},
 {title:"Your January resolutions",image:from+"village-house/resolutions-scroll.svg",alt:"January resolutions",copy:"Open My Cottage and scroll down below your thank-yous. Choose five resolutions for January.",detail:"Each resolution you complete adds to your daily Arcade ticket boost, which lasts until midnight (UK time).",kind:"resolutions"}
]);
const seenMemory=new Set(),states=new WeakMap();let speechSequence=0;
const key=owner=>"elfington-january-welcome-2027:"+owner;
const $=(dialog,selector)=>dialog.querySelector(selector);
function seen(owner){try{return seenMemory.has(owner)||localStorage.getItem(key(owner))==="1"}catch{return seenMemory.has(owner)}}
function acknowledge(owner){if(!owner)return;seenMemory.add(owner);try{localStorage.setItem(key(owner),"1")}catch{}}
function isMessage(message){return message===notice}
function reset(dialog){
 const state=states.get(dialog);if(!state)return;
 states.delete(dialog);dialog.classList.remove("january-organiser");
 state.view.remove();state.skip.remove();state.crest.src=state.crestSrc;state.crest.alt=state.crestAlt;state.kicker.textContent=state.kickerText;
 const head=$(dialog,"#competitorMessageTitle"),body=$(dialog,"#competitorMessageBody"),back=$(dialog,"#competitorFinaleBack"),ack=$(dialog,"#competitorMessageAck");
 head.hidden=false;body.hidden=false;back.hidden=true;back.onclick=null;ack.textContent="Got it";
 dialog.setAttribute("aria-labelledby","competitorMessageTitle");dialog.setAttribute("aria-describedby","competitorMessageBody");
}
function show(dialog,index,focus=false){
 const state=states.get(dialog);if(!state)return;
 const page=pages[index];state.index=index;
 state.view.dataset.kind=page.kind;
 const heading=$(state.view,"h2"),art=$(state.view,".january-art"),copy=$(state.view,".january-copy"),detail=$(state.view,".january-detail");
 heading.textContent=page.title;
 const speaker=$(state.view,".january-speaker");speaker.src=from+"elfington/mayor-may-aura-speaking.svg?speech="+(++speechSequence);
 art.hidden=!page.image;if(page.image){art.src=page.image;art.alt=page.alt;}else art.removeAttribute("src");
 copy.textContent=page.copy;detail.textContent=page.detail||"";detail.hidden=!page.detail;
 $(state.view,".january-progress").textContent="PAGE "+(index+1)+" OF "+pages.length;
 $(dialog,"#competitorFinaleBack").hidden=index===0;
 $(dialog,"#competitorMessageAck").textContent=index===pages.length-1?"Got it":"Next ›";
 state.skip.hidden=index===pages.length-1;
 if(focus){$(dialog,".modal").scrollTop=0;$(dialog,".auth-modal-scroll").scrollTop=0;heading.focus({preventScroll:true})}
}
function open(dialog,message){
 reset(dialog);
 if(!isMessage(message))return false;
 const head=$(dialog,"#competitorMessageTitle"),body=$(dialog,"#competitorMessageBody"),back=$(dialog,"#competitorFinaleBack"),ack=$(dialog,"#competitorMessageAck"),crest=$(dialog,".modal-crest"),kicker=$(dialog,".kicker"),status=$(dialog,"#competitorMessageStatus");
 if(!head||!body||!back||!ack||!crest||!kicker||!status)return false;
 const view=document.createElement("section");view.className="january-message";
 view.innerHTML='<h2 id="januaryWelcomeHeading" tabindex="-1"></h2><div class="january-illustrations"><img class="january-speaker" alt="May Aura the Mayor speaks"><img class="january-art" alt="" hidden></div><p class="january-copy"></p><p class="january-detail" hidden></p><p class="january-signature">May Aura the Mayor</p><p class="january-progress" aria-live="polite"></p>';
 status.before(view);
 const skip=document.createElement("button");skip.type="button";skip.className="january-skip text-button";skip.textContent="Skip introduction";
 $(dialog,"#competitorMessageButtons").after(skip);
 const state={index:0,view,skip,crest,kicker,crestSrc:crest.getAttribute("src"),crestAlt:crest.alt,kickerText:kicker.textContent,skipping:false};
 states.set(dialog,state);dialog.classList.add("january-organiser");
 crest.src=from+"elfington/wordmark.svg";crest.alt="Elfington";kicker.textContent="MAY AURA THE MAYOR";
 head.hidden=true;body.hidden=true;dialog.setAttribute("aria-labelledby","januaryWelcomeHeading");dialog.removeAttribute("aria-describedby");
 back.onclick=()=>{if(!ack.disabled&&state.index>0)show(dialog,state.index-1,true)};
 skip.onclick=()=>{if(!ack.disabled){state.skipping=true;ack.click()}};
 show(dialog,0);return true;
}
function advance(dialog){
 const state=states.get(dialog);if(!state||state.skipping||state.index===pages.length-1)return false;
 if(!$(dialog,"#competitorMessageAck").disabled)show(dialog,state.index+1,true);
 return true;
}
window.ElfJanuaryWelcome=Object.freeze({message:()=>notice,isMessage,seen,acknowledge,open,advance,reset});
})();
