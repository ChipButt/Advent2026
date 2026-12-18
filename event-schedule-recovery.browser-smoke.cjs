'use strict';
// Real app shell, fake local-only authenticated API. No Live/Workshop credentials or writes.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const origin='http://127.0.0.1:8791';
const user={id:'00000000-0000-4000-8000-000000000002',email:'synthetic@example.invalid',user_metadata:{elflympics_intro_completed_2026:true,display_name:'Synthetic Competitor'},app_metadata:{}};
const games=['north-pole-pizzeria','jigsaw','tiny-ski-run','word-salad','santa-invaders','christmas-potion-sort','snowy-sweets','workshop-watch','christmas-dash','ice-links','snowball-knockdown','festive-blocks','santas-sorting-shift','fourfold','snowy-crossing','santas-arrow-escape','block-breaker','snow-shoveller','gift-bubble-shooter','santa-letter-sort','chimney-drop-in','present-stack','shift-in-maze','christmas-village-hunt'];
const rows=games.map((game_key,i)=>({day:i+1,game_key,is_published:true,opens_on:'2026-12-'+String(i+1).padStart(2,'0'),higher_is_better:true,testing_unlocked:false}));
async function run(browser,options,label){
 const context=await browser.newContext({...options,serviceWorkers:'block'});
 let requests=0,mode='fail',officialStarts=0;
 const page=await context.newPage();
 page.on('pageerror',error=>console.error('APP ERROR:',error.message));
 await page.clock.install({time:new Date('2026-12-18T12:00:00Z')});
 await page.addInitScript(id=>{
  localStorage.setItem('elflympics-welcome-seen-2026','1');
  // Returning competitor has acknowledged the earlier winter and Village tours.
  localStorage.setItem('elflympics-release-announcement:winter-features-2026:'+id,'1');
  localStorage.setItem('elflympics-post-update-tour:village-expansion-2026-12-15:'+id,'1');
 },user.id);
 await context.route('**/*',async route=>{
  const url=new URL(route.request().url());
  if(url.origin!==origin)return route.abort(); // never contact a deployed service
  if(url.pathname==='/config.js')return route.fulfill({contentType:'application/javascript',body:'window.ELFLYMPICS_CONFIG={environment:"staging",supabaseUrl:"'+origin+'/__fake",publishableKey:"fake-local-only",isolated:false,expandedFeatures:false}'});
  if(!url.pathname.startsWith('/__fake/'))return route.continue();
  const path=url.pathname.slice('/__fake'.length);
  let output=[];
  if(path==='/rest/v1/events'){
   requests++;
   if(mode==='fail')return route.fulfill({status:503,json:{message:'Simulated temporary schedule failure'}});
   if(mode==='empty')return route.fulfill({json:[]});
   output=rows;
  }else if(path==='/auth/v1/token')output={access_token:'fake-local-only',refresh_token:'fake-local-only',expires_in:3600,user};
  else if(path==='/auth/v1/user')output=user;
  else if(path==='/functions/v1/family-clubhouse')output={family:false};
  else if(path==='/rest/v1/profiles')output=[{id:user.id,display_name:'Synthetic Competitor',avatar_config:null}];
  else if(path==='/rest/v1/race_attempts')output=[{id:'00000000-0000-4000-8000-000000000014',event_day:8,race_day:'2026-12-18',status:'finished',result:100,begun_at:'2026-12-18T09:00:00Z'}];
  else if(path==='/rest/v1/rpc/elf_my_moderation')output={status:'active',revision:0};
  else if(path.includes('/rpc/begin_')){officialStarts++;return route.fulfill({status:400,json:{message:'Test must not start an official attempt'}});}
  return route.fulfill({json:output});
 });
 try{
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await page.locator('#authDialog[open]').waitFor({timeout:30000});
  await page.locator('#authForm input[name="email"]').fill(user.email);
  await page.locator('#authForm input[name="password"]').fill('local-test-password');
  await page.locator('#authSubmit').click();
  await page.locator('#accountButton').filter({hasText:'Synthetic Competitor'}).waitFor({timeout:30000});
  await page.locator('#authDialog[open]').waitFor({state:'detached'});
  await page.waitForFunction(()=>document.querySelector('#eventScheduleStatus')?.textContent.includes('Could not load'));
  assert.equal(await page.locator('#allEvents button[data-event]').count(),0,'Initial network failure must not show false lock icons');
  mode='empty';
  const before=requests;
  await page.locator('[data-nav="events"]').first().click();
  await page.locator('#eventScheduleStatus button').waitFor({state:'visible'});
  assert(requests>before,'Events tab did not retry');
  assert.equal(await page.locator('#allEvents button[data-event]').count(),0);
  assert.match(await page.locator('#eventScheduleStatus').innerText(),/Could not load/);
  mode='ok';
  await page.locator('#eventScheduleStatus button').click();
  await page.locator('#allEvents button.active-day:not(:disabled)').first().waitFor({state:'visible'});
  assert.equal(await page.locator('#allEvents button[data-event]').count(),24);
  assert.equal(await page.locator('#allEvents button.active-day:not(:disabled)').count(),18);
  assert.equal(await page.locator('#allEvents button[data-event]:disabled').count(),6);
  // Use actual entry buttons and inspect the ordinary attempt eligibility controls without starting a race.
  await page.locator('#day-8').click();
  await page.waitForFunction(()=>document.querySelector('#eventName')?.textContent==='Workshop Watch');
  assert.equal(await page.locator('#officialButton').isDisabled(),true,'Already-used attempt must remain disabled');
  assert.equal(await page.locator('#practiceButton').isDisabled(),false);
  await page.locator('#entryBack').click({timeout:50000});
  await page.locator('#day-17').click();
  await page.waitForFunction(()=>document.querySelector('#eventName')?.textContent==='Ice Breaker');
  assert.equal(await page.locator('#officialButton').isDisabled(),false);
  assert.equal(await page.locator('#practiceButton').isDisabled(),false);
  await page.locator('#entryBack').click({timeout:50000});
  // Midnight triggers a failed refresh. The valid schedule remains visible, with the new day unlocked.
  mode='fail';
  await page.clock.setSystemTime(new Date('2026-12-19T00:01:00Z'));
  await page.waitForFunction(()=>document.querySelector('#eventScheduleStatus')?.textContent.includes('last loaded schedule'),{},{timeout:18000});
  assert.equal(await page.locator('#allEvents button.active-day:not(:disabled)').count(),19);
  mode='ok';
  await page.waitForFunction(()=>!document.querySelector('#eventScheduleStatus'),{},{timeout:18000});
  assert.equal(await page.locator('#allEvents button.active-day:not(:disabled)').count(),19);
  // A subsequent failed refresh can be manually recovered by restoring connectivity.
  mode='fail';
  await page.clock.setSystemTime(new Date('2026-12-20T00:01:00Z'));
  await page.waitForFunction(()=>document.querySelector('#eventScheduleStatus')?.textContent.includes('last loaded schedule'),{},{timeout:18000});
  mode='ok';
  await page.evaluate(()=>window.dispatchEvent(new Event('online')));
  await page.waitForFunction(()=>!document.querySelector('#eventScheduleStatus'),{},{timeout:18000});
  assert.equal(officialStarts,0);
  console.log('PASS '+label+': signed-in initial failure, tab retry, invalid response, manual retry, correct date locks, official reuse protection, cached schedule preservation, automatic and online recovery');
 }catch(error){console.error(label+' failure state:',await page.evaluate(()=>({account:document.querySelector('#accountButton')?.textContent,schedule:document.querySelector('#eventScheduleStatus')?.textContent,activeTab:document.querySelector('[data-nav].active')?.dataset.nav,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>d.id),toast:document.querySelector('#toast')?.textContent})).catch(()=>null),'event requests:',requests);throw error;}finally{await context.close();}
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{await run(browser,{viewport:{width:1440,height:900}},'Windows-size desktop');await run(browser,{viewport:{width:375,height:667},isMobile:true,hasTouch:true,deviceScaleFactor:2},'375px mobile');}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
