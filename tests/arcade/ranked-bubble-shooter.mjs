import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
import {verifyBubbleReplay,VERSION} from '../../supabase/functions/_shared/arcade-bubble-replay.mjs';
const golden={"seed":1,"trace":{"ticks":525,"actions":[[0,"fire",-191768],[35,"fire",-141709],[70,"fire",-193334],[110,"fire",-162239],[145,"fire",-188587],[185,"fire",-194863],[220,"fire",-197104],[245,"fire",-193334],[275,"fire",-174433],[305,"fire",-197104],[330,"fire",-200588],[365,"fire",-162239],[400,"fire",-193334],[440,"fire",-162239],[470,"fire",-169585],[495,"fire",-165092],[515,"fire",-170744]]},"verified":{"version":"bubble-replay-v1","ticks":525,"score":10039,"objective":9,"eligible":true,"terminal":"lose"}};
const start=performance.now();assert.deepEqual(verifyBubbleReplay(golden.seed,golden.trace,160000),golden.verified);assert(performance.now()-start<1500);
assert.throws(()=>verifyBubbleReplay(golden.seed,{...golden.trace,score:9999},160000),/shape/);
assert.throws(()=>verifyBubbleReplay(golden.seed,golden.trace,100),/timing/);
const bad=structuredClone(golden.trace);bad.actions[0]=[0,'fire',0];assert.throws(()=>verifyBubbleReplay(golden.seed,bad,160000),/action/);
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-bubble-shooter/index.html"></iframe><script>window.received=[];const frame=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){e.source.postMessage({type:"elf-arcade-init",game:"gift-bubble-shooter",challenge:{version:"bubble-replay-v1",seed:1,max_ticks:9600,tick_hz:60}},"*")}else if(m.type==="elf-arcade-replay"){window.received.push(m)}});</script>');return;}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');let data=await readFile(f);if(u.pathname==='/games/arcade-ranked-bubble-shooter/game.js')data=data.toString().replace('document.getElementById(\'startBtn\').disabled=true;',"window.__bubbleFixture=()=>({board,phase,current,next,mode,shot});document.getElementById('startBtn').disabled=true;");res.end(data);
 }catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
try{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){const browser=await engine.launch({headless:true});try{
 const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});p.setDefaultTimeout(20000);let errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.clock.install();await p.goto(base+'/fixture');const f=p.frameLocator('iframe');await f.locator('#startBtn').click();const bb=await f.locator('#board').boundingBox();const at=(x,y)=>({x:bb.x+x*bb.width/480,y:bb.y+y*bb.height/760});
 const sw=at(381,714);await p.mouse.click(sw.x,sw.y);const frame=p.frames().find(x=>x.url().includes('arcade-ranked-bubble-shooter'));
 for(let i=0;i<160&&!(await p.evaluate(()=>window.received.length));i++){
  const state=await frame.evaluate(()=>window.__bubbleFixture());
  if(state.mode==='playing'&&!state.shot){
    let target=null;for(let r=state.board.length-1;r>=0&&!target;r--)for(let c=0;c<state.board[r].length;c++)if(state.board[r][c]?.k===state.current){target={r,c};break;}
    if(!target)await p.mouse.click(sw.x,sw.y);
    else {const a=at(42+target.c*44+((target.r+state.phase)&1)*22,106+target.r*38);await p.mouse.click(a.x,a.y);}
  }
  await p.clock.runFor(1000);
 }
 await p.waitForFunction(()=>window.received.length===1);
 const m=await p.evaluate(()=>window.received[0]);assert(m.trace.actions.some(a=>a[1]==='fire'));assert(m.trace.actions.some(a=>a[1]==='swap'));
 const v=verifyBubbleReplay(1,m.trace,160000);assert.equal(v.score,Number((await frame.evaluate(()=>document.getElementById('resultScore').textContent)).replace(/[^0-9]/g,'')));assert(v.objective>=1,'Native test should rescue at least one gift');assert.deepEqual(errs,[]);
 console.log(name,'native cannon aim/swap and exact score replay',v.score);
 }finally{await browser.close()}}}finally{server.close()}
