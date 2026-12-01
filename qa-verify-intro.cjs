const { chromium }=require('playwright');
const fs=require('fs');const crypto=require('crypto');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
const origin='https://elflympics-workshop-2026.pages.dev';
for(let i=0;i<24;i++){await page.goto(origin+'/?qa=intro-screenshots',{waitUntil:'domcontentloaded'});if(await page.locator('script[src*="6-approved-screenshots"]').count())break;await page.waitForTimeout(3000)}
await page.waitForFunction(()=>window.ElfIntroVisual&&typeof document.querySelector('#heroHow')?.onclick==='function');
await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelector('#heroHow').click()});
fs.mkdirSync('screenshots',{recursive:true});
for(const [kind,expected,hash] of [['guide','arrows','6e43366c4513a5c87384b8f72752e10ef0c106e6b7407d52351f867d06a93fbe'],['practice','attempts','6bbc6b49a9776bc0615c88e6212331393718c7612847a43cbaa809a6acdf838e']]){
 await page.evaluate(expected=>{for(let n=0;n<18;n++){if(document.querySelector('#introFeatureCard .intro-cookie-screenshot')?.src.includes('intro-cookie-'+expected))return;document.querySelector('#judgeIntroNext').click()}throw Error('Could not find '+expected)},expected);
 const img=page.locator('#introFeatureCard img.intro-cookie-screenshot');await img.waitFor({state:'visible'});await img.evaluate(e=>e.decode());await page.evaluate(()=>document.fonts.ready);
 const metrics=await img.evaluate(e=>{const r=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect(),s=getComputedStyle(e);return {src:e.src,width:e.naturalWidth,height:e.naturalHeight,box:[r.width,r.height],inside:r.left>=p.left-1&&r.top>=p.top-1&&r.right<=p.right+1&&r.bottom<=p.bottom+1,fit:s.objectFit,iframe:!!e.parentElement.querySelector('iframe')}});
 const response=await page.request.get(metrics.src);const actual=crypto.createHash('sha256').update(await response.body()).digest('hex');
 if(actual!==hash||!metrics.src.includes(expected)||!metrics.inside||metrics.fit!=='contain'||metrics.iframe)throw Error(JSON.stringify({metrics,actual}));
 console.log(kind,JSON.stringify(metrics),'hash verified');await page.screenshot({path:'screenshots/'+kind+'.png',animations:'disabled'});
}
await browser.close()})().catch(e=>{console.error(e);process.exit(1)});
