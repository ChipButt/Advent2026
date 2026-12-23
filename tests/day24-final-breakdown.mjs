import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
await mkdir('breakdown-artifacts',{recursive:true});
const src=await readFile('app.js','utf8');
const begin=src.indexOf('function setRaceResultStatus('),end=src.indexOf('// Keep the terminal gameplay view visible',begin);
assert.ok(begin>0&&end>begin);
const code=src.slice(begin,end);
assert.ok(src.includes('Hold Sprint to run faster; release to walk. On desktop, hold Shift.'));
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const day24={day:24,mode:'official',game:{key:'christmas-village-hunt',name:'Christmas Village Hunt',measure:'points'}};
const full={sleighGifts:12,trees:7,gifts:19,carried:0,secondsRemaining:35,lives:3,difficulty:'hard',pickupPoints:190,sleighPoints:240,cottagePoints:350,deliveryTimePoints:1020,allCottagesPoints:100,completionPoints:350,heartPoints:150,baseScore:2400,multiplier:1.3,delivered:true};
const partial={sleighGifts:0,trees:0,gifts:1,carried:1,secondsRemaining:0,lives:0,difficulty:'easy',pickupPoints:10,sleighPoints:0,cottagePoints:0,deliveryTimePoints:0,allCottagesPoints:0,completionPoints:0,heartPoints:0,baseScore:10,multiplier:.8,delivered:false};
try{
 for(const [width,height] of [[320,568],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  await page.route('**/*',route=>{let url=route.request().url();return !url.startsWith('http://127.0.0.1:8080/')||route.request().resourceType()==='script'?route.abort():route.continue()});
  await page.goto('http://127.0.0.1:8080/index.html',{waitUntil:'domcontentloaded'});
  await page.evaluate(code=>{
   const mock=`const $=id=>document.getElementById(id);const workshop=false;
   const clearSharedRaceHeader=()=>{};const setInvadersRaceHeader=()=>{};
   const eventGlyph=()=>'<svg viewBox="0 0 24 24"><path d="M3 10 12 3l9 7v11H3ZM8 21v-8h8v8M12 3v5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
   const recoverPendingScores=async()=>{};const refreshRaceResults=()=>{};`;
   (new Function(mock+code+';window.renderFixture=displayRaceResults;window.setResultFixture=setRaceResultStatus;'))();
   const dialog=document.getElementById('raceDialog');dialog.dataset.raceGame='christmas-village-hunt';dialog.style.setProperty('--race-width','1200px');dialog.showModal();document.getElementById('raceType').textContent='OFFICIAL EVENT';
  },code);
  await page.evaluate(async ({r,details})=>{window.renderFixture(r,3120,details);window.setResultFixture('saved','Official result recorded.');await document.fonts.ready},{r:day24,details:full});
  await page.waitForTimeout(400);
  const snapshot=()=>page.evaluate(()=>{
   const root=document.getElementById('raceResults'),box=document.getElementById('raceResultDetails');
   const rows=[...box.querySelectorAll('dl>div')].map(row=>({label:row.querySelector('dt').textContent,value:row.querySelector('dd').textContent,overlap:row.querySelector('dt').getBoundingClientRect().right>row.querySelector('dd').getBoundingClientRect().left+1&&row.closest('.village-breakdown-points')!==null,scroll:row.scrollWidth,client:row.clientWidth}));
   return {score:document.getElementById('raceResultScore').textContent,title:document.getElementById('raceResultsTitle').textContent,groups:[...box.querySelectorAll('h4')].map(x=>x.textContent),rows,rootScroll:root.scrollWidth,rootClient:root.clientWidth,scrollHeight:root.scrollHeight,clientHeight:root.clientHeight,reportLast:document.getElementById('humbugResultReport')===root.querySelector('.race-results-inner').lastElementChild,button:document.getElementById('quitRace').textContent,board:!document.getElementById('raceResultBoard').hidden};
  });
  const first=await snapshot();console.log(width,'full',JSON.stringify(first));
  assert.equal(first.score,'3,120');assert.equal(first.title,day24.game.name);assert.deepEqual(first.groups,['Village progress','How you earned your points']);assert.equal(first.rows.length,16);
  assert.deepEqual(first.rows.map(x=>x.value),['12 / 12','7 / 7','19 / 19','0','35 s','3','Difficult','190 pts','240 pts','350 pts','1,020 pts','100 pts','350 pts','150 pts','2,400 pts','×1.3']);
  assert.ok(first.rows.every(x=>!x.overlap&&x.scroll<=x.client+1));assert.ok(first.rootScroll<=first.rootClient+1);assert.ok(first.reportLast&&first.button==='Done'&&first.board);
  await page.screenshot({path:'breakdown-artifacts/finale-'+width+'-hero.png'});
  await page.locator('#raceResultStats').screenshot({path:'breakdown-artifacts/finale-'+width+'-ledger.png'});
  await page.evaluate(({r,details})=>window.renderFixture({...r,mode:'practice'},8,details),{r:day24,details:partial});
  const second=await snapshot();console.log(width,'partial',JSON.stringify(second));
  assert.equal(second.score,'8');assert.equal(second.rows.length,16);assert.ok(second.rows.some(x=>x.label==='Remaining hearts bonus'&&x.value==='0 pts'));assert.ok(second.rows.every(x=>!x.overlap&&x.scroll<=x.client+1));
  await page.evaluate(({r})=>window.renderFixture({...r,mode:'practice'},0,{}),{r:day24});
  assert.equal(await page.locator('#raceResultStats').evaluate(el=>el.hidden),true);
  await page.evaluate(()=>window.renderFixture({day:1,mode:'practice',game:{key:'fourfold',name:'Fourfold',measure:'points'}},123,{groups:4,seals:8,mistakes:0,elapsed:10}));
  const legacy=await page.evaluate(()=>{const root=document.getElementById('raceResults'),box=document.getElementById('raceResultDetails');return {game:root.dataset.game,rows:[...box.children].map(x=>[x.querySelector('small')?.textContent,x.querySelector('strong')?.textContent]),reportFirst:document.getElementById('humbugResultReport')===root.querySelector('.race-results-inner').firstElementChild,grid:getComputedStyle(box).gridTemplateColumns,status:document.getElementById('raceResultNotice').textContent}});
  assert.equal(legacy.game,'fourfold');assert.deepEqual(legacy.rows,[['Groups found','4 / 4'],['Tiles unlocked','8'],['Mistakes','0'],['Completion time','10 s']]);assert.ok(legacy.reportFirst);assert.ok(legacy.grid.includes(' '));assert.equal(legacy.status,'Practice · not ranked');
  await page.close();
 }
}finally{await browser.close()}
console.log('PASS Day 24 full/partial/empty result, exact score and row values, mobile CSS, non-Day24 rendering/ordering.');
