(()=>{
"use strict";
const E=window.FebruaryHeart,R=E.RULES,app=document.getElementById("app"),asset="art/",shared="../../../../";
const q=s=>app.querySelector(s),fmt=n=>Number(n).toLocaleString("en-GB"),ratio=n=>Math.min(1,Math.max(0,n/R.goal)),day=()=>String(community.day)+" February 2027";
let community=E.community(),screen="village",round=null,roundSeed=240227,raf=0,lastFrame=0,elapsed=0,lastActorKey="",lastCountdown="",sound=false,lastVisualTotal=0,finishAt=null;
const params=new URLSearchParams(location.search),native=params.get("native")==="1";
if(native){document.documentElement.classList.add("native-court");try{const saved=JSON.parse(params.get("state"));if(saved&&E.FIXTURES[saved.fixture])community=saved;}catch{}lastVisualTotal=community.total;}
function publish(){if(native)parent.postMessage({type:"feb-preview-state",state:community},"*");}
function backToVillage(){if(native)parent.postMessage({type:"feb-preview-back"},"*");else renderVillage();}
const audioFiles={mark:"select.ogg",miss:"error.ogg",wrong:"error.ogg",pair:"collect.ogg"};
function effectSound(type){if(!sound||!audioFiles[type])return;try{const a=new Audio("../../../../../games/shared/audio/"+audioFiles[type]);a.volume=.25;void a.play().catch(()=>{});}catch{}}
const HEART="M160 150C137 138 54 89 54 52C54 8 110-2 160 38C210-2 266 8 266 52C266 89 183 138 160 150Z";
function heartIcon(fill="#f4d5c3",stroke="#9b5060"){return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28C12 25 2 18 2 10 2 2 11 0 16 7 21 0 30 2 30 10 30 18 20 25 16 28Z" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.4" stroke-linejoin="round"/><path d="M7 7Q11 4 13 8" fill="none" stroke="#fff3df" stroke-width="1.6" stroke-linecap="round"/></svg>'}
function symbolIcon(key){const s=E.symbol(key);if(!s)return "";return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+s.path+'" fill="'+s.color+'" fill-rule="evenodd" stroke="'+s.color+'" stroke-width="'+(key==="leaf"?1.4:.45)+'" stroke-linejoin="round"/></svg>'}
function reviewBar(){
 const options=Object.entries(E.FIXTURES).map(([key,f])=>'<option value="'+key+'"'+(key===community.fixture?' selected':'')+'>'+f.label+'</option>').join("");
 return '<aside class="review-bar" aria-label="Synthetic review controls; targets and daily cap provisional"><label for="reviewScenario">Preview</label><select id="reviewScenario">'+options+'</select><button id="nextDay" type="button" '+(community.day>=R.days?'disabled':'')+'>Next day</button></aside>';
}
function brandBand(){return '<header class="brand-band"><img src="'+shared+'elfington/wordmark.svg" alt="Elfington"><div class="brand-info"><strong>February Festival</strong><small>'+day()+'</small></div></header>'}
function topRow(title,desc,back=true,right=""){return '<header class="top-row">'+(back?'<button type="button" class="back" id="goBack" aria-label="Back">‹</button>':'<span class="back-spacer"></span>')+'<div class="copy"><h1>'+title+'</h1>'+(desc?'<p>'+desc+'</p>':'')+'</div>'+(right||'<span class="back-spacer"></span>')+'</header>'}
function heartSculpture(progress,id="court",markers=true,from=progress){
 const fill=Math.max(0,Math.min(1,progress)),old=Math.max(0,Math.min(1,from)),h=149;
 const y=150-fill*h,oldY=150-old*h;
 const cuts=[100,75,50,25].map(p=>{const py=150-(p/100)*h;return '<path d="M55 '+py+'H265" stroke="#fdf5d9" stroke-width="1.5" opacity=".66" clip-path="url(#'+id+'clip)" />'+(markers?'<path d="M273 '+py+'h9" stroke="#9a7243" stroke-width="1.7" stroke-linecap="round"/><circle cx="286" cy="'+py+'" r="3.5" fill="'+(fill>=p/100?'#c46c79':'#e0d6bf')+'" stroke="#a37d4c" stroke-width="1"/><text x="293" y="'+(py+3.8)+'" fill="'+(fill>=p/100?'#9a455c':'#705a3d')+'" font-size="10.5" font-weight="700">'+p+'%</text>':'');}).join("");
 return '<defs><clipPath id="'+id+'clip"><path d="'+HEART+'"/></clipPath><linearGradient id="'+id+'glass" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fff6e8"/><stop offset=".55" stop-color="#dbcdd0"/><stop offset="1" stop-color="#b6a5ad"/></linearGradient><linearGradient id="'+id+'liquid" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#f5b1b2"/><stop offset=".38" stop-color="#d76179"/><stop offset="1" stop-color="#943b56"/></linearGradient><linearGradient id="'+id+'gold" x1="0" y1="0" x2=".75" y2="1"><stop stop-color="#fff1af"/><stop offset=".37" stop-color="#e7bc70"/><stop offset=".75" stop-color="#b17d40"/><stop offset="1" stop-color="#8d6336"/></linearGradient><linearGradient id="'+id+'plinth" x2=".4" y2="1"><stop stop-color="#e4d3b6"/><stop offset="1" stop-color="#b79874"/></linearGradient></defs>'+
 '<ellipse cx="160" cy="181" rx="75" ry="9" fill="#8a7866" opacity=".27"/><path d="M125 154H195L203 169H117Z" fill="url(#'+id+'gold)" stroke="#83633f" stroke-width="2"/><path d="M106 169H214L224 181H96Z" fill="url(#'+id+'plinth)" stroke="#8e7355" stroke-width="2"/><rect x="128" y="172" width="64" height="8" rx="2" fill="#f7e6b9" stroke="#b28c53" stroke-width="1"/><path d="'+HEART+'" fill="url(#'+id+'glass)" stroke="#8a643b" stroke-width="9" stroke-linejoin="round"/>'+
 '<g clip-path="url(#'+id+'clip)"><path d="M51 45Q156 32 268 52M51 74Q160 60 268 82M50 101Q161 84 267 111" fill="none" stroke="#fcf4e5" stroke-width="1.3" opacity=".35"/><g transform="translate(0 '+(y<150?y-1:150)+')"'+(from!==progress?' class="liquid-rise" data-start-offset="'+(oldY-y)+'"':'')+'><rect x="45" y="0" width="230" height="158" fill="url(#'+id+'liquid)"/><path d="M45 1Q100-5 160 0T275 1" fill="none" stroke="#ffd0c1" stroke-width="2" opacity=".96"/></g></g>'+
 (markers?'<rect x="271" y="-5" width="56" height="128" rx="8" fill="#fff9e9" stroke="#bda270" stroke-width=".9" opacity=".96"/>':'')+cuts+'<path d="'+HEART+'" fill="none" stroke="url(#'+id+'gold)" stroke-width="6" stroke-linejoin="round"/><path d="M67 44C78 20 108 12 138 28M65 51L62 63" stroke="#fff9ea" stroke-width="5" stroke-linecap="round" fill="none" opacity=".68"/><path d="M80 121Q93 135 115 145M207 145Q229 135 241 120" stroke="#f4d39e" stroke-width="2.3" stroke-linecap="round" fill="none"/><g fill="#ffecc6" stroke="#b98c43"><path d="M39 43L42 49 48 52 42 55 39 61 36 55 30 52 36 49Z"/><path d="M270 7L273 13 279 16 273 19 270 25 267 19 261 16 267 13Z"/></g>';
}
function attachReview(){
 q("#reviewScenario")?.addEventListener("change",e=>{community=E.community(e.target.value);lastVisualTotal=community.total;screen==="court"?renderCourt():renderVillage();});
 q("#nextDay")?.addEventListener("click",()=>{if(E.nextDay(community)){screen==="court"?renderCourt():renderVillage();}});
}
function setScreen(name,html,review=true){
 cancelAnimationFrame(raf);raf=0;screen=name;app.dataset.screen=name;app.innerHTML=(review?reviewBar():"")+(native?"":brandBand())+html;attachReview();publish();
}
function mapArt(){
 return '<svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMin meet" role="img" aria-label="Elfington village, Cupid’s Court replacing Wellness attraction for February"><rect width="400" height="720" fill="#f5fbfc"/><image href="'+asset+'village.svg" x="0" y="0" width="400" height="520"/><image href="'+asset+'village-extension.svg" x="0" y="520" width="400" height="200"/><image href="'+shared+'village-house/hall-cabinet-complete.svg" x="175" y="126" width="50" height="62" preserveAspectRatio="xMidYMid meet"/><image href="'+asset+'court-building.svg" x="12" y="100" width="172" height="180"/><g transform="translate(36 111) scale(.39)">'+heartSculpture(ratio(community.total),"mapHeart",false)+'</g><g transform="translate(100 288)"><path d="M-76-14H76L73 10H-73Z" fill="#8e4860" stroke="#65402c" stroke-width="2"/><path d="M-70-10H70M-70 6H70" stroke="#e4b687" stroke-width=".8"/><text y="2" font-family="Georgia,serif" text-anchor="middle" font-size="13" font-weight="700" fill="#fff2d4">Cupid’s Court</text></g><g id="mapCourt" role="button" tabindex="0" aria-label="Visit Cupid’s Court"><rect x="12" y="100" width="172" height="200" rx="10" fill="transparent"/></g></svg>';
}
function renderVillage(){
 setScreen("village",'<section class="screen village-screen"><div class="village-title-block"><h1>Welcome to February</h1><p>Kindness is growing in the village.</p></div><div class="map-art">'+mapArt()+'<div class="village-progress"><span>Community Heart</span><div class="tiny-track" aria-hidden="true"><i style="width:'+Math.round(ratio(community.total)*100)+'%"></i></div><strong>'+Math.floor(ratio(community.total)*100)+'%</strong></div></div><button type="button" class="primary" id="visitCourt">'+heartIcon()+'Visit Cupid’s Court</button></section>');
 q("#visitCourt").onclick=renderCourt;q("#mapCourt").onclick=renderCourt;q("#mapCourt").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();renderCourt();}};
 const container=q(".map-art"),map=container.querySelector("svg"),rect=container.getBoundingClientRect(),height=Math.max(520,Math.min(720,400*rect.height/Math.max(1,rect.width)));
 map.setAttribute("viewBox","0 0 400 "+height);
}
function rewardHTML(item){
 return '<button type="button" class="reward '+(item.reached?'reached ':'')+(item.earned?'earned':'')+'" data-reward="'+item.key+'" aria-label="'+item.name+', '+item.percent+'%, '+(item.earned?'earned':item.reached?'milestone reached, not yet qualified':'locked')+'"><span class="pct">'+item.percent+'%</span><img src="'+asset+item.art+'" alt=""><span class="name">'+item.name+'</span><span class="state">'+(item.earned?'✓ Earned':item.reached?'Reached':'Locked')+'</span></button>';
}
function showReward(key){
 const item=E.rewardRows(community).find(r=>r.key===key);if(!item)return;
 const overlay=document.createElement("div");overlay.className="reward-popup";overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-label",item.name);
 const message=item.earned?"Exclusive reward earned in this preview.":item.reached?"Community milestone reached. Contribute five pairs this month to qualify.":"Unlock at "+fmt(item.at)+" community pairs when you have contributed five pairs.";
 overlay.innerHTML='<article><img src="'+asset+item.art+'" alt="'+item.name+'"><h2>'+item.name+'</h2><p>'+message+'</p><button class="secondary" type="button">Close</button></article>';app.append(overlay);const button=overlay.querySelector("button");button.onclick=()=>overlay.remove();button.focus();
}
function showHelp(){
 const overlay=document.createElement("div");overlay.className="reward-popup";overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-label","How to play Cupid");
 overlay.innerHTML='<article><div class="help-symbols">'+symbolIcon("star")+heartIcon("#c7657a","#94536a")+symbolIcon("star")+'</div><h2>How to play</h2><p>Shoot one elf, then find another with the same symbol.</p><p>18 arrows · 45 seconds<br>Wrong symbols and misses use an arrow.</p><p>Each matching pair contributes to the Community Heart, up to your daily limit.</p><button class="secondary" type="button">Got it</button></article>';
 app.append(overlay);const button=overlay.querySelector("button");button.onclick=()=>overlay.remove();button.focus();
}
function renderCourt(){
 const rows=E.rewardRows(community),pct=Math.floor(ratio(community.total)*100),cap=Math.max(0,R.dailyCap-community.today);
 const bonus=community.bonusOpen?'<button class="stretch" type="button" id="bonusReward" aria-label="Golden Heart statue, stretch reward"><img src="'+asset+E.BONUS.art+'" alt=""><div class="copy"><strong>'+(community.total>=R.stretch?'✓ Golden Heart achieved':'Golden Heart stretch')+'</strong><div class="tiny-track"><i style="width:'+Math.min(100,Math.max(0,(community.total-R.goal)/(R.stretch-R.goal)*100))+'%"></i></div></div><span>'+fmt(Math.min(R.stretch,community.total))+' / '+fmt(R.stretch)+'</span></button>':'';
 const from=ratio(lastVisualTotal);lastVisualTotal=community.total;
 setScreen("court",'<section class="screen court-screen">'+topRow("Cupid’s Court","Fill our Community Heart!",true,'<button type="button" class="back" id="courtHelp" aria-label="How to play">?</button>')+'<div class="heart-card"><svg viewBox="0 -4 330 188" role="img" aria-label="Community Heart '+pct+' percent filled" preserveAspectRatio="xMidYMid meet">'+heartSculpture(ratio(community.total),"courtHeart",true,from)+'</svg><div class="heart-caption"><strong>'+pct+'%</strong> &nbsp; '+fmt(Math.min(community.total,R.goal))+' / '+fmt(R.goal)+' pairs<small>'+fmt(community.monthPairs)+' of your pairs this month · '+community.today+'/'+R.dailyCap+' today</small></div></div><section class="milestone-wrap"><p class="milestone-heading"><span>Exclusive milestone rewards</span><span>'+rows.filter(r=>r.earned).length+' earned</span></p><div class="milestones">'+rows.slice(0,4).map(rewardHTML).join("")+'</div></section>'+bonus+'<p class="qualification">'+(community.monthPairs>=R.qualification?'✓ You qualify for reached rewards':'Contribute '+Math.max(0,R.qualification-community.monthPairs)+' more pairs to qualify')+'</p><button type="button" class="primary" id="playCupid">'+heartIcon()+(cap>0?'Play Cupid':'Play Cupid (practice)')+'</button></section>');
 q("#goBack").onclick=backToVillage;q("#playCupid").onclick=startGame;q("#courtHelp").onclick=showHelp;
 for(const button of app.querySelectorAll("[data-reward]"))button.onclick=()=>showReward(button.dataset.reward);
 q("#bonusReward")?.addEventListener("click",()=>showReward("golden"));
 const filled=q(".liquid-rise");if(filled&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
  const off=Number(filled.dataset.startOffset),base=filled.getAttribute("transform");
  filled.setAttribute("transform",base+" translate(0 "+off+")");
  const begin=performance.now();
  function animate(now){if(!filled.isConnected)return;const progress=Math.min(1,(now-begin)/650);filled.setAttribute("transform",base+" translate(0 "+(off*(1-(1-Math.pow(1-progress,3))))+")");if(progress<1)requestAnimationFrame(animate);}
  requestAnimationFrame(animate);
 }
}
function speakerArt(){return '<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9H8L13 4V20L8 15H4Z" fill="#4d735f" stroke="#345744" stroke-width="1.4"/><path d="M16 8Q20 12 16 16M19 5Q25 12 19 19" fill="none" stroke="#4d735f" stroke-width="1.6" stroke-linecap="round"/>'+(sound?'':'<path d="M3 3L21 21" stroke="#a7445c" stroke-width="2.5" stroke-linecap="round"/>')+'</svg>';}
function soundButton(){return '<button type="button" class="back" id="soundToggle" aria-label="Sound '+(sound?"on":"off")+'" aria-pressed="'+sound+'">'+speakerArt()+'</button>'}
function startGame(){
 round=E.newRound(++roundSeed);elapsed=0;lastFrame=0;lastActorKey="";lastCountdown="";finishAt=null;
 setScreen("game",'<section class="screen play-screen">'+topRow("Cupid","Match the elves’ symbols",false,soundButton())+'<div class="scorebar"><div><small>TIME</small><strong id="clock">'+R.seconds+'</strong></div><div><small>ARROWS</small><strong id="arrows">'+R.arrows+'</strong></div><div><small>PAIRS</small><strong id="pairs">0</strong></div><div><small>SCORE</small><strong id="score">0</strong></div></div><div class="game-timer" aria-hidden="true"><i id="timerBar"></i></div><div class="hint" id="hint">Shoot an elf, then match its symbol.</div><div class="board" id="board" role="group" aria-label="Cupid matching play area"><div class="cupid-player" aria-hidden="true"><svg class="cupid-wings" viewBox="0 0 80 70"><g fill="#fff8e2" stroke="#bc9b70" stroke-width="1.5" stroke-linejoin="round"><path d="M40 45Q25 12 4 5Q5 21 14 31Q7 27 2 26Q6 42 22 47Q13 45 10 46Q21 59 39 55Z"/><path d="M40 45Q55 12 76 5Q75 21 66 31Q73 27 78 26Q74 42 58 47Q67 45 70 46Q59 59 41 55Z"/><path d="M13 20Q26 33 38 47M67 20Q54 33 42 47" fill="none" stroke="#d8c7a4" stroke-width="1.5"/></g></svg><img src="art/cupid.svg" alt=""><svg class="cupid-bow" viewBox="0 0 28 40"><path d="M8 3Q29 20 8 37M8 3L8 37" fill="none" stroke="#825226" stroke-width="3.5" stroke-linecap="round"/><path d="M9 4Q27 20 9 36" fill="none" stroke="#e9bb66" stroke-width="2" stroke-linecap="round"/><path d="M4 20H22" stroke="#e6bb66" stroke-width="2"/><path d="M20 16Q17 12 15 16Q13 20 20 24Q27 20 25 16Q23 12 20 16Z" fill="#d8667e" stroke="#f8d8a2" stroke-width=".8"/></svg></div><div class="targets" id="targets"></div><svg class="effects" id="effects" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg></div><footer class="cupid-footer"><span class="remaining" id="remaining">'+(community.today>=R.dailyCap?'Daily contribution complete · practice':(R.dailyCap-community.today)+' pairs left to contribute today')+'</span><button class="secondary" type="button" id="finishRound">Finish round</button></footer></section>',false);
 q("#soundToggle").onclick=()=>{sound=!sound;q("#soundToggle").innerHTML=speakerArt();q("#soundToggle").setAttribute("aria-label","Sound "+(sound?"on":"off"));q("#soundToggle").setAttribute("aria-pressed",String(sound));};
 q("#finishRound").onclick=finishGame;
 const boardRect=q("#board").getBoundingClientRect();round.aspect=Math.max(.25,Math.min(3,boardRect.width/boardRect.height));
 q("#board").addEventListener("pointerdown",event=>{
  if(event.button!==0&&event.pointerType==="mouse")return;event.preventDefault();
  const r=event.currentTarget.getBoundingClientRect();fire((event.clientX-r.left)/r.width,(event.clientY-r.top)/r.height);
 });
 paintGame();raf=requestAnimationFrame(frame);
}
function paintGame(){
 if(screen!=="game"||!round)return;
 const actorKey=round.actors.map(a=>a.id+":"+a.matched).join(",")+"|"+round.selected;
 if(actorKey!==lastActorKey){
  // Only change the target DOM when roster/selection changes, not every animation frame.
  lastActorKey=actorKey;
  const host=q("#targets"),existing=new Map([...host.children].map(el=>[Number(el.dataset.id),el]));
  for(const actor of round.actors){
   let b=existing.get(actor.id),s=E.symbol(actor.key);
   if(!b){
    b=document.createElement("button");b.type="button";b.className="target";b.dataset.id=actor.id;b.dataset.symbol=actor.key;
    b.setAttribute("aria-label",s.label+" elf");b.style.setProperty("--symbol",s.color);b.style.setProperty("--light",s.light);
    b.innerHTML='<img class="avatar" src="'+asset+'elf-'+actor.art+'.svg" alt="" draggable="false"><span class="badge">'+symbolIcon(actor.key)+'</span><span class="marker"></span>';
    b.onclick=e=>{if(e.detail!==0||actor.matched)return;const p=E.positions(round,round.elapsed).find(p=>p.actor.id===actor.id);if(p)fire(p.x,p.y);};
    host.append(b);
   }else existing.delete(actor.id);
   b.classList.toggle("selected",round.selected===actor.id);b.classList.toggle("matched",actor.matched);
   b.disabled=actor.matched;b.querySelector(".marker").textContent=actor.matched?"PAIR":round.selected===actor.id?"MATCH ME":"";
  }
  for(const b of existing.values())b.remove();
 }
 for(const p of E.positions(round,round.elapsed)){
  const el=q('.target[data-id="'+p.actor.id+'"]');if(!el)continue;
  el.style.left=p.x*100+"%";el.style.top=p.y*100+"%";el.style.width=p.width*100+"%";el.style.height=p.height*100+"%";
 }
 const remaining=Math.max(0,Math.ceil(R.seconds-round.elapsed/1000));
 const display=[remaining,round.arrows,round.pairs,round.score].join("|");
 if(display!==lastCountdown){lastCountdown=display;q("#clock").textContent=remaining;q("#arrows").textContent=round.arrows;q("#pairs").textContent=round.pairs;q("#score").textContent=fmt(round.score);}
 q("#timerBar").style.transform="scaleX("+Math.max(0,1-round.elapsed/(R.seconds*1000))+")";
}
function frame(now){
 if(screen!=="game"||!round)return;
 if(lastFrame&&!document.hidden)elapsed+=Math.max(0,Math.min(250,now-lastFrame));
 lastFrame=now;E.advance(round,elapsed);
 paintGame();
 if(round.elapsed>=R.seconds*1000||finishAt!==null&&now>=finishAt){finishGame();return;}
 raf=requestAnimationFrame(frame);
}
document.addEventListener("visibilitychange",()=>{lastFrame=0;});
function fire(x,y){
 if(!round||screen!=="game"||finishAt!==null)return;
 const elapsedNow=Math.max(round.elapsed,Math.floor(elapsed)),prior=E.positions(round,elapsedNow);
 const result=E.shoot(round,x,y,elapsedNow);
 if(result.type==="ignored")return;
 effectSound(result.type);
 const hint=q("#hint"),mark=result.type==="mark",pair=result.type==="pair";
 if(mark){const s=E.symbol(result.key);hint.innerHTML=symbolIcon(s.key)+" Match the "+s.label.toLowerCase()+" elf!";}
 else if(pair)hint.textContent=round.streak>1?round.streak+" in a row! Lovely match.":"Lovely match! Find another pair.";
 else hint.textContent=result.type==="wrong"?"Different symbols! Find a new pair.":"Missed! Find a new pair.";
 paintGame();showShot(result,prior);
 if(round.arrows===0)finishAt=performance.now()+560;
}
function showShot(result,positionsBefore){
 const svg=q("#effects");if(!svg)return;
 const hit=positionsBefore.find(p=>p.actor.id===result.id),target=hit?{x:hit.x,y:hit.y}:{x:result.x,y:result.y};
 const x=target.x*100,y=target.y*100,boardRect=q("#board").getBoundingClientRect(),bowRect=q(".cupid-bow").getBoundingClientRect(),ox=(bowRect.left+bowRect.width*.65-boardRect.left)/boardRect.width*100,oy=(bowRect.top+bowRect.height*.5-boardRect.top)/boardRect.height*100,color=result.type==="pair"?"#e2ad58":result.type==="wrong"||result.type==="miss"?"#a88078":"#d7657e";
 svg.replaceChildren();
 const g=document.createElementNS("http://www.w3.org/2000/svg","g");
 const motion=matchMedia("(prefers-reduced-motion: reduce)").matches?"":'<animateMotion dur=".22s" path="M'+ox+' '+oy+'L'+x+' '+y+'" rotate="auto" fill="freeze"/>';
 const arrow='<g '+(!motion?'transform="translate('+x+' '+y+')"':'')+'><path d="M-8 0H0" stroke="#9f713d" stroke-width="1.3" stroke-linecap="round"/><path d="M-8-1.25L-6 0-8 1.25" fill="none" stroke="#d9b66b" stroke-width="1"/><path d="M0 0C-1.8-1.9-.9-3.0.4-2.5C1.8-3.0 2.7-1.9 1.3-.3L.4 1Z" fill="#d9617b" stroke="#fbe4b0" stroke-width=".35"/>'+motion+'</g>';
 let extra='';
 if(result.type==="pair"){
  const previous=positionsBefore.find(p=>p.actor.id===result.previous);
  if(previous){
   const px=previous.x*100,py=previous.y*100,mx=(x+px)/2,my=(y+py)/2;
   extra+='<path d="M'+px+' '+py+'Q'+mx+' '+(my-12)+' '+x+' '+y+'" fill="none" stroke="#fff0bb" stroke-width="3.2" stroke-linecap="round" opacity=".8"/><path d="M'+px+' '+py+'Q'+mx+' '+(my-12)+' '+x+' '+y+'" fill="none" stroke="#d7a54e" stroke-width="1.45" stroke-dasharray="3 2" stroke-linecap="round"/>';
   for(let i=0;i<8;i++){const angle=i*Math.PI/4,dx=Math.cos(angle)*7,dy=Math.sin(angle)*8;extra+='<path class="confetti" d="M'+(mx+dx)+' '+(my+dy-2)+'l1.2 2-1.2 2-1.2-2Z" fill="'+(i%2?'#f6d58b':'#d75f78')+'" stroke="#fff0d0" stroke-width=".3"/>';}
  }
 }
 const label=result.type==="pair"?"+"+(100+Math.min(4,result.streak-1)*25):result.type==="wrong"?"Wrong symbol":result.type==="miss"?"Miss":"";
 if(label)extra+='<g class="floating"><text x="'+Math.min(82,Math.max(18,x))+'" y="'+Math.max(10,y-5)+'" text-anchor="middle" font-family="system-ui,sans-serif" font-size="4.4" font-weight="800" fill="'+(result.type==="pair"?"#fff2bf":"#ffe9e1")+'" stroke="#604337" stroke-width=".65" paint-order="stroke fill">'+label+'</text></g>';
 g.innerHTML='<path class="beam" d="M'+ox+' '+oy+'L'+x+' '+y+'" stroke="'+color+'" stroke-width="1" stroke-linecap="round" fill="none" opacity=".75"/>'+arrow+extra;
 svg.append(g);setTimeout(()=>g.remove(),540);
}
function finishGame(){
 if(screen!=="game"||!round)return;cancelAnimationFrame(raf);raf=0;
 const result=E.settle(community,round);if(!result)return;
 lastVisualTotal=community.total-result.addedToHeart;
 const unlocked=E.rewardRows(community).filter(item=>result.unlocked.includes(item.key));
 const awards=unlocked.map(item=>'<img src="'+asset+item.art+'" alt=""><span>'+item.name+'</span>').join("");
 const title=result.pairs>0?"Friends matched!":"Keep practising!";
 setScreen("result",'<section class="screen result-screen"><img class="result-emblem" src="'+asset+'reward-lantern.svg" alt=""><h1>'+title+'</h1><p>'+result.pairs+' '+(result.pairs===1?"pair":"pairs")+' matched · Best streak '+result.bestStreak+'</p><div class="result-metrics"><div><strong>'+fmt(result.score)+'</strong><small>Game score</small></div><div><strong>+'+result.credit+'</strong><small>Pairs contributed</small></div></div>'+(awards?'<div class="result-awards">✓ '+awards+'</div>':'')+(result.bonusOpened?'<p>Community Heart full early! Golden Heart stretch unlocked.</p>':'')+'<div class="result-heart">Community Heart '+Math.floor(ratio(community.total)*100)+'% · '+community.today+'/'+R.dailyCap+' contributed today</div><button type="button" class="primary" id="returnCourt">'+heartIcon()+'Back to Community Heart</button><button type="button" class="secondary" id="again">'+(result.capReached?'Play again (practice)':'Play again')+'</button></section>',false);
 q("#returnCourt").onclick=renderCourt;q("#again").onclick=startGame;
}
if(native)renderCourt();else renderVillage();
})();
