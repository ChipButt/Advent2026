const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true});
 fs.mkdirSync('tour-evidence',{recursive:true});
 try{
 for(const viewport of [{width:320,height:568},{width:375,height:667},{width:390,height:844},{width:412,height:915}]){
 const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const page=await context.newPage(),errors=[],forbidden=[];
 page.on('pageerror',e=>errors.push(e.message));
 await context.route('**/*',async route=>{
 const u=new URL(route.request().url());
 if(u.hostname==='jdijlpxqxiuanyyfflkh.supabase.co'||u.hostname==='advent2026.chipinworks.co.uk'||u.hostname==='elflympics-push.goldplushighdefinition.workers.dev'){forbidden.push(u.hostname);return route.abort();}
 if(u.hostname==='qkxjvcsnqgpgpdwvdron.supabase.co'&&!['GET','HEAD','OPTIONS'].includes(route.request().method()))return route.abort();
 return route.continue();
 });
 // Wait for the scoped navigation fix to propagate; never bypass visibility assertions.
 const url='https://elflympics-workshop-2026.pages.dev/?preview-update=1';
 let deployed=false;
 for(let attempt=0;attempt<24;attempt++){
 const probe=url+'&release-probe='+Date.now();
 const response=await context.request.get(probe,{headers:{'Cache-Control':'no-cache'}});
 const html=await response.text();
 console.log('Workshop probe',attempt,response.status(),html.match(/<meta[^>]*name="elf-release"[^>]*>/)?.[0]||'no release meta',response.headers()['cf-cache-status']||'no cache status');
 if(response.ok()&&html.includes('#introStage[data-village-release="true"] #judgeIntroBack:not([hidden])')){const css=await context.request.get(new URL('/assets/elflympics-ui/intro-tour.css?probe='+Date.now(),url).href,{headers:{'Cache-Control':'no-cache'}});if(css.ok()&&(await css.text()).includes('Village release has two controls')){deployed=true;break;}}
 await new Promise(resolve=>setTimeout(resolve,10000));
 }
 assert.ok(deployed,'Workshop navigation fix has not propagated');
 await page.goto(url+'&release-probe='+Date.now(),{waitUntil:'domcontentloaded'});
 const next=page.locator('#judgeIntroNext'),title=page.locator('#villageUpdateTitle');
 await next.waitFor({state:'visible',timeout:30000});
 const expected=['wandering into our event zones','Adoption Center','short of snow','Everything you’ve earned','My Cottage','wardrobe','decorate','Village tab','Adoption costs','companion','General Store','present','Accommodation','snowballs','Personal Awards','question mark','escape artists'];
 for(let i=0;i<expected.length;i++){
 await page.waitForFunction(s=>document.querySelector('dialog[open]')?.innerText.includes(s),expected[i],{timeout:15000});
 assert.equal(await title.innerText(),i<4?'NEWS FROM THE NORTH POLE':'EXPLORE YOUR NEW VILLAGE');
 await page.locator('dialog[open] img:visible').evaluateAll(async imgs=>{await Promise.all(imgs.map(img=>img.decode()));});
 assert.ok(await next.isVisible(),'Next control must remain visible');
 await page.screenshot({path:'tour-evidence/'+viewport.width+'-'+String(i+1).padStart(2,'0')+'.png'});
 if(i===1){const back=page.locator('#judgeIntroBack');await back.click();await page.waitForFunction(()=>document.querySelector('dialog[open]')?.innerText.includes('wandering into our event zones'));await next.click();await page.waitForFunction(()=>document.querySelector('dialog[open]')?.innerText.includes('Adoption Center'));}
 await next.click();
 }
 await page.waitForURL(u=>!u.searchParams.has('preview-update'),{timeout:20000});
 assert.deepEqual(forbidden,[]);assert.deepEqual(errors,[]);
 await context.close();console.log('PASS 17-slide tour, back, exit, images, isolation',viewport);
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
