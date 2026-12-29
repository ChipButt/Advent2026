import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
import {verifyDashEnduranceReplay,decodeDashControls} from '../../supabase/functions/_shared/arcade-dash-endurance-replay.mjs';
import {verifyCrossingEnduranceReplay} from '../../supabase/functions/_shared/arcade-crossing-endurance-replay.mjs';
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.gltf':'model/gltf+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const games={'christmas-dash':{version:'dash-endurance-replay-v2',seed:1,verify:verifyDashEnduranceReplay,start:'#startBtn',canvas:'#world',final:'#finalScore'},'snowy-crossing':{version:'crossing-endurance-replay-v2',seed:0,verify:verifyCrossingEnduranceReplay,start:'#start',canvas:'#game',final:'#total'}};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost'),game=u.searchParams.get('game'),d=games[game];if(u.pathname==='/fixture'){
  if(!d)throw Error('Unknown game');
  const challenge={version:d.version,seed:d.seed,rules:'endurance-v2',tick_hz:60,max_ticks:432000,max_bytes:1048576};
  res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-'+game+'/index.html"></iframe><script>window.received=[];const frame=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){e.source.postMessage({type:"elf-arcade-init",game:'+JSON.stringify(game)+',challenge:'+JSON.stringify(challenge)+'},"*")}else if(m.type==="elf-arcade-replay"||m.type==="elf-arcade-ranked-prefix"){window.received.push(m)}});</script>');return;
 }
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));
}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
try{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]].filter(([n])=>!process.env.ARCADE_ENGINE||n===process.env.ARCADE_ENGINE)){
 const browser=await engine.launch({headless:true,...(name==='chromium'?{...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});
 try{for(const [id,d] of Object.entries(games)){
  const page=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});page.setDefaultTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.166.1/**',async route=>{const rel=new URL(route.request().url()).pathname.split('/three@0.166.1/')[1],f=resolve(root,'node_modules/three',rel);if(!f.startsWith(resolve(root,'node_modules/three')+sep))return route.abort();try{await route.fulfill({body:await readFile(f),contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}});}catch{await route.abort();}});
  await page.clock.install();await page.goto(base+'/fixture?game='+id);const f=page.frameLocator('iframe');
  const hitBox=async loc=>{const hit=await loc.evaluate(e=>{const r=e.getBoundingClientRect();return !e.disabled&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))});assert.equal(hit,true,'Native control obstructed');const b=await loc.boundingBox();assert.ok(b);return b;};
  if(id==='christmas-dash'){
   // Load all actual models before starting, then freeze the test clock.
   // Real pointer events use measured coordinates, never synthetic input or
   // an actionability wait that advances the game through its natural crash.
   const start=f.locator(d.start+':not(:disabled)');await start.waitFor({state:'visible'});
   await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now())+500));
   const sb=await hitBox(start);await page.touchscreen.tap(sb.x+sb.width/2,sb.y+sb.height/2);await page.clock.runFor(64);
   assert.equal(await f.locator('#overOverlay.shown').count(),0);const bb=await f.locator(d.canvas).boundingBox();assert.ok(bb);
   await page.mouse.move(bb.x+bb.width*.75,bb.y+bb.height*.6);await page.mouse.down();await page.mouse.move(bb.x+bb.width*.25,bb.y+bb.height*.6,{steps:6});await page.mouse.up();
   await page.clock.runFor(250);const j=await hitBox(f.locator('[data-action="jump"]'));await page.touchscreen.tap(j.x+j.width/2,j.y+j.height/2);
   await page.clock.runFor(800);const dck=await hitBox(f.locator('[data-action="slide"]'));await page.mouse.move(dck.x+dck.width/2,dck.y+dck.height/2);await page.mouse.down();await page.clock.runFor(50);await page.mouse.up();await page.clock.runFor(50);
  }else{
   await f.locator(d.start).click();const bb=await f.locator(d.canvas).boundingBox();assert.ok(bb);
   // Installed fake clock runs with wall time until explicitly paused. Freeze
   // between real inputs so an actionability wait cannot race a genuine death.
   await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now())+500));
   const up=f.locator('[data-move="up"]');
   for(let i=0;i<25&&!await page.evaluate(()=>window.received.length);i++){
    if(await f.locator('#shell.defeated').count())break;
    const hit=await up.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))});
    assert.equal(hit,true,'Crossing forward control obstructed before defeat');
    const b=await up.boundingBox();assert.ok(b);
    await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
    await page.clock.runFor(200);
   }
  }
  for(let i=0;i<20&&!await page.evaluate(()=>window.received.length);i++)await page.clock.runFor(5000);
  await page.waitForFunction(()=>window.received.length===1);const m=await page.evaluate(()=>window.received[0]);assert.equal(m.type,'elf-arcade-replay');assert.equal(m.game,id);assert.equal(m.trace.controls.length,m.trace.ticks);assert.ok(!('actions' in m.trace));
  if(id==='christmas-dash'){const ops=[...m.trace.controls].flatMap(decodeDashControls);assert.ok(ops.includes('left')&&ops.includes('jump')&&ops.includes('duckDown')&&ops.includes('duckUp'));}else assert.ok([...m.trace.controls].filter(c=>c==='D').length>1);
  const v=d.verify(d.seed,m.trace,200000);assert.equal(v.terminal,'crash');assert.equal(v.score,Number((await f.locator(d.final).textContent()).replace(/[^0-9]/g,'')));assert.deepEqual(errors,[]);
  console.log(name,id,'actual V2 native inputs and replay verified',v);await page.close();
 }}finally{await browser.close()}
}}finally{server.close()}
