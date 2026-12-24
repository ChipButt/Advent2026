const { chromium } = require('playwright');
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const cwd=process.cwd(), out=path.join(cwd,'ceremony-artifacts');fs.mkdirSync(out,{recursive:true});
const hostWorkshop='elflympics-workshop-2026.pages.dev',hostLive='advent2026.chipinworks.co.uk';
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png'};
async function run(){
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const runCase=async({w,h,name,reduced=false,record=false,live=false})=>{
 const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<600,hasTouch:w<600,reducedMotion:reduced?'reduce':'no-preference',...(record?{recordVideo:{dir:out,size:{width:w,height:h}}}:{})});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 let host=live?hostLive:hostWorkshop;
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url());if(url.hostname!==host)return route.abort();
  const p=url.pathname==='/'?'tests/closing-ceremony-fixture.html':url.pathname.slice(1);
  const file=path.join(cwd,p);
  if(!file.startsWith(cwd)||!fs.existsSync(file))return route.fulfill({status:404,body:'Not found'});
  return route.fulfill({status:200,headers:{'content-type':mime[path.extname(file)]||'application/octet-stream'},body:fs.readFileSync(file)});
 });
 const nav=()=>page.locator('#elfFinale .finale-next');
 const title=()=>page.locator('#elfFinale h1').innerText();
 const openSelector='#elfFinale[open]';
 try{
 await page.goto('https://'+host+'/',{waitUntil:'load'});
 if(live){
  assert.equal(await page.locator('#elfFinaleProfilePreview').count(),0);
  assert.equal(await page.locator('#elfFinaleEntry').isVisible(),false);
  assert.deepEqual(await page.evaluate(()=>window.fixtureCalls),[]);
  await page.evaluate(()=>{window.fixtureClock=Date.parse('2026-12-25T00:30:01Z');dispatchEvent(new Event('focus'))});
  await page.locator(openSelector).waitFor({state:'visible'});
  assert.equal(await title(),'Welcome, competitors!');
  assert.ok((await page.evaluate(()=>window.fixtureCalls)).includes('rpc/elf_finale_summary'));
  assert.equal(await page.locator('#elfFinaleProfilePreview').count(),0);
  assert.equal(await page.locator('#elfFinale .finale-preview').count(),0);
  await page.locator('#elfFinale .finale-close').click();
  console.log(name+' cutoff and profile isolation passed');return;
 }
 const preview=page.locator('#elfFinaleProfilePreview');
 await preview.waitFor({state:'visible'});assert.equal(await preview.innerText(),'Preview Closing Ceremony');
 await preview.click();await page.locator(openSelector).waitFor({state:'visible'});
 assert.equal(await title(),'Welcome, competitors!');
 assert.equal(await page.locator('.finale-crowd img').count(),23);
 assert.deepEqual(await page.evaluate(()=>window.fixtureCalls),[]);
 for(const expected of ['Bronze Medal','Silver Medal','Gold Medal']){
  await nav().click();assert.equal(await title(),expected);
 }
 assert.equal(await page.locator('.finale-podium .elf-podium-figure').count(),3);
 if(record)await page.screenshot({path:path.join(out,name+'-medals.png')});
 for(const expected of ['Dedicated Competitor','Spirit of Christmas','Snowball Champion','Personal Awards Champion']){
  await nav().click();assert.equal(await title(),expected);assert.equal(await page.locator('.finale-main.is-popup').count(),1);
 }
 await nav().click();assert.equal(await title(),'Your elf (preview)');assert.equal(await page.locator('.finale-stats .finale-stat').count(),5);
 if(record)await page.screenshot({path:path.join(out,name+'-wrap.png')});
 await nav().click();assert.equal(await title(),'The Grand Finale');assert.equal(await page.locator('.finale-podium .elf-podium-figure').count(),3);assert.equal(await page.locator('.finale-crowd img').count(),20);
 const layer=page.locator('.finale-fireworks');const action=page.locator('.finale-show-action');
 const canvas=page.locator('.finale-fireworks canvas');
 await canvas.waitFor({state:'visible'});
 const geometry=await page.evaluate(()=>{
  const b=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,right:r.right}};
  return {arena:b(document.querySelector('.finale-arena')),canvas:b(document.querySelector('.finale-fireworks canvas')),podium:b(document.querySelector('.finale-podium')),crowd:b(document.querySelector('.finale-crowd-scroll')),footer:b(document.querySelector('.finale-controls')),next:b(document.querySelector('.finale-next')),title:b(document.querySelector('.finale-copy')),scroll:document.querySelector('.finale-main').scrollHeight,client:document.querySelector('.finale-main').clientHeight};
 });
 console.log(name+' geometry '+JSON.stringify(geometry));assert.ok(geometry.arena.h>230);assert.ok(geometry.canvas.h===geometry.arena.h);assert.ok(geometry.podium.y<geometry.crowd.bottom);assert.ok(geometry.next.right<=w+1);assert.ok(geometry.footer.bottom<=h+1);assert.ok(geometry.next.h>=40);assert.ok(geometry.scroll<=geometry.client+3);assert.ok(geometry.podium.y>=geometry.title.bottom-10);
 const pixels=()=>page.evaluate(()=>{const c=document.querySelector('.finale-fireworks canvas');const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>24)n++;return n});
 const progress=()=>page.locator('.finale-show-progress i').evaluate(el=>parseFloat(el.style.width)||0);
 if(reduced){
  assert.equal(await layer.getAttribute('data-state'),'static');assert.equal(await action.isVisible(),false);assert.equal(await nav().innerText(),'Continue ›');
  const count=await pixels();assert.ok(count>150,count);await page.waitForTimeout(400);assert.equal(await pixels(),count);
  await page.screenshot({path:path.join(out,name+'-still.png')});await nav().click();
 }else{
  await page.waitForFunction(()=>document.querySelector('.finale-fireworks').dataset.atlasReady==='true',{},{timeout:15000});
  await page.waitForTimeout(2000);
  let count=await pixels();assert.ok(count>120,count);
  await action.click();assert.equal(await layer.getAttribute('data-state'),'paused');
  const frozen=await progress(),pc=await pixels();await page.waitForTimeout(550);assert.equal(await progress(),frozen);assert.equal(await pixels(),pc);
  await page.screenshot({path:path.join(out,name+'-fireworks.png')});
  await action.click();assert.equal(await layer.getAttribute('data-state'),'playing');
  if(record){
   const seen=[];
   for(let i=1;i<=6;i++){
    await page.waitForFunction(i=>document.querySelector('.finale-fireworks').dataset.iconGroup===String(i),i,{timeout:16000});
    await page.waitForTimeout(i===1?0:1900);
    const names=(await layer.getAttribute('data-icon-names')).split('|');assert.equal(names.length,4);seen.push(...names);
    assert.ok(await pixels()>200);
    await page.screenshot({path:path.join(out,name+'-icon-group-'+i+'.png')});
   }
   assert.equal(new Set(seen).size,24);
   assert.equal(seen[0],'Cookie Creation');assert.equal(seen[23],'Christmas Village Hunt');
   await page.waitForFunction(()=>document.querySelector('.finale-fireworks').dataset.word==='Elflympics',{},{timeout:15000});
   await page.waitForTimeout(2300);assert.ok(await pixels()>200);await page.screenshot({path:path.join(out,name+'-word.png')});
   await page.waitForFunction(()=>document.querySelector('.finale-main').classList.contains('is-closing-popup'),{},{timeout:20000});
  }else await nav().click();
 }
 assert.equal(await title(),'Merry Christmas!');assert.equal(await page.locator('.finale-main.is-closing-popup').count(),1);
 if(!reduced)assert.equal(await layer.getAttribute('data-state'),'ambient');
 if(record)await page.screenshot({path:path.join(out,name+'-page11.png')});
 await nav().click();assert.equal(await title(),'That’s a wrap!');assert.equal(await nav().innerText(),'Finish');
 if(record)await page.screenshot({path:path.join(out,name+'-page12.png')});
 await nav().click();assert.equal(await page.locator('.finale-main.is-finishing').count(),1);
 await page.locator('.finale-ending.show-title').waitFor({state:'visible',timeout:8000});
 assert.equal(await page.locator('.finale-ending span').innerText(),'The Elflympics Will Return');
 if(record){await page.waitForTimeout(1100);await page.screenshot({path:path.join(out,name+'-end-title.png')});}
 await page.locator(openSelector).waitFor({state:'hidden',timeout:13000});assert.deepEqual(await page.evaluate(()=>window.fixtureNav),['preview-standings','standings']);
 assert.equal(await preview.isVisible(),true);
 assert.equal(await layer.getAttribute('data-active'),null);
 assert.deepEqual(await page.evaluate(()=>window.fixtureCalls),[]);
 assert.equal(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('elflympics-final-ceremony')).length),0);
 
 if(!record&&!reduced){await preview.click();assert.equal(await title(),'Welcome, competitors!');await page.locator('.finale-close').click();}
 console.log(name+' passed, errors='+JSON.stringify(errors));
 assert.deepEqual(errors,[]);
 }finally{await context.close();if(record){const file=await page.video()?.path();if(file&&fs.existsSync(file))fs.renameSync(file,path.join(out,name+'-ceremony.webm'));}}
};
const results=await Promise.allSettled([
 runCase({w:390,h:844,name:'390-phone',record:true}),
 runCase({w:320,h:568,name:'320-phone'}),
 runCase({w:1280,h:800,name:'desktop'}),
 runCase({w:320,h:568,name:'reduced-motion',reduced:true}),
 runCase({w:390,h:844,name:'production-gate',live:true})
 ]);
 await browser.close();for(const r of results)if(r.status==='rejected')console.error(r.reason);
 if(results.some(r=>r.status==='rejected'))process.exitCode=1;
}
run().catch(e=>{console.error(e);process.exitCode=1});
