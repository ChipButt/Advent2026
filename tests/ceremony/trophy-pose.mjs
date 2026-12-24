import {chromium} from 'playwright';
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root=process.cwd(),host='https://elflympics-workshop-2026.pages.dev';
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
try{
 for(const [w,h] of [[320,568],[390,844],[1280,900]]){
 const context=await browser.newContext({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600});
 await context.addInitScript(()=>{
  window.started=[];window.stopped=0;window.decodes=0;window.fireworkPaints=0;const originalClear=CanvasRenderingContext2D.prototype.clearRect;CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.closest?.('#elfFinale .finale-fireworks'))window.fireworkPaints++;return originalClear.apply(this,args)};window.gainEvents=[];
  class FakeAudio {constructor(){this.state='suspended';this.destination={}}get currentTime(){return performance.now()/1000}resume(){this.state='running';return Promise.resolve()}createGain(){return {gain:{value:0,setValueAtTime(v,t){this.value=v;window.gainEvents.push({kind:'set',v,t})},cancelScheduledValues(t){window.gainEvents.push({kind:'cancel',t})},linearRampToValueAtTime(v,t){window.gainEvents.push({kind:'ramp',v,t})}},connect(){}}}createStereoPanner(){return {pan:{value:0},connect(){}}}createBufferSource(){return {playbackRate:{value:1},connect(){},start(t=0,offset=0){window.started.push({offset,time:performance.now(),loop:this.loop||false,duration:this.buffer?.duration})},stop(){window.stopped++}}}decodeAudioData(b){window.decodes++;return Promise.resolve({duration:b.byteLength>200000?89.2:2})}}
  window.AudioContext=FakeAudio;window.webkitAudioContext=FakeAudio;
 });
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.m4a':'audio/mp4','.svg':'image/svg+xml'};
 await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==host)return r.abort();const f=path.join(root,u.pathname==='/'?'tests/ceremony/fixture.html':u.pathname.slice(1));if(!f.startsWith(root)||!fs.existsSync(f))return r.fulfill({status:404});return r.fulfill({status:200,contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 await page.clock.install();await page.goto(host+'/');assert.equal(await page.locator('#profileView button').count(),0);assert.equal(await page.locator('#standingsView #elfFinaleEntry').count(),1);await page.locator('#elfFinaleEntry').click();await page.locator('.finale-next').waitFor();assert.equal(await page.locator('.finale-next').innerText(),'Begin ceremony');
 assert.equal(await page.locator('.finale-back').isVisible(),false);
 await page.locator('.finale-next').click();await page.locator('.finale-show-action').waitFor();const slider=page.locator('.finale-scrub');
 const step=async ms=>{await page.clock.fastForward(ms)},at=async sec=>step(Math.max(0,Math.round((sec-Number(await slider.inputValue()))*1000)));
 const rig=rank=>page.locator('.elf-ceremony-rig[data-ceremony-rank="'+rank+'"]');
 const pose=async rank=>rig(rank).evaluate(r=>({active:getComputedStyle(r).display!=='none',cup:r.querySelector('[data-ceremony-cup]').getAttribute('transform'),opacity:getComputedStyle(r.querySelector('[data-ceremony-trophy]')).opacity,grips:[...r.querySelectorAll('[data-ceremony-grip]')].map(g=>g.parentElement.hasAttribute('data-ceremony-cup')),arms:[...r.querySelectorAll('[data-arm-shape]')].map(a=>a.getAttribute('d')),svg:r.closest('svg').dataset.ceremonyAward}));
 const snap=async(label)=>{const b=await page.screenshot({type:'jpeg',quality:65,animations:'disabled'});for(let i=0,s=b.toString('base64');i<s.length;i+=2000)console.log('TROPHY_PROOF:'+label+'-'+w+':'+s.slice(i,i+2000));};
 // Detect arrival in original timed sequence before the award is revealed.
 for(let i=0;i<52&&await rig(3).count()===0;i++)await step(100);
 assert.equal(await rig(3).count(),1);let arrival=await pose(3);assert.equal(arrival.active,false);await snap('arrival');
 await step(1500);let bronze=await pose(3);assert.ok(bronze.active&&bronze.grips.every(Boolean)&&bronze.arms.every(a=>a?.startsWith('M')));assert.equal(bronze.svg,'awarded');await snap('bronze');
 await at(13.2);let silver=await pose(2);assert.ok(silver.active&&silver.grips.every(Boolean));await step(350);assert.notEqual((await pose(2)).cup,silver.cup,'silver side-to-side');await snap('silver');
 await at(23.15);assert.equal(await page.locator('#elfFinale h1').innerText(),'Gold Medal');let gold=await pose(1);assert.ok(gold.active&&gold.grips.every(Boolean));const y=Number(gold.cup.match(/translate\([^ ]+ ([^)]+)\)/)[1]);assert.ok(y<115,'gold overhead '+gold.cup);assert.ok(Number((await pose(2)).cup.match(/translate\([^ ]+ ([^)]+)\)/)[1])>280);assert.ok(Number((await pose(3)).cup.match(/translate\([^ ]+ ([^)]+)\)/)[1])>280);await snap('gold');
 // Freeze at the real pause, then rewind using native keyboard slider input.
 await page.locator('.finale-main').click({position:{x:8,y:8}});await page.locator('.finale-show-action').click();gold=await pose(1);await step(2000);assert.equal((await pose(1)).cup,gold.cup,'trophy motion pauses with music');await slider.focus();await slider.press('Home');assert.equal(await rig(1).count(),0);assert.equal(await page.locator('#elfFinale h1').innerText(),'Welcome, competitors!');await slider.evaluate(e=>{e.value='8';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});assert.equal(await rig(3).count(),1);assert.ok((await pose(3)).active,'rewind to awarded pose');await snap('scrub');
 assert.deepEqual(errors,[]);await context.close();console.log('PASS trophy ceremony '+w+'×'+h+' arrival, both hands fixed to cup, chest wave, gold overhead, pause + scrub');
 }
}finally{await browser.close()}