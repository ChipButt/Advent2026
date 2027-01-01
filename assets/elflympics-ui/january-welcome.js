/* January welcome: local release notice in the ordinary competitor-message
   dialog. Server organiser messages keep their original queue and RPC ack. */
(()=>{
"use strict";
const notice=Object.freeze({id:"elfington-january-welcome-2027",title:"Happy New Year!",body:"A fresh start in Elfington",localJanuaryWelcome:true});
const freshNotice=Object.freeze({id:"elfington-newcomer-welcome",title:"Welcome to Elfington!",body:"Your new home",localJanuaryWelcome:true,fresh:true});
const from="./assets/";
const tour=from+"elfington/january-tour/";
const pages=Object.freeze([
 {title:"Happy New Year!",image:"",alt:"",copy:"Hello! I’m May Aura, the Mayor of Elfington. I’m so pleased you’ve decided to stay with us. I hope you had a wonderful Christmas and enjoyed the Elflympics.\n\nFirstly, Happy New Year! I hope you had a great one, and we’re looking forward to a fantastic 2027.\n\nNow, let me show you around and tell you what Elfington has to offer for the rest of the year.",kind:"mayor"},
 {title:"The Arcade is open!",image:tour+"arcade-exterior.svg",alt:"The open Arcade building with its giant roof controller",copy:"We’ve opened our very own Arcade! You’ll find it in the village, or you can tap Arcade to go straight there. Come on, let’s have a look inside.",kind:"exterior"},
 {title:"Step inside",image:tour+"arcade-interior.jpg",alt:"Actual Arcade interior with Arcade Machines and Table Games",copy:"Here we are! We’ve got a whole row of arcade machines and a table for our board games. Which would you like to try first?",kind:"arcade"},
 {title:"Arcade Machines",image:tour+"arcade-machines.jpg",alt:"Actual arcade machine game selection",copy:"I think you’ll love these machines. Pick a game, have a go and see how high you can score. You’ll earn tickets as you play, too!",kind:"arcade"},
 {title:"Table Games",image:tour+"arcade-tables.jpg?v=2-eight-games",alt:"Actual Table Games selection showing every game in the unfiltered list",copy:"If you fancy a classic board game or a good puzzle instead, have a look at our table games. You can earn tickets playing these as well.",kind:"arcade"},
 {title:"The Wellness Centre",image:tour+"wellness-exterior.jpg",alt:"Actual Wellness Centre building with giant rooftop weight",copy:"Now I’d love to show you our new Wellness Centre. It’s just a little further along in the village, and you can pop in whenever you like.",kind:"exterior"},
 {title:"Welcome to Wellness",image:tour+"wellness-reception.jpg",alt:"Actual Wellness Centre reception, Gym, Kitchen, Sauna and water cooler",copy:"This is where you’ll meet Willow, our receptionist. Give the bell a ring if you need a hand. She’ll be happy to help you.",kind:"wellness"},
 {title:"A little exercise",image:tour+"wellness-gym.jpg",alt:"Actual gym room with a treadmill, weights and exercise mat",copy:"I might be spending a little more time in our gym this year! You can use the treadmill, lift weights or do a few star jumps.",kind:"wellness"},
 {title:"Something delicious",image:tour+"wellness-kitchen.jpg",alt:"Actual Wellness Centre kitchen",copy:"And here’s our kitchen! Why not try something new? We’ve got recipes for meat eaters, vegetarians and vegans.",kind:"wellness"},
 {title:"Time to unwind",image:tour+"wellness-sauna.jpg",alt:"Actual sauna room",copy:"After all that, I think we’ve earned a rest! Come and spend a little time relaxing in the sauna.",kind:"wellness"},
 {title:"Stay hydrated",image:tour+"wellness-water.jpg",alt:"Actual water cooler activity",copy:"Oh, and don’t forget to drink some water. You’ll find our water cooler back in reception. Help yourself whenever you need a drink.",kind:"wellness"},
 {title:"Our Hall of Fame",image:from+"village-house/hall-cabinet-complete.svg",alt:"The actual Elflympics Hall of Fame cabinet with the 2026 champions, trophy cups and games memorabilia",copy:"Before you move on, do stop by our Hall of Fame in the village. It’s where we celebrate the Elflympics champions and remember our first games.",kind:"wellness"},
 {title:"Your January resolutions",image:from+"village-house/resolutions-scroll.svg",alt:"The exact January resolutions scroll in My Cottage",copy:"Before I go, I’ve got a little challenge for you. Tap the resolutions scroll in My Cottage, below your thank-yous, and choose five resolutions for January.",detail:"Every resolution you complete boosts the tickets you earn in the Arcade until midnight (UK time). I hope you’ll give it a go!",kind:"resolutions"}
]);
function newcomerPages(){
 const intro={title:"Welcome to Elfington!",image:"",alt:"",copy:"Hello! I’m May Aura, the Mayor of Elfington. Welcome to our little village. Make yourself at home, meet your neighbours, and explore at your own pace.",kind:"mayor"};
 const home={title:"Make yourself at home",image:"",alt:"",copy:"My Cottage is your own little home. Choose decorations, care for a companion, and visit the village to meet other elves, shop and send gifts.",kind:"mayor"};
 const profile={title:"Make your elf your own",image:"",alt:"",copy:"Tap Profile to customise your elf, view your Personal Awards and manage your account. You can sign in on another device to keep all your progress. Have fun exploring Elfington!",kind:"mayor"};
 const seasonal=Date.now()<Date.parse("2027-02-01T00:00:00Z");
 const places=pages.slice(1,12).map((page,i)=>i===0?{...page,title:"Explore the Arcade",copy:"You’ll find our Arcade in the village, or tap Arcade to go straight there. Come on, let’s have a look inside."}:page);
 return [intro,home,...places,...(seasonal?[pages[12]]:[]),profile];
}
const seenMemory=new Set(),states=new WeakMap();
const key=owner=>"elfington-january-welcome-2027:"+owner;
const $=(dialog,selector)=>dialog.querySelector(selector);
function seen(owner){try{return seenMemory.has(owner)||localStorage.getItem(key(owner))==="1"}catch{return seenMemory.has(owner)}}
function acknowledge(owner){if(!owner)return;seenMemory.add(owner);try{localStorage.setItem(key(owner),"1")}catch{}}
function isMessage(message){return message===notice||message===freshNotice}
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
 const pages=state.pages,page=pages[index];state.index=index;
 state.view.dataset.kind=page.kind;
 const heading=$(state.view,"h2"),art=$(state.view,".january-art"),copy=$(state.view,".january-copy"),detail=$(state.view,".january-detail");
 heading.textContent=page.title;
 const speaker=$(state.view,".january-speaker");if(!speaker.getAttribute("src"))speaker.src=from+"elfington/mayor-may-aura-idle.svg";
 art.hidden=!page.image;art.parentElement.hidden=!page.image;if(page.image){art.src=page.image;art.alt=page.alt;}else art.removeAttribute("src");
 copy.textContent=page.copy;detail.textContent=page.detail||"";detail.hidden=!page.detail;
 $(state.view,".january-progress").textContent="PAGE "+(index+1)+" OF "+pages.length;
 $(dialog,"#competitorFinaleBack").hidden=index===0;
 $(dialog,"#competitorMessageAck").textContent=index===pages.length-1?"Got it":"Next ›";
 state.skip.hidden=index===pages.length-1;
 if(focus){state.view.scrollTop=0;$(dialog,".modal").scrollTop=0;$(dialog,".auth-modal-scroll").scrollTop=0;heading.focus({preventScroll:true})}
}
function open(dialog,message){
 reset(dialog);
 if(!isMessage(message))return false;
 const head=$(dialog,"#competitorMessageTitle"),body=$(dialog,"#competitorMessageBody"),back=$(dialog,"#competitorFinaleBack"),ack=$(dialog,"#competitorMessageAck"),crest=$(dialog,".modal-crest"),kicker=$(dialog,".kicker"),status=$(dialog,"#competitorMessageStatus");
 if(!head||!body||!back||!ack||!crest||!kicker||!status)return false;
 const view=document.createElement("section");view.className="january-message";
 view.innerHTML='<h2 id="januaryWelcomeHeading" tabindex="-1"></h2><div class="january-narration"><img class="january-speaker" alt="May Aura the Mayor"><div class="january-copy-group"><p class="january-copy"></p><p class="january-detail" hidden></p></div></div><div class="january-art-slot" hidden><img class="january-art" alt="" hidden></div><p class="january-progress" aria-live="polite"></p>';
 status.before(view);
 const skip=document.createElement("button");skip.type="button";skip.className="january-skip text-button";skip.textContent="Skip introduction";
 $(dialog,"#competitorMessageButtons").after(skip);
 const state={pages:message.fresh?newcomerPages():pages,index:0,view,skip,crest,kicker,crestSrc:crest.getAttribute("src"),crestAlt:crest.alt,kickerText:kicker.textContent,skipping:false};
 states.set(dialog,state);dialog.classList.add("january-organiser");
 crest.src=from+"elfington/wordmark.svg";crest.alt="Elfington";kicker.textContent="MAY AURA THE MAYOR";
 head.hidden=true;body.hidden=true;dialog.setAttribute("aria-labelledby","januaryWelcomeHeading");dialog.removeAttribute("aria-describedby");
 back.onclick=()=>{if(!ack.disabled&&state.index>0)show(dialog,state.index-1,true)};
 skip.onclick=()=>{if(!ack.disabled){state.skipping=true;ack.click()}};
 show(dialog,0);return true;
}
function advance(dialog){
 const state=states.get(dialog);if(!state||state.skipping||state.index===state.pages.length-1)return false;
 if(!$(dialog,"#competitorMessageAck").disabled)show(dialog,state.index+1,true);
 return true;
}
window.ElfJanuaryWelcome=Object.freeze({message:()=>notice,freshMessage:()=>freshNotice,isMessage,seen,acknowledge,open,advance,reset});
})();
