import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
import {verifyCookieReplay} from '../../supabase/functions/_shared/arcade-cookie-replay.mjs';
import {createOrderStream,newCookie,brush,place,evaluate,cells,roundPoints} from '../../supabase/functions/_shared/arcade-cookie-engine-v1.mjs';
const native=await readFile('games/north-pole-pizzeria/engine.mjs','utf8'),copy=await readFile('supabase/functions/_shared/arcade-cookie-engine-v1.mjs','utf8');assert.equal(native,copy);
const seeds=createOrderStream(123,{balanced:true}),trace={ticks:180000,orders:[]};let last=0,total=0;
const fKinds=['red','green','blue','white'],sKinds=['chocolate','gummy','stars'],unit=x=>Math.round(x*100000);
for(let i=0;i<8;i++){
 const o=seeds(),cookie=newCookie();cookie.shape=o.shape;cookie.bake=o.bake;
 for(const p of cells(o.shape)){const x=unit(p.x)/100000,y=unit(p.y)/100000;brush(cookie,o.frost,x,y);if(o.sprinkles)brush(cookie,'sprinkles',x,y);}
 for(const [kind,n] of Object.entries(o.toppings)){for(const p of cells(o.shape)){if(cookie.toppings.filter(t=>t.kind===kind).length>=n)break;place(cookie,kind,unit(p.x)/100000,unit(p.y)/100000);}}
 const oven=last+500,bake=Math.round(cookie.bake*1000),serve=oven+bake+6000;last=serve;
 trace.orders.push({shape:cookie.shape,oven,bake,serve,frost:cookie.frostMarks.map(p=>[fKinds.indexOf(p.kind),unit(p.x),unit(p.y)]),sprinkles:cookie.sprinkleMarks.map(p=>[unit(p.x),unit(p.y)]),sweets:cookie.toppings.map(p=>[sKinds.indexOf(p.kind),unit(p.x),unit(p.y)])});
 total=roundPoints(total+evaluate(o,cookie).points);
}
const start=performance.now(),actual=verifyCookieReplay(123,trace,180000);assert.equal(actual.points,total);assert(actual.eligible);assert(performance.now()-start<1500,'Cookie replay CPU budget exceeded');
assert.throws(()=>verifyCookieReplay(123,{...trace,score:99999},180000),/Invalid/);
assert.throws(()=>verifyCookieReplay(123,trace,30000),/ahead/);
const bad=structuredClone(trace);bad.orders[0].frost[0][1]=100001;assert.throws(()=>verifyCookieReplay(123,bad,180000),/coordinate/);
const early=structuredClone(trace);early.orders[0].serve=early.orders[0].oven;assert.throws(()=>verifyCookieReplay(123,early,180000),/baking sequence/);
console.log('Exact native recipe/geometry replay',actual.points,'points, 8 cookies, bounded CPU');
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-cookie-co/index-v1.html"></iframe><script>window.received=[];const frame=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){e.source.postMessage({type:"elf-arcade-init",game:"north-pole-pizzeria",challenge:{version:"cookie-co-replay-v1",seed:123,duration_ms:180000}},"*")}else if(m.type==="elf-arcade-replay"){window.received.push(m)}});</script>');return;}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));
 }catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
try{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){const browser=await engine.launch({headless:true});try{
 const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});p.setDefaultTimeout(15000);let errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.clock.install();await p.goto(base+'/fixture');const f=p.frameLocator('iframe');
 await f.locator('#playBtn').click();
 const order=createOrderStream(123,{balanced:true})();const canvas=f.locator('#pizzaCanvas'),bb=await canvas.boundingBox();const pos=(x,y)=>({x:bb.x+x*bb.width,y:bb.y+y*bb.height});
 await f.locator('[data-ingredient="'+order.shape+'"]').click();await p.mouse.click(pos(.5,.5).x,pos(.5,.5).y);
 await f.locator('#mainBtn').click();await p.clock.runFor(Math.round(order.bake*1000));await f.locator('#mainBtn').click();
 await f.locator('[data-ingredient="'+order.frost+'"]').click();for(const y of [.3,.4,.5,.6,.7]){const a=pos(.3,y),b=pos(.7,y);await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(b.x,b.y,{steps:8});await p.mouse.up();}
 await f.locator('#mainBtn').click();
 let n=0;for(const k of Object.keys(order.toppings)){await f.locator('[data-ingredient="'+k+'"]').click();const a=pos(.45+.1*n++,.5);await p.mouse.click(a.x,a.y);}
 await p.clock.runFor(300);await f.locator('#mainBtn').click();
 await p.clock.fastForward(180000);
 await p.waitForFunction(()=>window.received.length===1);
 const m=await p.evaluate(()=>window.received[0]);assert.equal(m.trace.orders.length,1);assert(m.trace.orders[0].frost.length>0);
 const verified=verifyCookieReplay(123,m.trace,180000);assert.equal(verified.points,Number(await f.locator('#finalScore').textContent()));assert.deepEqual(errs,[]);
 console.log(name,'native cutters, oven, actual frosting strokes/decorations and verified score',verified.points);
 }finally{await browser.close()}}}finally{server.close()}
