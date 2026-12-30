// Executes actual native fixed-tick and rendering logic using a test-only
// closure adapter. The adapter is injected in the local test server only.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import fs from 'node:fs';
import {resolve,extname,sep} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
import {createInvaders,verifyInvadersReplay,CONTROL_ALPHABET as A} from '../../supabase/functions/_shared/arcade-garden-guard-replay.mjs';
const root=process.cwd(),mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff':'font/woff','.woff2':'font/woff2','.json':'application/json'};
const cases={'santa-invaders':{version:'invaders-replay-v4',seed:0,rate:350,start:'#primaryButton'}};
const golden=JSON.parse(fs.readFileSync(new URL('./garden-guard-v4-golden.json',import.meta.url),'utf8'));
const hookFor=()=>`
let records=[],projectileCalls=[];
const originalDraw=ctx.drawImage.bind(ctx);
ctx.drawImage=function(...args){const source=args[0],src=source?.getAttribute?.('src')||'',m=ctx.getTransform();if(args.length===9&&((src.endsWith('sprites.png')&&args[1]===0&&args[2]===0&&args[7]===42)||(src.endsWith('sprites.png')&&args[1]===0&&args[2]===128&&args[7]===11&&args[8]===14)||(src.endsWith('fox-walk.png')||src.endsWith('fox-aim.png'))))records.push({src,cellX:args[1],cellY:args[2],rect:args.slice(5),matrix:[m.a,m.b,m.c,m.d,m.e,m.f],alpha:ctx.globalAlpha});return originalDraw(...args)};
const realProjectile=projectile;projectile=function(x,y,enemy=false){if(!enemy)projectileCalls.push({x,y});return realProjectile(x,y,enemy)};
window.muzzleStart=()=>{ui.primary.click();started=false;records=[];projectileCalls=[];};
window.muzzleSample=()=>{records=[];projectileCalls=[];draw();return {tick,time:game.time,x:player.x,y:player.y,hitAge:game.time-visualHitAt,face:visualFireFace,aimUntil:visualFireAimUntil,move:visualMoveDx,state:game.state,score:game.score,lives:game.lives,spread:player.spread,pulseUntil:visualFirePulseUntil,fireHeld:$("fire").dataset.eaGameHeld,cooldown:player.fireCooldown,mask,pendingFireTap,pendingPhysicalFirePress,lastControl:controls.slice(-2),shots:game.shots.map(b=>({...b})),records:[...records],calls:[...projectileCalls]}};
window.muzzlePacked=packed=>{for(let i=0;i<packed.length&&!submitted;i+=2){if(boundaryPending)document.getElementById("stageContinue").click();const n=CONTROL_ALPHABET.indexOf(packed[i])*64+CONTROL_ALPHABET.indexOf(packed[i+1]),x=n>>3,bits=n&7;pendingX=x?(x-1)*10:-1;mask=bits;pendingFireTap=false;stepRankedTick();}return window.muzzleSample();};
window.muzzleAdvanceInput=n=>{for(let i=0;i<n&&!submitted;i++)stepRankedTick();return window.muzzleSample()};
`;
const server=createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 const id=u.searchParams.get('game'),d=cases[id];assert.ok(d);res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden}iframe{border:0;width:100%;height:100dvh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-'+id+'/index.html?arcade=ranked&gesturePilot=1"></iframe><script>window.received=[];window.helpAcks=[];const f=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==f.contentWindow||e.origin!=="null")return;if(e.data.type==="elf-arcade-ready")e.source.postMessage({type:"elf-arcade-init",game:'+JSON.stringify(id)+',challenge:'+JSON.stringify({version:d.version,seed:d.seed,tick_hz:60,max_ticks:432000})+',display_policy:'+JSON.stringify({version:'score-v4',points_basis:'native',raw_score_step:d.rate})+'},"*");else if(e.data.type==="elf-arcade-help-state")window.helpAcks.push(e.data);else if(e.data.type==="elf-arcade-replay"||e.data.type==="elf-arcade-ranked-prefix")window.received.push(e.data)});</script>');return}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');
 const m=u.pathname.match(/^\/games\/arcade-ranked-(block-breaker|santa-invaders)\/game\.js$/);if(m){const js=fs.readFileSync(f,'utf8');assert.match(js,/\}\)\(\);\s*$/);res.end(js.replace('if(started&&!submitted&&!restoring&&!hiddenHold&&activeState()){accumulator+=dt;', 'if(started&&!submitted&&!restoring&&!hiddenHold&&activeState()&&!window.__muzzleManual){accumulator+=dt;').replace(/\}\)\(\);\s*$/,hookFor(m[1])+'\n})();'));return}
 res.end(fs.readFileSync(f));
}catch{res.statusCode=404;res.end('Not found')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});



try{
 const encode=(x,mask)=>{const n=((x+1)<<3)|mask;return A[n>>6]+A[n&63]};
 const proofDir=process.env.GARDEN_MUZZLE_PROOF;if(proofDir)fs.mkdirSync(proofDir,{recursive:true});
 const capture=async(p,label)=>{if(proofDir)await p.screenshot({path:resolve(proofDir,label+'.jpg'),type:'jpeg',quality:92,timeout:120000});};
 const approx=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<=tol,JSON.stringify({a,b,tol}));
 const core=b=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy,r:b.r});
 function runModel(m,packed){for(let i=0;i<packed.length;i+=2){const n=A.indexOf(packed[i])*64+A.indexOf(packed[i+1]),x=n>>3;m.step(i/2,x?(x-1)*10:-1,n&7)}}
 function parity(actual,model){assert.deepEqual(actual.shots.map(core),model.state.game.shots.map(core));assert.equal(actual.calls.length,actual.shots.length,'one projectile function call per real shot');const acorns=actual.records.filter(r=>r.cellX===0&&r.cellY===128&&r.rect[2]===11&&r.rect[3]===14);assert.equal(acorns.length,actual.shots.length,'one actual 11x14 acorn per authoritative shot');for(let i=0;i<actual.shots.length;i++){const b=actual.shots[i],call=actual.calls[i],sprite=acorns[i];approx(call.x,b.x);approx(call.y,b.y);approx(sprite.rect[0]+5.5,call.x,.5001);approx(sprite.rect[1]+7,call.y,.5001);}}
 function transform(r,x,y){const [a,b,c,d,e,f]=r.matrix;return {x:a*x+c*y+e,y:b*x+d*y+f}}
 function renderCenter(r){return transform(r,r.rect[0]+r.rect[2]/2,r.rect[1]+r.rect[3]/2)}
 function muzzleFromArt(r){const [a,b,c,d]=r.matrix,centre=renderCenter(r);return {x:centre.x+c*-21,y:centre.y+d*-21}}
 function aimAndAcorns(s,shots,flip){const aims=s.records.filter(r=>r.src.endsWith('fox-aim.png')&&r.rect[2]===42);assert.equal(aims.length,1);if(flip!==null)assert.equal(aims[0].matrix[0]<0,flip);const expected=muzzleFromArt(aims[0]);const acorns=s.records.filter(r=>r.cellX===0&&r.cellY===128&&r.rect[2]===11);for(let i of shots){const centre=renderCenter(acorns[i]),shot=s.shots[i];approx(centre.x,expected.x+(shot.vx||0)/60,1.1);assert.ok(centre.y+7<=expected.y+1.1&&expected.y-(centre.y+7)<=6.1,JSON.stringify({expected,centre}));}return expected;}
 async function open(){const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto(base+'/fixture?game=santa-invaders');const f=p.frames().find(f=>f.url().includes('/arcade-ranked-santa-invaders/'));await f.waitForFunction(()=>window.muzzleStart&&!document.querySelector('#primaryButton').disabled);await f.evaluate(()=>window.muzzleStart());return {p,f,errors,m:createInvaders(0)};}
 async function play(x,packed){runModel(x.m,packed);const s=await x.f.evaluate(c=>{window.muzzlePacked(c);/* Original model has already entered the new wave; acknowledge the new native boundary before comparing. */if(!document.getElementById("stageBoundary").hidden)document.getElementById("stageContinue").click();return window.muzzleSample()},packed);parity(s,x.m);return s}
 for(const [label,mask,face] of [['stationary',4,1],['left',5,-1],['right',6,1]]){
  const x=await open();await play(x,'AA'.repeat(71));
  const born=await play(x,encode(-1,mask));assert.equal(born.tick,72);assert.equal(born.shots.length,1);assert.equal(born.face,face);const b=born.shots[0];approx(b.x,born.x);approx(b.y,born.y-23-490/60);assert.equal(b.r,4);assert.equal(b.visualBorn,undefined);const muzzle=aimAndAcorns(born,[0],face<0);await capture(x.p,label+"-tick72-straight-muzzle");
  const halfway=await play(x,encode(-1,mask&3).repeat(3));const h=halfway.shots[0];approx(h.x,b.x);approx(h.y,b.y-490/60*3);
  const converged=await play(x,encode(-1,mask&3).repeat(3));const c=converged.shots[0];approx(c.x,b.x);approx(c.y,b.y-490/60*6);assert.ok(converged.time>=converged.aimUntil);if(mask&3)assert.ok(converged.records.some(r=>r.src.endsWith('fox-walk.png')));else assert.ok(converged.records.some(r=>r.src.endsWith('sprites.png')&&r.cellX===0&&r.cellY===0&&r.rect[2]===42));await capture(x.p,label+'-tick78-straight');
  assert.deepEqual(x.errors,[]);console.log('PASS',label,'actual centred muzzle tick72 and straight path tick78',{muzzle,authoritative:{x:b.x,y:b.y},face});await x.p.close();
 }
 // Real heart loss and shot during recoil. The rendered aim rotation is
 // centred to the physical shot, without altering its straight trajectory.
 const hurt=await open();await play(hurt,golden.trace.controls.slice(0,3519*2));const injured=await play(hurt,encode(-1,4).repeat(9));assert.equal(injured.tick,3528);assert.ok(injured.hitAge>0&&injured.hitAge<.34);const ib=injured.shots.find(b=>b.y>=injured.y-32);assert.ok(ib);const aim=injured.records.find(r=>r.src.endsWith('fox-aim.png'));assert.ok(Math.abs(aim.matrix[1])>.01);const injuryMuzzle=aimAndAcorns(injured,[injured.shots.indexOf(ib)],null);assert.deepEqual(hurt.errors,[]);console.log('PASS actual injured straight muzzle tick3528',{age:injured.hitAge,muzzle:injuryMuzzle,angleTransform:aim.matrix});await capture(hurt.p,'injury-tick3528-straight');await hurt.p.close();
 // Independently derive legal spread pickup route using authoritative model
 // (not a fabricated power state) then compare exact native three acorns.
 const triple=await open();await play(triple,golden.trace.controls.slice(0,265*2));let packed='',step=265;
 for(;step<1500&&!triple.m.state.player.spread;step++){const {game:g,player:p}=triple.m.state,b=g.special;let x=-1,mask=0;if(b?.phase==='flying'){let pos=b.x+b.vx*(p.y-23-86)/490;if(pos<47)pos=47+(47-pos);if(pos>313)pos=313-(pos-313);x=Math.round(pos);mask=p.heat<.8&&!p.jammed?4:0;}const word=encode(x,mask);packed+=word;runModel(triple.m,word)}
 assert.equal(step,1147);let spread=await triple.f.evaluate(c=>window.muzzlePacked(c),packed);parity(spread,triple.m);assert.equal(spread.spread,8);
 const volley=await play(triple,encode(-1,4).repeat(13));assert.equal(volley.tick,1160);const newborn=volley.shots.map((b,i)=>({b,i})).filter(z=>z.b.y>=volley.y-32);assert.equal(newborn.length,3);assert.deepEqual(newborn.map(z=>z.b.vx||0),[0,-115,115]);for(const {b} of newborn){approx(b.x,volley.x+(b.vx||0)/60);approx(b.y,volley.y-23+b.vy/60);assert.equal(b.vy,b.vx?-470:-490);assert.equal(b.r,4);}aimAndAcorns(volley,newborn.map(z=>z.i),false);await capture(triple.p,'triple-tick1160-spread');
 const spreadMid=await play(triple,'AA'.repeat(3));for(const {b} of newborn){const moved=spreadMid.shots.find(c=>(c.vx||0)===(b.vx||0)&&Math.abs(c.y-(b.y+b.vy/60*3))<1e-7);assert.ok(moved);approx(moved.x,b.x+(b.vx||0)/60*3);}await capture(triple.p,'triple-tick1163-spread');const spreadEnd=await play(triple,'AA'.repeat(3));for(const {b} of newborn){const moved=spreadEnd.shots.find(c=>(c.vx||0)===(b.vx||0)&&Math.abs(c.y-(b.y+b.vy/60*6))<1e-7);if(moved)approx(moved.x,b.x+(b.vx||0)/60*6);}/* A fort can legitimately consume a shot; parity already checks each surviving core object. */
 assert.deepEqual(triple.errors,[]);console.log('PASS actual triple pickup tick1147, three authoritative straight divergent trajectories tick1160→1166');await capture(triple.p,'triple-tick1166-spread');await triple.p.close();

 // Actual DOM playfield taps and physical keyboard hold; manual clock gate
 // in the test response only steps real input masks without changing states.
 const p=await browser.newPage({viewport:{width:1100,height:760}}),errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto(base+'/fixture?game=santa-invaders');const f=p.frames().find(f=>f.url().includes('/arcade-ranked-santa-invaders/'));
 await f.waitForFunction(()=>window.muzzleAdvanceInput&&!document.querySelector('#primaryButton').disabled);await f.evaluate(()=>{window.__muzzleManual=true});await f.locator('#primaryButton').click();
 const advance=n=>f.evaluate(n=>window.muzzleAdvanceInput(n),n);await advance(71);
 const board=await f.locator('#game').boundingBox();assert.ok(board);const tap=()=>p.mouse.click(board.x+board.width*.6,board.y+board.height*.5);
 await tap();let accepted=await advance(1);assert.equal(accepted.tick,72);assert.equal(accepted.shots.length,1);assert.equal(accepted.fireHeld,'true');approx(accepted.pulseUntil-accepted.time,.06);
 const expired=await advance(4);assert.equal(expired.fireHeld,'false');assert.ok(expired.cooldown>0);
 await tap();const rejected=await advance(1);assert.equal(rejected.fireHeld,'false');assert.equal(rejected.shots.length,1);assert.equal(rejected.pulseUntil,accepted.pulseUntil);
 await p.keyboard.down('Space');await f.waitForFunction(()=>document.querySelector('#fire').dataset.eaGameHeld==='true');
 const held=await advance(18);assert.equal(held.fireHeld,'true');assert.equal(held.pulseUntil,accepted.pulseUntil,'physical hold must not create tap pulse');assert.ok(held.shots.length>1);await p.keyboard.up('Space');await f.waitForFunction(()=>document.querySelector('#fire').dataset.eaGameHeld==='false');
 assert.deepEqual(errors,[]);console.log('PASS real accepted playfield tap .06s pulse, rejected cooldown no pulse, held keyboard no repeated pulse');await p.close();

 async function edgePage(mobile){const p=await browser.newPage({viewport:mobile?{width:390,height:745}:{width:1100,height:760},isMobile:mobile,hasTouch:mobile}),errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto(base+'/fixture?game=santa-invaders');const f=p.frames().find(f=>f.url().includes('/arcade-ranked-santa-invaders/'));await f.waitForFunction(()=>window.muzzleAdvanceInput&&!document.querySelector('#primaryButton').disabled);await f.evaluate(()=>{window.__muzzleManual=true});await f.locator('#primaryButton').click();const advance=n=>f.evaluate(n=>window.muzzleAdvanceInput(n),n);await advance(71);return {p,f,errors,advance,sample:()=>f.evaluate(()=>window.muzzleSample())}}
 // Physical down/up entirely between fixed ticks must latch one real input.
 const edge=await edgePage(false);await edge.p.keyboard.down('Space');const down=await edge.sample();assert.equal(down.tick,71);assert.equal(down.mask&4,4);assert.equal(down.pendingPhysicalFirePress,true);
 await edge.p.keyboard.up('Space');const up=await edge.sample();assert.equal(up.tick,71);assert.equal(up.mask&4,0);assert.equal(up.pendingPhysicalFirePress,true);assert.equal(up.fireHeld,'false');
 const fired=await edge.advance(1);assert.equal(fired.tick,72);assert.equal(fired.shots.length,1);assert.equal(fired.lastControl,encode(-1,4));assert.equal(fired.pendingPhysicalFirePress,false);assert.equal(fired.pulseUntil,-Infinity);
 const noRepeat=await edge.advance(18);assert.equal(noRepeat.lastControl,'AA');assert.equal(noRepeat.shots.length,1);assert.ok(noRepeat.cooldown===0);assert.equal(noRepeat.pendingPhysicalFirePress,false);assert.deepEqual(edge.errors,[]);console.log('PASS real physical Space down/up before tick: one core shot, trace bit4 once, no repeat after release');await edge.p.close();
 // Genuine mobile touch cancellation consumes no input edge and no shot.
 const cancel=await edgePage(true),fire=await cancel.f.locator('#fire').boundingBox();assert.ok(fire&&fire.width>0&&fire.height>0);
 const d=await cancel.p.context().newCDPSession(cancel.p),point={x:fire.x+fire.width/2,y:fire.y+fire.height/2};
 await d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});const heldTouch=await cancel.sample();assert.equal(heldTouch.tick,71);assert.equal(heldTouch.pendingPhysicalFirePress,true);assert.equal(heldTouch.fireHeld,'true');
 await d.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});const cancelled=await cancel.sample();assert.equal(cancelled.tick,71);assert.equal(cancelled.pendingPhysicalFirePress,false);assert.equal(cancelled.mask&4,0);assert.equal(cancelled.fireHeld,'false');
 const absent=await cancel.advance(1);assert.equal(absent.tick,72);assert.equal(absent.shots.length,0);assert.equal(absent.lastControl,'AA');assert.deepEqual(cancel.errors,[]);console.log('PASS real physical mobile touchCancel before tick: no edge/no shot/no held feedback');await cancel.p.close();
 const whole=await open();const final=await play(whole,golden.trace.controls);assert.equal(final.tick,golden.trace.ticks);assert.equal(final.state,'over');assert.equal(final.score,golden.verified.score);await whole.p.waitForFunction(()=>window.received.length===1);const receipt=await whole.p.evaluate(()=>window.received[0]);assert.equal(receipt.type,'elf-arcade-replay');assert.deepEqual(receipt.trace,golden.trace);assert.deepEqual(verifyInvadersReplay(golden.seed,receipt.trace,7200250),golden.verified);assert.deepEqual(whole.errors,[]);console.log('PASS entire exact v4 native ranked replay unchanged',golden.verified);await whole.p.close();
}finally{await browser.close();server.close()}
