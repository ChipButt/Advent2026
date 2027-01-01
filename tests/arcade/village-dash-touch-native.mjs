import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {verifyDashCourseReplay,decodeDashControls} from '../../supabase/functions/_shared/arcade-dash-course-replay.mjs';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.cwd(),three=process.env.THREE_MODULE_ROOT||resolve(root,'node_modules/three');
const challenge={version:'dash-endurance-replay-v3',seed:1,rules:'endurance-v2',tick_hz:60,max_ticks:432000,max_bytes:1048576};
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.gltf':'model/gltf+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 const controls=u.searchParams.get('controls')==='manual'?'':'&gesturePilot=1&controls=gestures';
 res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{width:100%;height:100%;margin:0;overflow:hidden}iframe{border:0;width:100vw;height:100dvh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-christmas-dash/index.html?arcade=ranked'+controls+'"></iframe><script>window.checkpoint=null;window.received=[];const f=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==f.contentWindow||e.origin!=="null")return;const d=e.data;if(d.type==="elf-arcade-ready")f.contentWindow.postMessage({type:"elf-arcade-init",game:"christmas-dash",challenge:'+JSON.stringify(challenge)+'},"*");if(d.type==="elf-arcade-run-checkpoint")window.checkpoint=d.checkpoint;if(d.type==="elf-arcade-replay")window.received.push(d)})</script>');return;}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));
}catch{res.statusCode=404;res.end('not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
try{
 for(const [name,engine] of [['chromium',chromium],['webkit',webkit]].filter(([n])=>!process.env.ARCADE_ENGINE||n===process.env.ARCADE_ENGINE)){
 const b=await engine.launch({headless:true,...(name==='chromium'?{executablePath:process.env.CHROMIUM,args:['--mute-audio','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});
 try{for(const [w,h] of [[320,520],[390,745]])for(const mode of ['gestures','manual']){
 const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(String(e)));await p.route('https://cdn.jsdelivr.net/npm/three@0.166.1/**',async route=>{const rel=new URL(route.request().url()).pathname.split('/three@0.166.1/')[1],f=resolve(three,rel);if(!f.startsWith(resolve(three)+sep))return route.abort();try{await route.fulfill({body:await readFile(f),contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}});}catch{await route.abort();}});
 await p.clock.install();await p.goto(base+'/fixture?controls='+mode);const f=p.frameLocator('iframe'),start=f.locator('#startBtn:not(:disabled)');await start.waitFor({timeout:60000});
 await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now())+100));
 const rect=async loc=>{const b=await loc.boundingBox();assert.ok(b);return b;};
 const center=b=>({x:b.x+b.width/2,y:b.y+b.height/2});const sb=center(await rect(start));await p.touchscreen.tap(sb.x,sb.y);await p.clock.runFor(64);
 const canvas=f.locator('#world'),bb=await rect(canvas),lane=()=>canvas.getAttribute('data-lane').then(Number);
 assert.equal(await lane(),1);
 const client=name==='chromium'?await ctx.newCDPSession(p):null;
 async function down(pt){if(client)await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});else{await p.mouse.move(pt.x,pt.y);await p.mouse.down();}}
 async function move(pt){if(client)await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[pt]});else await p.mouse.move(pt.x,pt.y);}
 async function up(){if(client)await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.mouse.up();}
 async function stroke(x,y,dx,dy,final,wait=80){await down({x,y});await move({x:x+dx,y:y+dy});await p.clock.runFor(wait);assert.equal(await lane(),final,'movement must register before pointerup');await up();}
 // Small intentional drags at separate playfield positions work before
 // release, including quick reverse inside the existing 4-tick proof limit.
 const x=bb.x+bb.width*.55,y=bb.y+bb.height*.48;
 await stroke(x,y,-25,0,0,34);await stroke(x,y+bb.height*.10,25,0,1,100);
 await stroke(bb.x+bb.width*.68,y,27,0,2,100);
 await down({x,y});await move({x:x-26,y});await p.clock.runFor(100);assert.equal(await lane(),1);await move({x:x-65,y});await p.clock.runFor(100);assert.equal(await lane(),0);await up();
 if(mode==='gestures'){const pad=f.locator('#eaUnifiedJoystick'),j=await rect(pad),pt=center(j);await down(pt);await move({x:pt.x+Math.min(40,j.width*.35),y:pt.y});await p.clock.runFor(100);assert.equal(await lane(),1);await up();}
 else await stroke(x,y,25,0,1,100);
 // HUD controls remain independently tappable, quick duck release is not dropped.
 const jump=center(await rect(f.locator('.jumpControl'))),duck=center(await rect(f.locator('.duckControl')));
 await p.touchscreen.tap(jump.x,jump.y);await p.clock.runFor(700);
 await down(duck);await p.clock.runFor(20);await up();await p.clock.runFor(150);
 await p.evaluate(()=>document.querySelector('iframe').contentWindow.postMessage({type:'elf-arcade-checkpoint-flush',game:'christmas-dash',token:'test'},'*'));await p.clock.runFor(20);
 const cp=await p.evaluate(()=>window.checkpoint);assert.ok(cp?.trace);const ops=[...cp.trace.controls].flatMap(decodeDashControls);
 for(const op of ['left','right','jump','duckDown','duckUp'])assert.ok(ops.includes(op),op+' missing from proof');
 const verified=verifyDashCourseReplay(challenge.seed,cp.trace,30000,true);assert.equal(verified.ticks,cp.trace.ticks);assert.equal(await p.evaluate(()=>window.scrollY),0);assert.deepEqual(errors,[]);
 console.log('PASS Village Dash',name,w,mode,client?'trusted native touch':'WebKit trusted pointer + native touch tap','mid-drag, reverse, multiswipe, action buttons, v3 proof',ops.join(','));await ctx.close();
 }}finally{await b.close();}
 }
}finally{server.close();}
