/* Native mobile controls, genuine touch taps in both engines, and genuine
   Chromium pointer drags to verify activation/release hysteresis. */
import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const engine=process.env.ARCADE_ENGINE==='webkit'?'webkit':'chromium';
const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--mute-audio','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const root=process.cwd(),host='https://joystick.test.invalid',threeRoot=process.env.THREE_PATH||'/private/tmp/elfington-real-shell-deps/node_modules/three';
const base={rules:'endurance-v2',tick_hz:60,max_ticks:432000,max_bytes:1048576};
const cases={
 'santa-invaders':{version:'invaders-replay-v4',seed:0,start:'#primaryButton',kind:'digital',actions:['#fire']},
 'snowy-crossing':{version:'crossing-endurance-replay-v2',seed:0,start:'#start',kind:'three'},
 'christmas-village-hunt':{version:'village-endurance-replay-v2',seed:42,start:'#startBtn',kind:'analogVillage',actions:['#jumpBtn','#runBtn','#interactBtn'],extra:{tick_hz:25,max_ticks:45000}},
 'chimney-drop-in':{version:'chimney-endurance-replay-v2',seed:0,start:'#primaryButton',kind:'digital'},
 'present-stack':{version:'stack-replay-v1',seed:0,start:'#start',kind:'digital',actions:['[data-hold=jump]'],extra:{rules:'endurance-prefix-v3'}},
 'block-breaker':{version:'block-breaker-replay-v2',seed:7,start:'#startGameButton',kind:'digital',actions:['#eaLaunchBall']},
 'snow-shoveller':{version:'snow-campaign-replay-v2',seed:0,start:'#startBtn',kind:'analog',extra:{rules:'district-ledger-v2',tick_hz:20,max_district_ticks:144000}},
 'christmas-dash':{version:'dash-endurance-replay-v3',seed:1,start:'#startBtn',kind:'dash',actions:['.jumpControl','.duckControl']},
 'tiny-ski-run':{version:'ski-endurance-replay-v2',seed:0,start:'#startButton',kind:'ski'}
};
const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.mjs':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.avif':'image/avif','.json':'application/json','.gltf':'model/gltf+json','.woff2':'font/woff2','.wav':'audio/wav','.mp3':'audio/mpeg','.m4a':'audio/mp4'};
try{for(const [w,h] of [[390,844],[320,568]].filter(([w])=>!process.env.PHONE_WIDTH||+process.env.PHONE_WIDTH===w))for(const [id,c] of Object.entries(cases).filter(([id])=>!process.env.ONLY_GAME||process.env.ONLY_GAME.split(',').includes(id))){
 const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>{errors.push(String(e));console.error(e.stack||String(e))});
 await ctx.addInitScript(()=>{for(const n of ['AudioContext','webkitAudioContext'])if(window[n]){try{Object.defineProperty(window,n,{value:class{constructor(){throw Error('Muted test')}}});}catch{}}});
 const challenge={...base,version:c.version,seed:c.seed,...c.extra};
 await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin==='https://cdn.jsdelivr.net'&&u.pathname.startsWith('/npm/three@0.166.1/')){const f=path.join(threeRoot,u.pathname.split('/three@0.166.1/')[1]);if(fs.existsSync(f))return r.fulfill({contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(f)});}
  if(u.origin!==host)return r.abort();if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:`<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden}iframe{display:block;width:100vw;height:100dvh;border:0}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-${id==='christmas-village-hunt'?'village-hunt':id}/index.html?arcade=ranked&gesturePilot=1"></iframe><script>const f=document.querySelector('iframe');window.received=[];addEventListener('message',e=>{if(e.source!==f.contentWindow||e.origin!=='null')return;window.received.push(e.data);if(e.data.type==='elf-arcade-ready')f.contentWindow.postMessage({type:'elf-arcade-init',game:${JSON.stringify(id)},challenge:${JSON.stringify(challenge)}},'*')});</script>`});const file=path.join(root,decodeURIComponent(u.pathname));if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.fulfill({status:404});return r.fulfill({contentType:mime[path.extname(file)]||'application/octet-stream',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(file)})});
 await p.goto(host+'/');const f=p.frameLocator('iframe'),start=f.locator(c.start+':not(:disabled)');await start.waitFor({state:'visible'});await start.click();
 const pad=f.locator(id==='christmas-village-hunt'?'#joystick':'#eaUnifiedJoystick');await pad.waitFor({state:'visible'});const frame=p.frames()[1],b=await pad.boundingBox();const minPad=c.kind==="dash"?85:99;assert.ok(b.width>=minPad&&b.height>=minPad,JSON.stringify({id,b,minPad}));
 await frame.evaluate(kind=>{
  window.responseSamples=[];const input=window.elfArcadeJoystickInput,detent=window.elfArcadeActionDetent;
  if(kind==='analogVillage'){window.elfArcadeActionDetent=function(d,x,y,trusted){window.responseSamples.push({d,x,y,trusted});return detent?.call(this,d,x,y,trusted)}}
  else{if(typeof input!=='function')throw Error('native input missing');window.elfArcadeJoystickInput=function(d,x,y){window.responseSamples.push({d,x,y});return input.call(this,d,x,y)}}
  window.actionTaps=[];document.addEventListener('pointerdown',e=>{const target=e.target.closest('[data-ea-action-control]');if(target)window.actionTaps.push({id:target.id||target.dataset.eaActionKind,trusted:e.isTrusted});},true);
 },c.kind);
 const centre={x:b.x+b.width/2,y:b.y+b.height/2},samples=()=>frame.evaluate(()=>window.responseSamples);
 const reset=()=>frame.evaluate(()=>{window.responseSamples=[];});
 async function tap(dx,dy){await reset();await p.touchscreen.tap(centre.x+dx,centre.y+dy);await p.waitForTimeout(30);return samples();}
 function maxStrength(a){return Math.max(0,...a.map(v=>Math.hypot(v.x||0,v.y||0)))}
 const tiny=await tap(7,0);assert.ok(!tiny.some(v=>v.d),id+' centre jitter activated');
 const analogue=['analog','analogVillage','ski'].includes(c.kind);
 if(analogue){
  const fine=await tap(15,0),medium=await tap(25,0),full=await tap(Math.min(49,b.width/2-2),0);
  const low=maxStrength(fine),mid=maxStrength(medium),high=maxStrength(full);
  assert.ok(low>0&&low<mid&&mid<high&&high>.9,JSON.stringify({id,low,mid,high}));
  if(c.kind!=='ski'){assert.ok(low<.18&&mid<.55,JSON.stringify({id,low,mid,high}));const vertical=await tap(0,-25);assert.ok(vertical.some(v=>Math.abs(v.y||0)>.1&&Math.abs(v.x||0)<.01));}
  const left=await tap(-25,0);assert.ok(left.some(v=>v.x<-.1));
  assert.equal(full.at(-1)?.d,null);
  console.log('ANALOG',id,w,JSON.stringify({low,mid,high}));
 }else{
  const mild=await tap(11,0);if(c.kind!=='dash')assert.ok(!mild.some(v=>v.d),id+' premature activation');
  const right=await tap(24,0),left=await tap(-24,0);
  assert.ok(right.some(v=>v.d==='right')&&left.some(v=>v.d==='left'));assert.equal(right.at(-1)?.d,null);
  if(c.kind==='three'){const up=await tap(0,-24);assert.ok(up.some(v=>v.d==='up'));}
  if(engine==='chromium'&&c.kind!=='dash'){
   const cd=await ctx.newCDPSession(p),send=(type,x,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:centre.x+x,y:centre.y+y}]});
   await reset();await send('touchStart',0,0);await send('touchMove',24,0);await p.waitForTimeout(20);await send('touchMove',12,0);await p.waitForTimeout(20);
   assert.equal((await samples()).at(-1)?.d,'right',id+' hysteresis failed to retain movement');
   await send('touchMove',4,0);await frame.waitForFunction(()=>window.responseSamples.at(-1)?.d===null,null,{timeout:1500});assert.equal((await samples()).at(-1)?.d,null);
   await send('touchEnd',0,0);await cd.detach();
  }
  console.log('DIGITAL',id,w,'intentional engage, reverse, release');
 }
 for(const selector of c.actions||[]){const control=f.locator(selector);if(!await control.isVisible())continue;const box=await control.boundingBox();assert.ok(box.width>=44&&box.height>=44);await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);}
 if((c.actions||[]).length)assert.ok(await frame.evaluate(()=>window.actionTaps.some(x=>x.trusted)),id+' action tap not delivered');
 assert.deepEqual(errors,[],id);console.log('JOYSTICK RESPONSE PASS',engine,w,id);await ctx.close();
}}finally{await browser.close()}
