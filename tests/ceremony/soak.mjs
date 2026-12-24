import {chromium} from 'playwright';
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root=process.cwd(),host='https://elflympics-workshop-2026.pages.dev';
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
const errors=[];let crashed=false;
try{
 const context=await browser.newContext({viewport:{width:390,height:744},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));page.on('crash',()=>{crashed=true});
 const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.mp3':'audio/mpeg','.m4a':'audio/mp4','.png':'image/png','.svg':'image/svg+xml','.avif':'image/avif','.webp':'image/webp'};
 await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==host)return r.abort();const f=path.join(root,u.pathname==='/'?'tests/ceremony/fixture.html':u.pathname.slice(1));if(!f.startsWith(root)||!fs.existsSync(f))return r.fulfill({status:404});const body=u.pathname==='/'?fs.readFileSync(f,'utf8').replace('Array.from({length:22}','Array.from({length:60}'):fs.readFileSync(f);return r.fulfill({status:200,contentType:mime[path.extname(f)]||'application/octet-stream',body})});
 await context.addInitScript(()=>{window.decodedAudio=[];const C=window.AudioContext||window.webkitAudioContext;if(C){const original=C.prototype.decodeAudioData;C.prototype.decodeAudioData=function(...args){return original.apply(this,args).then(b=>{window.decodedAudio.push(b.duration);return b})}}});
 const cdp=await context.newCDPSession(page);await cdp.send('Performance.enable');await cdp.send('Emulation.setCPUThrottlingRate',{rate:2});
 await page.goto(host+'/');await page.locator('#elfFinaleEntry').click();await page.locator('.finale-next').click();await page.locator('.finale-show-action').waitFor();const start=Date.now(),samples=[];let last=0;
 while(Date.now()-start<130000){
  await page.waitForTimeout(2200);assert.equal(crashed,false,'renderer must not crash');
  const state=await page.evaluate(()=>({open:document.querySelector('#elfFinale').open,t:Number(document.querySelector('.finale-scrub').value),crowd:document.querySelectorAll('.crowd-elf').length,active:document.documentElement.classList.contains('elf-finale-exclusive'),decoded:window.decodedAudio,done:localStorage.getItem('elflympics-workshop-final-ceremony-v1:fixture-owner')==='complete',view:state.view}));
  const metrics=(await cdp.send('Performance.getMetrics')).metrics;const heap=metrics.find(m=>m.name==='JSHeapUsedSize')?.value,nodes=metrics.find(m=>m.name==='Nodes')?.value;
  if(!state.open){assert.ok(state.done&&Date.now()-start>103000,'ceremony closed prematurely: '+JSON.stringify(state));assert.equal(state.view,'standings');assert.equal(state.active,false);break;}
  assert.ok(state.t>=last-.05,'timeline went backward');last=state.t;samples.push({at:Date.now()-start,t:state.t,crowd:state.crowd,active:state.active,heap,nodes,decoded:state.decoded});
 }
 assert.ok(samples.length>=35,'insufficient sustained playback');assert.equal(crashed,false);assert.deepEqual(errors,[]);assert.equal(await page.locator('#elfFinale[open]').count(),0,'must finish without user intervention');
 console.log('SOAK_RESULTS '+JSON.stringify({samples:samples.length,crowdMax:Math.max(...samples.map(x=>x.crowd)),heapMax:Math.max(...samples.map(x=>x.heap||0)),nodesMax:Math.max(...samples.map(x=>x.nodes||0)),last:samples.at(-1),elapsed:Date.now()-start,realAudioDecoded:samples.at(-1)?.decoded}));
 console.log('PASS: sustained 60-elf mobile ceremony at DPR 3 and simulated 2x CPU slowdown; no page crash, premature close or page error, returned to Standings.');
 await context.close();
}finally{await browser.close()}
