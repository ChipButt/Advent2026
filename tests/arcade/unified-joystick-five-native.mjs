import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
import {verifySkiReplay} from '../../supabase/functions/_shared/arcade-ski-replay.mjs';
import {verifyTwoGames,CHIMNEY,STACK} from '../../supabase/functions/_shared/arcade-two-replay.mjs';
import {verifyBlockReplay} from '../../supabase/functions/_shared/arcade-block-replay.mjs';
import {verifySnowReplay} from '../../supabase/functions/_shared/arcade-snow-replay.mjs';
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const rates={"snowy-crossing":80,"santa-invaders":350,"christmas-dash":2500,"tiny-ski-run":250,"chimney-drop-in":3000,"present-stack":2500,"block-breaker":600,"snow-shoveller":1500};
const games={
 'tiny-ski-run':{version:'ski-replay-v1',seed:0,max:9600,hz:60,verify:verifySkiReplay,start:'#startButton',score:'#finalScore',axis:'analogX'},
 'chimney-drop-in':{version:CHIMNEY,seed:0,max:7200,hz:60,verify:(seed,t,e)=>verifyTwoGames(CHIMNEY,seed,t,e),start:'#primaryButton',score:'#score',axis:'horizontal'},
 'present-stack':{version:STACK,seed:0,max:7200,hz:60,verify:(seed,t,e)=>verifyTwoGames(STACK,seed,t,e),start:'#start',score:'#finalScore',axis:'horizontal',action:'[data-hold=jump]'},
 'block-breaker':{version:'block-breaker-replay-v1',seed:7,max:21600,hz:60,verify:verifyBlockReplay,start:'#startGameButton',score:'#resultScore',axis:'horizontal',action:'#eaLaunchBall'},
 'snow-shoveller':{version:'snow-shoveller-replay-v1',seed:0,max:3600,hz:20,verify:verifySnowReplay,start:'#startBtn',score:'#raceScore',axis:'analog2'}
};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){const id=u.searchParams.get('game'),g=games[id];assert.ok(g);res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;overflow:hidden;width:100%;height:100%}iframe{border:0;width:100vw;height:100dvh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-'+id+'/index.html?arcade=ranked&gesturePilot=1"></iframe><script>window.received=[];window.helpAcks=[];const f=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==f.contentWindow||e.origin!=="null")return;if(e.data.type==="elf-arcade-ready")e.source.postMessage({type:"elf-arcade-init",game:'+JSON.stringify(id)+',challenge:'+JSON.stringify({version:g.version,seed:g.seed,tick_hz:g.hz,max_ticks:g.max})+',display_policy:'+JSON.stringify({version:'score-v4',points_basis:'native',raw_score_step:rates[id]})+'},"*");else if(e.data.type==="elf-arcade-replay")window.received.push(e.data);else if(e.data.type==="elf-arcade-help-state")window.helpAcks.push(e.data)});</script>');return;}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));
}catch{res.statusCode=404;res.end('Not found')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
try{for(const [id,g] of Object.entries(games)){
 const ctx=await browser.newContext({viewport:{width:390,height:745},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(30000);await p.clock.install();await p.goto(base+'/fixture?game='+id);const f=p.frameLocator('iframe'),driver=await ctx.newCDPSession(p);await f.locator(g.start).click();await p.clock.runFor(100);
const token='00000000-0000-4000-8000-000000000001';const command=phase=>p.evaluate(({phase,token})=>document.querySelector('iframe').contentWindow.postMessage({type:'elf-arcade-help-'+phase,token},'*'),{phase,token});await command('pause');await p.clock.runFor(60);await p.waitForFunction(()=>window.helpAcks.some(a=>a.phase==='pause'&&a.ok===true));await p.clock.runFor(2400);assert.equal(await p.evaluate(()=>window.received.length),0);await command('resume');await p.clock.runFor(60);await p.waitForFunction(()=>window.helpAcks.some(a=>a.phase==='resume'&&a.ok===true));console.log('NATIVE HELP PAUSE/RESUME',id);
const pad=f.locator('#eaUnifiedJoystick');await pad.waitFor();assert.equal(await pad.getAttribute('data-axis'),g.axis);assert.equal(await f.locator('#eaGestureToggle').count(),0);const b=await pad.boundingBox();console.log('JOYSTICK BOUNDS',id,JSON.stringify(b));assert.ok(b&&b.width>=98&&b.height>=98&&b.x<30,JSON.stringify({id,b}));const center={x:b.x+b.width/2,y:b.y+b.height/2};
 assert.equal(await pad.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),true);
 async function steer(dx,dy,ms){await driver.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[center]});await driver.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:center.x+dx,y:center.y+dy}]});await p.clock.runFor(ms);assert.equal(await pad.getAttribute('data-held'),'true');await driver.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.clock.runFor(150);assert.equal(await pad.getAttribute('data-held'),null)}
 if(g.action){const action=f.locator(g.action),ab=await action.boundingBox();assert.ok(ab&&ab.width>=54&&ab.height>=54&&ab.x>b.x+b.width);assert.equal(await action.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),true);await driver.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:ab.x+ab.width/2,y:ab.y+ab.height/2}]});await p.clock.runFor(80);await driver.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 await steer(-35,0,300);await steer(35,0,300);if(g.axis==='analog2'){await steer(0,-35,220);await steer(0,35,220)}
 for(let i=0;i<(id==='block-breaker'?74:40)&&!await p.evaluate(()=>window.received.length);i++)await p.clock.runFor(5000);
 await p.waitForFunction(()=>window.received.length===1,null,{timeout:30000});const m=await p.evaluate(()=>window.received[0]);const a=m.trace.actions;assert.ok(a.length>1,JSON.stringify(a));
 if(id==='tiny-ski-run'){assert.ok(a.some(t=>t[1]<0)&&a.some(t=>t[1]>0),JSON.stringify(a));assert.ok(a.some(t=>t[1]===0));}
 if(id==='chimney-drop-in'){assert.ok(a.some(t=>(t[1]&1))&&a.some(t=>(t[1]&2)),JSON.stringify(a));assert.ok(a.some(t=>t[1]===0));}
 if(id==='present-stack'){assert.ok(a.some(t=>(t[1]&1))&&a.some(t=>(t[1]&2))&&a.some(t=>(t[1]&4)),JSON.stringify(a));assert.ok(a.some(t=>t[1]===0));}
 if(id==='block-breaker'){assert.ok(a.some(t=>(t[2]&1))&&a.some(t=>(t[2]&2))&&a.some(t=>t[3]===1),JSON.stringify(a));assert.ok(a.some(t=>t[2]===0));}
 if(id==='snow-shoveller'){assert.ok(a.some(t=>t[1]==='move'&&t[2]<0)&&a.some(t=>t[1]==='move'&&t[2]>0)&&a.some(t=>t[1]==='move'&&t[3]<0)&&a.some(t=>t[1]==='move'&&t[3]>0),JSON.stringify(a));assert.ok(a.some(t=>t[1]==='move'&&t[2]===0&&t[3]===0));}
 const v=g.verify(g.seed,m.trace,id==='block-breaker'?361000:200000);const score=Number((await f.locator(g.score).textContent()).replace(/[^0-9]/g,''));assert.equal(Math.floor(v.score*10/rates[id]),score,JSON.stringify({id,v,score}));assert.deepEqual(errors,[]);console.log("PASS",id,"actual touch joystick, release, action, natural verified replay",JSON.stringify(v));await ctx.close();
}}finally{await browser.close();server.close()}
