import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.woff':'font/woff','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><iframe style="border:0;width:100vw;height:100vh" sandbox="allow-scripts" src="/games/arcade-ranked-present-stack/index.html?arcade=ranked&gesturePilot=1"></iframe><script>window.messages=[];let f=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==f.contentWindow||e.origin!=="null")return;window.messages.push(e.data);if(e.data.type==="elf-arcade-ready"){let now=Date.now();e.source.postMessage({type:"elf-arcade-init",game:"present-stack",challenge:{version:"stack-replay-v1",rules:"endurance-prefix-v3",seed:0,tick_hz:60,max_ticks:120},server_now:new Date(now).toISOString(),expires_at:new Date(now+10000).toISOString(),display_policy:{version:"score-v4",points_basis:"native",raw_score_step:10}},"*");}})</script>');return}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');let data=await readFile(f);if(u.pathname.endsWith('/arcade-ranked-present-stack/game.js'))data=data.toString().replace('PROOF_MAX=432000','PROOF_MAX=120');res.end(data);
}catch{res.statusCode=404;res.end('not found')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/fixture';
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});
try{
 const ctx=await browser.newContext({viewport:{width:390,height:745},isMobile:true,hasTouch:true}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.clock.install();await p.goto(url);const f=p.frameLocator('iframe');await f.locator('#start').click();assert.equal(await f.locator('#rankedNotice').isVisible(),false);await p.clock.runFor(11000);
 assert.equal(await f.locator('#rankedNotice').isVisible(),true);assert.equal(await f.locator('#overlay').isVisible(),false);assert.ok(await f.locator('#eaUnifiedJoystick').isVisible());const board=await f.locator('.stage').boundingBox(),joy=await f.locator('#eaUnifiedJoystick').boundingBox();assert.ok(board.y+board.height+3<=joy.y,'Expired notice must not obscure playfield or controls');assert.equal(await p.evaluate(()=>window.messages.filter(m=>m.type==='elf-arcade-replay').length),0);assert.equal(await p.evaluate(()=>window.messages.filter(m=>m.type==='elf-arcade-ranked-prefix').length),1);
 // Use the real native game loop until its natural heart/ceiling loss. Expiry
 // never creates a terminal state or submits a fabricated result.
 for(let n=0;n<40&&!await f.locator('#end').isVisible();n++)await p.clock.runFor(5000);
 assert.ok(await f.locator('#end').isVisible());assert.match(await f.locator('#endTitle').innerText(),/OUT OF HEARTS|STACK REACHED CEILING/);
 const msgs=await p.evaluate(()=>window.messages);const prefix=msgs.find(m=>m.type==='elf-arcade-ranked-prefix'),end=msgs.find(m=>m.type==='elf-arcade-replay');assert.equal(prefix.trace.ticks,120);assert.equal(prefix.trace.controls.length,60);assert.deepEqual(end.trace,prefix.trace);assert.equal(await f.locator('#resultNotice').isVisible(),false);
 assert.deepEqual(errors,[]);console.log('PASS real browser (test-only 120 tick cap): exact prefix event once, native play continues to genuine loss, final frozen trace identical.');
 await ctx.close();
}finally{await browser.close();server.close()}
