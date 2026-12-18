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
 let requests=0,mode='ok',officialStarts=0;const reports=[];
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
  else if(path==='/rest/v1/rpc/elf_humbug_submit'){const payload=route.request().postDataJSON();reports.push(payload);if(reports.length===1)return route.fulfill({status:503,json:{message:'Simulated report network failure'}});output=payload.p_id;}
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
  await page.locator('[data-nav="profile"]').first().click();
  const toggle=page.locator('#profileSettingsToggle');
  if(await toggle.isVisible() && await toggle.getAttribute('aria-expanded')!=='true')await toggle.click();
  await page.locator('#profileHumbugReport').click();
  await page.locator('#humbugDialog[open]').waitFor();
  await page.locator('#humbugMessage').fill('Local-only simulated screenshot issue');
  const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=320;c.height=180;const x=c.getContext('2d');x.fillStyle='#234567';x.fillRect(0,0,320,180);return c.toDataURL('image/png').split(',')[1];});
  await page.locator('#humbugFile').setInputFiles({name:'local.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await page.locator('#humbugPreview').waitFor({state:'visible'});
  assert.match(await page.locator('#humbugPreview').getAttribute('src'),/^data:image\/jpeg;base64,/);
  await page.locator('#humbugSend').click();
  await page.waitForFunction(()=>document.querySelector('#humbugStatus')?.textContent.includes('Simulated report network failure'));
  assert.equal(await page.locator('#humbugMessage').inputValue(),'Local-only simulated screenshot issue');
  await page.locator('#humbugSend').click();
  await page.locator('#humbugDialog[open]').waitFor({state:'detached'});
  assert.equal(reports.length,2);
  assert.equal(reports[0].p_id,reports[1].p_id);
  assert.equal(reports[0].p_screenshot,reports[1].p_screenshot);
  assert.match(reports[1].p_screenshot,/^data:image\/jpeg;base64,/);
  assert.equal(reports[1].p_context.screen,'profile');
  assert.equal(officialStarts,0);
  await page.locator('#profileHumbugReport').click();
  await page.locator('#humbugMessage').fill('Cancelled local-only draft');
  await page.locator('#humbugCancel').click();
  assert.equal(reports.length,2);
  console.log('PASS '+label+': one-way report form, screenshot compression, retry identity, acknowledgement, cancellation and no official attempt');
 }catch(error){console.error(label+' failure state:',await page.evaluate(()=>({account:document.querySelector('#accountButton')?.textContent,schedule:document.querySelector('#eventScheduleStatus')?.textContent,activeTab:document.querySelector('[data-nav].active')?.dataset.nav,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>d.id),toast:document.querySelector('#toast')?.textContent})).catch(()=>null),'event requests:',requests);throw error;}finally{await context.close();}
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{await run(browser,{viewport:{width:1440,height:900}},'Windows-size desktop');await run(browser,{viewport:{width:375,height:667},isMobile:true,hasTouch:true,deviceScaleFactor:2},'375px mobile');}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
