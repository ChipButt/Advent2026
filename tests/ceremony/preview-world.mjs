import {chromium} from 'playwright';
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root=process.cwd(),host='https://elflympics-workshop-2026.pages.dev',prod='https://advent2026.chipinworks.co.uk';
const app=fs.readFileSync('app.js','utf8'),rawFixture=fs.readFileSync('tests/ceremony/fixture.html','utf8');
const previewCode=app.slice(app.indexOf('const officialCutoff='),app.indexOf('function getGame(',app.indexOf('const officialCutoff=')));
const brandCode=app.slice(app.indexOf('function paintElfingtonBrand(){'),app.indexOf('function renderCalendar(){',app.indexOf('function paintElfingtonBrand(){')));
assert.match(previewCode,/function finalPreviewActive/);assert.match(brandCode,/function paintArcadeTab/);
// Inject the exact shipped state/branding/Arcade functions into the existing
// ceremony fixture; only I/O and the unrelated full app shell are synthetic.
const fixture=rawFixture.replace('</section></div>\n<script src="/assets/elf-avatar/team-flag.js">','</section><footer>ELFLYMPICS 2026 · NORTH POLE WINTER CHAMPIONSHIP</footer></div>\n<script src="/assets/elf-avatar/team-flag.js">').replace('<script src="/assets/elf-avatar/team-flag.js">','<section id="eventsView" hidden><div class="page-banner"><span class="kicker"></span><h1></h1></div><div id="allEvents">Events</div><div id="arcadeConstruction" hidden>Arcade under construction</div></section><button data-nav="events"><span class="nav-label">Events</span></button><div id="previewMedalNames"></div><script src="/assets/elf-avatar/team-flag.js">').replace(/window\.ElfFinalStandingsPreview=\(\)=>\{[^\n]+\};/,previewCode+'\n'+brandCode+'\nconst $=id=>document.getElementById(id);let calendarRevision="";function renderCalendar(){paintElfingtonBrand();paintArcadeTab()}function renderStandings(){document.getElementById("previewMedalNames").textContent=finalPreviewActive()?finalPreviewMedals.map(r=>r.display_name).join(" · "):"";}window.fixtureRepaint=()=>{renderCalendar();renderStandings()};window.fixtureRepaint();');
assert.match(fixture,/window\.fixtureRepaint/);
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
async function pageFor(origin,legacy=true){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await context.addInitScript(()=>{
  window.started=[];window.stopped=0;window.decodes=0;window.fireworkPaints=0;const originalClear=CanvasRenderingContext2D.prototype.clearRect;CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.closest?.('#elfFinale .finale-fireworks'))window.fireworkPaints++;return originalClear.apply(this,args)};window.gainEvents=[];
  class FakeAudio {constructor(){this.state='suspended';this.destination={}}get currentTime(){return performance.now()/1000}resume(){this.state='running';return Promise.resolve()}createGain(){return {gain:{value:0,setValueAtTime(v,t){this.value=v;window.gainEvents.push({kind:'set',v,t})},cancelScheduledValues(t){window.gainEvents.push({kind:'cancel',t})},linearRampToValueAtTime(v,t){window.gainEvents.push({kind:'ramp',v,t})}},connect(){}}}createStereoPanner(){return {pan:{value:0},connect(){}}}createBufferSource(){return {playbackRate:{value:1},connect(){},start(t=0,offset=0){window.started.push({offset,time:performance.now(),loop:this.loop||false,duration:this.buffer?.duration})},stop(){window.stopped++}}}decodeAudioData(b){window.decodes++;return Promise.resolve({duration:b.byteLength>200000?89.2:2})}}
  window.AudioContext=FakeAudio;window.webkitAudioContext=FakeAudio;
 });

 if(legacy)await context.addInitScript(({isWorkshop})=>{const key=(isWorkshop?'elflympics-workshop-final-ceremony-v1:':'elflympics-final-ceremony-v1:')+'fixture-owner';localStorage.setItem(key,'complete')},{isWorkshop:origin===host});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>{errors.push(String(e));console.log('FIXTURE_PAGE_ERROR',String(e))});page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log('FIXTURE_CONSOLE',m.text().slice(0,200))});page.on('framenavigated',fr=>{if(fr===page.mainFrame())console.log('FIXTURE_NAV',fr.url())});
 const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.m4a':'audio/mp4','.svg':'image/svg+xml'};
 await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();const f=path.join(root,u.pathname==='/'?'tests/ceremony/fixture.html':u.pathname.slice(1));if(!f.startsWith(root)||!fs.existsSync(f))return r.fulfill({status:404});return r.fulfill({status:200,contentType:mime[path.extname(f)]||'application/octet-stream',body:u.pathname==='/'?fixture:fs.readFileSync(f)})});
 await page.clock.install();await page.goto(origin+'/');await page.clock.fastForward(1600);return {context,page,errors};
}
try{
 const {context,page,errors}=await pageFor(host),slider=page.locator('.finale-scrub');
 const step=ms=>page.clock.fastForward(ms),at=async t=>step(Math.max(0,Math.round((t-Number(await slider.inputValue()))*1000)));
 const open=async id=>{await page.clock.runFor(120);console.log('TEST_OPEN',id,await page.url(),await page.locator(id).innerText());await page.locator(id).click();await page.clock.runFor(200);try{await page.locator('.finale-next').click({timeout:6000})}catch(e){console.log('FIXTURE_STATE',await page.evaluate(()=>({url:location.href,html:document.body.innerHTML.slice(0,550),dialog:!!document.getElementById('elfFinale'),open:document.getElementById('elfFinale')?.open,calls:window.fixtureCalls,owner:typeof state==='undefined'?null:state.session?.user?.id})));throw e}await step(600)};
 const assertWorld=async(active)=>{assert.equal(await page.locator('html').evaluate(e=>e.classList.contains('elfington-world')),active);assert.equal(await page.locator('[data-nav=events] .nav-label').innerText(),active?'The Arcade':'Events');assert.equal(await page.locator('#arcadeConstruction').evaluate(e=>e.hidden),!active);assert.equal(await page.locator('#allEvents').evaluate(e=>e.hidden),active);assert.equal(await page.locator('.masthead .brand-logo').getAttribute('src'),active?'./assets/elfington/wordmark.svg':'./assets/elflympics-logo-approved.png')};
 const key='elflympics-workshop-final-ceremony-v1:fixture-owner',world='elflympics-workshop-world-preview-v2:fixture-owner';
 // An already-completed legacy test MUST still default to complete first view.
 await assertWorld(false);await page.locator('#elfFinaleReplay').waitFor();assert.match(await page.locator('#elfFinaleEntry').innerText(),/first-time/);
 await open('#elfFinaleEntry');assert.equal(await slider.getAttribute('max'),'108.3');await at(96.2);assert.equal(await page.locator('.finale-ending span').innerText(),'but for now...');await at(100.5);assert.equal(await page.locator('.finale-ending span').innerText(),'the village shall begin to return to being...');await at(108.65);await page.locator('#elfFinale[open]').waitFor({state:'hidden'});await assertWorld(true);assert.equal(await page.evaluate(()=>state.view),'standings');assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).medals.length,world),3);assert.ok((await page.locator('#previewMedalNames').textContent()).includes('Fixture'));
 const img=await page.screenshot({type:'jpeg',quality:60});console.log('PREVIEW_WORLD_PROOF:'+img.toString('base64'));
 // Refresh with the same signed-in Workshop browser: correct town + medal snapshot.
 await page.reload();await step(1800);await assertWorld(true);assert.equal(await page.locator('#elfFinale[open]').count(),0);assert.ok((await page.locator('#previewMedalNames').textContent()).includes('Fixture'));
 // Explicit replay is short, never resets town.
 await open('#elfFinaleReplay');assert.equal(await slider.getAttribute('max'),'96.1');await at(95.4);assert.equal(await page.locator('.finale-rebrand-logo').isVisible(),false);await step(1400);await page.locator('#elfFinale[open]').waitFor({state:'hidden'});await assertWorld(true);assert.ok(await page.locator('#elfFinaleEntry').count(),'entry remains after replay');
 // Another full first-time journey deliberately returns to old world until landing.
 await open('#elfFinaleEntry');assert.equal(await slider.getAttribute('max'),'108.3');await assertWorld(false);await at(46.5);
 const progress=key+':progress-v2',saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),progress);assert.equal(saved.replay,false);assert.ok(saved.t>40);assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'complete');
 await page.reload();await step(1800);assert.equal(await page.locator('.finale-next').innerText(),'Resume ceremony');await page.locator('.finale-next').click();await step(600);assert.equal(await slider.getAttribute('max'),'108.3');assert.ok(Number(await slider.inputValue())>=saved.t);await at(108.65);await page.locator('#elfFinale[open]').waitFor({state:'hidden'});await assertWorld(true);
 // Owner scope: another competitor cannot inherit the previous preview town.
 await page.evaluate(()=>{state.session.user.id='other-fixture';window.fixtureRepaint()});await assertWorld(false);assert.equal(await page.locator('#previewMedalNames').textContent(),'');await page.evaluate(()=>{state.session.user.id='fixture-owner';window.fixtureRepaint()});await assertWorld(true);
 // Legacy replay without saved world also lands on Elfington; reset is local-only.
 await page.evaluate(()=>window.ElfResetFinalStandingsPreview());await assertWorld(false);assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'complete');await open('#elfFinaleReplay');await at(96.5);await page.locator('#elfFinale[open]').waitFor({state:'hidden'});await assertWorld(true);
 assert.deepEqual(errors,[]);await context.close();
 // Production keeps genuine completion semantics and creates no Workshop UI.
 for(const legacy of [false,true]){
  const {context:cx,page:p,errors:err}=await pageFor(prod,legacy);await p.evaluate(()=>{window.fixtureClock=Date.parse('2026-12-25T00:32:00Z');window.fixtureRepaint()});await p.clock.fastForward(1600);assert.equal(await p.locator('#elfFinaleReplay,#elfFinaleFresh').count(),0);assert.equal(await p.evaluate(()=>window.ElfFinalStandingsPreview()),false);assert.equal(await p.evaluate(()=>window.ElfResetFinalStandingsPreview()),false);
  if(legacy){await p.locator('#elfFinaleEntry').waitFor();assert.match(await p.locator('#elfFinaleEntry').innerText(),/^Replay The/);await p.locator('#elfFinaleEntry').click()}else await p.locator('.finale-next').waitFor();
  await p.locator('.finale-next').click();await p.clock.fastForward(600);assert.equal(await p.locator('.finale-scrub').getAttribute('max'),legacy?'96.1':'108.3');assert.deepEqual(err,[]);await cx.close();
 }
 console.log('PASS legacy-completed Workshop full preview, town intro and landing, persistent Elfington branding and Arcade/calendar/medals on refresh, repeated full preview, checkpoint resume with old completion, explicit replay and reset, owner isolation, production real first/replay semantics and no debug controls.');
}finally{await browser.close()}