// Executes actual native fixed-tick and rendering logic using a test-only
// closure adapter. The adapter is injected in the local test server only.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import fs from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
import {verifyBlockReplay,CONTROL_ALPHABET as B} from '../../supabase/functions/_shared/arcade-block-endurance-replay.mjs';
import {verifyInvadersReplay,CONTROL_ALPHABET as I} from '../../supabase/functions/_shared/arcade-invaders-endurance-replay.mjs';
const root=process.cwd(),mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff':'font/woff','.woff2':'font/woff2','.json':'application/json'};
const cases={
 'block-breaker':{version:'block-breaker-replay-v2',seed:7,trace:JSON.parse(fs.readFileSync('tests/arcade/block-endurance-golden.json','utf8')),verify:verifyBlockReplay,rate:600,start:'#startGameButton',score:'#resultScore'},
 'santa-invaders':{version:'invaders-replay-v2',seed:0,trace:JSON.parse(fs.readFileSync('tests/arcade/invaders-endurance-golden.json','utf8')),verify:verifyInvadersReplay,rate:350,start:'#primaryButton',score:'#endScore'}
};
const hookFor=id=>id==='block-breaker'? `
window.nativeFrozenStart=()=>{start.click();started=false;eaHelpPaused=true};
window.nativePlayPacked=packed=>{for(let i=0;i<packed.length&&!submitted;i+=2){if(boundaryPending)document.getElementById("stageContinue").click();const n=CONTROL_ALPHABET.indexOf(packed[i])*64+CONTROL_ALPHABET.indexOf(packed[i+1]),x=n>>3,bits=n&7;pendingX=x?(x-1)*10:-1;mask=bits&3;pendingLaunch=bits>>2;stepRankedTick();}render(simMs);return {tick,state,levelIndex,score,rankedScore,rankingExpired,controlsLength:controls.length,submitted};};
`:`
window.nativeFrozenStart=()=>{ui.primary.click();started=false};
window.nativePlayPacked=packed=>{for(let i=0;i<packed.length&&!submitted;i+=2){if(boundaryPending)document.getElementById("stageContinue").click();const n=CONTROL_ALPHABET.indexOf(packed[i])*64+CONTROL_ALPHABET.indexOf(packed[i+1]),x=n>>3,bits=n&7;pendingX=x?(x-1)*10:-1;mask=bits;pendingFireTap=false;stepRankedTick();}draw();return {tick,state:game.state,wave:game.wave,score:game.score,rankedScore,rankingExpired,controlsLength:controls.length,submitted};};
`;
const server=createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 const id=u.searchParams.get('game'),d=cases[id];assert.ok(d);res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden}iframe{border:0;width:100%;height:100dvh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-'+id+'/index.html?arcade=ranked&gesturePilot=1"></iframe><script>window.received=[];const f=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==f.contentWindow||e.origin!=="null")return;if(e.data.type==="elf-arcade-ready")e.source.postMessage({type:"elf-arcade-init",game:'+JSON.stringify(id)+',challenge:'+JSON.stringify({version:d.version,seed:d.seed,tick_hz:60,max_ticks:432000})+',display_policy:'+JSON.stringify({version:'score-v4',points_basis:'native',raw_score_step:d.rate})+'},"*");else if(e.data.type==="elf-arcade-replay"||e.data.type==="elf-arcade-ranked-prefix")window.received.push(e.data)});</script>');return}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');
 const m=u.pathname.match(/^\/games\/arcade-ranked-(block-breaker|santa-invaders)\/game\.js$/);if(m){const js=fs.readFileSync(f,'utf8');assert.match(js,/\}\)\(\);\s*$/);res.end(js.replace(/\}\)\(\);\s*$/,hookFor(m[1])+'\n})();'));return}
 res.end(fs.readFileSync(f));
}catch{res.statusCode=404;res.end('Not found')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});
try{
 for(const [id,d] of Object.entries(cases)){
  const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await p.goto(base+'/fixture?game='+id);const f=p.frames().find(f=>f.url().includes('/arcade-ranked-'+id+'/'));assert.ok(f);
  await f.waitForFunction(sel=>window.nativeFrozenStart&&!document.querySelector(sel).disabled,d.start);await f.evaluate(()=>window.nativeFrozenStart());
  const old=id==='block-breaker'?21600:9600,{trace,verified}=d.trace;
  const mid=await f.evaluate(data=>window.nativePlayPacked(data),trace.controls.slice(0,old*2));
  assert.equal(mid.tick,old);assert.equal(mid.submitted,false);assert.equal(mid.controlsLength,old*2);assert.equal(await p.evaluate(()=>window.received.length),0);
  const end=await f.evaluate(data=>window.nativePlayPacked(data),trace.controls.slice(old*2));
  await p.waitForFunction(()=>window.received.length===1);const message=await p.evaluate(()=>window.received[0]);
  assert.equal(message.type,'elf-arcade-replay');assert.equal(message.game,id);assert.deepEqual(message.trace,trace);assert.deepEqual(d.verify(d.seed,message.trace,7.2e6+250),verified);assert.equal(end.score,verified.score);assert.equal(end.submitted,true);assert.equal(Number((await f.locator(d.score).textContent()).replace(/[^0-9]/g,'')),Math.floor(verified.score*10/d.rate));assert.deepEqual(errors,[]);
  console.log('PASS v2 actual native packed simulation past old cutoff, exact verifier result',id,{mid,end,verified});await p.close();
 }
 // Actual 432000-tick live boundary. Block is naturally ready while the
 // player chooses to serve; after the ranked prefix, serving remains possible.
 const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(base+'/fixture?game=block-breaker');const f=p.frames().find(f=>f.url().includes('/arcade-ranked-block-breaker/'));await f.waitForFunction(()=>window.nativeFrozenStart&&!document.querySelector('#startGameButton').disabled);await f.evaluate(()=>window.nativeFrozenStart());
 const cap=await f.evaluate(()=>window.nativePlayPacked('AA'.repeat(432000)));assert.equal(cap.tick,432000);assert.equal(cap.state,'ready');assert.equal(cap.rankingExpired,true);assert.equal(cap.submitted,false);assert.equal(cap.controlsLength,864000);
 await p.waitForFunction(()=>window.received.length===1);const prefix=await p.evaluate(()=>window.received[0]);assert.equal(prefix.type,'elf-arcade-ranked-prefix');assert.equal(prefix.trace.controls.length,864000);assert.equal(verifyBlockReplay(7,prefix.trace,7200250).terminal,'ranked-cap');
 // Paddle at left edge; repeatedly launch and leave it stationary until lost.
 const n=((48+1)<<3)|4,launch=B[n>>6]+B[n&63];let end;
 for(let k=0;k<40;k++){end=await f.evaluate(launch=>window.nativePlayPacked((launch+'AA'.repeat(119)).repeat(10)),launch);if(end.submitted)break;}
 assert.equal(end.submitted,true,'post-cap actual game must naturally end');await p.waitForFunction(()=>window.received.length===2);const final=await p.evaluate(()=>window.received[1]);assert.equal(final.type,'elf-arcade-replay');assert.deepEqual(final.trace,prefix.trace);assert.equal(end.rankedScore,0);assert.deepEqual(errors,[]);
 console.log('PASS actual 2h packed prefix and continued native Block gameplay; final proof frozen',end);await p.close();
}finally{await browser.close();server.close()}
