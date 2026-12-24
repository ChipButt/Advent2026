const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({headless:true});try{
 const source=fs.readFileSync('app.js','utf8'),doc=fs.readFileSync('index.html','utf8'),a=source.indexOf('function paintElfingtonBrand(){'),b=source.indexOf('function table(headers,rows)',a);
 assert.ok(a>=0&&b>a);const code=source.slice(a,b);
 const ev=doc.slice(doc.indexOf('<section class="view" id="eventsView"'),doc.indexOf('<section class="view" id="standingsView"'));
 const style=doc.match(/<style id="elfArcadeStyle">[\s\S]*?<\/style>/)[0];
 const mock=`<script>let locked=false,workshop=false,eventScheduleStatus='ready',earlyAccessOwner=null,earlyAccessDays=new Set(),calendarRevision='',state={session:{user:{id:'test'}},events:Array.from({length:24},(_,i)=>({day:i+1,is_published:true,game_key:'game'}))};
 const $=id=>document.getElementById(id),finalEventsLocked=()=>locked,elfingtonWorldActive=()=>locked,finalCalendarPhase=()=>locked?'sealed':'open',renderClubhouseEvent=()=>{},refreshHomeBoards=async()=>{},isOpen=()=>true,isPublicOpen=()=>true,gameForEvent=()=>({key:'game'}),eventScheduleNotice=()=>document.createElement('p'),makeCalendarTile=(day,g,open,leaderboard)=>{const b=document.createElement('button');b.textContent=day;b.dataset.event=day;b.disabled=!open;return b};
 `+code+`renderCalendar();</script>`;
 for(const viewport of [{width:390,height:844},{width:320,height:568},{width:1024,height:768}]){
 const page=await browser.newPage({viewport});
 await page.route('https://fixture.invalid/**',async r=>{const url=new URL(r.request().url());if(/arcade-construction(?:-still)?\.svg$/.test(url.pathname))return r.fulfill({contentType:'image/svg+xml',body:fs.readFileSync(url.pathname.slice(1))});return r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">'+style+ev.replace('id="eventsView" hidden','id="eventsView"').replace('./assets/','/assets/')+'<nav><button data-nav="events"><span class="nav-label">Events</span></button></nav><section id="leaderboardEvents" hidden></section>'+mock})});
 await page.goto('https://fixture.invalid/');
 assert.equal(await page.locator('#arcadeConstruction').isVisible(),false);assert.match(await page.locator('.arcade-construction-art').getAttribute('src'),/arcade-construction-still\.svg/);assert.equal(await page.locator('#allEvents button').count(),24);
 assert.equal(await page.locator('[data-nav=events]').innerText(),'Events');
 await page.evaluate(()=>{locked=true;renderCalendar()});
 assert.equal(await page.locator('#arcadeConstruction').isVisible(),true);assert.equal(await page.locator('#eventsView h1').innerText(),'The Arcade');assert.equal(await page.locator('[data-nav=events]').innerText(),'The Arcade');
 assert.equal(await page.locator('#allEvents').isVisible(),false);assert.equal(await page.locator('#allEvents button').count(),0);assert.equal(await page.locator('#leaderboardEvents button').count(),24);
 await page.waitForFunction(()=>document.querySelector('.arcade-construction-art').getAttribute('src').includes('arcade-construction.svg'));await page.locator('.arcade-construction-art').evaluate(img=>img.decode());assert.ok(await page.locator('.arcade-construction-art').evaluate(img=>img.naturalWidth>0));
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 if(viewport.width===390){const art=page.locator('.arcade-construction-art'),first=await art.screenshot({type:'jpeg',quality:60});console.log('ARCADE_SCREENSHOT:'+first.toString('base64'));await page.waitForTimeout(880);const second=await art.screenshot({type:'jpeg',quality:60});console.log('ARCADE_ACTION_SCREENSHOT:'+second.toString('base64'));assert.notDeepEqual(first,second,'construction action changes behind the mesh');}
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('.arcade-construction-art').getAttribute('src').includes('arcade-construction-still.svg'));await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForFunction(()=>document.querySelector('.arcade-construction-art').getAttribute('src').includes('arcade-construction.svg'));await page.evaluate(()=>{locked=false;renderCalendar()});assert.equal(await page.locator('#arcadeConstruction').isVisible(),false);assert.match(await page.locator('.arcade-construction-art').getAttribute('src'),/arcade-construction-still\.svg/);assert.equal(await page.locator('#allEvents button').count(),24);assert.equal(await page.locator('[data-nav=events]').innerText(),'Events');
 await page.close();
 } console.log('PASS: pre-lock event calendar, post-lock Arcade, no hidden play buttons, historical leaderboards retained, artwork loads at phone/tablet widths and preview reset restores calendar.');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
