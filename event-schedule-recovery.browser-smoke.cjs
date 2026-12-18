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
 await page.addInitScript(u=>{
  localStorage.setItem('elflympics-session',JSON.stringify({access_token:'fake-local-only',refresh_token:'fake-local-only',expires_at:Math.floor(Date.now()/1000)+3600,user:u}));
 },user);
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
  }else if(path==='/auth/v1/user')output=user;
  else if(path==='/functions/v1/family-clubhouse')output={family:false};
  else if(path==='/rest/v1/profiles')output=[{id:user.id,display_name:'Synthetic Competitor',avatar_config:null}];
  else if(path==='/rest/v1/race_attempts')output=[{id:'00000000-0000-4000-8000-000000000014',event_day:8,race_day:'2026-12-18',status:'finished',result:100,begun_at:'2026-12-18T09:00:00Z'}];
  else if(path==='/rest/v1/rpc/elf_my_moderation')output={status:'active',revision:0};
  else if(path.includes('/rpc/begin_')){officialStarts++;return route.fulfill({status:400,json:{message:'Test must not start an official attempt'}});}
  return route.fulfill({json:output});
 });
 try{
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>eventScheduleStatus==='error'&&state.profile?.display_name==='Synthetic Competitor',{},{timeout:30000});
  assert.equal(await page.locator('#allEvents button[data-event]').count(),0,'Initial network failure must not show false lock icons');
  // Enter the actual tab; a second, malformed response is rejected as well.
  mode='empty';
  const before=requests;
  await page.locator('[data-nav="events"]').first().click();
  await page.waitForFunction(()=>eventScheduleStatus==='error');
  assert(requests>before,'Events tab did not retry');
  assert.equal(await page.locator('#allEvents button[data-event]').count(),0);
  await page.locator('#eventScheduleStatus').waitFor({state:'visible'});
  assert.match(await page.locator('#eventScheduleStatus').innerText(),/Could not load/);
  mode='ok';
  await page.locator('#eventScheduleStatus button').click();
  await page.waitForFunction(()=>eventScheduleStatus==='ready');
  assert.equal(await page.locator('#allEvents button[data-event]').count(),24);
  assert.equal(await page.locator('#allEvents button.active-day:not(:disabled)').count(),18);
  assert.equal(await page.locator('#allEvents button[data-event]:disabled').count(),6);
  // Entry into a valid event still uses the usual login/attempt policy.
  await page.locator('#day-17').click();
  await page.waitForFunction(()=>state.selected?.day===17);
  assert.equal(await page.locator('#officialButton').isDisabled(),false);
  assert.equal(await page.locator('#practiceButton').isDisabled(),false);
  await page.evaluate(()=>entryBack());
  await page.locator('#day-8').click();
  await page.waitForFunction(()=>state.selected?.day===8);
  assert.equal(await page.locator('#officialButton').isDisabled(),true,'Already-used attempt must remain disabled');
  assert.equal(await page.locator('#practiceButton').isDisabled(),false);
  await page.evaluate(()=>entryBack());
  // A refresh failure retains the validated calendar and retries on its own.
  mode='fail';
  await page.evaluate(()=>loadEvents({force:true}));
  assert.equal(await page.locator('#allEvents button.active-day:not(:disabled)').count(),18);
  assert.match(await page.locator('#eventScheduleStatus').innerText(),/last loaded schedule/);
  mode='ok';
  await page.waitForFunction(()=>eventScheduleStatus==='ready',{},{timeout:18000});
  assert.equal(await page.locator('#allEvents button.active-day:not(:disabled)').count(),18);
  // Reconnection also triggers immediate recovery; no official attempt has been consumed.
  mode='fail';
  await page.evaluate(()=>loadEvents({force:true}));
  mode='ok';
  await page.evaluate(()=>window.dispatchEvent(new Event('online')));
  await page.waitForFunction(()=>eventScheduleStatus==='ready');
  assert.equal(officialStarts,0);
  console.log('PASS '+label+': signed-in initial failure, tab retry, invalid response, manual retry, 18 unlocked/6 locked, official reuse protection, cached schedule preservation, automatic and online recovery');
 }catch(error){console.error(label+' failure state:',await page.evaluate(()=>({view:typeof state==='undefined'?null:state.view,session:typeof state==='undefined'?null:!!state.session,profile:typeof state==='undefined'?null:!!state.profile,schedule:typeof eventScheduleStatus==='undefined'?null:eventScheduleStatus,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>d.id),toast:document.querySelector('#toast')?.textContent})).catch(()=>null),'event requests:',requests);throw error;}finally{await context.close();}
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{await run(browser,{viewport:{width:1440,height:900}},'Windows-size desktop');await run(browser,{viewport:{width:375,height:667},isMobile:true,hasTouch:true,deviceScaleFactor:2},'375px mobile');}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
