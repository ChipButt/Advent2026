
(function(){
'use strict';
if(location.hostname!=='elflympics-workshop-2026.pages.dev'&&!location.hostname.endsWith('.elflympics-workshop-2026.pages.dev'))return;
const $=id=>document.getElementById(id),q=(s,d=document)=>d.querySelector(s);
const art='./assets/elflympics-ui/judges/';
const help=$('elfGuideHelp'),training=$('elfGuideTraining'),event=$('eventDialog');
if(!help||!training||!event)return;
let current=null,cleanup=[],highlight=null,raf=0,previousFocus=null;
const panel=document.createElement('section');panel.id='elfGuidePanel';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','On-demand assistance');panel.innerHTML='<button type="button" class="guide-close" aria-label="Dismiss assistance">×</button><div class="guide-layout"><figure class="guide-character"><img alt=""><figcaption></figcaption></figure><div class="guide-copy"><p aria-live="polite"></p><div class="guide-actions"></div></div></div>';
const ring=document.createElement('div');ring.id='elfGuideHighlight';ring.hidden=true;ring.setAttribute('aria-hidden','true');
document.body.append(panel,ring);
const title=q('figcaption',panel),copy=q('p',panel),image=q('img',panel),actions=q('.guide-actions',panel);
const visible=e=>{if(!e||!e.isConnected||e.closest('[hidden]')||!e.getClientRects().length||e.ownerDocument.defaultView.getComputedStyle(e).visibility==='hidden')return false;try{const f=e.ownerDocument.defaultView.frameElement;return !f||visible(f);}catch{return false;}};
function docOf(frame){try{return frame?.contentDocument||null;}catch{return null;}}
function context(){
 const award=$('awardDetailDialog');if(award?.open)return {key:'awards',doc:document,host:award};
 const avatar=$('elfAvatarDialog');if(avatar?.open)return {key:'avatar',doc:docOf(q('iframe',avatar))||document,host:avatar.matches(':modal')?avatar:document.body};
 if(event.open)return {key:'event',doc:document,host:event};
 const active=q('.bottom-nav [data-nav].active')?.dataset.nav||'home';
 const village=$('villageView');
 if(village&&!village.hidden){const d=docOf(q('iframe',village));if(d){const nested=docOf(q('#villageContent iframe',d));const hero=q('#villageHero',d)?.dataset.hero||'';const heading=(q('.titlebar h1',d)?.textContent||q('.village-title h1',d)?.textContent||'').toLowerCase();if(nested&&/adopt|companion/i.test(heading))return {key:/adopt/i.test(heading)?'adoption':'companion',doc:nested,host:document.body};
 if(/adopt/.test(heading))return {key:'adoption',doc:d,host:document.body};
 if(/companion/.test(heading))return {key:'companion',doc:d,host:document.body};
 if(/shop|store/.test(hero+' '+heading)){const shopKey=visible(q('.basket-summary',d))||heading.includes('basket')?'basket':visible(q('.retail-detail',d))?'shopitem':visible(q('.retail-grid',d))?'catalogue':'shop';return {key:shopKey,doc:d,host:document.body};}
 if(/accommodation|directory/.test(hero+' '+heading))return {key:'accommodation',doc:d,host:document.body};
 const zone=q('#focusView',d)?.dataset.zone;
 if(visible(q('#focusView',d))&&(zone==='tree'||zone==='house'||zone==='snow'))return {key:zone,doc:d,host:document.body};
 return {key:active==='home'?'cottage':'village',doc:d,host:document.body};}}
 if($('awardsView')&&!$('awardsView').hidden)return {key:'awards',doc:document,host:document.body};
 return {key:active,doc:document,host:document.body};
}

const main=()=>document;
const villageDoc=()=>docOf(q('#villageView iframe'));
const companionDoc=()=>docOf(q('#villageContent iframe',villageDoc()||document));
const avatarDoc=()=>docOf(q('#elfAvatarDialog iframe'));
const activeDoc=()=>context().doc;
const norm=s=>String(s||'').trim().toLowerCase();
const find=(scope,selector,label)=>()=>{const d=scope();if(!d)return [];return [...d.querySelectorAll(selector)].filter(e=>visible(e)&&!e.disabled&&(!label||norm(e.textContent).startsWith(norm(label))));};
const stepDef=(text,scope,selector,label='',options={})=>({text,find:find(scope,selector,label),...options});
const done=text=>({text,done:true});
const nav=(key,text)=>stepDef(text,main,'[data-nav="'+key+'"]');
const v=(text,selector,label='',options={})=>stepDef(text,villageDoc,selector,label,options);
const m=(text,selector,label='',options={})=>stepDef(text,main,selector,label,options);
const c=(text,selector,label='',options={})=>stepDef(text,companionDoc,selector,label,options);
const a=(text,selector,label='',options={})=>stepDef(text,avatarDoc,selector,label,options);
const route=(label,steps)=>({label,steps});
const treeSteps=[
 v('Choose Baubles.','#decorContent .decor-menu button','Baubles',{skipIf:()=>{const d=villageDoc();return !!d&&visible(q('#decorContent .decor-nav',d))&&norm(q('#decorContent .decor-nav strong',d)?.textContent)==='baubles';}}),
 v('Choose an available bauble.','#decorContent .decoration-tile:not(:disabled)','',{unavailable:'There are no available baubles here. Visit the General Store to buy more, or close this guide.'}),
 v('Tap an empty spot on the tree to hang your bauble.','#treeShape','',{snapshot:d=>d.querySelectorAll('#treeDecorations [data-decoration]').length,verified:(d,n)=>d.querySelectorAll('#treeDecorations [data-decoration]').length>n}),
 v('Tap Done to return to your cottage.','#placementDone,#decorContent .decor-nav button','Done'),
 done('Lovely! You have decorated your tree. You can repeat this with other decorations.')
];
const houseSteps=[
 v('Open Wall colour.','#decorContent .decor-menu button','Wall colour'),
 v('Pick a different wall colour.','#decorContent .swatch:not(.selected)'),
 v('Tap Categories to return to the decoration menu.','#decorContent .decor-nav button','‹ Categories'),
 v('Tap Done to return to your cottage.','#decorContent .decor-footer button','Done'),
 done('Your cottage is ready! You can change its style and decorations whenever you like.')
];
const eventSteps=[
 m('Choose any unlocked event.','#allEvents .active-day:not(:disabled)'),
 m('Tap Practice. It never uses your official attempt.','#practiceButton'),
 m('Choose your settings if offered, then tap Start Practice.','#startEventButton','',{endOnAction:true})
];
const shopSteps=[
 v('Open Clothing.','#villageContent .shop-department','Clothing'),
 v('Select an item to inspect its price and colours.','#villageContent .retail-product'),
 v('Tap Try on my elf to preview it without changing your saved elf.','#villageContent .retail-detail button','Try on my elf'),
 v('Tap Basket to review what you have selected. No purchase is made.','#villageContent .retail-header-controls button','Basket'),
 done('This is your basket. Checkout is always your choice. Nothing has been purchased by this guide.')
];
const adoptionSteps=[
 c('Choose an animal to meet.','#store-summary .resident-card','',{unavailable:'The animals are loading or none are available. Use Refresh in the Adoption Center.'}),
 c('Tap Pet to say hello.','#store-summary [data-store-action="pet-animal"]'),
 c('Give the animal a treat to get to know it.','#store-summary [data-store-action="treat-animal"]'),
 done('If you want to adopt this companion, check its price and tap Adopt. The next confirmation is entirely your choice.')
];
const careSteps=[
 c('Tap Pet to spend time with your companion.','[data-store-action="care-pet"]'),
 c('Open Neckwear to browse your wardrobe.','#custom-tabs [data-tab="neck"]'),
 c('Choose a different available wardrobe item.','#customiser [data-look]:not([aria-pressed="true"]):not(:disabled)','',{unavailable:'No other owned option is available here. Browse accessories in the General Store.'}),
 done('Well done! Your companion keeps its own appearance, and you can change its wardrobe whenever you like.')
];
const avatarBack=()=>a('Return to the main wardrobe categories.','#navBack','',{skipIf:()=>!visible(q('#navBack',avatarDoc()||document))});
const avatarFace=[avatarBack(),a('Open Face to customise your features.','#tabs [data-group="face"]'),a('Choose Features to see face shape, skin tone, ears and freckles.','#tabs [data-section="features"]'),a('Choose a face shape.','#choices .choice:not(.selected)'),a('Open Eyes to explore eye shape, colour and lashes.','#tabs [data-section="eyes"]'),a('Try a different eye shape.','#choices .choice:not(.selected)')];
const avatarHair=[avatarBack(),a('Open Hair.','#tabs [data-group="hair"]'),a('Choose a hairstyle.','#choices .choice:not(.selected)'),a('Choose a hair colour.','#inlineColours .colour-choice:not(.selected)')];
const avatarBody=[avatarBack(),a('Open Body to customise your elf’s proportions.','#tabs [data-group="body"]'),a('Choose Height.','#tabs [data-cat="height"]'),a('Choose a height.','#choices .choice:not(.selected)'),a('Open Build to adjust the body shape.','#tabs [data-cat="build"]')];
const avatarClothes=[avatarBack(),a('Open Clothing. Tops, bottoms, full outfits, footwear and hats are here.','#tabs [data-group="wardrobe"]'),a('Open Tops.','#tabs [data-section="tops"]'),a('Choose a top from your available wardrobe.','#choices .choice:not(.selected)'),a('Open Hats to browse your headwear.','#tabs [data-section="hats"]')];
const avatarAccessories=[avatarBack(),a('Open Accessories for eyewear, jewellery and held items.','#tabs [data-group="accessories"]'),a('Open Eyewear.','#tabs [data-section="eyewear"]'),a('Choose a pair of glasses or None.','#choices .choice:not(.selected)'),a('Open Jewellery to browse earrings.','#tabs [data-section="earrings"]'),a('Open Held items to browse the items your elf can carry.','#tabs [data-section="held"]')];
const avatarBackdrop=[avatarBack(),a('Open Backdrop.','#tabs [data-group="backdrop"]'),a('Choose Backdrop to browse scenes for your elf.','#tabs [data-cat="bg"]'),a('Choose a backdrop.','#choices .choice:not(.selected)')];
const avatarFinish=()=>done('Your changes save automatically in Workshop. You can use Randomise or Reset, return to My Cottage, or visit the General Store for more clothing.');
const avatarSteps=[...avatarFace,...avatarHair,...avatarBody,...avatarClothes,...avatarAccessories,...avatarBackdrop,avatarBack(),avatarFinish()];
const itemBasketSteps=[
 v('Choose Add to basket. This does not spend your snowballs.','#villageContent .retail-detail button','Add to basket',{skipIf:()=>!![...(villageDoc()?.querySelectorAll('#villageContent .retail-detail button')||[])].find(e=>norm(e.textContent)==='in basket'),unavailable:'This item is already owned or cannot be added to the basket. Choose another item.'}),
 v('Open Basket to review your item.','#villageContent .retail-header-controls button','Basket'),
 done('Your item is in the basket. Review the price and quantity. No snowballs are spent until you choose Checkout.')
];
const visitSteps=[
 v('Select Players’ Accommodation on the village map.','[data-destination="accommodation"]'),
 v('Choose a competitor’s cottage.','#villageContent .accommodation-tile','',{filter:e=>!norm(e.textContent).includes('my cottage')&&!norm(e.textContent).includes('· here')}),
 done('You are visiting another cottage. Explore their decorations or open their snowball arena when you choose.')
];
const routes={
 home:[route('Find and practise an event',[nav('events','Tap Events in the bottom navigation.'),...eventSteps]),route('Explore the village',[nav('village','Tap Village to open the map.'),...visitSteps])],
 cottage:[route('Decorate my tree',[v('Tap your Christmas tree.','#garden [data-zone="tree"]'),...treeSteps]),route('Decorate my cottage',[v('Tap your cottage.','#garden [data-zone="house"]'),...houseSteps]),route('Edit my elf',[v('Tap your elf.','#garden [data-zone="elf"]'),...avatarSteps]),route('Care for my companion',[v('Tap your companion.','#garden [data-zone="pet"]','',{unavailable:'You need to adopt a companion first. Open the Village and visit the Adoption Center.'}),...careSteps]),route('Visit another cottage',[nav('village','Tap Village to open the map.'),...visitSteps])],
 village:[route('Visit another cottage',visitSteps),route('Shop for clothing',[v('Tap General Store.','[data-destination="shop"][data-department="general"]'),...shopSteps]),route('Meet a companion',[v('Tap Adoption Center.','[data-destination="shop"][data-department="adoption"]'),...adoptionSteps])],
 shop:[route('Browse and try on clothing',shopSteps),route('Add a decoration to my basket',[v('Open Decorations.','#villageContent .shop-department','Decorations'),v('Choose a decoration.','#villageContent .retail-product','',{filter:e=>!norm(e.textContent).includes('owned')}),...itemBasketSteps]),route('Browse decorations',[v('Open Decorations.','#villageContent .shop-department','Decorations'),v('Choose an item to view its details.','#villageContent .retail-product'),v('Open Basket to review your items.','#villageContent .retail-header-controls button','Basket'),done('Review your basket before paying. You can return to the General Store at any time.')]),route('Review my basket',[v('Tap Basket.','#villageContent .retail-header-controls button,.shop-departments button','Basket'),done('You can change quantities and check the total. Only tap Checkout if you want to buy.')])],
 catalogue:[route('Inspect an item and add it to my basket',[v('Choose an item.','#villageContent .retail-product'),...itemBasketSteps]),route('Review my basket',[v('Tap Basket.','#villageContent .retail-header-controls button','Basket'),done('Check your total before you decide whether to buy.')])],
 shopitem:[route('Add this item to my basket',itemBasketSteps),route('Try this item on',[v('Tap Try on my elf.','#villageContent .retail-detail button','Try on my elf'),done('This is a preview only. Your saved elf has not changed.')])],
 basket:[route('Review my basket',[done('Your basket shows the total cost and quantities. You can remove items before choosing Checkout. The guide never checks out for you.')])],
 adoption:[route('Meet an animal',adoptionSteps)],
 companion:[route('Care for my companion',careSteps)],
 tree:[route('Hang a bauble',treeSteps)],
 house:[route('Change my wall colour',houseSteps)],
 accommodation:[route('Visit a competitor',visitSteps.slice(1))],
 events:[route('Find and practise an event',eventSteps)],
 event:[route('Start a practice',[...eventSteps.slice(1)]),route('Use the instructions',[m('Tap the right arrow to advance the gameplay demonstration.','#demoNext'),m('Tap the left arrow to repeat the previous instruction.','#demoPrev'),done('You can replay each instruction as often as you like.')])],
 standings:[route('View the overall leaderboard',[m('Tap Overall Leaderboard.','.workshop-standing-menu button','Overall Leaderboard'),m('Tap Back to Standings.','#standingsView .workshop-hero-back'),done('You can check your overall championship position at any time.')]),route('Explore event leaderboards',[m('Tap Event Leaderboards.','.workshop-standing-menu button','Event Leaderboards'),m('Choose an event.','#leaderboardEvents .active-day:not(:disabled)'),done('The selected event leaderboard is now open.')]),route('Explore personal awards',[m('Tap Personal Awards.','#elfAwardsEntry'),m('Choose any award to see what you need to achieve.','#awardContent .award-tile'),m('Close the award details.','#awardDetailClose'),done('Grey awards are still to achieve. Earned awards are shown in full colour.')])],
 awards:[route('Explore my awards',[m('Tap an award to inspect its requirements.','#awardContent .award-tile'),m('Close the award details.','#awardDetailClose'),done('You can open any badge to check your progress.')])],
 profile:[route('Find my settings',[m('Tap Settings.','#profileSettingsToggle','',{skipIf:()=>visible($('profileSettingsPanel'))}),m('Tap Change Name.','#profileNameToggle','',{skipIf:()=>visible($('profileNameDetails'))}),done('Your name can be edited here. Save only if you want to change it.')]),route('Edit my elf',[m('Tap Edit My Elf.','#editElfAvatar'),...avatarSteps])],
 avatar:[route('Customise my elf',avatarSteps),route('Change my face',[...avatarFace,avatarBack(),avatarFinish()]),route('Change my hairstyle',[...avatarHair,avatarBack(),avatarFinish()]),route('Change my body',[...avatarBody,avatarBack(),avatarFinish()]),route('Change my clothing',[...avatarClothes,avatarBack(),avatarFinish()]),route('Choose accessories',[...avatarAccessories,avatarBack(),avatarFinish()]),route('Choose a backdrop',[...avatarBackdrop,avatarBack(),avatarFinish()])],
 snow:[route('Learn about aiming',[done('Drag from the snowball to aim and release at the crosshair. Each real throw uses one snowball. A separate no-cost interactive throwing tutorial is not available yet.')])],
 snowball:[route('Learn about aiming',[done('Choose a competitor, drag to aim and release. Each real throw costs one snowball. A separate training arena is not available yet.')])]
};
function clearStep(){cleanup.splice(0).forEach(f=>f());if(raf)cancelAnimationFrame(raf);raf=0;ring.hidden=true;highlight=null;}
function dismiss(restore=true){clearStep();current=null;panel.hidden=true;panel.removeAttribute('data-position');if(restore&&visible(previousFocus))previousFocus.focus({preventScroll:true});previousFocus=null;}
function mount(ctx){const host=ctx.host||document.body;if(panel.parentNode!==host)host.append(panel,ring);}
function say(text,name,judge='cal'){title.textContent=judge==='cal'?'Cal':'Ad';panel.setAttribute('aria-label','On-demand assistance: '+name);copy.textContent=text;image.src=art+judge+'-badge-right.png';image.alt=judge==='cal'?'Cal':'Ad';actions.replaceChildren();panel.hidden=false;positionPanel(null);}
function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;actions.append(b);positionPanel(highlight&&visible(highlight)?targetRect(highlight):null);return b;}
function targetRect(e){let r=e.getBoundingClientRect(),x=r.left,y=r.top,w=r.width,h=r.height,win=e.ownerDocument.defaultView;while(win!==window){const f=win.frameElement;if(!f)return null;const a=f.getBoundingClientRect();const sx=a.width/(f.clientWidth||a.width),sy=a.height/(f.clientHeight||a.height);x=a.left+x*sx;y=a.top+y*sy;w*=sx;h*=sy;win=f.ownerDocument.defaultView;}return {x,y,w,h};}
function positionPanel(r){const ctx=context();const topBar=ctx.host===event?q('.entry-heading',event):q('.masthead');const nav=q('.bottom-nav');const top=Math.max(8,topBar?.getBoundingClientRect().bottom||8)+5;const bottom=ctx.host===event?8:Math.max(8,innerHeight-(nav?.getBoundingClientRect().top||innerHeight)+6);panel.style.setProperty('--guide-top',top+'px');panel.style.setProperty('--guide-bottom',bottom+'px');const h=panel.getBoundingClientRect().height;const roomAbove=r?r.y-top:0,roomBelow=r?innerHeight-bottom-(r.y+r.h):innerHeight;panel.dataset.position=r&&roomAbove>=h+8&&(roomBelow<h+8||roomAbove>roomBelow)?'top':'bottom';}
function reposition(){raf=0;if(!current||!visible(highlight)){ring.hidden=true;positionPanel(null);return;}const r=targetRect(highlight);if(!r||r.y+r.h<0||r.y>innerHeight){ring.hidden=true;positionPanel(null);return;}positionPanel(r);ring.hidden=false;Object.assign(ring.style,{left:Math.max(0,r.x-3)+'px',top:Math.max(0,r.y-3)+'px',width:Math.min(innerWidth-Math.max(0,r.x-3),r.w+6)+'px',height:Math.min(innerHeight-Math.max(0,r.y-3),r.h+6)+'px'});}
function watch(e){highlight=e;const schedule=()=>{if(!raf)raf=requestAnimationFrame(reposition);};const wins=new Set([window,e.ownerDocument.defaultView]);for(const w of wins){w.addEventListener('resize',schedule);w.addEventListener('scroll',schedule,true);cleanup.push(()=>{w.removeEventListener('resize',schedule);w.removeEventListener('scroll',schedule,true);});}e.scrollIntoView({block:'nearest',inline:'nearest'});positionPanel(targetRect(e));schedule();}

function menu(){
 clearStep();const ctx=context(),choices=routes[ctx.key]||routes.home;current={ctx,index:-1};mount(ctx);
 say('What would you like me to show you?',ctx.key);
 for(const item of choices)button(item.label,()=>{current={route:item,index:-1};step(0);});
 if(ctx.key==='event'&&festiveReady())button('Interactive game tutorial',startTraining);
 if(ctx.key==='home'&&$('heroHow'))button('Replay introduction',()=>{dismiss(false);$('heroHow').click();});
}
function step(i){
 clearStep();const run=current;if(!run?.route)return;
 const item=run.route,st=item.steps[i];if(!st){dismiss(false);return;}
 run.index=i;
 if(st.skipIf?.()){step(i+1);return;}
 const ctx=context();mount(ctx);say(st.text,item.label,i%2?'ad':'cal');
 if(st.done)return;
 let target=null,waiting=false,attempting=false,retryButton=null,observer=null,refreshId=0,waitTimer=0,watchedDocs=new Set();
 function cleanupWait(){if(refreshId)cancelAnimationFrame(refreshId);if(waitTimer)clearTimeout(waitTimer);observer?.disconnect();for(const d of watchedDocs)d.removeEventListener('load',refresh,true);watchedDocs.clear();}
 cleanup.push(cleanupWait);
 function getTargets(){const list=st.find?.()||[];return st.filter?list.filter(st.filter):list;}
 function refresh(){if(refreshId||current!==run||run.index!==i)return;refreshId=requestAnimationFrame(()=>{refreshId=0;bind();});}
 function observeWaiting(){if(!observer)observer=new MutationObserver(refresh);for(const d of [document,villageDoc(),companionDoc(),avatarDoc()].filter(Boolean)){if(watchedDocs.has(d))continue;watchedDocs.add(d);d.addEventListener('load',refresh,true);if(d.body)observer.observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','disabled','open','aria-pressed','class']});}}
 function bind(){
  if(current!==run||run.index!==i)return;
  const ctx=context();mount(ctx);const targets=getTargets();
  if(!targets.length){
   observeWaiting();if(!waiting){waiting=true;waitTimer=setTimeout(()=>{if(current===run&&run.index===i&&!getTargets().length){copy.textContent=st.unavailable||'This control is not available on the current screen. Return to the relevant screen and try again.';actions.replaceChildren();button('Choose another guide',menu);positionPanel(null);}},1800);}
   return;
  }
  if(waiting){cleanupWait();observer=null;waiting=false;copy.textContent=st.text;actions.replaceChildren();}
  target=targets[0];watch(target);
  const root=target.ownerDocument;
  const clicked=e=>{
   if(current!==run||run.index!==i||attempting)return;
   const selected=getTargets().find(el=>el===e.target||el.contains(e.target));
   if(!selected)return;
   const before=st.snapshot?.(root);attempting=true;
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(current!==run||run.index!==i)return;attempting=false;
    if(st.verified&&!st.verified(root,before)){copy.textContent='Try an empty spot inside the highlighted area.';return;}
    if(st.endOnAction){dismiss(false);return;}
    step(i+1);
   }));
  };
  root.addEventListener('click',clicked,true);cleanup.push(()=>root.removeEventListener('click',clicked,true));
 }
 bind();
}
function festiveReady(){try{return event.open&&state.selected?.game?.key==='festive-blocks'&&state.selected?.step==='how'&&!raceHelp&&!$('raceDialog').open;}catch{return false;}}
function openHelp(e){if(!panel.hidden){dismiss();return;}previousFocus=e.currentTarget;menu();}
help.addEventListener('click',openHelp);$('elfEventGuideHelp')?.addEventListener('click',openHelp);
document.documentElement.classList.add('elf-guide-ready');const legacyHelp=$('heroHow');if(legacyHelp)legacyHelp.hidden=true;
q('.guide-close',panel).onclick=()=>dismiss();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();dismiss();}},true);
document.addEventListener('click',e=>{if(e.target.closest?.('[data-nav]')&&current?.index===-1)dismiss(false);},true);
event.addEventListener('close',()=>{if(current?.index===-1&&panel.parentNode===event)dismiss(false);training.hidden=true;});
const updateTraining=()=>{training.hidden=!festiveReady();};new MutationObserver(updateTraining).observe(event,{attributes:true,attributeFilter:['open']});new MutationObserver(updateTraining).observe($('entryHow'),{attributes:true,attributeFilter:['hidden']});
const tutorial=document.createElement('dialog');tutorial.id='elfTutorialDialog';tutorial.setAttribute('aria-label','Festive Blocks interactive tutorial');tutorial.innerHTML='<header><strong>Festive Blocks · Training</strong><button type="button" class="tutorial-exit" aria-label="Close tutorial">×</button></header><div class="tutorial-speech"><figure class="guide-character"><img src="'+art+'cal-badge-right.png" alt=""><figcaption>Cal</figcaption></figure><p aria-live="polite"></p></div><iframe title="Interactive Festive Blocks training"></iframe>';document.body.append(tutorial);
const frame=q('iframe',tutorial),speech=q('p',tutorial),exit=q('.tutorial-exit',tutorial);
function startTraining(){if(!festiveReady()||tutorial.open)return;dismiss(false);speech.textContent='Step 1 of 2: Drag the highlighted red piece into the gold outline to complete the top row. Colours do not need to match!';exit.setAttribute('aria-label','Close tutorial');tutorial.showModal();frame.src='./games/festive-blocks/index.html?elfTutorial=1&v=1';}
training.onclick=startTraining;
exit.onclick=()=>tutorial.close();tutorial.addEventListener('close',()=>{frame.removeAttribute('src');frame.src='about:blank';if(event.open)training.focus({preventScroll:true});});
window.addEventListener('message',e=>{if(!tutorial.open||e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.type!=='elf-guide-festive-progress')return;if(e.data.step===1)speech.textContent='Step 2 of 2: Well done! Now drag the highlighted blue piece into the gold outline to complete the column.';if(e.data.step===2){speech.textContent='Brilliant! You cleared a row and a column using different colours. Training complete!';exit.setAttribute('aria-label','Finish tutorial');exit.focus({preventScroll:true});}});
updateTraining();
})();
