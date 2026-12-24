import {chromium} from 'playwright';
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root=process.cwd(),host='https://elflympics-workshop-2026.pages.dev';
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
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
 const geometryOf=()=>page.evaluate(()=>['.finale-main','.finale-arena','.finale-crowd-scroll','.finale-controls'].map(sel=>{const r=document.querySelector(sel).getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height}}));
 const opening=await geometryOf();await page.locator('.finale-next').click();await page.locator('.finale-show-action').waitFor();
 assert.equal(await page.locator('.finale-next').isVisible(),false);
 assert.equal(await page.locator('.finale-back').isVisible(),false);
 assert.ok(await page.evaluate(()=>window.decodes)>=6);
 const current=()=>page.locator('#elfFinale h1').innerText();
 const slider=page.locator('.finale-scrub'),step=async n=>{await page.clock.fastForward(n);};
 const at=async t=>step(Math.max(0,Math.round((t-Number(await slider.inputValue()))*1000)));
 const tapTime=async t=>{const box=await slider.boundingBox(),max=Number(await slider.getAttribute('max'));await slider.tap({position:{x:8+(box.width-16)*t/max,y:box.height/2}})};
 await step(600);assert.deepEqual(await geometryOf(),opening,'Begin must not resize arena or crowd');assert.equal(await current(),'Welcome, competitors!');assert.equal(await page.locator('.finale-main.is-sky-copy').count(),1);
 const sky=await page.locator('.finale-announcement').evaluate(e=>({position:getComputedStyle(e).position,bg:getComputedStyle(e).backgroundColor}));assert.equal(sky.position,'absolute');assert.equal(sky.bg,'rgba(0, 0, 0, 0)');
 assert.equal(await page.locator('.finale-preview').count(),0);
 assert.ok(await page.locator('.finale-counter').isVisible());
 assert.ok(await page.evaluate(()=>window.gainEvents.some(e=>e.kind==='ramp'&&e.v===0)));
 await at(5);assert.deepEqual(await geometryOf(),opening,'Hidden controls must reserve the same footprint');assert.equal(await current(),'Bronze Medal');assert.equal(await page.locator('.finale-controls.is-hidden').count(),1);assert.equal(await page.locator('.finale-main.is-sky-copy').count(),1);
 await at(9.9);assert.equal(await current(),'Bronze Medal');
 await page.locator('.finale-main').tap({position:{x:8,y:8}});assert.equal(await page.locator('.finale-controls.is-hidden').count(),0);assert.deepEqual(await geometryOf(),opening,'Revealed controls must not cover the crowd');await page.locator('.finale-show-action').click();const s=await page.evaluate(()=>window.started.length);
 await step(3200);assert.equal(await current(),'Bronze Medal');assert.equal(await page.evaluate(()=>window.started.length),s);assert.equal(await page.locator('.finale-controls.is-hidden').count(),0);
 await page.locator('.finale-show-action').click();assert.ok(await page.evaluate(()=>window.started.at(-1).offset)>9);
 await at(13);assert.equal(await current(),'Silver Medal');
 await at(16.5);assert.equal(await current(),'Silver Medal');
 await at(17.45);assert.equal(await current(),'Gold Medal');assert.equal(await page.locator('.finale-fireworks').getAttribute('data-state'),'celebration');assert.ok(Number(await page.locator('.finale-fireworks').getAttribute('data-celebration-cues'))>=3);await at(18.1);assert.ok(Number(await page.locator('.finale-fireworks').getAttribute('data-celebration-sparks'))>0);console.log('GOLD_VOLLEY_SCREENSHOT:'+(await page.screenshot({type:'jpeg',quality:60})).toString('base64'));await at(21.4);assert.equal(await current(),'Gold Medal');
 await at(23.1);assert.equal(await current(),'Gold Medal');console.log('MEDAL_SCREENSHOT:'+(await page.screenshot({type:'jpeg',quality:55})).toString('base64'));
 await at(24.4);assert.equal(await current(),'Dedicated Competitor');assert.equal(await page.locator('.finale-fireworks').getAttribute('data-state'),'celebration');assert.ok(Number(await page.locator('.finale-fireworks').getAttribute('data-celebration-cues'))>4);await at(28.7);assert.equal(await current(),'Dedicated Competitor');
 await at(30);assert.equal(await current(),'Spirit of Christmas');await at(30.8);
 const skyProof=await page.evaluate(()=>{const card=document.querySelector('.finale-card').getBoundingClientRect(),arena=document.querySelector('.finale-arena').getBoundingClientRect(),canvas=document.querySelector('.finale-fireworks canvas');const gap=card.top-arena.top,scale=canvas.height/arena.height;const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,Math.max(1,Math.floor(gap*scale))).data;let bright=0;for(let p=3;p<pixels.length;p+=4)if(pixels[p]>12)bright++;return {gap,bright,background:getComputedStyle(document.querySelector('.finale-announcement')).backgroundImage}});assert.ok(skyProof.gap>55&&skyProof.bright>20,JSON.stringify(skyProof));console.log('AWARD_SKY_SCREENSHOT:'+(await page.screenshot({type:'jpeg',quality:55})).toString('base64'));await at(34.3);assert.equal(await current(),'Spirit of Christmas');
 await at(35.6);assert.equal(await current(),'Snowball Champion');
 await at(41.2);assert.equal(await current(),'Personal Awards Champion');
 await at(46.8);assert.equal(await current(),'Fixture owner');const burstKinds=(await page.locator('.finale-fireworks').getAttribute('data-celebration-kinds')).split(',');assert.ok(burstKinds.length>=8,'distinct regular firework effects: '+burstKinds.join(','));assert.ok(Number(await page.locator('.finale-fireworks').getAttribute('data-celebration-sparks'))<=950);console.log('VARIED_DISPLAY_SCREENSHOT:'+(await page.screenshot({type:'jpeg',quality:60})).toString('base64'));await at(51.8);assert.equal(await current(),'Fixture owner');assert.equal(await page.locator('.finale-fireworks').getAttribute('data-state'),'celebration');
 const layer=page.locator('.finale-fireworks');
 // Every event has its own outline, alternate sides and never display event labels.
 await at(52.72108+.13);assert.equal(await layer.getAttribute('data-state'),'events');assert.equal(await layer.getAttribute('data-celebration-cues'),null);assert.equal(await layer.getAttribute('data-active-rockets'),'1');
 for(let i=0;i<24;i++){await at(52.72108+i*1.0168+.55);assert.equal(await layer.getAttribute('data-icon-index'),String(i+1));assert.equal(await layer.getAttribute('data-icon-side'),i%2?'right':'left');assert.equal(await layer.getAttribute('data-atlas-ready'),'true');assert.equal(await layer.getAttribute('data-active-rockets'),'0');assert.ok(Number(await layer.getAttribute('data-fallout-count'))>0);assert.equal(await page.locator('.finale-announcement').isVisible(),false);if(i===0){console.log('EVENT_SCREENSHOT:'+(await page.screenshot({type:'jpeg',quality:55})).toString('base64'));await at(52.72108+1.0168+.13);assert.equal(await layer.getAttribute('data-active-rockets'),'1');assert.ok(Number(await layer.getAttribute('data-fallout-count'))>0,'fallout persists as next single rocket rises');console.log('FALLOUT_SCREENSHOT:'+(await page.screenshot({type:'jpeg',quality:55})).toString('base64'));}}
 await at(78.5);assert.equal(await current(),'Merry Christmas!');
 await at(84.8);assert.equal(await page.locator('.finale-main.is-signature').count(),1);
 await at(86.4);assert.equal(await layer.getAttribute('data-word'),'Elflympics');console.log('TITLE_SCREENSHOT:'+ (await page.screenshot({type:'jpeg',quality:58})).toString('base64'));
 await at(88.3);assert.equal(await page.locator('.finale-ending.to-black').count(),1);const opacity=Number(await page.locator('.finale-ending').evaluate(el=>getComputedStyle(el).opacity));assert.ok(opacity>0&&opacity<1,'black fade is gradual');
 await at(90.6);assert.equal(await page.locator('.finale-ending.show-title').count(),1);assert.equal(await page.locator('.finale-ending').evaluate(el=>getComputedStyle(el).opacity),'1');
 await at(94.1);assert.equal(await page.locator('.finale-ending.show-title').count(),0);
 const audioStarts=await page.evaluate(()=>window.started.length);
 await at(96.2);assert.equal(await page.locator('.finale-ending span').innerText(),'but for now...');
 await at(98.65);assert.equal(await page.locator('.finale-ending.show-title').count(),0);
 await at(100.5);assert.equal(await page.locator('.finale-ending span').innerText(),'the village shall begin to return to being...');
 await at(103.15);assert.equal(await page.locator('.finale-ending.show-title').count(),0);
 await at(104.6);const reveal=page.locator('.finale-rebrand-logo');assert.equal(await reveal.isVisible(),true);const initialLogo=await reveal.boundingBox();assert.ok(initialLogo.width>250&&initialLogo.y>300);assert.equal(await page.locator('.masthead .brand-logo').getAttribute('src'),'/assets/elflympics-logo-approved.png');console.log('ELFINGTON_REVEAL_SCREENSHOT:'+(await page.screenshot({type:'jpeg',quality:60})).toString('base64'));
 await at(107.5);assert.equal(await page.locator('#elfFinale.is-returning').count(),1);const moving=await reveal.boundingBox();assert.ok(moving.y<initialLogo.y&&moving.width<initialLogo.width);const target=await page.locator('.masthead .brand-logo').boundingBox();assert.ok(target.width>0);assert.equal(await page.locator('.masthead .brand-logo').evaluate(x=>getComputedStyle(x).visibility),'hidden');assert.equal(await page.locator('.masthead .brand-logo').getAttribute('src'),'./assets/elfington/wordmark.svg');console.log('ELFINGTON_LANDING_SCREENSHOT:'+(await page.screenshot({type:'jpeg',quality:60})).toString('base64'));
 await at(108.14);const landed=await reveal.boundingBox();assert.ok(Math.abs(landed.x-target.x)<8&&Math.abs(landed.y-target.y)<8&&Math.abs(landed.width-target.width)<8,JSON.stringify({landed,target}));assert.ok(Number(await page.locator('.finale-rebrand-light').evaluate(x=>getComputedStyle(x).opacity))>.95);assert.equal(await page.evaluate(()=>window.started.length),audioStarts,'all reveal cards and logo landing stay silent');
 await at(108.65);await page.locator('#elfFinale[open]').waitFor({state:'hidden'});assert.equal(await page.locator('.masthead .brand-logo').evaluate(x=>getComputedStyle(x).visibility),'visible');
 await page.getByRole('button',{name:'Replay The 2026 Elflympics Closing Ceremony',exact:true}).waitFor();assert.equal(await page.locator('#elfFinaleEntry').innerText(),'Replay The 2026 Elflympics Closing Ceremony');await page.locator('#elfFinaleEntry').click();await page.locator('.finale-next').click();await step(500);assert.equal(await slider.getAttribute('max'),'96.1');assert.equal(await current(),'Welcome, competitors!');assert.equal(await page.locator('.finale-ending').evaluate(el=>getComputedStyle(el).opacity),'0');assert.ok(await page.evaluate(()=>window.started.at(-1).offset<1));
 // A real touch on the timeline rewinds and restarts the soundtrack at the same offset.
 await step(13500);assert.equal(await current(),'Silver Medal');await page.locator('.finale-main').tap({position:{x:8,y:8}});
 await tapTime(8);await step(250);
 assert.equal(await current(),'Bronze Medal');assert.ok(await page.evaluate(()=>window.started.at(-1).offset>6&&window.started.at(-1).offset<10));
 // A tap far ahead cannot skip unwatched awards. Paused scrubbing stays paused.
 await page.locator('.finale-show-action').click();const starts=await page.evaluate(()=>window.started.length);
 await tapTime(96);assert.equal(await current(),'Silver Medal');
 assert.ok(Number(await slider.inputValue())<16);await step(3300);assert.equal(await page.evaluate(()=>window.started.length),starts);
 assert.equal(await page.locator('.finale-show-action').innerText(),'Play');
 // Keyboard rewind to the start while paused.
 await slider.focus();await slider.press('Home');assert.equal(await current(),'Welcome, competitors!');assert.equal(Number(await slider.inputValue()),0);
 await page.locator('.finale-show-action').click();await step(650);assert.ok(await page.evaluate(()=>window.started.at(-1).offset<.1));
 // Seek backward in the fireworks and verify the corresponding group is rebuilt.
 await at(69.7);await page.locator('.finale-main').tap({position:{x:8,y:8}});assert.equal(await layer.getAttribute('data-icon-index'),'17');
 await tapTime(65);await step(200);const rewound=Number(await slider.inputValue());assert.ok(rewound>63.5&&rewound<66.5,'rewind offset '+rewound);assert.equal(await layer.getAttribute('data-icon-index'),String(Math.floor((rewound-52.72108)/1.0168)+1));const beforePaints=await page.evaluate(()=>window.fireworkPaints);await page.clock.runFor(1000);const paints=await page.evaluate(()=>window.fireworkPaints)-beforePaints;assert.ok(paints>=20&&paints<=35,'ceremony canvas should paint at about 30fps, got '+paints);
 // Returning across the black fade resets it and restarts music without a stale overlay.
 await at(88.1);assert.equal(await page.locator('.finale-ending.to-black').count(),1);
 await page.locator('.finale-ending').tap({position:{x:8,y:8}});
 await tapTime(8);await step(250);
 assert.equal(await current(),'Bronze Medal');assert.equal(await page.locator('.finale-ending').evaluate(el=>getComputedStyle(el).opacity),'0');
 await page.locator('.finale-close').click();
 await page.locator('#elfFinaleEntry').click();await page.locator('.finale-next').click();await step(600);assert.equal(await slider.getAttribute('max'),'96.1');
 await at(90.6);assert.equal(await page.locator('.finale-ending span').innerText(),'The Elflympics Will Return');
 await at(94.2);assert.equal(await page.locator('.finale-ending span').innerText(),'');assert.equal(await page.locator('.finale-rebrand-logo').isVisible(),false);
 await at(95.5);assert.equal(await page.locator('#elfFinale.is-returning').count(),1);assert.equal(await page.locator('.finale-rebrand-logo').isVisible(),false);assert.equal(await page.locator('.masthead .brand-logo').evaluate(x=>getComputedStyle(x).visibility),'visible');const replayFade=Number(await page.locator('.finale-ending').evaluate(x=>getComputedStyle(x).opacity));assert.ok(replayFade>0&&replayFade<1);console.log('REPLAY_END_SCREENSHOT:'+(await page.screenshot({type:'jpeg',quality:60})).toString('base64'));
 await at(96.5);await page.locator('#elfFinale[open]').waitFor({state:'hidden'});assert.equal(await page.locator('.masthead .brand-logo').getAttribute('src'),'./assets/elfington/wordmark.svg');
 // Final standings cup sits opposite the existing companion, in front of the elf.
 await page.evaluate(()=>{const host=document.createElement('section');host.id='fixture-final-podium';host.className='elf-podium';document.body.append(host);ElfPodium.render(host,[{player_id:'winner',position:1,display_name:'Winner',events_finished:24,total_points:2500,avatar_config:{hat:3}}],false,()=>[],()=>({species:'husky',name:'Pet'}),true);});
 const geometry=await page.locator('#fixture-final-podium .elf-podium-figure').evaluate(f=>{const r=f.getBoundingClientRect(),pet=f.querySelector('.elf-podium-companion'),t=f.querySelector('.elf-final-trophy'),elf=f.querySelector('.podium-elf-svg'),x=e=>{const b=e.getBoundingClientRect();return (b.left+b.width/2-r.left)/r.width};return {pet:x(pet),trophy:x(t),trophyLayer:+getComputedStyle(t).zIndex,elfLayer:+getComputedStyle(elf).zIndex,elfWidth:elf.getBoundingClientRect().width/r.width};});
 assert.ok(Math.abs(geometry.pet+geometry.trophy-1)<.04,JSON.stringify(geometry));assert.ok(geometry.trophyLayer>geometry.elfLayer);assert.ok(geometry.elfWidth>.95);
 // Simulate an actual browser reload during a replay and first viewing. Only a
 // local scoped position is restored; audio requires the explicit Resume tap.
 const key='elflympics-workshop-final-ceremony-v1:fixture-owner',progress=key+':progress-v2';
 const openAgain=async()=>{await page.locator('#elfFinaleEntry').click();await page.locator('.finale-next').click();await step(600)};
 for(const replay of [true,false]){
  await page.evaluate(({key,progress,replay})=>{localStorage.removeItem(progress);if(!replay)localStorage.removeItem(key)},{key,progress,replay});
  await step(1600);await openAgain();
  assert.equal(await slider.getAttribute('max'),replay?'96.1':'108.3');
  await at(46.9);
  const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),progress);
  assert.ok(saved.t>43&&saved.t<49&&saved.replay===replay,'owner-specific progress persisted');
  assert.equal(await page.locator('.app-shell').evaluate(e=>getComputedStyle(e).display),'none','underlying app not composited during ceremony');
  await page.reload();await step(1800);
  await page.locator('.finale-next').waitFor();assert.equal(await page.locator('.finale-next').innerText(),'Resume ceremony');assert.equal(await page.evaluate(()=>window.started.length),0,'no unexpected autoplay after reload');
  await page.locator('.finale-next').click();await step(600);assert.equal(await slider.getAttribute('max'),replay?'96.1':'108.3');
  assert.ok(Number(await slider.inputValue())>=saved.t&&Number(await slider.inputValue())<saved.t+3,'resumes from the saved point');
  const restoredMusic=await page.evaluate(()=>window.started.find(x=>x.duration>80)?.offset);assert.ok(Number.isFinite(restoredMusic)&&restoredMusic>=saved.t-.1&&restoredMusic<saved.t+3,'music resumes at saved offset; later firework cue must not be mistaken for music');
  await page.locator('.finale-close').click();await page.locator('#elfFinale[open]').waitFor({state:'hidden'});
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),progress),null,'explicit closing clears checkpoint');
  assert.notEqual(await page.locator('.app-shell').evaluate(e=>getComputedStyle(e).display),'none');
 }
 assert.deepEqual(errors,[]);
 console.log('PASS: timed ceremony, tap-to-reveal, auto-hide, pause, touch rewind, watched-only seeking, keyboard rewind, resynced audio and fireworks, black reset, replay, trophies, no page errors.');
 await context.close();
}finally{await browser.close()}
