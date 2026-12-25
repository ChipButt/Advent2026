import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
const initial={"phase":"battle","board":[[null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null,null,null]],"tray":[{"cells":[[0,0]],"color":"red","used":false},{"cells":[[0,0]],"color":"green","used":false},{"cells":[[0,0]],"color":"blue","used":false}],"score":0,"placements":0,"max_placements":60,"notice":""};
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-festive-blocks/index.html"></iframe><script>window.received=[];let state='+JSON.stringify(initial)+',seq=0;const frame=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){e.source.postMessage({type:"elf-arcade-init",game:"festive-blocks",challenge:{version:1,...state},seq},"*")}else if(m.type==="elf-arcade-action"){window.received.push(m);if(window.received.length===1){e.source.postMessage({type:"elf-arcade-action-error",requestKey:m.requestKey,message:"Connection lost",retryable:true},"*");return;}seq++;const a=m.action;state.board[a.row][a.col]=state.tray[a.slot].color;state.tray[a.slot].used=true;state.score+=10;state.placements++;e.source.postMessage({type:"elf-arcade-state",requestKey:m.requestKey,receipt:{state,seq,status:"active"}},"*")}});</script>');return;}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.end(await readFile(f));
 }catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
try{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){const browser=await engine.launch({headless:true});try{
 const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});p.setDefaultTimeout(10000);let errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto(base+'/fixture');const f=p.frameLocator('iframe');const canvas=f.locator('#gameCanvas');await canvas.waitFor();await f.locator('#toast').filter({hasText:'PLACE THE NEXT PIECE'}).waitFor();
 const b=await canvas.boundingBox();function xy(x,y){return{x:b.x+x*b.width/390,y:b.y+y*b.height/650}}
 async function drag(slot,col){const a=xy([14,140,266][slot]+55,535),z=xy(46.5+col*30+13.5,105+13.5+66);await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(z.x,z.y,{steps:16});await p.mouse.up()}
 await drag(0,0);await f.locator('#arcadeRetry:visible').click();await p.waitForFunction(()=>window.received.length===2);
 await f.locator('#toast').filter({hasText:'PLACE THE NEXT PIECE'}).waitFor();
 await drag(1,1);await p.waitForFunction(()=>window.received.length===3);
 const calls=await p.evaluate(()=>window.received);assert.deepEqual(calls[0].action,{type:'place',slot:0,row:0,col:0});assert.equal(calls[0].requestKey,calls[1].requestKey);assert.deepEqual(calls[2].action,{type:'place',slot:1,row:0,col:1});assert.deepEqual(errors,[]);
 console.log(name,'Festive Blocks native canvas drag coordinates, server placement and same-key retry');
 }finally{await browser.close()}}}finally{server.close()}
