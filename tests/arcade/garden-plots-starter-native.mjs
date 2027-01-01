import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {verifyStarEndurance,StarRun} from '../../supabase/functions/_shared/arcade-star-endurance-replay.mjs';
const {webkit,chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.cwd(),origin='https://garden-test.invalid',seed=17;
const challenge={version:'star-endurance-replay-v2',rules:'endurance-v2',seed,max_ticks:1200,tick_hz:60,max_bytes:1048576};
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'};
for(const [name,type,options] of [['webkit',webkit,{executablePath:process.env.WEBKIT}],['chromium',chromium,{executablePath:process.env.CHROMIUM,args:['--mute-audio']}]]) {
 const browser=await type.launch({headless:true,...options});
 for(const [width,height] of [[320,400],[390,740]]) {
  const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
  // Test-only: silence both WebAudio and media before any frame loads; never
  // touch the owner's OS volume or the app's saved audio preferences.
  await ctx.addInitScript(()=>{for(const key of ['AudioContext','webkitAudioContext'])Object.defineProperty(window,key,{value:undefined,configurable:true});Object.defineProperty(HTMLMediaElement.prototype,'play',{value:()=>Promise.resolve(),configurable:true});});
  const page=await ctx.newPage(),errors=[];page.setDefaultTimeout(7000);console.log("starting",name,width,height);page.on('pageerror',e=>{errors.push(String(e));console.log(String(e))});
  await page.route('**/*',async r=>{
   const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();
   if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:`<style>html,body,iframe{margin:0;width:100%;height:100%;border:0;display:block}</style><iframe id="game" src="/games/arcade-star-battle/index.html?arcade=ranked&amp;arcadeGame=star-battle"></iframe><script>window.messages=[];window.saved=null;window.addEventListener('message',e=>{messages.push(e.data);if(e.data?.type==='elf-arcade-ready'&&e.source===game.contentWindow)game.contentWindow.postMessage({type:'elf-arcade-init',game:'star-battle',audioPreferences:{music:false,sfx:false},challenge:${JSON.stringify(challenge)},checkpoint:saved},'*');if(e.data?.type==='elf-arcade-run-checkpoint')saved=e.data.checkpoint;});</script>`});
   const file=path.join(root,u.pathname);if(!fs.existsSync(file)||!fs.statSync(file).isFile())return r.fulfill({status:404,body:'missing'});
   return r.fulfill({contentType:mime[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
  });
  await page.goto(origin,{waitUntil:'domcontentloaded',timeout:8000});console.log('loaded');
  const frame=page.frameLocator('#game');
  await frame.locator('#board[data-ready=true]').waitFor();
  const f=page.frames().find(x=>x.url().includes('/arcade-star-battle/'));
  const tap=async locator=>{const b=await locator.boundingBox();assert.ok(b);await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);};
  const moves=()=>frame.locator('#movesLeft').textContent();
  assert.equal(await frame.locator('[data-starter-hint]').count(),2);
  assert.equal(await moves(),'13');
  assert.equal(await frame.locator('[data-piece="star"]').count(),0);
  await page.screenshot({path:`/tmp/garden-first-${name}-${width}.png`});
  const hints=await frame.locator('[data-starter-hint]').evaluateAll(es=>es.map(e=>Number(e.dataset.cell)));
  await tap(frame.locator(`[data-cell="${hints[0]}"]`));
  assert.equal(await moves(),'12');
  assert.equal(await frame.locator('[data-starter-hint]').count(),1);
  assert.ok(await frame.locator('[data-starter-blocked]').count()>0);
  const blocked=frame.locator('[data-starter-blocked]').first();
  await tap(blocked);
  assert.equal(await moves(),'12','beginner conflict must not consume a move');
  assert.equal(await frame.locator('[data-piece="star"]').count(),1);
  await page.waitForFunction(()=>saved?.trace.ticks===1);
  await page.screenshot({path:`/tmp/garden-starter-${name}-${width}.png`});
  // Reload the frame from the real checkpoint; visual aids are derived, not saved.
  await f.evaluate(()=>location.reload());await frame.locator('#board[data-ready=true]').waitFor();
  assert.equal(await moves(),'12');assert.equal(await frame.locator('[data-starter-hint]').count(),1);
  const run=new StarRun(seed);run.step(hints[0]);
  for(const i of run.board.solution.filter(x=>x!==hints[0])){await tap(frame.locator(`[data-cell="${i}"]`));run.step(i);}
  await frame.locator('#star-break').waitFor();assert.equal(await frame.locator('#break-score').textContent(),run.score+' PTS');
  await frame.locator('#continueStar:enabled').waitFor();await tap(frame.locator('#continueStar'));run.continue();
  assert.equal(await frame.locator('[data-starter-hint]').count(),0);
  await tap(frame.locator(`[data-cell="${run.board.solution[0]}"]`));run.step(run.board.solution[0]);
  assert.ok(await frame.locator('[data-starter-blocked]').count()>0);
  for(const i of run.board.solution.filter(x=>!run.stars[x])){await tap(frame.locator(`[data-cell="${i}"]`));run.step(i);}
  await frame.locator('#star-break').waitFor();await frame.locator('#continueStar:enabled').waitFor();await tap(frame.locator('#continueStar'));run.continue();
  await tap(frame.locator(`[data-cell="${run.board.solution[0]}"]`));run.step(run.board.solution[0]);
  assert.equal(await frame.locator('[data-starter-hint], [data-starter-blocked]').count(),0);
  for(const i of run.board.solution.filter(x=>!run.stars[x])){await tap(frame.locator(`[data-cell="${i}"]`));run.step(i);}
  await frame.locator('#cashoutStar:enabled').waitFor();await tap(frame.locator('#cashoutStar'));
  await page.waitForFunction(()=>messages.some(x=>x?.type==='elf-arcade-replay'));
  const trace=await page.evaluate(()=>messages.find(x=>x?.type==='elf-arcade-replay').trace);
  const proof=verifyStarEndurance(seed,trace,999999);
  assert.equal(proof.objective,3);assert.equal(proof.score,run.score);assert.equal(proof.eligible,true);
  assert.deepEqual(errors,[]);console.log(name,width,height,'hints, exclusions, protected move, checkpoint, 3 solved boards, verified cashout',proof.score);
  await ctx.close();
 }
 await browser.close();
}
