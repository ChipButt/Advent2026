import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
import {verifyDashReplay} from '../../supabase/functions/_shared/arcade-dash-replay.mjs';
import {verifyCrossingReplay} from '../../supabase/functions/_shared/arcade-crossing-replay.mjs';
import {verifyInvadersReplay} from '../../supabase/functions/_shared/arcade-invaders-replay.mjs';
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.gltf':'model/gltf+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const rates={"snowy-crossing":80,"santa-invaders":350,"christmas-dash":2500,"tiny-ski-run":250,"chimney-drop-in":3000,"present-stack":2500,"block-breaker":600,"snow-shoveller":1500};
const games={
 'snowy-crossing':{version:'crossing-replay-v1',seed:0,max:9600,verify:verifyCrossingReplay,start:'#start',canvas:'#game',score:'#total'},
 'santa-invaders':{version:'invaders-replay-v1',seed:3,max:9600,verify:verifyInvadersReplay,start:'#primaryButton',canvas:'#game',score:'#endScore'},
 'christmas-dash':{version:'christmas-dash-replay-v1',seed:1,max:7200,verify:verifyDashReplay,start:'#startBtn',canvas:'#world',score:'#finalScore'}
};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){const id=u.searchParams.get('game'),g=games[id];assert.ok(g);res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;overflow:hidden;width:100%;height:100%}iframe{border:0;width:100vw;height:100dvh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-'+id+'/index.html?arcade=ranked&gesturePilot=1&controls=gestures"></iframe><script>window.received=[];window.helpAcks=[];const f=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==f.contentWindow||e.origin!=="null")return;if(e.data.type==="elf-arcade-ready")e.source.postMessage({type:"elf-arcade-init",game:'+JSON.stringify(id)+',challenge:'+JSON.stringify({version:g.version,seed:g.seed,tick_hz:60,max_ticks:g.max})+',display_policy:'+JSON.stringify({version:'score-v4',points_basis:'native',raw_score_step:rates[id]})+'},"*");else if(e.data.type==="elf-arcade-replay")window.received.push(e.data);else if(e.data.type==="elf-arcade-help-state")window.helpAcks.push(e.data)});</script>');return;}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));
}catch{res.statusCode=404;res.end('Not found')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const engine=process.env.ARCADE_ENGINE==='webkit'?'webkit':'chromium';const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,...(engine==='chromium'?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{} )});
try{for(const touch of [true])for(const [id,g] of Object.entries(games)){
 const ctx=await browser.newContext({viewport:touch?{width:390,height:745}:{width:900,height:650},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'});const p=await ctx.newPage();p.setDefaultTimeout(60000);const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.route('https://cdn.jsdelivr.net/npm/three@0.166.1/**',async route=>{const rel=new URL(route.request().url()).pathname.split('/three@0.166.1/')[1];const f=resolve(root,'node_modules/three',rel);if(!f.startsWith(resolve(root,'node_modules/three')+sep))return route.abort();try{await route.fulfill({body:await readFile(f),contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}})}catch{await route.abort()}});
 if(id!=='christmas-dash')await p.clock.install();
 await p.goto(base+'/fixture?game='+id);const f=p.frameLocator('iframe');await f.locator(g.start).click();const frame=p.frames().find(x=>x.url().includes('/arcade-ranked-'+id+'/'));assert.ok(frame);
 const delay=ms=>id==='christmas-dash'?p.waitForTimeout(ms):p.clock.runFor(ms);
 const ended=()=>p.evaluate(()=>window.received.length>0);
 const client=touch?await ctx.newCDPSession(p):null;
const token='00000000-0000-4000-8000-000000000001';const command=phase=>p.evaluate(({phase,token})=>document.querySelector('iframe').contentWindow.postMessage({type:'elf-arcade-help-'+phase,token},'*'),{phase,token});await command('pause');await delay(60);await p.waitForFunction(()=>window.helpAcks.some(a=>a.phase==='pause'&&a.ok===true));await delay(2400);assert.equal(await p.evaluate(()=>window.received.length),0);await command('resume');await delay(60);await p.waitForFunction(()=>window.helpAcks.some(a=>a.phase==='resume'&&a.ok===true));console.log('NATIVE HELP PAUSE/RESUME',id);

 // The game can finish between the outer loop's !ended() and the native
 // touch dispatch. Never demand a pressed cap from an already terminal game.
 const nativeTerminal=async()=>await ended()||await frame.evaluate(id=>id==='snowy-crossing'?(document.querySelector('#shell')?.classList.contains('defeated')||document.querySelector('#overOverlay')?.classList.contains('show')):id==='christmas-dash'?document.querySelector('#overOverlay')?.classList.contains('shown'):!!document.querySelector('#overlay.show #resultStrip:not([hidden])'),id);
 const held=async(selector,ms=240)=>{if(await nativeTerminal())return;const target=f.locator(selector),b=await target.boundingBox();assert.ok(b&&b.width>=54&&b.height>=54);const pt={x:b.x+b.width/2,y:b.y+b.height/2};const before=await target.evaluate(el=>getComputedStyle(el).backgroundColor);await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});await delay(30);const pressed=await target.evaluate(el=>({bg:getComputedStyle(el).backgroundColor,held:el.dataset.eaHardwarePressed,classes:el.className}));assert.ok(pressed.held==="true"||/down|held/.test(pressed.classes)||pressed.bg!==before,JSON.stringify({selector,pressed,before}));await delay(ms);await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(80);assert.notEqual(await target.getAttribute('data-ea-hardware-pressed'),"true");};
 assert.equal(await f.locator('html').getAttribute('data-ea-unified-controls'),'true');assert.equal(await f.locator('#eaGestureToggle').count(),0);
 const pad=f.locator('#eaUnifiedJoystick'),jb=await pad.boundingBox();assert.ok(jb&&jb.width>=100&&jb.height>=100&&jb.x<30);
 const bb=await f.locator(g.canvas).boundingBox();assert.ok(bb);
 async function stroke(dx,dy,ms=160){const x=bb.x+bb.width*.5,y=bb.y+bb.height*.5;await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});if(dx||dy)await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy}]});await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(ms);}
 async function joy(dx,dy,ms=180){const x=jb.x+jb.width*.5,y=jb.y+jb.height*.5;await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy}]});assert.equal(await pad.getAttribute('data-held'),'true');await delay(ms);await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(80);assert.equal(await pad.getAttribute('data-held'),null);}
 if(id==='snowy-crossing'){await joy(-35,0,140);await joy(35,0,140);await joy(0,-35,160);for(let i=0;i<25&&!await ended();i++)await stroke(0,0,160)}
 if(id==='santa-invaders'){assert.equal(await f.locator('#moveLeft').isVisible(),false);await joy(35,0,250);await joy(-35,0,250);await stroke(70,0,150);await held('#fire',650)}
 if(id==='christmas-dash'){const jump=await f.locator('.jumpControl').boundingBox(),duck=await f.locator('.duckControl').boundingBox();assert.ok(jump&&duck&&jump.width>=54&&duck.width>=54);assert.ok(duck.y+duck.height+7<=jump.y,JSON.stringify({jump,duck}));for(const sel of ['.jumpControl','.duckControl'])assert.equal(await f.locator(sel).evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),true);
  const cx=jb.x+jb.width/2,cy=jb.y+jb.height/2;
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx-35,y:cy,id:1},{x:jump.x+jump.width/2,y:jump.y+jump.height/2,id:2}]});
  await delay(25);await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(25);
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx+35,y:cy,id:1},{x:duck.x+duck.width/2,y:duck.y+duck.height/2,id:2}]});
  await delay(100);await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(50);
 }
 if(id!=='christmas-dash')for(let i=0;i<33&&!await ended();i++)await delay(5000);
 await p.waitForFunction(()=>window.received.length===1,null,{timeout:130000});let result=await p.evaluate(()=>window.received[0]);assert.equal(result.type,"elf-arcade-replay");assert.equal(result.game??id,id);
 const actions=result.trace.actions;assert.ok(actions.length>1,JSON.stringify(actions));
 if(id==='snowy-crossing'){for(const k of ['left','right','up'])assert.ok(actions.some(a=>a[1]===k),JSON.stringify(actions));}
 if(id==='santa-invaders'){assert.ok(actions.some(a=>a[1]>=0),JSON.stringify(actions));assert.ok(actions.some(a=>(a[2]&1)!==0),JSON.stringify(actions));assert.ok(actions.some(a=>(a[2]&2)!==0),JSON.stringify(actions));assert.ok(actions.some(a=>(a[2]&4)!==0),JSON.stringify(actions));assert.ok(actions.some(a=>a[2]===0),JSON.stringify(actions));}
 if(id==='christmas-dash'){assert.ok(actions.some(a=>a[1]==='left'),JSON.stringify(actions));assert.ok(actions.some(a=>a[1]==='jump'),JSON.stringify(actions));assert.ok(actions.some(a=>a[1]==='right'),JSON.stringify(actions));assert.ok(actions.some(a=>a[1]==='duckDown'),JSON.stringify(actions));assert.ok(actions.some(a=>a[1]==='duckUp'),JSON.stringify(actions));}
 const verified=g.verify(g.seed,result.trace,161000),native=Number((await f.locator(g.score).textContent()).replace(/[^0-9]/g,''));assert.equal(Math.floor(verified.score*10/rates[id]),native,JSON.stringify({id,raw:verified.score,native}));
 assert.equal(await p.evaluate(()=>window.scrollY),0);assert.equal(await frame.evaluate(()=>window.scrollY),0);assert.deepEqual(errors,[]);console.log("PASS GESTURE-PILOT",engine,touch?"native touch":"desktop keyboard",id,"actual trace / independent replay parity",verified.score);await ctx.close();
}}finally{await browser.close();server.close();}
