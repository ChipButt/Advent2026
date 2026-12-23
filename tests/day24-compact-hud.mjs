import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
await mkdir('hud-artifacts',{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
for(const [width,height] of [[320,568],[390,844],[430,932],[1200,820]]){
 const page=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500,deviceScaleFactor:1});
 // Use actual index and linked CSS/fonts. Suppress all app JavaScript to avoid any backend reads/writes.
 await page.route('**/*.js*',r=>r.abort());await page.route('**/*',r=>r.request().resourceType()==='document'&& !r.request().url().startsWith('http://127.0.0.1:8080/')?r.abort():r.fallback());
 await page.goto('http://127.0.0.1:8080/index.html',{waitUntil:'domcontentloaded'});
 await page.evaluate(async()=>{
  const dia=document.getElementById('raceDialog');dia.dataset.raceGame='christmas-village-hunt';
  dia.style.setProperty('--race-width','1200px');dia.showModal();
  document.getElementById('raceTitle').textContent='Christmas Village Hunt';
  document.getElementById('raceType').textContent='UNLIMITED PRACTICE';
  document.getElementById('raceSettings').hidden=false;
  document.getElementById('raceHudMirror').hidden=false;
  const h=document.getElementById('raceHudMirror');
  for(const [label,value] of [['Time','4:00'],['Sleigh','12/12'],['Carry','12'],['Score','12,345'],['Lives','♥♥♥'],['Cottages','7/7']]){
   const chip=document.createElement('span'),v=document.createElement('strong');v.textContent=value;chip.append(document.createTextNode(label+' '),v);h.append(chip);
  }
  await document.fonts.ready;
 });
 await page.waitForTimeout(400);
 const result=await page.evaluate(()=>{
  const q=s=>document.querySelector(s),rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom,scroll:e.scrollWidth,client:e.clientWidth}};
  const cells=[...document.querySelectorAll('#raceHudMirror>span')].map(rect);
  return {head:rect(q('.race-head')),logo:rect(q('.race-brand')),title:rect(q('#raceTitle')),exit:rect(q('#quitRace')),settings:rect(q('#raceSettings')),stats:rect(q('#raceHudMirror')),cells,values:[...document.querySelectorAll('#raceHudMirror strong')].map(rect),font:getComputedStyle(q('#raceTitle')).fontFamily}
 });
 console.log(width,JSON.stringify(result));
 assert.equal(result.cells.length,6);assert.ok(result.cells.every(c=>Math.abs(c.y-result.cells[0].y)<1),'all six stats on one row');
 assert.ok(result.cells.every(c=>c.scroll<=c.client+1),'no stat content overflow');
 assert.ok(result.title.right<=result.logo.x+1,'title and logo do not overlap');
 assert.ok(result.logo.right<=result.exit.x+1,'logo and Exit do not overlap');
 assert.ok(result.exit.right<=result.settings.x+1,'Exit and Settings do not overlap');
 assert.ok(result.settings.right<=result.head.right,'settings within header');
 assert.ok(result.settings.h>=44&&result.settings.w>=44&&result.exit.h>=44&&result.exit.w>=44,'touch target size');
 assert.ok(result.head.h<125,'compact total dashboard height');
 await page.locator('.race-head').screenshot({path:'hud-artifacts/header-'+width+'.png'});
 // Another game and results use legacy shared header layout, not this patch.
 const legacy=await page.evaluate(()=>{const d=document.getElementById('raceDialog');d.dataset.raceGame='santas-arrow-escape';const h=d.querySelector('.race-head');return {background:getComputedStyle(h).backgroundImage,stats:getComputedStyle(document.getElementById('raceHudMirror')).display};});
 assert.equal(legacy.stats,'flex');assert.ok(!legacy.background.includes('radial-gradient'));
 const results=await page.evaluate(()=>{const d=document.getElementById('raceDialog');d.dataset.raceGame='christmas-village-hunt';d.classList.add('results-active');return getComputedStyle(d.querySelector('.race-head')).backgroundImage;});
 assert.ok(!results.includes('radial-gradient'));
 await page.close();
}
}finally{await browser.close()}
console.log('PASS compact Day24 dashboard and legacy/results scope');
