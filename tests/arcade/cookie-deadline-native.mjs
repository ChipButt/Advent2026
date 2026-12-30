import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright');
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.gltf':'model/gltf+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const games={'north-pole-pizzeria':{version:'cookie-co-replay-v1',seed:42}};
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost'),game=u.searchParams.get('game'),d=games[game];if(u.pathname==='/fixture'){
 const challenge={version:d.version,seed:d.seed,rules:'endurance-prefix-v3',max_ms:7200000,max_bytes:1048576,prefix_bytes:1040384,max_orders:1200};
 res.setHeader('Content-Type','text/html');res.end(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-cookie-co/index.html"></iframe><script>window.latest=null;window.acks=[];window.terminal=null;const frame=document.querySelector("iframe");window.send=(type,p={})=>frame.contentWindow.postMessage({game:${JSON.stringify(game)},type,...p},"*");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){window.send("elf-arcade-init",{challenge:${JSON.stringify(challenge)},checkpoint:JSON.parse(sessionStorage.getItem("checkpoint")||"null"),checkpoint_offline_ms:Number(sessionStorage.getItem("offline")||0)});}else if(m.type==="elf-arcade-run-checkpoint"){window.latest=m.checkpoint;}else if(m.type==="elf-arcade-replay"){window.terminal=m.trace;}else if(m.type==="elf-arcade-checkpoint-ack"){window.acks.push(m.token)}});</script>`);return;
 }const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));
}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--mute-audio','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});

try{
const page=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});page.setDefaultTimeout(30000);
const errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.addInitScript(()=>{Object.defineProperty(window,'AudioContext',{value:class{constructor(){throw Error('Muted test')}}});Object.defineProperty(window,'webkitAudioContext',{value:window.AudioContext})});
await page.goto(base+'/fixture?game=north-pole-pizzeria');const f=page.frameLocator('iframe');
await f.locator('#playBtn:not(:disabled)').click();
await page.waitForFunction(()=>window.latest?.started===true);
const saved=await page.evaluate(()=>{const cp=window.latest;sessionStorage.setItem('checkpoint',JSON.stringify(cp));sessionStorage.setItem('offline','31000');return cp});
assert.equal(saved.orders.length,0);
await page.reload();
await page.waitForFunction(()=>window.latest?.orders?.length===1);assert.equal(await f.locator('#lives').getAttribute('aria-label'),'2 hearts remaining');
const second=await page.evaluate(()=>{const cp=window.latest;sessionStorage.setItem('checkpoint',JSON.stringify(cp));sessionStorage.setItem('offline','61000');return cp});
assert.equal(second.orders[0].expired,30000);
await page.reload();await page.waitForFunction(()=>window.terminal!==null);
const end=await page.evaluate(()=>window.terminal);assert.equal(end.orders.length,3);assert.deepEqual(end.orders.map(x=>x.expired),[30000,60000,90000]);assert.equal(end.ticks,90000);
assert.deepEqual(errors,[]);console.log('PASS Cookie Creation real iframe: 31s closed loses one life; another 61s misses two and produces exactly 90s terminal proof');
await page.close();
}finally{await browser.close();server.close();}
