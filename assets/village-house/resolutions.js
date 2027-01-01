/* January resolutions: authenticated server state and immutable daily receipts.
   No local fixture selections, completion, wallet awards or hard-coded ladder. */
window.installResolutions=function(){
 if(parent===window)return;
 let server=null,receivedAt=0,pending=null,poll=0,stopped=false,chosen=new Set(),busy=false,err='',refreshAt=-Infinity,observed=null,refreshAgain=false,deferredHydration=null,hydrationBack=false;
 const allowed=()=>!!server?.enabled, owns=()=>typeof villageLoaded!=='undefined'&&villageLoaded&&current==='me'&&!villageMode&&!zoomZone;
 // Evidence modules query the current authoritative selection. A stale/UI
 // false-positive never grants a receipt: each RPC independently checks actor,
 // enabled period, eligibility, selected key and London-day completion.
 window.elfResolutionMayQualify=key=>allowed()&&server.selection?.includes(key)&&server.progress?.some(x=>x.key===key&&!x.completed_today);
 const node=(type,cls,text)=>{const el=document.createElement(type);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
 const style=node('link');style.rel='stylesheet';style.href='resolutions.css';document.head.append(style);
 const btn=node('button');btn.type='button';btn.id='resolutionButton';btn.hidden=true;btn.setAttribute('aria-label','January Resolutions');btn.innerHTML='<img class="res-scroll-art" src="resolutions-scroll.svg" alt=""><span class="res-scroll-ticket" hidden><img src="resolutions-ticket.svg" alt=""><span class="res-scroll-countdown" data-home-timer></span><strong data-home-mult></strong></span>';
 const overlay=node('section');overlay.id='resolutionPanel';overlay.hidden=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','January Resolutions');$('overview').append(btn,overlay);
 const title=x=>x.title;
 function description(x,n=x.target||x.threshold||1){switch(x.key){
  case 'meet-new-people':return 'Visit '+n+' player'+(n===1?'':'s')+' you have not visited in the last 7 days';
  case 'guest-companion-care':return 'Pet, feed or play with '+n+' other players’ companions';
  case 'visit-players':return 'Visit '+n+' different players’ cottages';
  case 'own-companion-care':return 'Pet, feed and play with my companion';
  case 'give-gift':return 'Send '+n+' gift'+(n===1?'':'s');
  case 'snowball-throw':return 'Throw '+n+' snowball'+(n===1?'':'s')+' at other players';
  case 'snowball-hit':return 'Hit other players with '+n+' snowball'+(n===1?'':'s');
  case 'hydration-water':return 'Finish a glass of water at the Wellness Centre';
  case 'gym-stamina':return 'Complete the 200m treadmill session';
  case 'gym-strength':return 'Complete 10 full weight lifts';
  case 'gym-workout':return 'Complete one Gym workout';
  case 'sauna-relax':return 'Complete a 60-second sauna session';
  case 'kitchen-recipe':return 'Collect the ingredients for a new recipe';
  default:return x.title;
 }}
 function taskDescription(x,n=x.target||x.threshold||1){switch(x.key){
  case 'visit-players':return 'Go to Village accommodation and visit '+n+' different players’ cottages.';
  case 'meet-new-people':return 'Visit a player’s cottage you haven’t visited in the last 7 days.';
  case 'own-companion-care':return state.plots.me?.companion?'Open your companion at My Cottage. Give a treat, pet and play.':'Adopt a companion at the Adoption Centre. Then give a treat, pet and play.';
  case 'guest-companion-care':return 'Visit '+n+' other players’ companions. Give a treat, pet or play with each.';
  case 'give-gift':return 'Send a gift to another player. Choose something from the shop or an item you own.';
  case 'snowball-throw':return 'Visit another player’s cottage and throw a snowball at them. A hit isn’t required.';
  case 'snowball-hit':return 'Visit another player’s cottage and successfully hit them with a snowball.';
  case 'gym-workout':return 'Go to the Wellness Centre Gym. Finish treadmill, weights or star jumps.';
  case 'gym-stamina':return 'Go to the Wellness Centre Gym. Complete 200m on the treadmill.';
  case 'gym-strength':return 'Go to the Wellness Centre Gym. Complete 10 full weight lifts.';
  case 'sauna-relax':return 'Go to the Wellness Centre Sauna. Complete one 60-second session.';
  case 'kitchen-recipe':return 'Go to the Wellness Centre Kitchen. Catch 12 correct ingredients to unlock a recipe.';
  case 'hydration-water':return 'At Wellness reception, fill a glass at the cooler and tilt or hold to empty it.';
  default:return description(x,n);
 }}
 function compactDescription(x,n=x.target||x.threshold||1){switch(x.key){
  case 'meet-new-people':return n===1?'Visit a player not seen in 7 days':'Visit '+n+' players not seen in 7 days';
  case 'guest-companion-care':return 'Care for '+n+' other players’ companions';
  case 'visit-players':return 'Visit '+n+' different cottages';
  case 'own-companion-care':return 'Pet, feed and play';
  case 'gym-workout':return 'One gym workout';
  case 'gym-stamina':return '200m treadmill';
  case 'gym-strength':return '10 full weight lifts';
  case 'sauna-relax':return '60 seconds in sauna';
  case 'kitchen-recipe':return 'Unlock a new recipe';
  case 'hydration-water':return 'Finish a glass at Wellness';
  default:return description(x,n);
 }}
 const progressArt={
  cottage:'<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M2 9 12 1l10 8-2 2-2-1v9H6v-9l-2 1Z" fill="currentColor"/><path d="M10 19v-6h4v6" fill="#fff3ce"/></svg>',
  companion:'<svg viewBox="0 0 24 20" aria-hidden="true"><g fill="currentColor"><ellipse cx="5" cy="6" rx="2.5" ry="3.2"/><ellipse cx="10" cy="3.5" rx="2.7" ry="3.1"/><ellipse cx="15" cy="3.5" rx="2.7" ry="3.1"/><ellipse cx="20" cy="6" rx="2.5" ry="3.2"/><path d="M5 15c0-3.7 4.2-5.7 7-5.7s7 2 7 5.7c0 3.8-4.6 4.5-7 3-2.4 1.5-7 .8-7-3Z"/></g></svg>',
  treat:'<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M4 8h16l3 9c.3 1.5-1 2-2 2H3c-1 0-2.3-.5-2-2Z" fill="currentColor"/><ellipse cx="12" cy="8" rx="8" ry="3" fill="#fff3ce" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="7" r="2" fill="currentColor"/><circle cx="14" cy="7" r="2" fill="currentColor"/></svg>',
  play:'<svg viewBox="0 0 24 20" aria-hidden="true"><circle cx="12" cy="10" r="8.7" fill="currentColor"/><path d="M5 5c5 0 9 5 9 13M9 2c4 3 9 3 11 2" fill="none" stroke="#fff3ce" stroke-width="1.8" stroke-linecap="round"/></svg>'
 };
 function taskMilestones(item){
  if(!['visit-players','guest-companion-care','own-companion-care'].includes(item.key)||item.target<2)return null;
  const line=node('div','res-milestones');line.setAttribute('aria-label',item.progress+' of '+item.target+' complete');
  const precise=item.key==='own-companion-care'&&Array.isArray(item.actions_completed);
  const labels=precise?[['Pet','pet','companion'],['Treat','eat','treat'],['Play','play','play']]:Array.from({length:item.target},(_,i)=>[item.key==='visit-players'?'Visit '+(i+1):item.key==='guest-companion-care'?'Companion '+(i+1):'Care '+(i+1),null,item.key==='visit-players'?'cottage':'companion']);
  for(let i=0;i<labels.length;i++){const [label,action,art]=labels[i],done=precise?item.actions_completed.includes(action):i<item.progress,segment=node('span','res-milestone'+(done?' achieved':''));segment.setAttribute('aria-label',label+(done?' done':' not done'));const icon=node('span','res-milestone-art');icon.innerHTML=progressArt[art];segment.append(icon,node('span','',label));line.append(segment);}return line;
 }
 function hide(){overlay.hidden=true;btn.focus();}
 function link(key){hide();if(key==='give-gift'){void openOwnedGiftPicker();return;}if(key==='own-companion-care'){if(state.plots.me?.companion)openPet();else openShopDepartment('adoption');return;}
  const target=({'gym-workout':'gym','gym-stamina':'run','gym-strength':'lift','sauna-relax':'sauna','kitchen-recipe':'kitchen','hydration-water':'hydration'})[key];if(target){const wellness=parent.document.querySelector('[data-nav=wellness]');if(window.GymPreview?.queueResolutionTarget(target)){if(wellness)wellness.click();else showVillage('gym');}else showVillage('map');return;}
  if(key==='guest-companion-care'){openResolutionAccommodation('companion');return;}if(key==='snowball-throw'||key==='snowball-hit'){openResolutionAccommodation('snowball');return;}openResolutionAccommodation(null);
 }
 const serverTime=()=>Date.parse(server?.server_now)+performance.now()-receivedAt;
 const until=x=>Date.parse(x.active_until||'');
 const active=()=>allowed()?(server.progress||[]).filter(x=>Number.isFinite(until(x))&&until(x)>serverTime()):[];
 const dailyMode=()=>server?.window_mode==='uk-midnight';
 const fmt=ms=>{let s=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(s/3600))+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
 const multiplier=()=>{const rows=active();if(rows.length===server?.active_count)return server.multiplier_bps;const ladder=server?.tier_bps||[10000],base=Number(ladder[rows.length])||10000;return Math.min(Number(server?.streak_cap_bps)||100000,base+(Number(server?.streak_step_bps)||0)*rows.reduce((n,x)=>n+Math.max(0,(Number(x.streak)||1)-1),0));};
 const multText=()=> '×'+Number((multiplier()/10000).toFixed(4));
 function refreshClock(){btn.hidden=!allowed()||!owns();if(btn.hidden)overlay.hidden=true;const rows=active(),homeMult=btn.querySelector('[data-home-mult]'),badge=btn.querySelector('.res-scroll-ticket');badge.hidden=!rows.length;homeMult.textContent=multText();btn.classList.toggle('active-resolution-boost',!!rows.length);const count=Math.min(5,(server?.progress||[]).filter(x=>x.completed_today).length),art=btn.querySelector('.res-scroll-art'),src='resolutions-scroll'+(count?'-'+count:'')+'.svg';if(!art.src.endsWith('/'+src))art.src=src;btn.dataset.completed=String(count);const time=btn.querySelector('[data-home-timer]');time.textContent=rows.length?fmt(Math.min(...rows.map(until))-serverTime()):'';btn.setAttribute('aria-label',rows.length?'January Resolutions · '+count+' of 5 complete · '+multText()+' tickets'+(dailyMode()?' until midnight':''):'January Resolutions · '+count+' of 5 complete');if(!overlay.hidden){const total=overlay.querySelector('[data-total]');if(total)total.textContent=multText();const boost=overlay.querySelector('[data-boost-label]');if(boost)boost.textContent=dailyMode()&&rows.length?'Ticket boost until midnight':'Ticket boost';for(const el of overlay.querySelectorAll('[data-timer]')){const x=server.progress?.find(z=>z.key===el.dataset.timer),end=until(x||{});el.textContent=end>serverTime()?fmt(end-serverTime()):'Expired';el.parentElement.classList.toggle('expired',!(end>serverTime()));}}}
 function paint(){overlay.replaceChildren();const paper=node('div','res-paper'),head=node('div','res-head');head.append(node('h2','',server?.selection?.length?'January Resolutions':'Choose five resolutions for January'));const close=node('button','res-close','×');close.type='button';close.setAttribute('aria-label','Close');close.onclick=hide;head.append(close);paper.append(head);
 const selected=server?.selection||[],target=server?.choose_exactly||5;
 if(!selected.length){paper.classList.add('res-select-paper');const counter=node('div','res-counter');counter.append(node('strong','',chosen.size+' of '+target));const dots=node('div','res-dot-row');dots.setAttribute('aria-hidden','true');for(let i=0;i<target;i++)dots.append(node('span',i<chosen.size?'filled':''));counter.append(dots);paper.append(counter);const grid=node('div','res-grid');
 for(const item of server?.catalog||[]){const tile=node('button','res-choice');tile.type='button';tile.dataset.resolution=item.key;tile.setAttribute('aria-pressed',String(chosen.has(item.key)));tile.setAttribute('aria-label',title(item)+'. '+description(item));tile.append(node('strong','',title(item)),node('small','res-choice-detail',description(item)),node('small','res-choice-compact',compactDescription(item)));tile.disabled=busy;tile.onclick=()=>{if(chosen.has(item.key))chosen.delete(item.key);else if(chosen.size<target)chosen.add(item.key);err='';paint();};grid.append(tile);}paper.append(grid);const save=node('button','res-primary',busy?'Saving…':'Confirm my resolutions');save.type='button';save.disabled=busy||chosen.size!==target;save.onclick=async()=>{if(busy||chosen.size!==target)return;busy=true;err='';paint();try{const next=await villageRequest('resolutionChoose',{p_keys:[...chosen]});accept(next);chosen.clear();}catch(e){err=e.message||'Could not save. Try again.';}finally{busy=false;paint();}};paper.append(save);
 }else{const summary=node('div','res-summary'),left=node('div');const boostLabel=node('small','',dailyMode()&&active().length?'Ticket boost until midnight':'Ticket boost');boostLabel.dataset.boostLabel='1';left.append(boostLabel);const mult=node('strong','',multText());mult.dataset.total='1';left.append(mult);const img=node('img');img.src='../elfington/ticket-price.svg';img.alt='';summary.append(left,img);paper.append(summary);const rows=node('div','res-rows');
 for(const item of server.progress||[]){const done=!!item.completed_today,row=node('button','res-row'+(done?' completed':''));row.type='button';row.dataset.resolution=item.key;const mark=node('span','res-status',done?'✓':'');mark.setAttribute('aria-hidden','true');const label=node('span');label.append(node('strong','',title(item)),node('small','res-task-instruction',taskDescription(item)));if(!dailyMode()&&Number(item.streak)>0)label.append(node('small','res-streak',item.streak+' day streak'));const end=node('span','res-end');if(done||until(item)>serverTime()){if(!dailyMode()){const clock=node('i','res-clock');clock.setAttribute('aria-hidden','true');const timer=node('span','','');timer.dataset.timer=item.key;end.append(clock,timer);}else{end.classList.add('res-end-daily');end.setAttribute('aria-label','Completed today');}if(done)row.setAttribute('aria-disabled','true');else row.onclick=()=>link(item.key);}else{if(!end.childElementCount)end.classList.add('res-end-empty');row.onclick=()=>link(item.key);}row.append(mark,label,end);const milestones=taskMilestones(item);if(milestones){row.classList.add('res-has-milestones');row.append(milestones);}rows.append(row);}paper.append(rows);}
 if(err)paper.append(node('p','res-error',err));overlay.append(paper);refreshClock();}
 function celebrate(item){if(!item?.key||!observed)return;parent.postMessage({type:'elf-resolution-completion',season:observed.season,day:observed.day,key:item.key},location.origin);}
 function settleHydration(){if(!hydrationBack||!deferredHydration||deferredHydration.day!==observed?.day)return;const item=deferredHydration.item;deferredHydration=null;hydrationBack=false;celebrate(item);}
 function accept(next){if(!next||typeof next.enabled!=='boolean'||!Number.isFinite(Date.parse(next.server_now)))throw Error('Resolution status unavailable');
  const fresh=[];if(next.enabled&&next.uk_day&&next.season){const prior=observed,progress=new Map((next.progress||[]).map(x=>[x.key,!!x.completed_today]));
   if(prior&&prior.season===next.season)for(const item of next.progress||[])if(item.completed_today&&(prior.day===next.uk_day?prior.progress.get(item.key)===false:next.uk_day>prior.day))fresh.push(item);
   if(prior&&prior.day!==next.uk_day){deferredHydration=null;hydrationBack=false;}observed={season:next.season,day:next.uk_day,progress};
  }else{observed=null;deferredHydration=null;hydrationBack=false;}
  server=next;receivedAt=performance.now();refreshAt=performance.now();if(!overlay.hidden)paint();else refreshClock();
  for(const item of fresh){if(item.key==='hydration-water'){deferredHydration={item,day:observed.day};}else celebrate(item);}settleHydration();
 }
 async function refresh(force=false){if(stopped||document.hidden||!villageLoaded||introView)return pending;if(pending){if(force)refreshAgain=true;return pending;}if(!force&&performance.now()-refreshAt<15000)return pending;pending=(async()=>{try{accept(await villageRequest('resolutionState'));}catch{refreshAt=performance.now();server=null;refreshClock();}finally{pending=null;if(refreshAgain){refreshAgain=false;void refresh(true);}}})();return pending;}
 window.elfResolutionRefresh=()=>refresh(true);
 window.elfResolutionStatusKnown=()=>server!==null;
 const old=giftIconState;giftIconState=function(...args){old(...args);refreshClock();if(owns())void refresh();};
 btn.onclick=async()=>{if(!allowed())return;if(giftPanelOpen)void closeGiftInbox();overlay.hidden=false;paint();overlay.querySelector('.res-close')?.focus();await refresh(true);};overlay.addEventListener('click',e=>{if(e.target===overlay)hide();});overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();hide();}});
 function tick(){if(document.hidden||!villageSceneActive)return;if(!btn.hidden||!overlay.hidden)refreshClock();void refresh(dailyMode()&&server?.active_count>0&&!active().length);}
 poll=setInterval(tick,1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&villageSceneActive){refreshClock();void refresh(true);}});window.addEventListener('message',e=>{if(e.source===parent&&e.origin===location.origin&&e.data?.type==='elf-village-visibility'&&e.data.active===true){refreshClock();void refresh();}});
 for(const type of ['elf-wellness-proof','elf-kitchen-proof'])window.addEventListener(type,e=>{if(e.detail?.kind==='complete')void refresh(true);});
 window.addEventListener('elf-resolution-celebrate',e=>{if(e.detail?.key==='hydration-water'){hydrationBack=true;settleHydration();void refresh(true);}});
 window.addEventListener('message',e=>{if(e.source===parent&&e.origin===location.origin&&e.data?.type==='elf-resolution-refresh')void refresh(true);});
 window.addEventListener('pagehide',()=>{stopped=true;clearInterval(poll);},{once:true});tick();
};
