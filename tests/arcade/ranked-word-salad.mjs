import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
const initial={"phase":"battle","theme":"Cricket terms","grid":"ASSTEMAOUNIBRPSL","lengths":[4,4,4,4,4,4],"found":[],"cleared":[],"mistakes":0,"notice":""},path=[11,6,10,15],answer="BAIL",cleared=[15];
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-word-salad/index.html"></iframe><script>window.received=[];let state='+JSON.stringify(initial)+',seq=0;const frame=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){e.source.postMessage({type:"elf-arcade-init",game:"word-salad",challenge:{version:1,...state},seq},"*")}else if(m.type==="elf-arcade-action"){window.received.push(m);if(window.received.length===1){e.source.postMessage({type:"elf-arcade-action-error",requestKey:m.requestKey,message:"Network lost",retryable:true},"*");return;}seq++;state={...state,found:[{index:0,word:'+JSON.stringify(answer)+'}],cleared:'+JSON.stringify(cleared)+',notice:"Word found"};e.source.postMessage({type:"elf-arcade-state",requestKey:m.requestKey,receipt:{state,seq,status:"active"}},"*")}});</script>');return;}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.end(await readFile(f));
 }catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
try{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){const browser=await engine.launch({headless:true,...(name==='chromium'&&process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']}: {})});try{
 const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});p.setDefaultTimeout(10000);let errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto(base+'/fixture');const f=p.frameLocator('iframe');
 await f.locator('#board [data-cell="0"]:not(:disabled)').waitFor();
 for(const i of path)await f.locator('[data-cell="'+i+'"]').click();
 await f.locator('#notice').filter({hasText:'Tap the grid to retry'}).waitFor();await f.locator('[data-cell="15"]').click({force:true});assert.equal(await f.locator('#hint,#clearSelection').count(),0);
 await f.locator('#words .found').filter({hasText:answer}).waitFor();
 const calls=await p.evaluate(()=>window.received);assert.deepEqual(calls[0].action,{type:'word',path,probe:true});assert.equal(calls[0].requestKey,calls[1].requestKey);assert.equal(calls.length,2);assert.equal(await f.locator('#board .gone').count(),cleared.length);assert.deepEqual(errors,[]);
 console.log(name,'Word Salad native tile selection, server-path validation relay, reliable same-key retry and cleared state');
 }finally{await browser.close()}}}finally{server.close()}
