import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const challenges={'ice-links':{"version":1,"level":"medium","nodes":[{"x":1,"y":0,"n":1},{"x":3,"y":0,"n":3},{"x":5,"y":0,"n":3},{"x":6,"y":0,"n":3},{"x":0,"y":2,"n":1},{"x":0,"y":3,"n":3},{"x":1,"y":3,"n":4},{"x":2,"y":3,"n":4},{"x":3,"y":3,"n":7},{"x":6,"y":3,"n":2},{"x":0,"y":4,"n":2},{"x":0,"y":5,"n":3},{"x":0,"y":6,"n":4},{"x":3,"y":6,"n":5},{"x":5,"y":6,"n":1}],"edges":[{"a":0,"b":1,"cross":[]},{"a":0,"b":6,"cross":[]},{"a":1,"b":2,"cross":[]},{"a":1,"b":8,"cross":[]},{"a":2,"b":3,"cross":[]},{"a":2,"b":14,"cross":[12]},{"a":3,"b":9,"cross":[]},{"a":4,"b":5,"cross":[]},{"a":5,"b":6,"cross":[]},{"a":5,"b":10,"cross":[]},{"a":6,"b":7,"cross":[]},{"a":7,"b":8,"cross":[]},{"a":8,"b":9,"cross":[5]},{"a":8,"b":13,"cross":[]},{"a":10,"b":11,"cross":[]},{"a":11,"b":12,"cross":[]},{"a":12,"b":13,"cross":[]},{"a":13,"b":14,"cross":[]}]},'santas-arrow-escape':{"level":3,"cols":9,"rows":12,"paths":[{"id":0,"points":[[5,0],[5,1],[4,1],[4,0]],"color":4},{"id":7,"points":[[3,4],[3,3],[2,3],[2,2],[2,1]],"color":3},{"id":14,"points":[[8,9],[8,10],[7,10],[7,11],[8,11]],"color":2},{"id":1,"points":[[0,9],[1,9],[1,10],[0,10]],"color":1},{"id":8,"points":[[8,8],[7,8],[7,7],[8,7]],"color":0},{"id":15,"points":[[1,2],[1,3],[0,3],[0,4],[1,4],[1,5],[0,5]],"color":4},{"id":2,"points":[[3,2],[3,1],[3,0]],"color":3},{"id":9,"points":[[1,0],[1,1],[0,1],[0,0]],"color":2},{"id":16,"points":[[6,4],[6,3],[5,3],[5,2],[4,2]],"color":1},{"id":3,"points":[[7,4],[8,4],[8,3],[8,2],[7,2],[6,2]],"color":0},{"id":10,"points":[[6,1],[7,1],[7,0],[6,0]],"color":4},{"id":17,"points":[[2,11],[2,10],[2,9],[2,8],[3,8],[3,9]],"color":3},{"id":4,"points":[[2,4],[2,5],[2,6],[3,6],[3,5]],"color":2},{"id":11,"points":[[7,6],[8,6],[8,5]],"color":1},{"id":18,"points":[[4,10],[5,10],[5,9],[6,9],[6,8],[6,7]],"color":0},{"id":5,"points":[[4,11],[5,11],[6,11],[6,10]],"color":4},{"id":12,"points":[[4,6],[4,5],[4,4],[4,3]],"color":3},{"id":19,"points":[[5,7],[5,8],[4,8],[4,9]],"color":2},{"id":6,"points":[[0,7],[1,7],[1,8],[0,8]],"color":1},{"id":13,"points":[[2,7],[3,7],[4,7]],"color":0}],"version":1}};
const iceAnswer=[0,1,1,2,2,0,1,1,1,1,2,2,1,2,1,2,2,1];

const mazeChallenge={"version":1,"board":[[{"type":"L","rot":1,"fixed":true,"relic":null},{"type":"I","rot":3,"fixed":false,"relic":null},{"type":"T","rot":2,"fixed":true,"relic":null},{"type":"I","rot":2,"fixed":false,"relic":null},{"type":"T","rot":2,"fixed":true,"relic":null},{"type":"T","rot":3,"fixed":false,"relic":null},{"type":"L","rot":2,"fixed":true,"relic":null}],[{"type":"L","rot":3,"fixed":false,"relic":null},{"type":"I","rot":0,"fixed":false,"relic":"anchor"},{"type":"I","rot":1,"fixed":false,"relic":null},{"type":"T","rot":3,"fixed":false,"relic":null},{"type":"L","rot":2,"fixed":false,"relic":null},{"type":"T","rot":2,"fixed":false,"relic":null},{"type":"I","rot":1,"fixed":false,"relic":null}],[{"type":"T","rot":1,"fixed":true,"relic":null},{"type":"L","rot":0,"fixed":false,"relic":null},{"type":"T","rot":1,"fixed":true,"relic":null},{"type":"T","rot":2,"fixed":false,"relic":null},{"type":"T","rot":2,"fixed":true,"relic":null},{"type":"L","rot":0,"fixed":false,"relic":null},{"type":"T","rot":3,"fixed":true,"relic":null}],[{"type":"L","rot":2,"fixed":false,"relic":null},{"type":"L","rot":2,"fixed":false,"relic":null},{"type":"L","rot":0,"fixed":false,"relic":null},{"type":"L","rot":1,"fixed":false,"relic":null},{"type":"I","rot":3,"fixed":false,"relic":null},{"type":"T","rot":0,"fixed":false,"relic":null},{"type":"I","rot":0,"fixed":false,"relic":null}],[{"type":"T","rot":1,"fixed":true,"relic":null},{"type":"L","rot":3,"fixed":false,"relic":null},{"type":"T","rot":0,"fixed":true,"relic":null},{"type":"L","rot":2,"fixed":false,"relic":null},{"type":"T","rot":3,"fixed":true,"relic":null},{"type":"L","rot":3,"fixed":false,"relic":null},{"type":"T","rot":3,"fixed":true,"relic":null}],[{"type":"I","rot":0,"fixed":false,"relic":null},{"type":"T","rot":1,"fixed":false,"relic":null},{"type":"I","rot":0,"fixed":false,"relic":null},{"type":"I","rot":3,"fixed":false,"relic":null},{"type":"I","rot":0,"fixed":false,"relic":null},{"type":"L","rot":0,"fixed":false,"relic":null},{"type":"I","rot":2,"fixed":false,"relic":null}],[{"type":"L","rot":0,"fixed":true,"relic":null},{"type":"I","rot":3,"fixed":false,"relic":null},{"type":"T","rot":0,"fixed":true,"relic":null},{"type":"L","rot":2,"fixed":false,"relic":"lantern"},{"type":"T","rot":0,"fixed":true,"relic":null},{"type":"L","rot":2,"fixed":false,"relic":"compass"},{"type":"L","rot":3,"fixed":true,"relic":null}]],"spare":{"type":"L","rot":3,"fixed":false,"relic":null},"targets":["compass","lantern","anchor"],"position":{"r":0,"c":0},"home":{"r":0,"c":0},"max_turns":40},mazeProof=[{"rot":2,"side":"top","index":3,"row":3,"col":5},{"rot":1,"side":"left","index":3,"row":6,"col":5},{"rot":1,"side":"bottom","index":1,"row":3,"col":0},{"rot":0,"side":"bottom","index":5,"row":0,"col":2},{"rot":1,"side":"top","index":1,"row":1,"col":1},{"rot":0,"side":"right","index":1,"row":0,"col":0}];

function fixtureChallenge(){let tiles=[];for(let y=0;y<5;y++)for(let x=0;x<6;x++)tiles.push({id:tiles.length,x,y,z:0});for(let y=0;y<3;y++)for(let x=0;x<2;x++)tiles.push({id:tiles.length,x:x+2.5,y:y+1.5,z:1});
 let remaining=tiles.slice(),trace=[];const free=(t,a)=>!a.some(q=>q.z>t.z&&Math.abs(q.x-t.x)<1-1e-7&&Math.abs(q.y-t.y)<1-1e-7)&&(!a.some(q=>q.z===t.z&&q.x<t.x&&t.x-q.x<=1+1e-7&&Math.abs(q.y-t.y)<1-1e-7)||!a.some(q=>q.z===t.z&&q.x>t.x&&q.x-t.x<=1+1e-7&&Math.abs(q.y-t.y)<1-1e-7));while(remaining.length){let [a,b]=remaining.filter(t=>free(t,remaining));assert.ok(a&&b);a.face=b.face=trace.length%34;trace.push([a.id,b.id]);remaining=remaining.filter(t=>t!==a&&t!==b)}return {challenge:{version:1,level:0,cols:6,rows:5,tiles},trace}}
const fixtureRun=fixtureChallenge();


challenges['mahjong']=fixtureRun.challenge;
challenges['star-battle']={version:1,n:7,a:[0,0,0,0,0,0,0,0,1,1,0,0,2,2,1,1,0,0,0,0,2,3,3,3,3,0,0,2,3,3,3,4,0,0,2,3,3,3,4,6,5,5,3,3,6,6,6,5,5]};
challenges['shift-in-maze']=mazeChallenge;
const paths={'mahjong':'arcade-mahjong','star-battle':'arcade-star-battle','ice-links':'arcade-ranked-ice-links','santas-arrow-escape':'arcade-ranked-arrow-escape','shift-in-maze':'arcade-ranked-shift-maze'};
const root=process.cwd(),mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.svg':'image/svg+xml','.css':'text/css','.png':'image/png','.webp':'image/webp'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
  const game=u.searchParams.get('game'),path=paths[game];assert(path);
  res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><div id="host"></div><script>const game='+JSON.stringify(game)+', challenge='+JSON.stringify(challenges[game])+', source='+JSON.stringify('/games/'+path+'/index.html?arcade=ranked')+';window.latest=null;window.messages=[];window.restore=null;window.openGame=function(checkpoint=null){window.restore=checkpoint;window.latest=null;window.messages=[];let old=document.querySelector("iframe");old?.remove();let f=document.createElement("iframe");f.sandbox="allow-scripts";f.src=source;document.getElementById("host").append(f)};window.addEventListener("message",e=>{if(e.source!==document.querySelector("iframe")?.contentWindow||e.origin!=="null")return;const d=e.data;if(d?.type==="elf-arcade-ready"){e.source.postMessage({type:"elf-arcade-init",game,challenge,checkpoint:window.restore},"*");return}if(d?.type==="elf-arcade-run-checkpoint")window.latest=d.checkpoint;window.messages.push(d)});window.openGame();</script>');return;
 }
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');
 res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.end(await readFile(f));
}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
function stars(a){function solve(row,placed){if(row===7)return placed;for(let col=0;col<7;col++){let i=row*7+col;if(placed.some(p=>p%7===col||a[p]===a[i]||(Math.abs(Math.floor(p/7)-row)<=1&&Math.abs(p%7-col)<=1)))continue;const r=solve(row+1,[...placed,i]);if(r)return r}return null}return solve(0,[])}
function free(b,p){const [a,h]=p.points.slice(-2),dx=h[0]-a[0],dy=h[1]-a[1];for(let x=h[0]+dx,y=h[1]+dy;x>=0&&x<b.cols&&y>=0&&y<b.rows;x+=dx,y+=dy){if(b.paths.some(q=>q!==p&&q.points.some(([px,py])=>px===x&&py===y)))return false;}return true}
const latest=p=>p.evaluate(()=>window.latest);
async function ready(p){await p.waitForFunction(()=>window.latest?.version===1)}
// Legacy and endurance handlers share an iframe; the inactive handler may ack null.
async function flush(p){
 await p.evaluate(()=>document.querySelector('iframe').contentWindow.postMessage({type:'elf-arcade-checkpoint-flush',token:'test-flush'},'*'));
 await p.waitForFunction(()=>window.messages.some(m=>m.type==='elf-arcade-checkpoint-flush-ack'&&m.token==='test-flush'&&m.checkpoint));
 return p.evaluate(()=>window.messages.findLast(m=>m.type==='elf-arcade-checkpoint-flush-ack'&&m.token==='test-flush'&&m.checkpoint).checkpoint)
}
async function reopen(p,checkpoint){await p.evaluate(c=>window.openGame(c),checkpoint);await ready(p);const next=await latest(p);assert(next.elapsed_ms>=checkpoint.elapsed_ms&&next.elapsed_ms-checkpoint.elapsed_ms<1500,'active time retained, not reset');const {elapsed_ms:a,...rest}=checkpoint,{elapsed_ms:b,...after}=next;assert.deepEqual(after,rest,'restored exact checkpoint');return next}
async function finish(p,expected){await p.waitForFunction(()=>window.messages.some(m=>m.type==='elf-arcade-finish'));assert.deepEqual(await p.evaluate(()=>window.messages.find(m=>m.type==='elf-arcade-finish').trace),expected)}
async function malformed(p,checkpoint,patch={version:99}){await p.evaluate(c=>window.openGame(c),{...checkpoint,...patch});await p.waitForFunction(()=>window.messages.some(m=>m.type==='elf-arcade-checkpoint-rejected'));assert.equal(await p.evaluate(()=>window.messages.some(m=>m.type==='elf-arcade-finish')),false)}
try{
 for(const [name,engine] of [['chromium',chromium],['webkit',webkit]].filter(([n])=>!process.env.ENGINE||process.env.ENGINE===n)){
  const browser=await engine.launch(name==='chromium'&&process.env.CHROME_PATH?{headless:true,executablePath:process.env.CHROME_PATH,args:['--mute-audio']}:{headless:true});
  try{
   const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true,reducedMotion:'reduce'});p.setDefaultTimeout(12000);
   // Test-only audio mute on both engines, including all child frames; never change system volume.
   await p.addInitScript(()=>{
    if(window.HTMLMediaElement){const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...a){this.muted=true;return play.apply(this,a)};document.addEventListener('play',e=>{if(e.target instanceof HTMLMediaElement)e.target.muted=true},true)}
    if(window.AudioNode&&window.AudioDestinationNode){const connect=AudioNode.prototype.connect;AudioNode.prototype.connect=function(target,...a){if(target instanceof AudioDestinationNode)return target;return connect.call(this,target,...a)}}
   });
   const errors=[];p.on('pageerror',e=>{errors.push(String(e));console.error(name,'pageerror',String(e))});const f=p.frameLocator('iframe');let cp;
   if(!process.env.TABLE_ONLY||process.env.TABLE_ONLY==='mahjong'){
   // Mahjong: select, persist accepted pair before animation, reconstruct full legal removals, finish.
   await p.goto(base+'/fixture?game=mahjong');await ready(p);
   const matchTrace=fixtureRun.trace;
   assert.equal(matchTrace.length,18);
   await f.locator('.tile[data-id="'+matchTrace[0][0]+'"]').click();
   await p.waitForFunction(id=>window.latest?.selected===id,matchTrace[0][0]);
   cp=await flush(p);await reopen(p,cp);assert.equal(await f.locator('.tile.sel').getAttribute('data-id'),String(matchTrace[0][0]));
   await f.locator('.tile[data-id="'+matchTrace[0][1]+'"]').click();
   await p.waitForFunction(()=>window.latest?.trace.length===1);cp=await latest(p);await reopen(p,cp);
   assert.equal(await f.locator('.tile').count(),34);
   for(const [a,b] of matchTrace.slice(1)){await f.locator('.tile[data-id="'+a+'"]').click();await f.locator('.tile[data-id="'+b+'"]').click();await f.locator('.tile[data-id="'+a+'"]').waitFor({state:'detached'})}
   await finish(p,matchTrace);await malformed(p,cp,{trace:[[0,0]]});console.log(name,'Mahjong checkpoint/resume/finish/malformed PASS');
   }
   if(!process.env.TABLE_ONLY||process.env.TABLE_ONLY==='star'){
   // Star Battle: selection mode, marks, undo history and completed trace survive.
   await p.goto(base+'/fixture?game=star-battle');await ready(p);
   const solution=stars(challenges['star-battle'].a),mark=Array.from({length:49},(_,i)=>i).find(i=>!solution.includes(i));
   await f.locator('#mark').click();await f.locator('[data-cell="'+mark+'"]').click();
   await p.waitForFunction(i=>window.latest?.cells[i]===2,mark);cp=await flush(p);await reopen(p,cp);
   assert.equal(await f.locator('#mark').getAttribute('aria-pressed'),'true');
   await f.locator('#undo').click();await p.waitForFunction(i=>window.latest?.cells[i]===0,mark);
   await f.locator('#star').click();for(const i of solution)await f.locator('[data-cell="'+i+'"]').click();
   await finish(p,solution);await malformed(p,cp,{cells:[9]});console.log(name,'Star Battle marks/undo/mode/checkpoint/finish PASS');
   }
   if(!process.env.TABLE_ONLY||process.env.TABLE_ONLY==='ice'){
   // Ice Links: non-crossing edge values, selection and undo history.
   await p.goto(base+'/fixture?game=ice-links');await ready(p);
   const edges=challenges['ice-links'].edges;
   const first=iceAnswer.findIndex(x=>x>0),e=edges[first];
   await f.locator('[data-island="'+e.a+'"]').click();await f.locator('[data-island="'+e.b+'"]').click();
   await p.waitForFunction(i=>window.latest?.values[i]===1,first);cp=await flush(p);await reopen(p,cp);
   await f.locator('[data-island="0"]').press('Backspace');await p.waitForFunction(i=>window.latest?.values[i]===0,first);
   for(let i=0;i<edges.length;i++)for(let k=0;k<iceAnswer[i];k++){await f.locator('[data-island="'+edges[i].a+'"]').click();await f.locator('[data-island="'+edges[i].b+'"]').click()}
   await finish(p,iceAnswer);await malformed(p,cp,{values:cp.values.map(()=>9)});console.log(name,'Ice Links checkpoint/undo/non-crossing completion PASS');
   }
   if(!process.env.TABLE_ONLY||process.env.TABLE_ONLY==='arrow'){
   // Arrow Escape: accepted in-flight trace is recoverable without another tap or timer reset.
   await p.goto(base+'/fixture?game=santas-arrow-escape');await ready(p);await f.locator('#playBtn:not(:disabled)').click();
   let b=structuredClone(challenges['santas-arrow-escape']),trace=[];const canvas=f.locator('#board');
   while(b.paths.length){
    const a=b.paths.find(x=>free(b,x));assert(a);const rect=await canvas.boundingBox(),cell=Math.min((rect.width-21)/b.cols,(rect.height-20)/b.rows),h=a.points.at(-1);
    await canvas.click({position:{x:(rect.width-cell*b.cols)/2+(h[0]+.5)*cell,y:(rect.height-cell*b.rows)/2+(h[1]+.5)*cell}});
    trace.push(a.id);b.paths.splice(b.paths.indexOf(a),1);
    if(trace.length===1){await p.waitForFunction(()=>window.latest?.trace.length===1);cp=await latest(p);await reopen(p,cp);}
    await f.locator('#remaining').filter({hasText:new RegExp('^'+b.paths.length+'$')}).waitFor();
   }
   await finish(p,trace);await malformed(p,cp,{trace:['not-a-path']});console.log(name,'Arrow Escape in-flight checkpoint/reconstructed board/finish PASS');
   }
   if(!process.env.TABLE_ONLY||process.env.TABLE_ONLY==='maze'){
   // Maze: rotated unshifted spare, pending shift and accepted movement reconstruct legal board.
   await p.goto(base+'/fixture?game=shift-in-maze');await ready(p);
   for(let i=0;i<mazeProof.length;i++){
    const turn=mazeProof[i],spare=f.locator('#spareTile .tileRaster');let rot=Number((await spare.getAttribute('style')).match(/--tile-rot:(\d+)/)[1]);
    for(let j=0;j<(turn.rot-rot+4)%4;j++)await f.locator('#rotateRight').click();
    if(i===0){cp=await flush(p);await reopen(p,cp);assert.equal(Number((await spare.getAttribute('style')).match(/--tile-rot:(\d+)/)[1]),turn.rot);await p.waitForTimeout(300)}
    await f.locator('.insertBtn[data-side="'+turn.side+'"][data-index="'+turn.index+'"]:not(:disabled)').click();
    if(i===0){await p.waitForTimeout(300);await p.waitForFunction(()=>window.latest?.pending!==null);cp=await flush(p);await reopen(p,cp)}
    await f.locator('.cell[data-r="'+turn.row+'"][data-c="'+turn.col+'"]:not(:disabled)').click();
    if(i===0){await p.waitForFunction(()=>window.latest?.trace.length===1);cp=await latest(p);await reopen(p,cp)}
    await f.locator('#timerValue').filter({hasText:new RegExp('^'+(i+1)+' / 40$')}).waitFor();
   }
   await finish(p,mazeProof);await malformed(p,cp,{trace:[{rot:17,side:'top',index:3,row:0,col:0}]});assert.deepEqual(errors,[]);console.log(name,'Shifting Maze pre-rotation/shift/in-flight pawn checkpoint/finish PASS');
   }
  }finally{await browser.close()}
 }
}finally{server.close()}
