import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const challenge={version:2,art_version:'arcade-year-round-v1',grid:6,picture:'arcade-01',seed:'arcade-test-jigsaw',tokens:Array.from({length:36},(_,i)=>'fixture-token-'+i)};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-jigsaw/index.html"></iframe><script>window.received=[];const frame=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){e.source.postMessage({type:"elf-arcade-init",game:"jigsaw",challenge:'+JSON.stringify(challenge)+'},"*")}else if(m.type==="elf-arcade-finish"){window.received.push(m)}});</script>');return;}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');
 let data=await readFile(f);if(u.pathname==='/games/arcade-ranked-jigsaw/game.js'){data=data.toString().replace('puzzle=GameBoxJigsaw.create({','puzzle=window.__testPuzzle=GameBoxJigsaw.create({');}
 res.end(data);
 }catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
try{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){const browser=await engine.launch({headless:true});try{
 const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true,reducedMotion:'reduce'});p.setDefaultTimeout(15000);let errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto(base+'/fixture');const f=p.frameLocator('iframe');
 await f.locator('#startPuzzleButton').click();const frame=p.frames().find(x=>x.url().includes('arcade-ranked-jigsaw'));
 for(let i=0;i<36;i++){
  const piece=await frame.evaluate(()=>{const z=window.__testPuzzle;const a=z.pieces.filter(x=>!x.locked&&!x.anim).sort((a,b)=>b.z-a.z)[0];const b=z.canvas.getBoundingClientRect();return {x:b.x+(a.x+a.w*.5)*b.width/z.oldCssW,y:b.y+(a.y+a.h*.5)*b.height/z.oldCssH,tx:b.x+(a.targetX+a.w*.5)*b.width/z.oldCssW,ty:b.y+(a.targetY+a.h*.5)*b.height/z.oldCssH,id:a.id};});
  await p.mouse.move(piece.x,piece.y);await p.mouse.down();await p.mouse.move(piece.tx,piece.ty,{steps:5});await p.mouse.up();
  await frame.waitForFunction(id=>window.__testPuzzle.pieces[id].locked,piece.id);
 }
 await p.waitForFunction(()=>window.received.length===1);
 const m=await p.evaluate(()=>window.received[0]);assert.equal(m.trace.length,36);assert.equal(new Set(m.trace.map(a=>a[0])).size,36);assert(m.trace.every(a=>a[0]===challenge.tokens[a[1]*6+a[2]]&&a[3]**2+a[4]**2<=241**2));assert.deepEqual(errors,[]);
 console.log(name,'all 36 native picture pieces dragged and snapped; legal server trace');
 }finally{await browser.close()}}}finally{server.close()}
