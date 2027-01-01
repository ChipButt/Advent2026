const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const webKit=process.env.SEASON_WEBKIT==='1';const browser=await (webKit?webkit:chromium).launch(webKit?{headless:true}:{headless:true,executablePath:process.env.CHROMIUM,args:['--mute-audio']});const root=process.cwd(),doc=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8'),hub=fs.readFileSync('assets/elfington/arcade-hub.js','utf8');
const meta=JSON.parse(hub.slice(hub.indexOf('Object.freeze(')+14,hub.indexOf(');\nconst CATS'))),games=JSON.parse(app.slice(app.indexOf('const games=')+12,app.indexOf(';\n\nconst conf='))),events=games.map((g,i)=>({day:i+1,game_key:g.key,is_published:true,higher_is_better:g.higher,opens_on:'2026-12-'+String(i+1).padStart(2,'0')}));
const catalog=Object.entries(meta).map(([id,m])=>({id,label:m.label,ranked:['mahjong','star-battle','christmas-potion-sort','fleet-battle','word-tiles','ice-links','santas-arrow-escape','word-salad','fourfold','shift-in-maze','festive-blocks'].includes(id),mode:['mahjong','star-battle','christmas-potion-sort','fleet-battle','word-tiles','ice-links','santas-arrow-escape','word-salad','fourfold','shift-in-maze','festive-blocks'].includes(id)?'ranked':'practice',score_unit:id==='mahjong'?'ms':'points',ranking:id==='mahjong'?'asc':'desc',ticket_cap:10}));
const bust=fs.readFileSync('assets/elfington/mayor-may-aura.svg','utf8'),full=fs.readFileSync('assets/elfington/mayor-may-aura-full.svg','utf8');assert.ok(full.includes('data-part="mayoral-sash"')&&full.includes('data-part="mayoral-lapel-pin"')&&!/NaN|undefined/.test(full));
try{
const tester='f19ae133-3e32-4da0-ac5b-78f0bba0ecff';
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.txt':'text/plain','.json':'application/json'};
for(const [w,h,scenario] of [[390,844,'tester'],[320,568,'tester'],[430,932,'tester']]){
const isolated=scenario!=='live',host=isolated?'https://elflympics-workshop-2026.pages.dev':'https://advent2026.chipinworks.co.uk',owner=scenario==='other'?'11111111-1111-4111-8111-111111111111':tester,user={id:owner,email:'fixture@example.invalid',user_metadata:{display_name:'Chip Tester',elflympics_intro_completed_2026:true},app_metadata:{}},profile={id:owner,display_name:'Chip Tester',avatar_config:{hair:1,skin:3,outfit:14,hat:3}},ranked={player_id:owner,display_name:'Chip Tester',events_finished:24,position:1,total_points:250,avatar_config:profile.avatar_config};
const db=isolated?'https://qkxjvcsnqgpgpdwvdron.supabase.co':'https://jdijlpxqxiuanyyfflkh.supabase.co';
const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500,serviceWorkers:'block'});await ctx.addInitScript(({user,owner,scenario})=>{for(const key of ['AudioContext','webkitAudioContext'])Object.defineProperty(window,key,{configurable:true,value:undefined});if(window.HTMLMediaElement)HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()};if(window!==window.top)return;const OriginalDate=Date,fixed=OriginalDate.parse(scenario==='before'?'2026-12-31T23:55:00Z':'2027-01-01T10:00:00Z');window.Date=class extends OriginalDate{constructor(...args){super(...(args.length?args:[fixed]))}static now(){return fixed}};localStorage.setItem('elflympics-session',JSON.stringify({access_token:'fixture-token',refresh_token:'fixture-refresh',expires_at:Date.now()/1000+3600,user}));localStorage.setItem('elflympics-release-announcement:winter-features-2026:'+owner,'1');localStorage.setItem('elflympics-post-update-tour:village-expansion-2026-12-15:'+owner,'1');localStorage.setItem('elflympics-final-ceremony-v1:'+owner,'complete');localStorage.setItem('elfington-special-edition-v1:'+owner,'1');if(scenario!=='live')localStorage.setItem('elflympics-workshop-world-preview-v2:'+owner,JSON.stringify({v:2,medals:[]}));},{user,owner,scenario});
const page=await ctx.newPage(),errors=[],rpcCalls=[];let ordinaryPending=scenario==='priority';page.on('pageerror',e=>{errors.push(String(e));console.log('APP_ERROR',String(e))});
await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==host&&u.origin!==db)return r.abort();const json=obj=>r.fulfill({contentType:'application/json',body:JSON.stringify(obj)});
if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:doc});if(u.pathname==='/config.js')return r.fulfill({contentType:'application/javascript',body:'window.ELFLYMPICS_CONFIG='+JSON.stringify({environment:isolated?'staging':'live',expandedFeatures:true,isolated,supabaseUrl:db,publishableKey:'fixture-key'})});
if(u.origin===db){const p=u.pathname.slice(1);rpcCalls.push(p);if(p==='auth/v1/user')return json(user);if(p==='functions/v1/family-clubhouse')return json({family:false});if(p==='rest/v1/profiles')return json([profile]);if(p==='rest/v1/events')return json(events);if(p==='rest/v1/overall_standings')return json([ranked]);if(p==='rest/v1/rpc/elf_my_moderation')return json({status:'active',messages:ordinaryPending?[{id:'00000000-0000-4000-8000-000000000099',title:'Ordinary message',body:'Existing organiser notice.'}]:[]});if(p==='rest/v1/rpc/elf_ack_competitor_message'){ordinaryPending=false;return json(true);}if(p==='rest/v1/rpc/elf_village_directory')return json({owner,players:[{id:owner,name:'Chip Tester',avatar:profile.avatar_config,cottage:{},companion:null}],store:{balance:27,adopted:[],looks:{}}});if(p==='rest/v1/rpc/elf_village_shop')return json({balance:27,inventory:{}});if(p==='rest/v1/rpc/elf_winter_sync')return json({enabled:true,balance:27,metrics:{},earned:[],incoming:[],hits:{}});if(p==='rest/v1/rpc/elf_snowball_supply')return json({tickets:27,snowballs:12,separate:true});if(p==='rest/v1/rpc/elf_arcade_catalog')return json({open:true,opens_at:'2027-01-01T00:00:00Z',server_now:'2027-01-01T10:00:00Z',games:catalog,weekly:{game_id:'star-battle',week_start:'2027-01-01',reward_kind:'snowball'},wallet:{tickets:27,snowballs:12}});return json([])}
const f=path.join(root,decodeURIComponent(u.pathname));if(!f.startsWith(root)||!fs.existsSync(f))return r.fulfill({status:404});const file=fs.statSync(f).isDirectory()?path.join(f,'index.html'):f;if(!fs.existsSync(file))return r.fulfill({status:404});const headers={};if(/\/seasons\/2027-02\/.+\/preview\.html$/.test(u.pathname))headers['Content-Security-Policy']=fs.readFileSync('_headers','utf8').split('\n').find(line=>line.trimStart().startsWith('Content-Security-Policy:')).trim().replace(/^Content-Security-Policy: /,'');if(u.pathname.endsWith('gym-fredoka.ttf'))headers['Access-Control-Allow-Origin']='*';return r.fulfill({contentType:mime[path.extname(file)]||({'.ttf':'font/ttf','.ogg':'audio/ogg'}[path.extname(file)]||'application/octet-stream'),headers,body:fs.readFileSync(file)})});
await page.goto(host+'/?month=2027-03&preview=2027-03');await page.locator('.masthead #accountButton').waitFor();await page.waitForFunction(()=>document.querySelector('#accountButton')?.getAttribute('aria-label')==='Chip Tester');
const out=process.env.PROOF_DIR||"/tmp/elfington-february-proof";fs.mkdirSync(out,{recursive:true});

const nav=page.locator('[data-nav=profile]').first(),seasons=page.locator('#seasonPreviewButton');
await nav.click();await seasons.click();const panel=page.locator('#seasonPreviewDialog');
await panel.locator('#seasonPreviewMonth').selectOption('2027-02');
assert.match(await panel.locator('#seasonPreviewState').innerText(),/February · ready for review/);
await panel.locator('#seasonPreviewOpen').click();await panel.waitFor({state:'detached'});
const village=page.frameLocator('#villageView>iframe'),map=village.locator('#villageMap'),heart=map.locator('[aria-label="Community Heart"]'),frame=village.frameLocator('#februaryCourtFrame'),appRoot=frame.locator('#app');
try{await heart.waitFor({timeout:20000});}catch(e){await page.screenshot({path:out+'/failure.jpg'});console.log(await village.locator('body').innerText(),errors);throw e;}await village.locator('body').evaluate(()=>document.fonts.ready);
const snap=async label=>page.screenshot({path:out+'/'+w+'-'+label+'.jpg',type:'jpeg',quality:92});
async function fit(expected){
 const metrics=await appRoot.evaluate(a=>{
  const screen=a.querySelector('.screen'),sr=screen.getBoundingClientRect();
  const visible=[...screen.querySelectorAll('button:not([hidden]):not(.target):not(.map-hit), .board,.map-art,.heart-card,.reward,.heart-caption,.qualification,.scorebar,.hint')].filter(e=>e.getClientRects().length>0);
  return {screen:a.dataset.screen,appHeight:a.clientHeight,scroll:a.scrollHeight,screenScroll:screen.scrollHeight,screenClient:screen.clientHeight,screenTop:sr.top,screenBottom:sr.bottom,viewport:innerHeight,rects:visible.map(e=>{const r=e.getBoundingClientRect();return {tag:e.className,y:r.top,bottom:r.bottom,x:r.left,right:r.right}})};
 });
 assert.equal(metrics.screen,expected);
 assert.ok(metrics.screenScroll<=metrics.screenClient+1&&metrics.scroll<=metrics.appHeight+1&&metrics.screenBottom<=metrics.viewport+1,JSON.stringify(metrics));
 for(const r of metrics.rects)assert.ok(r.y>=metrics.screenTop-1&&r.bottom<=metrics.screenBottom+1&&r.x>=-1&&r.right<=w+1,JSON.stringify(metrics));
 if(expected==='game'){
  const gameBounds=await appRoot.evaluate(a=>{const board=a.querySelector('.board').getBoundingClientRect(),cupid=a.querySelector('.cupid-player img'),r=cupid.getBoundingClientRect();return {cupidLoaded:cupid.complete&&cupid.naturalWidth>0,cupidInside:r.left>=board.left&&r.right<=board.right&&r.top>=board.top&&r.bottom<=board.bottom-2,targets:[...a.querySelectorAll('.target')].map(e=>{const r=e.getBoundingClientRect();return {w:r.width,h:r.height}})}});
  assert.ok(gameBounds.cupidLoaded&&gameBounds.cupidInside,JSON.stringify(gameBounds));assert.ok(gameBounds.targets.every(x=>x.w>=44&&x.h>=44),JSON.stringify(gameBounds));
 }

}
await snap('village-opening');
assert.match(await village.locator('#villageHeroDate').textContent(),/February 2027 · preview/);
for(const label of ['Adoption Center','General Store','Elflympics 2026 Hall of Fame','Arcade','Players’ Accommodation'])assert.equal(await map.locator('[aria-label="'+label+'"]').count(),1,label);
if(w===390){
 for(const label of ['General Store','Adoption Center']){
  await map.locator('[aria-label="'+label+'"]').click();await village.locator('#villageContent').waitFor();assert.match(await village.locator('#title').textContent(),/Store|Adoption/);await page.locator('[data-nav=village]').click();await heart.waitFor();
 }
 await map.locator('[aria-label="Arcade"]').click();await page.locator('[data-nav=events].active').waitFor();await page.locator('[data-nav=village]').click();await heart.waitFor();
 await map.locator('[aria-label="Elflympics 2026 Hall of Fame"]').click();await page.locator('#standingsView').waitFor();await page.locator('[data-nav=village]').click();await heart.waitFor();
}
await map.locator('[aria-label="Players’ Accommodation"]').click();await village.locator('#villageContent').waitFor();assert.match(await village.locator('#title').textContent(),/Accommodation/);await page.locator('[data-nav=village]').click();await heart.waitFor();
const preGameRpc=rpcCalls.length;await heart.click();await frame.locator('body').evaluate(()=>document.fonts.ready);await fit('court');await page.locator('#elfGuideHelp').click();await page.locator('#elfGuidePanel').waitFor();assert.match(await page.locator('#elfGuidePanel').textContent(),/Cupid/);await page.locator('#elfGuideHelp').click();await frame.locator('#courtHelp').click();assert.match(await frame.locator('.reward-popup').innerText(),/18 arrows/);await frame.locator('.reward-popup button').click();assert.match(await frame.locator('.heart-caption').innerText(),/0%/);await snap('heart-opening');
await frame.locator('#reviewScenario').selectOption('quarter');await fit('court');
assert.match(await frame.locator('.heart-caption').innerText(),/249/);
const touch=async locator=>{const rect=await locator.boundingBox();assert.ok(rect&&rect.width>18&&rect.height>18,JSON.stringify(rect));await page.touchscreen.tap(rect.x+rect.width/2,rect.y+rect.height/2);await page.waitForTimeout(60);};
async function matchedPair(){
 const entries=await frame.locator('.target:not(.matched)').evaluateAll(nodes=>nodes.map(n=>({id:n.dataset.id,key:n.dataset.symbol})));
 const first=entries[0],second=entries.find(x=>x.id!==first.id&&x.key===first.key);assert.ok(second);
 await touch(frame.locator('.target[data-id="'+first.id+'"]'));await frame.locator('.target.selected').waitFor();
 await touch(frame.locator('.target[data-id="'+second.id+'"]'));
 await frame.locator('.target.matched').first().waitFor();return [first,second];
}
async function playPair(fixture,expected,shotName){
 await frame.locator('#reviewScenario').selectOption(fixture);
 await frame.locator('#playCupid').click();await frame.locator('.cupid-player img').evaluate(e=>e.decode());await fit('game');
 if(shotName)await snap(shotName+'-game');
 const targetList=await frame.locator('.target:not(.matched)').evaluateAll(nodes=>nodes.map(n=>({id:n.dataset.id,key:n.dataset.symbol})));
 if(fixture==='quarter'){
  // A blank-field miss and a wrong-symbol pair must not earn points.
  const area=await frame.locator('#board').boundingBox();await page.touchscreen.tap(area.x+area.width/2,area.y+area.height*.025);await page.waitForTimeout(100);
  assert.equal(await frame.locator('#arrows').innerText(),'17');assert.match(await frame.locator('#hint').innerText(),/Missed/);
  await touch(frame.locator('.target[data-id="'+targetList[0].id+'"]'));
  await frame.locator('.target.selected').waitFor();
  const wrong=targetList.find(x=>x.key!==targetList[0].key);
  await touch(frame.locator('.target[data-id="'+wrong.id+'"]'));assert.match(await frame.locator('#hint').innerText(),/Different symbols/);
  assert.equal(await frame.locator('#pairs').innerText(),'0');
 }
 await matchedPair();assert.equal(await frame.locator('#pairs').innerText(),'1');assert.equal(await frame.locator('#score').innerText(),'100');
 if(shotName)await snap(shotName+'-matched');
 await frame.locator('#finishRound').click();await fit('result');assert.match(await frame.locator('.result-metrics').innerText(),/\+1/);
 if(fixture==='full')assert.match(await frame.locator('.result-screen').innerText(),/Golden Heart stretch unlocked/);
 await frame.locator('#returnCourt').click();await fit('court');assert.match(await frame.locator('.heart-caption').innerText(),new RegExp(expected+'%'));
 await snap('heart-'+expected);
}
await playPair('quarter',25,'cupids');
if(w===390){
 await playPair('half',50);await playPair('threequarters',75);await playPair('full',100);
 assert.ok(await frame.locator('#bonusReward').isVisible());
 await frame.locator('#reward-not-exists').count(); // no browser dialogs
 await frame.locator('[data-reward="lantern"]').click();assert.ok(await frame.locator('.reward-popup').isVisible());await frame.locator('.reward-popup button').click();
 // Real progression through multiple matched waves and more targets.
 await frame.locator('#reviewScenario').selectOption('opening');await frame.locator('#playCupid').click();
 for(let i=0;i<4;i++){await matchedPair();await page.waitForTimeout(570);}
 assert.equal(await frame.locator('#pairs').innerText(),'4');assert.equal(await frame.locator('.target').count(),8);await fit('game');await snap('gameplay-expanded');
 await frame.locator('#finishRound').click();await frame.locator('#returnCourt').click();
 await frame.locator('#reviewScenario').selectOption('stretch');await fit('court');await snap('heart-bonus');
}
await frame.locator('#reviewScenario').selectOption('half');await frame.locator('#goBack').click();await heart.waitFor();await snap('village-progress');
assert.ok((await heart.textContent()).includes('49% filled'));
await page.locator('[data-nav=wellness]').click();await frame.locator('#playCupid').waitFor();
await page.locator('[data-nav=village]').click();await heart.waitFor();
assert.equal(await page.evaluate(()=>ElfSeasonCalendar.liveAt()?.key),'2027-01');
assert.equal(rpcCalls.some(x=>/season_preview|month_preview|preview_month|february|cupid|community_heart/.test(x)),false);assert.deepEqual(rpcCalls.slice(preGameRpc).filter(x=>/elf_(?:arcade_(?:start|finish|cashout|progress)|resolutions_choose|wellness_(?:start|step)|kitchen_(?:start|step)|hydration_(?:start|finish)|village_(?:purchase|checkout|gift_(?:send|transfer|open))|award_action)/.test(x)),[]);
await nav.click();await seasons.click();await panel.locator('#seasonPreviewMonth').selectOption('2027-01');await panel.locator('#seasonPreviewOpen').click();await panel.waitFor({state:'detached'});await map.locator('[aria-label="Wellness Centre"]').waitFor();assert.equal(await heart.count(),0);assert.doesNotMatch(await village.locator('#villageHeroDate').textContent(),/February|preview/);await snap('january-restored');
await nav.click();await seasons.click();await panel.locator('#seasonPreviewMonth').selectOption('2027-02');await panel.locator('#seasonPreviewOpen').click();await heart.waitFor();assert.match(await village.locator('#villageHeroDate').textContent(),/February/);assert.match(await heart.textContent(),/49%/);
assert.deepEqual(errors,[]);
console.log('PASS February actual scalable playable preview, touch hit/miss and milestone '+w);
await ctx.close();
}
}finally{await browser.close()}
