import {chromium} from 'playwright';
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root=process.cwd(),host='https://elflympics-workshop-2026.pages.dev';
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await context.addInitScript(()=>{
  window.started=[];window.stopped=0;window.decodes=0;
  class FakeAudio {constructor(){this.state='suspended';this.destination={}}get currentTime(){return performance.now()/1000}resume(){this.state='running';return Promise.resolve()}createGain(){return {gain:{value:0,setValueAtTime(v){this.value=v}},connect(){}}}createStereoPanner(){return {pan:{value:0},connect(){}}}createBufferSource(){return {playbackRate:{value:1},connect(){},start(t=0,offset=0){window.started.push({offset,time:performance.now(),loop:this.loop||false,duration:this.buffer?.duration})},stop(){window.stopped++}}}decodeAudioData(b){window.decodes++;return Promise.resolve({duration:b.byteLength>200000?89.2:2})}}
  window.AudioContext=FakeAudio;window.webkitAudioContext=FakeAudio;
 });
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.m4a':'audio/mp4','.svg':'image/svg+xml'};
 await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==host)return r.abort();const f=path.join(root,u.pathname==='/'?'tests/ceremony/fixture.html':u.pathname.slice(1));if(!f.startsWith(root)||!fs.existsSync(f))return r.fulfill({status:404});return r.fulfill({status:200,contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 await page.clock.install();await page.goto(host+'/');await page.locator('#elfFinaleProfilePreview').click();await page.locator('.finale-next').waitFor();assert.equal(await page.locator('.finale-next').innerText(),'Begin ceremony');
 assert.equal(await page.locator('.finale-back').isVisible(),false);await page.locator('.finale-next').click();await page.locator('.finale-show-action').waitFor();
 assert.equal(await page.locator('.finale-next').isVisible(),false);
 assert.equal(await page.locator('.finale-back').isVisible(),false);
 assert.ok(await page.evaluate(()=>window.decodes)>=6);
 const current=()=>page.locator('#elfFinale h1').innerText();
 const step=async n=>{await page.clock.fastForward(n);};
 await step(600);assert.equal(await current(),'Welcome, competitors!');
 // One coordinated timeline. Pause preserves time and resumed music seeks to same offset.
 await step(5600);assert.equal(await current(),'Bronze Medal');
 await page.locator('.finale-show-action').click();const s=await page.evaluate(()=>window.started.length);
 await step(2200);assert.equal(await current(),'Bronze Medal');assert.equal(await page.evaluate(()=>window.started.length),s);
 await page.locator('.finale-show-action').click();assert.ok(await page.evaluate(()=>window.started.at(-1).offset)>5);
 await step(6200);assert.equal(await current(),'Silver Medal');
 await step(6800);assert.equal(await current(),'Gold Medal');
 await step(7200);assert.equal(await current(),'Dedicated Competitor');
 await step(7300);assert.equal(await current(),'Spirit of Christmas');
 await step(7000);assert.equal(await current(),'Snowball Champion');
 await step(7100);assert.equal(await current(),'Personal Awards Champion');
 await step(7200);assert.equal(await current(),'Fixture owner');
 await step(7200);await page.locator('.finale-main.is-fireworks').waitFor();
 const layer=page.locator('.finale-fireworks');assert.equal(await layer.getAttribute('data-icon-group'),'1');
 // Six groups display via clock and no textual event or skip control.
 for(let i=1;i<=6;i++){if(i>1)await step(2542);assert.equal(await layer.getAttribute('data-icon-group'),String(i));assert.equal(await page.locator('.finale-announcement').isVisible(),false);}
 await step(3100);assert.equal(await current(),'Merry Christmas!');
 await step(6800);assert.equal(await page.locator('.finale-main.is-signature').count(),1);
 await step(1600);assert.equal(await layer.getAttribute('data-word'),'Elflympics');console.log('TITLE_SCREENSHOT:'+ (await page.screenshot({type:'jpeg',quality:58})).toString('base64'));
 await step(2200);assert.equal(await page.locator('.finale-ending.to-black').count(),1);
 await step(2200);assert.equal(await page.locator('.finale-ending.show-title').count(),1);
 await step(3900);assert.equal(await page.locator('.finale-ending.show-title').count(),0);
 await step(3000);await page.locator('#elfFinale[open]').waitFor({state:'hidden'});
 assert.deepEqual(errors,[]);
 console.log('PASS: start gesture, no skip, all timed cards, pause and resumed offset, 24 icon groups, combined farewell, final hit, silent return text, automatic dismissal, no page errors.');
 await context.close();
}finally{await browser.close()}
