import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const initial={phase:'battle',tiles:[null,'QUEEN','ROOK','BISHOP','GOLD','SILVER','PLATINUM','PALLADIUM','LEMON','LIME','ORANGE','GRAPEFRUIT','VIOLIN','VIOLA','CELLO','HARP'].map((text,id)=>({id,text})),seal:{id:0,code:'LJOH',shift:1,length:4},solved:[],revealed:[],mistakes:0,seal_errors:0,notice:''};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-fourfold/index.html"></iframe><script>window.received=[];let state='+JSON.stringify(initial)+',seq=0;const frame=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){e.source.postMessage({type:"elf-arcade-init",game:"fourfold",challenge:{version:1,...state},seq},"*")}else if(m.type==="elf-arcade-action"){window.received.push(m);seq++;if(m.action.type==="unlock"&&m.action.answer!=="KING"){state={...state,seal_errors:state.seal_errors+1,notice:"Not unlocked yet."}}else if(m.action.type==="unlock"){state={...state,seal:null,tiles:state.tiles.map(t=>t.id===0?{id:0,text:"KING"}:t),notice:"Tile revealed!"}}else{state={...state,tiles:state.tiles.filter(t=>!m.action.tiles.includes(t.id)),solved:[{name:"CHESS PIECES",words:["KING","QUEEN","ROOK","BISHOP"]}],notice:"Connection found!"}}e.source.postMessage({type:"elf-arcade-state",requestKey:m.requestKey,receipt:{state,seq,status:"active"}},"*")}});</script>');return;}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.end(await readFile(f));
 }catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
try{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){const browser=await engine.launch({headless:true});try{
 const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});p.setDefaultTimeout(12000);let errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto(base+'/fixture');const f=p.frameLocator('iframe');
 await f.locator('[data-tile="0"].locked').waitFor();assert.equal(await f.getByText('KING',{exact:true}).count(),0,'Sealed answer not rendered before server unlock');
 await f.locator('[data-tile="0"]').click();await f.locator('#cipherAnswer').fill('LION');await f.locator('#miniSubmit').click();await f.locator('#miniError').filter({hasText:'Not unlocked'}).waitFor();
 await f.locator('#cipherAnswer').fill('KING');await f.locator('#miniSubmit').click();await f.locator('[data-tile="0"]').filter({hasText:'KING'}).waitFor();assert.equal(await f.locator('#miniOverlay').isVisible(),false);
 for(let i=0;i<4;i++)await f.locator('[data-tile="'+i+'"]').click();await f.locator('#submit:not(:disabled)').click();await f.locator('#solved .solvedRow').filter({hasText:'CHESS PIECES'}).waitFor();assert.equal(await f.locator('#board [data-tile]').count(),12);
 const calls=await p.evaluate(()=>window.received);assert.deepEqual(calls.map(x=>x.action),[{type:'unlock',answer:'LION'},{type:'unlock',answer:'KING'},{type:'group',tiles:[0,1,2,3]}]);assert.deepEqual(errors,[]);
 console.log(name,'FourFold native cipher interaction, hidden answer, rejection recovery and server validated group');
 }finally{await browser.close()}}}finally{server.close()}
