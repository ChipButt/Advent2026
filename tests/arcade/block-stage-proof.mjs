import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
import {verifyBlockReplay} from '../../supabase/functions/_shared/arcade-block-replay.mjs';
const root=process.cwd(),dir=process.env.BLOCK_PROOF_DIR||'/tmp/block-stage-proof';
await mkdir(dir,{recursive:true});
const golden=JSON.parse(await readFile('tests/arcade/replay-parent-goldens.json','utf8')).find(x=>x.verified.version==='block-breaker-replay-v1');
assert.deepEqual(verifyBlockReplay(golden.seed,golden.trace,161000),golden.verified);
const hook=`
window.blockStageProof=(trace,target)=>{
 eaHelpPaused=true; const map=new Map(trace.actions.map(a=>[a[0],a]));
 while(tick<trace.ticks && levelIndex<target && !submitted){
   simMs=tick*1000/60;
   const a=map.get(tick);
   if(a){const [_,x,m,launch]=a;mask=m;if(x>=0)movePaddleTo(x/10,simMs);if(launch)launchStuck();}
   keyLeft=!!(mask&1);keyRight=!!(mask&2);
   tick++;simMs=tick*1000/60;update(1/60,simMs);
   if(tick>=9600&&!['victory','gameOver'].includes(state))finishRun(false);
   if(['victory','gameOver'].includes(state))submit();
 }
 render(simMs);
 return {tick,score,state,levelIndex,lives,bricks:breakableRemaining};
};
`;
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff':'font/woff','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');
 if(u.pathname==='/fixture'){res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-block-breaker/index.html?gesturePilot=1"></iframe><script>const frame=document.querySelector("iframe");addEventListener("message",e=>{if(e.source===frame.contentWindow&&e.data.type==="elf-arcade-ready")e.source.postMessage({type:"elf-arcade-init",game:"block-breaker",challenge:{version:"block-breaker-replay-v1",seed:'+golden.seed+',tick_hz:60,max_ticks:9600}},"*")})</script>');return}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');
 if(u.pathname==='/games/arcade-ranked-block-breaker/game.js'){const js=await readFile(f,'utf8');assert.match(js,/\}\)\(\);\s*$/);res.end(js.replace(/\}\)\(\);\s*$/,hook+'\n})();'));return}
 res.end(await readFile(f));
 }catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
try {
 const page=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.clock.install();await page.goto(base+'/fixture');
 const frame=page.frames().find(f=>f.url().includes('arcade-ranked-block-breaker'));assert.ok(frame);
 await frame.waitForFunction(()=>typeof window.blockStageProof==='function'&&!document.querySelector('#startGameButton').disabled);
 assert.equal(await frame.evaluate(async()=>{const f=await document.fonts.load('16px "Elfington Pixel"');return f.length>0&&f.every(x=>x.status==='loaded')}),true,'Native arcade pixel font loaded');
 await frame.evaluate(()=>{window.elfArcadeDisplayPoints=x=>Math.floor(x*10/600);window.elfArcadeHelpPause(true);document.querySelector('#startGameButton').click()});
 const counts=[6,8,10,12,15,18,21,26];let prev=0;
 for(let n=0;n<=8;n++){
   const data=await frame.evaluate(({trace,target})=>window.blockStageProof(trace,target),{trace:golden.trace,target:n});
   assert.equal(data.levelIndex,n);assert.ok(data.tick>=prev);prev=data.tick;
   if(n<8){assert.equal(data.bricks,counts[n]);assert.equal(data.state,'ready');await page.screenshot({path:dir+'/stage-'+(n+1)+'.png'});}
   else {assert.equal(data.score,golden.verified.score);assert.equal(data.tick,golden.verified.ticks);assert.equal(data.state,'victory');await page.screenshot({path:dir+'/victory.png'});}
   console.log('BLOCK_STAGE_ACTUAL',n+1,data);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
