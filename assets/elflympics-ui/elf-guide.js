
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
const visible=e=>!!e&&e.isConnected&&!e.closest('[hidden]')&&e.getClientRects().length>0&&e.ownerDocument.defaultView.getComputedStyle(e).visibility!=='hidden';
function docOf(frame){try{return frame?.contentDocument||null;}catch{return null;}}
function context(){
 const avatar=$('elfAvatarDialog');if(avatar?.open)return {key:'avatar',doc:docOf(q('iframe',avatar))||document,host:avatar.matches(':modal')?avatar:document.body};
 if(event.open)return {key:'event',doc:document,host:event};
 const active=q('.bottom-nav [data-nav].active')?.dataset.nav||'home';
 const village=$('villageView');
 if(village&&!village.hidden){const d=docOf(q('iframe',village));if(d){const nested=docOf(q('#villageContent iframe',d));const hero=q('#villageHero',d)?.dataset.hero||'';const heading=(q('.titlebar h1',d)?.textContent||q('.village-title h1',d)?.textContent||'').toLowerCase();if(nested&&/adopt|companion|accessor/i.test(heading+' '+(nested.title||'')))return {key:/adopt/i.test(heading+' '+nested.title)?'adoption':'companion',doc:nested,host:document.body};
 if(/adopt/.test(heading))return {key:'adoption',doc:d,host:document.body};
 if(/companion/.test(heading))return {key:'companion',doc:d,host:document.body};
 if(/shop|store/.test(hero+' '+heading))return {key:'shop',doc:d,host:document.body};
 if(/accommodation|directory/.test(hero+' '+heading))return {key:'accommodation',doc:d,host:document.body};
 const zone=q('#focusView',d)?.dataset.zone;
 if(zone==='tree'||zone==='house'||zone==='snow')return {key:zone,doc:d,host:document.body};
 return {key:active==='home'?'cottage':'village',doc:d,host:document.body};}}
 if($('awardsView')&&!$('awardsView').hidden)return {key:'awards',doc:document,host:document.body};
 return {key:active,doc:document,host:document.body};
}
const s=(text,selector=null,action=false,outer=false)=>({text,selector,action,outer});
const topics={
 home:{name:'Clubhouse',intro:'Welcome to your Clubhouse! I can show you around.',steps:[s('Open Events to choose a game.','[data-nav="events"]',true,true),s('Choose an unlocked event to see its instructions.','#allEvents button.active-day:not(:disabled)',true,true)]},
 cottage:{name:'My Cottage',intro:'Your cottage is your own little corner of the North Pole.',steps:[s('Tap your tree to open the decorating area.','[data-zone="tree"],#tree',true),s('Choose a decoration category. Your owned decorations are ready to place.','#decorContent')]},
 village:{name:'Elflympic Village',intro:'Explore the village, visit competitors and browse the General Store.',steps:[s('Tap Players’ Accommodation to find another competitor’s cottage.','[data-destination="accommodation"]',true),s('Use the Village tab whenever you want to return to the map.','[data-nav="village"]',true,true)]},
 shop:{name:'General Store',intro:'Use snowballs to purchase clothing and decorations.',steps:[s('Choose a department to browse its items.','#villageContent'),s('Add the items you want to your basket. Review the total before checking out.') ]},
 adoption:{name:'Adoption Centre',intro:'Find a companion to adopt and bring home.',steps:[s('Browse the available companions and select one to see its details.'),s('Check the cost before confirming adoption. Your own companion can be cared for from your cottage.') ]},
 companion:{name:'My Companion',intro:'Look after and dress up your companion.',steps:[s('Choose a grooming or wardrobe category to customise your companion.'),s('Pet or treat your companion using its care controls. Your companion keeps its own appearance.') ]},
 house:{name:'Cottage decorations',intro:'Make your cottage your own.',steps:[s('Choose a category to change your cottage or place a decoration.','#decorContent'),s('Use the Back to Cottage button to leave the close-up.','#zoomBack',true)]},
 tree:{name:'Tree decorations',intro:'Decorate your Christmas tree with your own items.',steps:[s('Choose baubles, lights, tinsel or a topper.','#decorContent'),s('Return to your cottage when you are finished.','#zoomBack',true)]},
 accommodation:{name:'Players Accommodation',intro:'Visit other competitors in the village.',steps:[s('Choose a competitor to visit their cottage.','#villageContent'),s('You can look around, give gifts or visit their snowball arena.') ]},
 snow:{name:'Snowball Arena',intro:'Aim at another elf and release to throw your snowball.',steps:[s('Drag to aim and release when the crosshair is where you want the snowball to go.'),s('Your snowball balance is shown in the main banner.','#snowballButton',false,true)]},
 snowball:{name:'Snowball Fight',intro:'Choose another competitor and aim a snowball at them.',steps:[s('Select a competitor and drag to aim. Release to throw.'),s('Earn more snowballs by practising and completing events.') ]},
 events:{name:'Events',intro:'Choose an unlocked event to learn how to play.',steps:[s('Tap an unlocked event.','#allEvents button.active-day:not(:disabled)',true),s('Practice as often as you like. An Event Attempt is your official score.','#practiceButton',false,true)]},
 event:{name:'Event instructions',intro:'Learn the rules before you play.',steps:[s('Use the right arrow to move to the next instruction.','#demoNext',true),s('Choose Practice for an unranked run. Your official attempt is separate.','#practiceButton')]},
 standings:{name:'Standings',intro:'See your championship position, individual events and personal awards.',steps:[s('Choose a leaderboard or Personal Awards.','.workshop-standing-menu'),s('Use Back to Standings to return to the menu.') ]},
 awards:{name:'Personal Awards',intro:'Earn badges as you take part in the Elflympics.',steps:[s('Tap an award to discover what you need to achieve.'),s('Return to Standings using the back button.','#awardsBack',true)]},
 profile:{name:'Profile',intro:'Manage your competitor account and elf.',steps:[s('Open Settings to change your account details.','#profileSettingsToggle',true),s('Your name, password and notification controls are here.','#profileSettingsPanel')]},
 avatar:{name:'Edit My Elf',intro:'Customise your elf using the wardrobe categories.',steps:[s('Choose a category to explore your options.','#tabs'),s('Try a look in the editor. Return to My Cottage when you are happy.') ]}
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
function menu(){clearStep();const ctx=context(),topic=topics[ctx.key]||topics.home;current={ctx,topic,index:-1};mount(ctx);say(topic.intro,topic.name);button('Show me around',()=>step(0));if(ctx.key==='event'&&festiveReady())button('Interactive Tutorial',startTraining); }
function step(i){clearStep();if(!current)return;const run=current,{topic}=run;if(i>=topic.steps.length){say('You’re ready! Tap the question mark whenever you need me.',topic.name,'ad');return;}run.index=i;const st=topic.steps[i];const ctx=context();mount(ctx);say(st.text,topic.name,i%2?'ad':'cal');const root=st.outer?document:ctx.doc;let target=st.selector?[...root.querySelectorAll(st.selector)].find(visible):null;
 if(target){watch(target);if(st.action&&!target.disabled){const clicked=()=>{target.removeEventListener('click',clicked,true);if(current!==run)return;requestAnimationFrame(()=>{if(current===run)step(i+1);});};target.addEventListener('click',clicked,true);cleanup.push(()=>target.removeEventListener('click',clicked,true));}else button('Next',()=>step(i+1));}else button('Next',()=>step(i+1));
 if(st.action&&target&&!target.disabled)button('Skip step',()=>step(i+1)); }
function festiveReady(){try{return event.open&&state.selected?.game?.key==='festive-blocks'&&state.selected?.step==='how'&&!raceHelp&&!$('raceDialog').open;}catch{return false;}}
function openHelp(e){if(!panel.hidden){dismiss();return;}previousFocus=e.currentTarget;menu();}
help.addEventListener('click',openHelp);$('elfEventGuideHelp')?.addEventListener('click',openHelp);
q('.guide-close',panel).onclick=()=>dismiss();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();dismiss();}},true);
document.addEventListener('click',e=>{if(e.target.closest?.('[data-nav]')&&current?.index===-1)dismiss(false);},true);
event.addEventListener('close',()=>{if(current&&panel.parentNode===event)dismiss(false);training.hidden=true;});
const updateTraining=()=>{training.hidden=!festiveReady();};new MutationObserver(updateTraining).observe(event,{attributes:true,attributeFilter:['open']});new MutationObserver(updateTraining).observe($('entryHow'),{attributes:true,attributeFilter:['hidden']});
const tutorial=document.createElement('dialog');tutorial.id='elfTutorialDialog';tutorial.setAttribute('aria-label','Festive Blocks interactive tutorial');tutorial.innerHTML='<header><strong>Festive Blocks · Training</strong><button type="button" class="tutorial-exit" aria-label="Close tutorial">×</button></header><div class="tutorial-speech"><figure class="guide-character"><img src="'+art+'cal-badge-right.png" alt=""><figcaption>Cal</figcaption></figure><p aria-live="polite"></p></div><iframe title="Interactive Festive Blocks training"></iframe>';document.body.append(tutorial);
const frame=q('iframe',tutorial),speech=q('p',tutorial),exit=q('.tutorial-exit',tutorial);
function startTraining(){if(!festiveReady()||tutorial.open)return;dismiss(false);speech.textContent='Step 1 of 2: Drag the highlighted red piece into the gold outline to complete the top row. Colours do not need to match!';exit.setAttribute('aria-label','Close tutorial');tutorial.showModal();frame.src='./games/festive-blocks/index.html?elfTutorial=1&v=1';}
training.onclick=startTraining;
exit.onclick=()=>tutorial.close();tutorial.addEventListener('close',()=>{frame.removeAttribute('src');frame.src='about:blank';if(event.open)training.focus({preventScroll:true});});
window.addEventListener('message',e=>{if(!tutorial.open||e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.type!=='elf-guide-festive-progress')return;if(e.data.step===1)speech.textContent='Step 2 of 2: Well done! Now drag the highlighted blue piece into the gold outline to complete the column.';if(e.data.step===2){speech.textContent='Brilliant! You cleared a row and a column using different colours. Training complete!';exit.setAttribute('aria-label','Finish tutorial');exit.focus({preventScroll:true});}});
updateTraining();
})();
