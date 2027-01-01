(function(){
"use strict";
const $=id=>document.getElementById(id);
const games=[
 {
  "key": "north-pole-pizzeria",
  "name": "Cookie Creation",
  "path": "north-pole-pizzeria",
  "desc": "Cut, bake, frost and decorate Christmas cookies against the clock.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "jigsaw",
  "name": "Jigsaw",
  "path": "jigsaw",
  "desc": "Complete one Christmas puzzle. Choose image difficulty and piece count; faster solutions relative to difficulty earn more points.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "tiny-ski-run",
  "name": "Frostpeak Downhill",
  "path": "tiny-ski-run",
  "desc": "Race down the festive ski course.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "word-salad",
  "name": "Word Salad",
  "path": "word-salad",
  "desc": "Find all hidden words in a grid of letters.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "santa-invaders",
  "name": "Snowball Defence",
  "path": "santa-invaders",
  "desc": "Defend against an invasion.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "christmas-potion-sort",
  "name": "Santa’s Syrup Sort",
  "path": "christmas-potion-sort",
  "desc": "Sort festive syrup flavours into bottles. Complete Christmas orders until you run out of moves.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "snowy-sweets",
  "name": "Snowy Sweets",
  "path": "snowy-sweets",
  "desc": "Play the festive sweets challenge.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "workshop-watch",
  "name": "Workshop Watch",
  "path": "workshop-watch",
  "desc": "Defend Santa's workshop.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "christmas-dash",
  "name": "North Pole Dash",
  "path": "christmas-dash",
  "desc": "Run through the North Pole.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "ice-links",
  "name": "Ice Links",
  "path": "bridgebound",
  "desc": "Solve five ice-bridge puzzles.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "snowball-knockdown",
  "name": "Snowball Knockdown",
  "path": "snowball-knockdown",
  "desc": "Clear increasingly difficult can towers until you run out of snowballs.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "festive-blocks",
  "name": "Festive Blocks",
  "path": "festive-blocks",
  "desc": "Arrange falling blocks.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "santas-sorting-shift",
  "name": "Santa’s Sorting Shift",
  "path": "santas-sorting-shift",
  "desc": "Sort the workshop deliveries.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "fourfold",
  "name": "FourFold",
  "path": "fourfold",
  "desc": "Solve interconnected word and logic puzzles.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "snowy-crossing",
  "name": "Snowy Crossing",
  "path": "snowy-crossing",
  "desc": "Cross the icy route.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "santas-arrow-escape",
  "name": "Santa’s Arrow Escape",
  "path": "santas-arrow-escape",
  "desc": "Solve arrow escape puzzles.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "block-breaker",
  "name": "Ice Breaker",
  "path": "block-breaker",
  "desc": "Break the winter blocks.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "snow-shoveller",
  "name": "Snow Vacuum",
  "path": "snow-shoveller",
  "desc": "Clear snow and rescue frozen friends.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "gift-bubble-shooter",
  "name": "Bauble Burst",
  "path": "gift-bubble-shooter",
  "desc": "Match Christmas ornaments.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "santa-letter-sort",
  "name": "Santa’s Letter Sort",
  "path": "santa-letter-sort",
  "desc": "Sort Santa's post.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "chimney-drop-in",
  "name": "Chimney Drop-In",
  "path": "chimney-drop-in",
  "desc": "Deliver presents down the chimney.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "present-stack",
  "name": "Santa’s Present Stack",
  "path": "present-stack",
  "desc": "Push presents into complete rows, jump over stacks and dodge falling gifts.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "shift-in-maze",
  "name": "Shifting Maze",
  "path": "shift-in-maze",
  "desc": "Shift the snowy maze, collect Christmas treasures and race three elf rivals back home.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 },
 {
  "key": "christmas-village-hunt",
  "name": "Christmas Village Hunt",
  "path": "christmas-village-hunt",
  "entry": "v4.html",
  "desc": "Fill Santa’s sleigh with 12 presents. Explore different practice villages and a separate official village. Cottage deliveries are optional.",
  "measure": "points",
  "higher": true,
  "status": "Needs review"
 }
];

const conf=window.ELFLYMPICS_CONFIG||{};
const workshop=conf.environment==="workshop";
const ready=!!(conf.supabaseUrl&&conf.publishableKey);
// Feature availability is independent of environment isolation.
const expandedFeatures=ready&&!workshop&&(conf.expandedFeatures===true||conf.isolated===true);
const base=String(conf.supabaseUrl||"").replace(/\/$/,"");
const state={session:null,profile:null,events:[],attempts:[],standings:[],selected:null,boardDay:null,race:null,view:"home",authMode:"login"};

const snowPreviewKey="elflympics-private-snow-clean-v2:";
let snowFrameOwner=null,snowPreviewData=null,snowFrame=null,snowOpenSerial=0,snowOpening=false,snowNoticeSeen='',snowNotice=null,snowCoverageDialog=null,snowCoverageSerial=0;

let winterLive=null,winterUiOwner=null,winterLastCheck=0,winterCheckOwner=null,winterSyncFlight=null,winterSyncOwner=null,winterPracticeBusy=false,winterShotBusy=0;
const winterAckPending=new Map(),winterPracticeMemory=new Map(),winterShotMemory=new Map();
const winterUUID=x=>typeof x==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
function winterSnapshot(owner=state.session?.user?.id){return winterLive?.owner===owner&&winterLive?.data?.enabled===true?winterLive.data:null;}
function winterServerActive(owner=state.session?.user?.id){return !!winterSnapshot(owner);}
function snowPreviewEnabled(){const owner=state.session?.user?.id;return !workshop&&!!owner&&!familyAuthPending&&!moderationLocked()&&winterServerActive(owner)&&releaseAnnouncementSeen(owner);}
function winterCurrent(owner){return !workshop&&ready&&!!owner&&state.session?.user?.id===owner&&state.profile?.id===owner&&!familyAuthPending&&!familyBusyFlag&&!moderationLocked();}
async function winterRPC(owner,name,body,attempts=1){
 let error;
 for(let i=0;i<attempts;i++){
  if(!winterCurrent(owner))throw Error("Select the original competitor.");
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
  try{return await api("rpc/"+name,{method:"POST",body,expectedOwner:owner,signal:controller.signal});}
  catch(e){error=e;}
  finally{clearTimeout(timer);}
  if(i+1<attempts)await new Promise(r=>setTimeout(r,300));
 }
 throw error||Error("Winter service unavailable");
}
function winterStore(prefix,memory,p){
 memory.set(p.id,p);
 try{localStorage.setItem(prefix+p.id,JSON.stringify(p));}catch(_){}
}
function winterStored(prefix,memory,owner){
 const rows=new Map(memory);
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(prefix))continue;try{const p=JSON.parse(localStorage.getItem(k));if(p&&winterUUID(p.id)&&k===prefix+p.id&&!rows.has(p.id))rows.set(p.id,p);}catch(_){}}}catch(_){}
 return [...rows.values()].filter(p=>p.owner===owner&&winterUUID(p.id)&&Number.isFinite(p.expiresAt));
}
function winterForget(prefix,memory,p){
 memory.delete(p.id);try{localStorage.removeItem(prefix+p.id);}catch(_){}
}
const winterPracticePrefix="elflympics-winter-practice-v1:",winterShotPrefix="elflympics-winter-shot-v1:";
async function deliverWinterPractices(owner){
 if(winterPracticeBusy||!winterServerActive(owner)||!winterCurrent(owner))return;
 winterPracticeBusy=true;let count=0;
 try{for(const p of winterStored(winterPracticePrefix,winterPracticeMemory,owner)){
  if(!winterCurrent(owner))break;
  if(p.expiresAt<=Date.now()){winterForget(winterPracticePrefix,winterPracticeMemory,p);continue;}
  if(Number(p.notBefore||0)>Date.now())continue;
  try{const ok=await winterRPC(owner,"elf_winter_complete_practice",{p_id:p.id,p_details:{completed:true}},1);
   if(ok===true)count++;
   if(ok===true||ok===false)winterForget(winterPracticePrefix,winterPracticeMemory,p);
  }catch(_){break;}
 }}finally{winterPracticeBusy=false;}
 // Server-confirmed practice credits are animated together after leaving the event.
}
async function queueWinterPractice(r){
 const owner=r.practiceOwner;
 // Persist the completion before waiting for its registered launch.
 // The server will only credit a matching, already registered launch.
 const p={owner,id:r.practiceId,expiresAt:(r.practiceStartedAt||Date.now())+14400000,notBefore:Date.now()+20000};
 winterStore(winterPracticePrefix,winterPracticeMemory,p);
 try{await r.practiceRecordPromise;}catch(_){}
 p.notBefore=0;winterStore(winterPracticePrefix,winterPracticeMemory,p);
 if(!winterCurrent(owner)||!winterServerActive(owner))return;
 await deliverWinterPractices(owner);if(winterCurrent(owner))void winterRefresh(true);
}
async function deliverWinterShots(owner){
 if(!winterServerActive(owner)||!winterCurrent(owner)||winterShotBusy)return;
 const pending=winterStored(winterShotPrefix,winterShotMemory,owner);if(!pending.length)return;
 let resolutionBefore=null,resolved=false;winterShotBusy++;
 try{
  // Only a stored, still-live shot triggers a one-off pre-settlement snapshot.
  // The January presenter can distinguish newly earned receipts after reload
  // from already completed receipts whose response was lost.
  if(pending.some(p=>p.expiresAt>Date.now()))resolutionBefore=await window.ElfResolutionBeforeRecoveredShot?.(owner);
  for(const p of pending){
   if(!winterCurrent(owner))break;
   if(p.expiresAt<=Date.now()){winterForget(winterShotPrefix,winterShotMemory,p);continue;}
   try{const landed=await winterRPC(owner,"elf_winter_resolve",{p_id:p.id,p_hit:p.hit??null},1);if(typeof landed!=="boolean")throw Error("Invalid shot response");winterForget(winterShotPrefix,winterShotMemory,p);resolved=true;}catch(_){break;}
  }
 }finally{winterShotBusy--;if(resolved&&winterCurrent(owner))window.ElfResolutionRecoveredShot?.(owner,resolutionBefore);}
}
async function winterAck(owner,c,m){
 const key=owner+":"+c+":"+m;winterAckPending.set(key,{owner,c,m});
 try{if(await winterRPC(owner,"elf_winter_ack_award",{p_collection:c,p_milestone:m},1)!==true)return;
  winterAckPending.delete(key);const data=winterSnapshot(owner),row=data?.earned?.find(a=>a.collection===c&&a.milestone===m);if(row)row.shown_at=new Date().toISOString();
 }catch(_){}
}
async function winterSync(force=false){
 const owner=state.session?.user?.id;if(!winterCurrent(owner)||document.hidden)return winterSnapshot(owner);
 if(winterSyncFlight&&winterSyncOwner===owner)return winterSyncFlight;
 if(!force&&(state.race||state.view==="snowball"||winterShotBusy))return winterSnapshot(owner);
 if(winterCheckOwner!==owner){winterCheckOwner=owner;winterLastCheck=0;}
 if(!force&&Date.now()-winterLastCheck<(eventRewardMain()&&eventRewardAwaiting(owner)?5000:winterServerActive(owner)?60000:180000))return winterSnapshot(owner);
 winterLastCheck=Date.now();winterSyncOwner=owner;
 const p=(async()=>{
  try{
   if(winterServerActive(owner)){
    await deliverWinterPractices(owner);await deliverWinterShots(owner);
    for(const a of [...winterAckPending.values()])if(a.owner===owner)await winterAck(owner,a.c,a.m);
   }
   const rewardGeneration=eventRewardNeedsSync.get(owner);
   const result=await winterRPC(owner,"elf_winter_sync",{},1);
   if(!winterCurrent(owner))return null;
   const previous=winterSnapshot(owner),was=!!previous;
   if(result?.enabled===false){if(was){winterLive=null;snowPreviewDrop();awardReset();awardQueue=[];renderProfile();renderStandings();snowPreviewPaint();}return null;}
   if(result?.enabled!==true||!Number.isSafeInteger(result.balance)||result.balance<0||!result.metrics||!Array.isArray(result.earned)||!Array.isArray(result.incoming)||!result.hits)throw Error("Invalid winter state");
   const changed=JSON.stringify(previous?.hits||{})!==JSON.stringify(result.hits),noticeChanged=JSON.stringify(previous?.incoming||[])!==JSON.stringify(result.incoming);
   winterLive={owner,data:result};
   if(Array.isArray(result.event_rewards))eventRewardConfirmSync(owner,rewardGeneration);
   if(!was){snowPreviewDrop();awardReset();awardQueue=[];awardScanAt=0;renderProfile();renderStandings();}
   else if(noticeChanged||changed)renderProfile();
   snowPreviewPaint();
   if(changed||!was)snowPreviewRefreshArtwork();
   return result;
  }catch(_){return winterSnapshot(owner);}
 })();
 winterSyncFlight=p;
 try{return await p;}finally{if(winterSyncFlight===p){winterSyncFlight=null;winterSyncOwner=null;}}
}
async function winterRefresh(force=false){
 if(state.race&&!state.race.done&&!force)return;
 await winterSync(force);if(!document.hidden){
  const owner=state.session?.user?.id;
  if(owner&&!releaseAnnouncementSeen(owner)&&releaseManifestOwner!==owner){if(releaseCheck)await releaseCheck;if(releaseManifestOwner!==owner)await checkRelease(true);}
  paintReleaseUpdate();if(villageReleaseTour||villageTourPending(owner)||releaseIntro||releaseAnnouncementPending(owner))return;await dailyGiftPump();void ackEventRewards(owner);void eventRewardPump();void scanAwards(force);
 }
}

let dailyGiftDialog=null,dailyGiftOpening=false,dailyGiftOwner=null,dailyGiftVisual=null,updateJourneyPreview=null;
let eventRewardVisual=null,eventRewardAckFlight=null,eventRewardAckAt=0,eventRewardOpenChecking=null,eventRewardGeneration=0;
const eventRewardNeedsSync=new Map();
const dailyGiftPreviewKey=owner=>"elflympics-creator-daily-gift-preview-v3:"+owner;
const dailyGiftAcks=new Map(),dailyGiftSeenMemory=new Set();
const giftKey=(owner,g)=>"elflympics-daily-gift-v1:"+owner+":"+g.kind+":"+g.source;
function giftSeen(key){if(dailyGiftSeenMemory.has(key))return true;try{return localStorage.getItem(key)==="1";}catch(_){return false;}}
function giftMark(key){dailyGiftSeenMemory.add(key);try{localStorage.setItem(key,"1");}catch(_){}}
async function ackDailyGift(owner,g){
 const key=giftKey(owner,g);if(dailyGiftAcks.has(key))return;
 dailyGiftAcks.set(key,true);
 try{if(await winterRPC(owner,"elf_winter_ack_gift",{p_kind:g.kind,p_source:g.source},1)===true){
  const data=winterSnapshot(owner);if(data?.daily_gift?.source===g.source&&data.daily_gift.kind===g.kind)data.daily_gift=null;
 }}catch(_){}finally{dailyGiftAcks.delete(key);}
}
function giftSafe(owner){return !eventRewardVisual&&winterCurrent(owner)&&introCompleteFor(state.session.user)&&snowPreviewEnabled()&&!document.hidden&&!state.race&&!awardPlaying&&!creatorTour&&!snowOpening&&!dailyGiftVisual&&state.view!=="snowball"&&!document.querySelector("dialog[open]");}
function pendingDailyGift(owner){const g=winterSnapshot(owner)?.daily_gift;return !!(g&&Number.isInteger(g.amount)&&g.amount>0&&g.amount<=5&&!giftSeen(giftKey(owner,g)));}
function eventRewardMain(){return ["home","events","standings","profile"].includes(state.view);}
function eventRewardMark(owner){if(owner)eventRewardNeedsSync.set(owner,++eventRewardGeneration);}
function eventRewardOutstanding(owner){
 if(!owner)return false;
 return winterPracticeBusy||pendingOfficialSaves>0||winterStored(winterPracticePrefix,winterPracticeMemory,owner).some(p=>p.expiresAt>Date.now())||pendingScores().some(p=>p.owner===owner&&p.expiresAt>Date.now()&&pendingScoreBackoff.get(p.attemptId)!==Infinity);
}
function eventRewardAwaiting(owner){return !!owner&&(eventRewardNeedsSync.has(owner)||eventRewardOutstanding(owner));}
function eventRewardBlocksSnow(owner){return !!owner&&(eventRewardAwaiting(owner)||eventRewardVisual?.owner===owner||eventRewardPending(owner).length>0);}
function eventRewardConfirmSync(owner,generation){if(eventRewardNeedsSync.get(owner)===generation&&!eventRewardOutstanding(owner))eventRewardNeedsSync.delete(owner);}
function eventRewardKey(owner,r){return "elflympics-event-snowball-reward-v1:"+owner+":"+r.kind+":"+r.source;}
function eventRewardRows(owner){const rows=winterSnapshot(owner)?.event_rewards;const unique=new Map();for(const r of Array.isArray(rows)?rows:[]){if(!r||!["practice","official","admin"].includes(r.kind)||!winterUUID(r.source)||!Number.isSafeInteger(r.amount)||(r.kind==="admin"?(r.amount<1||r.amount>10000):r.amount!==(r.kind==="practice"?2:5)))continue;unique.set(r.kind+":"+r.source,r);}return [...unique.values()];}
function eventRewardPending(owner){return eventRewardRows(owner).filter(r=>!giftSeen(eventRewardKey(owner,r)));}
function eventRewardTotal(rows){return rows.reduce((n,r)=>n+r.amount,0);}
function eventRewardSafe(owner,active=false){
 return !!owner&&winterCurrent(owner)&&snowPreviewEnabled()&&introCompleteFor(state.session.user)&&eventRewardMain()&&!eventRewardAwaiting(owner)&&!document.hidden&&!state.race&&!awardPlaying&&!dailyGiftVisual&&!dailyGiftOpening&&!pendingDailyGift(owner)&&!releaseIntro&&!releaseAnnouncementPending(owner)&&!officialStartBusy&&!pendingOfficialSaves&&!winterPracticeBusy&&!winterShotBusy&&!snowOpening&&!familyBusyFlag&&!familyAuthPending&&!document.querySelector("dialog[open]")&&(active||!eventRewardVisual)&&!$("snowballButton")?.hidden;
}
async function ackEventRewards(owner,force=false){
 if(!winterCurrent(owner)||!winterServerActive(owner)||eventRewardAckFlight||(!force&&Date.now()-eventRewardAckAt<15000))return;
 const rows=eventRewardRows(owner).filter(r=>giftSeen(eventRewardKey(owner,r)));if(!rows.length)return;
 eventRewardAckAt=Date.now();const flight=(async()=>{try{
  for(let offset=0;offset<rows.length;offset+=500){if(!winterCurrent(owner))return;const batch=rows.slice(offset,offset+500).map(({kind,source})=>({kind,source}));
   if(await winterRPC(owner,"elf_winter_ack_rewards",{p_rewards:batch},1)!==true)return;
   const live=winterSnapshot(owner);if(live&&Array.isArray(live.event_rewards)){const keys=new Set(batch.map(r=>r.kind+":"+r.source));live.event_rewards=live.event_rewards.filter(r=>!keys.has(r.kind+":"+r.source));}
  }
 }catch(_){}finally{eventRewardAckFlight=null;}})();eventRewardAckFlight=flight;return flight;
}
async function eventRewardPump(){
 const owner=state.session?.user?.id;if(!eventRewardSafe(owner))return;
 const rows=eventRewardPending(owner),total=eventRewardTotal(rows);if(!total)return;
 const visual={owner,rows,total,overlay:null};eventRewardVisual=visual;
 const valid=()=>eventRewardVisual===visual&&eventRewardSafe(owner,true);
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const cover=document.createElement("div");cover.className="event-snowball-reward";cover.setAttribute("role","status");cover.setAttribute("aria-label",ticketsActive()?walletAmount(total)+" added":total+" snowballs added");cover.style.cssText="position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;touch-action:none;overflow:hidden;pointer-events:auto;background:transparent;";
 const stage=document.createElement("div");stage.style.cssText="position:relative;display:grid;place-items:center;width:clamp(104px,32vw,160px);aspect-ratio:1;isolation:isolate;pointer-events:none;";
 const img=document.createElement("img");img.src=walletIcon();img.alt="";img.style.cssText="width:100%;height:100%;object-fit:contain;grid-area:1/1;filter:drop-shadow(0 3px 12px #fff9);";
 const number=document.createElement("strong");number.textContent="+"+total;number.style.cssText="grid-area:1/1;z-index:1;font:750 clamp(28px,9vw,44px)/1 Fredoka,system-ui,sans-serif;color:#173e2b;text-shadow:0 1px 2px #fff;";stage.append(img,number);
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches||typeof stage.animate!=="function";
 for(let n=0;n<8;n++){const star=document.createElement("i"),angle=(n/8)*Math.PI*2;star.setAttribute("aria-hidden","true");star.style.cssText="position:absolute;left:"+(50+Math.cos(angle)*53)+"%;top:"+(50+Math.sin(angle)*53)+"%;width:"+(n%2?7:11)+"px;aspect-ratio:1;background:#fff8d7;filter:drop-shadow(0 0 4px #f7d67b);clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);transform:translate(-50%,-50%);opacity:.45;";stage.append(star);if(!reduce)star.animate([{opacity:0,scale:".6"},{opacity:.85,scale:"1.1"},{opacity:0,scale:".7"}],{duration:800,delay:n*70,iterations:2,fill:"both"});}
 cover.append(stage);document.body.append(cover);visual.overlay=cover;
 try{
  if(!reduce)stage.animate([{transform:"scale(.65)",opacity:0},{transform:"scale(1.04)",opacity:1},{transform:"scale(1)",opacity:1}],{duration:330,easing:"ease-out",fill:"both"});
  await wait(reduce?1050:1100);if(!valid())return;
  const button=walletButton(),dest=(button?.querySelector("img")||button)?.getBoundingClientRect(),from=stage.getBoundingClientRect();if(!dest?.width||!dest?.height||!from.width)return;
  if(!reduce){const dx=dest.left+dest.width/2-from.left-from.width/2,dy=dest.top+dest.height/2-from.top-from.height/2,scale=Math.min(1,dest.width/from.width*.85);
   const flight=stage.animate([{transform:"translate(0px,0px) scale(1)",opacity:1},{transform:"translate("+dx+"px,"+dy+"px) scale("+scale+")",opacity:1,offset:.94},{transform:"translate("+dx+"px,"+dy+"px) scale("+scale+")",opacity:0}],{duration:700,easing:"cubic-bezier(.3,.05,.2,1)",fill:"forwards"});
   await Promise.race([flight.finished.catch(()=>{}),wait(900)]);
  }
  if(!valid())return;
  for(const row of rows)giftMark(eventRewardKey(owner,row));
  snowPreviewPaint();
  if(!reduce&&typeof button.animate==="function")button.animate([{transform:"scale(1)"},{transform:"scale(1.13)"},{transform:"scale(1)"}],{duration:400,easing:"ease-out"});
  void ackEventRewards(owner,true);
 }finally{cover.remove();if(eventRewardVisual===visual)eventRewardVisual=null;snowPreviewPaint();awardPump();}
}
function giftDisplayBalance(owner,data){
 const preview=updateJourneyPreview;
 if(preview?.owner===owner&&preview.phase!=="intro")return preview.phase==="gift"?0:5;
 const balance=Math.max(0,(Number(data.balance)||0)-eventRewardTotal(eventRewardPending(owner))),visual=dailyGiftVisual;
 if(visual?.owner===owner)return Math.max(0,balance-visual.amount);
 const gift=winterSnapshot(owner)?.daily_gift;
 if(gift&&Number.isInteger(gift.amount)&&gift.amount>0&&gift.amount<=5&&!giftSeen(giftKey(owner,gift)))return Math.max(0,balance-gift.amount);
 return balance;
}
async function flyDailyGift(visual,from,button){
 if(!from||!from.width||!button||button.hidden||window.matchMedia("(prefers-reduced-motion: reduce)").matches||typeof button.animate!=="function")return;
 const dest=(button.querySelector("img")||button).getBoundingClientRect();if(!dest.width||!dest.height)return;
 const cover=document.createElement("div");cover.setAttribute("aria-hidden","true");cover.style.cssText="position:fixed;inset:0;z-index:2147483000;touch-action:none;overflow:hidden;background:transparent;";
 const ball=document.createElement("img");ball.src=walletIcon();ball.alt="";Object.assign(ball.style,{position:"absolute",left:from.left+"px",top:from.top+"px",width:from.width+"px",height:from.height+"px",objectFit:"contain",filter:"drop-shadow(0 0 12px #f5cd7b)",pointerEvents:"none"});
 cover.append(ball);document.body.append(cover);visual.overlay=cover;
 const dx=dest.left+dest.width/2-from.left-from.width/2,dy=dest.top+dest.height/2-from.top-from.height/2,scale=Math.min(1,dest.width/from.width*.85);
 try{const anim=ball.animate([{transform:"translate(0px,0px) scale(1)",opacity:1},{transform:"translate("+dx+"px,"+dy+"px) scale("+scale+")",opacity:1,offset:.94},{transform:"translate("+dx+"px,"+dy+"px) scale("+scale+")",opacity:0}],{duration:720,easing:"cubic-bezier(.3,.05,.2,1)",fill:"forwards"});await Promise.race([anim.finished.catch(()=>{}),new Promise(resolve=>setTimeout(resolve,900))]);}finally{cover.remove();visual.overlay=null;}
}
function snowGiftMarkup(g){
 const streak=Math.max(1,Number(g.streak)||1),amount=Number(g.amount),starter=g.kind==="starter",tomorrow=Math.min(streak+1,5);
 const icon='<img src="'+walletIcon()+'" alt="" aria-hidden="true">';
 const track=Array.from({length:5},(_,i)=>{const n=i+1,done=n<=streak;return '<div class="gift-day'+(done?' gift-day-done':'')+(n===Math.min(streak,5)?' gift-day-current':'')+'"><span>Day '+n+(n===5?'+':'')+'</span><div>'+icon+'<strong>'+n+'</strong></div></div>';}).join("");
 return '<div class="modal daily-gift-card"><div class="gift-eyebrow">'+(ticketsActive()?'YOUR DAILY TICKET GIFT':starter?'LET THE SNOWBALL FIGHTS BEGIN':'YOUR DAILY SNOWBALL GIFT')+'</div><h2>'+(starter?(ticketsActive()?'Welcome to Elfington!':'Welcome to the snowball fight!'):streak>=5?'You’re on a roll!':streak>1?'Keep that streak going!':'A little gift for you!')+'</h2><div class="gift-reveal" aria-hidden="true"><span class="gift-star gift-star-a">✦</span><span class="gift-star gift-star-b">✧</span><span class="gift-star gift-star-c">✦</span><div class="gift-snowball">'+icon+'</div><strong style="display:flex;align-items:center;gap:3px"><svg aria-hidden="true" viewBox="0 0 20 20" width="22" height="22" style="flex:none;overflow:visible;filter:drop-shadow(0 1px 0 #ffedb0)"><path d="M10 3.5v13M3.5 10h13" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg><span>'+amount+'</span></strong></div><h3>'+walletAmount(amount)+' added!</h3><div class="gift-streak"><span class="gift-streak-flame" aria-hidden="true">✦</span> '+streak+'-day streak</div><div class="gift-track" aria-label="'+(ticketsActive()?'Previous daily reward track':'Daily streak reward: one snowball on day one, increasing to five per day')+'">'+track+'</div><p class="gift-tomorrow">'+(ticketsActive()?'Your remaining balance is now Tickets. More earning opportunities arrive with the Arcade.':streak>=5?'Come back tomorrow to keep your streak and earn <strong>5 more snowballs!</strong>':'Come back tomorrow to earn <strong>'+tomorrow+' snowballs!</strong>')+'</p><button type="button" class="primary full" id="dailyGiftContinue">Continue</button></div>';
}
function showDailyGift(owner,g,demo,journey=null){
 if(!giftSafe(owner)||!Number.isInteger(g.amount)||g.amount<1||g.amount>5)return false;
 const key=demo?dailyGiftPreviewKey(owner):giftKey(owner,g);
 if(!journey&&giftSeen(key)){if(!demo)void ackDailyGift(owner,g);return false;}
 const d=document.createElement("dialog");d.id="dailyGiftDialog";d.className="dialog daily-gift-dialog";d.innerHTML=snowGiftMarkup(g);dailyGiftDialog=d;dailyGiftOwner=owner;document.body.append(d);
 const visual={owner,amount:g.amount,overlay:null};dailyGiftVisual=visual;
 let finished=false;
 const finish=async()=>{
  if(finished)return;finished=true;
  const from=d.querySelector(".gift-snowball img")?.getBoundingClientRect(),button=walletButton();
  d.close();d.remove();if(dailyGiftDialog===d){dailyGiftDialog=null;dailyGiftOwner=null;}
  try{if(winterCurrent(owner)&&dailyGiftVisual===visual)await flyDailyGift(visual,from,button);}catch(_){}
  finally{
   if(dailyGiftVisual===visual){dailyGiftVisual=null;
    if(winterCurrent(owner)){
     // Release the held-back count and pulse the header in the same paint.
     if(journey&&updateJourneyPreview===journey)journey.phase="awards";
     if(!journey){giftMark(key);if(!demo)void ackDailyGift(owner,g);}
     awardStyle();snowPreviewPaint();
     button?.classList.remove("award-tab-pulse");if(button){void button.offsetWidth;button.classList.add("award-tab-pulse");setTimeout(()=>button.classList.remove("award-tab-pulse"),650);}
    }
    awardPump();snowPreviewPaint();
   }
   journey?.giftDone?.(winterCurrent(owner)&&updateJourneyPreview===journey);
  }
 };
 d.querySelector("#dailyGiftContinue").onclick=()=>{awardAudioUnlock();finish();};
 d.addEventListener("cancel",e=>{e.preventDefault();finish();});
 d.addEventListener("close",()=>{d.remove();if(dailyGiftDialog===d){dailyGiftDialog=null;dailyGiftOwner=null;}if(!finished&&dailyGiftVisual===visual){dailyGiftVisual=null;snowPreviewPaint();}if(!finished)journey?.giftDone?.(false);});
 d.showModal();snowPreviewPaint();awardChime();return true;
}
async function dailyGiftPump(){
 const owner=awardOwner();if(!owner||updateJourneyPreview||dailyGiftOpening||dailyGiftDialog?.open||!giftSafe(owner))return;
 const live=winterSnapshot(owner);
 if(live){const g=live.daily_gift;if(g&&["starter","visit"].includes(g.kind)&&typeof g.source==="string")showDailyGift(owner,g,false);return;}

}



/* Public award collection, backed by the live winter service. */
const awardsDirectory="./assets/elf-awards/";
const awardUnits={events:"official events completed",fashion:"outfit changes",practice:"successful practices",sniper:"snowballs landed",magnet:"snowballs received",streak:"consecutive days",podium:"event podiums",gold:"event wins"};
let awardCatalogue=null,awardPreviewOwner=null,awardMetrics=null,awardLoadSerial=0,awardReturnView="profile";
function awardOwner(){return snowPreviewEnabled()?state.session.user.id:null;}
function eventProgressAllowed(owner){return !elfingtonWorldActive()&&!workshop&&!!owner&&awardOwner()===owner;}
// These historical collections are permanently closed after the 2026 competition.
const retiredEventAwardIds=new Set(["events","practice","streak","podium","gold"]);
function awardRetired(c){return elfingtonWorldActive()&&retiredEventAwardIds.has(c.id);}
function awardReset(){awardLoadSerial++;awardPreviewOwner=null;awardMetrics=null;}
function awardRequirement(id,n){
 const collection=awardCatalogue?.find(c=>c.id===id),award=collection?.awards.find(a=>a.milestone===n);
 if(id==="firsts")return award?.requirement||"Complete the festive first";
 if(award?.detail)return award.detail;
 if(collection&&!collection.existing&&collection.unit)return n+" "+collection.unit;
 switch(id){
  case "events":return "Successfully Completed "+n+" Official "+(n===1?"Event":"Events");
  case "fashion":return "Changed Your Elf's Outfit "+n+" "+(n===1?"Time":"Times");
  case "practice":return "Successfully Completed "+n+" Practice "+(n===1?"Attempt":"Attempts");
  case "sniper":return "Successfully Hit Other Elves with "+n+" "+(n===1?"Snowball":"Snowballs");
  case "magnet":return "Been Hit by "+n+" "+(n===1?"Snowball":"Snowballs")+" from Other Elves";
  case "streak":return "Visited the Elflympics for "+n+" Consecutive "+(n===1?"Day":"Days");
  case "podium":return "Reached the Top 3 in "+n+" Different Official "+(n===1?"Event":"Events");
  case "gold":return "Reached 1st Place in "+n+" Different Official "+(n===1?"Event":"Events");
  default:return n+" "+(awardUnits[id]||"Achievements");
 }
}
function awardArtwork(a){return awardsDirectory+a.file;}

const awardCelebrationKey="elflympics-award-unlocks-v1:";
let awardScanOwner=null,awardScanPromise=null,awardScanAgain=false,awardScanAt=0,awardQueue=[],awardPlaying=null,awardAudio=null,awardPumpTimer=null,awardCatalogueFlight=null;
const awardId=(c,a)=>c.id+":"+a.milestone;
function awardHistory(owner){
 try{const h=JSON.parse(localStorage.getItem(awardCelebrationKey+owner)||"null");if(h&&Array.isArray(h.earned)&&Array.isArray(h.shown)){if(h.snowReset!==2){const keep=k=>typeof k==="string"&&!/^(sniper|magnet):/.test(k);h.earned=h.earned.filter(keep);h.shown=h.shown.filter(keep);h.snowReset=2;saveAwardHistory(owner,h);}return h;}}catch(_){}
 return null;
}
function saveAwardHistory(owner,h){try{localStorage.setItem(awardCelebrationKey+owner,JSON.stringify(h));}catch(_){}}

const awardAtlasUrl=awardsDirectory+"collection-atlas-v1.png";
let awardAtlasImage=null,awardAtlasFlight=null,awardAtlasReady=false,awardCachedMetrics=null;
function preloadAwardAtlas(){
 if(expandedFeatures)return Promise.resolve(false);
 if(awardAtlasReady)return Promise.resolve(true);
 if(awardAtlasFlight)return awardAtlasFlight;
 awardAtlasFlight=new Promise(resolve=>{
  const img=new Image();awardAtlasImage=img;
  img.onload=()=>{const finish=()=>{awardAtlasReady=true;resolve(true);};if(img.decode)img.decode().then(finish,finish);else finish();};
  img.onerror=()=>{awardAtlasImage=null;resolve(false);};
  img.src=awardAtlasUrl;
 }).finally(()=>{awardAtlasFlight=null;});return awardAtlasFlight;
}
function prepareAwardCollection(owner){
 if(awardOwner()!==owner)return;
 void readAwardCatalogue().then(()=>preloadAwardAtlas()).catch(()=>{});
}

function readAwardCatalogue(){
 if(awardCatalogue)return Promise.resolve(awardCatalogue);
 if(!awardCatalogueFlight)awardCatalogueFlight=fetch(awardsDirectory+(expandedFeatures?"catalogue-v7.json?v=121-v7":"catalogue.json?v=53-fashion-seven"),{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Catalogue unavailable");return r.json();}).then(c=>{
  if(!Array.isArray(c)||c.length!==(expandedFeatures?19:8)||c.some(x=>!x||typeof x.id!=="string"||typeof x.name!=="string"||!Array.isArray(x.awards)||!x.awards.length||x.awards.some(a=>!a||typeof a.name!=="string"||typeof a.file!=="string"||!Number.isInteger(a.milestone))))throw Error("Award collection incomplete");
  awardCatalogue=c;return c;
 }).finally(()=>{awardCatalogueFlight=null;});
 return awardCatalogueFlight;
}
function awardAudioUnlock(){
 if(!awardOwner())return;
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!awardAudio)awardAudio=new C();if(awardAudio.state==="suspended")void awardAudio.resume().catch(()=>{});}catch(_){}
}
document.addEventListener("pointerdown",awardAudioUnlock,{passive:true});
document.addEventListener("keydown",awardAudioUnlock);
function awardChime(){
 try{if(!awardAudio||awardAudio.state!=="running")return;const t=awardAudio.currentTime;
  [523.25,659.25,783.99,1046.5].forEach((hz,i)=>{const o=awardAudio.createOscillator(),g=awardAudio.createGain(),start=t+i*.105;o.type="sine";o.frequency.value=hz;g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(.08,start+.018);g.gain.exponentialRampToValueAtTime(.001,start+.42);o.connect(g);g.connect(awardAudio.destination);o.start(start);o.stop(start+.44);});
 }catch(_){}
}

const initialCollectionPending=new Set(),initialCollectionMemory=new Set();
const collectionSeenKey=owner=>"elflympics-initial-awards-v1:"+owner;
function collectionSeen(owner){return initialCollectionMemory.has(owner)||giftSeen(collectionSeenKey(owner));}
async function acknowledgeInitialCollection(owner){
 if(initialCollectionPending.has(owner)||!winterCurrent(owner)||!winterServerActive(owner))return;
 initialCollectionPending.add(owner);
 try{
  if(await winterRPC(owner,"elf_winter_ack_collection",{},1)!==true)return;
  const data=winterSnapshot(owner);
  if(data){const keys=new Set((data.initial_collection||[]).map(x=>x.collection+":"+x.milestone));for(const row of data.earned||[])if(keys.has(row.collection+":"+row.milestone))row.shown_at=row.shown_at||new Date().toISOString();data.initial_collection=null;}
 }catch(_){}finally{initialCollectionPending.delete(owner);}
}
function collectionItems(catalogue,keys){
 const items=[];let index=0;
 for(const c of catalogue)for(const a of c.awards){const key=awardId(c,a);if(keys.has(key))items.push({c,a,key,index});index++;}
 return items;
}
function pulseCollectionTarget(target){
 if(!target)return;
 target.classList.remove("award-tab-pulse");void target.offsetWidth;target.classList.add("award-tab-pulse");
}
async function playInitialCollection(q){
 awardStyle();
 const target=document.querySelector('[data-nav="standings"] .nav-mark')||document.querySelector('[data-nav="standings"]');
 const overlay=document.createElement("div");overlay.className="award-unlock-overlay award-collection-celebration";overlay.dataset.awardOwner=q.owner;overlay.setAttribute("role","status");overlay.setAttribute("aria-live","polite");
 const stage=document.createElement("div");stage.className="award-unlock-stage initial-collection-stage";
 const glow=document.createElement("div");glow.className="award-unlock-glow";glow.setAttribute("aria-hidden","true");stage.append(glow);
 const sparkles=document.createElement("div");sparkles.className="award-unlock-sparkles";sparkles.setAttribute("aria-hidden","true");
 for(let i=0;i<24;i++){const p=document.createElement("i"),angle=(i/24)*Math.PI*2;p.style.setProperty("--sx",Math.cos(angle)*(85+((i*37)%65))+"px");p.style.setProperty("--sy",Math.sin(angle)*(85+((i*37)%65))+"px");p.style.setProperty("--delay",((i%5)*45)+"ms");sparkles.append(p);}
 stage.append(sparkles);
 const heading=document.createElement("h2");heading.className="award-unlock-name";heading.textContent="PERSONAL AWARDS";
 
 const grid=document.createElement("div");grid.className="initial-collection-grid";
 const cols=Math.min(q.items.length,q.items.length>20?7:q.items.length>12?5:q.items.length>6?4:3),rows=Math.ceil(q.items.length/cols);
 grid.style.setProperty("--initial-size","min(106px,calc((92vw - "+(20+5*(cols-1))+"px) / "+cols+"),calc((min(60dvh,470px) - "+(5*(rows-1))+"px) / "+rows+"))");
 grid.style.maxWidth="calc(var(--initial-size) * "+cols+" + "+(5*(cols-1))+"px)";
 const tiles=[];
 const valid=()=>awardOwner()===q.owner&&!!q.live===winterServerActive(q.owner)&&!document.hidden&&!state.race&&(!q.journey||updateJourneyPreview===q.journey);
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 let completed=false;
 try{
  await preloadAwardAtlas();
  if(!valid()||document.querySelector("dialog[open]")||state.view==="snowball")return;
  for(const item of q.items){
   const tile=document.createElement("div");tile.className="initial-collection-badge";tile.setAttribute("aria-label",item.a.name);
   if(awardAtlasReady){tile.style.backgroundImage="url("+awardAtlasUrl+")";tile.style.backgroundPosition=(item.index%8/7*100)+"% "+(Math.floor(item.index/8)/6*100)+"%";tile.style.backgroundSize="800% 700%";tile.style.backgroundRepeat="no-repeat";}
   else {const img=document.createElement("img");img.src=awardArtwork(item.a);img.alt="";tile.append(img);}
   tiles.push(tile);grid.append(tile);
  }
  stage.append(heading,grid);overlay.append(stage);
  if(!awardAtlasReady)await Promise.race([Promise.all(tiles.map(t=>t.firstChild?.decode?.().catch(()=>{}))),wait(1500)]);
  if(!valid())return;
  document.body.append(overlay);awardChime();
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  await wait(reduced?2000:Math.max(3000,Math.min(5000,2000+q.items.length*100)));
  overlay.classList.add("collection-departing");
  for(const tile of tiles){
   if(!valid())return;
   const from=tile.getBoundingClientRect(),to=target?.getBoundingClientRect();
   if(!reduced&&to?.width&&from.width&&typeof tile.animate==="function"){
    const dx=to.left+to.width/2-from.left-from.width/2,dy=to.top+to.height/2-from.top-from.height/2,k=Math.min(.55,Math.max(.12,to.width/from.width*.65));
    const end="translate("+dx+"px,"+dy+"px) scale("+k+")";
    const anim=tile.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:end,opacity:1,offset:.9},{transform:end,opacity:0}],{duration:360,easing:"cubic-bezier(.3,.05,.2,1)",fill:"forwards"});
    await Promise.race([anim.finished.catch(()=>{}),wait(500)]);
   }else await wait(100);
   if(!valid())return;
   tile.style.visibility="hidden";pulseCollectionTarget(target);
   await wait(reduced?40:65);
  }
  await wait(350);
  if(!valid())return;
  if(!q.demo){initialCollectionMemory.add(q.owner);giftMark(collectionSeenKey(q.owner));void acknowledgeInitialCollection(q.owner);}
  completed=true;
 }catch(_){}finally{
  overlay.remove();target?.classList.remove("award-tab-pulse");awardPlaying=null;
  if(!completed&&!q.demo&&awardOwner()===q.owner&&winterServerActive(q.owner)&&!awardQueue.some(x=>x.batch&&x.owner===q.owner))awardQueue.unshift(q);
  if(!awardPumpTimer)awardPumpTimer=setTimeout(()=>{awardPumpTimer=null;awardPump();},350);
 }
}
function awardMerge(owner,catalogue,metrics){
 if(winterServerActive(owner)){
  const entries=new Map((metrics._earned||[]).map(a=>[a.collection+":"+a.milestone,a])),initial=new Set((winterSnapshot(owner)?.initial_collection||[]).map(x=>x.collection+":"+x.milestone));
  const seen=collectionSeen(owner);
  awardQueue=awardQueue.filter(q=>q.owner!==owner||q.demo||(q.batch?initial.size>0&&!seen:q.live&&entries.has(q.key)&&!entries.get(q.key).shown_at&&!initial.has(q.key)&&!winterAckPending.has(owner+":"+q.key)));
  if(initial.size){
   if(seen)void acknowledgeInitialCollection(owner);
   else if(!(awardPlaying?.owner===owner&&awardPlaying.batch)&&!awardQueue.some(q=>q.owner===owner&&q.batch)){const items=collectionItems(catalogue,initial);if(items.length)awardQueue.unshift({owner,key:"initial-collection",items,live:true,batch:true});}
  }
  for(const c of catalogue)for(const a of c.awards){const key=awardId(c,a),row=entries.get(key);if(row&&!row.shown_at&&!initial.has(key)&&!winterAckPending.has(owner+":"+key)&&!(awardPlaying?.owner===owner&&awardPlaying?.key===key)&&!awardQueue.some(q=>q.owner===owner&&q.key===key))awardQueue.push({owner,key,c,a,live:true});}
  awardPump();return;
 }
 const old=awardHistory(owner),h=old||{earned:[],shown:[],snowReset:2},earned=new Set(h.earned),shown=new Set(h.shown);
 for(const c of catalogue)for(const a of c.awards)if((c.id==="firsts"?Array.isArray(metrics.firsts)&&metrics.firsts.includes(a.milestone):Number(metrics[c.id]||0)>=a.milestone))earned.add(awardId(c,a));
 // Establish existing achievements without replaying old awards on installation.
 if(!old)for(const k of earned)shown.add(k);
 h.earned=[...earned];h.shown=[...shown];saveAwardHistory(owner,h);
 for(const c of catalogue)for(const a of c.awards){const key=awardId(c,a);if(earned.has(key)&&!shown.has(key)&&!(awardPlaying?.owner===owner&&awardPlaying?.key===key)&&!awardQueue.some(q=>q.owner===owner&&q.key===key))awardQueue.push({owner,key,c,a});}
 awardPump();
}
async function scanAwards(force=false){
 const owner=awardOwner();if(!owner||!ready||document.hidden||state.profile?.id!==owner||familyBusyFlag)return;
 if(awardScanOwner!==owner){awardScanOwner=owner;awardScanAt=0;awardQueue=[];}
 if(awardScanPromise){if(force)awardScanAgain=true;return awardScanPromise;}
 if(!force&&Date.now()-awardScanAt<60000){awardPump();return;}
 awardScanAt=Date.now();
 prepareAwardCollection(owner);
 const p=(async()=>{try{const [c,m]=await Promise.all([readAwardCatalogue(),awardReadMetrics(owner)]);if(awardOwner()!==owner)return;awardCachedMetrics={owner,live:winterServerActive(owner),metrics:m};awardMerge(owner,c,m);if(state.view==="awards"&&awardPreviewOwner===owner&&$("awardContent")&&$("awardContent").dataset.ready==="true"){awardMetrics=m;awardRender();}}catch(_){}})();
 awardScanPromise=p;
 try{await p;}finally{if(awardScanPromise===p){awardScanPromise=null;if(awardScanAgain){awardScanAgain=false;void scanAwards(true);}}}
}
function awardPump(){
 if(updateJourneyPreview||awardPlaying||!awardQueue.length)return;
 if(eventRewardVisual||(eventRewardMain()&&(eventRewardAwaiting(awardOwner())||eventRewardPending(awardOwner()).length))){if(!awardPumpTimer)awardPumpTimer=setTimeout(()=>{awardPumpTimer=null;awardPump();},800);return;}
 if(dailyGiftDialog?.open||dailyGiftOpening||dailyGiftVisual||releaseIntro||pendingDailyGift(awardOwner())){if(!awardPumpTimer)awardPumpTimer=setTimeout(()=>{awardPumpTimer=null;awardPump();},800);return;}
 const owner=awardOwner();if(!owner){awardQueue=[];return;}
 if(document.hidden||state.race||document.querySelector("dialog[open]")||state.view==="snowball"||familyBusyFlag){if(!awardPumpTimer)awardPumpTimer=setTimeout(()=>{awardPumpTimer=null;awardPump();},800);return;}
 const q=awardQueue.shift();if(q.owner!==owner||!!q.live!==winterServerActive(owner)){awardPump();return;}
 awardPlaying=q;if(q.batch)void playInitialCollection(q);else void playAward(q);
}
async function playAward(q){
 awardStyle();
 const target=document.querySelector('[data-nav="standings"] .nav-mark')||document.querySelector('[data-nav="standings"]');
 const overlay=document.createElement("div");overlay.className="award-unlock-overlay";overlay.dataset.awardOwner=q.owner;overlay.setAttribute("role","status");overlay.setAttribute("aria-live","polite");
 const stage=document.createElement("div");stage.className="award-unlock-stage";
 const glow=document.createElement("div");glow.className="award-unlock-glow";glow.setAttribute("aria-hidden","true");
 const sparkles=document.createElement("div");sparkles.className="award-unlock-sparkles";sparkles.setAttribute("aria-hidden","true");
 for(let i=0;i<24;i++){const p=document.createElement("i"),angle=(i/24)*Math.PI*2;p.style.setProperty("--sx",Math.cos(angle)*(85+((i*37)%65))+"px");p.style.setProperty("--sy",Math.sin(angle)*(85+((i*37)%65))+"px");p.style.setProperty("--delay",((i%5)*45)+"ms");sparkles.append(p);}
 const img=document.createElement("img");img.className="award-unlock-badge";img.alt="";img.src=awardArtwork(q.a);
 const label=document.createElement("div");label.className="award-unlock-name";label.textContent=q.a.name;
 stage.append(glow,sparkles,img,label);overlay.append(stage);
 const valid=()=>awardOwner()===q.owner&&!!q.live===winterServerActive(q.owner)&&!document.hidden&&!state.race;
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 let completed=false;
 try{
  await Promise.race([typeof img.decode==="function"?img.decode().catch(()=>{}):Promise.resolve(),wait(1200)]);
  if(!valid()||document.querySelector("dialog[open]")||state.view==="snowball")return;
  document.body.append(overlay);awardChime();
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  await wait(reduced?850:1850);
  if(!valid())return;
  const from=img.getBoundingClientRect(),to=target?.getBoundingClientRect();
  overlay.classList.add("award-unlock-depart");
  if(to&&from.width&&typeof img.animate==="function"&&!reduced){
   const x=to.left+to.width/2-(from.left+from.width/2),y=to.top+to.height/2-(from.top+from.height/2),scale=Math.min(.22,Math.max(.08,to.width/from.width*.75));
   const transform="translate("+x+"px,"+y+"px) scale("+scale+")";
   const animation=img.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform,opacity:1,offset:.92},{transform,opacity:0}],{duration:720,easing:"cubic-bezier(.3,.05,.2,1)",fill:"forwards"});
   await Promise.race([animation.finished.catch(()=>{}),wait(900)]);
  }else await wait(200);
  if(!valid())return;
  target?.classList.add("award-tab-pulse");setTimeout(()=>target?.classList.remove("award-tab-pulse"),650);
  if(q.live){void winterAck(q.owner,q.c.id,q.a.milestone);}else if(!q.demo){const h=awardHistory(q.owner)||{earned:[q.key],shown:[]};if(!h.shown.includes(q.key))h.shown.push(q.key);saveAwardHistory(q.owner,h);}
  completed=true;
 }catch(_){}finally{
  overlay.remove();awardPlaying=null;
  if(!completed&&!q.demo&&awardOwner()===q.owner&&!!q.live===winterServerActive(q.owner))awardQueue.unshift(q);
  if(!awardPumpTimer)awardPumpTimer=setTimeout(()=>{awardPumpTimer=null;awardPump();},350);
 }
}
function awardStyle(){
 if($("elfAwardsStyle"))return;
 const st=document.createElement("style");st.id="elfAwardsStyle";st.textContent=`
 #awardsView[hidden],#elfAwardsEntry[hidden]{display:none!important}
 #elfAwardsEntry{margin:12px 0 18px}
 .award-collection{margin:0 0 16px;padding:15px;text-align:center}
 #personalEventProgress{margin:0 0 14px;padding:13px 12px;text-align:center;border:1px solid #d5dfcc;border-radius:16px;background:linear-gradient(160deg,#fffdf5,#f5faf4)}
 #personalEventProgress[hidden]{display:none!important}
 .event-progress-heading{margin:0 0 3px;font:700 1.18rem/1.2 Fredoka,system-ui,sans-serif;color:#235b3c}
 .event-progress-count{font-weight:700;font-size:.86rem;color:#235b3c;margin:0 0 8px}
 .event-progress-track{height:6px;border-radius:8px;background:#dfe9dd;overflow:hidden;margin:0 3px 12px}
 .event-progress-track span{display:block;height:100%;background:linear-gradient(90deg,#28734b,#58a45f);border-radius:8px}
 .event-progress-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;margin:0 0 9px}
 .event-progress-day{min-width:0;min-height:42px;border:1px solid #c5d3ca;border-radius:9px;padding:4px 1px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:#edf0ec;color:#65736c;font:inherit;line-height:1}
 .event-progress-day strong{font-size:.92rem;font-weight:750}
 .event-progress-day span{font-size:.75rem;font-weight:800;line-height:1}
 .event-progress-day[data-status=completed]{color:#fff;background:#347c49;border-color:#24653a}
 .event-progress-day[data-status=missing]{color:#a52f3c;background:#fcebec;border-color:#e8b9be}
 .event-progress-day[data-status=practice]{color:#22587c;background:#e8f3fb;border-color:#a8c9df}
 .event-progress-day[aria-pressed=true]{outline:2px solid #b48c3d;outline-offset:1px}
 .event-progress-day:focus-visible{outline:2px solid #b48c3d;outline-offset:2px}
 .event-progress-legend{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 9px;font-size:.66rem;font-weight:650;color:#486259;margin:0 0 9px}
 .event-progress-legend span{display:inline-flex;align-items:center;gap:3px}
 .event-progress-legend i{display:inline-grid;place-items:center;width:12px;height:12px;border-radius:3px;font-size:9px;font-style:normal;color:white;background:#347c49}
 .event-progress-legend .practice i{background:#3577a0}.event-progress-legend .missing i{background:#af4450}.event-progress-legend .locked i{background:#77867d}
 .event-progress-detail{border-top:1px solid #d9e4d7;padding-top:8px;color:#234e3a;font-size:.8rem;line-height:1.25}
 .event-progress-detail strong{display:block;font-size:.89rem;margin:0 0 2px}
 .event-progress-detail span{display:block;color:#587167}
 .event-progress-lock{width:10px;height:10px;display:inline-block;vertical-align:middle}
 @media(max-width:340px){.event-progress-grid{gap:3px}.event-progress-day{min-height:38px}}
 .award-collection h2{font-size:1.18rem;margin:0 0 10px}
 .award-grid{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:8px}
 .award-tile{position:relative;flex:0 0 calc((100% - 16px)/3);max-width:118px;min-width:0;background:transparent;border:1px solid transparent;border-radius:12px;padding:4px 2px 8px;color:inherit;font:inherit;text-align:center;display:flex;align-items:center;flex-direction:column;gap:2px}
 .award-tile img{display:block;width:100%;max-width:118px;aspect-ratio:1;object-fit:contain;filter:drop-shadow(0 2px 3px #25463745)}
 .award-tile .award-atlas-tile{display:block;width:100%;max-width:118px;aspect-ratio:1;background-image:url("./assets/elf-awards/collection-atlas-v1.png");background-size:800% 700%;background-repeat:no-repeat;filter:drop-shadow(0 2px 3px #25463745)}
 .award-tile.locked .award-atlas-tile,.award-tile.locked img{filter:grayscale(1);opacity:.43}
 .award-tile.earned .award-atlas-tile,.award-tile.earned img{filter:drop-shadow(0 2px 4px #bd8b2b77)}
 .award-tile span{font-size:.7rem;line-height:1.15;font-weight:750;overflow-wrap:anywhere}
 .award-tile small{font-size:.65rem;line-height:1.15}
 .award-detail img{width:min(65vw,220px);height:auto;margin:auto;display:block}
 .award-detail h2,.award-detail p{text-align:center}
 .award-detail .award-requirement{margin:4px 0 12px;font-weight:600}
 .award-detail .award-achievement-status{margin:0 0 16px;font-weight:600;color:#647a73}
 .award-detail .award-achievement-status[hidden]{display:none!important}
 .award-detail img.locked{filter:grayscale(1);opacity:.43}
 .award-collection.retired-collection{background:#f2f2ee;border-color:#d2d8cd}
 .award-retired-note{margin:-5px 0 8px;font-size:.78rem;font-weight:700;color:#626d68}
 .award-tile.retired.earned .award-atlas-tile,.award-tile.retired.earned img,.award-detail img.retired:not(.locked){filter:grayscale(.48) saturate(.68);opacity:.78}
 .award-tile.retired.locked .award-atlas-tile,.award-tile.retired.locked img,.award-detail img.retired.locked{filter:grayscale(1);opacity:.27}

 .award-unlock-overlay{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:rgba(10,37,34,.70);transition:background .35s;touch-action:none;overflow:hidden}
 .award-unlock-stage{position:relative;display:flex;align-items:center;flex-direction:column;isolation:isolate;max-width:90vw;gap:12px;transform:translateY(-12px)}
 .award-unlock-glow{position:absolute;z-index:-1;top:0;left:50%;width:min(90vw,370px);aspect-ratio:1;transform:translate(-50%,-13%);background:radial-gradient(circle,#ffe79b99 0,#e7b54644 38%,transparent 70%);animation:awardGlow 1.85s ease-out both}
 .award-unlock-badge{width:min(65vw,236px);aspect-ratio:1;object-fit:contain;display:block;filter:drop-shadow(0 0 18px #f9d36e99);animation:awardArrive .65s cubic-bezier(.16,1,.3,1) both;transform-origin:center}
 .award-unlock-name{color:#fff4c8;font:700 clamp(1.35rem,6vw,2.1rem)/1.1 Fredoka,system-ui,sans-serif;text-shadow:0 2px 4px #152f28;text-align:center;animation:awardName .7s .15s both}
 .award-unlock-sparkles{position:absolute;inset:0;pointer-events:none;z-index:1}
 .award-unlock-sparkles i{position:absolute;left:50%;top:40%;width:12px;height:12px;background:#ffe7a0;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);filter:drop-shadow(0 0 4px gold);animation:awardSpark 1.3s var(--delay) both}
 .award-unlock-depart{background:transparent}
 .award-unlock-depart .award-unlock-badge{animation:none}
 .award-unlock-depart .award-unlock-glow,.award-unlock-depart .award-unlock-sparkles,.award-unlock-depart .award-unlock-name{opacity:0;transition:opacity .25s;animation:none}
 .award-tab-pulse{animation:awardTabPulse .6s ease-out}
 .initial-collection-stage{display:flex;flex-direction:column;align-items:center;gap:9px;width:min(92vw,540px);color:#fff4c8;text-align:center;padding:10px;box-sizing:border-box}
 .initial-collection-stage h2{margin:0 0 8px;color:#fff4c8;font:700 clamp(1.35rem,5vw,2rem)/1.1 Fredoka,system-ui,sans-serif;text-shadow:0 2px 4px #152f28}
 .initial-collection-stage p{margin:0 0 4px;color:#fff9e7;font:500 .96rem/1.25 Fredoka,system-ui,sans-serif}
 .initial-collection-grid{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:5px;width:100%;margin:0 auto}
 .award-collection-celebration.collection-departing{background:rgba(10,37,34,.20)}
 .collection-departing .initial-collection-stage h2,.collection-departing .initial-collection-stage .award-unlock-glow,.collection-departing .initial-collection-stage .award-unlock-sparkles{opacity:0;transition:opacity .25s;animation:none}
 .initial-collection-badge{aspect-ratio:1;flex:0 0 var(--initial-size);width:var(--initial-size);min-width:0;filter:drop-shadow(0 0 6px #f9d36e99);animation:awardArrive .65s cubic-bezier(.16,1,.3,1) both;transform-origin:center;position:relative;z-index:1}
 .initial-collection-badge img{display:block;width:100%;height:100%;object-fit:contain}
 @media(prefers-reduced-motion:reduce){.initial-collection-badge{animation:none}}
 @keyframes awardArrive{0%{opacity:0;transform:translateY(48px) scale(.25) rotate(-12deg)}65%{opacity:1;transform:translateY(-4px) scale(1.07) rotate(3deg)}100%{opacity:1;transform:none}}
 @keyframes awardName{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
 @keyframes awardGlow{0%{opacity:0;scale:.3}40%{opacity:1;scale:1.05}100%{opacity:.8;scale:1}}
 @keyframes awardSpark{0%{opacity:0;transform:translate(0,0) scale(.1)}25%{opacity:1}80%{opacity:.9}100%{opacity:0;transform:translate(var(--sx),var(--sy)) rotate(100deg) scale(.3)}}
 @keyframes awardTabPulse{0%,100%{filter:none;scale:1}40%{filter:drop-shadow(0 0 9px #ffd76b);scale:1.2}}
 @media(prefers-reduced-motion:reduce){.award-unlock-badge,.award-unlock-name,.award-unlock-glow,.award-unlock-sparkles i,.award-tab-pulse{animation:none}.award-unlock-sparkles{display:none}}

 @media(min-width:650px){.award-tile{flex-basis:calc((100% - 32px)/5);}}
 `;document.head.append(st);
}
function awardEntryPaint(){
 const host=$("overallTable");if(!host)return;
 let button=$("elfAwardsEntry");
 if(!button&&awardOwner()){awardStyle();button=document.createElement("button");button.id="elfAwardsEntry";button.type="button";button.className="primary full";button.textContent="Personal Awards";button.onclick=()=>void openAwards();host.before(button);}
 if(button)button.hidden=!awardOwner();
 if(awardPreviewOwner&&awardPreviewOwner!==awardOwner())awardReset();
 if(!awardOwner()&&state.view==="awards"){show("home");return;}
}
const dailyVisitCache=new Map(),dailyVisitPending=new Map(),dailyVisitRetry=new Map();
async function trackDailyVisit(){
 const owner=state.session?.user?.id;
 if(workshop||!ready||!owner||document.hidden||familyAuthPending||familyBusyFlag||moderationLocked()||state.profile?.id!==owner)return null;
 const day=today(),key=owner+":"+day;
 if(day<"2026-12-01"||day>"2026-12-24")return null;
 if(dailyVisitCache.has(key))return dailyVisitCache.get(key);
 if(dailyVisitPending.has(key))return dailyVisitPending.get(key);
 if((dailyVisitRetry.get(key)||0)>Date.now())return null;
 const pending=(async()=>{
  try{
   const visit=await api("rpc/elf_winter_track_visit",{method:"POST",body:{},expectedOwner:owner});
   if(visit?.day===day&&Number.isInteger(visit.best_streak)&&Number.isInteger(visit.streak)){dailyVisitCache.set(key,visit);return visit;}
  }catch(_){}
  dailyVisitRetry.set(key,Date.now()+30000);return null;
 })();
 dailyVisitPending.set(key,pending);
 try{return await pending;}finally{dailyVisitPending.delete(key);}
}
async function awardReadMetrics(owner){
 if(winterServerActive(owner)){
  const data=await winterSync(false);if(!data||!winterCurrent(owner))throw Error("Awards unavailable");return {...data.metrics,_earned:data.earned};
 }
 const snow=snowPreviewData||snowPreviewRead(owner);
 const current={events:new Set((state.attempts||[]).filter(a=>a.status==="finished"&&a.result!=null).map(a=>a.event_day)).size,fashion:0,practice:Array.isArray(snow.practiceCredits)?snow.practiceCredits.length:0,sniper:0,magnet:0,streak:0,podium:0,gold:0};
 const [visit,fashion]=await Promise.all([trackDailyVisit().catch(()=>null),api("rpc/elf_fashion_change_count",{method:"POST",body:{},expectedOwner:owner}).catch(()=>null)]);
 if(fashion!=null&&Number.isFinite(Number(fashion)))current.fashion=Number(fashion);
 if(state.session?.user?.id===owner&&visit)current.streak=visit.best_streak;
 try{
  const rows=await api("event_standings?select=day,position&player_id=eq."+encodeURIComponent(owner)+"&position=lte.3",{expectedOwner:owner});
  current.podium=new Set((rows||[]).map(r=>r.day)).size;current.gold=new Set((rows||[]).filter(r=>Number(r.position)===1).map(r=>r.day)).size;
 }catch(_){}
 return current;
}
const eventProgressLabels={completed:"Completed",practice:"Practice only",missing:"Not completed",locked:"Locked"};
function eventProgressStatus(row){
 return row.completed?"completed":!row.open?"locked":row.attempted?"missing":row.practiced?"practice":"missing";
}
function paintEventProgress(rows,owner,serial){
 const host=$("personalEventProgress");if(!host||serial!==awardLoadSerial||!eventProgressAllowed(owner)||state.view!=="awards")return;
 const events=rows.slice().sort((a,b)=>Number(a.day)-Number(b.day)),open=events.filter(e=>e.open),completed=open.filter(e=>e.completed).length;
 if(events.length!==24||new Set(events.map(e=>Number(e.day))).size!==24)throw Error("Incomplete event schedule");
 const title=document.createElement("h2");title.className="event-progress-heading";title.textContent="Event Progress";
 const count=document.createElement("p");count.className="event-progress-count";count.textContent=completed+" / "+open.length+" available events completed";
 const track=document.createElement("div");track.className="event-progress-track";track.setAttribute("role","progressbar");track.setAttribute("aria-label","Official event completion");track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax",String(Math.max(1,open.length)));track.setAttribute("aria-valuenow",String(completed));
 const fill=document.createElement("span");fill.style.width=(open.length?completed/open.length*100:0)+"%";track.append(fill);
 const grid=document.createElement("div");grid.className="event-progress-grid";grid.setAttribute("aria-label","Advent event progress");
 const detail=document.createElement("div");detail.className="event-progress-detail";detail.setAttribute("aria-live","polite");
 const detailTitle=document.createElement("strong"),detailStatus=document.createElement("span");detail.append(detailTitle,detailStatus);
 const statuses={completed:"✓",practice:"P",missing:"–",locked:""};
 const select=(row,button)=>{
  for(const b of grid.children)b.setAttribute("aria-pressed",String(b===button));
  detailTitle.textContent="Day "+row.day+" · "+(getGame(row.game_key)?.name||games[Number(row.day)-1]?.name||"Event");
  detailStatus.textContent=eventProgressLabels[eventProgressStatus(row)];
 };
 for(const row of events){
  const status=eventProgressStatus(row),button=document.createElement("button"),number=document.createElement("strong"),mark=document.createElement("span");
  button.type="button";button.className="event-progress-day";button.dataset.status=status;button.setAttribute("aria-pressed","false");number.textContent=String(row.day);
  mark.setAttribute("aria-hidden","true");if(status==="locked"){mark.innerHTML='<svg class="event-progress-lock" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3.5" y="7" width="9" height="7" rx="1.5"/><path d="M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7"/></svg>';}else mark.textContent=statuses[status];
  const name=getGame(row.game_key)?.name||games[Number(row.day)-1]?.name||"Event";button.setAttribute("aria-label","Day "+row.day+" · "+name+" · "+eventProgressLabels[status]);button.onclick=()=>select(row,button);button.append(number,mark);grid.append(button);
 }
 const legend=document.createElement("div");legend.className="event-progress-legend";
 for(const [key,label] of [["completed","Completed"],["practice","Practice only"],["missing","Not completed"],["locked","Locked"]]){
  const item=document.createElement("span");item.className=key;const icon=document.createElement("i");icon.textContent=statuses[key]||"·";icon.setAttribute("aria-hidden","true");item.append(icon,document.createTextNode(label));legend.append(item);
 }
 host.replaceChildren(title,count,track,grid,legend,detail);host.hidden=false;
 const initial=open.find(e=>!e.completed)||open[open.length-1]||events[0];if(initial)select(initial,grid.children[events.indexOf(initial)]);
}
async function loadEventProgress(owner,serial){
 const host=$("personalEventProgress");if(!host||!eventProgressAllowed(owner))return;
 host.hidden=false;host.textContent="Loading event progress…";
 try{
  const rows=await api("rpc/elf_event_progress",{method:"POST",body:{},expectedOwner:owner});
  if(!Array.isArray(rows))throw Error("Invalid progress response");
  paintEventProgress(rows,owner,serial);
 }catch(_){
  if(serial!==awardLoadSerial||!eventProgressAllowed(owner)||state.view!=="awards")return;
  host.textContent="Event progress temporarily unavailable. ";const retry=document.createElement("button");retry.type="button";retry.className="secondary";retry.textContent="Retry";retry.onclick=()=>void loadEventProgress(owner,serial);host.append(retry);
 }
}
async function openAwards(){
 const owner=awardOwner();if(!owner)return;
 awardReturnView=state.view==="standings"?"standings":"profile";
 awardStyle();
 if(awardPreviewOwner!==owner){awardReset();awardPreviewOwner=owner;}
 const serial=++awardLoadSerial;
 let view=$("awardsView");if(!view){view=document.createElement("section");view.className="view";view.id="awardsView";view.hidden=true;document.querySelector(".app-shell main").append(view);}
 view.innerHTML='<div class="page-banner"><span class="kicker">'+(elfingtonWorldActive()?'YOUR ELFINGTON':'YOUR ELFLYMPICS')+'</span><h1>Personal Awards</h1></div><div class="wrap content">'+(elfingtonWorldActive()?'':'<section class="profile-card" id="personalEventProgress" hidden aria-label="Event progress"></section>')+'<div id="awardContent" aria-live="polite">Loading awards…</div><button type="button" id="awardsBack" class="secondary full">Back</button></div>';
 $("awardsBack").textContent=awardReturnView==="profile"?"Back to Profile":elfingtonWorldActive()?"Hall of Fame":"Back to Standings";$("awardsBack").onclick=()=>show(awardReturnView);show("awards");
 if(eventProgressAllowed(owner))void loadEventProgress(owner,serial);
 try{
  const cached=winterSnapshot(owner),local=awardCachedMetrics?.owner===owner&&awardCachedMetrics.live===winterServerActive(owner)?awardCachedMetrics.metrics:null;
  const [catalogue,metrics]=await Promise.all([readAwardCatalogue(),cached?Promise.resolve({...cached.metrics,_earned:cached.earned}):local?Promise.resolve(local):awardReadMetrics(owner),preloadAwardAtlas()]);
  if(serial!==awardLoadSerial||awardOwner()!==owner)return;
  if(!Array.isArray(catalogue)||catalogue.length!==(expandedFeatures?19:8)||catalogue.some(c=>!c||typeof c.id!=="string"||typeof c.name!=="string"||!Array.isArray(c.awards)||!c.awards.length||c.awards.some(a=>!a||typeof a.name!=="string"||typeof a.file!=="string"||!Number.isInteger(a.milestone))))throw Error("Award collection incomplete");
  awardCatalogue=catalogue;awardMetrics=metrics;awardCachedMetrics={owner,live:winterServerActive(owner),metrics};awardMerge(owner,catalogue,metrics);awardRender();void scanAwards();
 }catch(_){if(serial===awardLoadSerial&&awardOwner()===owner)$("awardContent").textContent="Awards could not load. Go back and try again.";}
}
function awardRender(){
 const owner=awardOwner(),host=$("awardContent");if(!owner||owner!==awardPreviewOwner||!host||!awardCatalogue||!awardMetrics)return;
 const live=winterServerActive(owner),earnedKeys=new Set(live?(awardMetrics._earned||[]).map(x=>x.collection+":"+x.milestone):(awardHistory(owner)?.earned||[]));
 const earned=(c,a)=>earnedKeys.has(awardId(c,a))||(!live&&(c.id==="firsts"?Array.isArray(awardMetrics.firsts)&&awardMetrics.firsts.includes(a.milestone):Number(awardMetrics[c.id]||0)>=a.milestone));
 const refresh=(button,c,a)=>{
  const has=earned(c,a),retired=awardRetired(c);button.classList.toggle("earned",has);button.classList.toggle("locked",!has);button.classList.toggle("retired",retired);button.setAttribute("aria-label",a.name+", "+awardRequirement(c.id,a.milestone)+", "+(retired?(has?"Earned in 2026, retired":"Not earned, retired"):(has?"Unlocked":"Still to achieve")));button.onclick=()=>awardDetail(c,a,has,owner);
 };
 if(host.dataset.ready==="true"&&host.dataset.owner===owner){
  for(const c of awardCatalogue)for(const a of c.awards){const b=host.querySelector('[data-award-key="'+awardId(c,a)+'"]');if(b)refresh(b,c,a);}
  return;
 }
 const fragment=document.createDocumentFragment();let index=0;
 for(const c of awardCatalogue){
  const card=document.createElement("section");card.className="profile-card award-collection"+(awardRetired(c)?" retired-collection":"");
  const title=document.createElement("h2");title.textContent=c.name;
  const grid=document.createElement("div");grid.className="award-grid";
  for(const a of c.awards){
   const button=document.createElement("button");button.type="button";button.className="award-tile";button.dataset.awardKey=awardId(c,a);refresh(button,c,a);
   if(awardAtlasReady){
    const art=document.createElement("span");art.className="award-atlas-tile";art.setAttribute("aria-hidden","true");art.style.backgroundPosition=(index%8/7*100)+"% "+(Math.floor(index/8)/6*100)+"%";button.append(art);
   }else{
    const img=document.createElement("img");img.src=awardArtwork(a);img.alt="";img.loading="lazy";img.decoding="async";button.append(img);
   }
   index++;grid.append(button);
  }
  card.append(title);if(awardRetired(c)){const note=document.createElement("p");note.className="award-retired-note";note.textContent="2026 Elflympics · Retired";card.append(note);}card.append(grid);fragment.append(card);
 }
 host.replaceChildren(fragment);host.dataset.owner=owner;host.dataset.ready="true";
}
function awardDetail(c,a,earned,owner){
 if(awardOwner()!==owner)return;
 let d=$("awardDetailDialog");if(d)d.remove();
 d=document.createElement("dialog");d.id="awardDetailDialog";d.className="dialog";d.innerHTML='<div class="modal award-detail"><img alt=""><h2></h2><p class="award-requirement"></p><p class="award-achievement-status" hidden>Still to achieve</p><button type="button" class="secondary full" id="awardDetailClose">Close</button></div>';
 const img=d.querySelector("img");img.src=awardArtwork(a);img.classList.toggle("locked",!earned);img.classList.toggle("retired",awardRetired(c));d.querySelector("h2").textContent=a.name;d.querySelector(".award-requirement").textContent=awardRequirement(c.id,a.milestone);const status=d.querySelector(".award-achievement-status");status.hidden=earned&&!awardRetired(c);status.textContent=awardRetired(c)?(earned?"Earned during the 2026 Elflympics. This award is now retired.":"Retired after the 2026 Elflympics. This award can no longer be earned."):"Still to achieve";
 document.body.append(d);
 $("awardDetailClose").onclick=()=>d.close();d.addEventListener("close",()=>d.remove(),{once:true});d.showModal();
}

function snowPreviewRead(owner){
 const live=winterSnapshot(owner);if(live)return live;
 try{if(localStorage.getItem(snowPreviewKey+owner)===null){const legacy=JSON.parse(localStorage.getItem("elflympics-private-snow-v1:"+owner)||"null");const clean={balance:5,hits:{},recentIds:[],incoming:[],practiceCredits:Array.isArray(legacy?.practiceCredits)?legacy.practiceCredits:[]};snowPreviewWrite(owner,clean);localStorage.removeItem("elflympics-private-snow-v1:"+owner);return clean;}const data=JSON.parse(localStorage.getItem(snowPreviewKey+owner)||"null");if(data&&Number.isSafeInteger(data.balance)&&data.balance>=0&&data.hits&&typeof data.hits==="object"&&!Array.isArray(data.hits))return data;}catch(_){}
 return {balance:5,hits:{},recentIds:[],incoming:[]};
}
function snowPreviewWrite(owner,data){if(winterServerActive(owner))return;try{localStorage.setItem(snowPreviewKey+owner,JSON.stringify(data));}catch(_){}}
function snowPracticeReward(r,score,details){
 if(!winterCurrent(r.practiceOwner)||r.mode!=="practice"||r.practiceRewarded||!winterUUID(r.practiceId))return;
 const d=details&&typeof details==="object"?details:{};
 if(d.completed===false||d.aborted===true||["abort","aborted","quit","cancelled","give-up","giveup"].includes(String(d.reason||"").toLowerCase()))return;
 if(r.game.key==="shift-in-maze"&&d.won!==true&&d.won!==1)return;
 if(r.game.key==="ice-links"&&d.completed!==true&&!(Number(d.puzzles)>0&&Number(d.completed)>=Number(d.puzzles)))return;
 if(r.game.key==="fourfold"&&Number(d.groups)!==4)return;
 if(r.game.key==="santas-arrow-escape"&&Number(d.boards)!==3)return;
 const puzzle=["jigsaw","word-salad","ice-links","fourfold","santas-arrow-escape","shift-in-maze"].includes(r.game.key);
 if(!puzzle&&(Date.now()-(r.practiceStartedAt||Date.now())<10000||score<=0))return;
 const owner=r.practiceOwner;eventRewardMark(owner);if(winterServerActive(owner)){r.practiceRewarded=true;void queueWinterPractice(r);return;}
 if(!snowPreviewEnabled()){r.practiceRewarded=true;void winterSync(true).then(data=>{if(data?.enabled&&winterCurrent(owner)&&winterServerActive(owner))void queueWinterPractice(r);});return;}
 const old=snowPreviewData||snowPreviewRead(owner),credits=Array.isArray(old.practiceCredits)?old.practiceCredits:[];
 if(credits.includes(r.practiceId))return;
 r.practiceRewarded=true;
 const next={...old,balance:old.balance+2,practiceCredits:[...credits,r.practiceId]};
 snowPreviewDrop();snowPreviewWrite(owner,next);snowPreviewPaint();
 toast("+2 snowballs");void scanAwards(true);
}
function snowPreviewHits(id){if(!id||!snowPreviewEnabled())return [];const data=winterSnapshot()||snowPreviewData||snowPreviewRead(state.session.user.id);return Array.isArray(data.hits?.[id])?data.hits[id]:[];}
let podiumCompanionsOwner=null,podiumCompanions=new Map(),podiumCompanionsAt=0,podiumCompanionsFlight=null,podiumCompanionsKey="";
function podiumCompanionFor(id){
 if(podiumCompanionsOwner!==state.session?.user?.id)return null;
 const pet=podiumCompanions.get(id);if(!pet)return null;
 const hits=winterSnapshot()?.companion_hits?.[id];
 return {...pet,snowHits:Array.isArray(hits)?hits:[]};
}
function renderChampionshipPodium(){
 const host=$("championshipPodium");if(document.querySelector("#standingsView.elfington-hall-active")){if(host){host.dataset.paused="true";window.ElfPodium?.render(host,[]);host.hidden=true;}return;}if(!finalBoardReady()){window.ElfPodium?.render(host,[]);if(host)host.hidden=true;return;}
 window.ElfPodium?.render(host,finalPreviewActive()?finalPreviewMedals:ready&&state.session?state.standings:[],workshop&&!conf.isolated,snowPreviewHits,id=>finalPreviewActive()?finalPreviewMedals.find(r=>r.player_id===id)?.companion:podiumCompanionFor(id),finalEventsLocked());
 if(finalPreviewActive()&&host?.querySelector(".elf-podium-title"))host.querySelector(".elf-podium-title").textContent="Final championship podium";
}
async function refreshPodiumCompanions(force=false){
 const owner=state.session?.user?.id;
 if(podiumCompanionsOwner!==owner){podiumCompanionsOwner=owner;podiumCompanions=new Map();podiumCompanionsAt=0;podiumCompanionsKey="";podiumCompanionsFlight=null;}
 if(!owner||!expandedFeatures||!ready||state.view!=="standings"||document.hidden||!winterCurrent(owner)||document.querySelector("#standingsView.elfington-hall-active"))return;
 const ranked=(state.standings||[]).filter(r=>Number(r.events_finished)>0&&[1,2,3].includes(Number(r.position)));
 const ids=new Set([1,2,3].flatMap(rank=>ranked.filter(r=>Number(r.position)===rank).sort((a,b)=>String(a.player_id).localeCompare(String(b.player_id))).slice(0,3).map(r=>r.player_id)));
 if(!ids.size||podiumCompanionsFlight)return;
 const key=[...ids].sort().join(",");
 if(!force&&key===podiumCompanionsKey&&Date.now()-podiumCompanionsAt<90000)return;
 podiumCompanionsAt=Date.now();podiumCompanionsKey=key;
 const token={};podiumCompanionsFlight=token;
 try{
  // Reuse the existing authenticated public-appearance directory. No new
  // database writes or additional background polling on other tabs.
  const data=await winterRPC(owner,"elf_village_directory",{},1);
  if(podiumCompanionsFlight!==token||state.session?.user?.id!==owner||!Array.isArray(data?.players))return;
  const next=new Map();
  for(const p of data.players){if(!ids.has(p.id)||!p.companion||!["husky","deer","penguin","fox","polar","owl","hare"].includes(p.companion.species))continue;next.set(p.id,{species:p.companion.species,appearance:p.companion.appearance||{},name:p.companion.appearance?.name||p.companion.name||p.companion.species});}
  podiumCompanions=next;renderChampionshipPodium();
 }catch{}finally{if(podiumCompanionsFlight===token)podiumCompanionsFlight=null;}
}
function snowPreviewRefreshArtwork(){for(const img of document.querySelectorAll('img[data-snow-player]')){const id=img.dataset.snowPlayer,source=snowPortraitSources.get(id);if(source)img.src=portraitUri(source.normalized,source.flag,snowPreviewHits(id));if(!snowPreviewEnabled())delete img.dataset.snowPlayer;}renderChampionshipPodium();}
function snowPreviewSave(){if(snowFrameOwner&&snowPreviewData)snowPreviewWrite(snowFrameOwner,snowPreviewData);}
function snowPreviewDrop(){snowOpenSerial++;snowOpening=false;snowFrame?.remove();snowFrame=null;snowFrameOwner=null;snowPreviewData=null;}
function snowPreviewPaint(){
 const button=$("snowballButton");if(!button)return;
 const enabled=snowPreviewEnabled(),owner=enabled?state.session.user.id:null;
 if(winterUiOwner!==owner){if(updateJourneyPreview&&updateJourneyPreview.owner!==owner){updateJourneyPreview.giftDone?.(false);updateJourneyPreview=null;}if(dailyGiftVisual&&dailyGiftVisual.owner!==owner){dailyGiftVisual.overlay?.remove();dailyGiftVisual=null;}if(dailyGiftDialog&&dailyGiftOwner!==owner){dailyGiftDialog.close();dailyGiftDialog.remove();dailyGiftDialog=null;dailyGiftOwner=null;}winterUiOwner=owner;snowNoticeSeen="";if(snowEmptyDialog?.open)snowEmptyDialog.close();if(snowNotice?.open)snowNotice.close();$("awardDetailDialog")?.close();awardQueue=[];document.querySelectorAll(".award-unlock-overlay").forEach(x=>{if(x.dataset.awardOwner!==owner)x.remove();});}
 if(snowFrameOwner&&snowFrameOwner!==owner)snowPreviewDrop();
 button.hidden=!enabled;button.disabled=eventRewardBlocksSnow(owner)||eventRewardOpenChecking===owner&&!!owner;$("heroHow").hidden=enabled||document.documentElement.classList.contains("elf-guide-ready");awardEntryPaint();
 if(!enabled){if($("ticketButton"))$("ticketButton").hidden=true;$("awardDetailDialog")?.close();if(creatorTour)finishCreatorTour(false);if(state.view==="help"){show("home");return;}snowNoticeSeen="";if(snowNotice?.open)snowNotice.close();snowCoverageSerial++;if(snowCoverageDialog?.open)snowCoverageDialog.close();snowPreviewRefreshArtwork();if(state.view==="snowball")show("home");return;}
 const data=winterSnapshot(owner)||snowPreviewData||snowPreviewRead(owner);
 const displayedBalance=giftDisplayBalance(owner,data);
 paintWalletIdentity();const ticket=$("ticketButton"),separate=ticketsActive();
 const ammo=separate&&ammoHeaderOwner===owner?ammoHeaderCount:null;
 if(ticket){ticket.hidden=!separate||!enabled;ticket.disabled=button.disabled;ticket.classList.toggle("ticket-empty",displayedBalance===0);$("ticketBalance").textContent=String(displayedBalance);ticket.dataset.digits=String(displayedBalance).length;ticket.setAttribute("aria-label",walletAmount(displayedBalance)+". Open Village ticket guide");}
 if(separate)refreshAmmoHeader(owner);
 const shown=separate?(ammo===null?"—":String(ammo)):String(displayedBalance);
 button.classList.toggle("snowball-empty",separate?ammo===0:displayedBalance===0);
 if($("snowballBalance").textContent!==shown)$("snowballBalance").textContent=shown;button.dataset.digits=shown.length;
 const snowLabel=separate?(ammo===null?"Snowball supply loading":ammo+" "+(ammo===1?"snowball":"snowballs")+". Buy more snowballs"):expandedFeatures?(displayedBalance+" snowballs. Open Village and snowball guide"):(displayedBalance===0?"No snowballs left. Find out how to earn more":displayedBalance+" snowballs. Open Snowball Fight");if(button.getAttribute("aria-label")!==snowLabel)button.setAttribute("aria-label",snowLabel);
 const pressed=String(state.view==="snowball");if(button.getAttribute("aria-pressed")!==pressed)button.setAttribute("aria-pressed",pressed);
 if(data.incoming?.length&&state.profile?.id===owner&&!eventRewardVisual&&!eventRewardPending(owner).length&&!updateJourneyPreview&&!dailyGiftOpening&&!dailyGiftDialog?.open&&!dailyGiftVisual&&!pendingDailyGift(owner)&&!snowOpening&&!state.race&&!awardPlaying&&!document.hidden&&!document.querySelector("dialog[open]")&&state.view!=="snowball"){const signature=owner+"|"+data.incoming.map(x=>x.key).join(",");if(snowNoticeSeen!==signature){snowNoticeSeen=signature;queueMicrotask(()=>{if(snowPreviewEnabled()&&state.session.user.id===owner&&!eventRewardVisual&&!eventRewardPending(owner).length&&!updateJourneyPreview&&!dailyGiftOpening&&!dailyGiftDialog?.open&&!dailyGiftVisual&&!pendingDailyGift(owner)&&!snowOpening&&!state.race&&!document.querySelector("dialog[open]"))snowPreviewShowIncoming();else snowNoticeSeen="";});}}
}
// These four tiles own their finish; generic frost-sprite rules must never repaint them.
function applyProfileTileColours(host){
 const styles=[
  ["creatorAwardsButton","#f8dc8c","#d9a939","#ae7c20","#97701d","#513811","0 1px 0 #fff6"],
  ["editElfAvatar","#cc3d4c","#9c2132","#851a29","#741725","#fff8eb","0 1px 2px #54141d"],
  ["creatorHowButton","#388451","#1b6036","#175130","#16462b","#fff8eb","0 1px 2px #123e26"],
  ["profileSettingsToggle","#e7ebee","#b9c2c9","#8997a0","#78868e","#26363e","0 1px 0 #fff8"],
  ["januaryWelcomePreview","#8370bd","#53418c","#473577","#362763","#fff8eb","0 1px 2px #332550"],
  ["seasonPreviewButton","#8370bd","#53418c","#473577","#362763","#fff8eb","0 1px 2px #332550"]
 ];
 for(const [id,top,bottom,edge,shadow,ink,textShadow] of styles){
  const b=host.querySelector("#"+id);if(!b)continue;
  b.classList.remove("secondary");b.classList.add("profile-tile");
  const props={appearance:"none","-webkit-appearance":"none","border-image":"none","border-image-source":"none",border:"1px solid "+edge,background:"linear-gradient(180deg,"+top+","+bottom+")","background-color":bottom,color:ink,"border-radius":"10px","box-shadow":"inset 0 1px 0 #ffffff45,0 2px 0 "+shadow,"text-shadow":textShadow,filter:"none",display:"flex","align-items":"center","justify-content":"center",gap:"8px",width:"100%","min-height":"48px",height:"auto",position:"relative",padding:"11px 36px",font:"650 16px/1.2 Fredoka,ui-rounded,system-ui,sans-serif"};
  for(const [name,value] of Object.entries(props))b.style.setProperty(name,value,"important");
 }
}
function snowPreviewProfile(host){
 if(!snowPreviewEnabled()||!host)return;
 const how=document.createElement("button");how.type="button";how.id="creatorHowButton";how.className="secondary profile-action profile-tile profile-tile-green";how.textContent="How it works";how.onclick=openCreatorHelp;host.append(how);
 const awards=document.createElement("button");awards.type="button";awards.id="creatorAwardsButton";awards.className="secondary profile-action profile-tile profile-tile-gold";awards.textContent="Personal Awards";awards.onclick=()=>void openAwards();host.prepend(awards);
 const settingsToggle=host.querySelector("#profileSettingsToggle"),settingsPanel=host.querySelector("#profileSettingsPanel");if(settingsToggle&&settingsPanel)host.append(settingsToggle,settingsPanel);
 applyProfileTileColours(host);
 const data=winterSnapshot()||snowPreviewData||snowPreviewRead(state.session.user.id);if(data.incoming?.length||data.hits?.[state.session.user.id]?.length){const wipe=document.createElement("button");wipe.type="button";wipe.className="secondary profile-action";wipe.textContent="Wipe snow off";wipe.onclick=snowPreviewShowIncoming;host.append(wipe);}
}
function snowIncomingGroups(entries){
 const groups=new Map();
 for(const entry of Array.isArray(entries)?entries:[]){
  if(!entry||!entry.name)continue;
  const id=entry.id||"name:"+entry.name,previous=groups.get(id);
  const count=Number.isSafeInteger(entry.count)&&entry.count>0?entry.count:1;
  groups.set(id,{...previous,...entry,count:(previous?.count||0)+count});
 }
 return [...groups.values()];
}
function snowPreviewShowIncoming(){
 if(!snowPreviewEnabled())return;
 const owner=state.session.user.id,data=winterSnapshot(owner)||snowPreviewData||snowPreviewRead(owner);if(!data.incoming?.length&&!data.hits?.[owner]?.length)return;
 if(!snowNotice){snowNotice=document.createElement("dialog");snowNotice.id="snowPreviewNotice";snowNotice.className="dialog";document.body.append(snowNotice);}
 const senders=snowIncomingGroups(data.incoming),roster=new Map((state.standings||[]).map(row=>[row.player_id,row]));
 const rows=senders.map(sender=>{
  const profile=roster.get(sender.id),name=profile?.display_name||sender.name;
  const avatar=portraitMarkup(profile?.avatar_config??sender.avatar??null,"snow-notice-sender-avatar",profile?.team_flag??sender.flag??null,sender.id||null);
  return '<li class="snow-notice-row"><div class="snow-notice-person">'+avatar+'<strong>'+clean(name)+'</strong></div><span class="snow-notice-count" aria-label="'+sender.count+' snowball '+(sender.count===1?'hit':'hits')+'"><img src="./assets/elflympics-ui/snowball-icon.png" alt="" aria-hidden="true"><span>'+sender.count+'</span></span></li>';
 }).join("");
 snowNotice.innerHTML='<div class="modal"><div class="auth-modal-scroll snow-notice-body"><h2 class="snow-notice-headline">You’ve been snowballed</h2><p class="snow-notice-by">by</p><ul class="snow-notice-senders" aria-label="Snowball senders">'+rows+'</ul><div class="snow-notice-portrait">'+portraitMarkup(state.profile?.avatar_config,"avatar-large",activeTeamFlag(),owner)+'</div><button class="primary full" type="button" id="snowWipe">Wipe snow off</button><button class="secondary full" type="button" id="snowLater" style="margin-top:8px">Leave the evidence</button></div></div>';

 const through=data.server_time||null;
 if(!data.incoming?.length){snowNotice.querySelector(".snow-notice-headline").textContent="Snow on your elf";snowNotice.querySelector(".snow-notice-by").hidden=true;snowNotice.querySelector(".snow-notice-senders").hidden=true;}
 const serverNotice=async wipe=>{const controls=[$("snowLater"),$("snowWipe")];controls.forEach(b=>b.disabled=true);try{await winterRPC(owner,"elf_winter_notice",{p_wipe:wipe,p_through:through},2);if(!winterCurrent(owner))return;snowNotice.close();if(winterSyncFlight&&winterSyncOwner===owner)await winterSyncFlight;if(winterCurrent(owner))await winterRefresh(true);}catch(_){if(winterCurrent(owner)){controls.forEach(b=>b.disabled=false);toast("Could not update snow. Please try again.");}}};
 $("snowLater").onclick=()=>{if(winterServerActive(owner))void serverNotice(false);else snowNotice.close();};
 $("snowWipe").onclick=()=>{if(!snowPreviewEnabled()||state.session.user.id!==owner)return;if(winterServerActive(owner)){void serverNotice(true);return;}const latest=snowPreviewData||snowPreviewRead(owner),hits={...latest.hits};delete hits[owner];snowPreviewDrop();snowPreviewWrite(owner,{...latest,hits,incoming:[]});snowNotice.close();updateAuthUI();snowPreviewRefreshArtwork();};
 if(!snowNotice.open)snowNotice.showModal();
}
function snowPreviewSize(){
 if(!snowFrame)return;
 const header=document.querySelector(".masthead"),nav=document.querySelector(".bottom-nav"),viewport=window.visualViewport?.height||window.innerHeight;
 const available=Math.max(220,Math.floor(viewport-header.getBoundingClientRect().height-nav.getBoundingClientRect().height-10));
 snowFrame.style.height=available+"px";
}
let snowEmptyDialog=null;
function showSnowEmpty(owner){
 if(!winterCurrent(owner)||!snowPreviewEnabled()||updateJourneyPreview||state.race||document.querySelector("dialog[open]"))return;
 const data=winterSnapshot(owner)||snowPreviewData||snowPreviewRead(owner);
 if(data.balance>0)return;
 if(!snowEmptyDialog){snowEmptyDialog=document.createElement("dialog");snowEmptyDialog.id="snowEmptyDialog";snowEmptyDialog.className="dialog";document.body.append(snowEmptyDialog);}
 snowEmptyDialog.innerHTML='<div class="modal snow-empty-card"><img src="./assets/elflympics-ui/snowball-icon.png" alt="" aria-hidden="true"><h2>Oh snow! You’re all out!</h2><p>Your snowball stash is empty, but the fun isn’t over! Earn <strong>2 snowballs</strong> for a successful practice or <strong>5 snowballs</strong> for completing an official event. Come back tomorrow for your next daily gift, too!</p><button class="primary full" type="button" id="snowEmptyEvents">Go to Events</button><button class="secondary full" type="button" id="snowEmptyClose">Not now</button></div>';
 $("snowEmptyEvents").onclick=()=>{snowEmptyDialog.close();if(winterCurrent(owner)){snowPreviewDrop();show("events");}};
 $("snowEmptyClose").onclick=()=>snowEmptyDialog.close();
 snowEmptyDialog.showModal();
}
window.addEventListener("message",e=>{
 const owner=state.session?.user?.id;
 if(!snowFrame||e.source!==snowFrame.contentWindow||e.origin!=="null"||snowFrameOwner!==owner||e.data?.type!=="elf-snow-empty")return;
 showSnowEmpty(owner);
});
async function openSnowPreview(){
 if(ticketsActive()&&expandedFeatures){show("village");return;}
 if(!snowPreviewEnabled()||snowOpening||eventRewardOpenChecking||updateJourneyPreview||dailyGiftVisual||!eventRewardMain()||state.race||document.querySelector("dialog[open]"))return;
 const owner=state.session.user.id;
 // Check confirmed credits BEFORE allowing entry, not after setting snowOpening.
 // A quick tap, a late score save, or a slow practice receipt must not bypass
 // the main-tab reward animation. Failed syncs never unlock the fight.
 if(eventRewardBlocksSnow(owner)){void winterRefresh(true);return;}
 eventRewardOpenChecking=owner;snowPreviewPaint();
 let fresh=null;
 try{const before=winterSnapshot(owner);fresh=await winterSync(true);if(fresh===before||!Array.isArray(fresh?.event_rewards))fresh=null;}
 finally{if(eventRewardOpenChecking===owner)eventRewardOpenChecking=null;snowPreviewPaint();}
 if(!winterCurrent(owner)||!snowPreviewEnabled()||!eventRewardMain()||state.race)return;
 if(eventRewardBlocksSnow(owner)){void eventRewardPump();return;}
 if(document.querySelector("dialog[open]")||dailyGiftVisual||pendingDailyGift(owner)||awardPlaying){void winterRefresh();return;}
 if(!fresh){toast("Could not check snowballs. Please try again.");return;}
 if(fresh.balance===0){showSnowEmpty(owner);return;}
 if(snowFrame&&snowFrameOwner===owner)snowPreviewDrop();
 const serial=++snowOpenSerial;snowOpening=true;
 try{
  if(!winterCurrent(owner)||serial!==snowOpenSerial||eventRewardBlocksSnow(owner))return;
  if((winterSnapshot(owner)||snowPreviewData||snowPreviewRead(owner)).balance===0){showSnowEmpty(owner);return;}
  const rows=await api("overall_standings?select=player_id,display_name,avatar_config,team_flag&order=position.asc",{expectedOwner:owner});
  if(serial!==snowOpenSerial||!snowPreviewEnabled()||state.session.user.id!==owner||!eventRewardMain()||state.race||document.querySelector("dialog[open]")||eventRewardBlocksSnow(owner))return;
  const seen=new Set(),roster=(rows||[]).filter(p=>p.player_id&&p.player_id!==owner&&!seen.has(p.player_id)&&seen.add(p.player_id)).map(p=>({id:p.player_id,name:p.display_name||"Elflympian",cfg:p.avatar_config||{},flag:p.team_flag||null}));
  if(!roster.length){toast("No other competitors are available.");return;}
  snowFrameOwner=owner;snowPreviewData=snowPreviewRead(owner);
  const frame=document.createElement("iframe");frame.title="Snowball Fight";frame.id="privateSnowFrame";frame.setAttribute("sandbox","allow-scripts");frame.referrerPolicy="same-origin";frame.src="./assets/snowball-fight/preview.html?v=13-restore-stable";
  frame.addEventListener("load",()=>{if(frame!==snowFrame||!snowPreviewEnabled()||state.session.user.id!==owner)return;frame.contentWindow.postMessage({type:"elf-snow-preview-init",roster,live:winterServerActive(owner),balance:snowPreviewData.balance,hits:snowPreviewData.hits,recentIds:(snowPreviewData.incoming||[]).map(x=>x.id).concat(snowPreviewData.recentIds||[])},"*");});
  snowFrame=frame;$("snowballView").replaceChildren(frame);show("snowball");snowPreviewSize();
 }catch(e){if(serial===snowOpenSerial)toast("Snowball Fight could not load. Please try again.");}
 finally{if(serial===snowOpenSerial){snowOpening=false;snowPreviewPaint();void eventRewardPump();}}
}
window.addEventListener("message",e=>{
 if(!snowFrame||e.source!==snowFrame.contentWindow||e.origin!=="null"||!snowPreviewEnabled()||snowFrameOwner!==state.session.user.id||!snowPreviewData||e.data?.type!=="elf-snow-preview-state"||winterServerActive())return;
 const b=e.data.balance;if(!Number.isInteger(b)||b<0||b>snowPreviewData.balance)return;
 const hits={};for(const [id,list] of Object.entries(e.data.hits||{}).slice(0,500)){
  if(!/^[0-9a-f-]{36}$/i.test(id)||!Array.isArray(list))continue;
  hits[id]=list.slice(-60).filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x)<1000&&Math.abs(p.y)<1000&&Number.isFinite(p.seed)&&["body","head","arm","left"].includes(p.part)).map(p=>({x:p.x,y:p.y,seed:p.seed,part:p.part}));
 }
 const own=state.session.user.id,ownHits=snowPreviewData.hits?.[own];if(Array.isArray(ownHits)&&ownHits.length)hits[own]=ownHits;else delete hits[own];
 const changed=JSON.stringify(hits)!==JSON.stringify(snowPreviewData.hits);snowPreviewData={...snowPreviewData,balance:b,hits,recentIds:snowPreviewData.recentIds||[],incoming:snowPreviewData.incoming||[]};snowPreviewSave();snowPreviewPaint();if(changed)snowPreviewRefreshArtwork();
});

window.addEventListener("message",async e=>{
 const frame=snowFrame,owner=state.session?.user?.id,d=e.data;
 if(!frame||e.source!==frame.contentWindow||e.origin!=="null"||snowFrameOwner!==owner||!winterServerActive(owner)||!winterCurrent(owner)||d?.type!=="elf-winter-shot"||!winterUUID(d.id)||!["reserve","resolve"].includes(d.action))return;
 const reply=(ok,data)=>{if(frame===snowFrame&&snowFrameOwner===owner&&winterCurrent(owner))frame.contentWindow.postMessage({type:"elf-winter-shot-reply",id:d.id,action:d.action,ok,...data},"*");};
 if(d.action==="reserve"&&!winterUUID(d.target)){reply(false,{error:"Competitor unavailable"});return;}
 winterShotBusy++;
 try{
  if(d.action==="reserve"){
   const separate=ticketsActive(),balance=await winterRPC(owner,separate?"elf_snowball_reserve":"elf_winter_reserve",{p_id:d.id,p_target:d.target},2);
   if(!Number.isSafeInteger(balance)||balance<0)throw Error("Invalid balance");
   const data=winterSnapshot(owner);if(separate)updateAmmoHeader(owner,balance);else if(data){data.balance=balance;if(winterCurrent(owner))snowPreviewPaint();}
   reply(true,{balance});
  }else{
   const hit=d.hit===null?null:d.hit;
   if(hit!==null&&(!hit||!Number.isFinite(hit.x)||hit.x<0||hit.x>320||!Number.isFinite(hit.y)||hit.y<0||hit.y>492||!Number.isFinite(hit.seed)||hit.seed<0||hit.seed>2147483647||!["body","head","arm","left"].includes(hit.part)))throw Error("Invalid shot");
   const p={owner,id:d.id,hit,expiresAt:Date.now()+110000};winterStore(winterShotPrefix,winterShotMemory,p);
   const landed=await winterRPC(owner,"elf_winter_resolve",{p_id:d.id,p_hit:hit},2);
   if(typeof landed!=="boolean")throw Error("Invalid shot response");
   winterForget(winterShotPrefix,winterShotMemory,p);reply(true,{landed});
  }
 }catch(_){reply(false,{error:d.action==="reserve"?"Could not throw. Check your connection or snowball balance.":"Shot awaiting confirmation. Reconnecting…"});}
 finally{winterShotBusy--;if(d.action==="resolve"&&winterCurrent(owner))void winterRefresh(true);}
});

window.addEventListener("resize",snowPreviewSize);window.visualViewport?.addEventListener("resize",snowPreviewSize);

const UK_FORMATTER=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/London",year:"numeric",month:"2-digit",day:"2-digit"});
let cachedUkDate=null,cachedUkAt=0,calendarRevision="";
let eventScheduleStatus="idle",eventScheduleFlight=null,eventScheduleLoadedDay=null,eventScheduleRetryAt=0,eventScheduleFailures=0;
let toastTimer=null,recoveryToken=null,recoveryBusy=false,recoveryExpired=false,recoveryIdentity=null,recoveryIdentityFlight=null,verifiedRecoveryEmail=null;
 let authBusy=false,authLinkError="";const authDraftKey="elflympics-auth-draft-v3",authCooldownKey="elflympics-auth-cooldown-v3";
function toast(s){const t=$("toast");t.textContent=s;t.classList.add("on");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("on"),3600);}
const today=()=>{const p=ukParts();return String(p.year)+"-"+String(p.month).padStart(2,"0")+"-"+String(p.day).padStart(2,"0");};
function ukParts(){const now=Date.now();if(cachedUkDate&&now-cachedUkAt<10000)return cachedUkDate;const p=UK_FORMATTER.formatToParts(new Date(now));cachedUkDate=Object.fromEntries(p.filter(x=>x.type!=="literal").map(x=>[x.type,Number(x.value)]));cachedUkAt=now;return cachedUkDate;}
let earlyAccessOwner=null,earlyAccessDays=new Set(),earlyAccessRequest=0;
function isPublicOpen(day){if(workshop||eventFor(day)?.testing_unlocked)return true;const p=ukParts();return p.year>2026||(p.year===2026&&(p.month>12||(p.month===12&&p.day>=day)));}
function hasEarlyAccess(day){return !workshop&&!!state.session?.user?.id&&earlyAccessOwner===state.session.user.id&&earlyAccessDays.has(Number(day))&&!isPublicOpen(day);}
function isOpen(day){return isPublicOpen(day)||hasEarlyAccess(day);}
async function loadEarlyAccess(){
 if(workshop||!ready||!state.session?.user?.id||familyAuthPending||state.race)return;
 const owner=state.session.user.id,serial=++earlyAccessRequest;
 try{
  const days=await rpc("elf_my_early_access",{});
  if(state.session?.user?.id!==owner||serial!==earlyAccessRequest)return;
  const next=new Set(Array.isArray(days)?days.map(Number).filter(d=>Number.isInteger(d)&&d>=1&&d<=24):[]);
  if(earlyAccessOwner!==owner||[...next].join(",")!==[...earlyAccessDays].join(",")){earlyAccessOwner=owner;earlyAccessDays=next;renderCalendar();}
 }catch(_){if(state.session?.user?.id===owner&&serial===earlyAccessRequest&&earlyAccessOwner===owner&&earlyAccessDays.size){earlyAccessDays=new Set();renderCalendar();}}
}
function resetEarlyAccess(){earlyAccessRequest++;earlyAccessOwner=null;earlyAccessDays=new Set();calendarRevision="";}

// December UK time is GMT. Keep the official-start cutoff separate from the final lock:
 // an official attempt already reserved before midnight retains its existing save/retry path.
const officialCutoff=Date.parse("2026-12-25T00:00:00Z"),finalEventCutoff=Date.parse("2026-12-25T00:30:00Z");
let finalStandingsPreview=false,finalBoardRows=null,finalPreviewMedals=[],finalPreviewMedalsOwner=null;
const isolatedFinalPreview=conf.isolated===true&&location.hostname==="elflympics-workshop-2026.pages.dev";
function isFinal(){return !workshop&&Date.now()>=officialCutoff;}
function finalEventsLocked(){return isolatedFinalPreview||(!workshop&&!conf.isolated&&Date.now()>=finalEventCutoff);}
function newOfficialClosed(){return finalEventsLocked()||isFinal();}
// Only crown competitors using an overall standings response requested after
// the grace period ended. A slower pre-cutoff request cannot replace final rows.
function acceptStandingsRows(rows,requestedAt){
 const finalRead=finalEventsLocked()&&!finalPreviewActive()&&requestedAt>=finalEventCutoff;
 if(finalEventsLocked()&&!finalRead&&finalBoardRows===state.standings)return;
 state.standings=rows||[];finalBoardRows=finalRead?state.standings:null;
}
function finalBoardReady(){return finalPreviewActive()||!finalEventsLocked()||finalBoardRows===state.standings;}
// Live world identity follows the ceremony landing. The canonical isolated
// Workshop now hosts the January release, independently of per-account synthetic
// podium/replay flags. Resetting a replay must never hide the actual January world.
function elfingtonWorldActive(){return isolatedFinalPreview||(!workshop&&!conf.isolated&&Date.now()>=finalEventCutoff+106200);}
// Post-ceremony presentation only; legacy Snowball wallet becomes Tickets
// without converting or rewriting the server balance. Throwing uses separate
// authoritative ammunition RPCs. Weekly earning is not offered before Arcade opens.
const ticketIcon="./assets/elfington/ticket-price.svg",snowCurrencyIcon="./assets/elflympics-ui/snowball-icon.png";
const ticketsActive=()=>elfingtonWorldActive();
const walletIcon=()=>ticketsActive()?ticketIcon:snowCurrencyIcon;
const walletAmount=n=>String(n)+" "+(ticketsActive()?(Number(n)===1?"ticket":"tickets"):(Number(n)===1?"snowball":"snowballs"));
const walletButton=()=>ticketsActive()?$("ticketButton"):$("snowballButton");
let ammoHeaderOwner=null,ammoHeaderCount=null,ammoHeaderStamp=0,ammoHeaderFlight=null,ammoHeaderRevision=0;
function paintWalletIdentity(){
 const ticket=$("ticketButton"),snow=$("snowballButton");if(!ticket||!snow)return;
 const active=ticketsActive();ticket.hidden=!active||snow.hidden;
 const img=snow.querySelector("img");if(img&&img.getAttribute("src")!==snowCurrencyIcon)img.src=snowCurrencyIcon;
}
function refreshAmmoHeader(owner){
 if(!ticketsActive()||!winterCurrent(owner))return;
 if(ammoHeaderOwner!==owner){ammoHeaderOwner=owner;ammoHeaderCount=null;ammoHeaderStamp=0;ammoHeaderRevision++;}
 if(ammoHeaderFlight||Date.now()-ammoHeaderStamp<15000)return;
 ammoHeaderStamp=Date.now();const revision=ammoHeaderRevision;
 const flight=winterRPC(owner,"elf_snowball_supply",{},1).then(result=>{if(winterCurrent(owner)&&ticketsActive()&&validSnowAmmo(result)&&revision===ammoHeaderRevision)updateAmmoHeader(owner,result.snowballs);}).catch(()=>{}).finally(()=>{if(ammoHeaderFlight===flight)ammoHeaderFlight=null;});
 ammoHeaderFlight=flight;
}
function updateAmmoHeader(owner,count){
 if(!winterCurrent(owner)||!Number.isSafeInteger(count)||count<0)return;
 ammoHeaderOwner=owner;ammoHeaderCount=count;ammoHeaderStamp=Date.now();ammoHeaderRevision++;snowPreviewPaint();
}
function commerceError(message){const s=String(message||"");return ticketsActive()?s.replace(/\bsnowballs\b/gi,m=>m[0]==="S"?"Tickets":"tickets").replace(/\bsnowball balance\b/gi,"ticket balance"):s;}
function validSnowAmmo(data){return data&&data.separate===true&&Number.isSafeInteger(data.tickets)&&data.tickets>=0&&Number.isSafeInteger(data.snowballs)&&data.snowballs>=0;}
function updateSnowAmmoWallet(owner,data){
 if(!validSnowAmmo(data)||!winterCurrent(owner))throw Error("Snowball supply unavailable.");
 const w=winterSnapshot(owner);if(w)w.balance=data.tickets;updateAmmoHeader(owner,data.snowballs);
 window.ElfSnowAmmoChanged?.(owner,{balance:data.tickets,ammo:data.snowballs});return data;
}
let ammoShopDialog=null,ammoShopBusy=false;
const ammoPendingKey=owner=>"elfington-ammo-purchase-v1:"+owner;
function ammoPending(owner){try{const p=JSON.parse(localStorage.getItem(ammoPendingKey(owner))||"null");return p&&winterUUID(p.id)&&Number.isSafeInteger(p.qty)&&p.qty>=1&&p.qty<=100?p:null}catch{return null}}
async function openElfSnowAmmoShop(){
 if(!ticketsActive()||ammoShopBusy||document.querySelector("dialog[open]"))return;
 const owner=state.session?.user?.id;if(!winterCurrent(owner))return;
 if(!ammoShopDialog){ammoShopDialog=document.createElement("dialog");ammoShopDialog.id="elfSnowAmmoShop";ammoShopDialog.className="dialog";document.body.append(ammoShopDialog);}
 const d=ammoShopDialog;d.setAttribute("aria-labelledby","ammoTitle");d.innerHTML='<div class="modal ammo-panel"><h2 id="ammoTitle">Buy snowballs</h2><div class="ammo-stepper" role="group" aria-label="Snowball quantity"><button class="secondary" id="ammoMinus" type="button" aria-label="One fewer snowball" disabled>−</button><div class="ammo-count"><img src="'+snowCurrencyIcon+'" alt=""><output id="ammoQuantity" aria-label="Number of snowballs" aria-live="polite">5</output></div><button class="secondary" id="ammoPlus" type="button" aria-label="One more snowball" disabled>+</button></div><div id="ammoTotal"><img src="'+ticketIcon+'" alt=""><span id="ammoPrice" aria-live="polite">5 tickets</span></div><p id="ammoStatus" role="status">Checking availability…</p><button class="primary full" type="button" id="ammoBuy" disabled>Confirm purchase</button><button class="secondary full" type="button" id="ammoClose">Cancel</button></div>';
 const quantity=d.querySelector("#ammoQuantity"),buy=d.querySelector("#ammoBuy"),close=d.querySelector("#ammoClose"),minus=d.querySelector("#ammoMinus"),plus=d.querySelector("#ammoPlus"),price=d.querySelector("#ammoPrice"),status=d.querySelector("#ammoStatus");
 let data=null,pending=ammoPending(owner),selected=pending?.qty||5;
 const repaint=()=>{const n=pending?.qty||selected;quantity.value=String(n);price.textContent=walletAmount(n);const locked=!data||ammoShopBusy||!!pending;minus.disabled=locked||n<=1;plus.disabled=locked||n>=100||n>=data?.tickets;buy.disabled=!data||ammoShopBusy||(!pending&&n>data.tickets);buy.textContent=pending?"Retry purchase":"Confirm purchase";if(data&&!pending&&!ammoShopBusy&&n>data.tickets)status.textContent="Not enough tickets.";else if(data&&!pending&&!ammoShopBusy&&["Not enough tickets.","Checking availability…"].includes(status.textContent))status.textContent="";close.disabled=ammoShopBusy;};
 if(pending)status.textContent="Previous purchase awaiting confirmation. Retry safely.";
 minus.onclick=()=>{if(minus.disabled)return;selected=Math.max(1,selected-1);repaint()};plus.onclick=()=>{if(plus.disabled)return;selected=Math.min(100,selected+1);repaint()};repaint();
 d.oncancel=e=>{if(ammoShopBusy)e.preventDefault();};close.onclick=()=>{if(!ammoShopBusy)d.close();};
 buy.onclick=async()=>{if(ammoShopBusy||!data||!winterCurrent(owner)||!ticketsActive())return;const qty=pending?.qty||selected;if(!Number.isSafeInteger(qty)||qty<1||qty>100||(!pending&&qty>data.tickets))return;
  pending=pending||{id:crypto.randomUUID(),qty};try{localStorage.setItem(ammoPendingKey(owner),JSON.stringify(pending));}catch{}
  ammoShopBusy=true;let receipt=null;status.textContent="Confirming purchase…";repaint();
  try{const result=await winterRPC(owner,"elf_snowball_buy",{p_quantity:qty,p_request:pending.id},2);if(!winterCurrent(owner)||!validSnowAmmo(result))throw Error("Purchase awaiting confirmation.");data=updateSnowAmmoWallet(owner,result);try{localStorage.removeItem(ammoPendingKey(owner));}catch{};pending=null;receipt={items:[{name:qty===1?"Snowball":"Snowballs",qty,art:snowCurrencyIcon}],cost:qty,balance:data.tickets,ammo:data.snowballs,ticketIcon,snowIcon:snowCurrencyIcon};}
  catch(err){const msg=commerceError(err.message||"Purchase awaiting confirmation.");if(/^(Not enough tickets|Snowball supply limit reached|Choose 1–1000 snowballs|Snowball supply is not released)$/.test(msg)){try{localStorage.removeItem(ammoPendingKey(owner));}catch{};pending=null;status.textContent=msg+".";try{const next=await winterRPC(owner,"elf_snowball_supply",{},1);if(validSnowAmmo(next)&&winterCurrent(owner))data=updateSnowAmmoWallet(owner,next);}catch{}}else status.textContent=msg+" Retry to check the same purchase.";}
  finally{ammoShopBusy=false;if(!winterCurrent(owner)){d.close();return}if(receipt){d.close();window.ElfPurchaseReceipt.show(receipt);return;}repaint();}
 };
 d.showModal();
 try{const result=await winterRPC(owner,"elf_snowball_supply",{},1);if(!d.open||!winterCurrent(owner))return;if(!validSnowAmmo(result))throw Error("Snowball supply unavailable.");data=updateSnowAmmoWallet(owner,result);repaint();}
 catch(err){if(d.open)status.textContent=err.message||"Snowball supply unavailable. Close and try again.";}
}
window.ElfSnowAmmoShop=openElfSnowAmmoShop;
function finalCalendarPhase(){return today()+"|"+(elfingtonWorldActive()?"arcade":finalEventsLocked()?"sealed":newOfficialClosed()?"grace":"open");}
function finalEventGuard(mode="practice"){if(finalEventsLocked()){toast("The Elflympics 2026 events are now locked.");return false;}if(mode!=="practice"&&newOfficialClosed()){toast("New official attempts have closed.");return false;}return true;}
// Workshop only: preserve the synthetic post-ceremony world for the signed-in
// competitor on this browser until a fresh first-time preview is requested.
// Never modify real ceremony history, scores or any server record.
const previewWorldKey=id=>"elflympics-workshop-world-preview-v2:"+id;
function previewMedalRows(rows){
 return Array.isArray(rows)?rows.filter(r=>r&&[1,2,3].includes(Number(r.position))&&typeof r.player_id==="string"&&r.player_id).slice(0,9).map(r=>({player_id:r.player_id,display_name:r.display_name,position:Number(r.position),total_points:r.total_points,total_points_display:r.total_points_display,events_finished:r.events_finished,avatar_config:r.avatar_config,team_flag:r.team_flag,companion:r.companion})):[];
}
function finalPreviewActive(){
 if(!isolatedFinalPreview)return false;
 const id=state.session?.user?.id||null;
 if(id!==finalPreviewMedalsOwner){
  finalPreviewMedalsOwner=id;finalStandingsPreview=false;finalPreviewMedals=[];
  if(id)try{const value=JSON.parse(localStorage.getItem(previewWorldKey(id))||"null");if(value?.v===2&&Array.isArray(value.medals)){finalPreviewMedals=previewMedalRows(value.medals);finalStandingsPreview=true}}catch{}
 }
 return finalStandingsPreview;
}
function repaintFinalPreview(){window.ElfCottageMedalsChanged?.();calendarRevision="";renderCalendar();renderStandings();}
window.ElfSetFinalPreviewMedals=rows=>{if(!isolatedFinalPreview||!state.session?.user?.id)return false;finalPreviewActive();finalPreviewMedals=previewMedalRows(rows);return true;};
window.ElfFinalStandingsPreview=()=>{if(!isolatedFinalPreview||!state.session?.user?.id)return false;finalPreviewActive();finalStandingsPreview=true;try{localStorage.setItem(previewWorldKey(finalPreviewMedalsOwner),JSON.stringify({v:2,medals:finalPreviewMedals}))}catch{};repaintFinalPreview();return true;};
window.ElfResetFinalStandingsPreview=()=>{if(!isolatedFinalPreview||!state.session?.user?.id)return false;finalPreviewActive();try{localStorage.removeItem(previewWorldKey(finalPreviewMedalsOwner))}catch{};finalStandingsPreview=false;finalPreviewMedals=[];window.ElfResetTransitionNews?.(finalPreviewMedalsOwner);repaintFinalPreview();return true;};
function getGame(key){return games.find(g=>g.key===key);}
function clean(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

function icon(name,extra=""){return '<span class="elf-icon elf-icon--'+name+' '+extra+'" aria-hidden="true"></span>';}
function rankCell(rank,tied){const n=Number(rank),medal=n===1?"medal-gold":n===2?"medal-silver":n===3?"medal-bronze":"";return '<span class="rank-cell">'+(medal?icon(medal):"")+'<span>'+clean(rank)+'</span>'+(tied?icon("tie","tie-mark"):"")+'</span>';}
let authGeneration=0,refreshFlight=null,persistentOwner=null,signOutBusy=false,sessionReconnectFlight=null,sessionRetryAt=0;
function storageGet(){try{return JSON.parse(localStorage.getItem("elflympics-session")||"null");}catch(_){return null;}}
function storageSet(s){try{
 // Only previously confirmed non-family players may retain a remembered
 // session during a temporary recheck. Fresh sign-ins and all family play
 // remain memory-only until the server confirms they are individual accounts.
 if(s&&!familyPlay&&(!familyAuthPending||persistentOwner&&s.user?.id===persistentOwner))localStorage.setItem("elflympics-session",JSON.stringify(s));else localStorage.removeItem("elflympics-session");
}catch(_){}}
async function accountFetch(url,options={}){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);try{return await fetch(url,{...options,signal:controller.signal});}finally{clearTimeout(timer);}}
const authFetch=(path,options)=>accountFetch(base+"/auth/v1/"+path,options);
async function authRequest(path,body){
 const r=await authFetch(path,{method:"POST",headers:{"apikey":conf.publishableKey,"Content-Type":"application/json"},body:JSON.stringify(body)});
 const data=await r.json().catch(()=>({}));if(!r.ok){const err=Error(data.msg||data.error_description||data.message||"Authentication failed");err.code=data.error_code||data.code;err.status=r.status;err.retryAfter=r.headers.get("Retry-After");throw err;}return data;
}
function acceptSession(s,refresh=false){if(!s?.access_token)return;if(!refresh){authGeneration++;persistentOwner=null;}if(s.user?.id&&messageOwner&&s.user.id!==messageOwner)clearCompetitorMessages();state.session={access_token:s.access_token,refresh_token:s.refresh_token,expires_at:s.expires_at||Math.floor(Date.now()/1000)+(s.expires_in||3600),user:s.user||state.session?.user};storageSet(state.session);}
function invalidAuth(err){return !!err?.authInvalid||[400,401,403].includes(err?.status)&&(["refresh_token_not_found","refresh_token_already_used","session_not_found","bad_jwt","invalid_grant","user_not_found"].includes(err?.code)||/refresh token (?:not found|already used)|invalid refresh token|session not found|invalid jwt/i.test(err?.message||""));}
function expiredSessionError(message="Your sign-in has expired."){const err=Error(message);err.authInvalid=true;return err;}
async function ensureSession(){
 if(!state.session||signOutBusy)throw Error("Sign in to enter an official race.");
 if((state.session.expires_at||0)>=Date.now()/1000+90)return;
 const previous=state.session,generation=authGeneration,owner=previous.user?.id;
 if(refreshFlight?.generation===generation)return refreshFlight.promise;
 const promise=(async()=>{
  try{
   if(!previous.refresh_token)throw expiredSessionError();
   const r=await authRequest("token?grant_type=refresh_token",{refresh_token:previous.refresh_token});
   if(generation!==authGeneration||state.session!==previous)throw Error("Select the original competitor.");
   if(!r?.access_token||!r.refresh_token||owner&&r.user?.id&&r.user.id!==owner)throw expiredSessionError("Account session was not confirmed.");
   acceptSession(r,true);
  }catch(err){
   if(generation!==authGeneration||state.session!==previous)throw Error("Select the original competitor.");
   // A normal account may have refreshed in another tab. Adopt only the
   // same remembered owner's newer token; never import a family playing token.
   if(persistentOwner===owner&&!familyPlay&&!familyDevice){const stored=storageGet();if(stored?.user?.id===owner&&stored.access_token&&stored.refresh_token&&stored.refresh_token!==previous.refresh_token&&stored.expires_at>Date.now()/1000+5){acceptSession(stored,true);return;}}
   if(previous.expires_at>Date.now()/1000+5&&!invalidAuth(err))return; // still-valid access token, temporary refresh failure
   if(invalidAuth(err)||err?.status===401){const expired=expiredSessionError();handleSessionCheckFailure(expired,generation);throw expired;}throw err;
  }
 })();refreshFlight={generation,promise};
 try{return await promise;}finally{if(refreshFlight?.promise===promise)refreshFlight=null;}
}
async function api(path,options={}){
 if(!ready)throw Error("The Elflympics account service is not connected yet.");
 const authenticated=options.auth!==false;
 if(authenticated){if(familyAuthPending)throw Error("Checking your account. Please try again shortly.");await ensureSession();}
 if(options.expectedOwner&&state.session?.user?.id!==options.expectedOwner)throw Error("Select the original competitor.");
 const headers={"apikey":conf.publishableKey,"Content-Type":"application/json"};
 if(authenticated)headers.Authorization="Bearer "+state.session.access_token;
 if(options.prefer)headers.Prefer=options.prefer;
 const response=await fetch(base+"/rest/v1/"+path,{method:options.method||"GET",headers,body:options.body?JSON.stringify(options.body):undefined,signal:options.signal});
 if(!response.ok){const err=await response.json().catch(()=>({}));const error=Error(err.message||err.details||"The score service could not be reached.");error.status=response.status;if(typeof err.code==="string")error.code=err.code;throw error;}
 if(response.status===204)return null;
 return response.json();
}
// Arcade replays are sent only from the authenticated parent, never from the opaque game frame.
async function arcadeReplay(attempt,trace,expectedOwner,cashout=false){
 if(!ready||!expectedOwner||familyAuthPending||state.session?.user?.id!==expectedOwner||moderationLocked())throw Error("Select the original competitor.");
 if(typeof attempt!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(attempt))throw Error("This attempt is unavailable.");
 const body=JSON.stringify({attempt_id:attempt,trace,...(cashout?{cashout:true}:{})});const skiPacked=trace&&Object.keys(trace).sort().join(",")==="controls,ticks"&&Number.isSafeInteger(trace.ticks)&&trace.ticks>0&&trace.ticks<=432000&&typeof trace.controls==="string"&&([trace.ticks,trace.ticks*2].includes(trace.controls.length)||trace.ticks<=45000&&trace.controls.length===trace.ticks*5)&&/^[A-Za-z0-9+/]+$/.test(trace.controls);const cookiePacked=trace&&Object.keys(trace).sort().join(",")==="orders,ticks"&&Number.isSafeInteger(trace.ticks)&&trace.ticks>0&&trace.ticks<=7200000&&Array.isArray(trace.orders)&&trace.orders.length<=1200&&trace.orders.every(o=>o&&typeof o==="object"&&(Object.hasOwn(o,"expired")||typeof o.frost==="string"&&typeof o.sprinkles==="string"&&typeof o.sweets==="string"));const workshopPacked=trace&&Object.keys(trace).sort().join(",")==="actions,ticks"&&Number.isSafeInteger(trace.ticks)&&trace.ticks>0&&trace.ticks<=144000&&Array.isArray(trace.actions)&&trace.actions.length<=12000&&trace.actions.every(a=>Array.isArray(a)&&["build","upgrade","sell","wave"].includes(a[1]));const snowDistrictPacked=trace&&Object.keys(trace).sort().join(",")==="controls,district,ticks"&&Number.isSafeInteger(trace.district)&&trace.district>=0&&trace.district<10&&Number.isSafeInteger(trace.ticks)&&trace.ticks>0&&trace.ticks<=144000&&typeof trace.controls==="string"&&trace.controls.length===trace.ticks*4&&/^[A-Za-z0-9_-]+$/.test(trace.controls);if(new TextEncoder().encode(body).byteLength>(skiPacked||cookiePacked||workshopPacked||snowDistrictPacked?1048576:262144))throw Error("This result exceeds the verification limit.");
 await ensureSession();if(familyAuthPending||state.session?.user?.id!==expectedOwner||moderationLocked())throw Error("Select the original competitor.");
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);let res;
 try{res=await fetch(base+"/functions/v1/arcade-verify-replay",{method:"POST",headers:{apikey:conf.publishableKey,Authorization:"Bearer "+state.session.access_token,"Content-Type":"application/json"},body,signal:controller.signal,cache:"no-store"});}
 finally{clearTimeout(timer);}
 if(familyAuthPending||state.session?.user?.id!==expectedOwner)throw Error("Select the original competitor.");
 const data=await res.json().catch(()=>null);
 if(!res.ok){const error=Error(res.status===401||res.status===403?"Sign in as the original competitor.":res.status===400||res.status===422?"This run could not be verified.":res.status===409?"Your result is not confirmed. Try again.":"Could not reach the score service. Retry to confirm the same result.");error.status=res.status;throw error;}
 return data;
}
const rpc=(name,data)=>api("rpc/"+name,{method:"POST",body:data});
async function signIn(email,password,expectedUserId=null){const s=await authRequest("token?grant_type=password",{email,password});if(!s?.access_token||!s.refresh_token||!s.user?.id||expectedUserId&&s.user.id!==expectedUserId)throw Error("Could not confirm the original account. Sign in again.");familyAuthPending=true;acceptSession(s);}

function signupOutcome(response){
 if(response?.access_token)return "signed-in";
 const user=response?.user||response;
 return Array.isArray(user?.identities)&&user.identities.length===0?"existing":"confirmation";
}
function existingSignupError(err){return ["user_already_exists","email_exists"].includes(err?.code)||/user already registered|email (?:address )?already (?:registered|exists|in use)|user already exists/i.test(err?.message||"");}
const signupExistingMessage="This email address appears to be already registered. Sign in below, or tap Forgot password? to reset your password.";
const signupConfirmationMessage="Check your email for a confirmation link before signing in. Allow up to 5 minutes and check junk or spam. If it has not arrived, use Resend confirmation email. Already registered? Sign in instead.";
function retrySeconds(err){
 const m=(err?.message||"").match(/(?:after|in|wait)\s+(\d+)\s*seconds?/i);if(m)return Math.max(1,Number(m[1]));
 if(err?.retryAfter){const n=Number(err.retryAfter);if(Number.isFinite(n)&&n>0)return Math.ceil(n);const at=Date.parse(err.retryAfter);if(Number.isFinite(at)&&at>Date.now())return Math.ceil((at-Date.now())/1000);}
 return 0;
}
function friendlyAuthError(err){
 const code=err?.code,msg=err?.message||"";
 if(code==="invalid_credentials"||/invalid login credentials/i.test(msg))return "Email or password not recognised. Check your details. If you recently registered, confirm your email first. Otherwise use Forgot password.";
 if(code==="email_not_confirmed"||/email not confirmed/i.test(msg))return "Your account is not confirmed yet. Open your confirmation email, or use Resend confirmation email below. You do not need to reset your password.";
 if(code==="over_email_send_rate_limit"||code==="over_request_rate_limit"||err?.status===429||/rate limit|too many requests/i.test(msg)){
  const seconds=retrySeconds(err);if(seconds)return "For security, wait "+seconds+" seconds before requesting again. Check your inbox for the previous email.";
  return code==="over_email_send_rate_limit"?"The email service has reached its sending limit. No new email was confirmed sent. Check for an earlier email and try again in an hour, or contact the organiser.":"Too many attempts. Wait 5 minutes before trying again.";
 }
 if(code==="email_address_not_authorized"||/email address not authorized|email address.*not authori[sz]ed/i.test(msg))return "Elflympics could not send email to this address. Contact the organiser; repeated attempts will not help.";
 if(code==="otp_expired"||/expired|invalid.*link/i.test(msg))return "This email link has expired or already been used. Request a fresh link.";
 if(code==="weak_password"||/password.*(?:weak|at least)/i.test(msg))return "Choose a stronger password of at least 8 characters.";
 if(err?.name==="AbortError"||err instanceof TypeError||/failed to fetch|network|load failed/i.test(msg))return "Could not reach the account service. Check your connection and try again. An email may already have been requested.";
 return msg||"Something went wrong. Please try again.";
}
function authDraft(){try{return JSON.parse(sessionStorage.getItem(authDraftKey)||"null");}catch(_){return null;}}
function saveAuthDraft(status="",error=false){if(workshop||state.session)return;const form=$("authForm");try{sessionStorage.setItem(authDraftKey,JSON.stringify({mode:state.authMode,email:form.elements.email.value.trim(),name:form.elements.display_name.value,status,error}));}catch(_){}}
function clearAuthDraft(){try{sessionStorage.removeItem(authDraftKey);}catch(_){}}
function authStatus(text,error=false){const el=$("authStatus");el.textContent=text;el.dataset.error=String(error);saveAuthDraft(text,error);}
let memoryCooldowns={};
function cooldowns(){try{return JSON.parse(sessionStorage.getItem(authCooldownKey)||"{}");}catch(_){return memoryCooldowns;}}
function emailKey(){return $("authForm").elements.email.value.trim().toLowerCase();}
function emailWait(){return Math.max(0,Math.ceil(((cooldowns()[emailKey()]||0)-Date.now())/1000));}
function setEmailWait(seconds){const key=emailKey();if(!key)return;const c=cooldowns();c[key]=Date.now()+seconds*1000;memoryCooldowns=c;try{sessionStorage.setItem(authCooldownKey,JSON.stringify(c));}catch(_){}updateAuthControls();}
function updateAuthControls(){
 const wait=emailWait(),register=state.authMode==="register";
 $("authSubmit").disabled=authBusy||(register&&wait>0);
 $("resetPassword").disabled=authBusy||wait>0;
 $("resendConfirmation").disabled=authBusy||wait>0;
 $("authSwitch").disabled=authBusy;
 $("authWait").textContent=wait?"Request another email in "+wait+"s.":"";
 $("authWait").hidden=!wait;
}
function setAuthBusy(value){authBusy=value;const f=$("authForm");f.elements.email.readOnly=value||!!verifiedRecoveryEmail;f.elements.password.readOnly=value;f.elements.display_name.readOnly=value;updateAuthControls();$("authDialog").querySelector("[data-close]").disabled=value;}
function restoreAuthDraft(){const d=authDraft();if(!d||!["login","register"].includes(d.mode))return false;openAuth(d.mode);const f=$("authForm");f.elements.email.value=d.email||"";f.elements.display_name.value=d.name||"";authStatus(d.status||"",!!d.error);updateAuthControls();return true;}
function emailFailure(err){if(err?.status===429||["over_email_send_rate_limit","over_request_rate_limit"].includes(err?.code))setEmailWait(retrySeconds(err)||(err?.code==="over_email_send_rate_limit"?3600:300));authStatus(friendlyAuthError(err),true);}
const authRedirect=()=> "https://advent2026.chipinworks.co.uk/";
async function signUp(email,password,displayName){
 displayName=validateCompetitorName(displayName);
 let r;
 try{r=await authRequest("signup?redirect_to="+encodeURIComponent(authRedirect()),{email,password,data:{display_name:displayName}});}
 catch(err){if(existingSignupError(err))return {kind:"existing",message:signupExistingMessage};throw err;}
 const kind=signupOutcome(r);
 if(kind==="signed-in"){familyAuthPending=true;acceptSession(r);return {kind,message:"Account created and signed in."};}
 return {kind,message:kind==="existing"?signupExistingMessage:signupConfirmationMessage};
}
let profileRevision=0,profileLoadSerial=0;
async function loadPlayer(){
 if(!state.session)return;
 const revision=profileRevision,serial=++profileLoadSerial,owner=state.session.user?.id;
 try{
  await ensureSession();
  const id=encodeURIComponent(state.session.user?.id||"");
  const standingsRequestedAt=Date.now();const [profile,attempts,standings]=await Promise.all([
   api("profiles?select=id,display_name,avatar_config&id=eq."+id),
   api("race_attempts?select=id,event_day,race_day,result,status,begun_at,attempt_slot,sorting_retry_granted&player_id=eq."+id+"&order=begun_at.desc&limit=200"),
   api("overall_standings?select=*&order=position.asc")
  ]);
  if(!state.session||state.session.user?.id!==owner||encodeURIComponent(state.session.user?.id||"")!==id||serial!==profileLoadSerial)return;
  void loadEarlyAccess();
  if(revision===profileRevision)state.profile=profile?.[0]||null;
  renderAccountHeader();
  state.attempts=attempts||[];schedulePendingScores();
  acceptStandingsRows(standings,standingsRequestedAt);activeFlagOverride=null;renderAccountHeader();homeOverallRows=state.standings;homeOverallError=false;homeBoardLast=0;homeUnchanged=0;
  renderProfile();renderStandings();renderClubhouseEvent();snowPreviewPaint();showNextCompetitorMessage();void trackDailyVisit();void winterRefresh(true);void refreshHomeBoards(true);
 }catch(e){toast(e.message);}
}
function validEventSchedule(rows){
 if(!Array.isArray(rows)||rows.length!==24)return false;
 const days=new Set();
 for(const row of rows){
  const day=Number(row?.day);
  if(!Number.isInteger(day)||day<1||day>24||days.has(day)||typeof row.is_published!=="boolean"||(row.is_published&&(typeof row.game_key!=="string"||!row.game_key)))return false;
  days.add(day);
 }
 return true;
}
async function loadEvents({force=false}={}){
 if(workshop){
  state.events=Array.from({length:24},(_,i)=>({day:i+1,game_key:games[i]?.key||null,is_published:!!games[i],opens_on:"2026-12-"+String(i+1).padStart(2,"0"),higher_is_better:games[i]?.higher!==false}));
  eventScheduleStatus="ready";eventScheduleLoadedDay=today();return true;
 }
 if(eventScheduleFlight)return eventScheduleFlight;
 if(!force&&eventScheduleStatus==="ready"&&eventScheduleLoadedDay===today())return true;
 if(!force&&Date.now()<eventScheduleRetryAt)return false;
 if(!ready){eventScheduleStatus="error";eventScheduleRetryAt=Date.now()+30000;renderCalendar();return false;}
 eventScheduleStatus="loading";renderCalendar();
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
 const request=(async()=>{
  try{
   const rows=await api("events?select=day,game_key,is_published,opens_on,higher_is_better,testing_unlocked&order=day.asc",{auth:false,signal:controller.signal});
   if(!validEventSchedule(rows))throw Error("Incomplete event schedule");
   state.events=rows;eventScheduleStatus="ready";eventScheduleLoadedDay=today();eventScheduleFailures=0;eventScheduleRetryAt=0;return true;
  }catch(_){
   // Retain a previously valid schedule. Never represent a failed fetch as 24 locked events.
   eventScheduleStatus="error";eventScheduleFailures++;eventScheduleRetryAt=Date.now()+Math.min(30000,5000*2**Math.min(eventScheduleFailures-1,3));return false;
  }finally{clearTimeout(timeout);eventScheduleFlight=null;renderCalendar();}
 })();
 eventScheduleFlight=request;return request;
}
function retryEventScheduleOnReturn(){
 if(!workshop&&!state.race&&!document.hidden&&eventScheduleStatus!=="ready")void loadEvents({force:eventScheduleStatus==="error"});
}
function eventFor(day){return state.events.find(e=>Number(e.day)===Number(day));}
function gameForEvent(day){const e=eventFor(day);return e?.is_published?getGame(e.game_key):null;}
function latest(day){return (state.attempts||[]).filter(a=>a.event_day===day).sort((a,b)=>new Date(b.begun_at)-new Date(a.begun_at))[0]||null;}
function sortingExtraAvailable(day){if(day!==13||today()!=="2026-12-13")return false;const rows=(state.attempts||[]).filter(a=>a.event_day===day&&a.race_day===today());return rows.some(a=>a.attempt_slot===1&&a.sorting_retry_granted===true)&&!rows.some(a=>a.attempt_slot===2);}
function usedToday(day){return !sortingExtraAvailable(day)&&(state.attempts||[]).some(a=>a.event_day===day&&a.race_day===today());}
function show(view){
 if(!["home","events","standings","profile","snowball","help","awards"].includes(view)||(["snowball","help","awards"].includes(view)&&!snowPreviewEnabled()))return;
 if(state.view==="snowball"&&view!=="snowball"&&winterServerActive())snowPreviewDrop();
 state.view=view;syncArcadeHub();const podium=$("championshipPodium");if(podium)podium.dataset.paused=String(view!=="standings"||document.hidden);document.querySelectorAll(".view").forEach(x=>x.hidden=x.id!==view+"View");syncArcadeArt();
 document.querySelectorAll("[data-nav]").forEach(b=>b.classList.toggle("active",b.dataset.nav===(view==="awards"?"standings":view)));
 snowPreviewPaint();
 window.scrollTo(0,0);
 if(eventRewardMain())setTimeout(()=>void eventRewardPump(),0);
 if(view==="events"){renderCalendar();if(!workshop&&eventScheduleStatus!=="ready")void loadEvents({force:eventScheduleStatus==="error"});else if(!workshop&&eventScheduleLoadedDay!==today())void loadEvents();void loadEarlyAccess();}
 if(view==="home"){homeLastInteraction=Date.now();homeUnchanged=0;renderClubhouseEvent();void refreshHomeBoards(true);}else if(view==="standings"){homeLastInteraction=Date.now();podiumCompanionsAt=0;if(!finalBoardReady())fullBoardLast=0;renderStandings();void refreshFullStandings(true);}
}
const eventGlyphs={"jigsaw":"M4 4h6v3a2 2 0 0 0 4 0V4h6v6h-3a2 2 0 0 0 0 4h3v6h-6v-3a2 2 0 0 0-4 0v3H4v-6h3a2 2 0 0 0 0-4H4Z","tiny-ski-run":"M3 19 11 3l4 8 3-5 4 13M4 21h16M11 3l-2 7 4-2","workshop-watch":"M3 9 12 3l9 6v11H3ZM9 20v-6h6v6M6 10h2m8 0h2","block-breaker":"M3 5h18v4H3Zm0 6h8v4H3Zm10 0h8v4h-8ZM7 19h10m-5-2v4","santa-invaders":"M4 8h16v9H4Zm3-4v4m10-4v4M2 12h2m16 0h2M8 12h1m6 0h1M7 21l3-4m7 4-3-4","festive-blocks":"M3 3h8v8H3Zm10 0h8v8h-8ZM3 13h8v8H3Zm10 4h8v4h-8Z","santa-letter-sort":"M3 5h18v14H3Zm0 1 9 7 9-7","christmas-dash":"M4 18h7l3-4 6 2M7 13l3-5 4 2 3 2M11 5a2 2 0 1 0 4 0 2 2 0 0 0-4 0","north-pole-pizzeria":"M12 3 3 20h18ZM8 13h1m6 2h1m-5 3h1M5 16h14","snowy-crossing":"M3 9h18M3 15h18M6 4v5m12 6v5M3 4l3 2 3-2m6 16 3-2 3 2","present-stack":"M4 9h16v12H4ZM3 5h18v4H3Zm9 0v16M12 5C7 5 5 2 8 2c2 0 4 3 4 3Zm0 0c5 0 7-3 4-3-2 0-4 3-4 3Z","chimney-drop-in":"M4 4h16v5H4ZM6 9h12v12H6ZM6 14h12M12 9v5","santas-sorting-shift":"M3 4h8v8H3Zm10 0h8v8h-8ZM3 14h8v7H3Zm10 0h8v7h-8Z","snow-shoveller":"M12 3v18M4 7l16 10M4 17 20 7M8 3l4 4 4-4M8 21l4-4 4 4","snowball-knockdown":"M3 17h18M8 14a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm9-7a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z","santas-arrow-escape":"M4 12h16m-6-6 6 6-6 6M4 5h5M4 19h5","christmas-potion-sort":"M10 3h4v4l3 4v9a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-9l3-4V3ZM7 13h10M7 17h10","gift-bubble-shooter":"M7 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm10 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM7 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z","snowy-sweets":"M7 3h10v5H7Zm-3 5h16v8H4Zm3 8h10v5H7ZM7 3 3 1m14 2 4-2","shift-in-maze":"M3 3h18v18H3ZM7 3v7h7v5H7v6M17 3v8h4","ice-links":"M3 18h18M4 18V9m16 9V9M4 9c4 7 12 7 16 0M8 12v6m8-6v6","christmas-village-hunt":"M3 10 12 3l9 7v11H3ZM8 21v-8h8v8M12 3v5","word-salad":"M4 20 9 4l5 16M6 14h6m3-10h5l-5 8h5","fourfold":"M3 3h8v8H3Zm10 0h8v8h-8ZM3 13h8v8H3Zm10 0h8v8h-8Z"};
const eventSpriteKeys=Object.freeze(["north-pole-pizzeria","jigsaw","tiny-ski-run","word-salad","santa-invaders","christmas-potion-sort","snowy-sweets","workshop-watch","christmas-dash","ice-links","snowball-knockdown","festive-blocks","santas-sorting-shift","fourfold","snowy-crossing","santas-arrow-escape","block-breaker","snow-shoveller","gift-bubble-shooter","santa-letter-sort","chimney-drop-in","present-stack","shift-in-maze","christmas-village-hunt"]);
const eventSpriteSheet=new Image();
eventSpriteSheet.onload=()=>{if(eventSpriteSheet.naturalWidth===960&&eventSpriteSheet.naturalHeight===640)document.documentElement.classList.add("event-sprites-ready");};
eventSpriteSheet.src="./assets/elflympics-ui/elflympics-icons-atlas.png";
function eventGlyph(day){
 const key=eventFor(day)?.game_key||games[day-1]?.key;
 const n=eventSpriteKeys.indexOf(key),fallback='<svg class="event-glyph event-glyph-fallback" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(eventGlyphs[key]||"M5 12h14M12 5v14")+'"/></svg>';
 if(n<0)return fallback;
 const x=(n%6)*20,y=Math.floor(n/6)*100/3;
 return '<span class="event-sprite" style="--event-sprite-x:'+x+'%;--event-sprite-y:'+y+'%" aria-hidden="true"></span>'+fallback;
}
function calendarOrdinal(day){const n=day%100;return String(day)+((n>=11&&n<=13)?"th":({1:"st",2:"nd",3:"rd"}[day%10]||"th"));}
function makeCalendarTile(day,g,open,leaderboard=false){
 const published=!!g;
  const b=document.createElement("button");b.id=(leaderboard?"board-day-":"day-")+day;b.type="button";b.disabled=!(published&&open);if(open&&published)b.className="active-day";
  b.dataset.event=String(day);b.dataset.tone=["red","green","ice","gold","red","green","green","gold","red","ice","green","red","gold","red","ice","green","red","gold","red","ice","green","green","gold","red"][day-1];b.innerHTML='<div class="tile-header"><time class="tile-date" datetime="2026-12-'+String(day).padStart(2,"0")+'"><span class="day-number">'+calendarOrdinal(day)+'</span><span class="date-month">of December</span></time><span class="tile-state">'+(open&&published?'':'<span aria-label="Locked">'+icon("locked")+'</span>')+'</span></div><span class="tile-emblem">'+eventGlyph(day)+'</span><strong>'+(published?clean(g.name):"Event "+day)+'</strong><small>'+(open&&published?(leaderboard?"View Leaderboard":hasEarlyAccess(day)?"Early Access":"Play Event"):"Locked")+"</small>";
 if(open&&published)b.onclick=leaderboard?()=>void showBoard(day,g.name):()=>openEvent(g,day);
 return b;
}
function eventScheduleNotice(){
 const notice=document.createElement("div");notice.className="empty";notice.style.gridColumn="1/-1";notice.id="eventScheduleStatus";notice.setAttribute("role","status");
 const message=document.createElement("p");message.textContent=eventScheduleStatus==="error"?(state.events.length?"Could not refresh events. Showing the last loaded schedule.":"Could not load the event schedule. Please try again."):"Loading events…";notice.append(message);
 if(eventScheduleStatus==="error"){const button=document.createElement("button");button.type="button";button.className="secondary";button.textContent="Retry";button.onclick=()=>void loadEvents({force:true});notice.append(button);}
 return notice;
}
// Rebrand only the year-round village; the 2026 historical ceremony,
// newspaper, medals and event data retain their Elflympics identity.
function paintElfingtonBrand(){
 const changed=elfingtonWorldActive(),root=document.documentElement;
 root.classList.toggle("elfington-world",changed);if(typeof paintWalletIdentity==="function")paintWalletIdentity();
 const set=(el,key,value)=>{if(el&&el.getAttribute(key)!==value)el.setAttribute(key,value)};
 const title=changed?"Elfington":"Elflympics 2026 · North Pole Winter Championship";if(document.title!==title)document.title=title;
 const brand=document.querySelector(".masthead .brand"),logo=brand?.querySelector(".brand-logo");
 set(logo,"src",changed?"./assets/elfington/wordmark.svg":"./assets/elflympics-logo-approved.png");
 set(logo,"alt",changed?"Elfington":"Elflympics 2026 — North Pole Winter Championship");
 set(brand,"aria-label",changed?"Elfington home":"Elflympics home");
 set(document.querySelector('link[rel="manifest"]'),"href",changed?"./manifest.elfington.webmanifest?v=1":"./manifest.webmanifest?v=3");
 const touch=document.querySelector('link[rel="apple-touch-icon"]'),favicon=document.querySelector('link[rel="icon"]');
 set(touch,"href",changed?"./assets/elfington/apple-touch-icon.png":"./apple-touch-icon.png?v=3");
 set(favicon,"href",changed?"./assets/elfington/icon-192.png":"./favicon.png?v=3");set(favicon,"sizes",changed?"192x192":"32x32");
 set(document.querySelector('meta[name="apple-mobile-web-app-title"]'),"content",changed?"Elfington":"Elflympics");
 for(const selector of ["#profileInstall","#elfInstallTitle"]){const node=document.querySelector(selector);if(node)node.textContent=changed?"How to Install Elfington":"How to Install the Elflympics App";}
 set(document.querySelector("#elfInstallFrame"),"title",changed?"Elfington installation walkthrough":"Elflympics installation walkthrough");window.ElfVillageWorldBrand?.();
 const footer=document.querySelector(".app-shell > footer"); // Never rewrite the closing ceremony control footer.
 if(footer){if(changed){if(!footer.dataset.elfPreviousText)footer.dataset.elfPreviousText=footer.textContent;footer.textContent="ELFINGTON"}else if(footer.dataset.elfPreviousText){footer.textContent=footer.dataset.elfPreviousText;delete footer.dataset.elfPreviousText}}
 return changed;
}
// Animate the detailed workshop only when its panel is actually onscreen.
const arcadeStill="./assets/elflympics-ui/arcade-construction-still.svg?v=3",arcadeMotion="./assets/elflympics-ui/arcade-construction.svg?v=3";
let arcadeArtObserved=false,arcadeArtIntersecting=true,arcadeReducedMotion=null;
function syncArcadeArt(){
 const panel=$("arcadeConstruction"),art=panel?.querySelector(".arcade-construction-art");if(!art)return;
 const b=panel.getBoundingClientRect(),visible=!panel.hidden&&panel.getClientRects().length>0&&b.bottom>0&&b.top<innerHeight&&arcadeArtIntersecting&&!document.hidden&&!arcadeReducedMotion?.matches;
 const src=visible?arcadeMotion:arcadeStill;if(art.getAttribute("src")!==src)art.setAttribute("src",src);
}
function watchArcadeArt(){
 if(arcadeArtObserved)return;const panel=$("arcadeConstruction");if(!panel)return;arcadeArtObserved=true;
 arcadeReducedMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)");
 arcadeReducedMotion?.addEventListener?.("change",syncArcadeArt);
 document.addEventListener("visibilitychange",syncArcadeArt);
 window.addEventListener("pagehide",()=>{const art=panel.querySelector(".arcade-construction-art");if(art)art.src=arcadeStill});
 window.addEventListener("pageshow",syncArcadeArt);
 if(window.IntersectionObserver)new IntersectionObserver(records=>{arcadeArtIntersecting=records.some(r=>r.isIntersecting);syncArcadeArt()}).observe(panel);
}
// The Arcade replaces only the event calendar after the final grace period.
function syncArcadeHub(world=elfingtonWorldActive()){
 if(!window.ElfArcadeHub)return;
 const arcadeOwner=state.session?.user?.id||null;
 window.ElfArcadeHub?.sync({world,selected:state.view==="events",owner:arcadeOwner,rpc:(name,data)=>api("rpc/"+name,{method:"POST",body:data,expectedOwner:arcadeOwner}),replay:arcadeReplay,refreshWallet:()=>loadPlayer(),canPlay:()=>!!arcadeOwner&&!familyAuthPending&&!moderationLocked()});
}
function paintArcadeTab(){
 const locked=elfingtonWorldActive(),view=$("eventsView"),art=$("arcadeConstruction"),calendar=$("allEvents");
 if(!view||!art||!calendar)return locked;
 art.hidden=!locked;calendar.hidden=locked;watchArcadeArt();syncArcadeHub(locked);syncArcadeArt();
 const heading=view.querySelector(".page-banner h1"),kicker=view.querySelector(".page-banner .kicker");
 if(heading)heading.textContent=locked?"The Arcade":"The event calendar";
 if(kicker)kicker.textContent=locked?"THE VILLAGE · COMING SOON":"THE NORTH POLE · WINTER GAMES";
 for(const nav of document.querySelectorAll('[data-nav="events"]')){
  const label=nav.querySelector(".nav-label");if(label)label.textContent=locked?"Arcade":"Events";
  nav.setAttribute("aria-label",locked?"Arcade":"Events");
  const mark=nav.querySelector(".nav-mark");if(mark){const existing=mark.querySelector(".arcade-three-machine-icon");if(locked&&!existing){const icon=document.createElement("img");icon.className="arcade-three-machine-icon";icon.src="./assets/village-house/arcade-tab.svg";icon.alt="";icon.style.cssText="width:100%;height:100%;object-fit:contain;display:block";mark.replaceChildren(icon);}else if(!locked&&existing){mark.innerHTML='<span class="elf-icon elf-icon--events" aria-hidden="true"></span>';}}
 }
 return locked;
}
function renderCalendar(){
 paintElfingtonBrand();
 const arcadeActive=paintArcadeTab();
 const revision=finalCalendarPhase()+"|"+eventScheduleStatus+"|"+(earlyAccessOwner===state.session?.user?.id?[...earlyAccessDays].join(","):"")+"|"+state.events.map(e=>[e.day,e.is_published,e.game_key,e.testing_unlocked].join(":")).join("|");
 if(calendarRevision===revision)return;
 if(!finalEventsLocked()&&state.events.length===24 && state.events.every(e=>e.testing_unlocked)){
  document.querySelector("#eventsView .page-banner p").textContent="All 24 events are open for testing.";
  document.querySelector("#howDialog p").textContent="All 24 events are open for testing. Practise any event, or sign in to record an official attempt.";
 }
 calendarRevision=revision;
 renderClubhouseEvent();void refreshHomeBoards(true);
 const all=$("allEvents"),linked=$("leaderboardEvents");all.replaceChildren();linked.replaceChildren();
 if(!workshop&&!state.events.length){if(!arcadeActive)all.append(eventScheduleNotice());linked.innerHTML='<div class="empty">Event schedule not loaded yet.</div>';return;}
 if(!arcadeActive&&!workshop&&eventScheduleStatus==="error")all.append(eventScheduleNotice());
 for(let day=1;day<=24;day++){
  const open=!finalEventsLocked()&&isOpen(day),g=gameForEvent(day),published=!!g;
  if(!arcadeActive)all.append(makeCalendarTile(day,g,open,false));
  if(isPublicOpen(day)&&published)linked.append(makeCalendarTile(day,g,true,true));
 }
 if(!linked.children.length)linked.innerHTML='<div class="empty">No event leaderboards yet.</div>';
}
function table(headers,rows){return "<table><thead><tr>"+headers.map(h=>"<th>"+clean(h)+"</th>").join("")+"</tr></thead><tbody>"+rows.join("")+"</tbody></table>";}
let clubhouseDay=1,homeBoardVersion=0,homeBoardLast=0,homeOverallError=false;
let homeOverallRows=null,homeBoardBusy=false,homeBoardSignature="",homeUnchanged=0,homeLastInteraction=Date.now(),homeLastSuccess=0,homeFailed=false,fullBoardLast=0,fullBoardBusy=false,fullBoardSignature='',fullBoardUnchanged=0,eventBoardLast=0,eventBoardBusy=false,eventBoardToken=0,eventBoardSignature='',eventBoardUnchanged=0;
const HOME_ACTIVE_MS=20000,HOME_QUIET_MS=60000,HOME_IDLE_MS=300000;
function homeVisible(){return state.view==="home"&&!document.hidden&&!document.querySelector("dialog[open]");}
function homeInterval(){return Date.now()-homeLastInteraction>600000?HOME_IDLE_MS:homeUnchanged>=2?HOME_QUIET_MS:HOME_ACTIVE_MS;}
function homeLiveStatus(){const el=$("homeLiveStatus");if(!el)return;if(workshop){el.textContent="Workshop preview";return;}if(!ready||!state.session){el.textContent="Sign in for live standings";return;}if(homeFailed){el.textContent="Refresh delayed · retrying";return;}if(homeBoardBusy&&!homeLastSuccess){el.textContent="Connecting to standings…";return;}el.textContent=(homeInterval()===HOME_IDLE_MS?"Low-power updates":"Live standings")+(homeLastSuccess?" · Updated "+new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",second:"2-digit",timeZone:"Europe/London"}).format(new Date(homeLastSuccess)):"");}
function clubhouseSelection(){
 const p=ukParts(),before=today()<"2026-12-01",after=today()>"2026-12-24";
 return {day:before?1:after?24:Math.min(24,Math.max(1,p.day)),before,after};
}
function renderClubhouseEventTile(host,day,description,available,label){
 host.replaceChildren();
 const mark=document.createElement("div");mark.className="clubhouse-event-mark";mark.innerHTML=eventGlyph(day);host.append(mark);
 const copy=document.createElement("div");copy.className="clubhouse-event-copy";copy.innerHTML='<strong>'+clean(day+" December · Event "+String(day).padStart(2,"0"))+'</strong><p>'+clean(description)+'</p>';host.append(copy);
 const action=document.createElement("button");action.type="button";action.className="primary clubhouse-play";action.dataset.event=String(day);action.textContent=label;action.disabled=!available;host.append(action);return action;
}
// Daily editorial coverage, keyed to the actual published event (not an assumed calendar order).
const clubhouseNews=Object.freeze({"north-pole-pizzeria":["Advent-urous Baking Kicks Off Games!","The championship opens with a festive test of precision in the North Pole bakery.","The ovens are warming and the order slips are piling up as the first competitors head into the bakery. Each elf must cut, bake, frost and decorate Christmas cookies to match the orders. A steady hand and a watchful eye on the oven could make all the difference in the race for the opening points."],"jigsaw":["A PIECE OF THE ACTION","Puzzle specialists take centre stage as a Christmas picture comes apart.","Today the workshop tables become a testing ground for eagle-eyed elves. Competitors choose a festive picture and piece count, then race to put the scene back together. Finding the right pieces quickly is the order of the day, but a trickier puzzle offers an extra challenge."],"tiny-ski-run":["ALL EYES ON FROSTPEAK","The championship heads downhill for a thrilling day on the slopes.","The gates are opening on the snowy mountainside as competitors prepare to tackle Frostpeak Downhill. Every turn demands concentration as the course unfolds ahead. Can the elves keep their nerve, find a fast route and finish with a score worthy of the summit?"],"word-salad":["THE HUNT FOR HIDDEN WORDS","A festive grid puts sharp minds to the test.","Letters are scattered across the puzzle board and the North Pole's word hunters are on the case. Competitors must uncover the hidden words in today's challenge. Spotting a familiar festive phrase might be easy; finding every remaining word is where the real contest begins."],"santa-invaders":["SNOWBALLS AT THE READY!","An invasion puts the North Pole's defenders on alert.","The snowball defence team is calling for its sharpest shooters. Competitors must fend off the advancing invasion and stay alert as the challenge develops. Quick reactions and accurate shots will be essential if the defenders are to put a strong score on the board."],"christmas-potion-sort":["A SWEET SORTING SHOWDOWN","Santa's syrup station challenges the elves to keep their flavours in order.","The festive drinks counter is facing a rush of Christmas orders. Today's competitors must sort colourful syrup flavours into the correct bottles, making careful decisions with every move. Keeping the orders flowing without wasting moves is the challenge facing the North Pole's finest sorters."],"snowy-sweets":["SWEET SUCCESS ON THE LINE","A colourful confectionery contest arrives at the championship.","The sweet shop is full of festive treats, but the elves have a puzzle to solve before they can celebrate. Matching the sweets and making smart combinations could lead to a spectacular score. Today's challenge rewards competitors who can spot opportunities across the board."],"workshop-watch":["WORKSHOP UNDER SIEGE!","Defenders prepare for a tactical test at Santa's headquarters.","Santa's workshop needs protecting, and the championship's strategists are stepping forward. Competitors must position their defences and prepare for the incoming waves. Choosing where to build and when to improve those defences could be the key to keeping the workshop safe."],"christmas-dash":["THE DASH FOR GLORY","North Pole runners prepare for a festive race.","The running course is open and the elves are ready to set off through the North Pole. A good run will demand quick reactions and concentration as the route changes. Today is the chance for the championship's quickest competitors to make their mark."],"ice-links":["BUILDING BRIDGES TO VICTORY","Five frozen puzzles challenge the North Pole's problem solvers.","The ice-bridge course is ready for inspection. Competitors face five puzzles and must work out how to connect the frozen routes correctly. Careful planning and a clear head will help the elves make their way through this chilly test of logic."],"snowball-knockdown":["THE GREAT SNOWBALL SHOWDOWN","Can towers take a battering in today's accuracy contest.","Snowballs are stacked beside the launch area and the first towers are ready to fall. Competitors must knock the cans down using their available shots, with increasingly difficult arrangements awaiting those who progress. A well-aimed throw can make a big difference when supplies are limited."],"festive-blocks":["BLOCKS FALL, PRESSURE RISES","The championship's puzzle arena puts spatial skills to work.","Festive blocks are falling into place and the elves must make room before the board fills. Today's challenge is all about choosing where each new piece belongs. Planning ahead and keeping the available space under control could be the route to a commanding score."],"santas-sorting-shift":["DELIVERIES PILE UP AT THE POLE","Workshop sorters face a demanding shift.","Christmas deliveries are arriving and Santa's sorting team has a busy day ahead. Competitors must keep the workshop's deliveries organised while staying on top of the challenge. Accuracy and a cool head under pressure are the qualities the sports desk will be watching today."],"fourfold":["FOUR PUZZLES, ONE BIG CHALLENGE","Word and logic experts gather for FourFold.","The championship turns its attention to a series of interconnected word and logic puzzles. Competitors will need to examine the clues and make sense of the connections as they work towards their solutions. Today belongs to the elves who can think creatively as well as carefully."],"snowy-crossing":["A CHILLY CROSSING AWAITS","The icy route presents a new test of timing.","The crossing is open and competitors are preparing to make their way across the snowy course. Choosing the right moment to move is every bit as important as reacting quickly. A little patience and a lot of concentration could carry today's challengers to success."],"santas-arrow-escape":["CAN THE ELVES FIND A WAY OUT?","An arrow-filled challenge puts planning to the test.","Today's puzzle board is packed with directional clues. Competitors must work out how to escape the arrow puzzles, choosing their moves carefully as they progress. The North Pole sports desk expects plenty of thoughtful pauses before the decisive moves are made."],"block-breaker":["TIME TO BREAK THE ICE","Winter blocks stand between the elves and championship points.","The Ice Breaker arena is ready for a day of fast reactions. Competitors must break their way through the winter blocks, keeping their attention on the action as the challenge develops. A cool head and a well-timed move could help them reach a big score."],"snow-shoveller":["BIG FREEZE, BIG RESCUE!","Snow vacuum crews spring into action to help frozen friends.","The snow has settled across the North Pole and today's competitors are taking charge of the clear-up. Equipped with snow vacuums, the elves must clear the snow and rescue frozen friends. Deciding where to work next will be important as they tackle the wintry challenge."],"gift-bubble-shooter":["BAUBLES BURST INTO ACTION","The ornament-matching arena takes the spotlight.","Christmas ornaments fill today's puzzle arena, ready for the elves to match and clear. Competitors must look for opportunities to connect the right colours as they work across the board. A carefully chosen shot could set up the next successful match."],"santa-letter-sort":["SPECIAL DELIVERY FOR SANTA","The North Pole post room faces its busiest sporting shift.","Letters are arriving at Santa's post room and the championship's sorters are taking their places. The challenge is to keep the festive post moving through the correct channels. Quick decisions and careful attention to the letters will be the skills to watch."],"chimney-drop-in":["PRESENTS AWAY!","Santa takes to the rooftops for a precision delivery challenge.","The rooftops are ready and Christmas presents need to find their way down the chimneys. Today's event challenges competitors to judge their movements and time their deliveries. A well-placed present could be the difference between a missed opportunity and a valuable score."],"present-stack":["THE PRESENTS KEEP ON COMING","A falling-gift frenzy brings the elves to the stacking arena.","Presents are tumbling into the arena and competitors must keep their feet moving. The challenge is to push gifts into complete rows, jump over stacks and avoid falling deliveries. The longer the elves can keep their surroundings under control, the more chances they have to score."],"shift-in-maze":["RIVALS RACE FOR THE TREASURE","A shifting winter maze sets up a tactical contest.","Christmas treasures lie scattered across a maze that can change shape as the competitors play. Each elf must collect their treasures and race three rivals back home. Opening a useful route while keeping an eye on the opposition will be crucial in this penultimate event."],"christmas-village-hunt":["THE CHRISTMAS EVE FINALE!","A village-wide present hunt brings the championship to its final challenge.","Santa's sleigh needs filling and the elves are heading into the village to collect twelve presents. Cottage deliveries offer an optional extra challenge, but mischievous elves can make the streets and houses risky. The final event is a chance to make every delivery count before the championship closes."]});
// Fit the actual font to the paper width, including after font loading and rotation.
let headlineObserver=null;
function fitClubhouseHeadline(){
 const title=$("todayHeading");if(!title||!title.clientWidth)return;
 title.style.removeProperty("font-size");
 const base=parseFloat(getComputedStyle(title).fontSize);
 const probe=document.createElement("span");probe.textContent=title.textContent;probe.style.cssText="display:inline-block;white-space:nowrap;max-width:none;";title.replaceChildren(probe);
 const width=probe.getBoundingClientRect().width,available=title.clientWidth-3;
 if(width>available&&available>0){let size=Math.floor(base*available/width*10)/10;title.style.fontSize=size+"px";for(let n=0;n<3&&probe.getBoundingClientRect().width>available;n++){size=Math.floor((size-.3)*10)/10;title.style.fontSize=size+"px";}}
 title.textContent=probe.textContent;
}
function scheduleClubhouseHeadline(){
 if(!headlineObserver&&typeof ResizeObserver!=="undefined"){headlineObserver=new ResizeObserver(()=>fitClubhouseHeadline());headlineObserver.observe($("todayHeading").parentElement);}
 requestAnimationFrame(fitClubhouseHeadline);
}
function renderClubhouseNews(host,day,g,available,label,before,after){
 const article=g?clubhouseNews[g.key]:null;
 const title=article?.[0]||(g?g.name:before?"THE GAMES ARE ALMOST HERE":after?"THE FINAL EDITION":"TODAY AT THE NORTH POLE");
 $("todayHeading").textContent=title;scheduleClubhouseHeadline();
 $("bulletinStandfirst").textContent=article?.[1]||(g?.desc||"The sports desk is preparing today's event coverage.");
 const date=new Date(Date.UTC(2026,11,day,12));
 $("bulletinDate").textContent=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"Europe/London"}).format(date);
 $("bulletinDate").dateTime="2026-12-"+String(day).padStart(2,"0");
 $("bulletinIssue").textContent="No. "+String(day).padStart(2,"0")+" · "+(before?"Preview":after?"Final edition":"Championship");
 host.classList.add("news-story");
 host.innerHTML='<p class="news-byline">By the North Pole Sports Desk</p><div class="news-article"><figure class="news-feature"><div class="news-illustration"><span class="news-sport">Sports desk illustration</span><span class="news-day" aria-hidden="true">'+String(day).padStart(2,"0")+'</span><div class="news-art">'+eventGlyph(day)+'</div></div><figcaption>'+clean(g?g.name+" — Event "+String(day).padStart(2,"0"):"North Pole Winter Championship")+'</figcaption></figure><p class="news-copy">'+clean(article?.[2]||g?.desc||"Check the event calendar for the latest championship schedule.")+'</p></div><div class="news-action"><span class="news-action-label">'+clean(g?.name||"Championship event")+'</span></div>';
 const action=document.createElement("button");action.type="button";action.className="primary clubhouse-play";action.dataset.event=String(day);action.textContent=label;action.disabled=!available;host.querySelector(".news-action").append(action);return action;
}
// Christmas Day's final edition must never publish provisional results from before the grace period.
let finalNewspaperOwner=null,finalNewspaperMedals=null,finalNewspaperFlight=null,finalNewspaperRetryAt=0;
function finalNewspaperActive(){return isolatedFinalPreview||!workshop&&!conf.isolated&&Date.now()>=finalEventCutoff;}
function finalNewspaperRows(rows){
 return Array.isArray(rows)?rows.filter(r=>r?.player_id&&typeof r.display_name==="string"&&Number(r.events_finished)>0&&[1,2,3].includes(Number(r.position))).sort((a,b)=>Number(a.position)-Number(b.position)||a.display_name.localeCompare(b.display_name)||String(a.player_id).localeCompare(String(b.player_id))):null;
}
function finalNewspaperWinners(){
 const id=state.session?.user?.id;
 if(finalPreviewActive()&&isolatedFinalPreview&&finalPreviewMedalsOwner===id)return finalNewspaperRows(finalPreviewMedals);
 return finalNewspaperOwner===id?finalNewspaperMedals:null;
}
function ensureFinalNewspaper(){
 const id=state.session?.user?.id;
 if(!id||workshop||conf.isolated||!finalNewspaperActive()||finalNewspaperOwner===id&&finalNewspaperMedals!==null||finalNewspaperFlight?.owner===id||Date.now()<finalNewspaperRetryAt)return;
 const request={owner:id};finalNewspaperFlight=request;
 void api("rpc/elf_finale_summary",{method:"POST",body:{},expectedOwner:id}).then(d=>{
  if(finalNewspaperFlight!==request||state.session?.user?.id!==id||!finalNewspaperActive()||d?.owner!==id||!Array.isArray(d.medals))return;
  finalNewspaperOwner=id;finalNewspaperMedals=finalNewspaperRows(d.medals);if(homeVisible())renderClubhouseEvent();
 }).catch(()=>{finalNewspaperRetryAt=Date.now()+15000;}).finally(()=>{if(finalNewspaperFlight===request)finalNewspaperFlight=null;});
}
function formatNewspaperNames(rows){
 const names=rows.map(r=>r.display_name);
 return new Intl.ListFormat("en-GB",{style:"long",type:"conjunction"}).format(names);
}
function finalNewspaperCopy(rows){
 if(rows===null)return {headline:"A CHAMPIONSHIP TO REMEMBER",standfirst:"The winter games have drawn to a close. The Sports Desk is checking the final results.",lead:"The last official attempts have now closed. Our final results will be published here as soon as they are confirmed."};
 if(!rows.length)return {headline:"A CHAMPIONSHIP TO REMEMBER",standfirst:"The North Pole Winter Championship has drawn to a close.",lead:"The final results are in. No official podium places were recorded. The Sports Desk thanks everyone who joined in the festivities over the past twenty-four days."};
 const gold=rows.filter(r=>Number(r.position)===1),silver=rows.filter(r=>Number(r.position)===2),bronze=rows.filter(r=>Number(r.position)===3),lead=[];
 if(gold.length)lead.push(formatNewspaperNames(gold)+(gold.length===1?" takes":" share")+" the championship crown");
 if(silver.length)lead.push(formatNewspaperNames(silver)+(silver.length===1?" claims":" claim")+" silver");
 if(bronze.length)lead.push(formatNewspaperNames(bronze)+(bronze.length===1?" secures":" secure")+" bronze");
 return {headline:gold.length?"THE CHAMPIONS ARE CROWNED":"THE GAMES DRAW TO A CLOSE",standfirst:gold.length?"Final honours as the North Pole celebrates its 2026 winter champions.":"The final results of the North Pole Winter Championship are in.",lead:(lead.length?lead.join("; ")+". ":"")+"After twenty-four days of winter competition, the Sports Desk salutes every elf who took part, from the first practice run to the final official attempt."};
}
const elfingtonKeyUpdates=[
 ["Elfington is here","Our village is now a year-round home. Your elf, cottage, companion, purchases and awards remain yours."],
 ["Tickets replace the old currency","Your existing snowball wallet has become purple Tickets, one for one. Spend Tickets at the General Store and Adoption Center."],
 ["Snowballs have their own supply","Tap the snowball in the top banner to buy more: one Ticket buys one snowball. Each throw uses one snowball, not a Ticket."],
 ["The Arcade is coming","The Events tab has become The Arcade. Games are under construction; when they open, play for Tickets and look out for a weekly game that awards snowballs."],
 ["The 2026 results are preserved","Standings holds the final championship, event leaderboards and Personal Awards. Replay the closing ceremony there whenever you like."]
];
function renderTransitionNews(){return '<section class="elfington-key-updates" aria-labelledby="elfingtonNewsUpdates"><div class="news-action-label">SPECIAL REPORT · VILLAGE LIFE</div><h3 id="elfingtonNewsUpdates">What’s changed?</h3><ul>'+elfingtonKeyUpdates.map(([label,body])=>'<li><strong>'+clean(label)+'</strong><br>'+clean(body)+'</li>').join('')+'</ul><p class="news-help-note">Need a hand? Tap the ? in the top banner for help wherever you are.</p></section>';}
function paintNewspaperIdentity(paper,changed){
 if(!paper)return;
 const name=changed?"The Elfington Times":"The Elflympics Times";
 const masthead=paper.querySelector(".bulletin-name");if(masthead)masthead.textContent=name;
 const edition=paper.querySelectorAll(".bulletin-edition span");
 if(edition.length===2){edition[0].textContent=changed?"Elfington edition":"North Pole edition";edition[1].textContent=changed?"Village news":"Winter sports daily";}
 paper.closest("dialog")?.setAttribute("aria-label",name+" noticeboard");
}
function renderFinalClubhouseNews(){
 const paper=$("todayEvent").closest(".clubhouse-today"),host=$("todayEvent"),board=$("todayLeaderboard"),rows=finalNewspaperWinners(),copy=finalNewspaperCopy(rows);
 if(paper.dataset.finalEdition!=="true"){homeBoardVersion++;homeBoardBusy=false;homeBoardSignature="";homeBoardLast=0;}
 paper.dataset.finalEdition="true";
 const newWorld=elfingtonWorldActive();paintNewspaperIdentity(paper,newWorld);$("todayKicker").textContent="CHRISTMAS DAY · CHAMPIONSHIP FINALE";$("todayHeading").textContent=newWorld?"A NEW CHAPTER FOR ELFINGTON":copy.headline;scheduleClubhouseHeadline();
 $("bulletinStandfirst").textContent=newWorld?"The champions are celebrated as village life enters a new chapter.":copy.standfirst;$("bulletinDate").textContent="25 December 2026";$("bulletinDate").dateTime="2026-12-25";
 $("bulletinIssue").textContent=newWorld?"No. 25 · Special edition":"No. 25 · Final edition";
 host.classList.add("news-story");
 const art='<svg viewBox="0 0 100 100" role="img" aria-label="Championship cup"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M28 14H72V39Q71 57 50 61Q29 57 28 39ZM28 19H16V27Q16 42 30 44M72 19H84V27Q84 42 70 44M46 61V76H54V61M32 85H68L62 76H38Z"/><path d="M29 91Q8 79 9 55M71 91Q92 79 91 55M13 69L6 64M17 78L10 77M24 86L20 92M87 69L94 64M83 78L90 77M76 86L80 92M40 25H60M39 31H61M39 37H61" stroke-width="1.6"/><path d="M33 87H67" stroke-width="1.4"/></g><path fill="currentColor" opacity=".12" d="M31 17H69V38Q68 52 50 57Q32 52 31 38Z"/></svg>';
 host.innerHTML=(newWorld?renderTransitionNews():'')+'<p class="news-byline">By the North Pole Sports Desk</p><div class="news-article"><figure class="news-feature"><div class="news-illustration"><span class="news-day" aria-hidden="true">25</span><div class="news-art">'+art+'</div></div><figcaption>Championship honours, Winter 2026</figcaption></figure><p class="news-copy">'+clean(copy.lead)+'</p></div><div class="news-action final-village-report"><span class="news-action-label">Around the village</span><p>Word around the village is that the games may not be packed away for long. There are whispers of them returning to the townsfolk, with less talk of medals and more time for laughter, friendly challenges and simply joining in.</p></div>';
 paper.querySelector(".clubhouse-board-heading h3").textContent="Championship honours";
 if(rows===null)homeMessage(board,"Awaiting confirmed results…");
 else if(!rows.length)homeMessage(board,"No official podium places recorded.");
 else{const counts=new Map();rows.forEach(r=>counts.set(r.position,(counts.get(r.position)||0)+1));board.innerHTML=table(["Place","Competitor","Points"],rows.map(r=>'<tr><td class="num">'+rankCell(r.position,(counts.get(r.position)||0)>1)+'</td><td>'+avatarName(r)+'</td><td><strong>'+clean(standingNumber(r.total_points_display,r.total_points))+'</strong></td></tr>'));}
 ensureFinalNewspaper();
}
function renderClubhouseEvent(){
 if(finalNewspaperActive()){renderFinalClubhouseNews();return;}
 const paper=$("todayEvent")?.closest(".clubhouse-today");paintNewspaperIdentity(paper,false);
 if(paper?.dataset.finalEdition==="true"){delete paper.dataset.finalEdition;paper.querySelector(".clubhouse-board-heading h3").textContent="Event leaderboard";homeBoardVersion++;homeBoardLast=0;homeBoardBusy=false;homeBoardSignature="";$("todayLeaderboard").replaceChildren();}
 const {day,before,after}=clubhouseSelection();if(day!==clubhouseDay){homeBoardVersion++;homeBoardLast=0;homeBoardBusy=false;homeUnchanged=0;homeBoardSignature="";$("todayLeaderboard").replaceChildren();}clubhouseDay=day;
 const g=gameForEvent(day),available=!finalEventsLocked()&&!!g&&(workshop||isOpen(day)),host=$("todayEvent");
 $("clubhouseDate").textContent=new Intl.DateTimeFormat("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"Europe/London"}).format(new Date());
 $("todayKicker").textContent=before?"THE OPENING DISCIPLINE":after?"CHRISTMAS EVE FINALE":"TODAY AT THE NORTH POLE";
 const scheduleMissing=!workshop&&!state.events.length,retry=scheduleMissing&&eventScheduleStatus==="error";
 const action=renderClubhouseNews(host,day,g,available||retry,scheduleMissing?(retry?"Retry event schedule":"Loading events…"):finalEventsLocked()?"Event locked":available?(workshop?"Play event preview":after?"View event":"Play today's event"):before?"Opens 1 December":"Event unavailable",before,after);action.onclick=()=>{if(retry)void loadEvents({force:true});else if(available)openEvent(g,day)};
 homeLiveStatus();
}
function homeMessage(host,copy,signIn=false){
 host.replaceChildren();const p=document.createElement("p");p.className="clubhouse-empty";p.textContent=copy;host.append(p);
 if(signIn){const b=document.createElement("button");b.type="button";b.className="secondary clubhouse-small";b.textContent="Sign in to see rankings";b.onclick=()=>openAuth();host.append(b);}
}
function standingNumber(label,fallback){return String(label??Math.trunc(Number(fallback))).replace(/^(-?\d+)/,digits=>digits.replace(/\B(?=(\d{3})+(?!\d))/g,","));}
function topRows(data){const first=data.slice(0,5),mine=data.find(x=>x.player_id===state.session?.user?.id);if(mine&&!first.includes(mine))first.push(mine);return first;}
function compactBoard(data,overall,game){
 const counts=new Map();data.forEach(x=>counts.set(x.position,(counts.get(x.position)||0)+1));
 return table(["Place","Competitor",overall?"Points":game?.measure==="seconds"?"Time (s)":"Score"],topRows(data).map(x=>'<tr class="'+(x.player_id===state.session?.user?.id?"me":"")+'"><td class="num">'+rankCell(x.position,(counts.get(x.position)||0)>1)+'</td><td>'+avatarName(x)+'</td><td><strong>'+clean(standingNumber(overall?x.total_points_display:x.result_display,overall?x.total_points:x.result))+'</strong></td></tr>'));
}
function renderHomeOverall(){
 const host=$("homeOverall");if(workshop){homeMessage(host,"Workshop · unranked.");return;}
 if(!ready){homeMessage(host,"Standings unavailable.");return;}
 if(!state.session){homeMessage(host,"Sign in to view the championship standings.",true);return;}
 if(homeOverallError){homeMessage(host,"Standings unavailable · retrying.");return;}
 const rows=homeOverallRows??state.standings;
 if(!rows.length){homeMessage(host,today()<"2026-12-01"?"The championship begins on 1 December.":"No official results yet.");return;}
 const markup=compactBoard(rows,true);if(host.innerHTML!==markup)host.innerHTML=markup;
}
// One small ranked response per board. Never download the entire competition to update the Home preview.
function compactFilter(){const id=state.session?.user?.id;return id?"&or="+encodeURIComponent("(position.lte.5,player_id.eq."+id+")"):"&position=lte.5";}
async function refreshHomeBoards(force=false){
 if(finalNewspaperActive()){ensureFinalNewspaper();return;}
 renderHomeOverall();const host=$("todayLeaderboard"),g=gameForEvent(clubhouseDay);
 homeLiveStatus();
 if(workshop){homeMessage(host,"Workshop · unranked.");return;}
 if(!ready){homeMessage(host,"Standings unavailable.");return;}
 if(!state.session){homeMessage(host,"Sign in to view event rankings.",true);return;}
 if(!homeVisible()||homeBoardBusy||(!force&&Date.now()-homeBoardLast<homeInterval()))return;
 const token=++homeBoardVersion,day=clubhouseDay,user=state.session.user?.id,filter=compactFilter();
 homeBoardLast=Date.now();homeBoardBusy=true;homeLiveStatus();
 if(!host.children.length)homeMessage(host,"Loading event standings…");
 try{
  const eventRequest=g&&isPublicOpen(day)?api("event_standings?select=position,display_name,result,result_display,player_id,avatar_config,team_flag&day=eq."+day+"&order=position.asc"+filter):Promise.resolve([]);
  const [overall,event]=await Promise.allSettled([api("overall_standings?select=position,display_name,total_points,total_points_display,player_id,avatar_config,team_flag&order=position.asc"+filter),eventRequest]);
  if(token!==homeBoardVersion||state.session?.user?.id!==user||!state.session)return;
  homeFailed=overall.status==="rejected"||event.status==="rejected";
  if(overall.status==="fulfilled"){homeOverallRows=overall.value||[];homeOverallError=false;}else if(homeOverallRows===null&&!state.standings.length)homeOverallError=true;
  renderHomeOverall();
  if(event.status==="rejected"){if(!host.querySelector("table"))homeMessage(host,"Standings unavailable · retrying.");}
  else if(event.value?.length){const markup=compactBoard(event.value,false,g);if(host.innerHTML!==markup)host.innerHTML=markup;}
  else homeMessage(host,isPublicOpen(day)?"No official results for this event yet.":"Results will appear when the event opens.");
  if(!homeFailed){const signature=JSON.stringify([overall.value,event.value]);homeUnchanged=signature===homeBoardSignature?homeUnchanged+1:0;homeBoardSignature=signature;homeLastSuccess=Date.now();}
  else homeUnchanged=Math.max(2,homeUnchanged);
 }finally{
  if(token===homeBoardVersion){homeBoardBusy=false;homeLiveStatus();}
 }
}
function boardInterval(unchanged){return Date.now()-homeLastInteraction>600000?HOME_IDLE_MS:unchanged>=2?HOME_QUIET_MS:HOME_ACTIVE_MS;}
// The 2026 Championship is historical. Workshop's isolated test accounts and
// ceremony preview fixtures are never presented as the real archived rankings.
// Live continues to use its existing authoritative standings views.
let hallArchivePromise=null;
function hallArchiveMode(){return isolatedFinalPreview&&elfingtonWorldActive()&&!!state.session?.user?.id&&!!document.querySelector("#standingsView.elfington-hall-active");}
function readHallArchive(){
 if(!hallArchivePromise)hallArchivePromise=fetch("./assets/elfington/2026-championship-archive.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error("Archive unavailable");return r.json();}).then(data=>{if(data?.version!==1||!Array.isArray(data.overall)||!Array.isArray(data.events))throw Error("Archive unavailable");return data;}).catch(err=>{hallArchivePromise=null;throw err;});
 return hallArchivePromise;
}
async function renderHallArchiveOverall(){
 const id=state.session?.user?.id,info=$("standingsInfo"),board=$("overallTable");
 info.textContent="2026 Championship archive · official results";
 if(!board.querySelector("table"))board.innerHTML='<div class="empty">Loading archived results…</div>';
 try{const data=await readHallArchive();if(state.session?.user?.id!==id||!hallArchiveMode())return;
 board.innerHTML=table(["Place","Competitor","Points","Events"],data.overall.map(r=>'<tr><td class="num">'+rankCell(r.position,false)+'</td><td>'+clean(r.display_name)+'</td><td><strong>'+clean(standingNumber(r.total_points_display,r.total_points))+'</strong></td><td>'+clean(r.events_finished)+'</td></tr>'));
 }catch{if(state.session?.user?.id===id&&hallArchiveMode())board.innerHTML='<div class="empty">Archived results unavailable. Please try again.</div>';}
}
function hallArchiveEventTable(data,measure){
 const posCounts=new Map();data.forEach(x=>posCounts.set(x.position,(posCounts.get(x.position)||0)+1));
 return data.length?table(["Place","Competitor",measure==="seconds"?"Time (s)":"Score","Event points"],data.map(x=>'<tr><td class="num">'+rankCell(x.position,(posCounts.get(x.position)||0)>1)+'</td><td>'+clean(x.display_name)+'</td><td>'+clean(standingNumber(x.result_display,x.result))+'</td><td>'+clean(standingNumber(x.event_points_display,x.event_points))+'</td></tr>')):'<div class="empty">Nobody completed an official race in this event.</div>';
}
async function refreshFullStandings(force=false){
 if(hallArchiveMode()||finalPreviewActive()||workshop||!ready||!state.session||document.hidden||state.view!=="standings"||document.querySelector("dialog[open]")||fullBoardBusy||(!force&&Date.now()-fullBoardLast<boardInterval(fullBoardUnchanged)))return;
 const user=state.session.user?.id,requestedAt=Date.now();fullBoardBusy=true;fullBoardLast=requestedAt;
 try{const data=await api("overall_standings?select=position,player_id,display_name,total_points,total_points_display,events_finished,avatar_config,team_flag&order=position.asc");if(state.session?.user?.id===user){acceptStandingsRows(data,requestedAt);const signature=JSON.stringify(state.standings);fullBoardUnchanged=signature===fullBoardSignature?fullBoardUnchanged+1:0;fullBoardSignature=signature;renderStandings();}}catch(e){$("standingsInfo").textContent="Standings unavailable · retrying.";}finally{fullBoardBusy=false;}
}
function renderStandings(){
 awardEntryPaint();
 renderHomeOverall();
 renderChampionshipPodium();void refreshPodiumCompanions();
 const info=$("standingsInfo"),board=$("overallTable");
 if(hallArchiveMode()){void renderHallArchiveOverall();return;}
 if(finalPreviewActive()){info.textContent="Final championship standings";board.innerHTML=table(["Place","Competitor","Points"],finalPreviewMedals.map(r=>"<tr><td>"+clean(r.position)+"</td><td>"+clean(r.display_name)+"</td><td>"+clean(r.total_points)+"</td></tr>"));return;}
 if(workshop){info.textContent="";board.innerHTML="<div class=\"empty\">Workshop · unranked.</div>";return;}
 if(!ready){info.textContent="";board.innerHTML='<div class="empty">Standings unavailable.</div>';return;}
 if(!finalBoardReady()){info.textContent="Loading final standings…";board.replaceChildren();return;}
 info.textContent="";
 if(!state.standings?.length){board.innerHTML='<div class="empty">No official results yet.</div>';return;}
 const posCounts=new Map();state.standings.forEach(r=>posCounts.set(r.position,(posCounts.get(r.position)||0)+1));
 board.innerHTML=table(["Place","Competitor","Points","Events"],state.standings.map(r=>'<tr data-place="'+clean(r.position)+'" class="'+(r.player_id===state.session?.user?.id?"me":"")+'"><td class="num">'+rankCell(r.position,(posCounts.get(r.position)||0)>1)+'</td><td>'+avatarName(r)+'</td><td><strong>'+clean(standingNumber(r.total_points_display,r.total_points))+'</strong></td><td>'+clean(r.events_finished)+'</td></tr>'));
}
function validateCompetitorName(value){
 const name=String(value||"").normalize("NFKC").trim();
 if([...name].length<3||[...name].length>28||!(/^[\p{L}\p{N}][\p{L}\p{N} ._'’\-]*[\p{L}\p{N}]$/u).test(name))throw Error("Choose a name of 3–28 characters using letters, numbers, spaces, apostrophes, dots, underscores or hyphens.");
 const map={"0":"o","1":"i","3":"e","4":"a","5":"s","7":"t","@":"a","$":"s"};
 const words=name.toLowerCase().replace(/[013457@$]/g,c=>map[c]).replace(/[^\p{L}\p{N}]+/gu," "),joined=words.replace(/ /g,"");
 if(/(^| )(fuck\w*|shit\w*|bitch\w*|cunt\w*|asshole\w*|wanker\w*|twat\w*|dick|dickhead|cock|piss\w*|bastard\w*|slut\w*|whore\w*|nigg\w*|fagg\w*|retard\w*|nazi\w*|pedo\w*|paedo\w*)( |$)/i.test(words)||/(fuck|motherf\w*cker|shit|bitch|asshole|dickhead|wanker|nigger|nigga|faggot|paedophile|pedophile)/i.test(joined)||/^(cunt|twat|slut|whore|cock|dick|piss|nazi)[0-9]*$/i.test(joined))throw Error("Please choose a different competitor name. Offensive or inappropriate names are not allowed.");
 return name;
}
async function saveCompetitorName(e){
 e.preventDefault();const form=e.currentTarget,button=form.querySelector("button"),status=$("profileNameStatus"),id=state.session?.user?.id;if(!id||workshop)return;
 button.disabled=true;status.dataset.error="false";status.textContent="Saving…";
 try{
  const name=validateCompetitorName(form.elements.display_name.value);
  const data=await api("profiles?id=eq."+encodeURIComponent(id)+"&select=id,display_name,avatar_config",{method:"PATCH",body:{display_name:name},prefer:"return=representation"});
  if(state.session?.user?.id!==id)return;
  if(!Array.isArray(data)||data.length!==1||data[0].id!==id)throw Error("Your name could not be saved. Please try again.");
  profileRevision++;state.profile={...(state.profile?.id===id?state.profile:{}),...data[0]};renderAccountHeader();homeBoardLast=0;homeUnchanged=0;homeBoardSignature="";homeOverallRows=null;fullBoardLast=0;eventBoardLast=0;
  if($("profileNameDetails"))$("profileNameDetails").hidden=true;updateAuthUI();
  void loadPlayer();toast("Competitor name updated.");
 }catch(e){if(status.isConnected){status.dataset.error="true";status.textContent=e.message||"Unable to save your name.";}}
 finally{button.disabled=false;}
}
const avatarCache=new Map(),snowPortraitSources=new Map();
function portraitUri(normalized,flag,hits=[]){
 const key=JSON.stringify([normalized,flag?.design||null,hits]);
 let uri=avatarCache.get(key);if(!uri){uri="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(ElfAvatar.portrait(normalized,flag,hits));if(avatarCache.size>=200)avatarCache.clear();avatarCache.set(key,uri);}return uri;
}
function portraitMarkup(config,extra="",flag=null,playerId=null){
 if(!window.ElfAvatar)return icon("profile",extra);
 const normalized=ElfAvatar.normalize(config||ElfAvatar.defaults()),tag=playerId&&snowPreviewEnabled();
 if(tag)snowPortraitSources.set(playerId,{normalized,flag});
 const uri=portraitUri(normalized,flag,tag?snowPreviewHits(playerId):[]);
 return '<img class="competitor-avatar '+extra+'" alt="" src="'+clean(uri)+'" decoding="async"'+(tag?' data-snow-player="'+clean(playerId)+'"':'')+'>';
}
let activeFlagOverride=null;
function activeTeamFlag(){if(workshop)return window.ElfTeamFlag?.localRequest("current").current||null;const id=state.session?.user?.id;if(activeFlagOverride?.id===id)return activeFlagOverride.flag;return state.standings.find(x=>x.player_id===id)?.team_flag||null;}
function avatarName(row){return '<span class="avatar-name">'+portraitMarkup(row.avatar_config,"",row.team_flag,row.player_id)+'<span>'+clean(row.display_name)+'</span></span>';}
let workshopAvatar=null;try{workshopAvatar=JSON.parse(localStorage.getItem("elflympics-workshop-avatar-v1")||"null");}catch(_){}
const avatarDialog=document.createElement("dialog");avatarDialog.id="elfAvatarDialog";avatarDialog.className="avatar-dialog";document.body.append(avatarDialog);
let avatarEditOwner=null,avatarEditFrame=null,avatarEditBusy=false,avatarEditNonce=0,avatarEditClosing=false;
let avatarAutoTimer=0,avatarAutoPending=null,avatarAutoFlight=null,avatarAutoSaved=null,avatarAutoChanged=false;
let avatarFashionVisit=null,avatarFashionStart=null;
const avatarAutosave=()=>expandedFeatures;
function avatarConfigKey(raw){return JSON.stringify(ElfAvatar.normalize(raw));}
function queueAvatarAutosave(raw,owner,nonce){if(!avatarAutosave()||avatarEditClosing||!avatarDialog.open||avatarEditNonce!==nonce)return;avatarAutoPending=ElfAvatar.normalize(raw);clearTimeout(avatarAutoTimer);avatarAutoTimer=setTimeout(()=>{void flushAvatarAutosave(owner,nonce);},750);}
async function flushAvatarAutosave(owner,nonce){
 if(!avatarDialog.open||avatarEditNonce!==nonce||avatarEditOwner!==owner||avatarEditClosing)return;
 if(avatarAutoFlight||avatarEditBusy){clearTimeout(avatarAutoTimer);avatarAutoTimer=setTimeout(()=>{void flushAvatarAutosave(owner,nonce);},300);return;}
 const config=avatarAutoPending;avatarAutoPending=null;if(!config||avatarConfigKey(config)===avatarAutoSaved)return;
 const flight=persistAvatar(config,owner,nonce,true);avatarAutoFlight=flight;try{await flight;}finally{if(avatarAutoFlight===flight)avatarAutoFlight=null;}
 if(avatarAutoPending&&!avatarEditClosing&&avatarDialog.open&&avatarEditNonce===nonce){clearTimeout(avatarAutoTimer);avatarAutoTimer=setTimeout(()=>{void flushAvatarAutosave(owner,nonce);},300);}
}
function refreshAfterAvatarEdit(){updateAuthUI();renderStandings();void winterRefresh(true);void refreshHomeBoards(true);}
async function closeAvatarEditor(){
 if((avatarEditBusy&&!avatarAutoFlight)||avatarEditClosing||!avatarDialog.open)return;
 const owner=avatarEditOwner,nonce=avatarEditNonce;
 let snap;try{snap=avatarEditFrame?.contentWindow?.ElfAvatarEditor?.snapshot();}catch(_){}
 if(snap?.flagDraft){avatarEditClosing=true;let discard=false;try{discard=await ElfConfirm.ask({title:"Unsaved team flag",message:"Discard the unfinished flag design?",accept:"Discard",cancel:"Keep Editing",danger:true});}finally{avatarEditClosing=false;}if(!discard||!avatarDialog.open||avatarEditNonce!==nonce||avatarEditOwner!==owner)return;try{avatarEditFrame?.contentWindow?.ElfAvatarEditor?.discardFlagDraft();snap=avatarEditFrame?.contentWindow?.ElfAvatarEditor?.snapshot();}catch(_){}}
 if(avatarAutosave()){
  avatarEditClosing=true;clearTimeout(avatarAutoTimer);avatarAutoPending=null;const back=$("avatarClose");if(back)back.disabled=true;
  try{if(avatarAutoFlight)await avatarAutoFlight;if(!avatarDialog.open||avatarEditNonce!==nonce||avatarEditOwner!==owner)return;
   // Re-read after a save in flight; the most recent choice always wins.
   for(;;){snap=avatarEditFrame?.contentWindow?.ElfAvatarEditor?.snapshot();if(!snap?.ready||avatarConfigKey(snap.config)===avatarAutoSaved)break;if(!await persistAvatar(snap.config,owner,nonce,true))return;if(!avatarDialog.open||avatarEditNonce!==nonce)return;}
   if(avatarFashionVisit&&avatarFashionStart&&await avatarFashionStart){
    if(!avatarDialog.open||avatarEditNonce!==nonce||avatarEditOwner!==owner)return;
    await api("rpc/elf_fashion_editor",{method:"POST",body:{p_visit:avatarFashionVisit,p_finish:true},expectedOwner:owner});
   }
   if(!avatarDialog.open||avatarEditNonce!==nonce||avatarEditOwner!==owner)return;
   const changed=avatarAutoChanged;avatarDialog.close();if(changed)refreshAfterAvatarEdit();
  }catch(err){toast(err.message||"Unable to save your elf. Please try again.");}
  finally{avatarEditClosing=false;if($("avatarClose"))$("avatarClose").disabled=false;}return;
 }
 if(!snap?.dirty){avatarDialog.close();return;}
 avatarEditClosing=true;
 try{
  const save=await window.ElfConfirm.ask({title:"Save changes?",message:"Would you like to save your changes before leaving?",accept:"Yes",cancel:"No"});
  if(!avatarDialog.open||avatarEditNonce!==nonce||avatarEditOwner!==owner)return;
  if(save){await persistAvatar(snap.config,owner,nonce);}
  else avatarDialog.close();
 }finally{avatarEditClosing=false;}
}
avatarDialog.addEventListener("cancel",e=>{e.preventDefault();void closeAvatarEditor();});
avatarDialog.addEventListener("close",()=>{clearTimeout(avatarAutoTimer);avatarAutoPending=null;avatarAutoFlight=null;avatarAutoSaved=null;avatarAutoChanged=false;avatarEditNonce++;avatarEditOwner=null;avatarEditFrame=null;avatarFashionVisit=null;avatarFashionStart=null;avatarDialog.replaceChildren();});
function openAvatarEditor(){
 if(!window.ElfAvatar||(!workshop&&(!state.session||state.profile?.id!==state.session.user?.id)))return;
 avatarEditOwner=workshop?"workshop":state.session.user.id;avatarEditBusy=false;avatarEditClosing=false;avatarEditNonce++;clearTimeout(avatarAutoTimer);avatarAutoPending=null;avatarAutoFlight=null;avatarAutoChanged=false;avatarAutoSaved=avatarConfigKey(workshop?workshopAvatar:state.profile?.avatar_config);
 avatarFashionVisit=null;avatarFashionStart=null;
 if(avatarAutosave()&&!workshop){
  avatarFashionVisit=crypto.randomUUID();
  avatarFashionStart=api("rpc/elf_fashion_editor",{method:"POST",body:{p_visit:avatarFashionVisit,p_finish:false},expectedOwner:avatarEditOwner}).then(()=>true,()=>false);
 }
 avatarDialog.innerHTML='<div class="avatar-dialog-head"><h2>Edit My Elf</h2><button type="button" class="secondary" id="avatarClose">Close</button></div><iframe id="avatarFrame" title="Elf avatar dressing room" src="./assets/elf-avatar/index.html?v=earned-clothing-v1'+(avatarAutosave()?'&autosave=1':'')+(expandedFeatures&&avatarAutosave()?'&workshopToolbar=1':'')+'"></iframe>';
 avatarEditFrame=$("avatarFrame");$("avatarClose").onclick=closeAvatarEditor;if(avatarAutosave())avatarDialog.show();else avatarDialog.showModal();
}
window.addEventListener("message",async e=>{
 if(e.origin!==location.origin||!avatarDialog.open||!avatarEditFrame||e.source!==avatarEditFrame.contentWindow)return;
 const owner=avatarEditOwner,nonce=avatarEditNonce;const valid=()=>avatarDialog.open&&avatarEditNonce===nonce&&(workshop?owner==="workshop":state.session?.user?.id===owner);
 if(!valid())return;
 const reply=data=>avatarEditFrame?.contentWindow?.postMessage(data,location.origin);
 if(e.data?.type==="elf-avatar-ready"){if(avatarFashionStart&&!await avatarFashionStart){if(valid())toast("Could not start your outfit session. Close the editor and try again.");return;}if(!valid())return;let wardrobeInventory=null;if(expandedFeatures&&!workshop){try{const shop=await api("rpc/elf_village_shop",{method:"POST",body:{},expectedOwner:owner});wardrobeInventory=shop?.inventory||{};}catch(err){wardrobeInventory={};toast("Wardrobe could not load. Reopen the editor to try again.");}}if(valid())reply({type:"elf-avatar-init",config:workshop?workshopAvatar:state.profile?.avatar_config,teamFlag:activeTeamFlag(),wardrobeInventory,autosave:avatarAutosave()});return;}
 if(e.data?.type==="elf-avatar-change"){queueAvatarAutosave(e.data.config,owner,nonce);return;}
 if(e.data?.type==="elf-team-request"){
  const {id,action,payload}=e.data;if(!Number.isSafeInteger(id)||!["current","browse","create","update","fly","join","leave"].includes(action)||avatarEditBusy||avatarEditClosing){reply({type:"elf-team-result",id,ok:false,error:"Team flag editor is busy."});return;}
  const write=!["current","browse"].includes(action);if(write){avatarEditBusy=true;$("avatarClose").disabled=true;}
  try{const result=workshop?ElfTeamFlag.localRequest(action,payload):await rpc("elf_team_flags",{p_action:action,p_payload:payload||{}});if(!valid())return;if(result.error)throw Error(result.error);if(write){profileRevision++;profileLoadSerial++;activeFlagOverride={id:owner,flag:result.current};for(const row of state.standings)if(row.player_id===owner)row.team_flag=result.current;for(const row of homeOverallRows||[])if(row.player_id===owner)row.team_flag=result.current;homeBoardLast=0;fullBoardLast=0;eventBoardLast=0;updateAuthUI();renderStandings();if(!workshop)void loadPlayer();}reply({type:"elf-team-result",id,ok:true,result});}catch(err){if(valid())reply({type:"elf-team-result",id,ok:false,error:err.message||"Team flags unavailable."});}finally{if(write&&valid()){avatarEditBusy=false;$("avatarClose").disabled=false;}}return;
 }
 if(e.data?.type!=="elf-avatar-save"||avatarEditBusy||avatarEditClosing)return;
 await persistAvatar(e.data.config,owner,nonce);
});
async function persistAvatar(raw,owner,nonce,auto=false){
 const valid=()=>avatarDialog.open&&avatarEditNonce===nonce&&(workshop?owner==="workshop":state.session?.user?.id===owner);
 if(!valid()||avatarEditBusy)return false;
 const reply=data=>avatarEditFrame?.contentWindow?.postMessage(data,location.origin);
 avatarEditBusy=true;if(!auto||avatarEditClosing)$("avatarClose").disabled=true;
 try{
  const config=ElfAvatar.normalize(raw);
  if(workshop){workshopAvatar=config;try{localStorage.setItem("elflympics-workshop-avatar-v1",JSON.stringify(config));}catch(_){}}
  else{
   const data=await api("profiles?id=eq."+encodeURIComponent(owner)+"&select=id,display_name,avatar_config",{method:"PATCH",body:{avatar_config:config},prefer:"return=representation",expectedOwner:owner});
   if(!valid())return;
   if(!Array.isArray(data)||data.length!==1||data[0].id!==owner)throw Error("Your avatar could not be saved. Please try again.");
   profileRevision++;state.profile={...(state.profile?.id===owner?state.profile:{}),...data[0]};
   for(const row of state.standings)if(row.player_id===owner)row.avatar_config=config;
   for(const row of homeOverallRows||[])if(row.player_id===owner)row.avatar_config=config;
   homeBoardLast=0;homeBoardSignature="";homeUnchanged=0;fullBoardLast=0;eventBoardLast=0;
  }
  if(!valid())return;
  if(auto){avatarAutoSaved=avatarConfigKey(config);avatarAutoChanged=true;reply({type:"elf-avatar-result",ok:true,auto:true,config});return true;}
  reply({type:"elf-avatar-result",ok:true,config});avatarEditBusy=false;avatarDialog.close();refreshAfterAvatarEdit();toast(workshop?"Preview avatar saved on this device.":"Your elf avatar is saved.");return true;
 }catch(err){if(valid())reply({type:"elf-avatar-result",ok:false,auto,error:err.message||"Unable to save avatar."});return false;}
 finally{if(avatarEditNonce===nonce){avatarEditBusy=false;if($("avatarClose")&&!avatarEditClosing)$("avatarClose").disabled=false;}}
}
const mainProfileKey="elflympics-main-profile-v1",previewProfileKey="elflympics-workshop-profile-v1";
let previewProfile={name:"Elflympian",main:false};try{previewProfile={...previewProfile,...JSON.parse(localStorage.getItem(previewProfileKey)||"{}")};}catch(_){}
function mainProfileId(){try{return localStorage.getItem(mainProfileKey)||null;}catch(_){return null;}}
function rememberMainProfile(id){try{localStorage.setItem(mainProfileKey,id);}catch(_){}}
function profileIsMain(id){return workshop?!!previewProfile.main:!!id&&(familyDevice?familyDevice.preferred===id:mainProfileId()===id);}
function savePreviewProfile(){try{localStorage.setItem(previewProfileKey,JSON.stringify(previewProfile));}catch(_){}}
function setMainProfile(){if(workshop){previewProfile.main=true;savePreviewProfile();}else{const id=state.session?.user?.id;if(!id)return;rememberMainProfile(id);if(familyDevice)saveFamilyDevice({...familyDevice,preferred:id});}renderProfile();toast("Main profile set for this device.");}
let signOutConfirmation=null;
function confirmSignOut(switching=false){
 if(signOutConfirmation)return Promise.resolve(false);
 const d=$("accountSignOutDialog"),prior=document.activeElement;
 $("accountSignOutTitle").textContent=switching?"Switch accounts?":"Sign out?";
 $("accountSignOutCopy").textContent="This signs "+activeCompetitorName()+" out on this device. Your progress stays saved.";
 $("accountSignOutAccept").textContent=switching?"Switch account":"Sign out";
 return new Promise(resolve=>{signOutConfirmation={finish(ok){if(!signOutConfirmation)return;signOutConfirmation=null;if(d.open)d.close();if(prior?.isConnected)prior.focus({preventScroll:true});resolve(ok);}};d.showModal();$("accountSignOutCancel").focus({preventScroll:true});});
}
$("accountSignOutAccept").onclick=()=>signOutConfirmation?.finish(true);
$("accountSignOutCancel").onclick=()=>signOutConfirmation?.finish(false);
$("accountSignOutDialog").addEventListener("cancel",e=>{e.preventDefault();signOutConfirmation?.finish(false);});
$("accountSignOutDialog").addEventListener("close",()=>signOutConfirmation?.finish(false));
async function profileSignOut(switching=false){
 if(moderationLocked()||signOutBusy||!state.session)return false;
 if(familyDevice){await openFamilyPicker(null,true);return false;}
 let villageBusy=false;try{villageBusy=$("villageView")?.querySelector("iframe")?.contentWindow?.ElfVillageUpdateSafe?.()===false;}catch{villageBusy=true;}
 if(state.race||$("arcadeGameDialog")?.open||villageBusy){toast("Finish your current activity before signing out.");return false;}
 const generation=authGeneration;if(!await confirmSignOut(switching)||generation!==authGeneration||!state.session||moderationLocked())return false;
 signOutBusy=true;const previous=state.session;try{
  // Commit the confirmed local sign-out once. A late request or refresh
  // cannot clear another account's newer session.
  clearPlaying();if($("accountReconnectDialog").open)$("accountReconnectDialog").close();void refreshHomeBoards(true);show("profile");
  void authFetch("logout?scope=local",{method:"POST",headers:{apikey:conf.publishableKey,Authorization:"Bearer "+previous.access_token}}).catch(()=>{});
  return true;
 }finally{signOutBusy=false;}
}
function competitorCardMarkup(id,name,config,main,canEdit,flag,modern=snowPreviewEnabled()){
 const identity='<section class="profile-card competitor-card'+(modern?' competitor-card-modern':'')+'"><div class="competitor-identity"><div class="competitor-circle">'+portraitMarkup(config,"avatar-large",flag,id)+(main?familyPreferredCrown():"")+'</div><h2 class="competitor-title">'+clean(name)+'</h2></div><div class="competitor-actions">';
 const nameControls='<button class="secondary profile-action" type="button" id="profileNameToggle" aria-expanded="false" aria-controls="profileNameDetails">Change Name</button><div class="profile-name-details" id="profileNameDetails" data-player="'+clean(id)+'" hidden><form class="profile-edit" id="profileNameForm"><label for="profileDisplayName">Competitor name</label><input id="profileDisplayName" name="display_name" autocomplete="nickname" minlength="3" maxlength="28" required value="'+clean(name)+'"><button type="submit" class="primary">Save name</button><p id="profileNameStatus" role="status"></p></form></div>';
 const edit='<button class="secondary profile-action'+(modern?' profile-tile profile-tile-red':'')+'" type="button" id="editElfAvatar"'+(canEdit?"":" disabled")+'>Edit My Elf</button>';
 const preferred=main?'':'<button class="secondary profile-action" type="button" id="setMainProfile">Set Main Profile for Device</button>';
 const settings=modern?'<button class="secondary profile-action profile-tile profile-tile-silver" type="button" id="profileSettingsToggle" aria-expanded="false" aria-controls="profileSettingsPanel">'+icon("settings")+'<span>Settings</span><span class="profile-settings-chevron" aria-hidden="true"></span></button><div class="profile-settings-panel" id="profileSettingsPanel" data-player="'+clean(id)+'" hidden>'+nameControls+'</div>':nameControls;
 return identity+settings+edit+preferred+'</div></section>';
}
function renderProfile(){
 if(!canPreviewSeason())window.ElfSeasonPreview?.clear();
 const el=$("profileContent");
 if(!workshop&&!state.session){el.innerHTML='<div class="profile-card"><h2 class="profile-heading">'+icon("profile")+'Your competitor account</h2><button class="primary" id="profileSignIn">'+icon("sign-in")+'Sign in / create account</button></div>';el.querySelector("button").onclick=()=>familyDevice?void openFamilyPicker():openAuth("login");if(familyDevice)addFamilyProfileControls(el);return;}
 const id=workshop?"workshop":state.session.user?.id,name=workshop?previewProfile.name:activeCompetitorName(),config=workshop?workshopAvatar:state.profile?.avatar_config;
 const editing=el.querySelector("#profileNameDetails:not([hidden])");if(editing&&editing.dataset.player===id)return;
 const main=profileIsMain(id),canEdit=workshop||state.profile?.id===id;
 const settingsWasOpen=el.querySelector("#profileSettingsPanel:not([hidden])")?.dataset.player===id;
 el.innerHTML=competitorCardMarkup(id,name,config,main,canEdit,activeTeamFlag());
 const settings=$("profileSettingsPanel"),settingsToggle=$("profileSettingsToggle");
 if(settings&&settingsToggle){const expand=open=>{settings.hidden=!open;settingsToggle.setAttribute("aria-expanded",String(open));if(!open){$("profileNameDetails").hidden=true;$("profileNameToggle").setAttribute("aria-expanded","false");}};settingsToggle.onclick=()=>expand(settings.hidden);expand(settingsWasOpen);}
 const settingsHost=settings||el.querySelector(".competitor-actions");
 $("profileNameForm").onsubmit=workshop?e=>{e.preventDefault();try{previewProfile.name=validateCompetitorName(e.currentTarget.elements.display_name.value);savePreviewProfile();$("profileNameDetails").hidden=true;renderProfile();}catch(err){$("profileNameStatus").textContent=err.message;}}:saveCompetitorName;
 $("profileNameToggle").onclick=()=>{const panel=$("profileNameDetails");panel.hidden=!panel.hidden;$("profileNameToggle").setAttribute("aria-expanded",String(!panel.hidden));if(!panel.hidden)$("profileDisplayName").focus({preventScroll:true});};
 $("editElfAvatar").onclick=openAvatarEditor;$("setMainProfile")?.addEventListener("click",setMainProfile);
 if(workshop||(!familyChild()&&state.session?.user?.email)){const change=document.createElement("button");change.type="button";change.className="secondary profile-action";change.id="profileChangePassword";change.textContent="Change Password";change.onclick=openChangePassword;settingsHost.append(change);}
 if(settingsHost){const report=document.createElement("button");report.type="button";report.className="secondary profile-action";report.id="profileHumbugReport";report.textContent="Report a Humbug";report.onclick=()=>openHumbugReport((humbugLastContext?.owner===state.session?.user?.id?humbugLastContext.context:humbugContext(null)));settingsHost.append(report);}
 window.ElfNotifications?.mount(settingsHost);
 snowPreviewProfile(el.querySelector(".competitor-actions"));
 mountJanuaryWelcomePreview(el.querySelector(".competitor-actions"));
 mountSeasonPreview(el.querySelector(".competitor-actions"));
 addFamilyProfileControls(el);
 if(!workshop&&!familyDevice){const foot=document.createElement("div");foot.className="profile-session-actions";foot.innerHTML='<button type="button" class="text-button" id="signOut">Sign out</button>';el.append(foot);$("signOut").onclick=()=>void profileSignOut();}
}
function render(){renderCalendar();renderStandings();renderProfile();}
function activeCompetitorName(){
 const user=state.session?.user;
 if(!user)return ready?"Sign in":"Accounts pending";
 return (state.profile?.id===user.id&&state.profile.display_name)||user.user_metadata?.display_name||"Elflympian";
}
function renderAccountHeader(){
 const button=$("accountButton");if(workshop){button.hidden=true;return;}
 const name=activeCompetitorName(),profile=state.profile?.id===state.session?.user?.id?state.profile:null;
 button.innerHTML=(state.session?portraitMarkup(profile?.avatar_config,"",activeTeamFlag(),state.session.user.id):icon("sign-in"))+'<span class="account-name">'+clean(name)+'</span>';
 button.title=name;button.setAttribute("aria-label",name);
}
function updateAuthUI(){renderAccountHeader();renderProfile();snowPreviewPaint();}
function openAuth(mode="login",preserveEmail=false){
 if(!ready){toast("Player accounts need the dedicated Supabase project connected first.");return;}
 const form=$("authForm"),emailInput=form.elements.email,savedEmail=preserveEmail?emailInput.value:"";
 state.authMode=mode;verifiedRecoveryEmail=null;$("authDifferentAccount").hidden=true;$("authStatus").dataset.error="false";$("authStatus").textContent="";form.reset();emailInput.value=savedEmail;emailInput.readOnly=authBusy;form.elements.password.value="";window.elfMaskPasswords?.(form);
 const reg=mode==="register";$("nameField").hidden=!reg;$('nameField').querySelector("input").required=reg;
 form.elements.password.minLength=reg?8:6;
 form.elements.password.autocomplete=reg?"new-password":"current-password";
 const world=elfingtonWorldActive();if(world){const d=$("authDialog"),crest=d.querySelector(".modal-crest");crest.src="./assets/elfington/wordmark.svg";crest.alt="Elfington";d.querySelector(".kicker").textContent="ELFINGTON";$("nameField").firstChild.textContent="Elf name";}
 $("authTitle").textContent=reg?"Create your account":"Welcome back";$("authIntro").textContent=world?(reg?"Choose your elf name. Your email stays private.":"Sign in to your Elfington account."):(reg?"Choose your Elflympics competitor name. Your email stays private.":"Sign in to play events and see your results.");
 $("authSubmit").innerHTML=icon("sign-in")+(reg?"Create account":"Sign in");$("authSwitch").textContent=reg?"Already registered? Sign in":(world?"New to Elfington? Create account":"New competitor? Create account");
 if(!$("authDialog").open)$("authDialog").showModal();
 updateAuthControls();saveAuthDraft();
}
const entryInstructions={"jigsaw":["Choose an Easy, Medium or Difficult picture.","Choose the number of pieces: 9 to 169.","Harder puzzles earn more points for the same time. Start your attempt.","Drag the loose puzzle pieces onto the board.","Pieces snap into place when they are close to the correct position.","Tap Recall to return loose pieces on the board to the tray. Correctly placed pieces stay put.","Practise to find your best score, then complete one puzzle in your Event Attempt."],"tiny-ski-run":["Steer down the snowy course.","Pass between the flags to earn points.","Avoid obstacles and other skiers.","Watch out for pursuing yetis and keep skiing.","Stay on the piste as long as possible to increase your score."],"workshop-watch":["Choose Easy, Medium or Difficult. Harder enemies earn more points.","Drag snowmen onto clear snow. You have 30 seconds to prepare each track and 20 seconds between waves. Tap Start Now to skip the wait.","Complete three tracks with three waves each. Earn points for enemies, waves and saved presents. Official maps differ from practice."],"block-breaker":["Drag the paddle or use the arrow keys to move it.","Tap or press Space to launch the ball; keep it in play and break the ice.","Catch power-ups and clear the Christmas levels."],"santa-invaders":["Move left and right using the on-screen controls or arrow keys.","Fire short bursts with FIRE or Space, then release to cool down.","Keep moving to dodge aimed snowballs. Horned ice-armoured enemies take two hits. Defeat each wave before it reaches the ice line."],"festive-blocks":["Drag the festive pieces onto the 10 × 10 board.","Fill a row or column with any colours to clear it and earn points. Colours do not need to match.","Use all three pieces to receive another set. The run ends when none fit."],"santa-letter-sort":["Read each arriving letter.","Choose the correct mail sack for its contents.","Sort letters before the next one arrives."],"christmas-dash":["Run through the North Pole, avoiding obstacles.","Use jump and duck controls to get past hazards.","Collect presents and travel as far as possible."],"north-pole-pizzeria":["Read the order, choose the requested cutter and press it into the dough.","Remove the cookie in the green zone for 25/25 baking points.","Choose the requested frosting and drag to spread it.","Drag to scatter sprinkles and tap to place the requested sweets.","Serve the cookie to earn points."],"snowy-crossing":["Use the left, forward and right arrows to hop across the snowy route.","Dodge creatures, watch the flashing railway tracks and ride moving ice floes.","The crossing scrolls continuously. Collect presents and stay ahead of the snowstorm."],"present-stack":["Move left or right to push presents into gaps.","Jump onto presents safely or smash boxes directly above you.","Dodge regular presents hitting your head or body.","Fill a complete row to clear it and earn points.","Jump into falling power-ups or let them land on you to collect them.","Gift Crusher (orange hammer): break presents by walking into them for 15 seconds.","Star Shield (gold star): protect your hearts for 60 seconds.","Super Strength (green lightning): push two presents together for 20 seconds.","The shrinking bar below the board shows how long your power-up has left."],"chimney-drop-in":["Use the left and right arrow keys, the on-screen buttons, or drag to steer Santa.","Avoid embers, brick ledges and hostile decorations. Three hearts end the run.","Collect cookies for a shield, milk for a speed boost and presents for points. Consecutive pickups earn combo bonuses."],"santas-sorting-shift":["Drag every parcel into the bin for its TYPE, not its colour.","Ordinary ribbon-wrapped presents come in different colours. They all belong in PRESENTS. Gold gifts with a star belong in EXPRESS.","Match the other shapes and symbols: coal, fragile glass, wide purple large parcels and orange return arrows. All six bins are visible from the start.","The belt speeds up every 10 seconds. Fragile, Large and Returns arrive as the shift progresses.","A missed parcel or a wrong bin costs one heart. Sort for two minutes or until all three hearts are lost."],"snow-shoveller":["Drag to move and vacuum snow automatically.","Deliver snow to the furnace to earn coins for upgrades.","Rescue frozen helpers to clear snow faster and earn a bonus.","Clear the entire district or tap Give Up to finish. Your score rewards more snow cleared and less time taken."],"snowball-knockdown":["Grab the loaded snowball and pull down and left to set angle and power.","Follow the dotted arc and release to topple the cans.","All cans off the shelves completes a round. Keep going until you run out of snowballs with cans still standing."],"santas-arrow-escape":["Tap arrows with a clear exit. A blocked arrow costs a heart and lowers your score.","Clear three increasingly difficult puzzles at your own pace. You can keep playing even if all hearts are lost.","Harder puzzles earn more points. Finish faster and make fewer mistakes for a higher score."],"christmas-potion-sort":["Tap a bottle, then pour into an empty bottle or onto the same colour.","Four matching layers complete a syrup bottle for 100 points.","Complete an order for 500 points plus 10 per unused move.","Undo costs one move. Three hints are available across the attempt.","Keep sorting increasingly difficult Christmas orders until you run out of moves."],"gift-bubble-shooter":["Aim and launch an ornament; bounce shots off walls if needed.","Match three or more ornaments of the same colour. Every miss adds a new row.","Rescue gifts across three stages. Earn points for pops, drops, combos, gifts and efficient stage clears. Each stage has 45 shots."],"snowy-sweets":["Swap neighbouring sweets to create a match of three or more.","Match 4 for stripes, 5 in a line for an ultimate sweet, or crossing matches for an explosive sweet. Special sweets can chain together.","In 24 moves, match the pictured sweet to collect it, clear sweets on frozen tiles to break ice, or reach the target score. Complete your challenge for 1,000 bonus points."],"shift-in-maze":["Rotate the spare tile and push it into a gold insertion point.","Move along connected paths to reach your relics.","Collect all your relics and return home before your opponents."],"ice-links":["Join numbered checkpoints with one or two straight bridges.","Green means the number of bridges is correct. Bridges must not cross.","Even if every island is green, all islands must form ONE connected network. No separate groups.","Complete five puzzles."],"christmas-village-hunt":["There are 19 stolen presents around the village. Your mission is to load 12 into Santa’s sleigh in four minutes. Filling the sleigh completes the event and adds 350 base points. Losing all three hearts or running out of time also ends the run.","Move with the joystick (or WASD/arrow keys). Drag the scene to turn your view, tap Jump (or Space) to reach raised presents and hold Sprint (or Shift) while moving; release to walk and recharge stamina.","Walk close to presents to collect automatically for 10 base points each. The Carrying counter shows undelivered presents. Return to the safe raised sleigh platform to unload automatically. Each of the first twelve sleigh deliveries scores 20 plus one point per whole second remaining when delivered.","Cottages are optional. Enter a cottage with a present to deliver one beneath its tree: 50 base points plus one point per whole second remaining when delivered. Each cottage accepts one present; all seven add 100. Return to the sleigh for the main mission.","Mischief elves cost one heart per attack. The red directional edge warning tells you where danger is coming from. Presents are kept when hit. The sleigh platform is safe, and reindeer can distract a chaser. Finish or reach the time limit with at least one delivery for 50 base points per remaining heart.","Choose Easy ×0.8, Medium ×1 or Difficult ×1.3. Harder elves are faster and detect you sooner; the multiplier applies to the base score, rounded to the final score. Practice layouts vary; the official map is fixed and uses the same scoring and difficulty rules."],"word-salad":["Read the theme and find hidden words in the letter grid.","Tap or swipe neighbouring letters to build a word of at least four letters.","Find every hidden word and use every letter tile. Tap the first selected letter to reset a selection."],"fourfold":["Solve the mini-challenges to reveal hidden words.","Select four words that share a connection.","Find all four groups of four to complete the board."]};
const entryStarts={"tiny-ski-run":"#startButton","workshop-watch":"#playButton","block-breaker":"#startGameButton","santa-invaders":"#primaryButton","santa-letter-sort":"#startButton","christmas-dash":"#startBtn","north-pole-pizzeria":"#playBtn","snowy-crossing":"#start","present-stack":"#start","chimney-drop-in":"#primaryButton","santas-sorting-shift":"#primaryButton","snow-shoveller":"#startBtn","snowball-knockdown":"#playBtn","santas-arrow-escape":"#playBtn","christmas-potion-sort":"[data-act=play]","gift-bubble-shooter":"#startBtn","snowy-sweets":"#playButton","christmas-village-hunt":"#startBtn"};
const difficultyGames=new Set(["jigsaw","word-salad","ice-links","shift-in-maze","workshop-watch","santas-arrow-escape","christmas-village-hunt"]);
const jigsawPracticeImages=Object.fromEntries(['easy','medium','hard'].map(d=>[d,(window.ElfJigsawCatalog||[]).filter(x=>x.difficulty===d).map(x=>[x.id,x.title])]));
const entrySelect=(id,label,options,value)=>'<label class="entry-field" for="'+id+'"><span>'+label+'</span><select id="'+id+'">'+options.map(([v,l])=>'<option value="'+v+'"'+(String(v)===String(value)?' selected':'')+'>'+l+'</option>').join('')+'</select></label>';
const difficultyChoices=[["easy","Easy"],["medium","Medium"],["hard","Difficult"]];
function entryImageChoices(){
 const host=$("entryPictures");if(!host)return;const options=jigsawPracticeImages[$("entryDifficulty").value];host.replaceChildren();host.scrollTop=0;host.setAttribute("aria-label",options.length+" available pictures");
 for(const [id,title] of options){const label=document.createElement("label");label.className="entry-picture";const input=document.createElement("input");input.type="radio";input.name="entryPicture";input.value=id;input.checked=!host.children.length;const img=document.createElement("img");img.loading="lazy";img.decoding="async";img.src="./games/jigsaw/assets/christmas/"+id+".webp";img.alt="";const span=document.createElement("span");span.textContent=title;label.append(input,img,span);host.append(label);}
}
const demoCaptions={"jigsaw":"Pop each piece into its place.","tiny-ski-run":"Ski through the gates, dodge other skiers and watch out for yetis!","workshop-watch":"Build your snowman defenders to keep the presents safe.","block-breaker":"Keep the ball bouncing until you've broken all the ice.","santa-invaders":"Fire in bursts, cool down and keep moving to dodge the invaders!","festive-blocks":"Fill whole rows or columns to clear them. Colours do not need to match.","santa-letter-sort":"Read each letter and pop it into the right sack.","christmas-dash":"Jump over obstacles, duck under them and grab those presents!","north-pole-pizzeria":"Cut, bake, frost and decorate Christmas cookies to match each order.","snowy-crossing":"Hop left, forward or right and stay ahead of the snowstorm!","present-stack":"Push presents into rows, dodge falling gifts and collect power-ups!","chimney-drop-in":"Guide Santa down the chimney without hitting anything.","santas-sorting-shift":"Match parcel types, not colours. All ordinary ribbon-wrapped gifts go in PRESENTS.","snow-shoveller":"Vacuum the snow, then take it to the furnace.","snowball-knockdown":"Pull back the catapult and release to knock the balanced cans off their stands.","santas-arrow-escape":"Tap an arrow when there's a clear path out.","christmas-potion-sort":"Bottle matching festive syrups and complete as many Christmas orders as possible before your moves run out.","gift-bubble-shooter":"Match the ornaments to free the trapped presents.","snowy-sweets":"Swap two sweets to make a match of three or more.","shift-in-maze":"Race three elves: shift the maze, move along connected paths and collect your Christmas treasures.","ice-links":"Match the numbers and join ALL islands into one network. Green islands alone are not enough!","christmas-village-hunt":"Recover the stolen presents in four minutes, deliver 12 to Santa’s sleigh, and bank points early. Protect your three hearts; cottages are optional bonuses.","word-salad":"Trace through neighbouring letters to find the hidden words.","fourfold":"Unlock the words, then find four groups of four."};
const entryGoals={"jigsaw":"Practise to find your best score, then complete just one puzzle in your Event Attempt. Have fun!","tiny-ski-run":"How far can you ski before your first wipeout?","workshop-watch":"Protect the presents across three tracks and nine waves. Waves begin automatically after a preparation countdown.","block-breaker":"Break as many ice blocks as possible without losing all your lives.","santa-invaders":"Defeat as many waves of invaders as possible before they reach the ice line.","festive-blocks":"Clear as many rows and columns as possible before you run out of space.","santa-letter-sort":"Sort as many letters correctly as possible before the game ends.","christmas-dash":"Run as far as you can without crashing and collect as many presents as possible.","north-pole-pizzeria":"Earn the most points in three minutes by serving as many accurately made cookies as possible.","snowy-crossing":"Travel as far as you can before the snowstorm or obstacles catch you. Collect presents for bonus points.","present-stack":"Clear as many complete rows as possible before the stack fills up or you lose all three hearts.","chimney-drop-in":"Score points for every metre descended, pickups and collection combos. Your run ends when all three hearts are lost.","santas-sorting-shift":"Sort as many parcels as possible in two minutes. The belt speeds up every 10 seconds; each miss or wrong bin costs a heart.","snow-shoveller":"Clear as much snow as possible, as quickly as possible. Rescue helpers and finish whenever you choose.","snowball-knockdown":"Keep clearing increasingly difficult rounds. Earn points for every fallen can, cleared rounds and unused snowballs on successful rounds.","santas-arrow-escape":"Complete all three puzzles at your own pace. Faster, more accurate runs earn higher scores.","christmas-potion-sort":"Earn 100 points per completed syrup bottle, 500 per finished order and 10 per unused move on each finished order. Keep going until you run out of moves.","gift-bubble-shooter":"Score as many points as possible across three stages before the snow line or shot limit ends your run.","snowy-sweets":"In 24 moves, match the pictured sweet to collect it, clear sweets on frozen tiles to break ice, or reach the target score. Complete your challenge for 1,000 bonus points.","shift-in-maze":"Collect all your assigned treasures, then return to your starting corner before the other elves. You have one minute per turn.","ice-links":"Complete five puzzles. Every island must be part of ONE connected network, even when all islands are green.","christmas-village-hunt":"Your goal: fill the sleigh with 12 presents within four minutes. Delivery time, optional cottages, remaining hearts and difficulty affect your final score. Return often, protect your hearts and finish the mission!","word-salad":"Find every hidden word as quickly as possible. Harder puzzles earn more points, and hints reduce your score.","fourfold":"Unlock the hidden words and complete all four groups of four."};
let entryJudge=null,entryStep=0;
async function guidedStep(data){
 const stage=$("demoCaptionArea"),fallback=$("demoCaptionFallback");
 const token=demoSerial,step=++entryStep;
 fallback.textContent=data.text;
 if(!window.ElfJudges){fallback.hidden=false;return;}
 if(!entryJudge)entryJudge=ElfJudges.create(stage,{mode:"inline"});
 const judge=data.judge==="cal"||data.judge==="ad"?data.judge:state.selected.day%2?"cal":"ad";
 // The judge may change for a specific instruction, but never their side.
 const ok=await entryJudge.show({judge,side:judge==="cal"?"left":"right",text:data.text});
 if(token!==demoSerial||step!==entryStep)return;
 fallback.hidden=!!ok;
}
function updateEntryJudge(){
 if(!state.selected)return;
 const g=state.selected.game;
 void guidedStep({text:demoCaptions[g.key]||g.desc});
}
function resetEntryJudge(){entryStep++;entryJudge?.hide();$("demoCaptionFallback").hidden=true;$("eventDescription").hidden=true;}
const introLines=[
  [
    "cal",
    "left",
    "Hello!\nI'm Callie Ender, but everyone calls me Cal.\n\nWelcome to the Elflympics!"
  ],
  [
    "ad",
    "right",
    "And I'm Adam Venting.\nCall me Ad!\n\nCal and I will be your judges throughout the championship."
  ],
  [
    "cal",
    "left",
    "Your Home tab is the Clubhouse. See today's featured event, its leaderboard and the overall championship standings.",
    "home"
  ],
  [
    "ad",
    "right",
    "Head to Events to discover a new event every day from 1 December. Once unlocked, it stays open until Christmas Eve.",
    "events"
  ],
  [
    "cal",
    "left",
    "Every event has a How to Play guide. Use the arrows at the top to move through the demonstrations at your own pace.",
    "guide"
  ],
  [
    "ad",
    "right",
    "Choose the blue Practice button for unlimited practice, or the gold Event Attempt button to compete. Practice scores don't count.",
    "practice"
  ],
  [
    "cal",
    "left",
    "You get one official attempt at each unlocked event per day. Starting it uses that day's attempt, even if you leave early."
  ],
  [
    "ad",
    "right",
    "Come back tomorrow for another official go. Your latest result replaces your previous one, even if it's not as good.\n\nTake care — a poorer result could reduce your overall championship points."
  ],
  [
    "cal",
    "left",
    "Your event ranking earns championship points. With 24 events, there's lots to play for!"
  ],
  [
    "cal",
    "left",
    "Visit Standings for the full championship table, individual event leaderboards and our celebrating top three on the podium.",
    "standings"
  ],
  [
    "ad",
    "right",
    "In Profile, change your competitor name or choose Edit My Elf to customise your very own elf!",
    "profile"
  ],
  [
    "cal",
    "left",
    "Fancy joining a team? In Edit My Elf, choose Backdrop, then Team Flag. Create one or fly a flag shared by another competitor.",
    "team"
  ],
  [
    "ad",
    "right",
    "Playing with family? In Profile, use Family Clubhouse to manage competitors and switch between their separate profiles and scores.",
    "family"
  ],
  [
    "cal",
    "left",
    "Your account saves your progress. Sign in on another device to keep playing. You can also add Elflympics to your phone's home screen, where supported.",
    "install"
  ],
  [
    "ad",
    "right",
    "Turn Notifications on from your Profile and allow permission for daily event news and evening reminders. On iPhone, add Elflympics to your Home Screen first.",
    "notifications"
  ],
  [
    "cal",
    "left",
    "Need a reminder? Use How it works to see us again, or open Settings during an event for sound and the How to Play guide.",
    "help"
  ],
  [
    "cal",
    "left",
    "Good luck, Elflympian! Let's get those games started!"
  ]
];
const welcomeDialog=$("judgeIntroDialog"),welcomeStage=$("welcomeStage"),introStage=$("introStage");
welcomeDialog.addEventListener("close",()=>{window.ElfIntroVisual?.clear();$("introFeatureCard").replaceChildren();});
const introCompleteKey="elflympics-intro-complete-2026-v2";
let introPage=0,introReplay=false,pendingAuthEvent=null;
const accountIntroField="elflympics_intro_completed_2026";
const newcomerIntroField="elfington_intro_completed_newcomer";
let freshWelcomeOwner=null;
const welcomeSeenKey="elflympics-welcome-seen-2026";
let introSaving=false;
function introCompleteFor(user){return user?.user_metadata?.[accountIntroField]===true;}
function isNewWorldResident(user){const joined=Date.parse(user?.created_at||"");return Number.isFinite(joined)&&joined>=finalEventCutoff;}
function newcomerNeedsTour(user){return elfingtonWorldActive()&&user?.user_metadata?.[newcomerIntroField]!==true&&(!introCompleteFor(user)||isNewWorldResident(user));}
function paintWorldWelcome(){
 if(!elfingtonWorldActive())return;
 welcomeStage.classList.add("elfington-welcome");
 const crest=welcomeStage.querySelector(".welcome-crest");crest.src="./assets/elfington/wordmark.svg";crest.alt="Elfington";
 welcomeStage.querySelector(".welcome-heading p").textContent="Your village, your adventure";
 $("welcomeTitle").innerHTML="Welcome to <strong>Elfington</strong>";
 welcomeStage.querySelector(".welcome-judges").innerHTML='<figure><img src="./assets/elfington/mayor-may-aura-idle.svg" alt="May Aura the Mayor"><figcaption>May Aura the Mayor</figcaption></figure>';
 welcomeStage.querySelector(".welcome-speech p").textContent="Come and make yourself at home! Play games, visit neighbours and enjoy everything our village has to offer.";
 $("welcomeEnter").textContent="Create an account →";
 if(!$("welcomeSignIn")){const sign=document.createElement("button");sign.type="button";sign.id="welcomeSignIn";sign.textContent="Already have an account? Sign in";sign.onclick=()=>{try{localStorage.setItem(welcomeSeenKey,"1");}catch{}welcomeDialog.close();openAuth("login")};$("welcomeEnter").after(sign);}
}
function showWelcomeOrSignIn(){
 if(workshop||state.session||document.querySelector("dialog[open]"))return;
 let seen=false;try{seen=localStorage.getItem(welcomeSeenKey)==="1";}catch(e){}
 if(authLinkError){openAuth("login");authStatus(authLinkError,true);return;}
 if(restoreAuthDraft())return;
 if(seen){openAuth("login");return;}
 introReplay=false;setIntroStage(false);paintWorldWelcome();welcomeDialog.showModal();
}

let moderationOwner=null,moderationState=null,moderationRequest=null,moderationPollAt=0,moderationReloading=false;
function moderationLocked(){return !!(moderationState&&moderationState.status!=="active");}
function freezeForModeration(){
 window.ElfNotifications?.setAccount(null);
 const r=state.race,frame=$("raceFrame");
 if(r){
  // Stop all race completion handlers before pausing the visible game.
  state.race=null;
  let paused=false;
  try{
   const doc=frame.contentDocument,adapter=raceSettingsAdapters[r.game.key];
   if(doc&&adapter?.[0]&&$("raceLoading").hidden){
    if(!nativeSettingsVisible(doc,adapter[3]))doc.querySelector(adapter[0])?.click();
    paused=nativeSettingsVisible(doc,adapter[3]);
    if(paused&&(adapter[3]==="#overlay"||adapter[3]==="#dialog"))paused=/\bresume\b/i.test(doc.querySelector(adapter[1])?.textContent||"");
   }
  }catch{}
  frame.style.pointerEvents="none";
  if(!paused){try{frame.src="about:blank";$("raceDialog").close();}catch{}show("home");}
 }
 // A modal makes the entire underlying document inert. Close secondary dialogs
 // so a help or account dialog cannot subsequently appear above the notice.
 for(const d of document.querySelectorAll("dialog[open]"))if(d.id!=="elfModerationNotice"&&d.id!=="raceDialog")try{d.close();}catch{}
}

let messageOwner=null,messageQueue=[],shownMessage=null,messageAckBusy=false,messageGeneration=0,januaryPreviewOwner=null;
// Workshop-only, authenticated competitor ID from its isolated profile record.
// This is not an authorization to access data or send notifications.
const JANUARY_WELCOME_TESTER="f19ae133-3e32-4da0-ac5b-78f0bba0ecff";
function canPreviewJanuaryWelcome(){
 const owner=state.session?.user?.id;
 return !workshop&&isolatedFinalPreview&&conf.isolated===true&&owner===JANUARY_WELCOME_TESTER&&state.profile?.id===owner&&winterCurrent(owner)&&!!window.ElfJanuaryWelcome;
}
function canPreviewSeason(){
 const owner=state.session?.user?.id;
 return !workshop&&isolatedFinalPreview&&!!window.ElfSeasonPreview&&!!window.ElfSeasonCalendar?.canPreview({origin:location.origin,config:conf,owner,profileId:state.profile?.id,current:winterCurrent(owner)});
}
function mountSeasonPreview(host){
 if(!host||!canPreviewSeason())return;
 const button=document.createElement("button");button.type="button";button.id="seasonPreviewButton";button.className="secondary profile-action profile-tile";button.textContent="Preview a month";
 button.onclick=()=>{
  if(!canPreviewSeason()||state.view!=="profile"||messageAckBusy||shownMessage||document.hidden||state.race||officialStartBusy||pendingOfficialSaves||document.querySelector("dialog[open]"))return;
  window.ElfSeasonPreview.open(state.session.user.id,()=>canPreviewSeason(),openJanuaryWelcomePreview,()=>{show("village");window.ElfVillageWorldBrand?.();});
 };
 const january=host.querySelector("#januaryWelcomePreview"),settings=host.querySelector("#profileSettingsToggle");
 if(january)january.after(button);else if(settings)settings.before(button);else host.append(button);
 applyProfileTileColours(host);
}
function mountJanuaryWelcomePreview(host){
 if(!host||!canPreviewJanuaryWelcome())return;
 const button=document.createElement("button");button.type="button";button.id="januaryWelcomePreview";button.className="secondary profile-action profile-tile";button.textContent="Preview January Welcome";button.onclick=openJanuaryWelcomePreview;
 const settings=host.querySelector("#profileSettingsToggle");if(settings)settings.before(button);else host.append(button);
 applyProfileTileColours(host);
}
function openJanuaryWelcomePreview(){
 if(!canPreviewJanuaryWelcome()||state.view!=="profile"||messageAckBusy||shownMessage||document.hidden||state.race||officialStartBusy||pendingOfficialSaves||document.querySelector("dialog[open]"))return;
 const d=$("competitorMessageDialog"),message=window.ElfJanuaryWelcome.message();
 window.ElfFinaleAnnouncement?.reset(d);window.ElfJanuaryWelcome.reset(d);
 $("competitorMessageTitle").textContent=message.title;$("competitorMessageBody").textContent=message.body;$("competitorMessageStatus").textContent="";$("competitorMessageAck").disabled=false;
 if(!window.ElfJanuaryWelcome.open(d,message))return;
 januaryPreviewOwner=state.session.user.id;d.showModal();
}
function clearCompetitorMessages(){
 window.ElfSeasonPreview?.clear();
 messageGeneration++;messageOwner=null;messageQueue=[];shownMessage=null;messageAckBusy=false;januaryPreviewOwner=null;
 const d=$("competitorMessageDialog");if(d.open)d.close();window.ElfJanuaryWelcome?.reset(d);window.ElfFinaleAnnouncement?.reset(d);
 $("competitorMessageTitle").textContent="";$("competitorMessageBody").textContent="";$("competitorMessageStatus").textContent="";$("competitorMessageAck").disabled=false;
}
function syncCompetitorMessages(owner,rows){
 if(workshop||owner!==state.session?.user?.id)return;
 if(messageOwner!==owner){clearCompetitorMessages();messageOwner=owner;}
 if(!Array.isArray(rows))return;
 messageQueue=rows.filter(x=>x&&typeof x.id==="string"&&typeof x.title==="string"&&typeof x.body==="string");
 if(shownMessage&&!messageAckBusy&&!window.ElfJanuaryWelcome?.isMessage(shownMessage)&&!messageQueue.some(x=>x.id===shownMessage.id)){
  shownMessage=null;$("competitorMessageDialog").close();
 }
 showNextCompetitorMessage();
}
function januaryWelcomePending(owner){
 const now=Date.now();
 const released=window.ElfSeasonCalendar?.liveAt(now)?.key==="2027-01"||isolatedFinalPreview;
 if(state.session?.user?.user_metadata?.[newcomerIntroField]===true||newcomerNeedsTour(state.session?.user))return false;
 if(isolatedFinalPreview&&owner===JANUARY_WELCOME_TESTER&&state.profile?.id===owner)return false;
 return released&&expandedFeatures&&elfingtonWorldActive()&&winterCurrent(owner)&&introCompleteFor(state.session?.user)&&updateSafe()&&window.ElfJanuaryWelcome&&!window.ElfJanuaryWelcome.seen(owner);
}
function showNextCompetitorMessage(){
 if(workshop||document.hidden||!messageOwner||messageOwner!==state.session?.user?.id||familyAuthPending||familyBusyFlag||moderationLocked()||state.race||officialStartBusy||pendingOfficialSaves||shownMessage||messageAckBusy||document.querySelector("dialog[open]"))return;
 // Real organiser messages always have priority; the release notice is a
 // one-time local acknowledgement, never a synthetic server message.
 const m=messageQueue[0]||(januaryWelcomePending(messageOwner)?window.ElfJanuaryWelcome.message():null);
 if(!m)return;shownMessage=m;
 $("competitorMessageTitle").textContent=m.title;$("competitorMessageBody").textContent=m.body;$("competitorMessageStatus").textContent="";
 $("competitorMessageAck").disabled=false;window.ElfFinaleAnnouncement?.open($("competitorMessageDialog"),m);window.ElfJanuaryWelcome?.open($("competitorMessageDialog"),m);$("competitorMessageDialog").showModal();
}
$("competitorMessageDialog").addEventListener("cancel",e=>e.preventDefault());
$("competitorMessageDialog").addEventListener("close",()=>{if(! $("competitorMessageDialog").open){januaryPreviewOwner=null;freshWelcomeOwner=null;window.ElfJanuaryWelcome?.reset($("competitorMessageDialog"));window.ElfFinaleAnnouncement?.reset($("competitorMessageDialog"));$("competitorMessageTitle").textContent="";$("competitorMessageBody").textContent="";$("competitorMessageStatus").textContent="";shownMessage=null;}});
$("competitorMessageAck").onclick=async()=>{
 if(freshWelcomeOwner){
  if(introSaving)return;const owner=freshWelcomeOwner;
  if(owner!==state.session?.user?.id||moderationLocked()){$("competitorMessageDialog").close();return;}
  if(window.ElfJanuaryWelcome.advance($("competitorMessageDialog")))return;
  introSaving=true;const ack=$("competitorMessageAck");ack.disabled=true;$("competitorMessageStatus").textContent="Saving…";
  try{await saveAccountIntro(true);if(owner!==state.session?.user?.id)return;window.ElfJanuaryWelcome.acknowledge(owner);$("competitorMessageDialog").close();show("home");}
  catch(e){$("competitorMessageStatus").textContent="Could not save your introduction. Please try again.";ack.textContent="Try again";}
  finally{introSaving=false;ack.disabled=false;}
  return;
 }
 if(januaryPreviewOwner){
  if(!canPreviewJanuaryWelcome()||januaryPreviewOwner!==state.session?.user?.id){januaryPreviewOwner=null;$("competitorMessageDialog").close();return;}
  if(window.ElfJanuaryWelcome.advance($("competitorMessageDialog")))return;
  januaryPreviewOwner=null;$("competitorMessageDialog").close();return;
 }
 if(messageAckBusy||!shownMessage||messageOwner!==state.session?.user?.id||moderationLocked())return;
 if(window.ElfFinaleAnnouncement?.advance($("competitorMessageDialog")))return;
 if(window.ElfJanuaryWelcome?.isMessage(shownMessage)){
  if(window.ElfJanuaryWelcome.advance($("competitorMessageDialog")))return;
  window.ElfJanuaryWelcome.acknowledge(messageOwner);shownMessage=null;$("competitorMessageDialog").close();return;
 }
 const id=shownMessage.id,owner=messageOwner,generation=messageGeneration;
 messageAckBusy=true;$("competitorMessageAck").disabled=true;$("competitorMessageStatus").textContent="Saving…";
 try{
  const ok=await rpc("elf_ack_competitor_message",{p_id:id});
  if(generation!==messageGeneration||owner!==state.session?.user?.id)return;
  // False means the organiser withdrew the message before acknowledgement.
  if(ok!==true&&ok!==false)throw Error("Unable to confirm message");
  messageQueue=messageQueue.filter(x=>x.id!==id);shownMessage=null;$("competitorMessageDialog").close();
  // The next existing account poll displays any remaining queued notices.
 }catch(e){if(generation===messageGeneration&&owner===state.session?.user?.id)$("competitorMessageStatus").textContent="Unable to confirm. Please try again.";}
 finally{if(generation===messageGeneration){messageAckBusy=false;$("competitorMessageAck").disabled=false;}}
};

function applyModeration(owner,data){
 if(state.session?.user?.id!==owner)return false;
 const old=moderationState,wasLocked=moderationLocked();
 moderationOwner=owner;moderationState=data;
 if(data.status==="active"){
  if(wasLocked&&!moderationReloading){moderationReloading=true;window.ElfModerationNotice.clear();location.reload();return false;}
  syncCompetitorMessages(owner,data.messages);return true;
 }
 clearCompetitorMessages();if(!wasLocked)freezeForModeration();
 if(!wasLocked||old?.revision!==data.revision||old?.status!==data.status||old?.message!==data.message||old?.until!==data.until)window.ElfModerationNotice.show(data);
 return false;
}
async function checkModeration(force=false){
 if(workshop)return !moderationLocked();
 const owner=state.session?.user?.id;if(!owner)return false;
 if(moderationRequest?.owner===owner)return moderationRequest.promise;
 if(!force&&moderationOwner===owner&&Date.now()-moderationPollAt<5000)return !moderationLocked();
 const promise=(async()=>{
  try{
   const data=await rpc("elf_my_moderation",{});
   if(!data||!["active","suspended","banned","disqualified","removed"].includes(data.status))throw Error("Account status unavailable");
   if(state.session?.user?.id!==owner)return false;
   moderationPollAt=Date.now();return applyModeration(owner,data);
  }catch(_){return false;}
 })();
 moderationRequest={owner,promise};
 try{return await promise;}finally{if(moderationRequest?.promise===promise)moderationRequest=null;}
}
function moderationPreview(){
 if(!workshop)return false;
 const status=new URLSearchParams(location.search).get("moderationPreview");
 if(!window.ElfModerationNotice?.states[status])return false;
 const showPreview=data=>{
  if(!window.ElfModerationNotice.states[data.status])return;
  moderationState={status:data.status,message:String(data.message||"").slice(0,1000),until:data.until||null,revision:0};
  window.ElfModerationNotice.show(moderationState);
 };
 show("home");
 showPreview({status,until:status==="suspended"?new Date(Date.now()+86400000).toISOString():null});
 window.addEventListener("message",e=>{
  if(e.source!==parent||!["https://advent2026.chipinworks.co.uk","https://elflympics-workshop-2026.pages.dev"].includes(e.origin)||e.data?.type!=="elf-moderation-preview")return;
  showPreview(e.data);
 });
 return true;
}
function installModerationChecks(){
 if(workshop)return;
 const poll=()=>{if(!document.hidden&&state.session?.user?.id&&!familyAuthPending)void checkModeration(true);};
 setInterval(poll,10000);window.addEventListener("focus",poll);window.addEventListener("online",poll);document.addEventListener("visibilitychange",poll);
}

async function routeSignedIn(pending=null){
 if(!state.session?.user?.id)return;
 if(moderationLocked())return;
 if(state.session.user.app_metadata?.elf_force_password_change===true){openForcedPasswordChange();return;}
 if(await familyRouteAuth())return;
 if(!workshop&&!(await checkModeration(true))){if(!moderationLocked())throw Error("Could not check your account status. Please retry.");return;}
 if($("accountReconnectDialog").open)$("accountReconnectDialog").close();
 const notificationOwner=state.session?.user?.id;
 window.ElfNotifications?.setAccount(async()=>{if(!notificationOwner||familyAuthPending||state.session?.user?.id!==notificationOwner)return null;await ensureSession();return state.session?.user?.id===notificationOwner&&!familyAuthPending?state.session.access_token:null;});
 updateAuthUI();void loadPlayer();
 clearAuthDraft();if($("authDialog").open)$("authDialog").close();
 if(welcomeDialog.open)welcomeDialog.close();
 if(newcomerNeedsTour(state.session.user)){show("home");if(openFreshElfingtonWelcome())return;}
 if(!introCompleteFor(state.session.user)){show("home");openJudgeIntro(false);return;}
 if(pending)openEvent(pending.game,pending.day);else show("home");
 showNextCompetitorMessage();
}
function openFreshElfingtonWelcome(){
 const owner=state.session?.user?.id,d=$("competitorMessageDialog");
 if(!owner||!window.ElfJanuaryWelcome?.freshMessage||d.open)return false;
 freshWelcomeOwner=owner;shownMessage=null;
 $("competitorMessageStatus").textContent="";$("competitorMessageAck").disabled=false;
 if(!window.ElfJanuaryWelcome.open(d,window.ElfJanuaryWelcome.freshMessage())){freshWelcomeOwner=null;return false;}
 d.showModal();return true;
}
async function saveAccountIntro(newcomer=false){
 await ensureSession();
 const id=state.session?.user?.id;
 if(!id)throw Error("Sign in again to finish your introduction.");
 const response=await fetch(base+"/auth/v1/user",{method:"PUT",headers:{"apikey":conf.publishableKey,"Authorization":"Bearer "+state.session.access_token,"Content-Type":"application/json"},body:JSON.stringify({data:{[accountIntroField]:true,...(newcomer?{[newcomerIntroField]:true}:{})}})});
 const user=await response.json().catch(()=>({}));
 if(!response.ok||user.id!==id||!introCompleteFor(user)||(newcomer&&user.user_metadata?.[newcomerIntroField]!==true)||state.session?.user?.id!==id)throw Error("Could not save your introduction. Please try again.");
 state.session.user=user;storageSet(state.session);
}

function setIntroStage(slides){
 welcomeStage.hidden=slides;introStage.hidden=!slides;
 welcomeDialog.setAttribute("aria-labelledby",slides?"introJudgeName":"welcomeTitle");
}
function showIntroPage(){
 const active=villageReleaseTour?.slides||releaseIntro?.slides||creatorIntroSlides||introLines;
 const [judge,side,copy,visual]=active[introPage];
 const withVisual=!!visual;
 $("introOpeningBrand").hidden=introPage!==0;
 introStage.dataset.tutorial="false";introStage.dataset.longSpeech=String(!releaseIntro&&(introPage===0||introPage===1||introPage===7));
 introStage.dataset.releaseAnnouncement=String(!!releaseIntro||!!villageReleaseTour);introStage.dataset.releaseOpening=String((!!releaseIntro||!!villageReleaseTour)&&introPage===0);introStage.dataset.villageRelease=String(!!villageReleaseTour);
 const dualAwards=!!releaseIntro&&visual==="releaseawards";introStage.dataset.dualAwards=String(dualAwards);$("introAwardReply").hidden=!dualAwards;
 $("introTutorialArt").hidden=true;$("introTutorialAd").hidden=true;$("introJudgeArt").hidden=withVisual;$("introFeatureVisual").hidden=!withVisual;
 const name=judge==="cal"?"Callie “Cal” Ender":"Adam “Ad” Venting";
 const art=$("introJudgeArt");
 art.src="./assets/elflympics-ui/judges/"+judge+"-full-"+(side==="left"?"right":"left")+".png";
 art.alt=name;introStage.dataset.side=side;
 if(withVisual){const featureJudge=$("introFeatureJudge");featureJudge.src=art.src;featureJudge.alt=name;window.ElfIntroVisual.render($("introFeatureCard"),visual,{tile:(day,leaderboard=false)=>makeCalendarTile(day,games[day-1],day===1,leaderboard),cookieName:games[0].name,cookieGlyph:eventGlyph(1),homeEvent:host=>renderClubhouseEventTile(host,1,games[0].desc,true,"Play today\'s event"),portrait:()=>portraitMarkup(null),snowGift:()=>snowGiftMarkup({kind:"daily",streak:3,amount:3}),profile:()=>competitorCardMarkup("intro-player","Player",null,false,true,null),family:()=>familyControlsMarkup(true)});}else{window.ElfIntroVisual.clear();$("introFeatureCard").replaceChildren();}
 $("introJudgeName").textContent="– "+(judge==="cal"?"Cal":"Ad");$("introJudgeSpeech").textContent="“"+copy+"”";
 if(releaseIntro&&visual==="releasefaq"){const label="‘How it works’",pos=copy.indexOf(label);if(pos>=0){const strong=document.createElement("strong");strong.className="intro-button-reference";strong.textContent=label;$("introJudgeSpeech").replaceChildren(document.createTextNode("“"+copy.slice(0,pos)),strong,document.createTextNode(copy.slice(pos+label.length)+"”"));}}
 $("judgeIntroNext").textContent=villageReleaseTour?(introPage===active.length-1?(villageReleaseTour.phase==="news"?"Show me around →":"Let’s explore!"):"Next →"):releaseIntro?(introPage===active.length-1?"Update app":"Next →"):introPage===active.length-1?(creatorIntroSlides?(creatorIntroLaunch?"Start walkthrough →":"Done"):"Let the games begin!"):"Next →";
 const updateTitle=$("villageUpdateTitle");if(updateTitle){updateTitle.hidden=!villageReleaseTour;updateTitle.textContent=villageReleaseTour?.phase==="news"?"NEWS FROM THE NORTH POLE":"EXPLORE YOUR NEW VILLAGE";}
 const back=$("judgeIntroBack");
 back.hidden=villageReleaseTour?introPage===0:!!releaseIntro||creatorIntroLaunch||(introPage===0&&!introReplay);
 back.textContent=introPage===0?(creatorIntroSlides?"How it works":"Clubhouse"):"← Back";
}
function openJudgeIntro(replay=false){
 if(!replay&&state.session?.user?.id&&newcomerNeedsTour(state.session.user)&&openFreshElfingtonWelcome())return;
 if(!workshop&&!state.session?.user?.id){if(welcomeDialog.open)welcomeDialog.close();if(!restoreAuthDraft())openAuth("login");return;}
 releaseIntro=null;creatorIntroSlides=null;creatorIntroLaunch=false;introReplay=replay;introPage=0;setIntroStage(true);showIntroPage();
 if(!welcomeDialog.open)welcomeDialog.showModal();
 $("judgeIntroNext").focus({preventScroll:true});
}
$("welcomeEnter").onclick=()=>{
 if(workshop){openJudgeIntro(false);return;}
 try{localStorage.setItem(welcomeSeenKey,"1");}catch(e){}
 welcomeDialog.close();openAuth("register");
};
$("judgeIntroNext").onclick=async()=>{
 if(introSaving)return;
 if(villageReleaseTour){if(!villageReleaseTour.preview&&(state.session?.user?.id!==villageReleaseTour.owner||moderationLocked())){villageReleaseTour=null;welcomeDialog.close();return;}if(introPage<villageReleaseTour.slides.length-1){introPage++;showIntroPage();}else if(villageReleaseTour.phase==="news"){villageReleaseTour.phase="tour";villageReleaseTour.slides=villageTourSlides();introPage=0;showIntroPage();}else finishVillageReleaseTour();return;}
 if(releaseIntro&&(state.session?.user?.id!==releaseIntro.owner||moderationLocked())){releaseIntro=null;window.ElfIntroVisual.clear();welcomeDialog.close();return;}
 if(introPage!==(releaseIntro?.slides||creatorIntroSlides||introLines).length-1){introPage++;showIntroPage();return;}
 if(releaseIntro){void finishReleaseAnnouncement();return;}
 if(creatorIntroSlides){const launch=creatorIntroLaunch;creatorIntroSlides=null;creatorIntroLaunch=false;welcomeDialog.close();if(launch)startCreatorTour();else if(snowPreviewEnabled())openCreatorHelp();return;}
 if(workshop){try{localStorage.setItem(introCompleteKey,"1");}catch(e){}}
 else if(state.session?.user?.id&&!introCompleteFor(state.session.user)){
  introSaving=true;const next=$("judgeIntroNext"),back=$("judgeIntroBack");
  next.disabled=true;back.disabled=true;next.textContent="Saving…";
  try{await saveAccountIntro();}
  catch(e){next.textContent="Try again";$("introJudgeSpeech").textContent="“We couldn't save your progress. Please try again.”";return;}
  finally{introSaving=false;next.disabled=false;back.disabled=false;}
 }
 welcomeDialog.close();show("home");
};
introStage.addEventListener("click",e=>{if(!releaseIntro||introPage>=releaseIntro.slides.length-1||e.target.closest("button,a,input,select,textarea"))return; e.preventDefault();$("judgeIntroNext").click();});
$("judgeIntroBack").onclick=()=>{
 if(introSaving)return;
 if(villageReleaseTour){if(introPage>0){introPage--;showIntroPage();}return;}
 if(releaseIntro)return;
 if(introPage>0){introPage--;showIntroPage();}
 else if(introReplay){creatorIntroSlides=null;creatorIntroLaunch=false;welcomeDialog.close();}
};
welcomeDialog.addEventListener("cancel",e=>{if(villageReleaseTour){e.preventDefault();return;}if(releaseIntro){e.preventDefault();return;}if(!introReplay||introSaving||creatorIntroLaunch)e.preventDefault();else{creatorIntroSlides=null;creatorIntroLaunch=false;}});
welcomeDialog.addEventListener("close",()=>{if(welcomeDialog.open)return;if(villageReleaseTour){villageReleaseTour=null;introStage.dataset.villageRelease="false";introStage.dataset.releaseAnnouncement="false";$("villageUpdateTitle").hidden=true;}if(releaseIntro){releaseIntro=null;window.ElfIntroVisual.clear();introStage.dataset.releaseAnnouncement="false";}});



/* Creator-only review: FAQ and a replayable coach-mark tour of the live shell.
   No onboarding metadata, account settings, official attempts or snowballs are changed. */
let creatorIntroSlides=null,creatorIntroLaunch=false,creatorTour=null,releaseIntro=null,villageReleaseTour=null;
function creatorHelpSlides(slides,launch=false){
 if(!snowPreviewEnabled())return;
 creatorIntroSlides=slides;creatorIntroLaunch=launch;introReplay=true;introPage=0;setIntroStage(true);showIntroPage();
 if(!welcomeDialog.open)welcomeDialog.showModal();
 $("judgeIntroNext").focus({preventScroll:true});
}
function creatorHelpSlide(judge,copy,visual){return [judge,judge==="cal"?"left":"right",copy,visual];}
function openCreatorHelp(){
 if(!snowPreviewEnabled())return;
 let page=$("helpView");
 if(!page){
  page=document.createElement("section");page.className="view";page.id="helpView";page.hidden=true;
  page.innerHTML='<div class="page-banner"><span class="kicker">YOUR ELFLYMPICS</span><h1>How it works</h1></div><div class="wrap content"><button type="button" class="secondary full" id="creatorHelpBack" style="margin-bottom:12px">Return to Profile</button><section class="profile-card"><div class="competitor-actions" id="creatorHelpTopics"></div></section></div>';
  document.querySelector(".app-shell main").append(page);
  $("creatorHelpBack").onclick=()=>show("profile");
 }
 const slide=creatorHelpSlide;let topics=[
 ["Introduction to the app",()=>creatorHelpSlides(introLines.slice(0,2),true)],
 ["How do I find my way around?",[introLines[2],introLines[3],introLines[9],introLines[10]]],
 ["How do I practise an event?",[introLines[3],introLines[4],introLines[5]]],
 ["How do official event attempts work?",[introLines[5],introLines[6],introLines[7]]],
 ["How are championship points calculated?",[introLines[8],slide("ad","First place earns 100 points and an untied last place earns one. Ties share points. Missing or unfinished results earn zero. Points change as new results arrive."),introLines[9]]],
 ["How do I see the podium and leaderboards?",[introLines[9],slide("ad","Choose an unlocked event under Event leaderboards to see its individual results.","standings")]],
 ["How do I earn Personal Awards?",[slide("cal","Think you can collect them all? Open Personal Awards in Standings or Profile to discover 53 festive badges. Tap any badge to reveal your next challenge!","releaseawardlocation"),slide("ad","Dress up your elf, master your favourite games, climb the leaderboards or start a snowball fight. Even coming back every day can earn you a badge. See how many you can collect before Christmas!"),slide("cal","Look out for a little celebration when you unlock one! Each new badge lights up, flies into Standings and stays in your collection for good. Can you become an Unstoppable Elf?")]],
 ["How do I change my competitor name?",[introLines[10],slide("cal","In Profile, open Settings, tap Change Name, enter your new name and save it.","profile")]],
 ["How do I update my elf avatar?",[introLines[10],slide("cal","Tap Edit My Elf. Choose Face, Hair, Body, Clothing, Accessories or Backdrop, then choose your options. Tap Save to keep your changes.","profile")]],
 ["How do I create or join a team?",[introLines[11],slide("ad","Use Backdrop → Team Flag. Create your own flag or enter a shared team's code.","team")]],
 ["How do I switch family competitors?",[introLines[12],slide("cal","Choose Switch Competitor in Family Clubhouse. Each competitor has their own elf and scores.","family")]],
 ["How do I install the app on my Home Screen?",()=>{if(!snowPreviewEnabled())return;const d=$("elfInstallDialog");$("elfInstallFrame").src=elfingtonWorldActive()?"./install-guide-elfington.html?embedded=1&v=1":"./install-guide.html?embedded=1&v=2.5";if(!d.open)d.showModal();}],
 ["How do I turn notifications on or off?",[introLines[14],slide("cal","In Profile, open Settings and use the Notifications switch at any time.","notifications")]],
 ["How do I throw snowballs?",[slide("ad",expandedFeatures?(ticketsActive()?"Visit Players’ Accommodation and choose a competitor’s snowball arena. Buy snowballs with Tickets if you need more, then slide from a snowball to aim.":"Tap the snowball to open the Village. Visit Players’ Accommodation, choose a competitor and open their snowball arena. Slide from the snowball to aim."):"Tap the snowball at the top of the app. Choose an opponent, then slide your finger from the snowball to aim. The crosshair shows where your throw will land.","snowthrow"),slide("cal","Release to throw at the crosshair. Try to catch your opponent when they pop up from behind the snow walls. Each throw costs one snowball.","snowthrow")]],
 [ticketsActive()?"How do I earn Tickets and snowballs?":"How do I earn snowballs?",ticketsActive()?[slide("cal","Your existing village balance is now Tickets. Spend them on prizes in the General Store or Adoption Center. Play eligible Arcade games to earn Tickets."),slide("ad","Snowballs are a separate supply. Buy them with Tickets or earn them by playing the featured Game of the Week, which awards snowballs instead of Tickets.")]:[slide("cal","Every competitor starts with five snowballs. Earn five more for completing an official event and two for completing a successful practice."),slide("ad","Come back every day to unwrap your daily snowball gift! Your consecutive-day streak earns 1, 2, 3, 4 and then 5 snowballs. Keep visiting to earn five a day.")]],
 ["What happens when someone snowballs me?",[slide("cal","Snow remains on your elf wherever you are hit, including in your profile and on the championship podium."),slide("ad","The notice shows who snowballed you. Choose Wipe snow off to clear it, or Leave the evidence to keep your snow.")]],
 ["Where are event settings and instructions?",[introLines[4],introLines[15]]],
 ["How do I play on another device?",[introLines[13]]]
 ];
 if(elfingtonWorldActive()){
  const install=topics.find(([label])=>label.includes('install the app'))?.[1];
  const answers=[
   ["How do I find my way around?","Use the five bottom tabs for My Cottage, Village, Arcade, Wellness Centre and Profile. Tap the question mark for help specific to the screen you’re on."],
   ["How do I play games and earn Tickets?","Choose a machine or a table game in the Arcade. Each game has instructions and high scores. Eligible completed games award Tickets; the featured Game of the Week awards snowballs instead."],
   ["How do I choose resolutions?","In January, tap the scroll in My Cottage and choose five resolutions. Complete their activities each day to increase your Arcade Ticket multiplier until midnight UK time."],
   ["What is in the Wellness Centre?","Choose the Gym, Kitchen or Sauna, or use the reception water cooler. Willow is at the reception desk if you need assistance."],
   ["How do I buy or throw snowballs?","Tap the snowball balance in the top banner to buy them for one Ticket each, or earn them from the featured game. Visit a player’s cottage and enter their snowball arena. Hold and slide to aim, then release to throw."],
   ["How do I decorate or adopt a companion?","Tap your tree, cottage or elf in My Cottage to customise them. The General Store has clothing and decorations, and the Adoption Centre has companions."],
   ["Where are my awards?","Open Personal Awards in Profile. Tap any badge to see its requirements. The Hall of Fame in the Village holds the final 2026 competition results and ceremony."],
   ["How do I manage my account?","Open Profile and Settings for your name, password and notifications. Use Edit My Elf to customise your elf. Sign in with the same account on another device to keep your progress."],
   ["How do I switch family players?","If you use Family Clubhouse, choose Switch Competitor. Each family player keeps their own elf and progress."]
  ];
  topics=answers.map(([label,answer])=>[label,()=>{const text=document.createElement("p");text.className="entry-description";text.style.cssText="text-align:left;padding:12px;margin:4px 0 12px;line-height:1.5;background:#fffdf5;border-radius:10px;";text.textContent=answer;const active=[...$("creatorHelpTopics").querySelectorAll("button")].find(b=>b.textContent===label);$("creatorHelpTopics").querySelector(".entry-description")?.remove();active?.after(text);text.scrollIntoView({block:"nearest"});}]);
  if(install)topics.push(["How do I install the app on my Home Screen?",install]);
  page.querySelector(".kicker").textContent="YOUR ELFINGTON";
 }else page.querySelector(".kicker").textContent="YOUR ELFLYMPICS";
 const host=$("creatorHelpTopics");host.replaceChildren();
 topics.forEach(([label,action],i)=>{const button=document.createElement("button");button.type="button";button.className=(i===0?"primary":"secondary")+" full profile-action";button.textContent=label;button.onclick=typeof action==="function"?action:()=>creatorHelpSlides(action);host.append(button);});
 show("help");
}
const creatorTourStyle=`
html.creator-tour-lock,html.creator-tour-lock body{overflow:hidden!important;overscroll-behavior:none!important;scroll-behavior:auto!important}
html.creator-tour-lock .app-shell,html.creator-tour-lock .app-shell main,html.creator-tour-lock .app-shell .view,html.creator-tour-lock #eventDialog,html.creator-tour-lock #eventDialog .entry-content{overscroll-behavior:none!important;scroll-behavior:auto!important;touch-action:none!important}
html.creator-tour-lock #eventDialog iframe{pointer-events:none!important}
#creatorTourLayer{position:fixed;inset:0;z-index:2147483640;pointer-events:none;overflow:visible}
#creatorTourLayer[hidden]{display:none!important}
#creatorTourShade{position:fixed;inset:0;background:rgba(8,26,39,.58);pointer-events:none}
#creatorTourFocus{position:fixed;border-radius:10px;border:3px solid #f4cd65;box-shadow:0 0 0 150vmax rgba(8,26,39,.58),0 0 10px #f2cb59;pointer-events:none}
#creatorTourCard{position:fixed;left:50%;transform:translateX(-50%);width:min(calc(100vw - 20px),470px);box-sizing:border-box;pointer-events:auto;font:inherit;display:block;isolation:isolate;z-index:2}
#creatorTourCard[data-anchor="top"]{top:max(12px,calc(env(safe-area-inset-top,0px) + 8px));bottom:auto}
#creatorTourCard[data-anchor="bottom"]{bottom:max(12px,calc(env(safe-area-inset-bottom,0px) + 8px));top:auto}
#creatorTourSpeaker{display:flex;align-items:flex-start;gap:9px;min-width:0}
#creatorTourCard[data-judge="ad"] #creatorTourSpeaker{flex-direction:row-reverse}
#creatorTourSpeaker img{flex:0 0 82px;width:82px;height:104px;object-fit:contain;object-position:center top;filter:drop-shadow(0 3px 2px #102c4144);pointer-events:none}
#creatorTourSpeech{position:relative;flex:1;min-width:0;margin-top:7px;padding:12px 13px 8px;background:#fffdf5;color:#234c3c;border:2px solid #cba85d;border-radius:16px;box-shadow:0 4px 18px #102c414d}
#creatorTourSpeech:before,#creatorTourSpeech:after{content:"";position:absolute;top:22px;width:0;height:0;border:10px solid transparent;pointer-events:none}
#creatorTourSpeech:before{left:-21px;border-right-color:#cba85d}
#creatorTourSpeech:after{left:-18px;border-right-color:#fffdf5}
#creatorTourCard[data-judge="ad"] #creatorTourSpeech:before{left:auto;right:-21px;border-right-color:transparent;border-left-color:#cba85d}
#creatorTourCard[data-judge="ad"] #creatorTourSpeech:after{left:auto;right:-18px;border-right-color:transparent;border-left-color:#fffdf5}
#creatorTourSpeaker p{font-size:15px;line-height:1.36;margin:0;white-space:pre-line}
#creatorTourSpeaker strong{font-size:14px;display:block;color:#39715a;margin-bottom:3px}
#creatorTourActions{display:flex;align-items:center;justify-content:flex-end;margin-top:7px;gap:8px}
#creatorTourActions button{font-size:14px;min-height:36px;padding:5px 14px}
#creatorTourLayer .tour-instruction{font-size:12px;line-height:1.2;font-weight:650;margin-top:6px;color:#39715a}
#creatorTourLayer .tour-instruction:empty{display:none}
#creatorTourFocus[hidden],#creatorTourShade[hidden],#creatorTourActions[hidden],#creatorTourActions [hidden]{display:none!important}
@media(max-width:340px){#creatorTourSpeaker img{width:62px;flex-basis:62px;height:88px}#creatorTourSpeaker p{font-size:14px}#creatorTourSpeech{padding:10px}}
`;
function startCreatorTour(){
 if(!snowPreviewEnabled()||creatorTour)return;
 const owner=state.session.user.id;
 const style=document.createElement("style");style.textContent=creatorTourStyle;document.head.append(style);
 const layer=document.createElement("div");layer.id="creatorTourLayer";layer.setAttribute("aria-label","Guided app introduction");
 layer.innerHTML='<div id="creatorTourShade"></div><div id="creatorTourFocus" hidden></div><div id="creatorTourCard" role="region" aria-live="polite" data-anchor="bottom"><div id="creatorTourSpeaker"><img alt=""><div id="creatorTourSpeech"><strong></strong><p></p><div class="tour-instruction"></div><div id="creatorTourActions"><button type="button" class="primary tour-next">Next →</button></div></div></div></div>';
 document.body.append(layer);
 creatorTour={owner,layer,style,index:0,target:null,ownedEvent:false,steps:[],timer:null,advancing:false,positionFrame:0,observedTarget:null};
 document.documentElement.classList.add("creator-tour-lock");
 const t=creatorTour;
 const daySelector=()=>"#allEvents button.active-day:not(:disabled)";
 const base=(judge,copy,selector,action=false,view=null)=>({judge,copy,selector,action,view});
 t.steps=[
 base("cal","Your Home tab is your Clubhouse. See today’s featured event, its leaderboard and the overall championship standings in the Elflympics Times.","#homeView .clubhouse-today",false,"home"),
 base("ad","Tap Home whenever you want to return to the Clubhouse.",'[data-nav="home"]'),
 base("cal","This is Events. Tap it to open the event calendar.",'[data-nav="events"]',true),
 base("ad",introLines[3][2],"#allEvents",false,"events"),
 base("cal","Tap an unlocked event to see how to play.",daySelector,true),
 base("cal",introLines[4][2],"#demoNav"),
 base("ad","The Practice button lets you practise as often as you like. Practice scores do not count towards the championship.","#practiceButton"),
 base("cal",introLines[6][2],"#officialButton"),
 base("ad",introLines[7][2],"#officialButton"),
 base("cal","Return to the event calendar.","#entryBack",true),
 base("ad","Tap Standings to see how everyone is doing.",'[data-nav="standings"]',true),
 base("cal",introLines[8][2],"#championshipPodium"),
 base("ad",introLines[9][2],"#overallTable"),
 base("cal","Choose an event under Event leaderboards to see the results for that event.","#leaderboardEvents"),
 base("ad","Tap Profile to find your competitor settings.",'[data-nav="profile"]',true),
 base("cal",introLines[10][2],"#profileContent .competitor-identity"),
 base("ad","Open Settings to change your competitor name, password or notifications.","#profileSettingsToggle",true),
 base("ad","Tap Change Name to edit your competitor name.","#profileNameToggle"),
 base("cal","Edit My Elf is where you customise your character.","#editElfAvatar"),
 base("ad",introLines[11][2],"#editElfAvatar"),
 base("cal",introLines[12][2],"[data-family-controls]"),
 base("ad",introLines[13][2],"#profileInstall"),
 base("cal",introLines[14][2],"[data-push-toggle]"),
 base("ad",introLines[15][2],"#creatorHowButton"),
 base("cal",expandedFeatures?(ticketsActive()?"Tap the purple Ticket to visit the Village, redeem Tickets or buy snowballs.":"Tap the snowball to visit the Village, spend snowballs or find competitors to throw them at."):"The snowball at the top is where you can challenge other competitors to a snowball fight.","#snowballButton"),
 base("cal",introLines[16][2],null)
 ];
 const nextButton=layer.querySelector(".tour-next");
 nextButton.onclick=()=>{
  if(creatorTour!==t||t.advancing)return;
  const step=t.steps[t.index];
  if(step.action&&t.target?.isConnected&&!t.target.disabled)return;
  creatorTourAdvance(1);
 };
 // Explanations advance only with Next; action steps require the real highlighted control.
 t.onClick=e=>{
  if(creatorTour!==t)return;
  if(!snowPreviewEnabled()||state.session?.user?.id!==t.owner){finishCreatorTour(false);return;}
  const step=t.steps[t.index];
  if(!step.action){e.preventDefault();e.stopImmediatePropagation();if(!t.advancing){t.advancing=true;creatorTourAdvance(1);requestAnimationFrame(()=>{if(creatorTour===t)t.advancing=false;});}return;}
  if(t.layer.contains(e.target))return;
  if(step?.action&&t.target?.contains(e.target)){
   if(t.advancing){e.preventDefault();e.stopImmediatePropagation();return;}
   // Only the four safe navigation actions can be invoked by the tour.
   t.advancing=true;
   if(step.selector===daySelector)t.ownedEvent=true;
   setTimeout(()=>{if(creatorTour!==t)return;if(step.selector===daySelector&&state.selected&&!$("eventDialog").open)$("eventDialog").showModal();t.advancing=false;creatorTourAdvance(1);},0);
   return;
  }
  e.preventDefault();e.stopImmediatePropagation();
 };
 t.onKey=e=>{if(creatorTour!==t)return;
  const allowed=t.layer.contains(e.target)||(t.steps[t.index]?.action&&t.target?.contains(e.target));
  if(["Escape","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","PageUp","PageDown","Home","End"].includes(e.key)||(["Enter"," "].includes(e.key)&&!allowed)){e.preventDefault();e.stopImmediatePropagation();}
 };
 t.blockScroll=e=>{if(creatorTour===t&&e.cancelable)e.preventDefault();};
 t.onCancel=e=>{if(creatorTour===t){e.preventDefault();e.stopImmediatePropagation();}};
 document.addEventListener("click",t.onClick,true);document.addEventListener("keydown",t.onKey,true);document.addEventListener("cancel",t.onCancel,true);
 // Lock manual scrolling while keeping scripted scrollIntoView available.
 document.addEventListener("touchmove",t.blockScroll,{capture:true,passive:false});
 document.addEventListener("wheel",t.blockScroll,{capture:true,passive:false});
 t.reposition=()=>{if(creatorTour!==t||t.positionFrame)return;t.positionFrame=requestAnimationFrame(()=>{t.positionFrame=0;creatorTourPosition();});};
 window.addEventListener("resize",t.reposition);window.addEventListener("scroll",t.reposition,true);
 window.visualViewport?.addEventListener("resize",t.reposition);window.visualViewport?.addEventListener("scroll",t.reposition);
 if(window.ResizeObserver){t.observer=new ResizeObserver(t.reposition);t.observer.observe(document.documentElement);}
 t.timer=setInterval(()=>{if(!snowPreviewEnabled()||state.session?.user?.id!==t.owner){finishCreatorTour(false);return;}t.reposition();},180);
 show("home");creatorTourPaint();
}
function creatorTourAdvance(delta){
 const t=creatorTour;if(!t||delta!==1)return;
 const next=t.index+1;
 if(next>=t.steps.length){finishCreatorTour();return;}
 t.index=next;creatorTourPaint();
}
function creatorTourPaint(){
 const t=creatorTour;if(!t)return;const step=t.steps[t.index];
 if(step.view&&state.view!==step.view)show(step.view);
 const card=t.layer.querySelector("#creatorTourCard"),image=card.querySelector("img");
 image.src="./assets/elflympics-ui/judges/"+step.judge+"-badge-"+(step.judge==="cal"?"right":"left")+".png";image.alt=step.judge==="cal"?"Cal":"Ad";card.dataset.judge=step.judge;
 card.querySelector("strong").textContent=step.judge==="cal"?"Cal":"Ad";card.querySelector("p").textContent=step.copy;
 card.querySelector(".tour-instruction").textContent=step.action?"Tap the highlighted button to continue":"";
 card.querySelector(".tour-next").textContent=t.index===t.steps.length-1?"Finish":"Next →";
 card.querySelector("#creatorTourActions").hidden=!!step.action;
 creatorTourPosition(true);
}
function creatorTourPosition(scroll=false){
 const t=creatorTour;if(!t)return;
 const step=t.steps[t.index],selector=typeof step.selector==="function"?step.selector():step.selector;
 if(scroll&&["#profileNameToggle","[data-push-toggle]"].includes(selector)&&$("profileSettingsPanel")?.hidden)$("profileSettingsToggle")?.click();
 let target=selector?document.querySelector(selector):null;
 if(target&&(!target.getClientRects().length||target.closest("[hidden]")))target=null;
 const usable=!!target&&!target.disabled;
 if(step.action){t.layer.querySelector("#creatorTourActions").hidden=usable;t.layer.querySelector(".tour-instruction").textContent=usable?"Tap the highlighted button to continue":"This control is currently unavailable. Continue to the next step.";}
 if(t.observedTarget!==target){if(t.observedTarget)t.observer?.unobserve(t.observedTarget);if(target)t.observer?.observe(target);t.observedTarget=target;}
 t.target=target;
 const host=$("eventDialog").open?$("eventDialog"):document.body;
 if(t.layer.parentNode!==host)host.append(t.layer);
 if(scroll&&target&&!target.matches("[data-nav],#snowballButton")){
  const bounds=target.getBoundingClientRect();
  target.scrollIntoView({block:bounds.height>innerHeight*.7?"start":"center",inline:"nearest",behavior:"instant"});
 }
 const focus=t.layer.querySelector("#creatorTourFocus"),shade=t.layer.querySelector("#creatorTourShade"),card=t.layer.querySelector("#creatorTourCard");
 let rect=target?.getBoundingClientRect();
 if(rect&&rect.width&&rect.height){const left=Math.max(3,rect.left-3),top=Math.max(3,rect.top-3),right=Math.min(innerWidth-3,rect.right+3),bottom=Math.min(innerHeight-3,rect.bottom+3);if(right>left&&bottom>top){focus.hidden=false;shade.hidden=true;Object.assign(focus.style,{left:left+"px",top:top+"px",width:right-left+"px",height:bottom-top+"px"});}else rect=null;}
 if(!rect){focus.hidden=true;shade.hidden=false;}
 // Choose the speech position only when the instruction changes.
 // Scroll/resize updates the focus outline, never moves the dialogue to the other edge.
 if(scroll){
  if(target?.matches('[data-nav],#practiceButton,#officialButton,#entryBack'))card.dataset.anchor="top";
  else if(target?.matches('#snowballButton,#demoNav'))card.dataset.anchor="bottom";
  else if(rect)card.dataset.anchor=(rect.top+rect.bottom)/2>innerHeight/2?"top":"bottom";
 }

}
function finishCreatorTour(back=true){
 const t=creatorTour;if(!t)return;creatorTour=null;
 clearInterval(t.timer);document.removeEventListener("click",t.onClick,true);document.removeEventListener("keydown",t.onKey,true);document.removeEventListener("cancel",t.onCancel,true);
 window.removeEventListener("resize",t.reposition);window.removeEventListener("scroll",t.reposition,true);
 window.visualViewport?.removeEventListener("resize",t.reposition);window.visualViewport?.removeEventListener("scroll",t.reposition);
 document.removeEventListener("touchmove",t.blockScroll,true);document.removeEventListener("wheel",t.blockScroll,true);
 if(t.positionFrame)cancelAnimationFrame(t.positionFrame);t.observer?.disconnect();
 document.documentElement.classList.remove("creator-tour-lock");t.layer.remove();t.style.remove();
 if(t.ownedEvent&&$("eventDialog").open)entryBack();
 if(back&&snowPreviewEnabled())openCreatorHelp();
}

let demoTimeout=null,demoSerial=0,demoStep=0,demoTotal=0,demoManual=false,demoPending=0,demoSeed=0,demoCaption=null,demoAtGoal=false;
let demoFrame=$("demoFrame"),activeDemo=null,pendingDemo=null,openSequence=0,tokenSequence=0;
let raceHelp=null;
const warmDemos=new Map(),gameSeeds=new Map();
const navPrev=$("demoPrev"),navNext=$("demoNext"),navStatus=$("demoNav"),demoStage=$("entryDemo"),eventModal=$("eventDialog");
function seedFor(g){if(!gameSeeds.has(g.key))gameSeeds.set(g.key,Math.floor(Math.random()*2147483646)+1);return gameSeeds.get(g.key)}
function updateDemoNav(){
 const busy=!!demoPending,step=demoPending||demoStep;
 // A pending seek is a destination, not a lock: a second tap can retarget it.
 navPrev.disabled=!demoStep||step<=1;
 navNext.disabled=!demoStep||(!busy&&demoAtGoal)||(demoTotal>0&&step>=demoTotal)||(!demoTotal&&step>=demoStep+2);
 navStatus.dataset.step=String(step);navStatus.dataset.total=String(demoTotal);navStatus.dataset.pending=String(busy);navStatus.dataset.manual=String(demoManual);
 navStatus.setAttribute("aria-busy",String(busy));
}
// Stable virtual viewports sized for the full gameplay UI, not a cropped recording.
const demoDimensions=Object.freeze({"tiny-ski-run":[390,1000],"jigsaw":[340,395],"santa-letter-sort":[390,690],"chimney-drop-in":[390,620],"santas-sorting-shift":[390,620],"word-salad":[390,665],"fourfold":[390,600],"bridgebound":[390,560]});
function demoSize(g){return demoDimensions[g]||[390,540]}
// Crop only a measured, separate HUD band, never the interactive board or controls.
const demoHudFrames=Object.freeze({"workshop-watch":"#gameCanvas","santa-invaders":"#game","christmas-dash":"#world","snowy-crossing":"#game","santas-arrow-escape":"#board","christmas-village-hunt":"#world"});
function demoHudCrop(frame,height){
 const boardSelector=demoHudFrames[frame.dataset.game];
 if(!boardSelector||frame.dataset.keepHud==="true")return 0;
 try{
  const doc=frame.contentDocument,header=doc?.querySelector("header.hud,header#hud"),board=doc?.querySelector(boardSelector);
  if(!header||!board)return 0;
  const h=header.getBoundingClientRect(),b=board.getBoundingClientRect();
  if(h.height<=0||b.height<=0||h.top< -1||h.top>24||b.top<h.bottom-1)return 0;
  // A HUD overlaid on gameplay, or a target near it, must remain in frame.
  const trim=Math.max(0,Math.min(h.bottom-5,b.top-8,height*.14,72));
  const target=Number(frame.dataset.focusY);
  if(frame.dataset.focusY!==undefined&&Number.isFinite(target)&&target*height<trim+55)return 0;
  return trim;
 }catch(e){return 0;}
}
function demoFitGeometry(stageWidth,stageHeight,width,height,game,trim=0){
 const full=Math.min(stageWidth/width,stageHeight/height);
 if(game==="tiny-ski-run")return {scale:stageWidth/width,shift:0};
 trim=Math.max(0,Math.min(trim,height-1));
 const close=Math.min(stageWidth/width,stageHeight/(height-trim));
 if(close<=full+.015)return {scale:full,shift:0};
 return {scale:close,shift:trim*close/2};
}
function setDemoFocus(frame,data){
 if(!frame)return;
 const text=String(data?.text||"");
 frame.dataset.keepHud=String(/\b(score|scoring|points?|timer|time|lives?|hearts?|health|level|wave|rank|progress|counter|hud|speed|combo|coins?|energy|shield|remaining)\b/i.test(text));
 if(Number.isFinite(data?.anchor?.y))frame.dataset.focusY=String(data.anchor.y);else delete frame.dataset.focusY;
}
function fitEntryDemo(){
 const d=demoStage;if(!d.clientWidth||!d.clientHeight)return;
 for(const frame of d.querySelectorAll("iframe")){
  const width=Number(frame.dataset.demoWidth)||390,height=Number(frame.dataset.demoHeight)||540;
  // Sorting Shift: keep the live animated canvas and its cue coordinates intact,
  // but show only the conveyor and both rows of bins in the instruction iframe.
  if(frame.dataset.game==="santas-sorting-shift"){
   try{
    const board=frame.contentDocument?.querySelector("#world");
    const b=board?.getBoundingClientRect();
    if(b&&b.width>0&&b.height>0){
     const left=Math.max(0,b.left),right=Math.min(width,b.right);
     const top=Math.max(0,b.top+b.height*204/540),bottom=Math.min(height,b.top+b.height*516/540);
     if(right>left&&bottom>top){
      const scale=Math.min(d.clientWidth/(right-left),d.clientHeight/(bottom-top));
      const dx=(width/2-(left+right)/2)*scale,dy=(height/2-(top+bottom)/2)*scale;
      const transform="translate(calc(-50% + "+dx+"px),calc(-50% + "+dy+"px)) scale("+scale+")";
      frame.style.clipPath="inset("+top+"px "+(width-right)+"px "+(height-bottom)+"px "+left+"px)";
      frame.style.transform=transform;frame.style.setProperty("--demo-fit",transform);
      continue;
     }
    }
   }catch(e){}
  }
  frame.style.removeProperty("clip-path");
  const {scale,shift}=demoFitGeometry(d.clientWidth,d.clientHeight,width,height,frame.dataset.game,demoHudCrop(frame,height));
  const transform="translate(-50%,calc(-50% - "+shift+"px)) scale("+scale+")";
  frame.style.transform=transform;frame.style.setProperty("--demo-fit",transform);
 }
}
new ResizeObserver(fitEntryDemo).observe(demoStage);
function sendDemo(record,type,extra={}){record?.frame.contentWindow?.postMessage({type,demoToken:record.token,...extra},location.origin)}
function releaseVillageFrame(frame){try{const win=frame?.contentWindow;if(win)win.dispatchEvent(new win.Event("elf-village-release"));}catch{}}
function dropDemo(record){if(!record)return;clearTimeout(record.timer);if(warmDemos.get(record.key)===record)warmDemos.delete(record.key);if(record.game?.key==="christmas-village-hunt")releaseVillageFrame(record.frame);record.frame.remove();}
function clearWarm(except=null){for(const r of Array.from(warmDemos.values()))if(r!==except)dropDemo(r);}
function stopEntryDemo(){
 openSequence++;resetEntryJudge();demoSerial=++tokenSequence;clearTimeout(demoTimeout);
 dropDemo(activeDemo);dropDemo(pendingDemo);clearWarm();activeDemo=null;pendingDemo=null;
 demoFrame?.remove();demoFrame=null;demoStage.classList.remove("is-ready");delete eventModal.dataset.warming;
 demoStep=0;demoPending=0;demoTotal=0;demoCaption=null;demoManual=false;demoAtGoal=false;updateDemoNav();
}
function demoKey(g,seed,target){return g.key+":"+gameRelease(g)+":"+seed+":"+target}
function makeWarmDemo(g,seed,target){
 const key=demoKey(g,seed,target),old=warmDemos.get(key);if(old){old.used=Date.now();return old;}
 const frame=document.createElement("iframe");frame.title="Actual gameplay demonstration";frame.tabIndex=-1;frame.setAttribute("sandbox","allow-scripts allow-same-origin");frame.referrerPolicy="same-origin";frame.setAttribute("aria-hidden","true");frame.dataset.game=g.key;frame.dataset.active="false";frame.className="demo-buffer";const [width,height]=demoSize(g.path||g.key);frame.style.setProperty("--demo-width",width+"px");frame.style.setProperty("--demo-height",height+"px");frame.dataset.demoWidth=String(width);frame.dataset.demoHeight=String(height);
 const record={key,game:g,seed,target,token:String(++tokenSequence),frame,used:Date.now(),data:null,ready:false,timer:0};
 warmDemos.set(key,record);
 if(!eventModal.open){eventModal.dataset.warming="true";$("entryHow").hidden=false;$("entrySetup").hidden=true;demoStage.dataset.game=g.key;demoStage.dataset.guided="true";}
 const query=new URLSearchParams({elfDemo:"1",elfWorkshop:"1",elfMode:"practice",demoToken:record.token,elfGuided:"1",tutorialBuild:"11.2-arrows",demoSeed:String(seed),demoTarget:String(target),demoPrewarm:"1",demoManual:"1"});
 if(g.key==="christmas-village-hunt")query.set("tutorialBuild","village-guide-v15-present-icon");
 if(g.key==="shift-in-maze")query.set("tutorialBuild","maze-treasure-long-move-v4");
 if(g.key==="present-stack")query.set("tutorialBuild","present-stack-powerups-v1");
 if(g.key==="snowy-sweets")query.set("tutorialBuild","sweets-challenges-v19");
 if(g.key==="jigsaw")query.set("tutorialBuild","jigsaw-recall-v3");
 query.set("elfRelease",gameRelease(g));
 frame.src="./games/"+encodeURIComponent(g.path||g.key)+"/"+(g.entry?encodeURIComponent(g.entry):"")+"?"+query;
 demoStage.prepend(frame);fitEntryDemo();
 record.timer=setTimeout(()=>{if(record===pendingDemo){pendingDemo=null;demoPending=0;updateDemoNav();if(!activeDemo){delete eventModal.dataset.warming;if(!eventModal.open&&state.selected?.step==="how")eventModal.showModal();$("demoLoading").textContent="The demonstration could not be loaded.";$("demoLoading").hidden=false;}}dropDemo(record);},45000);
 const spare=Array.from(warmDemos.values()).filter(r=>r!==pendingDemo&&r!==record).sort((a,b)=>a.used-b.used);
 while(warmDemos.size>3&&spare.length)dropDemo(spare.shift());
 return record;
}
function prewarmGame(game){
 if(!game||eventModal.open||$("raceDialog").open||pendingDemo||state.selected?.step==="setup")return;
 makeWarmDemo(game,seedFor(game),1);
}
let warmHoverTimer=null;
function queueGameWarm(game,delay=90){clearTimeout(warmHoverTimer);warmHoverTimer=setTimeout(()=>prewarmGame(game),delay)}
function warmAdjacent(){
 if(!activeDemo||pendingDemo||!demoStep||state.selected?.step!=="how")return;
 const g=activeDemo.game,seed=activeDemo.seed;
 // Prioritise the next instruction. Keep a replayable current and previous
 // scene too; never use the visible iframe to rebuild a backward step.
 const targets=[...new Set([...(demoAtGoal?[]:[demoStep+1]),demoStep,...(demoStep>1?[demoStep-1]:[])])].filter(t=>!demoTotal||t<=demoTotal);
 const wanted=new Set(targets.map(t=>demoKey(g,seed,t)));
 for(const r of Array.from(warmDemos.values()))if(!wanted.has(r.key))dropDemo(r);
 for(const t of targets)if(t!==demoStep||!demoAtGoal)makeWarmDemo(g,seed,t);
}
function playGoal(data){
 const token=demoSerial,goal=raceHelp&&state.selected.game.key==="jigsaw"?"Complete the picture as quickly as you can. Harder puzzles and more pieces earn more points.":entryGoals[state.selected.game.key];
 demoStep=Number(data.id)||demoStep+1;demoTotal=demoStep;demoPending=0;demoAtGoal=true;updateDemoNav();warmAdjacent();
 demoCaption={text:goal,anchor:null};setDemoFocus(activeDemo?.frame,demoCaption);fitEntryDemo();void guidedStep(demoCaption).then(()=>{
  if(token!==demoSerial||state.selected?.step!=="how"||demoManual||demoPending||eventModal.dataset.skiHelp==="true")return;
  demoTimeout=setTimeout(()=>{if(token===demoSerial&&state.selected?.step==="how"&&!demoManual&&!demoPending)startEntryDemo(1,false,true);},Math.max(4200,Math.min(6500,1800+goal.length*45)));
 });
}
function activateWarm(record){
 if(record!==pendingDemo||!record.data||state.selected?.game.key!==record.game.key||state.selected?.step!=="how")return;
 const previous=activeDemo;clearTimeout(record.timer);warmDemos.delete(record.key);pendingDemo=null;
 activeDemo=record;demoSerial=Number(record.token);demoSeed=record.seed;demoPending=0;
 demoStage.dataset.game=record.game.key;demoStage.dataset.guided="true";
 if(demoFrame&&demoFrame!==record.frame){demoFrame.removeAttribute("id");demoFrame.dataset.active="false";}
 record.frame.id="demoFrame";record.frame.dataset.active="true";demoFrame=record.frame;
 if(previous&&previous!==record)dropDemo(previous);
 for(const fr of Array.from(demoStage.querySelectorAll("iframe")))if(fr!==record.frame&&!Array.from(warmDemos.values()).some(r=>r.frame===fr))fr.remove();
 delete eventModal.dataset.warming;
 demoStage.classList.add("is-ready");$("demoLoading").classList.remove("guided-text-fallback");$("demoLoading").hidden=true;$("eventDescription").hidden=true;
 if(!eventModal.open){eventModal.showModal();$("entryStepTitle").focus({preventScroll:true});}
 fitEntryDemo();
 const data=record.data;record.currentStep=Number(data.id)||record.target;setDemoFocus(record.frame,data);fitEntryDemo();
 if(data.type==="elf-demo-replay")playGoal(data);
 else{demoStep=Number(data.id)||record.target;demoAtGoal=false;demoCaption=data;updateDemoNav();void guidedStep(data);}
 sendDemo(record,"elf-demo-activate",{manual:demoManual,play:true});
 warmAdjacent();
}
function startEntryDemo(target=1,manual=false,preserve=false){
 if(!state.selected)return;
 const g=state.selected.game,seed=preserve?demoSeed:seedFor(g);
 clearTimeout(demoTimeout);demoManual=manual;demoPending=target;
 if(preserve&&activeDemo)sendDemo(activeDemo,"elf-demo-hold");
 if(!preserve){demoTotal=0;demoAtGoal=false;demoStep=0;demoCaption=null;if(activeDemo){dropDemo(activeDemo);activeDemo=null;demoFrame=null;demoStage.classList.remove("is-ready");resetEntryJudge();}}
 const key=demoKey(g,seed,target);
 if(pendingDemo&&pendingDemo.key!==key){const stale=pendingDemo;pendingDemo=null;if(!stale.data)dropDemo(stale);}
 const record=makeWarmDemo(g,seed,target);pendingDemo=record;demoSeed=seed;updateDemoNav();
 // Never remove the previous scene or caption while seeking. On cold entry,
 // keep the calendar visible until the first actual gameplay frame is ready.
 if(!activeDemo){demoStage.classList.remove("is-ready");$("demoLoading").hidden=true;}
 if(record.data)activateWarm(record);
}
function navigateDemo(delta){
 if(state.selected?.step!=="how"||!demoStep)return;
 const current=demoPending||demoStep,target=current+delta;
 if(target<1||(demoTotal&&target>demoTotal)||(!demoTotal&&target>demoStep+2))return;
 startEntryDemo(target,true,true);
}
navPrev.onclick=()=>navigateDemo(-1);navNext.onclick=()=>navigateDemo(1);
eventModal.addEventListener("keydown",e=>{
 if(state.selected?.step!=="how"||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 if(e.key==="ArrowLeft"&&!navPrev.disabled){e.preventDefault();navigateDemo(-1)}
 if(e.key==="ArrowRight"&&!navNext.disabled){e.preventDefault();navigateDemo(1)}
});
window.addEventListener("message",event=>{
 if(event.origin!==location.origin)return;
 const data=event.data;if(!data?.demoToken)return;
 const record=activeDemo&&data.demoToken===activeDemo.token?activeDemo:Array.from(warmDemos.values()).find(r=>r.token===data.demoToken);
 if(!record||event.source!==record.frame.contentWindow)return;
 if(record!==activeDemo){
  if(data.type==="elf-demo-ready")record.ready=true;
  if(data.type==="elf-demo-step"||data.type==="elf-demo-replay"){record.data=data;record.ready=true;clearTimeout(record.timer);if(record===pendingDemo)activateWarm(record);}
  if(data.type==="elf-demo-error"){
   const requested=record===pendingDemo;dropDemo(record);
   if(requested){pendingDemo=null;demoPending=0;updateDemoNav();if(!activeDemo&&state.selected?.step==="how"){delete eventModal.dataset.warming;if(!eventModal.open)eventModal.showModal();$("demoLoading").textContent="The demonstration could not be loaded. You can still play.";$("demoLoading").hidden=false;}}
  }return;
 }
 if(state.selected?.step!=="how")return;
 const id=Number(data.id);
 if(data.type==="elf-demo-step"||data.type==="elf-demo-replay"){
  record.currentStep=id||record.currentStep;
  if(pendingDemo)return; // Ignore late messages from the old, held scene.
  if(data.type==="elf-demo-replay"){playGoal(data);return;}
  demoStep=id||demoStep+1;demoPending=0;demoAtGoal=false;demoCaption=data;setDemoFocus(record.frame,data);fitEntryDemo();updateDemoNav();void guidedStep(data);warmAdjacent();
 }
 // A manually played instruction stops before advancing.
 if(data.type==="elf-demo-step-complete"&&demoManual&&!pendingDemo&&id===demoStep){updateDemoNav();}
 if(data.type==="elf-demo-error"&&!pendingDemo){clearTimeout(demoTimeout);demoPending=0;updateDemoNav();$("demoLoading").textContent="This demonstration stopped. Try another instruction.";$("demoLoading").hidden=false;}
});
eventModal.addEventListener("close",()=>{if(!eventModal.open&&raceHelp){closeRaceHelp();return;}if(!eventModal.open&&!(pendingDemo&&state.selected?.step==="how"))stopEntryDemo();});
function eventAttemptNotice(day){
 if(finalEventsLocked())return ["The Elflympics 2026 events are now locked."];
 if(workshop)return [];
 if(hasEarlyAccess(day))return ["Early access · practice only","Official attempts open on "+day+" December."];
 if(isFinal())return ["The Elflympics event attempts have closed.","Practice remains available."];
 if(sortingExtraAvailable(day))return ["Additional official attempt available today.","Your existing score is safe. Your highest score counts."];
 if(usedToday(day))return ["Today's event attempt has already been used.","Practice remains available.",today()<"2026-12-24"?"Come back tomorrow for another attempt to improve your score.":"Today is the final day of the Elflympics."];
 return state.session?[]:["Sign in to enter an event attempt."];
}
function showEventNotice(lines){
 const note=$("eventStatus");note.replaceChildren();
 for(const line of lines){const span=document.createElement("span");span.className="attempt-status-line";span.textContent=line;note.append(span);}
 note.hidden=!lines.length;
}
function entryShowHow(message=""){
 if(!state.selected)return;
 state.selected.step="how";state.selected.mode=null;state.selected.options=null;
 $("entryHow").hidden=false;$("demoNav").hidden=false;$("entrySetup").hidden=true;$("entryModes").hidden=false;$("entryStart").hidden=true;
 $("entryStepTitle").textContent="How to play";showEventNotice(message?[message]:eventAttemptNotice(state.selected.day));startEntryDemo();$("entryStepTitle").focus({preventScroll:true});
}
function entryChooseMode(mode){
 if(raceHelp||!finalEventGuard(mode))return;
 const s=state.selected;if(!s)return;
 if(mode!=="practice"&&!isPublicOpen(s.day)){toast("Early access is practice only.");return;}
 s.mode=mode;s.options={};
 if(!difficultyGames.has(s.game.key)){launchEntry(s);return;}
 stopEntryDemo();s.step="setup";
 $("entryHow").hidden=true;$("demoNav").hidden=true;$("entrySetup").hidden=false;$("entryModes").hidden=true;$("entryStart").hidden=false;
 $("entryStepTitle").textContent="Choose your settings";
 $("startEventButton").textContent=mode==="practice"?"Start Practice":"Start Event Attempt";
 $("startEventButton").disabled=false;$("setupError").hidden=true;
 const k=s.game.key,host=$("entryOptions");let fields="";
 if(difficultyGames.has(k)){
  if(k!=="shift-in-maze")fields+=entrySelect("entryDifficulty",k==="jigsaw"?"Image difficulty":k==="christmas-village-hunt"?"Mischief elves":"Difficulty",k==="christmas-village-hunt"?[["easy","Easy ×0.8"],["medium","Medium ×1"],["hard","Difficult ×1.3"]]:k==="workshop-watch"?[["easy","Easy"],["medium","Medium"],["hard","Difficult"]]:difficultyChoices,k==="jigsaw"?"easy":"medium");
  if(k==="jigsaw"){
   if(mode==="practice")fields+='<fieldset class="entry-pictures"><legend>Choose your picture</legend><div id="entryPictures"></div></fieldset>';
   fields+=entrySelect("entryPieces","Number of pieces",Array.from({length:11},(_,i)=>[String(i+3),String((i+3)**2)+" pieces"]),"6");

  }else if(k==="shift-in-maze"){
   fields+=entrySelect("entryAi","AI difficulty",difficultyChoices,"medium")+entrySelect("entryRelics","Treasures to collect",[["3","3 treasures"],["4","4 treasures"],["5","5 treasures"]],"4");
  }
 }
 $("setupIntro").hidden=k!=="christmas-village-hunt";$("setupIntro").textContent=k==="christmas-village-hunt"?"More aggressive mischief elves increase your score multiplier. The same scoring applies to practice and the official event.":"";
 host.innerHTML=fields;
 if(k==="jigsaw"){if($("entryPictures")){$("entryDifficulty").onchange=entryImageChoices;entryImageChoices();}window.ElfJigsawPicker.enhance($("entryDifficulty"),"Image difficulty");window.ElfJigsawPicker.enhance($("entryPieces"),"Number of pieces");}
 $("entryStepTitle").focus({preventScroll:true});
}
function entryStart(){
 if(raceHelp)return;
 const s=state.selected;if(!s||s.step!=="setup"||!finalEventGuard(s.mode))return;
 const val=id=>$(id)?.value;
 s.options={difficulty:val("entryDifficulty"),pieces:val("entryPieces"),picture:document.querySelector('input[name=entryPicture]:checked')?.value,ai:val("entryAi"),opponents:val("entryOpponents"),relics:val("entryRelics")};
 launchEntry(s);
}
async function launchEntry(s){
 if(moderationLocked()||!finalEventGuard(s.mode))return;
 if(!workshop&&!(await checkModeration(true))){if(!moderationLocked())toast("Account status unavailable. Please try again.");return;}
 if(state.selected!==s||!finalEventGuard(s.mode))return;
 if(!workshop){if(s.mode==="practice"&&!isPublicOpen(s.day)){await loadEarlyAccess();if(state.selected!==s||!isOpen(s.day)){toast("Early access is no longer available.");return;}}else if(s.mode!=="practice"&&!isPublicOpen(s.day)){toast("Early access is practice only.");return;}}
 if(workshop&&s.game.key==="word-salad"&&s.mode!=="practice"){
  const button=$("startEventButton");button.disabled=true;
  try{const response=await fetch("./games/word-salad/festive-event-preview.json?v=1");if(!response.ok)throw Error("Event puzzle unavailable");const bank=await response.json();const difficulty=({easy:"Easy",medium:"Medium",hard:"Hard"})[s.options?.difficulty]||"Medium";const pool=bank.filter(p=>p.difficulty===difficulty);if(pool.length!==24)throw Error("Event puzzle bank unavailable");const k="elf-word-salad-workshop-preview:"+difficulty;let n=0;try{n=Number(localStorage.getItem(k)||0);if(!Number.isSafeInteger(n)||n<0)n=0;}catch{}if(state.selected!==s)return;try{localStorage.setItem(k,String(n+1))}catch{}openFrame(s.game,"preview",s.day,null,pool[n%pool.length]);}catch(e){toast(e.message);}finally{button.disabled=false;}return;
 }
 if(workshop){openFrame(s.game,s.mode==="practice"?"practice":"preview");return;}
 if(s.mode==="practice")openFrame(s.game,"practice");else void startOfficial();
}
function closeRaceHelp(){
 if(!raceHelp)return;const {previous,race,fromSettings}=raceHelp;raceHelp=null;stopEntryDemo();if(eventModal.open)eventModal.close();state.selected=previous;$("entryBack").textContent="Back";delete eventModal.dataset.skiHelp;delete eventModal.dataset.settingsHelp;$("entryHelpClose").hidden=true;$("entryBack").hidden=false;
 if(state.race===race&&!race.done){if(fromSettings&&sharedSettings?.race===race){$("sharedHowTo").focus({preventScroll:true});return;}if(["tiny-ski-run","workshop-watch","snowball-knockdown","chimney-drop-in"].includes(race.game.key))$("raceFrame").contentWindow?.postMessage({type:"elflympics-how-to-close",game:race.game.key},location.origin);$("raceSettings").focus({preventScroll:true});}
}
function openRaceHelp(r){
 if(!r||r!==state.race||r.done||raceHelp||eventModal.open)return;raceHelp={previous:state.selected,race:r,fromSettings:sharedSettings?.race===r};state.selected={game:r.game,day:r.day,step:"how"};$("eventEyebrow").textContent="EVENT "+String(r.day).padStart(2,"0");$("eventName").textContent=r.game.name;$("entryEmblem").innerHTML=eventGlyph(r.day);$("entryHow").hidden=false;$("demoNav").hidden=false;$("entrySetup").hidden=true;$("entryModes").hidden=true;$("entryStart").hidden=true;$("eventStatus").hidden=true;$("entryStepTitle").textContent="How to play";$("entryHelpClose").hidden=false;$("entryBack").hidden=true;eventModal.dataset.settingsHelp="true";eventModal.showModal();startEntryDemo();if(!activeDemo){$("demoLoading").textContent="Loading demonstration…";$("demoLoading").hidden=false;}$("entryStepTitle").focus({preventScroll:true});
}
function entryBack(){if(raceHelp){closeRaceHelp();return;}const s=state.selected;if(s?.step==="setup")entryShowHow();else{stopEntryDemo();$("eventDialog").close();state.selected=null;}}
// Future events only: retry the same reserved attempt if the hidden game fails
// before launch. Never permit a retry after the game has been started.
function protectedRaceLoad(r){return !!r&&r.day>=14;}
function currentRaceLoad(r,epoch,doc){return state.race===r&&(!protectedRaceLoad(r)||(r.loadEpoch===epoch&&!r.loadFailed&&(!doc||$("raceFrame").contentDocument===doc)));}
function stopRaceLoadWatch(r){if(r?.loadWatchdog){clearTimeout(r.loadWatchdog);r.loadWatchdog=null;}}
function raceLoadFailure(r,epoch,message){
 if(!currentRaceLoad(r,epoch)||r.done||!protectedRaceLoad(r)||r.launchStarted)return;
 stopRaceLoadWatch(r);r.loadFailed=true;
 $("raceLoadingText").textContent=r.game.key==="christmas-village-hunt"?(message==="Game load timed out"||message==="Game did not become ready"?"The Christmas village is taking too long to load.":message)+" Retry Loading reuses this same attempt.":"The event could not load. Retry this same attempt without using another one.";
 $("raceRetryBack").textContent="Retry Loading";$("raceRetryBack").hidden=false;
}
function armRaceLoad(r){
 stopRaceLoadWatch(r);r.loadEpoch=(r.loadEpoch||0)+1;r.loadFailed=false;r.launchStarted=false;
 $("raceLoading").hidden=false;$("raceLoadingText").textContent="Loading event…";$("raceRetryBack").hidden=true;$("raceRetryBack").textContent="Back";
 $("raceFrame").style.visibility="hidden";
 const epoch=r.loadEpoch;
 r.loadWatchdog=setTimeout(()=>raceLoadFailure(r,epoch,"Game load timed out"),r.game.key==="christmas-village-hunt"?100000:30000);
}
function retryRaceLoad(){
 const r=state.race;
 if(finalEventsLocked()){toast("The Elflympics 2026 events are now locked.");return;}
 if(!protectedRaceLoad(r)||!r.loadFailed||r.done||r.launchStarted||!r.frameUrl){void exitRace();return;}
 if(r.mode==="official"&&r.owner!==state.session?.user?.id)return;
 const url=new URL(r.frameUrl,location.href);url.searchParams.set("elfLoadRetry",String((r.loadEpoch||0)+1));r.frameUrl=url.href;
 if(r.game.key==="christmas-village-hunt")releaseVillageFrame($("raceFrame"));armRaceLoad(r);$("raceFrame").src=r.frameUrl;
}
function waitForGame(doc,selector,r,visible=true,epoch=r.loadEpoch){
 return new Promise((resolve,reject)=>{const deadline=Date.now()+(r.game.key==="christmas-village-hunt"?90000:25000);const timer=setInterval(()=>{if(!currentRaceLoad(r,epoch,doc)){clearInterval(timer);reject(new Error("Event closed"));return;}const b=doc.querySelector(selector);if(r.game.key==="christmas-village-hunt"&&b?.dataset?.loadError){clearInterval(timer);reject(new Error(b.dataset.loadError));return;}if(b&&!b.disabled&&(!visible||(b.getClientRects().length>0&&!b.closest("[hidden]")))){clearInterval(timer);resolve(b);}else if(Date.now()>deadline){clearInterval(timer);reject(new Error("Game did not become ready"));}},80);});
}
async function recordPracticeLaunch(r){
 if(workshop||!ready||r.mode!=="practice"||!r.practiceId||!r.practiceOwner||r.practiceRecording||r.practiceRecorded)return;
 r.practiceRecording=true;
 try{
 // Identical UUID on retry prevents counting the same launch twice.
 for(let i=0;i<3;i++){
  try{
   if(state.session?.user?.id!==r.practiceOwner||familyAuthPending)return;
   await ensureSession();
   if(state.session?.user?.id!==r.practiceOwner||familyAuthPending)return;
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),6000);
   let res;try{res=await fetch(base+"/rest/v1/rpc/elf_record_practice",{method:"POST",headers:{apikey:conf.publishableKey,Authorization:"Bearer "+state.session.access_token,"Content-Type":"application/json"},body:JSON.stringify({p_id:r.practiceId,p_day:r.day}),keepalive:true,signal:controller.signal});}finally{clearTimeout(timeout);}
   if(res.ok){r.practiceRecorded=await res.json()===true;return;}
   if(res.status<500&&res.status!==429)return;
  }catch{}
  if(i<2)await new Promise(resolve=>setTimeout(resolve,1000*(i+1)));
 }
 }finally{r.practiceRecording=false;}
}
async function launchManagedGame(doc,r,epoch=r.loadEpoch){
 const key=r.game.key,o=r.options||{};
 const markStarted=()=>{if(protectedRaceLoad(r)){if(!currentRaceLoad(r,epoch,doc))throw Error("Event closed");r.launchStarted=true;stopRaceLoadWatch(r);}};
 const click=async(selector,visible=true,preparatory=false)=>{const b=await waitForGame(doc,selector,r,visible,epoch);if(!currentRaceLoad(r,epoch,doc))throw Error("Event closed");if(!preparatory)markStarted();b.click();return b;};
 const set=(id,value)=>{if(value===undefined)return;const e=doc.getElementById(id);if(!e)throw Error("Setting unavailable: "+id);e.value=value;if(e.value!==value)throw Error("Invalid setting: "+id);e.dispatchEvent(new doc.defaultView.Event("change",{bubbles:true}));};
 if(key==="jigsaw"){await click("#startPuzzleButton");}
 else if(key==="shift-in-maze"){await click("#soloMode",true,true);set("soloTargetCount",o.relics||"4");await click('[data-ai-skill-group=solo] [data-value="'+(["easy","medium","hard"].includes(o.ai)?o.ai:"medium")+'"]',true,true);await click("#startSoloBtn");}
 else if(key==="word-salad"){set("difficulty",({easy:"Easy",medium:"Medium",hard:"Hard"})[o.difficulty]);}
 else if(key==="ice-links"){if(doc.getElementById("difficultyBtn")){await click("#difficultyBtn");await click('[data-difficulty="'+o.difficulty+'"]');const confirmation=doc.getElementById("confirmOverlay");if(confirmation&&!confirmation.hidden)await click("#confirmBtn");}else await waitForGame(doc,"#board[data-ready]",r); }
 else if(entryStarts[key])await click(entryStarts[key]);
 else if(key==="fourfold"&&protectedRaceLoad(r)){await waitForGame(doc,"#board .tile",r,true,epoch);markStarted();}
 else if(key!=="fourfold"&&key!=="festive-blocks")throw Error("No launch adapter for "+key);
 if(!currentRaceLoad(r,epoch,doc))return;
 $("raceLoading").hidden=true;$("raceFrame").style.visibility="visible";if(r.mode==="practice"){r.practiceStartedAt=Date.now();r.practiceRecordPromise=recordPracticeLaunch(r);}
}
function openEvent(game,day){
 if(moderationLocked()||!finalEventGuard())return;
 if(!Number.isInteger(day)||!isOpen(day)||!eventFor(day)?.is_published||eventFor(day)?.game_key!==game.key){toast("This event has not unlocked yet.");return;}
 if(!workshop&&state.session?.user?.id&&!introCompleteFor(state.session.user)){openJudgeIntro(false);return;}
 if(!workshop&&!state.session){pendingAuthEvent={game,day};if($("eventDialog").open)$("eventDialog").close();openAuth();return;}
 state.selected={game,day,step:"how",release:latestRelease||loadedRelease||"initial"};
 void checkRelease();
 $("eventEyebrow").textContent="EVENT "+String(day).padStart(2,"0");
 $("eventName").textContent=game.name;$("entryEmblem").innerHTML=eventGlyph(day);
 $("eventDescription").textContent=demoCaptions[game.key]||game.desc;
 
 const allowed=!newOfficialClosed()&&(workshop||(isPublicOpen(day)&&!!state.session&&!usedToday(day)));
 $("practiceButton").disabled=false;$("officialButton").disabled=!allowed;
 $("officialButton").textContent=hasEarlyAccess(day)?"Event Attempt Locked":allowed?(sortingExtraAvailable(day)?"Additional Attempt":"Event Attempt"):usedToday(day)?"Event Attempt Used":"Event Attempt";
 entryShowHow();
}
// Event 5 uses the existing host race bar instead of a second iframe HUD.
const sharedRaceHeaders={"north-pole-pizzeria":["header.topbar","#cookieSettings"],"jigsaw":["header.hud","#menuButton"],"tiny-ski-run":["header.hud","#pauseButton","stats"],"word-salad":["header:first-of-type","#wordSaladSettings"],"santa-invaders":["header.hud","#menuButton","stats"],"christmas-potion-sort":["header.top","#menu"],"snowy-sweets":["header.hud","#menuButton"],"workshop-watch":["header.hud","#pauseButton","stats"],"christmas-dash":["header.hud","#pauseBtn","stats"],"ice-links":["header.topbar","#menuBtn"],"snowball-knockdown":["header.top","#pause"],"festive-blocks":["header.hud","#menuButton"],"santas-sorting-shift":["header.topbar","#pauseButton"],"fourfold":["header.nav",null],"snowy-crossing":["header#hud","#pause","stats"],"santas-arrow-escape":["header.hud","#menuBtn","stats"],"block-breaker":["header.hud","#menuButton","stats"],"snow-shoveller":["header.top","#menuBtn"],"gift-bubble-shooter":["header.top","#menuBtn"],"santa-letter-sort":["header.topbar","#pauseButton","stats"],"chimney-drop-in":["header.headbar","#pauseBtn","stats"],"present-stack":["header.top","#pauseButton"],"shift-in-maze":["header#shellHeader","#menuBtn","maze"],"christmas-village-hunt":["header.hud","#pauseBtn","stats"]};
const sharedRaceStats={"chimney-drop-in":[["Score","#score"],["Lives","#hearts"]],"tiny-ski-run":[["Distance","#distance"],["Gates","#gates"],["Score","#currentScore"]],"santa-invaders":[["Score","#score"],["Lives","#lives"]],"workshop-watch":[["Baubles","#moneyHud"],["Presents","#livesHud"],["Score","#scoreHud"]],"christmas-dash":[["Score","#score"],["Gifts","#gifts"],["Distance","#distance"]],"snowy-crossing":[["Steps","#distance"],["Presents","#presents"],["Best","#best"]],"santas-arrow-escape":[["Score","#raceScore"],["Puzzle","#racePuzzle"],["Time","#raceTimer"]],"block-breaker":[["Level","#levelName"]],"santa-letter-sort":[["Best","#bestScore"]],"shift-in-maze":[["Turn","#turnName"],["Time","#timerValue"],["Treasures","#score"]],"christmas-village-hunt":[["Time","#timer"],["Sleigh","#gifts"],["Carry","#carryCount"],["Score","#score"],["Lives","#hearts"],["Cottages","#treeCount"]]};
// Shared managed-race settings; legacy native controls are adapters, not a second user-facing menu.
const raceSettingsAdapters=Object.freeze({"north-pole-pizzeria":["#cookieSettings","#cookieMenuClose","#cookieSound","#cookieMenu"],"jigsaw":["#menuButton","#closeMenu","#soundButton","#menuSheet"],"tiny-ski-run":["#pauseButton","#closePause","#soundButton","#pauseSheet"],"word-salad":["#wordSaladSettings","#wordSaladSettingsClose","#wordSaladSound","#wordSaladSettingsDialog"],"santa-invaders":["#menuButton","#primaryButton","#soundButton","#overlay"],"christmas-potion-sort":["#menu","[data-act=\"resume\"]","[data-act=\"sound\"]","#dialog"],"snowy-sweets":["#menuButton","#closeMenu","#soundButton","#menuSheet"],"workshop-watch":["#pauseButton","#closePause","#soundButton","#pauseSheet"],"christmas-dash":["#pauseBtn","#resumeBtn","#soundBtn","#pauseOverlay"],"ice-links":["#menuBtn","#menuOverlay [data-close]","#soundBtn","#menuOverlay"],"snowball-knockdown":["#pause","#settingsClose","#sound","#settings"],"festive-blocks":["#menuButton","#closeSettings","#soundButton","#settingsSheet"],"santas-sorting-shift":["#pauseButton","#primaryButton","#soundButton","#overlay"],"fourfold":[null,null,null,null],"snowy-crossing":["#pause","#resume","#sound","#pauseOverlay"],"santas-arrow-escape":["#menuBtn","#resumeBtn","#soundBtn","#menu"],"block-breaker":["#menuButton","#closeSettings","#soundButton","#settingsSheet"],"snow-shoveller":["#menuBtn","#resumeBtn","#audioBtn","#menu"],"gift-bubble-shooter":["#menuBtn","#resumeBtn","#soundBtn","#menuSheet"],"santa-letter-sort":["#pauseButton","#resumeButton",null,"#pauseOverlay"],"chimney-drop-in":["#pauseBtn","#primaryButton","#soundButton","#overlay"],"present-stack":["#pauseButton","#resume","#soundButton","#paused"],"shift-in-maze":["#menuBtn","#closeMenu","#mazeSound","#gameMenu"],"christmas-village-hunt":["#pauseBtn","#resumeBtn",null,"#pauseOverlay"]});
let sharedSettings=null;
function nativeSettingsVisible(doc,selector){const el=selector&&doc.querySelector(selector);if(!el||el.hidden||el.getAttribute("aria-hidden")==="true"||el.classList.contains("hidden"))return false;if(el.tagName==="DIALOG")return el.open;const style=doc.defaultView.getComputedStyle(el);return style.display!=="none"&&style.visibility!=="hidden"&&style.pointerEvents!=="none"&&el.getClientRects().length>0;}
function nativeSoundState(b){if(!b)return null;if(b.dataset.enabled==="true"||b.dataset.enabled==="false")return b.dataset.enabled==="true";const t=(b.textContent||"").trim();if(/\boff\b|\bmuted\b/i.test(t))return false;if(/\bon\b/i.test(t))return true;const pressed=b.getAttribute("aria-pressed");return pressed==="true"?true:pressed==="false"?false:null;}
function settingsSoundButton(s){return s.adapter[2]?s.doc.querySelector(s.adapter[2]):null;}
function readRaceSound(s){return s.adapter[2]?nativeSoundState(settingsSoundButton(s)):s.doc.defaultView.ElfRaceAudio?.enabled??null;}
function paintSharedSound(){if(!sharedSettings)return;const on=readRaceSound(sharedSettings),control=$("sharedSoundCheck");control.checked=on===true;control.disabled=on===null;$("sharedSoundState").textContent=on===null?"Unavailable":on?"On":"Off";$("sharedSpeakerWaves").hidden=on!==true;$("sharedSpeakerMute").hidden=on!==false;}
function openSharedRaceSettings(r=state.race){if(!r||r!==state.race||r.done||r.celebrating||sharedSettings||raceHelp||!$("raceLoading").hidden)return;const doc=$("raceFrame").contentDocument,adapter=raceSettingsAdapters[r.game.key];if(!doc||!adapter)return;const s={race:r,doc,adapter,nativeOpened:false};sharedSettings=s;if(adapter[0]){if(!nativeSettingsVisible(doc,adapter[3]))doc.querySelector(adapter[0])?.click();s.nativeOpened=nativeSettingsVisible(doc,adapter[3]);if(s.nativeOpened&&(adapter[3]==="#overlay"||adapter[3]==="#dialog"))s.nativeOpened=/\bresume\b/i.test(doc.querySelector(adapter[1])?.textContent||"");}$("raceDialog").classList.add("shared-settings-active");$("sharedRaceSettingsDialog").showModal();paintSharedSound();$("sharedHowTo").focus({preventScroll:true});}
function closeSharedRaceSettings(resume=true){const s=sharedSettings;if(!s)return;if(raceHelp)closeRaceHelp();sharedSettings=null;if($("sharedRaceSettingsDialog").open)$("sharedRaceSettingsDialog").close();$("raceDialog").classList.remove("shared-settings-active");if(resume&&state.race===s.race&&!s.race.done&&s.nativeOpened)s.doc.querySelector(s.adapter[1])?.click();if(state.race===s.race&&!s.race.done){$("raceSettings").focus({preventScroll:true});focusRaceGameplay(s.race);}}
function installSharedRaceSettings(doc,r){const adapter=raceSettingsAdapters[r.game.key];if(!adapter)return;$("raceSettings").hidden=false;$("raceSettings").disabled=false;doc.addEventListener("keydown",e=>{if(e.key!=="Escape"||e.repeat||state.race!==r||r.done||doc.getElementById("elfConfirmDialog")?.open)return;e.preventDefault();e.stopImmediatePropagation();openSharedRaceSettings(r);},true);doc.addEventListener("click",e=>{if(!e.isTrusted||state.race!==r||r.done||!adapter[0]||!e.target.closest?.(adapter[0]))return;e.preventDefault();e.stopImmediatePropagation();openSharedRaceSettings(r);},true);}

let headerObserver=null;
function clearSharedRaceHeader(){
 if(headerObserver){headerObserver.disconnect();headerObserver=null;}
 $("raceHudMirror").replaceChildren();$("raceHudMirror").hidden=true;$("raceSettings").hidden=true;$("raceSettings").disabled=true;
}
function bindSharedRaceHeader(doc,r){
 if(state.race!==r||r.done)return;
 clearSharedRaceHeader();
 const cfg=sharedRaceHeaders[r.game.key];if(!cfg)return;
 if(r.game.key==="snowy-sweets"){doc.body.classList.add("elf-embedded");$("raceDialog").classList.add("sweets-race");}
 const settings=cfg[1]?doc.querySelector(cfg[1]):null;
 const host=$("raceHudMirror");
 const rows=(sharedRaceStats[r.game.key]||[]).map(([label,selector])=>{
  const source=doc.querySelector(selector);if(!source)return null;
  const chip=document.createElement("span"),value=document.createElement("strong");chip.append(document.createTextNode(label+" "),value);host.append(chip);return {source,value,chip};
 }).filter(Boolean);
 const update=()=>{if(state.race!==r||r.done)return;for(const x of rows){const value=x.source.textContent.trim();if(x.value.textContent!==value)x.value.textContent=value;x.chip.hidden=!value;}host.hidden=!rows.length;};
 update();if(rows.length){headerObserver=new MutationObserver(update);for(const x of rows)headerObserver.observe(x.source,{subtree:true,childList:true,characterData:true});}
 const selectors=cfg[2]==="maze"?[cfg[0],"header.gameHud"]:[cfg[0]];
 for(const selector of selectors){
  const bar=doc.querySelector(selector);if(!bar)continue;
  // Keep DOM nodes for existing game handlers; collapse only the audited header, not the board.
  // Grid tracks explicitly sized by the game are handled without altering other tracks.
  const parent=bar.parentElement,win=doc.defaultView;
  if(parent&&win&&parent.firstElementChild===bar&&win.getComputedStyle(bar).display!=="none"){
   const ps=win.getComputedStyle(parent);
   if(ps.display.includes("grid")&&ps.gridTemplateRows!=="none"){
    const rows=ps.gridTemplateRows.split(" ");
    if(rows.length===2&&rows.every(x=>/^\d+(\.\d+)?px$/.test(x)))parent.style.setProperty("grid-template-rows","0px minmax(0,1fr)","important");
   }
  }
  bar.setAttribute("aria-hidden","true");bar.style.setProperty("height","0","important");bar.style.setProperty("min-height","0","important");bar.style.setProperty("max-height","0","important");bar.style.setProperty("padding","0","important");bar.style.setProperty("margin","0","important");bar.style.setProperty("border","0","important");bar.style.setProperty("overflow","hidden","important");bar.style.setProperty("visibility","hidden","important");bar.style.setProperty("flex","0 0 0","important");bar.style.setProperty("pointer-events","none","important");
 }
 if(settings){$("raceSettings").hidden=false;$("raceSettings").disabled=false;settings.tabIndex=-1;
  if(!selectors.some(s=>doc.querySelector(s)?.contains(settings)))settings.style.setProperty("display","none","important");
 }
 installSharedRaceSettings(doc,r);
 doc.defaultView?.dispatchEvent(new doc.defaultView.Event("resize"));
}
function setInvadersRaceHeader(active){
 const dialog=$("raceDialog"),head=dialog.querySelector(".race-head");
 dialog.classList.toggle("invaders-active",active);
 let stats=$("invadersRaceStats"),settings=$("invadersRaceSettings");
 if(active&&!stats){
  stats=document.createElement("div");stats.id="invadersRaceStats";stats.innerHTML='<div><small>SCORE</small><strong id="invadersRaceScore">0</strong></div><div><small>LIVES</small><strong id="invadersRaceLives">♥ ♥ ♥</strong></div>';head.append(stats);
  settings=document.createElement("button");settings.id="invadersRaceSettings";settings.type="button";settings.setAttribute("aria-label","Pause and settings");settings.innerHTML='<img src="./games/assets/gamebox/kenney/icons/Game Icons/White/2x/gear.png" alt="">';head.append(settings);
  settings.onclick=()=>{const r=state.race;if(r?.game.key==="santa-invaders"&&!r.done)$("raceFrame").contentWindow?.postMessage({type:"elflympics-invaders-settings"},location.origin);};
 }
 if(stats)stats.hidden=!active;if(settings)settings.hidden=!active;
 if(active){$("invadersRaceScore").textContent="0";$("invadersRaceLives").textContent="♥ ♥ ♥";}
}
const raceViewportWidths=Object.freeze({"north-pole-pizzeria":1040,"jigsaw":820,"tiny-ski-run":430,"word-salad":650,"santa-invaders":540,"christmas-potion-sort":960,"snowy-sweets":900,"workshop-watch":480,"christmas-dash":540,"ice-links":870,"snowball-knockdown":560,"festive-blocks":520,"santas-sorting-shift":460,"fourfold":720,"snowy-crossing":500,"santas-arrow-escape":900,"block-breaker":820,"snow-shoveller":960,"gift-bubble-shooter":900,"santa-letter-sort":600,"chimney-drop-in":480,"present-stack":520,"shift-in-maze":1050,"christmas-village-hunt":1200});
function focusRaceGameplay(r){if(state.race===r&&!r.done&&!sharedSettings&&!raceHelp&&(window.matchMedia("(pointer:fine)").matches||(r.game.key==="santa-invaders"&&window.matchMedia("(any-pointer:fine)").matches)))try{const frame=$("raceFrame");if(r.game.key==="chimney-drop-in"){frame.focus({preventScroll:true});frame.contentDocument?.getElementById("world")?.focus({preventScroll:true});}else if(r.game.key==="santa-invaders"){frame.focus({preventScroll:true});frame.contentWindow?.focus();const canvas=frame.contentDocument?.getElementById("game");if(canvas){canvas.tabIndex=-1;canvas.focus({preventScroll:true});}}else frame.contentWindow?.focus();}catch(_){}}
// Snowball Defence: the official confirmation may leave desktop focus in the host.
// Route only gameplay keys from the parent to the existing game input handlers.
function invadersRaceKey(e,down){
 const r=state.race,key=e.key?.toLowerCase();
 if(!r||r.game.key!=="santa-invaders"||r.done||r.celebrating||r.exitConfirmPending||sharedSettings||raceHelp||!$("raceLoading").hidden||!$("raceDialog").open||e.altKey||e.ctrlKey||e.metaKey||!["arrowleft","arrowright","a","d"," "].includes(key))return;
 if(e.target?.closest?.("input,textarea,select,[contenteditable]:not([contenteditable=false])"))return;
 if(Array.from(document.querySelectorAll("dialog[open]")).some(d=>d!==$("raceDialog")))return;
 const doc=$("raceFrame").contentDocument,overlay=doc?.getElementById("overlay");
 if(!doc?.defaultView||!overlay||(down&&overlay.classList.contains("show")))return;
 e.preventDefault();
 e.stopPropagation();
 doc.dispatchEvent(new doc.defaultView.KeyboardEvent(down?"keydown":"keyup",{key:e.key,code:e.code,repeat:!!e.repeat,bubbles:true,cancelable:true}));
}
document.addEventListener("keydown",e=>invadersRaceKey(e,true),true);
document.addEventListener("keyup",e=>invadersRaceKey(e,false),true);
window.addEventListener("blur",()=>{const r=state.race;if(r?.game.key!=="santa-invaders"||r.done)return;const doc=$("raceFrame").contentDocument;if(!doc?.defaultView)return;for(const key of ["ArrowLeft","ArrowRight"," "])doc.dispatchEvent(new doc.defaultView.KeyboardEvent("keyup",{key,bubbles:true}));});
 // Desktop arrows can land in the parent dialog (especially after a settings click).
 // Forward only Event 21 steering keys while its race is active.
 function chimneyRaceKey(e,down){
  const r=state.race;
  if(!r||r.game.key!=="chimney-drop-in"||r.done||sharedSettings||raceHelp||!$("raceLoading").hidden||!$("raceDialog").open||e.altKey||e.metaKey||e.ctrlKey||!["arrowleft","arrowright","a","d"].includes(e.key.toLowerCase()))return;
  if(e.target?.matches?.("input,textarea,select,[contenteditable=true]"))return;
  e.preventDefault();$("raceFrame").contentWindow?.postMessage({type:"elflympics-chimney-key",game:r.game.key,key:e.key,down},location.origin);
 }
 document.addEventListener("keydown",e=>chimneyRaceKey(e,true),true);
 document.addEventListener("keyup",e=>chimneyRaceKey(e,false),true);
 window.addEventListener("blur",()=>{const r=state.race;if(r?.game.key==="chimney-drop-in"&&!r.done)$("raceFrame").contentWindow?.postMessage({type:"elflympics-chimney-release",game:r.game.key},location.origin);});
function openFrame(game,mode,day=null,attemptId=null,wordSaladPuzzle=null){
 if(moderationLocked())return;
 const eventDay=day??state.selected?.day;
 if(finalEventsLocked()||(!attemptId&&mode!=="practice"&&newOfficialClosed())){toast("The Elflympics 2026 events are now locked.");return;}
 if(mode==="official"&&!isPublicOpen(eventDay)){toast("Early access is practice only.");return;}
 if(!Number.isInteger(eventDay)||!isOpen(eventDay)||!eventFor(eventDay)?.is_published||eventFor(eventDay)?.game_key!==game.key){toast("This event is locked.");return;}
 state.race={game,mode,day:eventDay,attemptId,owner:state.session?.user?.id,done:false,options:{...state.selected?.options}};
 if(!workshop&&mode==="practice"&&state.session?.user?.id&&typeof crypto.randomUUID==="function"){state.race.practiceId=crypto.randomUUID();state.race.practiceOwner=state.session.user.id;}
 $("raceDialog").dataset.raceGame=game.key;$("raceDialog").style.setProperty("--race-width",(raceViewportWidths[game.key]||1200)+"px");
 $("quitRace").disabled=false;
 clearSharedRaceHeader();$("raceDialog").classList.remove("results-active");$("raceResults").hidden=true;$("raceResultsTable").innerHTML="";$("raceFrame").hidden=false;const potionRace=game.key==="christmas-potion-sort";$("raceDialog").classList.toggle("potion-race",potionRace);$("raceDialog").classList.toggle("sweets-race",game.key==="snowy-sweets");$("raceSettings").hidden=!potionRace;$("raceSettings").disabled=true;$("quitRace").textContent="Exit Event";
 setInvadersRaceHeader(false);
 $("raceTitle").textContent=game.name;$("raceType").textContent=workshop?(mode==="preview"?"EVENT ATTEMPT · WORKSHOP TEST":"PRACTICE · WORKSHOP TEST"):mode==="official"?"OFFICIAL RACE · ATTEMPT RESERVED":"UNLIMITED PRACTICE";
 $("raceMessage").hidden=true;$("raceMessage").textContent="";
 $("raceLoading").hidden=false;$("raceLoadingText").textContent="Loading event…";$("raceRetryBack").hidden=true;
 $("raceFrame").inert=false;$("raceFrame").style.pointerEvents="auto";$("raceFrame").style.visibility="hidden";
 const query=new URLSearchParams({elfMode:mode,elfManaged:"1",elfRaceDate:today()});if(workshop)query.set("elfWorkshop","1");if(game.key==="snowy-sweets")query.set("sweetsBuild","19-all-challenges");if(attemptId)query.set("elfAttempt",attemptId);
 $("raceFrame").elfWordSaladPuzzle=game.key==="word-salad"?wordSaladPuzzle:null;
 if(game.key==="word-salad"&&mode==="practice")query.set("elfPracticeKey",state.session?.user?.id||"local");
 if(game.key==="christmas-village-hunt")query.set("elfGameBuild","village-maps-v13-finale-delivery-scoring");if(game.key==="word-salad")query.set("elfGameBuild","touch-2");if(game.key==="chimney-drop-in")query.set("elfGameBuild","chimney-v3");
 for(const [key,value] of Object.entries(state.race.options))if(value!==undefined)query.set(key,value);
 if(game.key==="shift-in-maze")query.set("mazeBuild","treasure-long-move-v4");
 query.set("elfRelease",latestRelease||loadedRelease||"initial");query.set("elfTouchGuard","2");
 const frameUrl="./games/"+encodeURIComponent(game.path||game.key)+"/"+(game.entry?encodeURIComponent(game.entry):"")+"?"+query;
 if(protectedRaceLoad(state.race)){state.race.frameUrl=new URL(frameUrl,location.href).href;armRaceLoad(state.race);}
 $("raceFrame").src=frameUrl;
 $("eventDialog").close();$("raceDialog").showModal();
}
let officialStartBusy=false;
async function startOfficial(){
 if(moderationLocked()||!finalEventGuard("official"))return;
 const s=state.selected;if(!s?.day||!state.session||officialStartBusy||!isPublicOpen(s.day))return;
 officialStartBusy=true;$("startEventButton").disabled=true;$("officialButton").disabled=true;
 try{
  const approved=await ElfConfirm.ask({title:"Start event attempt?",message:"This uses today's only official attempt for this event, even if you leave before finishing.",accept:"Start Event",cancel:"Not Yet"});
  if(!approved||state.selected!==s||!state.session||!$("eventDialog").open||!finalEventGuard("official"))return;
  const wordSalad=s.game.key==="word-salad";const r=wordSalad?await rpc("begin_word_salad_race",{p_day:s.day,p_difficulty:s.options?.difficulty||"medium"}):await rpc("begin_elf_race",{p_day:s.day});await loadPlayer();openFrame(s.game,"official",s.day,r.attempt_id,wordSalad?r.puzzle:null);
 }catch(e){toast(e.message);if($("eventDialog").open)openEventAgain();}
 finally{officialStartBusy=false;if(state.selected===s&&$("eventDialog").open){$("startEventButton").disabled=newOfficialClosed();$("officialButton").disabled=newOfficialClosed();}}
}
function openEventAgain(){const s=state.selected;if(s){$("eventDialog").close();openEvent(s.game,s.day);}}
async function exitRace(){
 if(raceHelp){closeRaceHelp();return;}
 if(sharedSettings){closeSharedRaceSettings();return;}
 const r=state.race;if(!r||r.celebrating||r.exitConfirmPending)return;
 if(r.mode==="official"&&!r.done){
  r.exitConfirmPending=true;
  const doc=$("raceFrame").contentDocument,adapter=raceSettingsAdapters[r.game.key];
  let pausedHere=false;
  try{
   if(doc&&adapter?.[0]&&$("raceLoading").hidden&&!nativeSettingsVisible(doc,adapter[3])){
    doc.querySelector(adapter[0])?.click();pausedHere=nativeSettingsVisible(doc,adapter[3]);
    if(pausedHere&&(adapter[3]==="#overlay"||adapter[3]==="#dialog"))pausedHere=/\bresume\b/i.test(doc.querySelector(adapter[1])?.textContent||"");
   }
   const approved=await ElfConfirm.ask({title:"Exit this event?",message:"Your daily official attempt will still be used and the result will count as unfinished.",accept:"Exit Event",cancel:"Keep Playing",danger:true});
   if(!approved||state.race!==r||r.done||r.celebrating){if(state.race===r&&!r.done&&pausedHere)doc.querySelector(adapter[1])?.click();if(state.race===r&&!r.done)focusRaceGameplay(r);return;}
  }finally{r.exitConfirmPending=false;}
 }
 humbugLastContext={owner:state.session?.user?.id,context:humbugContext(r)};
 state.race=null;
 clearSharedRaceHeader();$("raceDialog").classList.remove("results-active","sweets-race");
 setInvadersRaceHeader(false);
 eventModal.showModal();
 openEvent(r.game,r.day);
 if(pendingDemo&&!activeDemo){
  $("demoLoading").textContent="Loading demonstration…";
  $("demoLoading").hidden=false;
 }
 $("raceDialog").close();
 if(r.game.key==="christmas-village-hunt")releaseVillageFrame($("raceFrame"));$("raceFrame").elfWordSaladPuzzle=null;$("raceFrame").src="about:blank";
 if(r.mode==="official")loadPlayer().then(()=>{void winterRefresh(true);toast(r.saved?"Official result recorded.":r.done?(r.pendingStored?"Result kept on this device; it will retry automatically.":"Result not confirmed saved. Contact the organiser."):"Official attempt used. You can practise or retry tomorrow.");});
}
function resultsTable(data,measure){
 const posCounts=new Map();data.forEach(x=>posCounts.set(x.position,(posCounts.get(x.position)||0)+1));
 return data.length?table(["Place","Competitor",measure==="seconds"?"Time (s)":"Score","Event points"],data.map(x=>'<tr class="'+(x.player_id===state.session?.user?.id?"me":"")+'"><td class="num">'+rankCell(x.position,(posCounts.get(x.position)||0)>1)+'</td><td>'+avatarName(x)+'</td><td>'+clean(standingNumber(x.result_display,x.result))+'</td><td>'+clean(standingNumber(x.event_points_display,x.event_points))+'</td></tr>')):'<div class="empty">Nobody has completed an official race in this event yet.</div>';
}
async function refreshRaceResults(r){
 if(state.race!==r||!r.done)return;
 if(workshop)return;
 const host=$("raceResultsTable");host.innerHTML='<div class="empty">Loading current standings…</div>';$("raceResultsRefresh").disabled=true;
 try{
  if(!state.session){homeMessage(host,"Sign in to see official standings.");return;}
  if(!ready){host.innerHTML='<div class="empty">Standings unavailable.</div>';return;}
  const data=await api("event_standings?select=position,display_name,result,result_display,event_points,event_points_display,player_id,avatar_config,team_flag&day=eq."+encodeURIComponent(r.day)+"&order=position.asc",{auth:!!state.session});
  if(state.race!==r)return;
  host.innerHTML=resultsTable(data||[],r.game.measure);
  const mine=(data||[]).find(x=>x.player_id===state.session?.user?.id);
  const place=$("raceResultPlace");place.replaceChildren();place.hidden=!mine||r.mode!=="official"||!r.saved;
  if(!place.hidden){
   const medal=Number(mine.position)===1?"medal-gold":Number(mine.position)===2?"medal-silver":Number(mine.position)===3?"medal-bronze":"standings";
   const mark=document.createElement("span");mark.className="elf-icon elf-icon--"+medal;mark.setAttribute("aria-hidden","true");
   const label=document.createElement("span");label.textContent="Position "+mine.position+" of "+data.length+" · "+standingNumber(mine.event_points_display,mine.event_points)+" championship points";place.append(mark,label);
  }
 }catch(e){if(state.race===r)host.innerHTML='<div class="empty">Standings unavailable.</div>';}
 finally{if(state.race===r)$("raceResultsRefresh").disabled=false;}
}
function setRaceResultStatus(status,message){
 $("raceResultStatus").dataset.status=status;
 $("raceResultStatusIcon").className="elf-icon elf-icon--"+({practice:"practice",preview:"practice",saving:"official-race",saved:"result-recorded",error:"notifications"}[status]||"practice");
 $("raceResultNotice").textContent=message;
}
// Day 24 has more metrics than the generic result grid. Group the received
// values into a compact mission summary and readable points ledger; never
// recompute or replace the score supplied by the game.
function displayVillageBreakdown(box,details){
 if(!details||typeof details!=="object")return;
 const amount=n=>n.toLocaleString("en-GB",{maximumFractionDigits:3});
 const valid=n=>Number.isFinite(n)&&n>=0;
 const section=(heading,kind,rows)=>{
  if(!rows.length)return;
  const panel=document.createElement("section"),title=document.createElement("h4"),list=document.createElement("dl");
  panel.className="village-breakdown-group village-breakdown-"+kind;title.textContent=heading;
  for(const [label,value,emphasis] of rows){
   const row=document.createElement("div"),term=document.createElement("dt"),definition=document.createElement("dd");
   if(emphasis)row.className="village-breakdown-total";term.textContent=label;definition.textContent=value;row.append(term,definition);list.append(row);
  }
  panel.append(title,list);box.append(panel);
 };
 const progress=[];
 for(const [key,label,suffix] of [["sleighGifts","Sleigh delivery"," / 12"],["trees","Cottages delivered"," / 7"],["gifts","Presents recovered"," / 19"],["carried","Undelivered presents",""],["secondsRemaining","Time remaining"," s"],["lives","Hearts left",""]]){
  if(valid(details[key]))progress.push([label,amount(details[key])+suffix]);
 }
 if(["easy","medium","hard"].includes(details.difficulty))progress.push(["Difficulty",({easy:"Easy",medium:"Medium",hard:"Difficult"})[details.difficulty]]);
 section("Village progress","progress",progress);
 const points=[];
 for(const [key,label] of [["pickupPoints","Present pickups"],["sleighPoints","Sleigh deliveries"],["cottagePoints","Cottage deliveries"],["deliveryTimePoints","Delivery time bonus"],["allCottagesPoints","All cottages bonus"],["completionPoints","Completion bonus"],["heartPoints","Remaining hearts bonus"]]){
  const n=details[key];if(valid(n))points.push([label,amount(n)+(n===1?" pt":" pts")]);
 }
 if(valid(details.baseScore))points.push(["Base points",amount(details.baseScore)+(details.baseScore===1?" pt":" pts"),true]);
 if(valid(details.multiplier))points.push(["Difficulty multiplier","×"+amount(details.multiplier),true]);
 section("How you earned your points","points",points);
}
function displayRaceResults(r,score,details){
 clearSharedRaceHeader();setInvadersRaceHeader(false);
 $("raceDialog").classList.add("results-active");$("raceDialog").classList.remove("potion-race");$("raceResults").dataset.mode=r.mode;$("raceResults").dataset.game=r.game.key;
 const report=$("humbugResultReport"),resultsInner=report.parentElement;if(r.game.key==="christmas-village-hunt")resultsInner.append(report);else resultsInner.prepend(report);
 $("raceResultEmblem").innerHTML=eventGlyph(r.day);
 $("raceTitle").textContent=r.game.name; // Keep the existing raceType and header identity.
 $("raceResultsTitle").textContent=r.game.name;
 $("raceResultScore").textContent=score.toLocaleString(undefined,{maximumFractionDigits:3});
 $("raceResultUnit").textContent=r.game.measure==="seconds"?"SECONDS":"POINTS";
 $("raceResultMode").textContent=r.mode==="official"?"OFFICIAL RESULT":r.mode==="preview"?"WORKSHOP EVENT TEST":"PRACTICE RESULT";
 $("raceResultPlace").replaceChildren();$("raceResultPlace").hidden=true;
 const box=$("raceResultDetails");box.replaceChildren();
 const schemas={
  "santas-sorting-shift":[["sorted","Parcels sorted",""],["bestStreak","Best streak",""],["stage","Stage reached"," / 12"],["errors","Hearts lost"," / 3"],["missed","Missed parcels",""],["lives","Hearts remaining"," / 3"]],
  "chimney-drop-in":[["distance","Depth"," m"],["distancePoints","Descent points"," pts"],["pickupPoints","Pickup & combo points"," pts"],["presents","Presents",""],["cookies","Cookies",""],["milk","Milk",""],["bestCombo","Best combo",""]],
  "workshop-watch":[["tracks","Tracks cleared"," / 3"],["waves","Waves cleared"," / 9"],["perfectWaves","Perfect waves",""],["defeated","Enemies defeated",""],["presents","Presents saved"," / 10"],["protectionBonus","Protection bonus"," pts"],["baseScore","Base score"," pts"]],
 "jigsaw":[["pieces","Pieces",""],["elapsed","Time"," s"]],
  "fourfold":[["groups","Groups found"," / 4"],["seals","Tiles unlocked",""],["mistakes","Mistakes",""],["elapsed","Completion time"," s"]],
  "tiny-ski-run":[["distance","Distance"," m"],["gates","Gates passed",""],["gatePoints","Gate bonus"," pts"]],
  "north-pole-pizzeria":[["served","Served",""],["perfect","Perfect cookies",""],["accuracy","Avg. accuracy","%"],["best","Best cookie"," pts"]],
  "santas-arrow-escape":[["boards","Puzzles cleared"," / 3"],["arrows","Arrows cleared",""],["mistakes","Mistakes",""],["hintsUsed","Hints used",""],["elapsed","Completion time"," s"]],
  "christmas-potion-sort":[["bottlePoints","Bottle points"," pts"],["orderPoints","Order completion bonus"," pts"],["efficiencyPoints","Unused move bonus"," pts"],["levels","Orders completed",""],["potions","Bottles completed",""],["unusedMoves","Unused moves earned",""],["moves","Moves used",""],["hints","Hints used"," / 3"]],
  "word-salad":[["words","Words found",""],["elapsed","Completion time"," s"],["hints","Hints used",""],["hintPenalty","Hint deduction","%"]],
  "shift-in-maze":[["relics","Treasures found",""],["target","Treasures required",""],["won","Won",""],["turns","Turns taken",""],["skipped","Turns skipped",""]],
  "snow-shoveller":[["cleared","Snow cleared","%"],["elapsed","Time"," s"],["helpers","Helpers rescued"," / 5"]],
  "snowball-knockdown":[["rounds","Rounds cleared",""],["reached","Round reached",""],["finalCans","Final-round cans knocked down",""],["finalTotal","Final-round total cans",""],["cans","Total cans knocked down",""],["throws","Snowballs thrown",""]],
  "ice-links":[["puzzles","Puzzles",""],["completed","Completed",""]]
 };
 const provisionalUnits={};
 if(workshop&&provisionalUnits[r.game.key])$("raceResultUnit").textContent=provisionalUnits[r.game.key];
 if(r.game.key==="christmas-village-hunt")displayVillageBreakdown(box,details);
 else if(details&&typeof details==="object"){
 if(r.game.key==="santas-sorting-shift"&&["time","miss","wrong"].includes(details.endReason)){const item=document.createElement("div"),l=document.createElement("small"),v=document.createElement("strong");l.textContent="Event ended";v.textContent=({time:"Two minutes complete",miss:"All hearts lost · missed parcel",wrong:"All hearts lost · wrong bay"})[details.endReason];item.append(l,v);box.append(item);}
 if(r.game.key==="christmas-potion-sort"){
  const {potions,levels,unusedMoves}=details;
  if([potions,levels,unusedMoves].every(n=>Number.isSafeInteger(n)&&n>=0))details={...details,bottlePoints:100*potions,orderPoints:500*levels,efficiencyPoints:10*unusedMoves};
 }
 if(["jigsaw","word-salad","shift-in-maze","workshop-watch","santas-arrow-escape","christmas-village-hunt"].includes(r.game.key)&&["easy","medium","hard"].includes(details.difficulty)){const item=document.createElement("div"),l=document.createElement("small"),v=document.createElement("strong");l.textContent=r.game.key==="jigsaw"?"Image difficulty":r.game.key==="shift-in-maze"?"AI difficulty":"Difficulty";v.textContent=({easy:"Easy",medium:"Medium",hard:"Difficult"})[details.difficulty];item.append(l,v);box.append(item);}
  for(const [key,label,suffix] of schemas[r.game.key]||[]){
   const n=details[key];if(!Number.isFinite(n)||n<0)continue;
   const item=document.createElement("div"),l=document.createElement("small"),v=document.createElement("strong");l.textContent=label;v.textContent=key==="won"?(n?"Yes":"No"):n+suffix;item.append(l,v);box.append(item);
  }
 }
 box.hidden=!box.childElementCount;$("raceResultStats").hidden=box.hidden;
 $("raceFrame").hidden=true;$("raceLoading").hidden=true;$("raceMessage").hidden=true;$("raceResults").hidden=false;$("raceResults").scrollTop=0;$("quitRace").textContent="Done";$("raceSettings").hidden=true;$("quitRace").focus({preventScroll:true});
 $("raceResultBoard").hidden=workshop;
 if(r.game.key==="christmas-potion-sort"){
  const result=$("raceResultUnit");result.textContent="GAME POINTS";
 }
 setRaceResultStatus(r.mode==="official"?"saving":workshop?"preview":"practice",workshop&&provisionalUnits[r.game.key]?"Test metric · scoring pending approval":r.mode==="official"?"Saving official result…":workshop?"Workshop · not ranked":"Practice · not ranked");
 $("raceResultsRefresh").onclick=()=>{void recoverPendingScores().then(()=>refreshRaceResults(r));};
}
// Keep the terminal gameplay view visible without delaying official score delivery.
// Puzzles need longer to read; arcade endings need time to show the last action.
function raceReviewDuration(key){
 if(key==="jigsaw")return 4800;
 return ["fourfold","word-salad","ice-links","santas-arrow-escape"].includes(key)?5000:3000;
}
function reviewFinishedRace(r){
 const frame=$("raceFrame"),quit=$("quitRace");
 r.celebrating=true;frame.inert=true;frame.style.pointerEvents="none";
 $("raceSettings").disabled=true;quit.disabled=false;quit.textContent="View Results";
 $("raceTitle").focus({preventScroll:true});
 return new Promise(resolve=>{
  let remaining=raceReviewDuration(r.game.key),started=null,timer=null,complete=false;
  const stop=()=>{if(timer!==null){clearTimeout(timer);timer=null;}if(started!==null){remaining=Math.max(0,remaining-(performance.now()-started));started=null;}};
  const finish=()=>{if(complete)return;complete=true;stop();document.removeEventListener("visibilitychange",visibility);r.finishReview=null;r.celebrating=false;resolve();};
  const visibility=()=>{stop();if(state.race!==r||remaining<=0){finish();return;}if(!document.hidden){started=performance.now();timer=setTimeout(finish,remaining);}};
  r.finishReview=finish;
  document.addEventListener("visibilitychange",visibility);visibility();
 });
}
async function finishedGame(event){
 const r=state.race;
 if(!r||event.origin!==location.origin||event.source!==$("raceFrame").contentWindow)return;
 const payload=event.data;
 if(payload?.type==="elflympics-how-to"&&payload.game===r.game.key&&!r.done){if(r.game.key==="santa-invaders"&&!sharedSettings)openSharedRaceSettings(r);openRaceHelp(r);return;}
 if(payload?.type==="elflympics-invaders-hud"&&r.game.key==="santa-invaders"&&payload.game===r.game.key&&!r.done){
  if(Number.isFinite(payload.score)&&payload.score>=0&&payload.score<=1000000000&&Number.isInteger(payload.lives)&&payload.lives>=0&&payload.lives<=3){
   const score=$("invadersRaceScore"),lives=$("invadersRaceLives");
   if(score&&lives){score.textContent=payload.score.toLocaleString();lives.textContent="♥ ".repeat(payload.lives).trim()||"—";}
  }
  return;
 }
 if(payload?.type==="elflympics-exit"&&payload.game===r.game.key){exitRace();return;}
 if(r.done||!payload||payload.game!==r.game.key)return;
 const practiceComplete=payload.type==="elflympics-practice-complete"&&r.mode==="practice";
 if(payload.type!=="elflympics-finish"&&!practiceComplete)return;
 if(r.mode==="official"&&(payload.version!==1||payload.attemptId!==r.attemptId))return;
 const score=Number(payload.score);if(!Number.isFinite(score)||score<0||score>1000000000)return;
 if(r.game.key==="santas-arrow-escape"){
  const d=payload.details,selected=["easy","medium","hard"].includes(r.options?.difficulty)?r.options.difficulty:"medium",rules={easy:[10,150,120000,62,51],medium:[15,250,150000,77,62],hard:[20,350,180000,92,72]}[selected];
  if(!d||d.difficulty!==selected||d.reason!=="complete"||d.boards!==3||![d.arrows,d.mistakes,d.hintsUsed,d.elapsedMs].every(Number.isSafeInteger)||d.arrows<=0||d.arrows>rules[3]||(r.mode!=="practice"&&d.arrows!==rules[4])||d.mistakes<0||d.hintsUsed<0||d.hintsUsed>1||d.elapsedMs<0||d.elapsed!==Math.round(d.elapsedMs/100)/10)return;
  const expected=Math.max(1,Math.round(10*(d.arrows*rules[0]+3*rules[1])*(rules[2]/(rules[2]+d.elapsedMs))*(1/(1+.08*d.mistakes+.15*d.hintsUsed))));
  if(score!==expected)return;
 }
 if(r.game.key==="workshop-watch"){
  const selected=["easy","medium","hard"].includes(r.options?.difficulty)?r.options.difficulty:"medium",multiplier=({easy:.8,medium:1,hard:1.3})[selected],d=payload.details;
  if(!d||d.difficulty!==selected||d.multiplier!==multiplier||!Number.isSafeInteger(d.baseScore)||d.baseScore<0||score!==Math.round(d.baseScore*multiplier))return;
 }
 r.done=true;
 if(r.mode==="practice")snowPracticeReward(r,score,payload.details);
 const save=r.mode==="official"?saveOfficialScore(r,score).then(()=>{r.saved=true;return null;},e=>e):Promise.resolve(null);
 if(r.exitConfirmPending)ElfConfirm.dismiss();
 if(raceHelp)closeRaceHelp();if(sharedSettings)closeSharedRaceSettings(false);
 // The save has already started. Keep the finished game visible and read-only.
 await reviewFinishedRace(r);
 if(state.race!==r)return;
 displayRaceResults(r,score,payload.details);
 if(r.mode==="official"){
  await save;if(state.race===r)showOfficialSaveStatus(r);if(r.saved)await loadPlayer();
 }
 if(state.race===r)await refreshRaceResults(r);
}
async function showBoard(day,name){
 state.boardDay=day;eventBoardToken++;eventBoardLast=0;eventBoardBusy=false;eventBoardSignature="";eventBoardUnchanged=0;homeLastInteraction=Date.now();
 $("boardTitle").textContent=name;$("eventTable").innerHTML='<div class="empty">Loading official standings…</div>';$("boardDialog").showModal();
 if(workshop){$("eventTable").innerHTML='<div class="empty">Workshop · unranked.</div>';return;}
 if(!ready){$("eventTable").innerHTML='<div class="empty">Standings unavailable.</div>';return;}
 if(!state.session){homeMessage($("eventTable"),"Sign in to view event rankings.");return;}
 await refreshEventBoard(true);
}
async function refreshEventBoard(force=false){
 if(workshop||!ready||!state.session||document.hidden||!$("boardDialog").open||eventBoardBusy||(!force&&Date.now()-eventBoardLast<boardInterval(eventBoardUnchanged)))return;
 const day=state.boardDay,user=state.session.user?.id,token=eventBoardToken;eventBoardBusy=true;eventBoardLast=Date.now();
 try{
  const archived=hallArchiveMode()&&state.view==="standings";const data=archived?(await readHallArchive()).events.filter(r=>Number(r.day)===Number(day)):await api("event_standings?select=position,display_name,result,result_display,event_points,event_points_display,player_id,avatar_config,team_flag&day=eq."+day+"&order=position.asc");
  if(token!==eventBoardToken||state.session?.user?.id!==user||!$("boardDialog").open)return;
  const signature=JSON.stringify(data);eventBoardUnchanged=signature===eventBoardSignature?eventBoardUnchanged+1:0;eventBoardSignature=signature;
  const markup=archived?hallArchiveEventTable(data||[],gameForEvent(day)?.measure):resultsTable(data||[],gameForEvent(day)?.measure),host=$("eventTable");if(host.innerHTML!==markup)host.innerHTML=markup;
 }catch(e){if(token===eventBoardToken&&!$("eventTable").querySelector("table"))homeMessage($("eventTable"),"Standings unavailable · retrying.");}
 finally{if(token===eventBoardToken)eventBoardBusy=false;}
}
$("boardDialog").addEventListener("close",()=>{eventBoardToken++;eventBoardBusy=false;state.boardDay=null;});
document.querySelectorAll("[data-nav]").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.nav==="events"&&state.view==="events")window.ElfArcadeHub?.returnToRoom?.();show(b.dataset.nav);}));
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>{const d=$(b.dataset.close);if(d?.open)d.close();}));
$("accountButton").onclick=()=>state.session?show("profile"):familyDevice?void openFamilyPicker():openAuth();
$("heroHow").onclick=()=>openJudgeIntro(true);
$("snowballButton").onclick=()=>void openSnowPreview();
$("authDialog").addEventListener("close",()=>{pendingAuthEvent=null;});
$("authDialog").addEventListener("cancel",e=>{if(authBusy)e.preventDefault();});
$("authSwitch").onclick=()=>{if(!authBusy)openAuth(state.authMode==="register"?"login":"register",true);};
$("authForm").addEventListener("input",()=>{saveAuthDraft($("authStatus").textContent,$("authStatus").dataset.error==="true");updateAuthControls();});
setInterval(()=>{if($("authDialog").open)updateAuthControls();},1000);
$("authForm").addEventListener("submit",async e=>{
 e.preventDefault();if(authBusy)return;const vals=new FormData(e.currentTarget),register=state.authMode==="register",beforeGeneration=authGeneration;if(register&&emailWait())return;
 setAuthBusy(true);authStatus(register?"Creating your account…":"Signing in…");
 try{
  if(register){
   const result=await signUp(String(vals.get("email")).trim(),String(vals.get("password")),String(vals.get("display_name")).trim());
   if(result.kind==="confirmation"){setEmailWait(60);openAuth("login",true);}
   else if(result.kind==="existing")openAuth("login",true);
   authStatus(result.message);
  }else{await signIn(String(vals.get("email")).trim(),String(vals.get("password")));authStatus("Signed in successfully.");}
  if(state.session){const pending=pendingAuthEvent;pendingAuthEvent=null;clearAuthDraft();await routeSignedIn(pending);}
 }catch(err){if(state.session&&authGeneration!==beforeGeneration){handleSessionCheckFailure(err,authGeneration);}else if(register)emailFailure(err);else{const f=$("authForm");f.elements.password.value="";window.elfMaskPasswords?.(f);authStatus(verifiedRecoveryEmail?"Check the new password for "+verifiedRecoveryEmail+". Use the eye button to check what you typed and try again.":friendlyAuthError(err),true);}}
 finally{setAuthBusy(false);}
});
async function requestAccountEmail(kind){
 if(authBusy||emailWait())return;
 if(!ready){authStatus("Accounts are not connected.",true);return;}
 const input=$("authForm").elements.email,email=input.value.trim();
 if(!email||!input.checkValidity()){authStatus("Enter your email address first.",true);input.focus();return;}
 setAuthBusy(true);authStatus(kind==="recover"?"Requesting a password reset email…":"Requesting a confirmation email…");
 try{
  const redirect=encodeURIComponent(authRedirect());
  if(kind==="recover")await authRequest("recover?redirect_to="+redirect,{email});
  else await authRequest("resend?redirect_to="+redirect,{type:"signup",email});
  setEmailWait(60);if(state.authMode==="register")openAuth("login",true);
  authStatus(kind==="recover"?"If an account exists for this email, a password reset has been requested. Allow up to 5 minutes and check junk or spam. Open the newest reset link, then choose a new password.":"If this email has an unconfirmed account, a confirmation email has been requested. Allow up to 5 minutes and check junk or spam. Open the newest confirmation link before signing in.");
 }catch(err){emailFailure(err);}
 finally{setAuthBusy(false);}
}
$("resetPassword").onclick=()=>requestAccountEmail("recover");
$("resendConfirmation").onclick=()=>requestAccountEmail("confirmation");
function configureRecovery(forced){
 const d=$("recoveryDialog"),f=$("recoveryForm");
 d.querySelector("h2").textContent=forced?"Choose your own password":"Choose a new password";
 d.querySelector(".auth-modal-scroll > p").textContent=forced?"Your administrator set a temporary password. Choose a new password with at least 12 characters, including letters and numbers." :"Enter your new password. We'll sign you in to the same account.";
 f.elements.new_password.minLength=forced?12:8;f.elements.confirm_password.minLength=forced?12:8;
 $("recoveryCancel").textContent=forced?"Sign out":"Cancel recovery";
}
function setRecoveryBusy(value){recoveryBusy=value;$("recoverySubmit").disabled=value||recoveryExpired;$("recoveryCancel").disabled=value;for(const name of ["new_password","confirm_password"])$("recoveryForm").elements[name].readOnly=value;}
async function readRecoveryIdentity(access){
 if(recoveryIdentityFlight?.access===access)return recoveryIdentityFlight.promise;
 const promise=(async()=>{const headers={apikey:conf.publishableKey,Authorization:"Bearer "+access, "Content-Type":"application/json"},check=await authFetch("user",{headers,cache:"no-store"});
  if(!check.ok){if(check.status===401||check.status===403)throw expiredSessionError("Your recovery link has expired. Request another link.");throw Error("Could not check your recovery account. Try again.");}
  const user=await check.json();if(!user?.id||typeof user.email!=="string"||!user.email.includes("@"))throw Error("Could not identify the recovery account.");
  if(recoveryToken!==access)throw Error("Recovery account changed.");recoveryIdentity={access,user};return user;
 })();recoveryIdentityFlight={access,promise};try{return await promise;}finally{if(recoveryIdentityFlight?.promise===promise)recoveryIdentityFlight=null;}
}
function showRecoveryForm(forced=false){
 recoveryExpired=false;setRecoveryBusy(false);configureRecovery(forced);$("recoveryForm").reset();window.elfMaskPasswords?.($("recoveryForm"));$("recoveryStatus").textContent="";$("recoveryIdentity").textContent="Checking your account…";
 if(!$("recoveryDialog").open)$("recoveryDialog").showModal();
 const access=recoveryToken;if(access)void readRecoveryIdentity(access).then(user=>{if(recoveryToken===access){$("recoveryIdentity").textContent="Account: "+user.email;if(user.app_metadata?.elf_force_password_change===true)configureRecovery(true);}}).catch(err=>{if(recoveryToken!==access)return;if(invalidAuth(err)){recoveryExpired=true;$("recoveryIdentity").textContent="This reset link has expired or already been used.";$("recoveryStatus").textContent="Sign in with your password, or request a fresh reset link.";$("recoveryCancel").textContent="Back to sign in";$("recoverySubmit").disabled=true;}else $("recoveryIdentity").textContent="We'll confirm your account before updating the password.";});
}
function openForcedPasswordChange(){
 recoveryToken=state.session?.access_token||null;recoveryIdentity=null;
 clearPlaying();saveFamilyDevice(null);
 if($("authDialog").open)$("authDialog").close();if(familyDialog.open)familyDialog.close();if(welcomeDialog.open)welcomeDialog.close();
 showRecoveryForm(true);
}
function cancelRecovery(){
 if(recoveryBusy)return;const old=recoveryToken,expired=recoveryExpired;recoveryToken=null;recoveryIdentity=null;recoveryExpired=false;
 if(old&&!expired)void authFetch("logout?scope=local",{method:"POST",headers:{apikey:conf.publishableKey,Authorization:"Bearer "+old}}).catch(()=>{});
 $("recoveryForm").reset();window.elfMaskPasswords?.($("recoveryForm"));$("recoveryDialog").close();configureRecovery(false);clearAuthDraft();openAuth();
}
const installedAccountApp=()=>navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;
function recoveryLoginFailure(err){return "Password update accepted, but sign-in was not confirmed. Enter your new password and try again."+(installedAccountApp()?"":" You can also sign in with it in your existing Home Screen app.");}
function showRecoverySuccess(email){if(installedAccountApp()){toast("Password updated. You are signed in.");return;}if(!$("recoverySuccessDialog").open){$("recoverySuccessEmail").textContent=email;$("recoverySuccessDialog").showModal();}}
$("recoverySuccessDone").onclick=()=>$("recoverySuccessDialog").close();
function openVerifiedRecoveryLogin(email,message,error=false){
 clearAuthDraft();openAuth("login");verifiedRecoveryEmail=email;const f=$("authForm");f.elements.email.value=email;f.elements.email.readOnly=true;f.elements.password.value="";window.elfMaskPasswords?.(f);
 $("authDifferentAccount").hidden=false;authStatus(message,error);updateAuthControls();
}
$("authDifferentAccount").onclick=()=>{if(!authBusy){clearAuthDraft();openAuth("login");}};
$("recoveryCancel").onclick=cancelRecovery;
$("recoveryDialog").addEventListener("cancel",e=>{e.preventDefault();cancelRecovery();});
$("recoveryForm").addEventListener("submit",async e=>{
 e.preventDefault();if(recoveryBusy||recoveryExpired)return;const f=e.currentTarget,pw=f.elements.new_password.value,confirmPw=f.elements.confirm_password.value,status=$("recoveryStatus");
 if(pw!==confirmPw){status.textContent="Passwords do not match.";return;}
 if(!recoveryToken){status.textContent="Recovery link expired. Request another link.";return;}
 setRecoveryBusy(true);status.textContent="Updating password…";
 let changed=false,email=null;
 try{
  const access=recoveryToken,headers={apikey:conf.publishableKey,Authorization:"Bearer "+access,"Content-Type":"application/json"};
  const user=await readRecoveryIdentity(access);email=user.email;$("recoveryIdentity").textContent="Account: "+email;
  const forced=user.app_metadata?.elf_force_password_change===true;
  if(forced){configureRecovery(true);if(pw.length<12||new TextEncoder().encode(pw).length>72||!/[A-Za-z]/.test(pw)||!/\d/.test(pw)){status.textContent="Use at least 12 characters, including letters and numbers (maximum 72 bytes).";return;}}
  if(recoveryToken!==access)return;
  const r=await (forced?accountFetch(base+"/rest/v1/rpc/elf_finish_temporary_password",{method:"POST",headers,body:JSON.stringify({p_password:pw})}):authFetch("user",{method:"PUT",headers,body:JSON.stringify({password:pw})}));
  const body=await r.json().catch(()=>({}));if(!r.ok||(forced?body!==true:body.id!==user.id))throw Error(body.msg||body.message||"Password could not be updated. Request a new recovery link if expired.");
  changed=true;recoveryToken=null;recoveryIdentity=null;f.reset();window.elfMaskPasswords?.(f);clearAuthDraft();saveFamilyDevice(null);status.textContent="Password updated. Signing you in…";
  // Exactly one normal password sign-in for the verified recovery account.
  // No password is saved; normal family/PIN and moderation checks still apply.
  try{await signIn(email,pw,user.id);}catch(err){$("recoveryDialog").close();configureRecovery(false);openVerifiedRecoveryLogin(email,recoveryLoginFailure(err),true);return;}
  $("recoveryDialog").close();configureRecovery(false);
  try{await routeSignedIn();if(state.session?.user?.id===user.id&&!familyAuthPending&&!moderationLocked()&&!familyDevice)showRecoverySuccess(email);}catch(err){handleSessionCheckFailure(err,authGeneration);}
 }catch(err){if(changed&&email){$("recoveryDialog").close();openVerifiedRecoveryLogin(email,"Password updated. Sign in with your new password.",false);}else status.textContent=friendlyAuthError(err);}
 finally{setRecoveryBusy(false);}
});

let changePasswordOwner=null,changePasswordBusy=false;
function openChangePassword(){
 if(moderationLocked()||state.race||changePasswordBusy)return;
 if(!workshop&&(!state.session?.user?.id||!state.session.user.email||familyChild()))return;
 changePasswordOwner=workshop?"workshop":state.session.user.id;
 $("changePasswordForm").reset();$("changePasswordStatus").textContent="";
 if(!$("changePasswordDialog").open)$("changePasswordDialog").showModal();
}
function closeChangePassword(){
 if(changePasswordBusy)return;
 $("changePasswordForm").reset();$("changePasswordStatus").textContent="";changePasswordOwner=null;$("changePasswordDialog").close();
}
$("changePasswordCancel").onclick=closeChangePassword;
$("changePasswordDialog").addEventListener("cancel",e=>{e.preventDefault();closeChangePassword();});
$("changePasswordDialog").addEventListener("close",()=>{$("changePasswordForm").reset();changePasswordOwner=null;});
$("changePasswordForm").onsubmit=async e=>{
 e.preventDefault();if(changePasswordBusy||moderationLocked())return;
 const form=e.currentTarget,owner=changePasswordOwner,current=form.elements.current_password.value,pw=form.elements.new_password.value,confirmation=form.elements.confirm_password.value,out=$("changePasswordStatus");
 if(!owner||(!workshop&&state.session?.user?.id!==owner))return;
 if(pw!==confirmation){out.textContent="Passwords do not match.";return;}
 if(pw.length<12||new TextEncoder().encode(pw).length>72||!/[A-Za-z]/.test(pw)||!/\d/.test(pw)){out.textContent="Use at least 12 characters with letters and numbers (maximum 72 bytes).";return;}
 if(current===pw){out.textContent="Choose a password different from your current one.";return;}
 if(workshop){form.reset();out.textContent="Workshop preview: password change simulated. No account was changed.";return;}
 const email=state.session.user.email,originalToken=state.session.access_token;
 let fresh=null,changed=false;
 changePasswordBusy=true;$("changePasswordSubmit").disabled=true;$("changePasswordCancel").disabled=true;out.textContent="Updating password…";
 form.reset();
 const logout=async(token,scope="local")=>{if(token)await fetch(base+"/auth/v1/logout?scope="+scope,{method:"POST",headers:{apikey:conf.publishableKey,Authorization:"Bearer "+token}}).catch(()=>{});};
 try{
  fresh=await authRequest("token?grant_type=password",{email,password:current});
  if(!fresh?.access_token||fresh.user?.id!==owner||state.session?.user?.id!==owner||changePasswordOwner!==owner||moderationLocked())throw Error("Sign in again before changing your password.");
  if(fresh.user.app_metadata?.elf_force_password_change===true)throw Error("A temporary password is active. Sign in again to choose your new password.");
  const response=await fetch(base+"/auth/v1/user",{method:"PUT",headers:{apikey:conf.publishableKey,Authorization:"Bearer "+fresh.access_token,"Content-Type":"application/json"},body:JSON.stringify({password:pw})});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||result.id!==owner)throw Error(result.msg||result.message||"Password could not be updated. Try again.");
  changed=true;
  // The account password has changed. Clear the remembered device on this browser.
  if(familyDevice&&state.session?.user?.id===owner){try{await familyRequest({action:"forget"},true);}catch(_){}}
  await logout(fresh.access_token,"global");await logout(originalToken);
  if(state.session?.user?.id===owner&&!moderationLocked()){
   saveFamilyDevice(null);clearPlaying();$("changePasswordDialog").close();openAuth("login");$("authForm").elements.email.value=email;authStatus("Password updated. Sign in with your new password.");
  }
 }catch(err){if(!changed)out.textContent=err?.code==="invalid_credentials"?"Current password is incorrect.":friendlyAuthError(err);}
 finally{if(fresh?.access_token&&!changed)await logout(fresh.access_token);changePasswordBusy=false;$("changePasswordSubmit").disabled=false;$("changePasswordCancel").disabled=false;}
};

$("practiceButton").onclick=()=>entryChooseMode("practice");
$("officialButton").onclick=()=>entryChooseMode("event");
$("entryBack").onclick=entryBack;$("entryHelpClose").onclick=closeRaceHelp;$("startEventButton").onclick=entryStart;$("raceRetryBack").onclick=()=>{if(protectedRaceLoad(state.race)&&state.race.loadFailed&&!state.race.launchStarted)retryRaceLoad();else void exitRace();};
$("eventDialog").addEventListener("cancel",e=>{e.preventDefault();entryBack();});
$("quitRace").onclick=()=>{const r=state.race;if(r?.finishReview)r.finishReview();else void exitRace();};
$("raceSettings").onclick=()=>openSharedRaceSettings();$("sharedSettingsClose").onclick=()=>closeSharedRaceSettings();$("sharedRaceSettingsDialog").addEventListener("cancel",e=>{e.preventDefault();closeSharedRaceSettings();});$("sharedRaceSettingsDialog").addEventListener("close",()=>{if(sharedSettings&&!$("sharedRaceSettingsDialog").open)closeSharedRaceSettings();});$("sharedHowTo").onclick=()=>{if(sharedSettings)openRaceHelp(sharedSettings.race);};$("sharedSoundCheck").onchange=e=>{const s=sharedSettings;if(!s)return;const desired=e.currentTarget.checked,old=readRaceSound(s);if(old!==null&&old!==desired){if(s.adapter[2])settingsSoundButton(s)?.click();else s.doc.defaultView.ElfRaceAudio?.setEnabled(desired);}paintSharedSound();};
$("raceDialog").addEventListener("cancel",e=>{e.preventDefault();exitRace();});
// Native WebKit selection can steal a gameplay gesture in Safari and installed PWAs.
const protectedRaceDocuments=new WeakSet();
function installRaceSelectionGuard(doc,root=doc?.documentElement){
 if(!doc?.head||!root||protectedRaceDocuments.has(root)||(root===doc.documentElement&&root.dataset.elfNativeSelectionGuard==='1'))return;
 protectedRaceDocuments.add(root);
 const scope=root===doc.documentElement?"html":"#raceDialog";
 const editable='textarea,input:not([type]),input[type="text"],input[type="search"],input[type="email"],input[type="url"],input[type="tel"],input[type="password"],input[type="number"],[contenteditable]:not([contenteditable="false"])';
 const style=doc.createElement("style");
 style.textContent=scope+","+scope+" *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important;-webkit-tap-highlight-color:transparent!important;}"+
  scope+" :is("+editable+"),"+scope+" :is("+editable+") *{-webkit-user-select:text!important;user-select:text!important;-webkit-touch-callout:default!important;}";
 doc.head.append(style);
 const element=n=>n?.nodeType===1?n:n?.parentElement;
 const inside=n=>!!element(n)&&root.contains(element(n));
 const canEdit=n=>!!element(n)?.closest(editable);
 const clearSelection=()=>{
  const selection=doc.defaultView?.getSelection();
  if(!selection||selection.isCollapsed||(!inside(selection.anchorNode)&&!inside(selection.focusNode))||canEdit(selection.anchorNode)||canEdit(selection.focusNode))return;
  selection.removeAllRanges();
  doc.dispatchEvent(new Event("elf-native-selection-cleared"));
 };
 root.addEventListener("selectstart",e=>{if(!canEdit(e.target)){e.preventDefault();clearSelection();}},true);
 root.addEventListener("contextmenu",e=>{if(!canEdit(e.target)){e.preventDefault();clearSelection();}},true);
 doc.addEventListener("selectionchange",clearSelection);
}
installRaceSelectionGuard(document,$("raceDialog"));
// Remove GameBox-only exit links inside the locally hosted games. Elflympics owns navigation.
// Pages removes .html from this one explicit race entry. Keep strict race/attempt
// query and origin identity; only accept the known canonical alias for Day 24.
function raceFrameMatches(r,doc){
 if(doc.URL===r.frameUrl)return true;
 if(r.game.key!=="christmas-village-hunt")return false;
 try{
  const expected=new URL(r.frameUrl,location.href),actual=new URL(doc.URL,location.href);
  return expected.origin===location.origin&&actual.origin===expected.origin&&
   expected.pathname==="/games/christmas-village-hunt/v4.html"&&
   actual.pathname==="/games/christmas-village-hunt/v4"&&
   actual.search===expected.search&&actual.hash===expected.hash;
 }catch{return false;}
}
$("raceFrame").addEventListener("load",()=>{
 const doc=$("raceFrame").contentDocument;
 if(!doc||!state.race||doc.URL==="about:blank")return;
 const r=state.race,epoch=r.loadEpoch;
 if(protectedRaceLoad(r)){
  if(r.loadFailed||r.launchStarted||r.loadingEpoch===epoch)return;
  // Ignore a stale iframe load from an earlier retry.
  if(!raceFrameMatches(r,doc))return;
  r.loadingEpoch=epoch;
 }
 installRaceSelectionGuard(doc);
 if(state.race&&doc.body&&doc.head){
  doc.body.classList.add("elf-cozy-ui","elf-frost-ui");
  if(!doc.getElementById("elfCozyTheme")){
   const theme=doc.createElement("link");theme.id="elfCozyTheme";theme.rel="stylesheet";theme.href=new URL("./assets/elflympics-ui/theme.css?v=4",location.href).href;doc.head.append(theme);
  }
  if(!doc.getElementById("elfFrostTheme")){
   const frost=doc.createElement("link");frost.id="elfFrostTheme";frost.rel="stylesheet";frost.href=new URL("./assets/elflympics-ui/frost-w4.css?v=7",location.href).href;doc.head.append(frost);
  }
 }
 doc.querySelectorAll("a[href]").forEach(a=>{
  const label=(a.getAttribute("aria-label")||"")+" "+(a.textContent||"");
  if(/back to gamebox|return to gamebox|gamebox home/i.test(label))a.remove();
 });
 void launchManagedGame(doc,r,epoch).then(()=>{if(currentRaceLoad(r,epoch,doc)){bindSharedRaceHeader(doc,r);focusRaceGameplay(r);}}).catch(e=>{if(!currentRaceLoad(r,epoch,doc))return;if(protectedRaceLoad(r)&&!r.launchStarted){raceLoadFailure(r,epoch,e.message);return;}$("raceLoadingText").textContent="Unable to start this event. "+e.message;$("raceRetryBack").textContent="Back";$("raceRetryBack").hidden=false;});
});
window.addEventListener("message",finishedGame);
window.addEventListener("pageshow",e=>{if(e.persisted&&ready&&state.session)void loadPlayer();if($("authDialog").open)updateAuthControls();});
// Update the day and unlocks if the page remains open across UK midnight.
// Only visible, signed-in leaderboard screens request data. No Workers or scheduled jobs.
document.addEventListener("visibilitychange",()=>{const podium=$("championshipPodium");if(podium)podium.dataset.paused=String(document.hidden||state.view!=="standings");});
function finaleExclusive(){return document.documentElement.classList.contains("elf-finale-exclusive");}
function refreshVisibleBoards(){if(document.hidden||finaleExclusive())return;if($("boardDialog").open)void refreshEventBoard();else if(homeVisible())void refreshHomeBoards();else if(state.view==="standings")void refreshFullStandings();}
setInterval(()=>{if(document.hidden||finaleExclusive())return;void trackDailyVisit();void winterRefresh();if(snowPreviewEnabled())snowPreviewPaint();refreshFinalCalendarClock();window.ElfArcadeHub?.tick?.();if(!workshop&&!state.race&&["home","events","standings"].includes(state.view))void loadEvents();refreshVisibleBoards();},5000);
// Refresh across both cutoffs without disturbing an active race or score recovery.
let lastFinalClockPhase="";
function refreshFinalCalendarClock(){
 const phase=finalCalendarPhase();if(lastFinalClockPhase===phase&&calendarRevision.split("|").slice(0,2).join("|")===phase)return;const changed=lastFinalClockPhase!==""&&lastFinalClockPhase!==phase;lastFinalClockPhase=phase;
 calendarRevision="";homeBoardLast=0;if(finalEventsLocked()&&!finalBoardReady())fullBoardLast=0;renderCalendar();renderChampionshipPodium();if(changed)window.ElfArcadeHub?.tick?.(true);
 if($("eventDialog").open&&!raceHelp&&!state.race){
  if(finalEventsLocked()){$("eventDialog").close();state.selected=null;toast("The Elflympics 2026 events are now locked.");}
  else if(newOfficialClosed()){$("officialButton").disabled=true;if(state.selected?.mode!=="practice")$("startEventButton").disabled=true;if(state.selected?.step==="how")showEventNotice(eventAttemptNotice(state.selected.day));}
 }
}
window.addEventListener("focus",refreshFinalCalendarClock);document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshFinalCalendarClock();});
window.addEventListener("online",retryEventScheduleOnReturn);
window.addEventListener("focus",retryEventScheduleOnReturn);
document.addEventListener("visibilitychange",retryEventScheduleOnReturn);
for(const type of ["pointerdown","keydown","touchstart"])document.addEventListener(type,()=>{const wasIdle=Date.now()-homeLastInteraction>600000;homeLastInteraction=Date.now();if(wasIdle){homeUnchanged=0;fullBoardUnchanged=0;eventBoardUnchanged=0;refreshVisibleBoards();}},{passive:true});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){if($("authDialog").open)updateAuthControls();homeLastInteraction=Date.now();homeUnchanged=0;refreshVisibleBoards();void trackDailyVisit();}});
window.addEventListener("focus",()=>{homeLastInteraction=Date.now();refreshVisibleBoards();void trackDailyVisit();});
document.addEventListener("close",e=>{setTimeout(refreshVisibleBoards,0);setTimeout(awardPump,0);if(e.target.id==="eventDialog"&&!state.race&&eventRewardMain())setTimeout(()=>{if(eventRewardMain()&&!state.race&&!document.querySelector("dialog[open]"))void winterRefresh(true);},0);else setTimeout(()=>void eventRewardPump(),0);},true);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)void loadEarlyAccess();});
window.addEventListener("focus",()=>void loadEarlyAccess());
setInterval(()=>{if(!document.hidden)void loadEarlyAccess();},60000);
function handleSessionCheckFailure(err,generation){
 if(generation!==authGeneration||!state.session||moderationLocked()||signOutBusy)return;
 if(invalidAuth(err)){
  const email=state.session.user?.email||"",hadFamily=!!familyDevice;clearPlaying();if($("accountReconnectDialog").open)$("accountReconnectDialog").close();clearAuthDraft();
  if(hadFamily){void openFamilyPicker();return;}
  openAuth("login");$("authForm").elements.email.value=email;authStatus("Your sign-in expired. Sign in again to the same account.",true);return;
 }
 // A temporary failure is not a sign-out. Keep the verified remembered
 // session (if any); fail closed for all gameplay until account checks pass.
 familyAuthPending=true;storageSet(state.session);sessionRetryAt=Date.now()+3000;
 const d=$("accountReconnectDialog");$("accountReconnectStatus").textContent="Your account is still on this device. Check your connection and try again.";
 if($("authDialog").open)$("authDialog").close();if(welcomeDialog.open)welcomeDialog.close();
 if(!d.open)d.showModal();
}
async function retryStoredSession(){
 if(!state.session||signOutBusy||recoveryToken||moderationLocked())return;
 if(sessionReconnectFlight)return sessionReconnectFlight;
 const generation=authGeneration;
 const promise=(async()=>{try{
  familyAuthPending=true;await ensureSession();if(generation!==authGeneration||!state.session)return;
  const token=state.session.access_token,response=await authFetch("user",{headers:{apikey:conf.publishableKey,Authorization:"Bearer "+token},cache:"no-store"});
  if(generation!==authGeneration||!state.session)return;
  if(!response.ok){if(response.status===401||response.status===403)throw expiredSessionError();throw Error("Could not check your account. Try again.");}
  const user=await response.json();if(!user?.id||state.session.user?.id&&state.session.user.id!==user.id)throw Error("Could not confirm your account. Try again.");
  state.session.user=user;storageSet(state.session);
  if($("accountReconnectDialog").open)$("accountReconnectDialog").close();
  await routeSignedIn();updateAuthUI();if(authLinkError&&state.session&&!familyAuthPending){toast("That email link has expired or already been used. You are still signed in.");authLinkError="";}
 }catch(err){handleSessionCheckFailure(err,generation);}finally{$("accountReconnectRetry").disabled=false;}})();
 sessionReconnectFlight=promise;try{return await promise;}finally{if(sessionReconnectFlight===promise)sessionReconnectFlight=null;}
}
$("accountReconnectRetry").onclick=()=>{$("accountReconnectRetry").disabled=true;$("accountReconnectStatus").textContent="Checking your account…";void retryStoredSession();};
$("accountReconnectSignOut").onclick=()=>void profileSignOut();
$("accountReconnectDialog").addEventListener("cancel",e=>e.preventDefault());
function retryAccountOnReturn(){if($("accountReconnectDialog").open&&!document.hidden&&Date.now()>=sessionRetryAt)void retryStoredSession();}
window.addEventListener("online",retryAccountOnReturn);window.addEventListener("focus",retryAccountOnReturn);document.addEventListener("visibilitychange",retryAccountOnReturn);
async function boot(){
 // Explicit Workshop URL replays the actual player tour without signing in,
 // writing acknowledgements, running account RPCs or sending notifications.
 if(conf.isolated&&location.hostname==="elflympics-workshop-2026.pages.dev"&&new URLSearchParams(location.search).get("preview-update")==="1"){openVillageReleaseTour(true);return;}
 if(workshop){$("workshopRibbon").hidden=false;document.querySelector("footer").textContent="ELFLYMPICS 2026 · WORKSHOP W10.11";document.querySelector("#eventsView .page-banner p").textContent="Choose a day and discover your next challenge.";}
 state.session=workshop||familyDevice?null:storageGet();persistentOwner=state.session?.user?.app_metadata?.elf_family_child===true?null:state.session?.user?.id||null;if(state.session)familyAuthPending=true;
 const hash=workshop?new URLSearchParams():new URLSearchParams(location.hash.replace(/^#/,""));
 if(hash.has("access_token")&&hash.has("refresh_token")){
  if(hash.get("type")==="recovery"){
   recoveryToken=hash.get("access_token");recoveryIdentity=null;authGeneration++;persistentOwner=null;state.session=null;storageSet(null);
   history.replaceState(null,"",location.pathname+location.search);
  }else{
   saveFamilyDevice(null);familyAuthPending=true;acceptSession({access_token:hash.get("access_token"),refresh_token:hash.get("refresh_token"),expires_in:Number(hash.get("expires_in"))||3600});history.replaceState(null,"",location.pathname+location.search);toast("Email confirmed. Welcome to Elflympics.");
  }
 }else if(hash.has("error")||hash.has("error_code")){
  history.replaceState(null,"",location.pathname+location.search);authLinkError="This email link has expired or already been used. Sign in if you already confirmed your email, or request a new confirmation or password reset email.";
 }
 // Render and make navigation interactive immediately. Network setup runs in parallel.
 updateAuthUI();render();
 if(moderationPreview())return;
 installModerationChecks();
 if(recoveryToken)showRecoveryForm(false);
 const eventsPromise=loadEvents().then(()=>renderCalendar());
 if(ready&&state.session)void retryStoredSession();
 void eventsPromise.then(()=>{
  // The isolated Village has substantial initial artwork and account work.
  // Warm tutorials only when the Events tab is actually entered or targeted.
  if(expandedFeatures)return;
  const open=finalEventsLocked()?[]:state.events.filter(e=>e.is_published&&isOpen(e.day)&&getGame(e.game_key));
  const preferred=workshop?open.slice(0,2):open.slice(-2);for(const e of preferred)prewarmGame(getGame(e.game_key));
 });
 if(workshop){
  let seenOpening=false;try{seenOpening=localStorage.getItem(introCompleteKey)==="1";}catch(e){}
  if(!seenOpening&&!document.querySelector("dialog[open]")){introReplay=false;setIntroStage(false);welcomeDialog.showModal();}
 }else if(!state.session&&!recoveryToken){if(familyDevice)void openFamilyPicker();else showWelcomeOrSignIn();}
}
for(const type of ["pointerover","focusin","touchstart"]){document.addEventListener(type,e=>{const b=e.target.closest?.("button[data-event]");if(!b||b.disabled)return;const day=Number(b.dataset.event),g=gameForEvent(day);if(g&&!finalEventsLocked()&&isOpen(day))queueGameWarm(g,type==="pointerover"?90:0);},{passive:true});}
if(window.ElfJudges?.preload)void ElfJudges.preload();


/* Family Clubhouse V2: remembered family sign-in; PINs and playing sessions are never persisted. */
const familyChild=()=>state.session?.user?.app_metadata?.elf_family_child===true;
const familyKey="elflympics-family-device-v2";
let familyPlay=false,familyAuthPending=false,familyDevice=null,familyBusyFlag=false,familyLastHidden=0;
try{const d=JSON.parse(localStorage.getItem(familyKey)||"null");if(/^fc2_[a-f0-9]{64}$/.test(d?.token||""))familyDevice=d;localStorage.removeItem("elflympics-family-codes-v1");}catch(_){}
function saveFamilyDevice(d){familyDevice=d;try{if(d)localStorage.setItem(familyKey,JSON.stringify(d));else localStorage.removeItem(familyKey);}catch(_){}}
const familyDialog=document.createElement("dialog");
familyDialog.id="familyClubhouseDialog";familyDialog.className="dialog";document.body.append(familyDialog);
let familyMustChoose=false,familySwitching=false,familyPickerRevision=0;
function canCancelFamilySwitch(){return familySwitching&&familyPlay&&!!state.session?.user?.id;}
function cancelFamilySwitch(){if(!canCancelFamilySwitch()||familyBusyFlag)return;familySwitching=false;familyMustChoose=false;familyPickerRevision++;if(familyDialog.open)familyDialog.close();}
familyDialog.addEventListener("cancel",e=>{if(familyMustChoose||familyBusyFlag)e.preventDefault();});
familyDialog.addEventListener("close",()=>{if(!familyDialog.open){familySwitching=false;familyPickerRevision++;familyDialog.replaceChildren();}});
function familyModal(title,content,locked=false){
 familyMustChoose=locked;
 familyDialog.innerHTML='<div class="modal">'+(locked?'':'<button class="close" type="button" aria-label="Close" data-family-close>×</button>')+'<div class="auth-modal-scroll"><img class="modal-crest" src="./assets/elflympics-logo-approved.png" alt="Elflympics"><span class="kicker dark">FAMILY CLUBHOUSE</span><h2>'+clean(title)+'</h2>'+content+'</div></div>';
 familyDialog.querySelectorAll("#familyManageForm,#familyResetForm").forEach(form=>window.elfAttachPasswordVisibility?.(form));
 familyDialog.querySelector("[data-family-close]")?.addEventListener("click",()=>{if(familyBusyFlag)return;if(canCancelFamilySwitch())cancelFamilySwitch();else familyDialog.close();});
 if(!familyDialog.open)familyDialog.showModal();
}
function familyStatus(message,error=false){const el=familyDialog.querySelector("[data-family-status]");if(el){el.textContent=message;el.dataset.error=String(error);}}
function familyBusy(on){familyBusyFlag=on;familyDialog.querySelectorAll("button,input").forEach(x=>x.disabled=on);}
async function familyRequest(body,device=false){
 if(!device)await ensureSession();
 const token=device?familyDevice?.token:state.session?.access_token;
 if(!token)throw Error("Sign in again.");
 const r=await accountFetch(base+"/functions/v1/family-clubhouse",{method:"POST",headers:{"apikey":conf.publishableKey,"Authorization":"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(body)});
 const j=await r.json().catch(()=>({}));if(!r.ok){const err=Error(j.error||"Family Clubhouse is temporarily unavailable.");err.status=r.status;throw err;}return j;
}
function clearPlaying(){
 authGeneration++;persistentOwner=null;clearCompetitorMessages();
 window.ElfNotifications?.setAccount(null);
 activeFlagOverride=null;
 resetEarlyAccess();state.session=null;state.profile=null;state.attempts=[];state.standings=[];state.selected=null;
 homeBoardVersion++;homeBoardLast=0;homeBoardBusy=false;homeOverallRows=null;homeLastSuccess=0;homeBoardSignature="";homeUnchanged=0;homeFailed=false;fullBoardLast=0;eventBoardLast=0;calendarRevision="";
 familyPlay=false;familyAuthPending=false;storageSet(null);updateAuthUI();renderCalendar();renderStandings();renderClubhouseEvent();
}
async function familyEndSession(){
 const old=state.session,generation=authGeneration;
 if(old?.access_token)await authFetch("logout?scope=local",{method:"POST",headers:{"apikey":conf.publishableKey,"Authorization":"Bearer "+old.access_token}}).catch(()=>{});
 if(generation===authGeneration)clearPlaying();
}
async function forgetFamily(){
 if(state.race)return;
 if(familyDevice){try{await familyRequest({action:"forget"},true);}catch(e){if(e.status!==401)toast("Could not revoke the family device remotely; this device is being signed out.");}}
 await familyEndSession();saveFamilyDevice(null);
 familyMustChoose=false;if(familyDialog.open)familyDialog.close();show("home");openAuth("login");
}
function pickerError(e){
 const cancellable=canCancelFamilySwitch();
 if(e.status===401){familySwitching=false;clearPlaying();saveFamilyDevice(null);familyMustChoose=false;if(familyDialog.open)familyDialog.close();openAuth("login");authStatus("Your family sign-in expired. Sign in again.",true);return;}
 familyModal("Choose competitor",'<p data-family-status role="status"></p><button class="primary full" type="button" id="familyRetry">Try again</button><button class="text-button" type="button" id="familyForget">Sign out family</button>'+(cancellable?'<button class="secondary full" type="button" id="familyCancel">Back</button>':''),!cancellable);
 familyStatus(e.message,true);$("familyCancel")?.addEventListener("click",cancelFamilySwitch);$("familyRetry").onclick=()=>void openFamilyPicker(null,cancellable);$("familyForget").onclick=()=>void forgetFamily();
}
async function openFamilyPicker(profiles=null,allowCancel=false){
 if(moderationLocked())return;
 if(workshop){openFamilyPreview();return;}
 if(!familyDevice){openAuth("login");return;}
 if(state.race){toast("Finish your current race before switching competitors.");return;}
 if($("authDialog").open)$("authDialog").close();if(welcomeDialog.open)welcomeDialog.close();
 familySwitching=allowCancel&&familyPlay&&!!state.session?.user?.id;
 const cancellable=canCancelFamilySwitch(),revision=++familyPickerRevision;
 familyModal("Who's competing?",'<p data-family-status role="status">Loading competitors…</p>',!cancellable);
 try{
  if(!cancellable){await familyRequest({action:"lock"},true);await familyEndSession();}
  const rows=profiles|| (await familyRequest({action:"roster"},true)).profiles;
  if(revision!==familyPickerRevision||!familyDialog.open)return;
  const remembered=mainProfileId();const preferred=rows.some(p=>p.id===remembered)?remembered:familyDevice.preferred;
  if(preferred!==familyDevice.preferred)saveFamilyDevice({...familyDevice,preferred});
  const sorted=[...rows].sort((a,b)=>Number(b.id===preferred)-Number(a.id===preferred));
  familyModal("Who's competing?",'<div class="family-picker">'+sorted.map((p,i)=>'<button type="button" class="family-tile" data-family-select="'+i+'"'+(p.id===preferred?' aria-label="'+clean(p.name)+' — preferred competitor"':'')+'>'+(p.id===preferred?familyPreferredCrown():'')+portraitMarkup(p.avatar_config,"",null,p.id)+'<strong>'+clean(p.name)+'</strong></button>').join("")+'</div><p data-family-status role="status"></p><button class="text-button" type="button" id="familyForget">Sign out family</button>'+(cancellable?'<button class="secondary full" type="button" id="familyCancel">Back</button>':''),!cancellable);
  $("familyCancel")?.addEventListener("click",cancelFamilySwitch);
  familyDialog.querySelectorAll("[data-family-select]").forEach(b=>b.onclick=()=>{const p=sorted[Number(b.dataset.familySelect)];if(canCancelFamilySwitch()&&p.id===state.session?.user?.id)cancelFamilySwitch();else openFamilyPin(p);});
  $("familyForget").onclick=()=>void forgetFamily();
 }catch(e){if(revision===familyPickerRevision&&familyDialog.open)pickerError(e);}
}
function openFamilyPin(p){
 if(!p.hasPin){openFamilyReset(p,true);return;}
 familyModal(p.name,'<form id="familyPinForm"><label>Enter your six-digit PIN<input name="pin" type="password" inputmode="numeric" autocomplete="off" pattern="[0-9]{6}" maxlength="6" required></label><p data-family-status role="status"></p><button class="primary full" type="submit">Enter Clubhouse</button></form><button class="secondary full" type="button" id="familyBack">Choose another competitor</button><button class="text-button" type="button" id="familyResetLink">Forgot PIN?</button>',!canCancelFamilySwitch());
 $("familyBack").onclick=()=>void openFamilyPicker(null,canCancelFamilySwitch());
 $("familyResetLink").onclick=()=>openFamilyReset(p,true);
 const form=$("familyPinForm");
 form.onsubmit=async e=>{
  e.preventDefault();if(familyBusyFlag)return;
  const pin=form.elements.pin.value;form.elements.pin.value="";
  if(!/^\d{6}$/.test(pin)){familyStatus("Enter six digits.",true);return;}
  familyBusy(true);familyStatus("Unlocking competitor…");
  try{
   const result=await familyRequest({action:"unlock",id:p.id,pin},true);
   if(!result.session?.access_token||result.session.user?.id!==p.id)throw Error("Could not unlock competitor.");
   // Commit the switch only after a successful server PIN check. The server has already replaced the old device grant.
   const previous=state.session;
   if(previous){clearPlaying();if(previous.access_token!==result.session.access_token)void fetch(base+"/auth/v1/logout?scope=local",{method:"POST",headers:{"apikey":conf.publishableKey,"Authorization":"Bearer "+previous.access_token}}).catch(()=>{});}
   familySwitching=false;familyPlay=true;familyAuthPending=false;acceptSession(result.session);
   familyMustChoose=false;familyDialog.close();await routeSignedIn();updateAuthUI();
  }catch(err){if(err.status===401){pickerError(err);return;}familyStatus(err.message,true);familyBusy(false);form.elements.pin.focus();}
  finally{familyBusyFlag=false;}
 };
 setTimeout(()=>form.elements.pin.focus({preventScroll:true}),0);
}
async function familyRouteAuth(){
 if(workshop||familyPlay||!state.session?.user?.id)return false;
 // A V1 child session is not a family sign-in. Require the parent's email/password once.
 if(familyChild()){await familyEndSession();saveFamilyDevice(null);openAuth("login");authStatus("Sign in with your family's email and password.",true);return true;}
 familyAuthPending=true;storageSet(state.session);
 const generation=authGeneration,result=await familyRequest({action:"open"});if(generation!==authGeneration||!state.session)throw Error("Select the original competitor.");
 if(result?.family===false){familyAuthPending=false;persistentOwner=state.session.user.id;saveFamilyDevice(null);storageSet(state.session);return false;}
 if(result?.family!==true||!/^fc2_[a-f0-9]{64}$/.test(result.device||"")||!Array.isArray(result.profiles))throw Error("Could not confirm your account type. Please retry.");
 saveFamilyDevice({token:result.device,preferred:mainProfileId()});
 clearPlaying();await openFamilyPicker(result.profiles);return true;
}
function openFamilyManage(){
 if(workshop){openFamilyPreview();return;}
 if(!state.session||familyChild()){if(familyDevice)void openFamilyPicker();else openAuth("login");return;}
 if(state.race)return;
 const initial=!familyDevice;
 familyModal("Manage family",'<form id="familyManageForm"><label>Competitor name<input name="name" autocomplete="off" minlength="3" maxlength="28" required></label><label>Competitor PIN<input name="pin" type="password" inputmode="numeric" autocomplete="off" pattern="[0-9]{6}" maxlength="6" required></label>'+(initial?'<label>Your own competitor PIN<input name="parentPin" type="password" inputmode="numeric" autocomplete="off" pattern="[0-9]{6}" maxlength="6" required></label><p>Choose your own six-digit PIN to protect your profile too.</p>':'')+'<div class="password-visibility"><label>Family account password<input name="password" type="password" autocomplete="current-password" required id="familyManageForm-password" autocapitalize="none" autocorrect="off" spellcheck="false"></label><button type="button" class="password-visibility-toggle" data-password-label="family account password" aria-controls="familyManageForm-password" aria-label="Show family account password" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/><path class="eye-slash" d="M3 3l18 18"/></svg></button></div><p data-family-status role="status"></p><button class="primary full" type="submit">Add competitor</button></form><div id="familyMembers"></div>');
 const form=$("familyManageForm"),list=$("familyMembers");
 async function renderMembers(){
  if(!familyDevice)return;
  const {profiles}=await familyRequest({action:"roster"},true);
  list.innerHTML='<h3>Family competitors</h3>'+profiles.map((p,i)=>'<div class="family-member"><strong>'+clean(p.name)+'</strong><button type="button" class="secondary" data-family-reset="'+i+'">Reset PIN</button></div>').join("");
  list.querySelectorAll("[data-family-reset]").forEach(b=>b.onclick=()=>openFamilyReset(profiles[Number(b.dataset.familyReset)],false));
 }
 form.onsubmit=async e=>{
  e.preventDefault();if(familyBusyFlag)return;
  let name;try{name=validateCompetitorName(form.elements.name.value);}catch(err){familyStatus(err.message,true);return;}
  const body={action:"create",name,pin:form.elements.pin.value,parentPin:form.elements.parentPin?.value,password:form.elements.password.value};
  if(!/^\d{6}$/.test(body.pin)||(initial&&!/^\d{6}$/.test(body.parentPin||""))){familyStatus("Choose six-digit PINs.",true);return;}
  familyBusy(true);familyStatus("Creating competitor…");
  try{
   const result=await familyRequest(body);
   form.reset();
   if(result.activated){saveFamilyDevice({token:result.device,preferred:mainProfileId()});clearPlaying();familyBusyFlag=false;await openFamilyPicker();return;}
   familyStatus("Competitor created.");await renderMembers();
  }catch(err){familyStatus(err.message,true);}
  finally{form.elements.password.value="";form.elements.pin.value="";if(form.elements.parentPin)form.elements.parentPin.value="";window.elfMaskPasswords?.(form);familyBusy(false);}
 };
 void renderMembers().catch(e=>familyStatus(e.message,true));
}
function openFamilyReset(p,fromPicker){
 familyModal(p.hasPin?"Reset PIN":"Set competitor PIN",'<p>'+clean(p.name)+'</p><form id="familyResetForm"><div class="password-visibility"><label>Family account password<input name="password" type="password" autocomplete="current-password" required id="familyResetForm-password" autocapitalize="none" autocorrect="off" spellcheck="false"></label><button type="button" class="password-visibility-toggle" data-password-label="family account password" aria-controls="familyResetForm-password" aria-label="Show family account password" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/><path class="eye-slash" d="M3 3l18 18"/></svg></button></div><label>New six-digit PIN<input name="pin" type="password" inputmode="numeric" autocomplete="off" pattern="[0-9]{6}" maxlength="6" required></label><p data-family-status role="status"></p><button class="primary full" type="submit">Save PIN</button></form><button class="text-button" type="button" id="familyBack">Back</button>',fromPicker&&!canCancelFamilySwitch());
 $("familyBack").onclick=()=>fromPicker?void openFamilyPicker(null,canCancelFamilySwitch()):openFamilyManage();
 const form=$("familyResetForm");form.onsubmit=async e=>{
  e.preventDefault();if(familyBusyFlag)return;familyBusy(true);
  try{
   await familyRequest({action:"reset",id:p.id,password:form.elements.password.value,pin:form.elements.pin.value},true);
   form.reset();familyBusyFlag=false;
   if(state.session?.user?.id===p.id)await openFamilyPicker();else if(fromPicker)await openFamilyPicker(null,canCancelFamilySwitch());else openFamilyManage();
  }catch(err){familyStatus(err.message,true);}finally{form.reset();familyBusy(false);}
 };
}
function familyPreferredCrown(){return '<svg class="family-crown" viewBox="0 0 32 28" aria-hidden="true" focusable="false"><path d="M4 8L10.5 14L16 4L21.5 14L28 8L24.5 23H7.5Z" fill="#f6ca58" stroke="#8b5a14" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 20H24M12 16L16 18L20 16" fill="none" stroke="#fff0ad" stroke-width="1.6" stroke-linecap="round"/><circle cx="4" cy="7" r="2.2" fill="#ffe6a0" stroke="#8b5a14"/><circle cx="16" cy="3.5" r="2.2" fill="#ffe6a0" stroke="#8b5a14"/><circle cx="28" cy="7" r="2.2" fill="#ffe6a0" stroke="#8b5a14"/></svg>';}
function openFamilyPreview(){familyModal("Who's competing?",'<div class="family-picker"><button class="family-tile" type="button" data-demo="Chip">'+portraitMarkup(null)+'<strong>Chip</strong></button><button class="family-tile" type="button" data-demo="Watson" aria-label="Watson — preferred competitor">'+familyPreferredCrown()+portraitMarkup(null)+'<strong>Watson</strong></button></div><p>Workshop preview only.</p>');familyDialog.querySelectorAll("[data-demo]").forEach(b=>b.onclick=()=>{familyModal(b.dataset.demo,'<form id="familyPreviewPin"><label>Enter your six-digit PIN<input type="password" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required></label><button type="submit" class="primary full">Enter Clubhouse</button></form><button type="button" class="secondary full" id="familyBack">Choose another competitor</button>');$("familyBack").onclick=openFamilyPreview;$("familyPreviewPin").onsubmit=e=>{e.preventDefault();familyDialog.close();};});}
function familyControlsMarkup(manage){return '<h2 class="profile-heading">Family Clubhouse</h2><div class="clubhouse-profile-actions">'+(manage?'<button type="button" class="secondary full" data-family-manage>Manage Family</button>':'')+'<button type="button" class="primary full clubhouse-switch" data-family-login>'+(workshop||familyDevice?"Switch Competitor":"Switch Account")+'</button></div>';}
function addFamilyProfileControls(el){
 if(el.querySelector("[data-family-controls]"))return;
 if(!workshop&&!state.session&&!familyDevice)return;
 const box=document.createElement("section");box.className="profile-card family-controls clubhouse-profile-card";box.dataset.familyControls="true";
 box.innerHTML=familyControlsMarkup(workshop||state.session&&!familyChild());
 el.append(box);box.querySelector("[data-family-manage]")?.addEventListener("click",openFamilyManage);box.querySelector("[data-family-login]")?.addEventListener("click",async()=>{if(workshop||familyDevice){await openFamilyPicker(null,true);return;}if(state.session&&!await profileSignOut(true))return;openAuth("login");});
}
const familyStyle=document.createElement("style");
familyStyle.textContent=".family-controls button{margin-top:8px}.family-member{display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid #b9d5dc;padding:10px 0}.family-picker{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:14px 0}.family-tile{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:112px;padding:10px;background:#17594b;color:#fff8e7;border:2px solid #e3bf75;border-radius:12px;box-shadow:0 3px 0 #123f37;overflow-wrap:anywhere;font-family:Fredoka,\"Arial Rounded MT Bold\",ui-rounded,system-ui,sans-serif!important;font-weight:600}.family-tile strong{font:600 1.18rem/1.15 Fredoka,ui-rounded,system-ui,sans-serif!important;letter-spacing:.015em}.family-tile .family-crown{position:absolute;top:7px;left:8px;width:26px;height:23px;filter:drop-shadow(0 1px 1px #102d26);pointer-events:none}.family-tile .elf-icon{width:34px;height:34px}.family-controls .full,#familyClubhouseDialog .full{width:100%;margin-top:6px}#familyClubhouseDialog h2{font-family:Fredoka,ui-rounded,system-ui,sans-serif!important;font-weight:650!important;letter-spacing:0!important}#familyClubhouseDialog input{font-size:16px}#familyClubhouseDialog [data-family-status]{min-height:1em}#familyClubhouseDialog [data-family-status][data-error=true]{color:#ae263c}";
document.head.append(familyStyle);
window.addEventListener("storage",e=>{if(e.key===familyKey){try{const next=JSON.parse(e.newValue||"null");if(next?.token!==familyDevice?.token)location.reload();}catch(_){location.reload();}}});
document.addEventListener("visibilitychange",()=>{if(document.hidden){familyLastHidden=Date.now();return;}if(familyPlay&&familyDevice&&!state.race&&!familyBusyFlag&&familyLastHidden&&Date.now()-familyLastHidden>60000)void openFamilyPicker();familyLastHidden=0;});


// Release checks are read-only. Never reload a running app automatically:
// iOS may suspend a background navigation and expose it on resume.
const loadedRelease=document.querySelector('meta[name="elf-release"]')?.content||"";
const loadedShell=document.querySelector('meta[name="elf-shell"]')?.content||"";
let latestRelease=loadedRelease,latestShell=loadedShell,releaseCheck=null,lastReleaseCheck=0,pendingOfficialSaves=0,releaseNavigating=false;
function navigateToRelease(release){
 if(!/^[a-f0-9]{40}$/i.test(release)||!updateSafe())return false;
 const url=new URL(location.href);
 url.searchParams.set("elf-update",release+"-"+Date.now());
 releaseNavigating=true;
 location.replace(url.href);return true;
}
async function installLatestRelease(){
 if(releaseNavigating)return;
 releaseNavigating=true;
 if(releaseButton)releaseButton.disabled=true;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
 try{
  const response=await fetch("./release.json?fresh="+Date.now(),{cache:"no-store",credentials:"same-origin",signal:controller.signal});
  if(!response.ok)throw Error("Update unavailable");
  const data=await response.json();
  if(!/^[a-f0-9]{40}$/i.test(data?.release)||!/^[a-f0-9]{20}$/i.test(data?.shell))throw Error("Invalid update");
  latestRelease=data.release;latestShell=data.shell;
  if(!updateSafe()){toast("Finish your current activity before updating the app.");return;}
  if(latestShell!==loadedShell&&navigateToRelease(latestRelease))return;
  paintReleaseUpdate();
 }catch(_){toast("Could not get the latest update. Please try again.");}
 finally{clearTimeout(timer);releaseNavigating=false;if(releaseButton)releaseButton.disabled=false;}
}
function gameRelease(g){
 return state.selected?.game?.key===g.key&&state.selected.release?state.selected.release:latestRelease||loadedRelease||"initial";
}
function updateSafe(){
 const village=document.querySelector("#villageView iframe");if(village){try{if(village.contentWindow?.ElfVillageUpdateSafe?.()!==true)return false;}catch{return false;}}
 return !document.hidden&&["home","village","events","standings","profile","snowball","help","awards"].includes(state.view)&&!state.race&&!awardPlaying&&!eventRewardVisual&&!updateJourneyPreview&&!dailyGiftVisual&&!winterShotBusy&&!winterPracticeBusy&&!officialStartBusy&&!pendingOfficialSaves&&!familyBusyFlag&&!familyAuthPending&&!document.querySelector("dialog[open]")&&!location.hash.includes("access_token");
}
const RELEASE_ANNOUNCEMENT_ID="winter-features-2026";
let releaseButton=null,releaseAnnouncement=workshop?null:{id:RELEASE_ANNOUNCEMENT_ID,enabled:true},releaseManifestOwner=null;
const releaseAnnouncementMemory=new Set();
const releaseAnnouncementSlides=()=>[
 creatorHelpSlide("cal","We've got a little Christmas update for you! There are some exciting new things to explore in your Elflympics app."),
 creatorHelpSlide("ad","The ‘How it works’ button is now in Profile. Choose a question or replay the introduction.","releasefaq"),
 creatorHelpSlide("cal","Snowball fights are here! Tap the snowball in the top bar, pick a friend or rival and see if you can catch them out.","releasesnow"),
 creatorHelpSlide("ad","Touch the snowball, slide to aim and release to throw at the crosshair. Catch your opponent as they pop out from behind the snow walls!","snowthrow"),
 creatorHelpSlide("cal","Direct hit! Snow stays on their elf, even on the championship podium. Been snowballed yourself? Wipe it off or leave the evidence and get your own back!","releasesnowhit"),
 creatorHelpSlide("cal","You start with five snowballs. Top up with five for an official event, two for a successful practice and your daily gift."),
 creatorHelpSlide("cal","Ever wanted proof that you’re amazing? Well, with the new Personal Awards, we can tell you just how amazing you are to us!","releaseawards"),
 creatorHelpSlide("cal","Find Personal Awards in Standings, just below the podium.","releaseawardstandings"),
 creatorHelpSlide("ad","You can also find Personal Awards in Profile. Tap a badge to see how to unlock it.","releaseawardprofile"),
 creatorHelpSlide("cal","Ready to explore? Tap Update app to get all the new features. Your existing progress and results will stay right where they are.")
];
const releaseAnnouncementKey=owner=>"elflympics-release-announcement:"+RELEASE_ANNOUNCEMENT_ID+":"+owner;
function releaseAnnouncementSeen(owner){if(releaseAnnouncementMemory.has(owner))return true;try{return localStorage.getItem(releaseAnnouncementKey(owner))==="1";}catch(_){return false;}}
function releaseAnnouncementPending(owner=state.session?.user?.id){return !expandedFeatures&&!workshop&&!!owner&&releaseAnnouncement?.enabled===true&&!releaseAnnouncementSeen(owner);}
function openReleaseAnnouncement(){
 const owner=state.session?.user?.id;
 if(!owner||welcomeDialog.open||!updateSafe()||!winterCurrent(owner)||!releaseAnnouncementPending(owner)||!introCompleteFor(state.session.user))return false;
 releaseIntro={owner,slides:releaseAnnouncementSlides()};
 creatorIntroSlides=null;creatorIntroLaunch=false;introReplay=true;introPage=0;setIntroStage(true);showIntroPage();
 if(releaseButton)releaseButton.hidden=true;
 welcomeDialog.showModal();$("judgeIntroNext").focus({preventScroll:true});return true;
}
async function finishReleaseAnnouncement(){
 const notice=releaseIntro,button=$("judgeIntroNext");if(!notice||introSaving)return;
 introSaving=true;button.disabled=true;
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
 try{
  const response=await fetch("./release.json?fresh="+Date.now(),{cache:"no-store",credentials:"same-origin",signal:controller.signal});
  if(!response.ok)throw Error("Update unavailable");
  const data=await response.json();
  if(!/^[a-f0-9]{40}$/i.test(data?.release)||!/^[a-f0-9]{20}$/i.test(data?.shell))throw Error("Invalid update");
  if(releaseIntro!==notice||state.session?.user?.id!==notice.owner||moderationLocked())return;
  latestRelease=data.release;latestShell=data.shell;
  releaseIntro=null;window.ElfIntroVisual.clear();introStage.dataset.releaseAnnouncement="false";welcomeDialog.close();
  if(!updateSafe())return;
  releaseAnnouncementMemory.add(notice.owner);try{localStorage.setItem(releaseAnnouncementKey(notice.owner),"1");}catch(_){}
  navigateToRelease(latestRelease);
 }catch(_){if(releaseIntro===notice)toast("Could not get the latest update. Please try again.");}
 finally{clearTimeout(timeout);introSaving=false;button.disabled=false;}
}
// Separate from the December snowball announcement; existing acknowledgements remain intact.
const VILLAGE_TOUR_ID="village-expansion-2026-12-15";
const villageTourKey=owner=>"elflympics-post-update-tour:"+VILLAGE_TOUR_ID+":"+owner;
const villageTourSeen=new Set();
const villageNewsSlides=()=>[
 creatorHelpSlide("cal","Oh, what a week! We found some very curious little animals wandering into our event zones. One penguin even tried to join the Snowy Crossing!"),
 creatorHelpSlide("ad","We’ve brought them somewhere safe, given them lots of love and made them a cosy home at our new Adoption Center. They’re ready to meet their very own elf!","village-adoption"),
 creatorHelpSlide("cal","And there’s another little problem… the Village is running short of snow! Our shopkeepers are now accepting snowballs in exchange for goodies.","village-shop"),
 creatorHelpSlide("ad","The elves have been busy building cottages, decorating the Village and stocking the General Store. Everything you’ve earned in the championship is still yours. Shall we show you around?","village-map")
];
const villageTourSlides=()=>[
 creatorHelpSlide("cal","Welcome to My Cottage! This is your new Clubhouse. Tap the noticeboard in your garden for the Elflympics Times and today’s event.","village-cottage"),
 creatorHelpSlide("ad","Tap your elf to open your wardrobe. Your existing outfits are safe, and there are new colours and clothes to discover.","village-wardrobe"),
 creatorHelpSlide("cal","Tap your Christmas tree or cottage to decorate it. We’ve left some decorations to get you started. Make it feel like home!","village-tree"),
 creatorHelpSlide("ad","The new Village tab takes you to the Adoption Center, General Store and Players’ Accommodation. Tap a building or its sign to visit.","village-map"),
 creatorHelpSlide("cal","Meet the animals looking for homes at the Adoption Center. Each has their own looks and personality. Adoption costs 20 snowballs.","village-adoption"),
 creatorHelpSlide("ad","Once you’ve adopted a companion, tap them in your garden to give them a name, dress them up, groom them, play or give them a treat.","village-companion"),
 creatorHelpSlide("cal","The General Store has decorations, elf clothes and companion accessories. Choose your colours, add goodies to your basket and pay with snowballs.","village-shop"),
 creatorHelpSlide("ad","Feeling generous? Buy a present for another elf or gift an eligible item you already own. Their gifts arrive at their cottage.","village-gifts"),
 creatorHelpSlide("cal","Visit your friends through Players’ Accommodation. You can admire their cottages, meet their companions and challenge them to a snowball fight!","village-visit"),
 creatorHelpSlide("ad","Keep your snowballs topped up with your daily gifts, official events and successful practice runs. Spend them in the Village or save them for a snowy ambush!","village-snowballs"),
 creatorHelpSlide("cal","Your championship is still going strong! The Events tab holds all the challenges, and Standings has the leaderboards and your Personal Awards.","releaseawardstandings"),
 creatorHelpSlide("ad","Not sure what to do? Tap the question mark for a little help. Choose Play Tutorial on an event to practise with us without using an official attempt.","village-help"),
 creatorHelpSlide("cal","Right, we’d better check the Adoption Center for any more little escape artists! Have a wonderful time exploring your Village.")
];
function villageTourPending(owner){
 if(elfingtonWorldActive()||!expandedFeatures||!owner||!introCompleteFor(state.session?.user)||villageTourSeen.has(owner))return false;
 try{return localStorage.getItem(villageTourKey(owner))!=="1";}catch{return true;}
}
function openVillageReleaseTour(preview=false){
 const owner=state.session?.user?.id||null;
 if(!expandedFeatures||(!preview&&(!winterCurrent(owner)||!villageTourPending(owner)||!updateSafe())))return false;
 releaseIntro=null;creatorIntroSlides=null;creatorIntroLaunch=false;introReplay=true;
 villageReleaseTour={owner,preview,phase:"news",slides:villageNewsSlides()};introPage=0;setIntroStage(true);showIntroPage();
 if(!welcomeDialog.open)welcomeDialog.showModal();
 $("judgeIntroNext").focus({preventScroll:true});return true;
}
function finishVillageReleaseTour(){
 const tour=villageReleaseTour;if(!tour)return;
 villageReleaseTour=null;window.ElfIntroVisual.clear();introStage.dataset.villageRelease="false";introStage.dataset.releaseAnnouncement="false";$("villageUpdateTitle").hidden=true;welcomeDialog.close();
 if(tour.preview){const url=new URL(location.href);url.searchParams.delete("preview-update");location.replace(url.href);return;}
 if(state.session?.user?.id!==tour.owner)return;
 villageTourSeen.add(tour.owner);releaseAnnouncementMemory.add(tour.owner);
 try{localStorage.setItem(villageTourKey(tour.owner),"1");localStorage.setItem(releaseAnnouncementKey(tour.owner),"1");}catch{}
 show("home");void winterRefresh(true);void reportLoadedVersion();
}
function paintReleaseUpdate(){
 if(!releaseButton)return;
 if(villageReleaseTour)return;
 if(villageTourPending(state.session?.user?.id)){releaseButton.hidden=true;openVillageReleaseTour();return;}
 const owner=state.session?.user?.id;
 if(releaseAnnouncementPending(owner)){releaseButton.hidden=true;if(updateSafe())openReleaseAnnouncement();return;}
 const available=!!loadedShell&&!!latestShell&&latestShell!==loadedShell;
 const show=available&&!state.race&&!awardPlaying&&!dailyGiftVisual&&!eventRewardVisual&&!updateJourneyPreview;
 if(releaseButton.hidden===show)releaseButton.hidden=!show;
}
function checkRelease(force=false){
 if(document.hidden||!loadedRelease)return Promise.resolve();
 if(releaseCheck)return releaseCheck;
 if(!force&&Date.now()-lastReleaseCheck<15000)return Promise.resolve();
 lastReleaseCheck=Date.now();
 releaseCheck=(async()=>{
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),6000);
  try{
   const response=await fetch("./release.json?fresh="+Date.now(),{cache:"no-store",credentials:"same-origin",signal:controller.signal});
   if(!response.ok)return;
   const data=await response.json();
   if(!/^[a-f0-9]{40}$/i.test(data?.release)||!/^[a-f0-9]{20}$/i.test(data?.shell))return;
   latestRelease=data.release;latestShell=data.shell;
   releaseManifestOwner=state.session?.user?.id||null;
   if(!workshop&&(latestShell!==loadedShell||(state.session?.user?.id&&!releaseAnnouncementSeen(state.session.user.id)))){
    try{const info=await fetch("./release-announcement.json",{cache:"no-store",credentials:"same-origin",signal:controller.signal});const manifest=info.ok?await info.json():null;if(manifest?.id===RELEASE_ANNOUNCEMENT_ID)releaseAnnouncement=manifest.enabled===true?manifest:null;}catch(_){/* Keep last known release gate on transient failure. */}
   }
   paintReleaseUpdate();
  }catch(_){releaseManifestOwner=state.session?.user?.id||null;/* Offline or temporarily unavailable: keep current app and race. */}
  finally{clearTimeout(timeout);}
 })().finally(()=>{releaseCheck=null;});
 return releaseCheck;
}
// Durable per-attempt outbox; only the original competitor can deliver it.
const pendingScorePrefix="elflympics-official-result-v1:";
const pendingScoreMemory=new Map(),pendingScoreFlights=new Map(),pendingScoreBackoff=new Map();
let pendingScoreTimer=null,pendingScoreSweep=false;
const validPendingScore=p=>p&&/^[a-f0-9-]{36}$/i.test(p.attemptId)&&/^[a-f0-9-]{36}$/i.test(p.owner)&&Number.isInteger(p.day)&&p.day>=1&&p.day<=24&&Number.isFinite(p.score)&&p.score>=0&&p.score<=1000000000&&Number.isFinite(p.expiresAt);
function rememberPendingScore(p){
 pendingScoreMemory.set(p.attemptId,p);
 try{localStorage.setItem(pendingScorePrefix+p.attemptId,JSON.stringify(p));return true;}catch(_){return false;}
}
function pendingScores(){
 const rows=new Map(pendingScoreMemory);
 try{for(let i=0;i<localStorage.length;i++){
  const key=localStorage.key(i);if(!key?.startsWith(pendingScorePrefix))continue;
  try{const p=JSON.parse(localStorage.getItem(key));if(validPendingScore(p)&&key===pendingScorePrefix+p.attemptId&&!rows.has(p.attemptId))rows.set(p.attemptId,p);}catch(_){}
 }}catch(_){}
 return [...rows.values()].filter(validPendingScore);
}
function forgetPendingScore(p){
 pendingScoreMemory.delete(p.attemptId);pendingScoreBackoff.delete(p.attemptId);
 try{const key=pendingScorePrefix+p.attemptId,stored=JSON.parse(localStorage.getItem(key)||"null");if(stored?.owner===p.owner&&stored?.score===p.score)localStorage.removeItem(key);}catch(_){}
}
function showOfficialSaveStatus(r){
 if(state.race!==r)return;
 if(r.saved){setRaceResultStatus("saved","Official result recorded");return;}
 const stopped=pendingScoreBackoff.get(r.attemptId)===Infinity;
 setRaceResultStatus("error",stopped?"Result needs organiser recovery. Please keep a screenshot.":r.pendingStored?"Result kept on this device. Retrying automatically.":"Result not confirmed saved. Keep this app open or contact the organiser.");
}
async function scoreRequest(path,p,body){
 if(state.session?.user?.id!==p.owner||familyAuthPending)throw Error("Select the original competitor.");
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
 try{return await api(path,{expectedOwner:p.owner,signal:controller.signal,...(body?{method:"POST",body}:{})});}
 finally{clearTimeout(timeout);}
}
function deliverPendingScore(p){
 if(pendingScoreFlights.has(p.attemptId))return pendingScoreFlights.get(p.attemptId);
 const flight=(async()=>{
  pendingOfficialSaves++;paintReleaseUpdate();
  try{
   let error=null;
   if(Date.now()<=p.expiresAt){
    try{
     const response=await scoreRequest("rpc/complete_elf_race",p,{p_attempt_id:p.attemptId,p_score:p.score});
     if(response?.saved===true&&Number(response.result)===p.score&&Number(response.event_day)===p.day){forgetPendingScore(p);return;}
     error=Error("Score not confirmed.");
    }catch(e){error=e;}
   }
   const rows=await scoreRequest("race_attempts?select=id,player_id,event_day,status,result&id=eq."+encodeURIComponent(p.attemptId)+"&player_id=eq."+encodeURIComponent(p.owner),p);
   const row=rows?.[0];
   if(row?.status==="finished"&&row.result!==null&&Number(row.result)===p.score&&Number(row.event_day)===p.day){forgetPendingScore(p);return;}
   if(row?.status==="finished"||Date.now()>p.expiresAt){pendingScoreBackoff.set(p.attemptId,Infinity);throw Error("Contact the organiser to recover this result.");}
   throw error||Error("Score not confirmed.");
  }finally{pendingOfficialSaves--;paintReleaseUpdate();}
 })().finally(()=>pendingScoreFlights.delete(p.attemptId));
 pendingScoreFlights.set(p.attemptId,flight);return flight;
}
async function saveOfficialScore(r,score){
 const attempt=state.attempts.find(a=>a.id===r.attemptId);
 const begun=Date.parse(attempt?.begun_at||"");
 const p={attemptId:r.attemptId,owner:r.owner,day:r.day,score,expiresAt:(Number.isFinite(begun)?begun:Date.now())+14400000};
 if(!validPendingScore(p)||state.session?.user?.id!==p.owner)throw Error("Invalid official result.");
 r.pendingStored=rememberPendingScore(p);eventRewardMark(p.owner);
 try{await deliverPendingScore(p);}
 catch(e){if(pendingScoreBackoff.get(p.attemptId)!==Infinity)pendingScoreBackoff.set(p.attemptId,Date.now()+3000);schedulePendingScores(3500);throw e;}
}
function schedulePendingScores(delay=1000){
 if(workshop||pendingScoreTimer!==null)return;
 pendingScoreTimer=setTimeout(()=>{pendingScoreTimer=null;void recoverPendingScores();},delay);
}
async function recoverPendingScores(){
 if(workshop||!ready||!state.session?.user?.id||familyAuthPending||familyBusyFlag||document.hidden||pendingScoreSweep||(state.race&&!state.race.done))return;
 const owner=state.session.user.id;pendingScoreSweep=true;let changed=false;
 try{
  for(const p of pendingScores()){
   if(state.session?.user?.id!==owner||familyAuthPending||(state.race&&!state.race.done))break;
   if(p.owner!==owner||pendingScoreFlights.has(p.attemptId)||(pendingScoreBackoff.get(p.attemptId)||0)>Date.now())continue;
   try{
    await deliverPendingScore(p);changed=true;
    const r=state.race;if(r?.attemptId===p.attemptId&&r.owner===owner){r.saved=true;showOfficialSaveStatus(r);void refreshRaceResults(r);}
   }catch(e){
    if(pendingScoreBackoff.get(p.attemptId)!==Infinity)pendingScoreBackoff.set(p.attemptId,Date.now()+30000);
    if(state.race?.attemptId===p.attemptId)showOfficialSaveStatus(state.race);
   }
  }
  if(changed&&state.session?.user?.id===owner){await loadPlayer();toast("Pending official result recovered.");}
 }finally{pendingScoreSweep=false;}
}
window.addEventListener("online",()=>schedulePendingScores(0));
window.addEventListener("pageshow",()=>schedulePendingScores(0));
document.addEventListener("visibilitychange",()=>{if(!document.hidden)schedulePendingScores(0);});
window.addEventListener("storage",e=>{if(e.key?.startsWith(pendingScorePrefix))schedulePendingScores();});
setInterval(()=>{void recoverPendingScores();},30000);
// Report the actual loaded build. Best-effort, never blocks play.
let versionReportFlight=null,versionReportKey="",versionReportAt=0;
async function reportLoadedVersion(){
 const owner=state.session?.user?.id;
 if(!expandedFeatures||!owner||state.profile?.id!==owner||familyAuthPending||familyBusyFlag||document.hidden||!loadedRelease||versionReportFlight)return;
 const mode=(navigator.standalone===true||matchMedia("(display-mode: standalone)").matches)?"installed":"browser";
 const key=owner+":"+loadedRelease+":"+mode;
 if(key===versionReportKey&&Date.now()-versionReportAt<240000)return;
 const request={owner},controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),6000);
 versionReportFlight=request;versionReportKey=key;versionReportAt=Date.now();
 try{await api("rpc/elf_report_app_release",{method:"POST",body:{p_release:loadedRelease,p_mode:mode},expectedOwner:owner,signal:controller.signal});}
 catch(_){if(versionReportKey===key)versionReportAt=Date.now()-180000;}
 finally{clearTimeout(timeout);if(versionReportFlight===request)versionReportFlight=null;}
}
function installReleaseChecks(){
 if(!loadedRelease||!loadedShell)return;
 releaseButton=document.createElement("button");releaseButton.type="button";releaseButton.id="elfReleaseUpdate";releaseButton.hidden=true;
 releaseButton.setAttribute("aria-label","New app update available. Update now.");
 releaseButton.innerHTML='<span class="elf-update-copy"><strong>New app update available</strong><span>Tap to get the latest version</span></span><span class="elf-update-action">Update App</span>';
 const style=document.createElement("style");
 style.textContent=`
 #elfReleaseUpdate{position:relative;flex:0 0 auto;z-index:14;display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin:0;padding:9px max(12px,calc((100% - 1080px)/2));min-height:58px;box-sizing:border-box;background:linear-gradient(135deg,#fff1c3,#f6d47c);border:0;border-bottom:2px solid #b8852b;border-radius:0;color:#234f3e;text-align:left;box-shadow:0 2px 5px #284a3926;font:600 15px/1.18 Fredoka,ui-rounded,system-ui,sans-serif;cursor:pointer;}
 #elfReleaseUpdate[hidden]{display:none!important}
 #elfReleaseUpdate .elf-update-copy{display:flex;flex-direction:column;gap:2px;min-width:0}
 #elfReleaseUpdate .elf-update-copy strong{font:650 16px/1.15 Fredoka,ui-rounded,system-ui,sans-serif}
 #elfReleaseUpdate .elf-update-copy>span{font:500 12px/1.2 Fredoka,ui-rounded,system-ui,sans-serif}
 #elfReleaseUpdate .elf-update-action{flex:none;padding:9px 12px;background:#226943;color:#fff;border:1px solid #175333;border-radius:8px;white-space:nowrap;font:650 14px/1.15 Fredoka,ui-rounded,system-ui,sans-serif;box-shadow:0 2px 0 #174b30}
 #elfReleaseUpdate:focus-visible{outline:3px solid #245c80;outline-offset:-3px}
 @media(max-width:350px){#elfReleaseUpdate{gap:6px;padding-inline:8px}#elfReleaseUpdate .elf-update-copy strong{font-size:14px}#elfReleaseUpdate .elf-update-action{font-size:12px;padding:8px}}
 `;
 document.head.append(style);
 document.querySelector(".app-shell > .masthead")?.after(releaseButton);
 releaseButton.addEventListener("click",()=>{if(!updateSafe()){toast("Finish your current activity before updating the app.");return;}if(releaseAnnouncementPending()){paintReleaseUpdate();return;}if(latestShell!==loadedShell)void installLatestRelease();});
 const resume=()=>{if(!document.hidden){void checkRelease();void reportLoadedVersion();paintReleaseUpdate();}};
 window.addEventListener("pageshow",resume);window.addEventListener("focus",resume);window.addEventListener("online",resume);
 document.addEventListener("visibilitychange",resume);
 document.addEventListener("close",()=>setTimeout(paintReleaseUpdate,0),true);
 document.addEventListener("click",()=>setTimeout(paintReleaseUpdate,0),true);
 setInterval(resume,60000);
 void checkRelease(true);void reportLoadedVersion();
}


// Humbug reports: isolated feature; no automatic player communications.
let humbugDraft=null,humbugBusy=false,humbugImage=null,humbugImageBusy=false,humbugImageEpoch=0,humbugLastContext=null;
function humbugContext(r=state.race){
 const day=r?.day??state.selected?.day??null;
 return {screen:r?"event":state.view,day,game:r?.game?.key??state.selected?.game?.key??null,mode:r?.mode??null,attempt:r?.attemptId??null,attemptState:r?(r.done?"finished":$("raceLoading").hidden?"active":"loading"):null,appVersion:loadedRelease||"unknown",device:navigator.userAgent.slice(0,350),viewport:window.innerWidth+"x"+window.innerHeight,environment:conf.isolated?"workshop":"live"};
}
function openHumbugReport(context){
 if(!state.session?.user?.id||!ready){toast("Sign in to report a Humbug.");return;}
 if(humbugBusy)return;
 // Never introduce a new pause or consume gameplay time in a running official event.
 if(state.race&&!state.race.done&&["official","preview"].includes(state.race.mode)&&$("raceLoading").hidden){toast("Report the Humbug after your event. Your official attempt is protected.");return;}
 const d=$("humbugDialog");if(d.open)return;
 humbugDraft={id:crypto.randomUUID(),owner:state.session.user.id,context:context||humbugContext()};
 humbugImage=null;humbugImageBusy=false;humbugImageEpoch++;
 $("humbugForm").reset();$("humbugStatus").textContent="";$("humbugPreview").hidden=true;$("humbugPreview").removeAttribute("src");$("humbugRemove").hidden=true;
 $("humbugSend").disabled=false;$("humbugCancel").disabled=false;
 $("humbugContext").textContent=humbugDraft.context.game?"Event "+humbugDraft.context.day+" · "+humbugDraft.context.game.replaceAll("-"," "):"App issue";
 d.showModal();
}
async function humbugCompress(file){
 if(!file||file.size>12*1024*1024||!["image/jpeg","image/png","image/webp"].includes(file.type))throw Error("Choose a PNG, JPEG or WebP screenshot under 12 MB.");
 const url=URL.createObjectURL(file);
 try{const img=new Image();img.src=url;await img.decode();const c=document.createElement("canvas"),ctx=c.getContext("2d");let scale=Math.min(1,1400/Math.max(img.width,img.height));for(let i=0;i<6;i++){c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);const data=c.toDataURL("image/jpeg",.78-i*.065);if(data.length<=400000)return data;scale*=.78;}throw Error("Screenshot too large. Try a smaller image.");}finally{URL.revokeObjectURL(url);}
}
function clearHumbugImage(){humbugImageEpoch++;humbugImage=null;humbugImageBusy=false;$("humbugFile").value="";$("humbugPreview").hidden=true;$("humbugPreview").removeAttribute("src");$("humbugRemove").hidden=true;$("humbugSend").disabled=humbugBusy;}
$("humbugFile").onchange=async()=>{const file=$("humbugFile").files[0],epoch=++humbugImageEpoch;humbugImage=null;$("humbugPreview").hidden=true;$("humbugPreview").removeAttribute("src");$("humbugRemove").hidden=true;if(!file){clearHumbugImage();return;}humbugImageBusy=true;$("humbugSend").disabled=true;$("humbugStatus").textContent="Preparing screenshot…";try{const image=await humbugCompress(file);if(epoch!==humbugImageEpoch)return;humbugImage=image;$("humbugPreview").src=image;$("humbugPreview").hidden=false;$("humbugRemove").hidden=false;$("humbugStatus").textContent="Screenshot attached.";}catch(e){if(epoch===humbugImageEpoch){$("humbugStatus").textContent=e.message;$("humbugFile").value="";}}finally{if(epoch===humbugImageEpoch){humbugImageBusy=false;$("humbugSend").disabled=humbugBusy;}}};
$("humbugRemove").onclick=()=>{clearHumbugImage();$("humbugStatus").textContent="Screenshot removed.";};
$("humbugCancel").onclick=()=>{if(!humbugBusy){clearHumbugImage();$("humbugDialog").close();}};
$("humbugDialog").addEventListener("cancel",e=>{if(humbugBusy)e.preventDefault();else clearHumbugImage();});
$("humbugForm").onsubmit=async e=>{e.preventDefault();const d=humbugDraft;if(!d||humbugBusy||humbugImageBusy)return;const message=$("humbugMessage").value.trim();if(message.length<5){$("humbugStatus").textContent="Please describe what happened.";return;}humbugBusy=true;$("humbugSend").disabled=true;$("humbugCancel").disabled=true;$("humbugFile").disabled=true;$("humbugRemove").disabled=true;$("humbugStatus").textContent="Sending report…";try{const id=await api("rpc/elf_humbug_submit",{method:"POST",expectedOwner:d.owner,body:{p_id:d.id,p_message:message,p_context:d.context,p_screenshot:humbugImage}});if(id!==d.id)throw Error("Report not confirmed. Please retry.");clearHumbugImage();$("humbugDialog").close();humbugDraft=null;toast("Humbug reported. Thank you!");}catch(e){$("humbugStatus").textContent=e.message||"Could not send. Please retry.";}finally{humbugBusy=false;$("humbugSend").disabled=false;$("humbugCancel").disabled=false;$("humbugFile").disabled=false;$("humbugRemove").disabled=false;}};
$("humbugRaceReport").onclick=()=>openHumbugReport(humbugContext());
$("humbugResultReport").onclick=()=>openHumbugReport(humbugContext());

document.addEventListener("DOMContentLoaded",()=>window.ElfSeasonCalendar?.startLive(),{once:true});
boot().catch(e=>toast(e.message)).finally(installReleaseChecks);
})();