import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {createSki,verifySkiReplay,CONTROL_ALPHABET} from '../../supabase/functions/_shared/arcade-ski-endurance-replay.mjs';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.cwd(),id='tiny-ski-run',seed=0,challenge={version:'ski-endurance-replay-v2',seed,tick_hz:60,max_ticks:432000};
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff':'font/woff','.woff2':'font/woff2','.m4a':'audio/mp4','.mp3':'audio/mpeg'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');
 if(u.pathname==='/fixture'){
  res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;overflow:hidden;width:100%;height:100%}iframe{width:100%;height:100%;border:0}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-tiny-ski-run/index.html?arcade=ranked&gesturePilot=1&controls=gestures"></iframe><script>const f=document.querySelector("iframe");window.checkpoint=null;window.acks=[];window.result=null;addEventListener("message",e=>{if(e.source!==f.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready")f.contentWindow.postMessage({type:"elf-arcade-init",game:"tiny-ski-run",challenge:'+JSON.stringify(challenge)+',audioPreferences:{music:false,sfx:false}},"*");if(m.type==="elf-arcade-run-checkpoint")window.checkpoint=m.checkpoint.trace;if(m.type==="elf-arcade-checkpoint-ack")window.acks.push(m.token);if(m.type==="elf-arcade-replay")window.result=m.trace;});</script>');return;
 }
 const file=resolve(root,'.'+decodeURIComponent(u.pathname));if(!file.startsWith(root+sep)||!(await stat(file)).isFile())throw Error('not found');
 res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(file));
}catch{res.statusCode=404;res.end('Not found')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/fixture';
const engine=process.env.ARCADE_ENGINE==='webkit'?'webkit':'chromium',browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,executablePath:process.env.CHROMIUM||undefined,...(engine==='chromium'?{args:['--mute-audio','--no-sandbox','--disable-dev-shm-usage']}: {})});
const values=t=>Array.from({length:t.ticks},(_,i)=>CONTROL_ALPHABET.indexOf(t.controls[i*2])*64+CONTROL_ALPHABET.indexOf(t.controls[i*2+1])-1000);
const state=t=>{const sim=createSki(seed);values(t).forEach((v,i)=>sim.step(i,v));return sim.state};
try{for(const [w,h] of process.env.ARCADE_AUDIT_VIEW==='phone'?[[390,844]]:process.env.ARCADE_AUDIT_VIEW==='small'?[[320,568]]:[[390,844],[320,568]]){
 const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto(url);const f=page.frameLocator('iframe');await f.locator('#startButton').click();await page.waitForTimeout(90);
 const frame=page.frames().find(f=>f.url().includes('/arcade-ranked-tiny-ski-run/'));const canvas=f.locator('#gameCanvas'),pad=f.locator('#eaUnifiedJoystick'),bb=await canvas.boundingBox(),jb=await pad.boundingBox();assert.ok(bb&&jb&&bb.width>150&&bb.height>300&&jb.y>=bb.y+bb.height-4);assert.equal(await f.locator('html').getAttribute('data-ea-unified-controls'),'true');
 const client=engine==='chromium'?await ctx.newCDPSession(page):null;let token=0,last=0,currentTrace=null;
 const flush=async()=>{const k='checkpoint-'+(++token);await page.evaluate(k=>document.querySelector('iframe').contentWindow.postMessage({type:'elf-arcade-checkpoint-flush',game:'tiny-ski-run',token:k},'*'),k);await page.waitForFunction(k=>window.acks.includes(k),k);currentTrace=await page.evaluate(()=>window.result||window.checkpoint);assert.ok(currentTrace&&currentTrace.ticks>=last);return currentTrace;};
 const advance=async(ms=100)=>{await page.waitForTimeout(ms);const t=await flush(),v=values(t).slice(last);last=t.ticks;return v};
 const local=async(type,pt,id)=>{const sel=type==='pointerdown'&&pt.x>=jb.x&&pt.x<=jb.x+jb.width&&pt.y>=jb.y&&pt.y<=jb.y+jb.height?'#eaUnifiedJoystick':type==='pointerdown'?'#gameCanvas':'#gameCanvas';return frame.evaluate(({type,pt,id,sel})=>{const e=new PointerEvent(type,{pointerId:id,pointerType:'touch',clientX:pt.x,clientY:pt.y,bubbles:true,cancelable:true,button:0,buttons:type==='pointerup'||type==='pointercancel'?0:1});document.querySelector(sel).dispatchEvent(e)},{type,pt,id,sel});};
 let cur=null;
 const touch=async(type,x,y,id=1)=>{if(type==='touchStart'||type==='touchMove')cur={x,y,id};if(client){const pts=type==='touchEnd'||type==='touchCancel'?[]:[cur];await client.send('Input.dispatchTouchEvent',{type,touchPoints:pts});}else await local(({touchStart:'pointerdown',touchMove:'pointermove',touchEnd:'pointerup',touchCancel:'pointercancel'})[type],cur,id);};
 const median=a=>{assert.ok(a.length>0);const tail=a.slice(-5);return [...tail].sort((a,b)=>a-b)[Math.floor(tail.length/2)]};
 const origin={x:bb.x+bb.width*.45,y:bb.y+bb.height*.57},range=Math.max(52,Math.min(94,bb.width*.32));
 await flush();last=currentTrace.ticks;const startPos=state(currentTrace).player.x;
 await touch('touchStart',origin.x,origin.y);const down=await advance(65);assert.ok(down.every(x=>x===0),'initial touch should not jerk toward either edge');
 await touch('touchMove',origin.x+8,origin.y);const tiny=median(await advance(105));assert.ok(tiny>0&&tiny<250,'fine movement '+tiny);
 await touch('touchMove',origin.x+range*.46,origin.y);const moderate=median(await advance(150));assert.ok(moderate>tiny&&moderate<650,'moderate movement '+moderate);
 await touch('touchMove',origin.x+range,origin.y);const fullSamples=await advance(180);const full=median(fullSamples.slice(-5));assert.ok(full>=900,'full movement '+full);
 const rightPos=state(currentTrace).player.x;assert.ok(rightPos>startPos+3,'actual verified skier moves right');
 await touch('touchMove',origin.x,origin.y);assert.equal(median(await advance(130)),0,'centre return is neutral, not an abrupt full turn');
 await touch('touchMove',origin.x-range*.63,origin.y);const left=median(await advance(220));assert.ok(left< -250&&left> -900);
 await touch('touchMove',origin.x-range*.63,bb.y+bb.height+25);assert.ok(median(await advance(100))<0,'capture survives dragging outside game frame');
 const leftPos=state(currentTrace).player.x;assert.ok(leftPos<rightPos+2);
 await touch('touchEnd');assert.equal(median(await advance(105)),0,'release is neutral');
 // HUD rows are passive; drag near the top of the playfield to prove it
 // works independently of where the previous gesture began.
 const top={x:bb.x+bb.width*.22,y:bb.y+14};await touch('touchStart',top.x,top.y);await advance(50);await touch('touchMove',top.x+range*.54,top.y);assert.ok(median(await advance(125))>200,'top of piste accepts drag');await touch('touchCancel');assert.equal(median(await advance(130)),0);
 const hold={x:bb.x+bb.width*.18,y:bb.y+bb.height*.50};await touch('touchStart',hold.x,hold.y);await advance(160);const held=median(await advance(100));assert.ok(held<0&&held>=-640,'holding a point steers gently');await touch('touchEnd');await advance(80);
 // The installed joystick remains a separate, independently tunable
 // pointer source. Dispatch directly to its real element to avoid CDP's
 // opaque-iframe bottom-edge hit-test issue in the headless fixture.
 const jx=jb.x+jb.width/2,jy=jb.y+jb.height/2;
 const joy=async(type,x)=>pad.dispatchEvent(type,{pointerId:42,pointerType:'touch',clientX:x,clientY:jy,button:0,buttons:type==='pointerup'?0:1,bubbles:true,cancelable:true});
 assert.ok(await pad.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}));
 await joy('pointerdown',jx);await advance(40);assert.equal(await pad.getAttribute('data-held'),'true');
 await joy('pointermove',jx+jb.width*.18);const gentlePad=median(await advance(110));assert.ok(gentlePad>0&&gentlePad<550,'fine joystick also softened '+gentlePad);
 await joy('pointermove',jx+jb.width*.32);const fullPad=median(await advance(140));assert.ok(fullPad>=900,'full joystick retained');
 await joy('pointerup',jx);assert.equal(median(await advance(130)),0,'joystick release neutral');assert.equal(await pad.getAttribute('data-held'),null);
 await frame.evaluate(()=>window.elfArcadeHelpPause(true));await flush();const verified=verifySkiReplay(seed,currentTrace,Number.MAX_SAFE_INTEGER,true);assert.equal(verified.metres,Number(await f.locator('#distance').textContent()));assert.equal(verified.gates,Number(await f.locator('#gates').textContent()));assert.equal(await page.evaluate(()=>window.scrollY),0);assert.equal(await frame.evaluate(()=>window.scrollY),0);assert.deepEqual(errors,[]);
 console.log('FROSTPEAK PLAYFIELD PASS',{engine,w,h,startPos,rightPos,leftPos,tiny,moderate,full,left,held,gentlePad,fullPad,verified});
 await page.close();await ctx.close();
}}finally{await browser.close();server.close();}
