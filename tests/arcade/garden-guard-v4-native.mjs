// Executes actual native fixed-tick and rendering logic using a test-only
// closure adapter. The adapter is injected in the local test server only.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import fs from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
import {verifyBlockReplay,CONTROL_ALPHABET as B} from '../../supabase/functions/_shared/arcade-block-endurance-replay.mjs';
import {createInvaders,verifyInvadersReplay,CONTROL_ALPHABET as I} from '../../supabase/functions/_shared/arcade-garden-guard-replay.mjs';
const root=process.cwd(),mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff':'font/woff','.woff2':'font/woff2','.json':'application/json'};
const cases={
 'block-breaker':{version:'block-breaker-replay-v2',seed:7,trace:JSON.parse(fs.readFileSync('tests/arcade/block-endurance-golden.json','utf8')),verify:verifyBlockReplay,rate:600,start:'#startGameButton',score:'#resultScore'},
 'santa-invaders':{version:'invaders-replay-v4',seed:0,trace:JSON.parse(fs.readFileSync('tests/arcade/garden-guard-v4-golden.json','utf8')),verify:verifyInvadersReplay,rate:350,start:'#primaryButton',score:'#endScore'}
};
const hookFor=id=>id==='block-breaker'? `
window.nativeFrozenStart=()=>{start.click();started=false;eaHelpPaused=true};
window.nativePlayPacked=packed=>{for(let i=0;i<packed.length&&!submitted;i+=2){const n=CONTROL_ALPHABET.indexOf(packed[i])*64+CONTROL_ALPHABET.indexOf(packed[i+1]),x=n>>3,bits=n&7;pendingX=x?(x-1)*10:-1;mask=bits&3;pendingLaunch=bits>>2;stepRankedTick();}render(simMs);return {tick,state,levelIndex,score,rankedScore,rankingExpired,controlsLength:controls.length,submitted};};
`:`
window.nativeFrozenStart=()=>{ui.primary.click();started=false};
window.nativePosition=()=>({tick,x:player.x,pendingX,drag:!!drag,mask,controls,state:game.state,ingress:game.ingress,ingressTotal:game.ingressTotal,score:game.score,shots:game.shots.length,enemyShots:game.enemyShots.length,grace:game.grace,first:xy(game.invaders[0]),special:game.special?{...game.special}:null,shield:player.shield});
window.nativePlayPacked=packed=>{for(let i=0;i<packed.length&&!submitted;i+=2){if(boundaryPending)document.getElementById("stageContinue").click();const n=CONTROL_ALPHABET.indexOf(packed[i])*64+CONTROL_ALPHABET.indexOf(packed[i+1]),x=n>>3,bits=n&7;pendingX=x?(x-1)*10:-1;mask=bits;pendingFireTap=false;stepRankedTick();}draw();return {tick,state:game.state,wave:game.wave,score:game.score,rankedScore,rankingExpired,controlsLength:controls.length,submitted};};
`;
const server=createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 const id=u.searchParams.get('game'),d=cases[id];assert.ok(d);res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden}iframe{border:0;width:100%;height:100dvh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-'+id+'/index.html?arcade=ranked&gesturePilot=1"></iframe><script>window.received=[];window.helpAcks=[];const f=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==f.contentWindow||e.origin!=="null")return;if(e.data.type==="elf-arcade-ready")e.source.postMessage({type:"elf-arcade-init",game:'+JSON.stringify(id)+',challenge:'+JSON.stringify({version:d.version,seed:d.seed,tick_hz:60,max_ticks:432000})+',display_policy:'+JSON.stringify({version:'score-v4',points_basis:'native',raw_score_step:d.rate})+'},"*");else if(e.data.type==="elf-arcade-help-state")window.helpAcks.push(e.data);else if(e.data.type==="elf-arcade-replay"||e.data.type==="elf-arcade-ranked-prefix")window.received.push(e.data)});</script>');return}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');
 const m=u.pathname.match(/^\/games\/arcade-ranked-(block-breaker|santa-invaders)\/game\.js$/);if(m){const js=fs.readFileSync(f,'utf8');assert.match(js,/\}\)\(\);\s*$/);res.end(js.replace(/\}\)\(\);\s*$/,hookFor(m[1])+'\n})();'));return}
 res.end(fs.readFileSync(f));
}catch{res.statusCode=404;res.end('Not found')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});
try{
 for(const [id,d] of Object.entries(cases).filter(([id])=>id==='santa-invaders')){
  const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await p.goto(base+'/fixture?game='+id);const f=p.frames().find(f=>f.url().includes('/arcade-ranked-'+id+'/'));assert.ok(f);
  await f.waitForFunction(sel=>window.nativeFrozenStart&&!document.querySelector(sel).disabled,d.start);await f.evaluate(()=>window.nativeFrozenStart());
  const {trace,verified}=d.trace,old=Math.floor(trace.ticks/2);
  // Real deterministic native packed simulation, sampled before and after ingress.
  await f.evaluate(c=>window.nativePlayPacked(c),trace.controls.slice(0,20*2));
  const ingress=await f.evaluate(()=>window.nativePosition());assert.equal(ingress.state,'ingress');assert.equal(ingress.score,0);assert.equal(ingress.shots,0);assert.equal(ingress.enemyShots,0);assert.ok(ingress.first.x>=168&&ingress.first.y>=35&&ingress.first.y<=110);
  await f.evaluate(c=>window.nativePlayPacked(c),trace.controls.slice(20*2,71*2));
  const deployed=await f.evaluate(()=>window.nativePosition());assert.equal(deployed.state,'playing');assert.equal(deployed.score,0);assert.equal(deployed.first.y,110);assert.equal(deployed.grace,2);
  await f.evaluate(c=>window.nativePlayPacked(c),trace.controls.slice(71*2,1756*2));
  const pickup=await f.evaluate(()=>window.nativePosition());assert.equal(pickup.shield,12);assert.equal(pickup.special,null);
  const mid=await f.evaluate(data=>window.nativePlayPacked(data),trace.controls.slice(1756*2,old*2));
  assert.equal(mid.tick,old);assert.equal(mid.submitted,false);assert.equal(mid.controlsLength,old*2);assert.equal(await p.evaluate(()=>window.received.length),0);
  const end=await f.evaluate(data=>window.nativePlayPacked(data),trace.controls.slice(old*2));
  await p.waitForFunction(()=>window.received.length===1);const message=await p.evaluate(()=>window.received[0]);
  assert.equal(message.type,'elf-arcade-replay');assert.equal(message.game,id);assert.deepEqual(message.trace,trace);assert.deepEqual(d.verify(d.seed,message.trace,7.2e6+250),verified);assert.equal(end.score,verified.score);assert.equal(end.submitted,true);assert.equal(Number((await f.locator(d.score).textContent()).replace(/[^0-9]/g,'')),Math.floor(verified.score*10/d.rate));assert.deepEqual(errors,[]);
  console.log('PASS v4 actual native packed simulation, exact verifier result',id,{mid,end,verified});await p.close();
 }

 // Actual desktop pointer drag, followed by keyboard steering, without a closure-driven clock.
 const p=await browser.newPage({viewport:{width:1100,height:760}}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(base+'/fixture?game=santa-invaders');const f=p.frames().find(f=>f.url().includes('/arcade-ranked-santa-invaders/'));
 await f.waitForFunction(()=>window.nativePosition&&!document.querySelector('#primaryButton').disabled);
 await f.locator('#primaryButton').click();
 const token='00000000-0000-4000-8000-000000000001';
 await p.evaluate(token=>document.querySelector('iframe').contentWindow.postMessage({type:'elf-arcade-help-pause',token},'*'),token);
 await p.waitForFunction(()=>window.helpAcks.some(a=>a.phase==='pause'&&a.ok));
 const paused=await f.evaluate(()=>window.nativePosition());assert.equal(paused.state,'paused');assert.ok(paused.tick<71);
 await p.waitForTimeout(300);assert.equal((await f.evaluate(()=>window.nativePosition())).tick,paused.tick);
 await p.evaluate(token=>document.querySelector('iframe').contentWindow.postMessage({type:'elf-arcade-help-resume',token},'*'),token);
 await p.waitForFunction(()=>window.helpAcks.some(a=>a.phase==='resume'&&a.ok));
 assert.equal((await f.evaluate(()=>window.nativePosition())).state,'ingress');
 const b=await f.locator('#game').boundingBox();assert.ok(b);
 const before=await f.evaluate(()=>window.nativePosition());
 await p.mouse.move(b.x+b.width*.4,b.y+b.height*.65);await p.mouse.down();await p.mouse.move(b.x+b.width*.8,b.y+b.height*.65,{steps:1});
 await f.waitForFunction(t=>{let s=window.nativePosition();return s.tick>t+5&&s.x>180},before.tick,{timeout:30000});
 const moved=await f.evaluate(()=>window.nativePosition());assert.ok(moved.x-before.x<=4*(moved.tick-before.tick)+.001,JSON.stringify({before,moved}));assert.ok(moved.drag);
 await p.mouse.up();const released=await f.evaluate(()=>window.nativePosition());await f.waitForFunction(t=>window.nativePosition().tick>t+8,released.tick);const steady=await f.evaluate(()=>window.nativePosition());assert.equal(steady.x,released.x);assert.equal(steady.pendingX,-1);
 await p.keyboard.down('ArrowLeft');await f.waitForFunction(t=>window.nativePosition().tick>t+5,steady.tick);await p.keyboard.up('ArrowLeft');const left=await f.evaluate(()=>window.nativePosition());assert.ok(left.x<steady.x&&steady.x-left.x<=4*(left.tick-steady.tick)+.001);
 assert.deepEqual(errors,[]);console.log('PASS actual desktop pointer, release and keyboard speed bounded', {before:before.x,moved:moved.x,released:released.x,steady:steady.x,left:left.x});await p.close();

 // Actual native replay of independent legal no-FIRE route. Compare all phase
 // transitions and reflection coordinates, then prove unhit departure.
 const routePage=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true}),routeErrors=[];routePage.on('pageerror',e=>routeErrors.push(String(e)));
 await routePage.goto(base+'/fixture?game=santa-invaders');const routeFrame=routePage.frames().find(f=>f.url().includes('/arcade-ranked-santa-invaders/'));await routeFrame.waitForFunction(()=>window.nativeFrozenStart&&!document.querySelector('#primaryButton').disabled);await routeFrame.evaluate(()=>window.nativeFrozenStart());
 const model=createInvaders(0);let chunk='',seen=new Set(),prev=null,reflections=0;
 for(let tick=0;tick<2500&&model.state.game.state!=='over';tick++){
   const target=tick%180<90?25:335,n=(target+1)<<3;chunk+=I[n>>6]+I[n&63];model.step(tick,target*10,0);
   const b=model.state.game.special,phase=b?.phase||null,changed=phase!==prev?.phase,reflected=phase==='flying'&&prev?.phase==='flying'&&Math.sign(b.vx)!==Math.sign(prev.vx);
   if((changed&&phase!==null)||reflected||(prev?.phase==='exiting'&&!b)){
     await routeFrame.evaluate(c=>window.nativePlayPacked(c),chunk);chunk='';const actual=await routeFrame.evaluate(()=>window.nativePosition());
     assert.equal(actual.score,0);assert.deepEqual(actual.special,b);if(phase)seen.add(phase);if(reflected)reflections++;
     if(prev?.phase==='exiting'&&!b){seen.add('departed');break;}
   }prev=b?{...b}:null;
 }
 assert.deepEqual([...seen],['entering','flying','exiting','departed']);assert.ok(reflections>=1);assert.deepEqual(routeErrors,[]);console.log('PASS v4 actual native butterfly coords match authoritative phase/reflection/returned through arch',reflections);await routePage.close();
}finally{await browser.close();server.close()}
