import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
const challenges={'ice-links':{"version":1,"level":"medium","nodes":[{"x":1,"y":0,"n":1},{"x":3,"y":0,"n":3},{"x":5,"y":0,"n":3},{"x":6,"y":0,"n":3},{"x":0,"y":2,"n":1},{"x":0,"y":3,"n":3},{"x":1,"y":3,"n":4},{"x":2,"y":3,"n":4},{"x":3,"y":3,"n":7},{"x":6,"y":3,"n":2},{"x":0,"y":4,"n":2},{"x":0,"y":5,"n":3},{"x":0,"y":6,"n":4},{"x":3,"y":6,"n":5},{"x":5,"y":6,"n":1}],"edges":[{"a":0,"b":1,"cross":[]},{"a":0,"b":6,"cross":[]},{"a":1,"b":2,"cross":[]},{"a":1,"b":8,"cross":[]},{"a":2,"b":3,"cross":[]},{"a":2,"b":14,"cross":[12]},{"a":3,"b":9,"cross":[]},{"a":4,"b":5,"cross":[]},{"a":5,"b":6,"cross":[]},{"a":5,"b":10,"cross":[]},{"a":6,"b":7,"cross":[]},{"a":7,"b":8,"cross":[]},{"a":8,"b":9,"cross":[5]},{"a":8,"b":13,"cross":[]},{"a":10,"b":11,"cross":[]},{"a":11,"b":12,"cross":[]},{"a":12,"b":13,"cross":[]},{"a":13,"b":14,"cross":[]}]},'santas-arrow-escape':{"level":3,"cols":9,"rows":12,"paths":[{"id":0,"points":[[5,0],[5,1],[4,1],[4,0]],"color":4},{"id":7,"points":[[3,4],[3,3],[2,3],[2,2],[2,1]],"color":3},{"id":14,"points":[[8,9],[8,10],[7,10],[7,11],[8,11]],"color":2},{"id":1,"points":[[0,9],[1,9],[1,10],[0,10]],"color":1},{"id":8,"points":[[8,8],[7,8],[7,7],[8,7]],"color":0},{"id":15,"points":[[1,2],[1,3],[0,3],[0,4],[1,4],[1,5],[0,5]],"color":4},{"id":2,"points":[[3,2],[3,1],[3,0]],"color":3},{"id":9,"points":[[1,0],[1,1],[0,1],[0,0]],"color":2},{"id":16,"points":[[6,4],[6,3],[5,3],[5,2],[4,2]],"color":1},{"id":3,"points":[[7,4],[8,4],[8,3],[8,2],[7,2],[6,2]],"color":0},{"id":10,"points":[[6,1],[7,1],[7,0],[6,0]],"color":4},{"id":17,"points":[[2,11],[2,10],[2,9],[2,8],[3,8],[3,9]],"color":3},{"id":4,"points":[[2,4],[2,5],[2,6],[3,6],[3,5]],"color":2},{"id":11,"points":[[7,6],[8,6],[8,5]],"color":1},{"id":18,"points":[[4,10],[5,10],[5,9],[6,9],[6,8],[6,7]],"color":0},{"id":5,"points":[[4,11],[5,11],[6,11],[6,10]],"color":4},{"id":12,"points":[[4,6],[4,5],[4,4],[4,3]],"color":3},{"id":19,"points":[[5,7],[5,8],[4,8],[4,9]],"color":2},{"id":6,"points":[[0,7],[1,7],[1,8],[0,8]],"color":1},{"id":13,"points":[[2,7],[3,7],[4,7]],"color":0}],"version":1}};
const iceAnswer=[0,1,1,2,2,0,1,1,1,1,2,2,1,2,1,2,2,1];
const root=process.cwd(),mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.svg':'image/svg+xml','.css':'text/css','.png':'image/png','.webp':'image/webp'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 const game=u.searchParams.get('game'),path=game==='ice-links'?'arcade-ranked-ice-links':'arcade-ranked-arrow-escape';
 res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/'+path+'/index.html"></iframe><script>window.received=[];addEventListener("message",e=>{if(e.source!==document.querySelector("iframe").contentWindow||e.origin!=="null")return;if(e.data?.type==="elf-arcade-ready"){e.source.postMessage({type:"elf-arcade-init",game:'+JSON.stringify(game)+',challenge:'+JSON.stringify(challenges[game])+'},"*")}else if(e.data?.type==="elf-arcade-finish")window.received.push(e.data)});</script>');return;}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep))throw Error('bad path');const info=await stat(f);if(!info.isFile())throw Error('not found');
 res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.end(await readFile(f));
 }catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
function free(b,p){const [a,h]=p.points.slice(-2),dx=h[0]-a[0],dy=h[1]-a[1];for(let x=h[0]+dx,y=h[1]+dy;x>=0&&x<b.cols&&y>=0&&y<b.rows;x+=dx,y+=dy){if(b.paths.some(q=>q!==p&&q.points.some(([px,py])=>px===x&&py===y)))return false;}return true;}
try{
 for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch({headless:true});try{
 const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true,reducedMotion:'reduce'});p.setDefaultTimeout(12000);let errors=[];p.on('pageerror',e=>errors.push(String(e)));const f=p.frameLocator('iframe');
 await p.goto(base+'/fixture?game=ice-links');await f.locator('#board[data-ready="true"]').waitFor();assert.equal(await f.locator('#hintBtn').isDisabled(),true);
 const edges=challenges['ice-links'].edges;
 for(let i=0;i<edges.length;i++)for(let k=0;k<iceAnswer[i];k++){
  await f.locator('[data-island="'+edges[i].a+'"]').click();await f.locator('[data-island="'+edges[i].b+'"]').click();
 }
 await p.waitForFunction(()=>window.received.length===1);assert.deepEqual(await p.evaluate(()=>window.received[0].trace),iceAnswer);
 assert.deepEqual(errors,[]);console.log(name,'Ice Links native SVG game completed server-owned graph without answer data');
 await p.goto(base+'/fixture?game=santas-arrow-escape');await f.locator('#playBtn:not(:disabled)').click();assert.equal(await f.locator('#hintBtn').isDisabled(),true);
 const b=structuredClone(challenges['santas-arrow-escape']),trace=[];const canvas=f.locator('#board');
 while(b.paths.length){const a=b.paths.find(x=>free(b,x));assert(a);const rect=await canvas.boundingBox(),cell=Math.min((rect.width-21)/b.cols,(rect.height-20)/b.rows);const h=a.points.at(-1);const x=(rect.width-cell*b.cols)/2+(h[0]+.5)*cell,y=(rect.height-cell*b.rows)/2+(h[1]+.5)*cell;
 await canvas.click({position:{x,y}});trace.push(a.id);b.paths.splice(b.paths.indexOf(a),1);
 await f.locator('#remaining').filter({hasText:new RegExp('^'+b.paths.length+'$')}).waitFor();
 }
 await p.waitForFunction(()=>window.received.length===1);assert.deepEqual(await p.evaluate(()=>window.received[0].trace),trace);
 assert.deepEqual(errors,[]);console.log(name,'Arrow Escape native canvas game completed all twenty legal exits');
 }finally{await browser.close()}
 }
}finally{server.close()}
