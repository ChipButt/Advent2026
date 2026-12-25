import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
const root=process.cwd(),mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.svg':'image/svg+xml','.css':'text/css','.png':'image/png','.webp':'image/webp','.ogg':'audio/ogg','.wav':'audio/wav'};
const challenges={
 'star-battle':{version:1,n:7,a:[0,0,0,0,0,0,0,0,1,1,0,0,2,2,1,1,0,0,0,0,2,3,3,3,3,0,0,2,3,3,3,4,0,0,2,3,3,3,4,6,5,5,3,3,6,6,6,5,5]},
 'christmas-potion-sort':{version:1,bottles:[[2,3,1,1],[1,1,2,0],[3,3,0,0],[2,2,0,3],[],[]],capacity:4,colors:4}
};
const server=createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://localhost');
  if(u.pathname==='/fixture'){
   const game=u.searchParams.get('game'),path=game==='star-battle'?'arcade-star-battle':'arcade-potion-sort';
   res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/'+path+'/index.html"></iframe><script>window.received=[];addEventListener("message",e=>{if(e.source!==document.querySelector("iframe").contentWindow||e.origin!=="null")return;if(e.data?.type==="elf-arcade-ready"){e.source.postMessage({type:"elf-arcade-init",game:'+JSON.stringify(game)+',challenge:'+JSON.stringify(challenges[game])+'},"*")}else if(e.data?.type==="elf-arcade-finish")window.received.push(e.data)});</script>');return;
  }
  const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep))throw Error('bad path');
  const info=await stat(f);if(!info.isFile())throw Error('not found');
  res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');
  res.end(await readFile(f));
 }catch{res.statusCode=404;res.end('Not found')}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
function stars(a){function solve(row,placed){if(row===7)return placed;for(let col=0;col<7;col++){let i=row*7+col;if(placed.some(p=>p%7===col||a[p]===a[i]||(Math.abs(Math.floor(p/7)-row)<=1&&Math.abs(p%7-col)<=1)))continue;const r=solve(row+1,[...placed,i]);if(r)return r}return null}return solve(0,[])}
try{
 for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await engine.launch({headless:true});
  try{
   const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});
   let errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto(base+'/fixture?game=star-battle');
   const f=p.frameLocator('iframe');await f.locator('#level').waitFor();
   await p.waitForFunction(()=>document.querySelector('iframe')!==null);
   await f.locator('#level:disabled').waitFor();
   assert.equal(await f.locator('#board [data-cell]').count(),49);
   const solution=stars(challenges['star-battle'].a);assert(solution);
   for(const i of solution)await f.locator('[data-cell="'+i+'"]').click();
   await p.waitForFunction(()=>window.received.length===1);
   assert.deepEqual(await p.evaluate(()=>window.received[0].trace),solution);
   await f.locator('[data-cell="'+solution[0]+'"]').click();assert.equal(await p.evaluate(()=>window.received.length),1);
   assert.deepEqual(errors,[]);console.log(name,'native Star Battle sandbox: exact challenge, legal trace and single completion');
   await p.goto(base+'/fixture?game=christmas-potion-sort');await f.locator('#restart:disabled').waitFor();
   assert.equal(await f.locator('#bottles [data-index]').count(),6);
   const t='0430130501101421253103';let trace=[];
   for(let k=0;k<t.length;k+=2){
    const from=+t[k],to=+t[k+1];trace.push([from,to]);
    await f.locator('#bottles [data-index="'+from+'"]').click();
    await f.locator('#bottles [data-index="'+to+'"]').click();
    await f.locator('#moves').filter({hasText:String(trace.length).padStart(2,'0')}).waitFor({timeout:10000});
   }
   await p.waitForFunction(()=>window.received.length===1);
   assert.deepEqual(await p.evaluate(()=>window.received[0].trace),trace);
   assert.equal(await f.locator('#hint').isDisabled(),true);
   assert.equal(await f.locator('#undo').isDisabled(),true);
   assert.deepEqual(errors,[]);console.log(name,'native Potion Sort sandbox: exact challenge, legal trace and single completion');
  }finally{await browser.close()}
 }
}finally{server.close()}
