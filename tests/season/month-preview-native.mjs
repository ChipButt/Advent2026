const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const webKit=process.env.SEASON_WEBKIT==='1';const browser=await (webKit?webkit:chromium).launch(webKit?{headless:true}:{headless:true,executablePath:process.env.CHROMIUM,args:['--mute-audio']});const root=process.cwd(),doc=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8'),hub=fs.readFileSync('assets/elfington/arcade-hub.js','utf8');
const meta=JSON.parse(hub.slice(hub.indexOf('Object.freeze(')+14,hub.indexOf(');\nconst CATS'))),games=JSON.parse(app.slice(app.indexOf('const games=')+12,app.indexOf(';\n\nconst conf='))),events=games.map((g,i)=>({day:i+1,game_key:g.key,is_published:true,higher_is_better:g.higher,opens_on:'2026-12-'+String(i+1).padStart(2,'0')}));
const catalog=Object.entries(meta).map(([id,m])=>({id,label:m.label,ranked:['mahjong','star-battle','christmas-potion-sort','fleet-battle','word-tiles','ice-links','santas-arrow-escape','word-salad','fourfold','shift-in-maze','festive-blocks'].includes(id),mode:['mahjong','star-battle','christmas-potion-sort','fleet-battle','word-tiles','ice-links','santas-arrow-escape','word-salad','fourfold','shift-in-maze','festive-blocks'].includes(id)?'ranked':'practice',score_unit:id==='mahjong'?'ms':'points',ranking:id==='mahjong'?'asc':'desc',ticket_cap:10}));
const bust=fs.readFileSync('assets/elfington/mayor-may-aura.svg','utf8'),full=fs.readFileSync('assets/elfington/mayor-may-aura-full.svg','utf8');assert.ok(full.includes('data-part="mayoral-sash"')&&full.includes('data-part="mayoral-lapel-pin"')&&!/NaN|undefined/.test(full));
try{
const tester='f19ae133-3e32-4da0-ac5b-78f0bba0ecff';
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.txt':'text/plain','.json':'application/json'};
for(const [w,h,scenario] of [[390,844,'tester'],[320,568,'tester'],[390,844,'other'],[390,844,'live']]){
const isolated=scenario!=='live',host=isolated?'https://elflympics-workshop-2026.pages.dev':'https://advent2026.chipinworks.co.uk',owner=scenario==='other'?'11111111-1111-4111-8111-111111111111':tester,user={id:owner,email:'fixture@example.invalid',user_metadata:{display_name:'Chip Tester',elflympics_intro_completed_2026:true},app_metadata:{}},profile={id:owner,display_name:'Chip Tester',avatar_config:{hair:1,skin:3,outfit:14,hat:3}},ranked={player_id:owner,display_name:'Chip Tester',events_finished:24,position:1,total_points:250,avatar_config:profile.avatar_config};
const db=isolated?'https://qkxjvcsnqgpgpdwvdron.supabase.co':'https://jdijlpxqxiuanyyfflkh.supabase.co';
const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500,serviceWorkers:'block'});await ctx.addInitScript(({user,owner,scenario})=>{for(const key of ['AudioContext','webkitAudioContext'])Object.defineProperty(window,key,{configurable:true,value:undefined});if(window.HTMLMediaElement)HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()};const OriginalDate=Date,fixed=OriginalDate.parse(scenario==='before'?'2026-12-31T23:55:00Z':'2027-01-01T10:00:00Z');window.Date=class extends OriginalDate{constructor(...args){super(...(args.length?args:[fixed]))}static now(){return fixed}};localStorage.setItem('elflympics-session',JSON.stringify({access_token:'fixture-token',refresh_token:'fixture-refresh',expires_at:Date.now()/1000+3600,user}));localStorage.setItem('elflympics-release-announcement:winter-features-2026:'+owner,'1');localStorage.setItem('elflympics-post-update-tour:village-expansion-2026-12-15:'+owner,'1');localStorage.setItem('elflympics-final-ceremony-v1:'+owner,'complete');localStorage.setItem('elfington-special-edition-v1:'+owner,'1');if(scenario!=='live')localStorage.setItem('elflympics-workshop-world-preview-v2:'+owner,JSON.stringify({v:2,medals:[]}));},{user,owner,scenario});
const page=await ctx.newPage(),errors=[],rpcCalls=[];let ordinaryPending=scenario==='priority';page.on('pageerror',e=>{errors.push(String(e));console.log('APP_ERROR',String(e))});
await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==host&&u.origin!==db)return r.abort();const json=obj=>r.fulfill({contentType:'application/json',body:JSON.stringify(obj)});
if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:doc});if(u.pathname==='/config.js')return r.fulfill({contentType:'application/javascript',body:'window.ELFLYMPICS_CONFIG='+JSON.stringify({environment:isolated?'staging':'live',expandedFeatures:true,isolated,supabaseUrl:db,publishableKey:'fixture-key'})});
if(u.origin===db){const p=u.pathname.slice(1);rpcCalls.push(p);if(p==='auth/v1/user')return json(user);if(p==='functions/v1/family-clubhouse')return json({family:false});if(p==='rest/v1/profiles')return json([profile]);if(p==='rest/v1/events')return json(events);if(p==='rest/v1/overall_standings')return json([ranked]);if(p==='rest/v1/rpc/elf_my_moderation')return json({status:'active',messages:ordinaryPending?[{id:'00000000-0000-4000-8000-000000000099',title:'Ordinary message',body:'Existing organiser notice.'}]:[]});if(p==='rest/v1/rpc/elf_ack_competitor_message'){ordinaryPending=false;return json(true);}if(p==='rest/v1/rpc/elf_winter_sync')return json({enabled:true,balance:27,metrics:{},earned:[],incoming:[],hits:{}});if(p==='rest/v1/rpc/elf_snowball_supply')return json({tickets:27,snowballs:12,separate:true});if(p==='rest/v1/rpc/elf_arcade_catalog')return json({open:true,opens_at:'2027-01-01T00:00:00Z',server_now:'2027-01-01T10:00:00Z',games:catalog,weekly:{game_id:'star-battle',week_start:'2027-01-01',reward_kind:'snowball'},wallet:{tickets:27,snowballs:12}});return json([])}
const f=path.join(root,decodeURIComponent(u.pathname));if(!f.startsWith(root)||!fs.existsSync(f))return r.fulfill({status:404});const file=fs.statSync(f).isDirectory()?path.join(f,'index.html'):f;if(!fs.existsSync(file))return r.fulfill({status:404});return r.fulfill({contentType:mime[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)})});
await page.goto(host+'/?month=2027-03&preview=2027-03');await page.locator('.masthead #accountButton').waitFor();await page.waitForFunction(()=>document.querySelector('#accountButton')?.getAttribute('aria-label')==='Chip Tester');
const out=process.env.PROOF_DIR||"/tmp/elfington-season-proof";fs.mkdirSync(out,{recursive:true});
const dialog=page.locator('#competitorMessageDialog'),welcome=page.locator('#competitorMessageDialog.january-organiser[open]'),ack=dialog.locator('#competitorMessageAck'),heading=dialog.locator('#januaryWelcomeHeading');

const seasons=page.locator('#seasonPreviewButton'),panel=page.locator('#seasonPreviewDialog'),choose=panel.locator('#seasonPreviewMonth'),preview=page.locator('#januaryWelcomePreview'),nav=page.locator('[data-nav=profile]').first(),key='elfington-january-welcome-2027:'+owner;
const localSeen=()=>page.evaluate(k=>localStorage.getItem(k),key);
const rpcAcks=()=>rpcCalls.filter(p=>p==='rest/v1/rpc/elf_ack_competitor_message').length;
if(scenario==='tester'){
 await page.waitForTimeout(750);assert.equal(await welcome.count(),0,'Chip Tester must not get an automatic preview');assert.equal(await localSeen(),null);
 await nav.click();await preview.waitFor();assert.equal(await preview.innerText(),'Preview January Welcome');

 await seasons.waitFor();assert.equal(await seasons.innerText(),'Preview a month');
 await page.screenshot({path:out+'/profile-'+w+'.jpg',type:'jpeg',quality:90});
 const before=await page.evaluate(()=>({now:Date.now(),live:ElfSeasonCalendar.liveAt()?.key,local:Object.keys(localStorage).filter(k=>/season-preview|monthly-preview/.test(k)),session:Object.keys(sessionStorage),audio:typeof AudioContext}));
 assert.equal(before.live,'2027-01');assert.equal(before.audio,'undefined');
 await seasons.click();await panel.waitFor();assert.equal(await choose.locator('option').count(),12);
 assert.equal(await choose.inputValue(),'2027-01');assert.match(await panel.locator('#seasonPreviewState').innerText(),/January · existing Workshop/);
 for(const key of ['2027-03','2027-12','2027-04','2027-05']){
  await choose.selectOption(key);assert.match(await panel.locator('#seasonPreviewState').innerText(),/not ready/);
  assert.equal(await panel.locator('#seasonPreviewOpen').isVisible(),false);assert.equal(await panel.locator('iframe').count(),0);
  assert.equal(await page.evaluate(()=>ElfSeasonCalendar.liveAt()?.key),'2027-01');
 }
 await choose.selectOption('2027-03');
 await page.screenshot({path:out+'/march-not-ready-'+w+'.jpg',type:'jpeg',quality:90});
 await panel.locator('#seasonPreviewClose').click();await panel.waitFor({state:'detached'});
 await seasons.click();await panel.waitFor();assert.equal(await choose.inputValue(),'2027-03');
 await choose.selectOption('2027-01');await panel.locator('#seasonPreviewOpen').click();await welcome.waitFor();assert.equal(await heading.innerText(),'Happy New Year!');
 await dialog.locator('.january-skip').click();await welcome.waitFor({state:'hidden'});
 const after=await page.evaluate(()=>({now:Date.now(),live:ElfSeasonCalendar.liveAt()?.key,local:Object.keys(localStorage).filter(k=>/season-preview|monthly-preview/.test(k)),session:Object.keys(sessionStorage),audio:typeof AudioContext}));
 assert.deepEqual(after,before,'Month choice changed clock, current month, or preview storage');
 assert.equal(await localSeen(),null);assert.equal(rpcAcks(),0);
 assert.equal(rpcCalls.some(x=>/season_preview|month_preview|preview_month/.test(x)),false);
 console.log('PASS all 12 selector months, independent switching, January preview, no clock/storage/RPC change '+w);

 await preview.click();await welcome.waitFor();assert.equal(await heading.innerText(),'Happy New Year!');await ack.click();
 assert.equal(await heading.innerText(),'The Arcade is open!');await dialog.locator('.january-skip').click();await welcome.waitFor({state:'hidden'});assert.equal(await localSeen(),null);assert.equal(rpcAcks(),0);
 await preview.click();await welcome.waitFor();assert.equal(await heading.innerText(),'Happy New Year!');
 await page.screenshot({path:out+'/preview-'+w+'.jpg',type:'jpeg',quality:90});
 for(let i=0;i<13;i++){assert.equal(await dialog.locator('.january-progress').innerText(),'PAGE '+(i+1)+' OF 13');await ack.click();}
 await welcome.waitFor({state:'hidden'});assert.equal(await localSeen(),null);assert.equal(rpcAcks(),0);
 await preview.click();await welcome.waitFor();assert.equal(await heading.innerText(),'Happy New Year!');await dialog.locator('.january-skip').click();await welcome.waitFor({state:'hidden'});
 assert.equal(await localSeen(),null);assert.equal(rpcAcks(),0);assert.deepEqual(errors,[]);console.log('PASS exact Chip Tester, no unsolicited popup, three manual replays, no persistent ack or notification RPC '+w);
}else{
 await welcome.waitFor({timeout:15000});assert.equal(await heading.innerText(),'Happy New Year!');await dialog.locator('.january-skip').click();await welcome.waitFor({state:'hidden'});
 assert.equal(await localSeen(),'1');await nav.click();await page.waitForTimeout(200);assert.equal(await preview.count(),0);assert.equal(await seasons.count(),0);assert.equal(await page.evaluate(()=>ElfSeasonCalendar.liveAt()?.key),'2027-01');assert.equal(rpcAcks(),0);assert.deepEqual(errors,[]);
 console.log('PASS '+scenario+' normal automatic welcome; no tester button (including same display name for another ID)');
}
await ctx.close();
}
}finally{await browser.close()}
