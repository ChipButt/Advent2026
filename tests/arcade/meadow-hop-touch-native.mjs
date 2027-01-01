// Real Chromium touchscreen input through each actual opaque native frame;
// WebKit uses synthetic touch PointerEvents (Playwright does not expose its
// multi-point touch driver), proving the same handler/replay path separately.
import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';
import {createServer} from 'node:http';
import {verifyBlockReplay} from '../../supabase/functions/_shared/arcade-block-endurance-replay.mjs';
import {verifyInvadersReplay} from '../../supabase/functions/_shared/arcade-invaders-fair-replay.mjs';
import {verifyCrossingEnduranceReplay} from '../../supabase/functions/_shared/arcade-crossing-endurance-replay.mjs';
import {verifyChimneyEndurance} from '../../supabase/functions/_shared/arcade-chimney-endurance-replay.mjs';
import {verifyStackEndurance} from '../../supabase/functions/_shared/arcade-stack-replay-v2.mjs';
import {verifyVillageEnduranceReplay} from '../../supabase/functions/_shared/arcade-village-endurance-replay.mjs';
import {createVersionedSnowRun} from '../../supabase/functions/_shared/arcade-snow-campaign-replay.mjs';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.cwd(),data=JSON.parse(fs.readFileSync(process.env.MATRIX_FIXTURES||'/tmp/elfington-lifecycle-start-fixtures.json','utf8'));
const configs={
 'present-stack':{dir:'present-stack',canvas:'#game',verify:(s,t)=>verifyStackEndurance(s,t,100000,'endurance-prefix-v3',true)},
 'snowy-crossing':{dir:'snowy-crossing',canvas:'#game',verify:(s,t)=>verifyCrossingEnduranceReplay(s,t,100000,true)},
 'santa-invaders':{dir:'santa-invaders',canvas:'#game',verify:(s,t)=>verifyInvadersReplay(s,t,100000,true)},
 'chimney-drop-in':{dir:'chimney-drop-in',canvas:'#world',verify:(s,t)=>verifyChimneyEndurance(s,t,100000,true)},
 'block-breaker':{dir:'block-breaker',canvas:'#gameCanvas',verify:(s,t)=>verifyBlockReplay(s,t,100000,true)},
 'snow-shoveller':{dir:'snow-shoveller',canvas:'#world',verify:(s,t)=>{const run=createVersionedSnowRun(s,{},null,'beach-two-pass-v3');for(const [x,y,u] of rows('snow-shoveller',t)){assert(!u);run.step(x,y)}return run.result()}},
 'christmas-village-hunt':{dir:'village-hunt',canvas:'#world',verify:(s,t)=>verifyVillageEnduranceReplay(s,t,100000,true)}
};
const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.mjs':'application/javascript','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.glb':'model/gltf-binary','.jpg':'image/jpeg','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg'};
const server=createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){const id=u.searchParams.get('game'),c=configs[id],session=data.sessions[id];assert(c&&session);res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width, initial-scale=1"><style>html,body{margin:0;overflow:hidden;width:100%;height:100%}iframe{border:0;width:100vw;height:100dvh}</style><script>window.checkpoints=[];window.messages=[];window.addEventListener("message",e=>{const f=document.querySelector("iframe");if(e.source!==f?.contentWindow)return;messages.push(e.data.type);if(e.data.type==="elf-arcade-ready")f.contentWindow.postMessage('+JSON.stringify({type:'elf-arcade-init',game:id,challenge:session.challenge,state:session.state||null,display_policy:session.reward_policy,audioPreferences:{music:false,sfx:false}})+',"*");if(e.data.type==="elf-arcade-run-checkpoint")checkpoints.push(e.data.checkpoint)});window.flush=()=>document.querySelector("iframe").contentWindow.postMessage({type:"elf-arcade-checkpoint-flush",game:'+JSON.stringify(id)+',token:"test"},"*")</script><iframe sandbox="allow-scripts" src="/games/arcade-ranked-'+c.dir+'/index.html?arcadeGame='+id+'&elfArcade=1&elfMode=practice&arcade=ranked&gesturePilot=1&controls=gestures&arcadeAutoStart=1"></iframe>');return;}
const f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())throw Error('file not found');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(fs.readFileSync(f));}catch{res.statusCode=404;res.end('Not found')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',snowAlpha='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function nAt(str,i,width,alphabet=alpha){let n=0;for(let j=0;j<width;j++){const v=alphabet.indexOf(str[i*width+j]);assert(v>=0);n=n*64+v}return n;}
function rows(id,t){const str=t.controls;return Array.from({length:t.ticks},(_,i)=>{if(id==='present-stack'){const n=alpha.indexOf(str[i>>1]);return [i%2?n&7:n>>3]}
 if(id==='snowy-crossing')return [nAt(str,i,1)];if(id==='christmas-village-hunt'){let n=nAt(str,i,5);return [(n>>>22)-127,((n>>>14)&255)-127,((n>>>3)&2047)*32,n&7]}
 if(id==='snow-shoveller'){const n=nAt(str,i,4,snowAlpha);return [(n>>>11)-127,((n>>>3)&255)-127,n&7]}
 const n=nAt(str,i,2);return [id==='chimney-drop-in'?(n>>2)-1:(n>>3)-1,n&(id==='chimney-drop-in'?3:7)];});}
const width=Number(process.env.MOVEMENT_WIDTH||390),height=width===320?568:844,engine=process.env.MOVEMENT_ENGINE||'chromium',browser=await(engine==='webkit'?webkit.launch({headless:true}):chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--mute-audio','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}));
const ids=['snowy-crossing'],failures=[];
try{for(const mode of ['joystick','field'])for(const id of ids){const c=configs[id],context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));try{
 await page.route('https://cdn.jsdelivr.net/npm/three@0.166.1/**',async r=>{const f=path.join(process.env.THREE_MODULE_ROOT||path.resolve('node_modules/three'),new URL(r.request().url()).pathname.split('/three@0.166.1/')[1]);if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({body:fs.readFileSync(f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}});return r.abort();});
 await page.goto(base+'/fixture?game='+id);await page.waitForFunction(()=>checkpoints.some(c=>(c.trace?.ticks??c.ticks)>5),null,{timeout:30000});
 const frame=page.frames().find(f=>f!==page.mainFrame()),loc=frame.locator(c.canvas).first(),box=await loc.boundingBox();assert(box&&box.width>100&&box.height>100,id+' empty playfield');
 const driver=engine==='chromium'?await context.newCDPSession(page):null;
 const wait=ms=>page.waitForTimeout(ms);
 async function flush(){if(id==='christmas-village-hunt'){await wait(650);}else{await page.evaluate(()=>window.flush());await wait(180);}const cp=await page.evaluate(()=>checkpoints.at(-1));assert(cp);return cp.trace||{ticks:cp.ticks,controls:cp.controls}}
 async function inject(type,points){
  if(driver){await driver.send('Input.dispatchTouchEvent',{type,touchPoints:points});return}
  const rect=await loc.boundingBox(),iframeBox=await page.locator('iframe').boundingBox();const coords=points.map(p=>({...p,x:p.x-iframeBox.x,y:p.y-iframeBox.y}));
  await loc.evaluate((el,{type,coords})=>{window.__touchPoints??=[];const old=window.__touchPoints;
   const payload=type==='touchEnd'||type==='touchCancel'?old:coords;
   for(const p of payload){const pointerId=p.id+1,exists=old.some(q=>q.id===p.id),event=type==='touchStart'&&!exists?'pointerdown':type==='touchEnd'?'pointerup':type==='touchCancel'?'pointercancel':'pointermove';el.dispatchEvent(new PointerEvent(event,{bubbles:true,cancelable:true,pointerId,pointerType:'touch',button:0,buttons:event==='pointerup'||event==='pointercancel'?0:1,clientX:p.x,clientY:p.y,isPrimary:p.id===1}));}
   window.__touchPoints=type==='touchEnd'||type==='touchCancel'?[]:coords;
  },{type,coords});
 }
 async function stroke(origin,dx,dy,hold=400,cancel=false){const pt={x:box.x+box.width*origin,y:box.y+box.height*.47,id:1};await inject('touchStart',[pt]);await inject('touchMove',[{...pt,x:pt.x+dx,y:pt.y+dy}]);await wait(hold);await inject(cancel?'touchCancel':'touchEnd',[]);await wait(180);}
  const joy=frame.locator('#eaUnifiedJoystick'),jbox=await joy.boundingBox();assert(jbox&&jbox.width>70);
 const ptJoy={x:jbox.x+jbox.width/2,y:jbox.y+jbox.height/2,id:1},ptField={x:box.x+box.width*.52,y:box.y+box.height*.46,id:1};
 // Use actual native touch on Chromium, same touch PointerEvent route in WebKit.
 async function jsTouch(type,points,target){
  if(driver){await inject(type,points);return}
  const fb=await page.locator('iframe').boundingBox();
  const cs=points.map(p=>({...p,x:p.x-fb.x,y:p.y-fb.y}));
  await target.evaluate((el,{type,cs})=>{window.__testCrossTouch??=[];
   const prior=window.__testCrossTouch;const next=type==='touchEnd'||type==='touchCancel'?prior:cs;
   for(const p of next){let kind=type==='touchStart'?'pointerdown':type==='touchEnd'?'pointerup':type==='touchCancel'?'pointercancel':'pointermove';el.dispatchEvent(new PointerEvent(kind,{bubbles:true,cancelable:true,pointerId:p.id+1,pointerType:'touch',button:0,buttons:kind==='pointerup'||kind==='pointercancel'?0:1,clientX:p.x,clientY:p.y,isPrimary:true}));}window.__testCrossTouch=type==='touchEnd'||type==='touchCancel'?[]:cs;
  },{type,cs});
 }
 async function segment(target,pt,points){
  const before=await flush();await jsTouch('touchStart',[pt],target);
  for(const [dx,dy,ms] of points){await jsTouch('touchMove',[{...pt,x:pt.x+dx,y:pt.y+dy}],target);await wait(ms);}
  await jsTouch('touchEnd',[],target);const after=await flush();return rows(id,after).slice(before.ticks).map(r=>r[0]).filter(Boolean);
 }
 const values={};
 if(mode==='joystick'){
  values.jitter=await segment(joy,ptJoy,[[9,-8,60],[-10,8,60],[11,5,60],[2,1,100]]);assert.deepEqual(values.jitter,[],'centre jitter moved rabbit');
  if(engine==='webkit'){const start=await flush();await joy.tap({position:{x:jbox.width/2,y:jbox.height/2-28}});const finish=await flush();values.one=rows(id,finish).slice(start.ticks).map(r=>r[0]).filter(Boolean);}else values.one=await segment(joy,ptJoy,[[0,-28,200]]);assert.deepEqual(values.one,[3],'one deliberate forward hop');
  values.left=await segment(joy,ptJoy,[[-28,0,40],[-16,-16,20],[-25,-20,20],[0,0,50]]);assert.deepEqual(values.left,[1],'diagonal jitter or neutral caused extra hops');
  values.held=await segment(joy,ptJoy,[[28,0,960]]);assert.ok(values.held.length>=2&&values.held.length<=3&&values.held.every(x=>x===2),'held repeat was not 0/500/860ms: '+values.held);
 }else{
  values.fieldForward=await segment(loc,ptField,[[0,-29,200]]);assert.deepEqual(values.fieldForward,[3],'one forward field gesture');
  values.fieldJitter=await segment(loc,ptField,[[11,0,90],[-10,0,90],[3,1,80]]);assert.deepEqual(values.fieldJitter,[],'field jitter triggered hop');
  values.fieldHold=await segment(loc,ptField,[[-31,0,960]]);assert.ok(values.fieldHold.length>=2&&values.fieldHold.length<=3&&values.fieldHold.every(x=>x===1),'field held repeat mismatch: '+values.fieldHold);
 }
 const beforeNeutral=await flush();await wait(550);const final=await flush();assert.ok(final.ticks>beforeNeutral.ticks+10,'game stopped during neutral test');assert.ok(rows(id,final).slice(beforeNeutral.ticks).every(([d])=>d===0),'ghost repeat after release');
 console.log('MEADOW CADENCE',engine,width,mode,JSON.stringify(values));
 const replay=c.verify(data.sessions[id].challenge.seed,final);assert(replay&&Number.isFinite(replay.score));assert.deepEqual(errors,[]);console.log('PLAYFIELD PASS',engine,width,id,'ticks',final.ticks,'source',driver?'CDP real touch':'WebKit synthetic touch PointerEvents','checkpoint independently replayed',replay.score);
 }catch(e){failures.push([id,String(e)]);console.log('PLAYFIELD FAIL',engine,width,id,String(e),'errors',JSON.stringify(errors),'messages',await page.evaluate(()=>window.messages?.slice(-10)).catch(()=>null));await page.screenshot({path:'/tmp/field-drag-fail-'+width+'-'+id+'.png'}).catch(()=>{});}
 finally{await context.close();}
}console.log('PLAYFIELD MATRIX',engine,width,ids.length,JSON.stringify(failures));assert.equal(failures.length,0);}finally{await browser.close();server.close()}
