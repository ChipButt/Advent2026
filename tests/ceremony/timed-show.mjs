import {chromium} from 'playwright';
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root=process.cwd(),host='https://elflympics-workshop-2026.pages.dev';
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await context.addInitScript(()=>{
  window.started=[];window.stopped=0;window.decodes=0;window.gainEvents=[];
  class FakeAudio {constructor(){this.state='suspended';this.destination={}}get currentTime(){return performance.now()/1000}resume(){this.state='running';return Promise.resolve()}createGain(){return {gain:{value:0,setValueAtTime(v,t){this.value=v;window.gainEvents.push({kind:'set',v,t})},cancelScheduledValues(t){window.gainEvents.push({kind:'cancel',t})},linearRampToValueAtTime(v,t){window.gainEvents.push({kind:'ramp',v,t})}},connect(){}}}createStereoPanner(){return {pan:{value:0},connect(){}}}createBufferSource(){return {playbackRate:{value:1},connect(){},start(t=0,offset=0){window.started.push({offset,time:performance.now(),loop:this.loop||false,duration:this.buffer?.duration})},stop(){window.stopped++}}}decodeAudioData(b){window.decodes++;return Promise.resolve({duration:b.byteLength>200000?89.2:2})}}
  window.AudioContext=FakeAudio;window.webkitAudioContext=FakeAudio;
 });
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp3':'audio/mpeg','.m4a':'audio/mp4','.svg':'image/svg+xml'};
 await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==host)return r.abort();const f=path.join(root,u.pathname==='/'?'tests/ceremony/fixture.html':u.pathname.slice(1));if(!f.startsWith(root)||!fs.existsSync(f))return r.fulfill({status:404});return r.fulfill({status:200,contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 await page.clock.install();await page.goto(host+'/');await page.locator('#elfFinaleProfileEntry').click();await page.locator('.finale-next').waitFor();assert.equal(await page.locator('.finale-next').innerText(),'Begin ceremony');
 assert.equal(await page.locator('.finale-back').isVisible(),false);await page.locator('.finale-next').click();await page.locator('.finale-show-action').waitFor();
 assert.equal(await page.locator('.finale-next').isVisible(),false);
 assert.equal(await page.locator('.finale-back').isVisible(),false);
 assert.ok(await page.evaluate(()=>window.decodes)>=6);
 const current=()=>page.locator('#elfFinale h1').innerText();
 const step=async n=>{await page.clock.fastForward(n);};
 await step(600);assert.equal(await current(),'Welcome, competitors!');
 assert.equal(await page.locator('.finale-preview').count(),0);
 assert.ok(await page.locator('.finale-counter').isVisible());
 assert.ok(await page.evaluate(()=>window.gainEvents.some(e=>e.kind==='ramp'&&e.v===0)));
 // All medals receive a long readable hold, not a few-second flash.
 await step(4500);assert.equal(await current(),'Bronze Medal');assert.equal(await page.locator('.finale-controls.is-hidden').count(),1);
 await step(6000);assert.equal(await current(),'Bronze Medal');
 await page.locator('.finale-main').tap({position:{x:8,y:8}});assert.equal(await page.locator('.finale-controls.is-hidden').count(),0);await page.locator('.finale-show-action').click();const s=await page.evaluate(()=>window.started.length);
 await step(3200);assert.equal(await current(),'Bronze Medal');assert.equal(await page.evaluate(()=>window.started.length),s);assert.equal(await page.locator('.finale-controls.is-hidden').count(),0,'paused controls stay visible');
 await page.locator('.finale-show-action').click();assert.ok(await page.evaluate(()=>window.started.at(-1).offset)>10);
 await step(2700);assert.equal(await current(),'Silver Medal');
 await step(6800);assert.equal(await current(),'Silver Medal');
 await step(2800);assert.equal(await current(),'Gold Medal');
 await step(7500);assert.equal(await current(),'Gold Medal');
 await step(2600);assert.equal(await current(),'Dedicated Competitor');
 await step(5600);assert.equal(await current(),'Spirit of Christmas');
 await step(5600);assert.equal(await current(),'Snowball Champion');
 await step(5600);assert.equal(await current(),'Personal Awards Champion');
 await step(5600);assert.equal(await current(),'Fixture owner');
 await step(6600);await page.locator('.finale-main.is-fireworks').waitFor();
 const layer=page.locator('.finale-fireworks');assert.equal(await layer.getAttribute('data-icon-group'),'1');
 // Six groups display via clock and no textual event or skip control.
 for(let i=1;i<=6;i++){if(i>1)await step(2542);assert.equal(await layer.getAttribute('data-icon-group'),String(i));assert.equal(await page.locator('.finale-announcement').isVisible(),false);}
 await step(3100);assert.equal(await current(),'Merry Christmas!');
 await step(6800);assert.equal(await page.locator('.finale-main.is-signature').count(),1);
 await step(1600);assert.equal(await layer.getAttribute('data-word'),'Elflympics');console.log('TITLE_SCREENSHOT:'+ (await page.screenshot({type:'jpeg',quality:58})).toString('base64'));
 await step(1500);assert.equal(await page.locator('.finale-ending.to-black').count(),1);const opacity=Number(await page.locator('.finale-ending').evaluate(el=>getComputedStyle(el).opacity));assert.ok(opacity>0&&opacity<1,'black fade is gradual');
 await step(2900);assert.equal(await page.locator('.finale-ending.show-title').count(),1);assert.equal(await page.locator('.finale-ending').evaluate(el=>getComputedStyle(el).opacity),'1');
 await step(3900);assert.equal(await page.locator('.finale-ending.show-title').count(),0);
 await step(3000);await page.locator('#elfFinale[open]').waitFor({state:'hidden'});
 assert.equal(await page.locator('#elfFinaleProfileEntry').innerText(),'Replay The 2026 Elflympics Closing Ceremony');await page.locator('#elfFinaleProfileEntry').click();await page.locator('.finale-next').click();await step(500);assert.equal(await current(),'Welcome, competitors!');assert.equal(await page.locator('.finale-ending').evaluate(el=>getComputedStyle(el).opacity),'0');assert.ok(await page.evaluate(()=>window.started.at(-1).offset<1));
 // A real touch on the timeline rewinds and restarts the soundtrack at the same offset.
 await step(17500);assert.equal(await current(),'Silver Medal');await page.locator('.finale-main').tap({position:{x:8,y:8}});
 const slider=page.locator('.finale-scrub'),box=await slider.boundingBox();
 await slider.tap({position:{x:8+(box.width-16)*8/96.1,y:box.height/2}});await step(250);
 assert.equal(await current(),'Bronze Medal');assert.ok(await page.evaluate(()=>window.started.at(-1).offset>6&&window.started.at(-1).offset<10));
 // A tap far ahead cannot skip unwatched awards. Paused scrubbing stays paused.
 await page.locator('.finale-show-action').click();const starts=await page.evaluate(()=>window.started.length);
 await slider.tap({position:{x:box.width-3,y:box.height/2}});assert.equal(await current(),'Silver Medal');
 assert.ok(Number(await slider.inputValue())<20);await step(3300);assert.equal(await page.evaluate(()=>window.started.length),starts);
 assert.equal(await page.locator('.finale-show-action').innerText(),'Play');
 // Keyboard rewind to the start while paused.
 await slider.focus();await slider.press('Home');assert.equal(await current(),'Welcome, competitors!');assert.equal(Number(await slider.inputValue()),0);
 await page.locator('.finale-show-action').click();await step(650);assert.ok(await page.evaluate(()=>window.started.at(-1).offset<.1));
 // Seek backward in the fireworks and verify the corresponding group is rebuilt.
 await step(69000);await page.locator('.finale-main').tap({position:{x:8,y:8}});assert.equal(await layer.getAttribute('data-icon-group'),'4');
 await slider.tap({position:{x:8+(box.width-16)*65/96.1,y:box.height/2}});await step(200);assert.equal(await layer.getAttribute('data-icon-group'),'2');
 // Returning across the black fade resets it and restarts music without a stale overlay.
 await step(23000);assert.equal(await page.locator('.finale-ending.to-black').count(),1);
 await page.locator('.finale-ending').tap({position:{x:8,y:8}});
 await slider.tap({position:{x:8+(box.width-16)*8/96.1,y:box.height/2}});await step(250);
 assert.equal(await current(),'Bronze Medal');assert.equal(await page.locator('.finale-ending').evaluate(el=>getComputedStyle(el).opacity),'0');
 await page.locator('.finale-close').click();
 // Final standings cup sits opposite the existing companion, in front of the elf.
 await page.evaluate(()=>{const host=document.createElement('section');host.id='fixture-final-podium';host.className='elf-podium';document.body.append(host);ElfPodium.render(host,[{player_id:'winner',position:1,display_name:'Winner',events_finished:24,total_points:2500,avatar_config:{hat:3}}],false,()=>[],()=>({species:'husky',name:'Pet'}),true);});
 const geometry=await page.locator('#fixture-final-podium .elf-podium-figure').evaluate(f=>{const r=f.getBoundingClientRect(),pet=f.querySelector('.elf-podium-companion'),t=f.querySelector('.elf-final-trophy'),elf=f.querySelector('.podium-elf-svg'),x=e=>{const b=e.getBoundingClientRect();return (b.left+b.width/2-r.left)/r.width};return {pet:x(pet),trophy:x(t),trophyLayer:+getComputedStyle(t).zIndex,elfLayer:+getComputedStyle(elf).zIndex,elfWidth:elf.getBoundingClientRect().width/r.width};});
 assert.ok(Math.abs(geometry.pet+geometry.trophy-1)<.04,JSON.stringify(geometry));assert.ok(geometry.trophyLayer>geometry.elfLayer);assert.ok(geometry.elfWidth>.95);
 assert.deepEqual(errors,[]);
 console.log('PASS: timed ceremony, tap-to-reveal, auto-hide, pause, touch rewind, watched-only seeking, keyboard rewind, resynced audio and fireworks, black reset, replay, trophies, no page errors.');
 await context.close();
}finally{await browser.close()}
