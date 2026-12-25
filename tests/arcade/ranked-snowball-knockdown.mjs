import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
import {verifyKnockdownReplay,VERSION} from '../../supabase/functions/_shared/arcade-knockdown-replay.mjs';
const native=await readFile('games/snowball-knockdown/matter.min.js','utf8');
assert.equal((await readFile('supabase/functions/_shared/arcade-matter-0200.mjs','utf8')),native.replace(/\}\(this,\(function/,'}(globalThis,(function'));
assert.equal(await readFile('games/snowball-knockdown/physics-v2.js','utf8'),await readFile('supabase/functions/_shared/arcade-knockdown-engine-v1.mjs','utf8'));
const golden={"seed":1,"trace":{"ticks":174,"rounds":[[[18000,-11000],[18000,-11000]]]},"verified":{"version":"knockdown-replay-v1","ticks":174,"score":400,"objective":4,"cleared_rounds":0,"eligible":true}};assert.deepEqual(verifyKnockdownReplay(golden.seed,golden.trace,120000),golden.verified);
assert.throws(()=>verifyKnockdownReplay(golden.seed,{...golden.trace,score:99999},120000),/Invalid/);
assert.throws(()=>verifyKnockdownReplay(golden.seed,{...golden.trace,rounds:[[[30000,-1000]]]},120000),/Illegal/);
const start=performance.now(),stress=globalThis.Knockdown.makeRound(0,12);for(let n=0;n<1500;n++)globalThis.Knockdown.step(stress);assert(performance.now()-start<1800,'Bounded Matter physics exceeds CPU budget');
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-snowball-knockdown/index.html"></iframe><script>window.received=[];const frame=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){e.source.postMessage({type:"elf-arcade-init",game:"snowball-knockdown",challenge:{version:"knockdown-replay-v1",seed:1,max_ticks:1500,max_rounds:3}},"*")}else if(m.type==="elf-arcade-replay"){window.received.push(m)}});</script>');return;}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));
 }catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
try{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){const browser=await engine.launch({headless:true});try{
 const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});p.setDefaultTimeout(20000);let errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.clock.install();await p.goto(base+'/fixture');const f=p.frameLocator('iframe');await f.locator('#playBtn').click();
 const bb=await f.locator('#game').boundingBox(),scale=Math.min(bb.width/420,bb.height/600),ox=(bb.width-420*scale)/2,oy=(bb.height-600*scale)/2;const at=(x,y)=>({x:bb.x+ox+x*scale,y:bb.y+oy+y*scale});
 for(let i=0;i<12&&!(await p.evaluate(()=>window.received.length));i++){
 const a=at(91,445),z=at(28,484);await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(z.x,z.y,{steps:8});await p.mouse.up();await p.clock.runFor(7000);
 }
 await p.waitForFunction(()=>window.received.length===1);const m=await p.evaluate(()=>window.received[0]);assert(m.trace.rounds[0].length>0);
 const v=verifyKnockdownReplay(1,m.trace,120000);assert.equal(v.score,Number((await f.locator('#score').textContent()).replace(/[^0-9]/g,'')));assert.deepEqual(errs,[]);
 console.log(name,'native catapult drag exact pinned Matter replay',v.score,'in',m.trace.ticks,'steps');
 }finally{await browser.close()}}}finally{server.close()}
