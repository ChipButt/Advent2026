import {chromium} from 'playwright';
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root=process.cwd(),host='https://advent2026.chipinworks.co.uk';
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.AudioContext=undefined;window.webkitAudioContext=undefined;});
 const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};
 await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==host)return r.abort();const f=path.join(root,u.pathname==='/'?'tests/ceremony/fixture.html':u.pathname.slice(1));if(!f.startsWith(root)||!fs.existsSync(f))return r.fulfill({status:404});return r.fulfill({contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 await page.clock.install();await page.goto(host+'/?preview-ceremony=1');
 await page.clock.fastForward(3500);
 assert.equal(await page.locator('#elfFinaleEntry').isVisible(),false);
 assert.equal(await page.locator('#elfFinale[open]').count(),0);assert.deepEqual(await page.evaluate(()=>fixtureCalls),[]);
 await page.evaluate(()=>window.fixtureClock=Date.parse('2026-12-25T00:29:59Z'));await page.clock.fastForward(3500);
 assert.equal(await page.locator('#elfFinale[open]').count(),0);assert.deepEqual(await page.evaluate(()=>fixtureCalls),[]);
 await page.evaluate(()=>window.fixtureClock=Date.parse('2026-12-25T00:30:00Z'));await page.clock.fastForward(3500);
 await page.locator('#elfFinale[open]').waitFor();assert.equal(await page.locator('#profileView button').count(),0);assert.equal(await page.locator('#standingsView #elfFinaleEntry').count(),1);
 const calls=await page.evaluate(()=>fixtureCalls);assert.ok(calls.includes('rpc/elf_finale_summary'));assert.ok(!calls.includes('rpc/elf_village_directory'));
 await page.locator('.finale-next').click();await page.clock.fastForward(1000);assert.equal(await page.locator('#elfFinale h1').innerText(),'Welcome, competitors!');
 await page.clock.fastForward(96000);await page.locator('#elfFinale[open]').waitFor({state:'hidden'});
 await page.getByRole('button',{name:'Replay The 2026 Elflympics Closing Ceremony',exact:true}).waitFor();assert.equal(await page.locator('#elfFinaleEntry').innerText(),'Replay The 2026 Elflympics Closing Ceremony');
 assert.equal(await page.evaluate(()=>localStorage.getItem('elflympics-final-ceremony-v1:fixture-owner')),'complete');
 assert.equal(await page.evaluate(()=>localStorage.getItem('elflympics-workshop-final-ceremony-v1:fixture-owner')),null);
 assert.deepEqual(errors,[]);console.log('PASS: production cutoff, query cannot activate preview, authoritative summary path, replay and scoped completion.');
}finally{await browser.close()}
