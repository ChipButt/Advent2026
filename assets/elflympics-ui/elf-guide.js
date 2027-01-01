
(function(){
'use strict';
if(typeof expandedFeatures==='undefined'||!expandedFeatures)return;
const $=id=>document.getElementById(id),q=(s,d=document)=>d.querySelector(s);
const art='./assets/elflympics-ui/judges/';
const mayorName='May Aura the Mayor',mayorArt='./assets/elfington/mayor-may-aura.svg';
const mayorActive=()=>document.documentElement.classList.contains('elfington-world')&&(Date.now()>=Date.parse('2027-01-01T00:00:00Z')||location.hostname==='elflympics-workshop-2026.pages.dev')&&context().key!=='event';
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
 if(visible(q('#standingsView.elfington-hall-active')))return {key:'standings',doc:document,host:document.body};
 const village=$('villageView');
 if(village&&!village.hidden){
  const d=docOf(q('iframe',village));
  if(d&&visible(q('#februaryCourtFrame',d))&&window.ElfSeasonPreview?.nativeSnapshot())return {key:'cupid',doc:d,host:document.body};
  if(d&&(active==='wellness'||d.documentElement.classList.contains('gym-room-active')||visible(q('.hydration-cooler-stage,.hydration-shell',d)))){
   let key='wellness';const inside=sel=>visible(q(sel,d));
   if(inside('.hydration-cooler-stage,.hydration-shell'))key='hydration';
   else if(inside('.kitchen-shell')){const mode=q('.kitchen-shell',d).dataset.mode;key=mode==='collect'?'kitchenPlay':'kitchen';}
   else if(inside('.sauna-shell'))key='sauna';
   else if(inside('[data-station-tap]'))key='gym-'+q('[data-station-tap]',d).dataset.stationTap;
   else if(inside('[data-station-zone]'))key='gym';
   return {key,doc:d,host:document.body};
  }
 }
 if(visible($('helpView')))return {key:'profileHelp',doc:document,host:document.body};
 if(active==='events'&&document.documentElement.classList.contains('elfington-world')){
  const hub=$('arcadeHub');const key=visible(q('.arcade-detail,.arcade-jigsaw-setup',hub||document))?'arcadeDetail':visible(q('.arcade-game-grid',hub||document))?'arcadeList':'events';
  return {key,doc:document,host:document.body};
 }
 if(village&&!village.hidden){const d=docOf(q('iframe',village));if(d){if(visible(q('#overview',d)))return {key:d.documentElement.dataset.cottageOwner==='self'?'cottage':'visitor',doc:d,host:document.body};if(visible(q('#focusView[data-zone="snow"]',d)))return {key:'snow',doc:d,host:document.body};const nested=docOf(q('#villageContent iframe',d));const hero=q('#villageHero',d)?.dataset.hero||'';const heading=(q('.titlebar #title',d)?.textContent||q('.titlebar h1',d)?.textContent||q('.village-title h1',d)?.textContent||'').toLowerCase();if(nested&&/adopt|companion/i.test(heading))return {key:/adopt/i.test(heading)?'adoption':'companion',doc:nested,host:document.body};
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
const treeTab=label=>v('Open '+label+'.','#decorContent .tree-tabs .tree-tab',label);
const ownedGroup=v('Choose a style that has decorations available.','#decorContent .tree-shelf .tree-item','',{filter:e=>parseInt(e.querySelector('small')?.textContent||'0',10)>0||e.classList.contains('active')&&!!e.ownerDocument.querySelector('.tree-colours .tree-colour:not(:disabled)'),unavailable:'You have no decorations of this type available. Choose Buy more decorations from the help menu.'});
const treeColour=v('Tap a colour with decorations available.','#decorContent .tree-colours .tree-colour:not(:disabled)');
const decorationState=d=>d.querySelector('#treeDecorations')?.innerHTML||'';
const treeAction=(text,selector,label='',options={})=>v(text,selector,label,options);
const treeSteps=[treeTab('Ornaments'),ownedGroup,treeColour,treeAction('Tap an empty spot on the tree to hang your decoration.','#world','',{snapshot:decorationState,verified:(d,n)=>decorationState(d)!==n,unavailable:'Choose an available ornament first.'}),done('Lovely! Tap more places to use your remaining ornaments. Changes save automatically.')];
const strandSteps=label=>[treeTab(label),ownedGroup,treeColour,treeAction('Start on the tree, drag across the branches and release to hang your strand. You can continue from its end, or start another strand.','#world','',{gesture:true,snapshot:decorationState,verified:(d,n)=>decorationState(d)!==n}),done('The strand is on your tree. You can extend it, move it or use Undo. Try Wrap for automatic placement.')];
const wrapSteps=[treeTab('Lights'),ownedGroup,treeColour,treeAction('Tap Wrap to hang a strand automatically.','#decorContent .tree-tools button','Wrap',{snapshot:decorationState,verified:(d,n)=>decorationState(d)!==n}),done('Your lights are wrapped around the tree.')];
const topperSteps=[treeTab('Toppers'),ownedGroup,treeColour,done('Your chosen topper is fitted automatically. Choosing another replaces it and returns the previous one to your inventory.')];
const treeStyleSteps=[treeTab('Trees'),v('Choose a different tree style. Your existing decorations stay with the tree.','#decorContent .tree-shelf .tree-item:not(.active)'),done('Your tree style has changed.')];
const removeSteps=[v('Tap Remove to switch into removal mode.','#decorContent .tree-tools button','Remove',{filter:e=>norm(e.textContent)==='remove',skipIf:()=>!!villageDoc()?.querySelector('#scene.remove-mode')}),v('Tap a decoration to return it to your inventory.','#treeDecorations [data-decoration]','',{snapshot:decorationState,verified:(d,n)=>decorationState(d)!==n}),v('Tap Stop removing to leave removal mode.','#decorContent .tree-tools button','Stop removing'),done('The removed decoration is back in your inventory.')];
const undoSteps=[v('Tap Undo to reverse the last change.','#decorContent .tree-tools button','Undo',{unavailable:'There is no change to undo in this editing session.'}),done('Your last change has been reversed.')];
const clearSteps=[v('Tap Remove all. Confirm only if you want to return all decorations to your inventory.','#decorContent .editor-remove-all','',{snapshot:decorationState,verified:(d,n)=>decorationState(d)!==n,unavailable:'There are no decorations to remove.'}),done('You can decorate again using your returned items, or undo the change.')];
const shopFromEditor=[v('Tap the blue Shop button.','#decorContent .editor-shop'),v('Choose a decoration to view its details.','#villageContent .retail-product')];
const houseAreaStep=label=>v('Open '+label+'.','#decorContent .house-editor-areas .tree-tab',label);
const houseTabStep=label=>v('Choose '+label+'.','#decorContent .house-category-tabs .tree-tab',label);
const houseColourSteps=label=>[houseAreaStep('House Design'),houseTabStep(label),v('Choose a different colour.','#decorContent .tree-colour:not(.active)'),done('Your changes save automatically. Tap My Cottage to return.')];
const houseSteps=houseColourSteps('Walls');
const houseDecorSteps=label=>[houseAreaStep('Decorations'),houseTabStep(label),v('Choose an owned decoration to place it on your cottage.','#decorContent .tree-shelf .tree-item:not(.active):not(:disabled)','',{filter:e=>!/^none$/i.test(e.getAttribute('aria-label')||''),unavailable:'No other owned decoration is available. Use the Shop button to get more.'}),done('Your decoration has been applied and saved.')];
const houseLightSteps=[houseAreaStep('Decorations'),houseTabStep('Lights'),v('Choose a light style.','#decorContent .house-light-styles .tree-item'),v('Choose a colour with lights available.','#decorContent .tree-colour','',{filter:e=>parseInt(e.querySelector('span')?.textContent||'0',10)>0}),v('Tap a highlighted cottage light position.','#world [data-light-zone]','',{unavailable:'Choose All lights instead if the individual positions are unavailable.'}),done('You can tap individual positions to toggle them, or use All lights and Remove lights.')];
const houseAllLights=[houseAreaStep('Decorations'),houseTabStep('Lights'),v('Choose a light style.','#decorContent .house-light-styles .tree-item'),v('Choose a colour with lights available.','#decorContent .tree-colour','',{filter:e=>parseInt(e.querySelector('span')?.textContent||'0',10)>0}),v('Tap All lights to decorate the whole cottage. You need enough strings.','#decorContent .tree-tools button','All lights'),done('Lights are shared with your tree. You can buy more from the Shop.')];
const returnCottage=[nav('home','Tap My Cottage in the bottom navigation.'),done('Your changes have already saved.')];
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
const avatarFinish=()=>done('Your changes save automatically. You can use Randomise or Reset, return to My Cottage, or visit the General Store for more clothing.');
const avatarSteps=[...avatarFace,...avatarHair,...avatarBody,...avatarClothes,...avatarAccessories,...avatarBackdrop,avatarBack(),avatarFinish()];
const itemBasketSteps=[
 v('Choose Add to basket. This does not spend your snowballs.','#villageContent .retail-detail button','Add to basket',{skipIf:()=>!![...(villageDoc()?.querySelectorAll('#villageContent .retail-detail button')||[])].find(e=>norm(e.textContent)==='in basket'),unavailable:'This item is already owned or cannot be added to the basket. Choose another item.'}),
 v('Open Basket to review your item.','#villageContent .retail-header-controls button','Basket'),
 done('Your item is in the basket. Review the price and quantity. No snowballs are spent until you choose Checkout.')
];
const snowArenaStep=v('Tap the elf or a snow mound in this competitor’s garden to open their Snowball Arena.','#garden [data-zone="snow"]','',{unavailable:'Choose another competitor’s cottage first.'});
const arenaDoc=()=>docOf(q('#gameFrame',villageDoc()||document));
const snowAimSteps=[{...done('Press and hold the snowball at the bottom of the arena. Slide your finger to aim; the crosshair appears just above your finger. Follow the elf or companion as they pop up from the snow mounds, then release when the crosshair is on your target. Each throw costs one snowball. You can leave the arena without throwing.'),find:find(arenaDoc,'#launch')}];
const visitSteps=[
 v('Select Players’ Accommodation on the village map.','[data-destination="accommodation"]'),
 v('Choose a competitor’s cottage.','#villageContent .accommodation-tile','',{filter:e=>!norm(e.textContent).includes('my cottage')&&!norm(e.textContent).includes('· here')}),
 done('You are visiting another cottage. Explore their decorations or open their snowball arena when you choose.')
];
const challengeSteps=[nav('village','Tap Village in the bottom navigation.'),...visitSteps.slice(0,2),snowArenaStep,...snowAimSteps];
const routes={
 home:[route('Find and practise an event',[nav('events','Tap Events in the bottom navigation.'),...eventSteps]),route('Explore the village',[nav('village','Tap Village to open the map.'),...visitSteps])],
 cottage:[route('Name my cottage',[m('Tap the pencil beside your cottage title.','#renameCottage'),done('Choose a name and tap Save name. Leave blank to return to My Cottage.')]),route('Challenge a competitor',challengeSteps),route('How to throw snowballs',challengeSteps),route('Decorate my tree',[v('Tap your Christmas tree.','#garden [data-zone="tree"]'),...treeSteps]),route('Decorate my cottage',[v('Tap your cottage.','#garden [data-zone="house"]'),...houseSteps]),route('Edit my elf',[v('Tap your elf.','#garden [data-zone="elf"]'),...avatarSteps]),route('Care for my companion',[v('Tap your companion.','#garden [data-zone="pet"]','',{unavailable:'You need to adopt a companion first. Open the Village and visit the Adoption Center.'}),...careSteps]),route('Visit another cottage',[nav('village','Tap Village to open the map.'),...visitSteps])],
 visitor:[route('Challenge this competitor',[snowArenaStep,...snowAimSteps]),route('How to throw snowballs',[snowArenaStep,...snowAimSteps]),route('Visit another competitor',[v('Tap Back to Players’ Accommodation.','#zoomBack'),...visitSteps.slice(1)])],
 village:[route('Visit another cottage',visitSteps),route('Shop for clothing',[v('Tap General Store.','[data-destination="shop"][data-department="general"]'),...shopSteps]),route('Meet a companion',[v('Tap Adoption Center.','[data-destination="shop"][data-department="adoption"]'),...adoptionSteps])],
 shop:[route('Browse and try on clothing',shopSteps),route('Add a decoration to my basket',[v('Open Decorations.','#villageContent .shop-department','Decorations'),v('Choose a decoration.','#villageContent .retail-product','',{filter:e=>!norm(e.textContent).includes('owned')}),...itemBasketSteps]),route('Browse decorations',[v('Open Decorations.','#villageContent .shop-department','Decorations'),v('Choose an item to view its details.','#villageContent .retail-product'),v('Open Basket to review your items.','#villageContent .retail-header-controls button','Basket'),done('Review your basket before paying. You can return to the General Store at any time.')]),route('Review my basket',[v('Tap Basket.','#villageContent .retail-header-controls button,.shop-departments button','Basket'),done('You can change quantities and check the total. Only tap Checkout if you want to buy.')])],
 catalogue:[route('Inspect an item and add it to my basket',[v('Choose an item.','#villageContent .retail-product'),...itemBasketSteps]),route('Review my basket',[v('Tap Basket.','#villageContent .retail-header-controls button','Basket'),done('Check your total before you decide whether to buy.')])],
 shopitem:[route('Add this item to my basket',itemBasketSteps),route('Try this item on',[v('Tap Try on my elf.','#villageContent .retail-detail button','Try on my elf'),done('This is a preview only. Your saved elf has not changed.')])],
 basket:[route('Review my basket',[done('Your basket shows the total cost and quantities. You can remove items before choosing Checkout. The guide never checks out for you.')])],
 adoption:[route('Meet an animal',adoptionSteps)],
 companion:[route('Care for my companion',careSteps)],
 tree:[route('Hang an ornament or bauble',treeSteps),route('Hang lights by hand',strandSteps('Lights')),route('Wrap lights automatically',wrapSteps),route('Hang tinsel or garlands',strandSteps('Garlands')),route('Add or change a topper',topperSteps),route('Change my tree style',treeStyleSteps),route('Remove a decoration',removeSteps),route('Undo a change',undoSteps),route('Remove all decorations',clearSteps),route('Buy more decorations',[...shopFromEditor,...itemBasketSteps]),route('Surprise me',[v('Tap Surprise me to decorate with your available items.','#decorContent .tree-tools button','Surprise me'),done('You can use Undo if you prefer your previous design.')]),route('Return to My Cottage',returnCottage)],
 house:[route('Change my wall colour',houseSteps),route('Change my roof colour',houseColourSteps('Roof')),route('Change my door colour',houseColourSteps('Door')),route('Change my wall style',[houseAreaStep('House Design'),houseTabStep('Walls'),v('Choose a wall style.','#decorContent .tree-shelf .tree-item:not(.active)'),done('Your wall style is saved.')]),route('Hang cottage lights',houseAllLights),...['Wreaths','Boxes','Mats','Stickers'].map(label=>route('Add '+label.toLowerCase(),houseDecorSteps(label))),route('Remove cottage lights',[houseAreaStep('Decorations'),houseTabStep('Lights'),v('Tap Remove lights.','#decorContent .tree-tools button','Remove lights'),done('The lights return to your shared inventory.')]),route('Undo a change',undoSteps),route('Remove all cottage decorations',[houseAreaStep('Decorations'),v('Tap Remove all and confirm only if you want to remove the decorations and lights.','#decorContent .editor-remove-all'),done('Your cottage design and colours remain unchanged.')]),route('Buy more decorations',[houseAreaStep('Decorations'),...shopFromEditor,...itemBasketSteps]),route('Return to My Cottage',returnCottage)],
 accommodation:[route('Visit a competitor',visitSteps.slice(1))],
 events:[route('Find and practise an event',eventSteps)],
 event:[route('Start a practice',[...eventSteps.slice(1)]),route('Use the instructions',[m('Tap the right arrow to advance the gameplay demonstration.','#demoNext'),m('Tap the left arrow to repeat the previous instruction.','#demoPrev'),done('You can replay each instruction as often as you like.')])],
 standings:[route('View the overall leaderboard',[m('Tap Overall Leaderboard.','.workshop-standing-menu button','Overall Leaderboard'),m('Tap the back button.','#standingsView .workshop-hero-back'),done('You can check your overall championship position at any time.')]),route('Explore event leaderboards',[m('Tap Event Leaderboards.','.workshop-standing-menu button','Event Leaderboards'),m('Choose an event.','#leaderboardEvents .active-day:not(:disabled)'),done('The selected event leaderboard is now open.')]),route('Explore personal awards',[m('Tap Personal Awards.','#elfAwardsEntry'),m('Choose any award to see what you need to achieve.','#awardContent .award-tile'),m('Close the award details.','#awardDetailClose'),done('Grey awards are still to achieve. Earned awards are shown in full colour.')])],
 awards:[route('Explore my awards',[m('Tap an award to inspect its requirements.','#awardContent .award-tile'),m('Close the award details.','#awardDetailClose'),done('You can open any badge to check your progress.')])],
 profile:[route('Find my settings',[m('Tap Settings.','#profileSettingsToggle','',{skipIf:()=>visible($('profileSettingsPanel'))}),m('Tap Change Name.','#profileNameToggle','',{skipIf:()=>visible($('profileNameDetails'))}),done('Your name can be edited here. Save only if you want to change it.')]),route('Edit my elf',[m('Tap Edit My Elf.','#editElfAvatar'),...avatarSteps])],
 avatar:[route('Customise my elf',avatarSteps),route('Change my face',[...avatarFace,avatarBack(),avatarFinish()]),route('Change my hairstyle',[...avatarHair,avatarBack(),avatarFinish()]),route('Change my body',[...avatarBody,avatarBack(),avatarFinish()]),route('Change my clothing',[...avatarClothes,avatarBack(),avatarFinish()]),route('Choose accessories',[...avatarAccessories,avatarBack(),avatarFinish()]),route('Choose a backdrop',[...avatarBackdrop,avatarBack(),avatarFinish()])],
 snow:[route('How to throw snowballs',snowAimSteps)],
 snowball:[route('Learn about aiming',[done('Choose a competitor, drag to aim and release. Each real throw costs one snowball. A separate training arena is not available yet.')])]
};
function clearStep(){cleanup.splice(0).forEach(f=>f());if(raf)cancelAnimationFrame(raf);raf=0;ring.hidden=true;highlight=null;}
function dismiss(restore=true){clearStep();current=null;panel.hidden=true;panel.removeAttribute('data-position');if(restore&&visible(previousFocus))previousFocus.focus({preventScroll:true});previousFocus=null;}
function mount(ctx){const host=ctx.host||document.body;if(panel.parentNode!==host)host.append(panel,ring);}
function guideWalletText(text){return document.documentElement.classList.contains("elfington-world")?String(text).replace("This does not spend your snowballs.","This does not spend your Tickets.").replace("No snowballs are spent until you choose Checkout.","No Tickets are spent until you choose Checkout."):text;}
function say(text,name,judge='cal'){const mayor=mayorActive(),speaker=mayor?mayorName:judge==='cal'?'Cal':'Ad';panel.dataset.mayor=String(mayor);panel.dataset.menu='false';title.textContent=speaker;panel.setAttribute('aria-label',(mayor?'Elfington Guide: ':'On-demand assistance: ')+name);copy.textContent=guideWalletText(text);image.src=mayor?mayorArt:art+judge+'-badge-right.png';image.alt=speaker;actions.replaceChildren();panel.hidden=false;positionPanel(null);}
function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;actions.append(b);positionPanel(highlight&&visible(highlight)?targetRect(highlight):null);return b;}
function targetRect(e){let r=e.getBoundingClientRect(),x=r.left,y=r.top,w=r.width,h=r.height,win=e.ownerDocument.defaultView;while(win!==window){const f=win.frameElement;if(!f)return null;const a=f.getBoundingClientRect();const sx=a.width/(f.clientWidth||a.width),sy=a.height/(f.clientHeight||a.height);x=a.left+x*sx;y=a.top+y*sy;w*=sx;h*=sy;win=f.ownerDocument.defaultView;}return {x,y,w,h};}
function positionPanel(r){const ctx=context();const topBar=ctx.host===event?q('.entry-heading',event):q('.masthead');const nav=q('.bottom-nav');const top=Math.max(8,topBar?.getBoundingClientRect().bottom||8)+5;const bottom=ctx.host===event?8:Math.max(8,innerHeight-(nav?.getBoundingClientRect().top||innerHeight)+6);panel.style.setProperty('--guide-top',top+'px');panel.style.setProperty('--guide-bottom',bottom+'px');const h=panel.getBoundingClientRect().height;const roomAbove=r?r.y-top:0,roomBelow=r?innerHeight-bottom-(r.y+r.h):innerHeight;panel.dataset.position=r&&roomAbove>=h+8&&(roomBelow<h+8||roomAbove>roomBelow)?'top':'bottom';}
function reposition(){raf=0;if(!current||!visible(highlight)){ring.hidden=true;positionPanel(null);return;}const r=targetRect(highlight);if(!r||r.y+r.h<0||r.y>innerHeight){ring.hidden=true;positionPanel(null);return;}positionPanel(r);ring.hidden=false;Object.assign(ring.style,{left:Math.max(0,r.x-3)+'px',top:Math.max(0,r.y-3)+'px',width:Math.min(innerWidth-Math.max(0,r.x-3),r.w+6)+'px',height:Math.min(innerHeight-Math.max(0,r.y-3),r.h+6)+'px'});}
function watch(e){highlight=e;const schedule=()=>{if(!raf)raf=requestAnimationFrame(reposition);};const wins=new Set([window,e.ownerDocument.defaultView]);for(const w of wins){w.addEventListener('resize',schedule);w.addEventListener('scroll',schedule,true);cleanup.push(()=>{w.removeEventListener('resize',schedule);w.removeEventListener('scroll',schedule,true);});}e.scrollIntoView({block:'nearest',inline:'nearest'});positionPanel(targetRect(e));schedule();}

function postCeremonyChoices(key){
 const existing=routes[key]||routes.home;
 if(!document.documentElement.classList.contains("elfington-world"))return existing;
 const newspaper=route("What’s changed in Elfington?",[nav("home","Tap My Cottage to find the latest Elfington Times."),v("Tap the noticeboard in your garden to read the special edition.","#garden [data-zone=newspaper]"),done("The latest Elfington Times explains the key updates. Your previous progress is safe.")]);
 const ticket=route("How do Tickets work?",[done("Your old snowball wallet is now purple Tickets, one for one. Redeem Tickets for purchases at the General Store and Adoption Center. Eligible Arcade games earn Tickets, except the weekly featured game which earns snowballs instead.")]);
 const ammo=route("Buy more snowballs",[done("Tap the snowball in the top banner, choose a quantity and confirm. Each snowball costs one Ticket. They are stored separately and used for throws.")]);
 const arcade=route("Explore the Arcade",[nav("events","Tap Arcade in the bottom navigation."),done("Choose an arcade machine or board game. Eligible games earn Tickets, except the featured Game of the Week, which earns snowballs instead.")]);
 const history=route("Replay the closing ceremony",[...(key==="standings"?[]:[nav("village","Tap Village in the bottom navigation."),v("Tap the Hall of Fame cabinet.","[data-destination=hall]")]),done("Choose the closing ceremony replay. Your original results and awards are unchanged.")]);
 const wellness=route("Visit the Wellness Centre",[nav("wellness","Tap Wellness Centre in the bottom navigation."),done("Choose Gym, Kitchen or Sauna. In January, complete your selected daily resolutions to earn a Ticket multiplier until midnight.")]);
 if(key==="events")return [arcade,ticket,ammo,newspaper,history,wellness];
 if(key==="home")return [newspaper,ticket,ammo,arcade,history,wellness,...existing.filter(x=>!x.label.includes("practise"))];
 if(key==="cottage")return [newspaper,ticket,ammo,history,wellness,...existing];
 if(key==="standings")return [history,newspaper,...existing];
 if(key==="snow"||key==="visitor"||key==="snowball")return [ammo,...existing];
 if(["village","profile","shop","catalogue","shopitem","basket","adoption","wellness"].includes(key))return [history,wellness,newspaper,ticket,...existing];
 return existing;
}
// Elfington assistance is deliberately scoped to the player's current screen.
// The championship walkthroughs remain available only in the historical mode.
const tip=(label,text)=>route(label,[done(text)]);
const screenLabels={cupid:'Cupid’s Court',home:'My Cottage',cottage:'My Cottage',visitor:'Visiting a cottage',village:'Village',shop:'General Store',catalogue:'Shop catalogue',shopitem:'Shop item',basket:'Basket',adoption:'Adoption Centre',companion:'Companion',tree:'Tree decorations',house:'Cottage design',accommodation:'Players’ Accommodation',events:'Arcade',arcadeList:'Games',arcadeDetail:'Game details',event:'Game',standings:'Hall of Fame',awards:'Personal Awards',profile:'Profile',profileHelp:'How it works',avatar:'Edit My Elf',snow:'Snowball arena',snowball:'Snowball arena',wellness:'Wellness Centre',gym:'Gym','gym-run':'Treadmill','gym-lift':'Weights','gym-jump':'Star jumps',kitchen:'Kitchen',kitchenPlay:'Collect ingredients',sauna:'Sauna',hydration:'Water cooler'};
function mayorChoices(key){
 const status=()=>{try{return window.ElfArcadeHub?.status?.()||null}catch{return null}};
 const tickets=tip('Tickets and prizes','Play eligible Arcade games to earn Tickets. Spend them in the General Store or Adoption Centre, or buy snowballs using the balance at the top of the app.');
 const featured=route('Game of the Week',[{done:true,text:'The featured game earns snowballs instead of Tickets.',dynamicText:()=>{const cat=status(),g=cat?.games?.find?.(x=>x.id===cat.weekly?.game_id);return g&&cat.weekly?.reward_kind==='snowball'?"This week’s featured game is "+g.label+". Eligible completed play earns snowballs instead of Tickets.":"Check the Game of the Week in the Arcade for the current featured game.";}}]);
 const snow=tip('Buy snowballs','Tap the snowball balance in the top banner, choose how many you need and confirm. One snowball costs one Ticket.');
 const resolution=tip('January resolutions','During January, tap the scroll in My Cottage, choose five resolutions and confirm. Complete their activities each day to increase your Arcade Ticket multiplier until midnight UK time.');
 const water=tip('Drink more water','Tap the water cooler in reception, pick up the glass and tap to fill. Tilt your phone to drink; at a gentle angle it retains water, so tip it horizontally or beyond to finish. If motion is unavailable, hold the glass instead.');
 const kitchen=tip('Prepare a recipe','Open the fridge or recipe cards, choose a recipe and a meat/fish, vegetarian or vegan version. Start the ingredient game. Collect what the recipe needs, then find your saved card in the recipe list.');
 const sauna=tip('Relax in the Sauna','Tap the hot rocks to start a one-minute relaxation session. Read the calming messages and watch the green progress bar; stay until the session completes.');
 const gym=tip('Choose an exercise','Tap the treadmill, weights or star-jump area. Use the Run, Lift or Jump button and watch the progress bar until you finish the exercise.');
 const care=tip('Care for my companion','Tap your companion in My Cottage. Pet, treat and play with them. If you do not yet have a companion, visit the Adoption Centre in the Village.');
 const visit=tip('Visit other cottages','Tap Players’ Accommodation in the Village, search for another player and choose their cottage.');
 const arcadePlay=tip('Play a game','Choose a cabinet or board-game table, then select a game. Read its instructions, choose any available settings and tap Play. Use the in-game help for its specific controls.');
 const results=tip('Scores and rewards','After an eligible ranked game finishes or you cash out, the result shows your points and earned reward. Use the Back to Arcade button to return; high scores are available on the game’s details screen.');
 const map={
  home:[resolution,tickets,care,tip('Decorate my cottage','Tap the tree or cottage to open its editor. Your changes save automatically.'),tip('Read the Elfington Times','Tap the noticeboard in your garden to read current news.')],
  cottage:[resolution,tip('Gifts and thank-yous','Tap the present to view gifts. When you open one, you can send a thank-you to its sender; the envelope shows thank-yous received.'),care,tip('Read the Elfington Times','Tap the noticeboard in your garden to read current news.'),...routes.cottage.filter(x=>['Name my cottage','Decorate my tree','Decorate my cottage','Edit my elf','Visit another cottage'].includes(x.label))],
  visitor:[tip('Send a gift','Use the gift option while visiting a cottage to give something you own or choose a gift from the shop.'),tip('Visit another cottage','Return to Players’ Accommodation and select another cottage.'),...routes.visitor.filter(x=>x.label==='How to throw snowballs'),snow],
  village:[visit,tip('Shop and adopt','Tap the General Store to browse clothing and decorations, or the Adoption Centre to meet a companion.'),tip('Explore the Hall of Fame','Tap the Hall of Fame cabinet for the final 2026 results and closing ceremony.'),tip('Explore the Village','Tap a building or use the bottom tabs to open the Arcade, seasonal attraction or your cottage.')],
  accommodation:[tip('Find a player','Use the player search, then tap their cottage to visit.'),tip('Give a gift','Visit a player and use their gift option.')],
  events:[arcadePlay,tickets,featured,results],
  arcadeList:[tip('Find a game','Search or filter the game list, then tap a card to see its instructions and high scores.'),featured,tickets,tip('Change game area','Use the back control to return to the Arcade room and choose machines or table games.')],
  arcadeDetail:[tip('Instructions and settings','Read the game instructions and any additional pages. Choose an available difficulty or setup, then tap Play. The in-game help explains its individual controls.'),results,tip('Save and resume','Games that support saved runs offer the option to resume. Use the game’s own exit or cash-out controls.')],
  standings:[tip('2026 championship results','Use Overall Leaderboard or Event Leaderboards to see final archived results.'),tip('Replay the closing ceremony','Tap Replay 2026 Closing Ceremony on the Hall of Fame menu to watch the archive.'),tip('Personal Awards','Tap Personal Awards to view the badges you earned and those you can earn now.')],
  awards:[tip('My awards','Tap a badge to see its requirements. Full-colour current badges are earned; grey current badges are unearned. Retired badges you earned keep a muted colour, while retired badges you never earned are fully grey. Retired badges can no longer be earned.')],
  profile:[tip('My account settings','Open Settings for your name, password and notifications. Changes only take effect when saved.'),tip('Edit my elf','Tap Edit My Elf, select a category and customise your elf. Changes are saved automatically.'),tip('Personal Awards','Tap Personal Awards to view your collection and current requirements.'),tip('How it works','Open How it works for general help about the app.')],
  profileHelp:[tip('Use the help topics','Choose a topic to read about accounts, games, the village or Wellness. Return to Profile when finished.')],
  cupid:[tip('Play Cupid','Shoot an elf, then another elf with the matching symbol. You have 18 arrows and 45 seconds.'),tip('Community Heart','Each matched pair contributes toward the shared milestones. Preview values are simulated.'),tip('Milestone rewards','Contribute five pairs this month to qualify for reached reward milestones.')],
  wellness:[gym,kitchen,sauna,water,tip('Ask Willow','Tap the reception desk for Willow’s help. She can explain Wellness activities and the resolutions.')],
  gym:[gym,tip('Treadmill','Tap the treadmill and Run until you reach 200 metres.'),tip('Weights','Tap the weights and Lift to complete 10 repetitions.'),tip('Star jumps','Tap the star-jump area and Jump to complete 22 repetitions.')],
  'gym-run':[tip('Run on the treadmill','Tap Run until the progress reaches 200 metres. Stay on this station until complete.')],
  'gym-lift':[tip('Lift weights','Tap Lift repeatedly to raise and lower the weights until you finish 10 repetitions. Watch the progress bar.')],
  'gym-jump':[tip('Do star jumps','Tap Jump and allow each animation to finish. Complete 22 repetitions.')],
  kitchen:[kitchen,tip('Saved recipe cards','Previously completed recipes are marked in the recipe list. Tap one to view the recipe you earned.')],
  kitchenPlay:[tip('Catch ingredients','Move the pot left and right to catch the ingredients outlined in neon green. Watch the required quantities and timer. Catching a wrong ingredient deducts one second.'),tip('Finish the recipe','Collect all required quantities before the time runs out to unlock the recipe. If you miss the goal, try again.')],
  sauna:[sauna,tip('Sound and progress','The music toggle controls the relaxation sound. Follow the green bar until it is full; leaving an unfinished session may require restarting.')],
  hydration:[water],
  snow:[...routes.snow,snow],snowball:[...routes.snowball,snow],
  shop:[tip('Choose a department','Select clothing or decorations, browse items and open any card for details.'),tip('Find the basket','Tap Basket to review your items; checkout spends Tickets.'),tickets],
  catalogue:[tip('Browse items','Tap an item to see its details. Add it to the basket or try clothing on your elf when available.'),tip('Review the basket','Tap Basket to review quantities and total Tickets before buying.')],
  shopitem:[tip('This item','Use Add to basket if available. For clothing, Try on my elf previews the item before buying.'),tip('Review the basket','Open Basket to check your items before checkout.')],
  basket:[tip('Review my basket','Check quantities and total Tickets. Remove unwanted items, then choose Checkout only if ready to buy.')],
  adoption:[tip('Adopt a companion','Browse the available animals, select one and follow the adoption steps. Check the Ticket cost before you confirm.')],
  companion:[care],
  event:[tip('Game instructions','Read the game’s current instructions before starting; the Arcade has its own instructions and help controls.')]
 };
 return map[key]||routes[key]||[tip('Explore this screen','Use the controls on this screen or the bottom navigation to find another area.')];
}
function menu(){
 clearStep();const ctx=context(),mayor=mayorActive(),choices=document.documentElement.classList.contains('elfington-world')?mayorChoices(ctx.key):postCeremonyChoices(ctx.key);current={ctx,index:-1};mount(ctx);
 say(mayor?'How can I help you with '+(screenLabels[ctx.key]||'this screen')+'?':'What would you like me to show you?',screenLabels[ctx.key]||ctx.key);panel.dataset.menu=String(mayor);
 const add=item=>button(item.label,()=>{current={route:item,index:-1};step(0);});
 if(mayor&&choices.length>5){choices.slice(0,4).forEach(add);button('More help ›',()=>{actions.replaceChildren();choices.slice(4).forEach(add);button('‹ Back',menu);});}else choices.forEach(add);
 if(ctx.key==='event'&&trainingReady())button('Play tutorial',startTraining);
 if(ctx.key==='home'&&!document.documentElement.classList.contains('elfington-world')&&$('heroHow'))button('Replay introduction',()=>{dismiss(false);$('heroHow').click();});
}
function step(i){
 clearStep();const run=current;if(!run?.route)return;
 const item=run.route,st=item.steps[i];if(!st){dismiss(false);return;}
 run.index=i;
 if(st.skipIf?.()){step(i+1);return;}
 const ctx=context();mount(ctx);say(st.dynamicText?st.dynamicText():st.text,item.label,i%2?'ad':'cal');
 if(st.done){button('End walkthrough',()=>dismiss(false));if(st.find){const pointAt=()=>{if(current!==run||run.index!==i)return;const target=st.find()[0];if(target)watch(target);else{const timer=setTimeout(pointAt,200);cleanup.push(()=>clearTimeout(timer));}};pointAt();}return;}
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
  if(waiting){cleanupWait();observer=null;waiting=false;copy.textContent=guideWalletText(st.text);actions.replaceChildren();}
  target=targets[0];watch(target);
  const root=target.ownerDocument;
  const clicked=e=>{
   if(current!==run||run.index!==i||attempting)return;
   const selected=getTargets().find(el=>el===e.target||el.contains(e.target));
   if(!selected)return;
   const before=st.snapshot?.(root);attempting=true;
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(current!==run||run.index!==i)return;attempting=false;
    if(st.verified&&!st.verified(root,before)){copy.textContent='Try the highlighted action again.';return;}
    if(st.endOnAction){dismiss(false);return;}
    step(i+1);
   }));
  };
  if(st.gesture){
   let before=null,pointer=null;
   const down=e=>{if(current!==run||run.index!==i||!getTargets().some(el=>el===e.target||el.contains(e.target)))return;before=st.snapshot?.(root);pointer=e.pointerId;};
   const up=e=>{if(pointer!==e.pointerId)return;pointer=null;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(current!==run||run.index!==i)return;if(st.verified&&!st.verified(root,before)){copy.textContent='Try drawing a strand across the branches and release.';return;}step(i+1);}));};
   root.addEventListener('pointerdown',down,true);root.addEventListener('pointerup',up,true);cleanup.push(()=>{root.removeEventListener('pointerdown',down,true);root.removeEventListener('pointerup',up,true);});
  }else{root.addEventListener('click',clicked,true);cleanup.push(()=>root.removeEventListener('click',clicked,true));}
 }
 bind();
}
// Tutorials launch genuine isolated practice games, never the demonstration player.
function trainingReady(){try{return event.open&&!!state.selected?.game?.key&&state.selected?.step==='how'&&!raceHelp&&!$('raceDialog').open;}catch{return false;}}
function openHelp(e){if(!panel.hidden){dismiss();return;}previousFocus=e.currentTarget;menu();}
help.addEventListener('click',openHelp);$('elfEventGuideHelp')?.addEventListener('click',openHelp);
document.documentElement.classList.add('elf-guide-ready');const legacyHelp=$('heroHow');if(legacyHelp)legacyHelp.hidden=true;
q('.guide-close',panel).onclick=()=>dismiss();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();dismiss();}},true);
document.addEventListener('click',e=>{if(e.target.closest?.('[data-nav]')&&current?.index===-1)dismiss(false);},true);
event.addEventListener('close',()=>{if(current?.index===-1&&panel.parentNode===event)dismiss(false);training.hidden=true;});
const updateTraining=()=>{training.hidden=!trainingReady();training.textContent='Play Tutorial';};new MutationObserver(updateTraining).observe(event,{attributes:true,attributeFilter:['open']});new MutationObserver(updateTraining).observe($('entryHow'),{attributes:true,attributeFilter:['hidden']});
const tutorial=document.createElement('dialog');tutorial.id='elfTutorialDialog';tutorial.setAttribute('aria-label','Interactive event tutorial');tutorial.innerHTML='<header><div class="tutorial-heading"><span class="tutorial-brand">Chip In Game Box</span><strong>Play tutorial</strong></div><button type="button" class="tutorial-exit" aria-label="Close tutorial">×</button></header><div class="tutorial-speech"><figure class="guide-character"><img src="'+art+'cal-badge-right.png" alt=""><figcaption>Cal</figcaption></figure><p aria-live="polite"></p></div><p class="tutorial-action" aria-live="polite" hidden></p><iframe title="Interactive event tutorial" sandbox="allow-scripts allow-same-origin" referrerpolicy="same-origin"></iframe><footer class="tutorial-footer"><button type="button" class="tutorial-next" hidden>Continue</button><button type="button" class="tutorial-finish" hidden>End tutorial</button></footer>';document.body.append(tutorial);
const frame=q('iframe',tutorial),speech=q('p',tutorial),exit=q('.tutorial-exit',tutorial),finish=q('.tutorial-finish',tutorial);
const actionHint=q(".tutorial-action",tutorial),nextTraining=q(".tutorial-next",tutorial);let trainingKey=null,trainingToken=null,trainingTimer=0,trainingStep=0;
function tutorialSay(message,judge='cal'){speech.textContent=message;const img=q('.guide-character img',tutorial),name=q('figcaption',tutorial);img.src=art+judge+'-badge-right.png';name.textContent=judge==='cal'?'Cal':'Ad';}
function completeTraining(message){tutorial.dataset.direct='false';tutorial.dataset.anchor='bottom';tutorialSay(message,'ad');q('.tutorial-speech',tutorial).hidden=false;tutorial.dataset.paused='true';nextTraining.hidden=true;finish.hidden=false;finish.focus({preventScroll:true});}
// Reuse the actual practice settings screen, including its real picture bank and controls.
let tutorialSetup=null;
function cancelTutorialSetup(){if(!tutorialSetup)return;tutorialSetup=null;dismiss(false);}
function showTutorialSetting(index){
 const run=tutorialSetup;if(!run)return;clearStep();current={index,ctx:{key:'event',doc:document,host:event}};mount(current.ctx);
 const item=run.steps[index];if(!item){cancelTutorialSetup();return;}
 run.index=index;const target=q(item[0]);say(item[1],'Practice tutorial',index%2?'ad':'cal');
 if(target)watch(target);
 // The real setting or Start Practice button advances the walkthrough; no duplicate buttons.
}
function launchTutorialFromSetup(){
 const run=tutorialSetup;if(!run||state.selected!==run.selected)return;
 const val=id=>$(id)?.value;
 const options={difficulty:val('entryDifficulty'),pieces:val('entryPieces'),picture:q('input[name=entryPicture]:checked')?.value,ai:val('entryAi'),relics:val('entryRelics')};
 const game=run.selected.game;cancelTutorialSetup();openTrainingGame(game,options);
}
event.addEventListener('click',e=>{
 const run=tutorialSetup;if(!run)return;
 if(e.target.closest('#entryBack,#entryHelpClose')){cancelTutorialSetup();return;}
 if(e.target.closest('#startEventButton')){e.preventDefault();e.stopImmediatePropagation();launchTutorialFromSetup();return;}
 const index=run.index,item=run.steps[index];if(!item)return;
 if(e.target.closest('.jigsaw-picker-option')&&item[0].includes('picker-trigger')){setTimeout(()=>{if(tutorialSetup===run&&run.index===index)showTutorialSetting(index+1);},0);}
 else if(e.target.closest('.entry-picture')&&item[0]==='#entryPictures'){setTimeout(()=>{if(tutorialSetup===run&&run.index===index)showTutorialSetting(index+1);},0);}
},true);
// Picker popovers are mounted in the event dialog; ordinary select changes are also real actions.
event.addEventListener('change',e=>{const run=tutorialSetup;if(!run)return;const item=run.steps[run.index];if(item?.[2]&&e.target.id===item[2]){const i=run.index;setTimeout(()=>{if(tutorialSetup===run&&run.index===i)showTutorialSetting(i+1);},0);}},true);
event.addEventListener('close',cancelTutorialSetup);
function startTraining(){
 if(!trainingReady()||tutorial.open)return;
 const selected=state.selected,game=selected.game;dismiss(false);
 if(difficultyGames.has(game.key)){
  entryChooseMode('practice');
  // Use the existing accessible picker so selecting the current option also advances the guide.
  if(game.key!=='jigsaw')for(const id of ['entryDifficulty','entryAi','entryRelics']){const el=$(id);if(el)window.ElfJigsawPicker.enhance(el,el.parentElement.querySelector('span')?.textContent||'Choose setting');}
  const steps=game.key==='jigsaw'?[
   ['[aria-controls="entryDifficulty-picker-menu"]','Choose the picture difficulty. Easy pictures have clearer colours and shapes; harder pictures earn more points.','entryDifficulty'],
   ['#entryPictures','Now choose the actual Christmas picture you want to solve. Tap any picture.'],
   ['[aria-controls="entryPieces-picker-menu"]','Choose how many pieces to use. Try nine pieces for your first puzzle, or pick a larger challenge. More pieces earn more points.','entryPieces'],
   ['#startEventButton','Your settings are ready. Tap Start Practice to solve this exact picture using the number of pieces you chose.']
  ]:game.key==='shift-in-maze'?[
   ['[aria-controls="entryAi-picker-menu"]','Choose the difficulty of the rival elves. Easy is a good starting point.','entryAi'],
   ['[aria-controls="entryRelics-picker-menu"]','Choose the number of treasures each elf must collect before returning home.','entryRelics'],
   ['#startEventButton','Tap Start Practice to begin your guided game.']
  ]:[
   ['[aria-controls="entryDifficulty-picker-menu"]',game.key==='christmas-village-hunt'?'Choose how challenging the mischief elves should be.':'Choose the difficulty for your practice tutorial. Harder settings can earn more points.','entryDifficulty'],
   ['#startEventButton','Tap Start Practice to begin your guided game.']
  ];
  tutorialSetup={selected,steps,index:0};showTutorialSetting(0);return;
 }
 openTrainingGame(game,{});
}
function openTrainingGame(game,options){
 trainingKey=game.key;tutorial.dataset.native='true';tutorial.dataset.guided='false';dismiss(false);
 finish.hidden=true;finish.textContent='End tutorial';nextTraining.hidden=true;actionHint.hidden=true;trainingStep=0;trainingToken=null;tutorial.dataset.opening='true';tutorial.dataset.paused='true';tutorial.dataset.direct='false';nextTraining.textContent='Continue playing';
 q('header strong',tutorial).textContent=game.name+' · Tutorial';tutorial.dataset.anchor='bottom';
 tutorialSay('Loading your practice tutorial…');q('.tutorial-speech',tutorial).hidden=false;stopEntryDemo();tutorial.showModal();resizeTutorial();
 trainingToken=String(++tokenSequence);
 const params=new URLSearchParams({elfLearn:'1',learnToken:trainingToken,elfManaged:'1',elfMode:'practice',elfWorkshop:'1',elfRaceDate:today(),elfRelease:gameRelease(game),elfTouchGuard:'2'});
 for(const [key,value] of Object.entries(options||{}))if(value!==undefined)params.set(key,value);
 if(game.key==='snowy-sweets')params.set('sweetsBuild','19-all-challenges');
 if(game.key==='christmas-village-hunt')params.set('elfGameBuild','village-maps-v8');
 if(game.key==='word-salad')params.set('elfGameBuild','touch-2');
 if(game.key==='chimney-drop-in')params.set('elfGameBuild','chimney-v3');
 if(game.key==='shift-in-maze')params.set('mazeBuild','treasure-long-move-v4');
 frame.src='./games/'+encodeURIComponent(game.path||game.key)+'/'+(game.entry?encodeURIComponent(game.entry):'')+'?'+params;
 trainingTimer=setTimeout(()=>{if(trainingToken&&trainingStep===0)completeTraining('This tutorial could not load. Close it and try again.');},45000);
}
function hideTutorialCue(){tutorial.dataset.opening='false';nextTraining.hidden=true;q('.tutorial-speech',tutorial).hidden=true;tutorial.dataset.paused='false';tutorial.dataset.direct='false';}
nextTraining.onclick=()=>{if(!trainingToken)return;hideTutorialCue();frame.contentWindow?.postMessage({type:'elf-learn-resume',learnToken:trainingToken},location.origin);frame.focus({preventScroll:true});};
function placeTutorialButtons(){const speechBox=q('.tutorial-speech',tutorial);if(!tutorial.open||speechBox.hidden)return;const h=speechBox.getBoundingClientRect().height;tutorial.style.setProperty('--tutorial-speech-height',h+'px');}
function resizeTutorial(){if(!tutorial.open)return;const h=window.visualViewport?.height||window.innerHeight;tutorial.style.height=Math.min(850,h)+'px';requestAnimationFrame(placeTutorialButtons);}
window.visualViewport?.addEventListener('resize',resizeTutorial);window.addEventListener('resize',resizeTutorial);
training.onclick=startTraining;
exit.onclick=()=>tutorial.close();finish.onclick=()=>tutorial.close();
tutorial.addEventListener('close',()=>{clearTimeout(trainingTimer);trainingToken=null;trainingKey=null;nextTraining.hidden=true;actionHint.hidden=true;tutorial.style.height='';frame.removeAttribute('src');frame.src='about:blank';finish.hidden=true;if(event.open){entryShowHow();training.focus({preventScroll:true});}});
window.addEventListener('message',e=>{
 if(!tutorial.open||e.origin!==location.origin||e.source!==frame.contentWindow||!trainingToken)return;
 const d=e.data;
 if(d?.type==='elflympics-exit'&&d.game===trainingKey){tutorial.close();return;}
 if(d?.type==='elflympics-how-to'&&d.game===trainingKey){frame.contentWindow?.postMessage({type:'elflympics-how-to-close',game:trainingKey},location.origin);return;}
 if(d?.type==='elflympics-finish'||d?.type==='elflympics-practice-complete'){
  if(d.game!==trainingKey)return;
  frame.contentWindow?.postMessage({type:'elf-learn-finish',learnToken:trainingToken,text:'Your practice run has finished. You can replay the tutorial at any time.'},location.origin);return;
 }
 if(d?.learnToken!==trainingToken)return;
 if(d.type==='elf-learn-ready'){clearTimeout(trainingTimer);}
 else if(d.type==='elf-learn-cue'){clearTimeout(trainingTimer);trainingStep=d.step;tutorial.dataset.opening=String(d.id==='intro');tutorial.dataset.anchor=d.anchor?.y>.53?'top':'bottom';tutorialSay(d.text,d.judge);q('.tutorial-speech',tutorial).hidden=false;tutorial.dataset.paused='true';tutorial.dataset.direct=String(!!d.direct);nextTraining.hidden=!!d.direct;finish.hidden=true;if(!d.direct)nextTraining.focus({preventScroll:true});requestAnimationFrame(placeTutorialButtons);}
 else if(d.type==='elf-learn-resumed'){hideTutorialCue();}
 else if(d.type==='elf-learn-complete'){const advice='Why not try a Practice before attempting the main event?';completeTraining(d.text+(d.text.includes(advice)?'':' '+advice)+' No official attempt or snowballs were used.');finish.textContent='Back to event';}
 else if(d.type==='elf-learn-error'){clearTimeout(trainingTimer);completeTraining(d.text||'The tutorial could not finish.');}
});
updateTraining();
})();
