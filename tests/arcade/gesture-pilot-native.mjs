import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
import {verifyDashReplay} from '../../supabase/functions/_shared/arcade-dash-replay.mjs';
import {verifyCrossingReplay} from '../../supabase/functions/_shared/arcade-crossing-replay.mjs';
import {verifyInvadersReplay} from '../../supabase/functions/_shared/arcade-invaders-replay.mjs';
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.gltf':'model/gltf+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const games={
 'snowy-crossing':{version:'crossing-replay-v1',seed:0,max:9600,verify:verifyCrossingReplay,start:'#start',canvas:'#game',score:'#total'},
 'santa-invaders':{version:'invaders-replay-v1',seed:3,max:9600,verify:verifyInvadersReplay,start:'#primaryButton',canvas:'#game',score:'#endScore'},
 'christmas-dash':{version:'christmas-dash-replay-v1',seed:1,max:7200,verify:verifyDashReplay,start:'#startBtn',canvas:'#world',score:'#finalScore'}
};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){const id=u.searchParams.get('game'),g=games[id];assert.ok(g);res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;overflow:hidden;width:100%;height:100%}iframe{border:0;width:100vw;height:100dvh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-'+id+'/index.html?arcade=ranked&gesturePilot=1&controls=gestures"></iframe><script>window.received=[];const f=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==f.contentWindow||e.origin!=="null")return;if(e.data.type==="elf-arcade-ready")e.source.postMessage({type:"elf-arcade-init",game:'+JSON.stringify(id)+',challenge:'+JSON.stringify({version:g.version,seed:g.seed,tick_hz:60,max_ticks:g.max})+'},"*");else if(e.data.type==="elf-arcade-replay")window.received.push(e.data)});</script>');return;}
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
 // The game can finish between the outer loop's !ended() and the native
 // touch dispatch. Never demand a pressed cap from an already terminal game.
 const nativeTerminal=async()=>await ended()||await frame.evaluate(id=>id==='snowy-crossing'?(document.querySelector('#shell')?.classList.contains('defeated')||document.querySelector('#overOverlay')?.classList.contains('show')):id==='christmas-dash'?document.querySelector('#overOverlay')?.classList.contains('shown'):!!document.querySelector('#overlay.show #resultStrip:not([hidden])'),id);
 const held=async(selector,ms=240)=>{if(await nativeTerminal())return;const target=f.locator(selector),b=await target.boundingBox();assert.ok(b&&b.width>=54&&b.height>=54);const pt={x:b.x+b.width/2,y:b.y+b.height/2};const rest=await target.evaluate(el=>({img:getComputedStyle(el,'::before').backgroundImage,bg:getComputedStyle(el).backgroundColor}));if(id==="santa-invaders")assert.match(rest.img,/-rest\.webp/);await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});let down=await target.evaluate(el=>({image:getComputedStyle(el,'::before').backgroundImage,bg:getComputedStyle(el).backgroundColor,held:el.dataset.eaHardwarePressed,events:getComputedStyle(el).pointerEvents}));if(id==="santa-invaders"?!/-down\.webp/.test(down.image):down.held!=="true"||down.bg===rest.bg){if(await nativeTerminal()){await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});return;}await delay(35);down=await target.evaluate(el=>({image:getComputedStyle(el,'::before').backgroundImage,bg:getComputedStyle(el).backgroundColor,held:el.dataset.eaHardwarePressed,events:getComputedStyle(el).pointerEvents}));if(await nativeTerminal()){await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});return;}}if(id==="santa-invaders")assert.match(down.image,/-down\.webp/,JSON.stringify({selector,down}));else assert.ok(down.held==="true"&&down.bg!==rest.bg,JSON.stringify({selector,down,rest}));await delay(ms);await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(80);const released=await target.evaluate(el=>({image:getComputedStyle(el,'::before').backgroundImage,bg:getComputedStyle(el).backgroundColor,held:el.dataset.eaHardwarePressed,classes:el.className}));assert.ok(released.held!=="true",JSON.stringify(released));if(id==="santa-invaders")assert.match(released.image,/-rest\.webp/);else assert.equal(released.bg,rest.bg)};

 assert.equal(await f.locator('html').getAttribute('data-ea-control-mode'),'gestures');
 const toggle=f.locator('#eaGestureToggle');assert.ok(await toggle.isVisible());
 const hidden=async()=>{if(id==='santa-invaders'){assert.equal(await f.locator('#moveLeft').isVisible(),false);assert.equal(await f.locator('#moveRight').isVisible(),false);assert.equal(await f.locator('#fire').isVisible(),true)}else for(const b of await f.locator('[data-ea-deck-button]').all())assert.equal(await b.isVisible(),false)};
 await hidden();if(id!=="christmas-dash"){await toggle.click();assert.equal(await f.locator('html').getAttribute('data-ea-control-mode'),'buttons');for(const b of await f.locator('[data-ea-deck-button]').all())assert.equal(await b.isVisible(),true);await toggle.click();await hidden();}
 const bb=await f.locator(g.canvas).boundingBox();assert.ok(bb);
 async function stroke(dx,dy,ms=160){const x=bb.x+bb.width*.5,y=bb.y+bb.height*.5;await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});if(dx||dy)await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy}]});await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(ms);}
 if(id==='snowy-crossing'){await stroke(-65,0);await stroke(65,0);await stroke(0,-65);for(let i=0;i<25&&!await ended();i++)await stroke(0,0,160)}
 if(id==='santa-invaders'){await stroke(70,0,300);await stroke(0,0,200);await stroke(-65,0,300);await stroke(0,0,200);await held('#fire',650)}
 if(id==='christmas-dash'){await stroke(0,70,15);await stroke(-70,0,15);await stroke(70,0,15);await stroke(0,-70,15);}
 if(id!=='christmas-dash')for(let i=0;i<33&&!await ended();i++)await delay(5000);
 await p.waitForFunction(()=>window.received.length===1,null,{timeout:130000});let result=await p.evaluate(()=>window.received[0]);assert.equal(result.type,"elf-arcade-replay");assert.equal(result.game??id,id);
 const actions=result.trace.actions;assert.ok(actions.length>1,JSON.stringify(actions));
 if(id==='snowy-crossing'){for(const k of ['left','right','up'])assert.ok(actions.some(a=>a[1]===k),JSON.stringify(actions));}
 if(id==='santa-invaders'){assert.ok(actions.some(a=>a[1]>=0),JSON.stringify(actions));assert.ok(actions.some(a=>(a[2]&4)!==0),JSON.stringify(actions));assert.ok(actions.some(a=>a[2]===0),JSON.stringify(actions));}
 if(id==='christmas-dash'){assert.ok(actions.some(a=>a[1]==='left'),JSON.stringify(actions));assert.ok(actions.some(a=>a[1]==='jump'),JSON.stringify(actions));assert.ok(actions.some(a=>a[1]==='right'),JSON.stringify(actions));assert.ok(actions.some(a=>a[1]==='duckTap'),JSON.stringify(actions));}
 const verified=g.verify(g.seed,result.trace,161000),native=Number((await f.locator(g.score).textContent()).replace(/[^0-9]/g,''));assert.equal(verified.score,native);
 assert.equal(await p.evaluate(()=>window.scrollY),0);assert.equal(await frame.evaluate(()=>window.scrollY),0);assert.deepEqual(errors,[]);console.log("PASS GESTURE-PILOT",engine,touch?"native touch":"desktop keyboard",id,"actual trace / independent replay parity",verified.score);await ctx.close();
}}finally{await browser.close();server.close();}
