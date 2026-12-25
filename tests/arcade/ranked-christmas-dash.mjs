import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
import {verifyDashReplay} from '../../supabase/functions/_shared/arcade-dash-replay.mjs';
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.gltf':'model/gltf+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-christmas-dash/index.html"></iframe><script>window.received=[];const frame=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){e.source.postMessage({type:"elf-arcade-init",game:"christmas-dash",challenge:{version:"christmas-dash-replay-v1",seed:1,tick_hz:60,max_ticks:7200}},"*")}else if(m.type==="elf-arcade-replay"){window.received.push(m)}});</script>');return;}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));
 }catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
try{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){const browser=await engine.launch({headless:true,...(name==='chromium'?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{} )});try{
 const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});p.setDefaultTimeout(60000);let errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.route('https://cdn.jsdelivr.net/npm/three@0.166.1/**',async route=>{const rel=new URL(route.request().url()).pathname.split('/three@0.166.1/')[1];const f=resolve(root,'node_modules/three',rel);if(!f.startsWith(resolve(root,'node_modules/three')+sep))return route.abort();try{await route.fulfill({body:await readFile(f),contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}});}catch{await route.abort();}});
 const assetRequests=[];p.on('response',r=>{if(/Elf\.gltf|\.fbx/.test(r.url())&&r.ok())assetRequests.push(r.url());});
 await p.goto(base+'/fixture');const f=p.frameLocator('iframe');await f.locator('#startBtn').filter({hasText:'START RUNNING'}).click();
 const canvas=f.locator('#world');await canvas.waitFor();const bounds=await canvas.boundingBox();
 await p.mouse.move(bounds.x+bounds.width*.75,bounds.y+bounds.height*.6);await p.mouse.down();await p.mouse.move(bounds.x+bounds.width*.25,bounds.y+bounds.height*.6,{steps:6});await p.mouse.up();
 await p.waitForTimeout(250);
 await f.locator('[data-action="jump"]').click();await p.waitForTimeout(850);
 await f.locator('[data-action="slide"]').click();
 await p.waitForFunction(()=>window.received.length===1,null,{timeout:130000});
 const m=await p.evaluate(()=>window.received[0]);assert(m.trace.actions.some(a=>a[1]==='left'));assert(m.trace.actions.some(a=>a[1]==='jump'));
 const result=verifyDashReplay(1,m.trace,130000);const native=Number((await f.locator('#finalScore').textContent()).replace(/[^0-9]/g,''));assert.equal(result.score,native);
 assert(assetRequests.some(u=>u.includes('Elf.gltf')),'Native 3D elf resource did not load');assert.deepEqual(errors,[]);
 console.log(name,'native 3D Dash controls and recorded fixed-step run verified',result.score);
 }finally{await browser.close()}}}finally{server.close()}
