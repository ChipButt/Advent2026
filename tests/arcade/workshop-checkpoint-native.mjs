import assert from 'node:assert/strict';
import {createWorkshopRun} from '../../supabase/functions/_shared/arcade-workshop-endurance-engine.mjs';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright');
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.gltf':'model/gltf+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const games={'workshop-watch':{version:'workshop-watch-endurance-v2',seed:0,start:'#playButton'}};
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost'),game=u.searchParams.get('game'),d=games[game];if(u.pathname==='/fixture'){
 const challenge={version:d.version,seed:d.seed,rules:'endurance-v2',tick_hz:20,max_ticks:144000,max_bytes:1048576};
 res.setHeader('Content-Type','text/html');res.end(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-${game}/index.html"></iframe><script>window.latest=null;window.acks=[];const frame=document.querySelector("iframe");window.send=(type,p={})=>frame.contentWindow.postMessage({game:${JSON.stringify(game)},type,...p},"*");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){window.send("elf-arcade-init",{challenge:${JSON.stringify(challenge)},checkpoint:JSON.parse(sessionStorage.getItem("checkpoint")||"null")});}else if(m.type==="elf-arcade-run-checkpoint"){window.latest=m.checkpoint;}else if(m.type==="elf-arcade-checkpoint-ack"){window.acks.push(m.token)}});</script>`);return;
 }const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));
}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--mute-audio','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{for(const [id,d] of Object.entries(games)){
 const page=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});page.setDefaultTimeout(45000);const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(()=>{Object.defineProperty(window,'AudioContext',{value:class{constructor(){throw Error('Muted test')}}});Object.defineProperty(window,'webkitAudioContext',{value:window.AudioContext})});
 await page.route('https://cdn.jsdelivr.net/npm/three@0.166.1/**',async route=>{const rel=new URL(route.request().url()).pathname.split('/three@0.166.1/')[1],f=resolve(process.env.THREE_PATH||'node_modules/three',rel);try{await route.fulfill({body:await readFile(f),contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}});}catch{await route.abort();}});
 await page.clock.install();await page.goto(base+'/fixture?game='+id);const f=page.frameLocator('iframe');
 const start=f.locator(d.start+':not(:disabled)');await start.waitFor({state:'visible'});
 await start.click();
 await f.locator('.towerChoice[data-tower="snowE"]').click();const canvas=f.locator('#gameCanvas'),cb=await canvas.boundingBox();await canvas.click({position:{x:cb.width*208/336,y:cb.height*424/480}});await f.locator('#moneyHud').filter({hasText:/^45$/}).waitFor();await f.locator('#startWaveButton').click();await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now())+300));
 await page.clock.runFor(320);await page.evaluate(()=>window.send('elf-arcade-checkpoint-flush',{token:'before'}));await page.clock.runFor(50);
 const saved=await page.evaluate(()=>{if(!window.acks.includes('before'))throw Error('no flush ack');const cp=window.latest;sessionStorage.setItem('checkpoint',JSON.stringify(cp));return cp});
 assert.ok(saved,JSON.stringify({id,errors,body:await f.locator('body').innerText()}));assert.ok(saved.trace.ticks>0,id);assert.ok(saved.trace.actions.some(a=>a[1]==='build'));assert.ok(saved.trace.actions.some(a=>a[1]==='wave'));
 await page.reload();await page.clock.runFor(1500);for(let i=0;i<20&&!await page.evaluate(()=>window.latest?.trace.ticks>=JSON.parse(sessionStorage.getItem('checkpoint')).trace.ticks);i++)await page.clock.runFor(250);
 await page.evaluate(()=>window.send('elf-arcade-checkpoint-flush',{token:'after'}));await page.clock.runFor(50);
 const restored=await page.evaluate(()=>({cp:window.latest,acks:window.acks}));assert.ok(restored.acks.includes('after'),id);assert.ok(restored.cp.trace.ticks>=saved.trace.ticks,id);assert.deepEqual(restored.cp.trace.actions.slice(0,saved.trace.actions.length),saved.trace.actions);const expected=createWorkshopRun(d.seed);let pos=0;for(let t=0;t<restored.cp.trace.ticks;t++){while(restored.cp.trace.actions[pos]?.[0]===t)expected.action(restored.cp.trace.actions[pos++].slice(1));expected.step();}for(const a of restored.cp.pending)expected.action(a.slice(1));assert.equal(Number((await f.locator('#moneyHud').textContent()).trim()),expected.snapshot().money);assert.deepEqual(errors,[],id);console.log('PASS',id,saved.trace.ticks,'→',restored.cp.trace.ticks,'exact prefix after reload');
 await page.close();
 }}finally{await browser.close();server.close();}
