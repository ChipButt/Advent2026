const { chromium } = require('playwright');
const fs = require('fs');
(async()=>{
const browser=await chromium.launch({channel:"chrome",headless:true,args:["--no-sandbox"]});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
await page.goto("https://elflympics-workshop-2026.pages.dev/",{waitUntil:"domcontentloaded"});
await page.waitForFunction(()=>document.querySelector('#todayEvent button[data-event="1"]')||document.querySelector('#allEvents [data-event="1"]'),{},{timeout:25000});
await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const b=document.querySelector('#todayEvent button[data-event="1"]')||document.querySelector('#allEvents [data-event="1"]');b.click()});
await page.waitForSelector('#eventDialog[open] #practiceButton',{state:'visible',timeout:20000});
await page.waitForFunction(()=>document.body.dataset.modeTints==='ready'||document.body.dataset.modeTints==='failed',{},{timeout:15000}).catch(()=>{});
await page.waitForTimeout(1500);
await page.evaluate(()=>document.fonts.ready);
const entry=page.locator('#eventDialog');
fs.mkdirSync('screenshots',{recursive:true});
await entry.screenshot({path:'screenshots/cookie-original.png',animations:'disabled'});
for(const [name,selectors] of [['how-to-play',['#demoPrev','#demoNext']],['practice-and-event-attempt',['#practiceButton','#officialButton']]]){
 await page.evaluate(selectors=>{document.querySelectorAll('.capture-highlight').forEach(x=>x.classList.remove('capture-highlight'));for(const s of selectors){const e=document.querySelector(s),r=e.getBoundingClientRect();if(!r.width||!r.height||r.bottom>innerHeight||r.top<0)throw Error('Clipped: '+s+' '+JSON.stringify(r));e.classList.add('capture-highlight')}},selectors);
 if(name==='how-to-play')await page.addStyleTag({content:'.capture-highlight{outline:3px solid #ffbd1a!important;outline-offset:3px!important;box-shadow:0 0 0 6px #74470b88!important;position:relative;z-index:100!important}'});
 await entry.screenshot({path:'screenshots/'+name+'.png',animations:'disabled'});
}
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
