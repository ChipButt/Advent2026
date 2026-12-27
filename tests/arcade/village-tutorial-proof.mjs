import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=process.cwd(),out=process.env.VILLAGE_COACH_PROOF||'/tmp/village-coach-proof';
await mkdir(out,{recursive:true});
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.gltf':'model/gltf+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff':'font/woff'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;overflow:hidden}iframe{border:0;width:100vw;height:100dvh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-village-hunt/index.html?elfArcade=1&elfMode=practice&arcade=ranked&gesturePilot=1&controls=gestures&gestureTraining=1"></iframe><script>window.results=[];const frame=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;if(e.data.type==="elf-arcade-ready")e.source.postMessage({type:"elf-arcade-init",game:"christmas-village-hunt",challenge:{version:"village-hunt-replay-v1",seed:721901,tick_hz:25,max_ticks:6000}},"*");else if(e.data.type==="elf-arcade-training-done")window.results.push(e.data);});</script>');return}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{for(const [name,width,height,touch] of [['phone',390,745,true],['small',320,568,true],['desktop',1280,720,false]]){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});const page=await ctx.newPage(),errors=[];
 page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(String(e)));
 await page.route('https://cdn.jsdelivr.net/npm/three@0.166.1/**',async route=>{const rel=new URL(route.request().url()).pathname.split('/three@0.166.1/')[1];const f=resolve(root,'node_modules/three',rel);if(!f.startsWith(resolve(root,'node_modules/three')+sep))return route.abort();try{await route.fulfill({body:await readFile(f),contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}})}catch{await route.abort()}});
 await page.goto(base+'/fixture');const f=page.frameLocator('iframe'),frame=page.frames().find(x=>x.url().includes('arcade-ranked-village-hunt'));
 const coach=f.locator('#eaGestureCoach'),heading=coach.locator('h2'),wait=ms=>page.waitForTimeout(ms);
 const screen=async(n,title)=>{await heading.filter({hasText:title}).waitFor();await frame.evaluate(()=>document.fonts.ready);const b=await coach.boundingBox();assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=width+.5&&b.y+b.height<=height+.5,JSON.stringify(b));assert.equal(await frame.evaluate(()=>document.fonts.check('12px "Elfington Action Pixel"')),true);await page.screenshot({path:out+'/'+name+'-'+n+'.png'});console.log(name,n,title,Math.round(b.height));};
 await screen('intro','Learn the controls');await f.locator('#eaCoachStart').click();await screen('1','Move');
 const cdp=touch?await ctx.newCDPSession(page):null,joy=await f.locator('#joystick').boundingBox(),world=await f.locator('#world').boundingBox();
 const touchEvent=async(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
 const jp=(dx,dy,id=1)=>({x:joy.x+joy.width/2+dx,y:joy.y+joy.height/2+dy,id});
 async function move(dx,dy,ms){await touchEvent('touchStart',[jp(dx,dy)]);await wait(ms);await touchEvent('touchEnd',[])}
 const tap=async(sel)=>{const b=await f.locator(sel).boundingBox();if(!b)return;await touchEvent('touchStart',[{x:b.x+b.width/2,y:b.y+b.height/2,id:2}]);await wait(100);await touchEvent('touchEnd',[])};
 if(touch){await move(0,-28,220)}else{await page.keyboard.down('KeyW');await wait(220);await page.keyboard.up('KeyW')}
 await screen('2','Look around');
 const x=world.x+world.width*.71,y=world.y+world.height*.44;
 if(touch){await touchEvent('touchStart',[{x,y,id:2}]);await touchEvent('touchMove',[{x:x+12,y,id:2}]);await touchEvent('touchMove',[{x,y,id:2}]);await touchEvent('touchEnd',[])}else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+12,y,{steps:2});await page.mouse.move(x,y,{steps:2});await page.mouse.up()}
 await screen('3','Jump');
 if(touch)await tap('#jumpBtn');else await page.keyboard.press('Space');
 await screen('4','Run');await wait(650);
 if(touch){const b=await f.locator('#runBtn').boundingBox(),run={x:b.x+b.width/2,y:b.y+b.height/2,id:2};await touchEvent('touchStart',[jp(0,-30),run]);await wait(220);await touchEvent('touchEnd',[])}else{await page.keyboard.down('ShiftLeft');await page.keyboard.down('KeyW');await wait(220);await page.keyboard.up('KeyW');await page.keyboard.up('ShiftLeft')}
 await screen('5','Collect a parcel');
 // Genuine pickup event is required; an out-of-range E input must not complete the tutorial.
 if(!touch){await page.keyboard.press('KeyE');await wait(100);assert.equal(await heading.textContent(),'Collect a parcel')}
 // Walk straight toward the tutorial seed's nearest parcel, collecting on contact.
 if(touch){await touchEvent('touchStart',[jp(0,-35)]);for(let i=0;i<100&&await heading.textContent()==='Collect a parcel';i++)await wait(150);await touchEvent('touchEnd',[])}
 else{await page.keyboard.down('KeyW');for(let i=0;i<100&&await heading.textContent()==='Collect a parcel';i++){await page.keyboard.press('KeyE');await wait(150)}await page.keyboard.up('KeyW')}
 console.log(name,'pickup status',await heading.textContent(),await f.locator('#carryBadgeNumber').textContent());
 await screen('complete','Ready to play!');assert.equal(await page.evaluate(()=>window.results.length),0);await f.locator('#eaCoachPlay').click();await page.waitForFunction(()=>window.results.length===1);assert.equal(await page.evaluate(()=>window.results[0].completed),true);assert.deepEqual(errors,[]);await ctx.close();
}}finally{await browser.close();server.close()}
