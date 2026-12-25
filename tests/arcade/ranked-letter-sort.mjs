import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
const initial={phase:'ready',level:1,progress:0,score:0,streak:0,stamps:3,turn:0,correct:0,letter:null,issued_ms:0,duration_ms:0,notice:'',max_letters:30};
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-letter-sort/index.html"></iframe><script>window.received=[];let state='+JSON.stringify(initial)+',seq=0;const frame=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){if(location.search){seq=3;state={...state,phase:"battle",turn:4,score:400,progress:3,letter:{zone:"ice-bay",recipient:"IVY",address:"9 JINGLE LANE"},issued_ms:Date.now(),duration_ms:5200};e.source.postMessage({type:"elf-arcade-init",game:"santa-letter-sort",state,seq,server_now:new Date().toISOString()},"*")}else e.source.postMessage({type:"elf-arcade-init",game:"santa-letter-sort",challenge:{version:1,...state},seq},"*")}else if(m.type==="elf-arcade-action"){window.received.push(m);if(window.received.length===2){e.source.postMessage({type:"elf-arcade-action-error",requestKey:m.requestKey,message:"Connection lost",retryable:true},"*");return;}seq++;if(m.action.type==="begin"){state={...state,phase:"battle",turn:1,letter:{zone:"pine-woods",recipient:"MILO",address:"12 TINSEL LANE"},issued_ms:Date.now(),duration_ms:5200}}else{state={...state,turn:2,correct:1,score:125,streak:1,progress:1,notice:"DELIVERED!",letter:{zone:"toy-town",recipient:"IVY",address:"9 JINGLE LANE"},issued_ms:Date.now()}}e.source.postMessage({type:"elf-arcade-state",requestKey:m.requestKey,receipt:{state,seq,ack_seq:seq,status:"active",server_now:new Date().toISOString()}},"*")}});</script>');return;}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.end(await readFile(f));
 }catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
try{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){const browser=await engine.launch({headless:true});try{
 const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});p.setDefaultTimeout(10000);let errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto(base+'/fixture');const f=p.frameLocator('iframe');
 await f.locator('#startButton').click();await f.locator('#destinationLabel').filter({hasText:'PINE WOODS'}).waitFor();
 await f.locator('[data-zone="pine-woods"]').click();await f.getByRole('button',{name:'Retry connection'}).click();await f.locator('#destinationLabel').filter({hasText:'TOY TOWN'}).waitFor();
 assert.equal(await f.locator('#scoreLabel').textContent(),'00125');
 const calls=await p.evaluate(()=>window.received);assert.deepEqual(calls[0].action,{type:'begin'});assert.deepEqual(calls[1].action,{type:'sort',zone:'pine-woods'});assert.equal(calls[1].requestKey,calls[2].requestKey);await p.goto(base+'/fixture?resume=1');await f.locator('#destinationLabel').filter({hasText:'ICE BAY'}).waitFor();assert.equal(await f.locator('#scoreLabel').textContent(),'00400');assert.deepEqual(errors,[]);
 console.log(name,'native mailroom, correct route, authoritative points and same-key retry');
 }finally{await browser.close()}}}finally{server.close()}
