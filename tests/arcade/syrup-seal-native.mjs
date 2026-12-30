import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {chromium} from 'playwright';
import {syrupBoardProof} from './syrup-endurance-test-routes.mjs';
const root=process.cwd();
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--mute-audio','--no-sandbox']});
try {
 for(const [w,h,motion] of [[390,844,'no-preference'],[320,568,'reduce'],[844,390,'no-preference']]){
  const page=await browser.newPage({viewport:{width:w,height:h},reducedMotion:motion});
  const failures=[];page.on('pageerror',e=>failures.push(String(e)));
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(url.origin!=='https://syrup-candidate.invalid')return route.abort();
   const file=path.join(root,decodeURIComponent(url.pathname));
   if(!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:'Missing'});
   const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.ogg':'audio/ogg','.wav':'audio/wav'};
   return route.fulfill({body:fs.readFileSync(file),contentType:mime[path.extname(file)]||'application/octet-stream'});
  });
  await page.goto('https://syrup-candidate.invalid/games/arcade-ranked-syrup-sort/index.html');
  await page.locator('.bottle').first().waitFor();
  assert.equal(await page.locator('#symbols').count(),0);
  assert.equal(await page.locator('.seal-cork').count(),0);
  let first;
  for(const [a,b] of syrupBoardProof(0,1)){
   const before=await page.locator('#pours').textContent();
   const count=await page.locator('.bottle.sealed').count();
   await page.locator('.bottle[data-index="'+a+'"]').click();
   await page.locator('.bottle[data-index="'+b+'"]').click();
   await page.waitForFunction(prev=>document.querySelector('#pours').textContent!==prev,before);
   const next=await page.locator('.bottle.sealed').count();
   if(next>count){first=b;break;}
  }
  assert.notEqual(first,undefined);
  const sealed=page.locator('.bottle[data-index="'+first+'"]');
  assert.equal(await sealed.locator('.seal-cork').count(),1);
  assert.equal(await sealed.locator('.seal-star').count(),8);
  const geometry=await sealed.evaluate(e=>{const cork=e.querySelector('.seal-cork'),box=cork.getBoundingClientRect(),b=e.getBoundingClientRect();return{center:Math.abs((box.x+box.width/2)-(b.x+b.width/2)),animation:getComputedStyle(cork).animationName,starAnimation:getComputedStyle(e.querySelector('.seal-star')).animationName}});
  assert.ok(geometry.center<=1.1,JSON.stringify(geometry));
  assert.equal(geometry.animation,motion==='reduce'?'none':'syrup-cork-seat');
  assert.equal(geometry.starAnimation,motion==='reduce'?'syrup-seal-reduced':'syrup-seal-star');
  await page.waitForTimeout(850);
  assert.equal(await sealed.locator('.seal-cork').count(),1);
  assert.equal(await sealed.locator('.seal-star').first().evaluate(e=>Number(getComputedStyle(e).opacity)),0);
  await page.locator('#undo').click();
  await page.waitForFunction(i=>!document.querySelector('.bottle[data-index="'+i+'"]').classList.contains('sealed'),first);
  assert.equal(await sealed.locator('.seal-cork').count(),0);
  assert.equal(await sealed.locator('.seal-star').count(),0);
  assert.deepEqual(failures,[]);
  console.log('SYRUP_SEAL_PASS',w,h,motion,JSON.stringify(geometry));
  await page.close();
 }
}finally{await browser.close()}
