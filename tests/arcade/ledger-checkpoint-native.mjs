import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {makeSyrupBoard,syrupCanPour} from '../../games/arcade-ranked-syrup-sort/engine-v3.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.ogg':'audio/ogg','.wav':'audio/wav'};
const configs={
 syrup:{game:'christmas-potion-sort',dir:'syrup-sort',challenge:{version:'potion-sort-endurance-v3',rules:'board-ledger-undo-v3',seed:1,max_pours:50},state:{next_board:1,score:0}},
 knockdown:{game:'snowball-knockdown',dir:'snowball-knockdown',challenge:{version:'knockdown-endurance-replay-v2',seed:1},state:{next_round:0,score:0,objective:0,cleared_rounds:0,ticks:0}},
 snow:{game:'snow-shoveller',dir:'snow-shoveller',challenge:{version:'snow-campaign-replay-v2',seed:1,tick_hz:20,rules:'district-ledger-v2',max_district_ticks:144000,max_bytes:1048576},state:{districts:0,banked:0,ticks:0}}
};
const root=process.cwd();
const server=createServer(async(req,res)=>{try{
 let u=new URL(req.url,'http://localhost');
 if(u.pathname==='/fixture'){
  const c=structuredClone(configs[u.searchParams.get('game')]);if(!c)throw Error();
  if(u.searchParams.has('advance')){if(c.dir==='syrup-sort')c.state={next_board:2,score:7};if(c.dir==='snowball-knockdown')c.state={next_round:1,score:1100,objective:11,cleared_rounds:1,ticks:100};if(c.dir==='snow-shoveller')c.state={districts:1,banked:10000,ticks:400,delivered:100,coins:100,fraction:0,up:{power:1,capacity:1,pouches:1,boots:1},saved:[],direction:[1,0],helpers:[],restarted_district:true};}
  res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-'+c.dir+'/index.html"></iframe><script>const cfg='+JSON.stringify(c)+';const f=document.querySelector("iframe");window.received=[];window.flush=()=>f.contentWindow.postMessage({type:"elf-arcade-checkpoint-flush",game:cfg.game,token:"test"},"*");addEventListener("message",e=>{if(e.source!==f.contentWindow||e.origin!=="null")return;const d=e.data;if(d.type==="elf-arcade-ready"){f.contentWindow.postMessage({type:"elf-arcade-init",game:cfg.game,challenge:cfg.challenge,state:cfg.state,checkpoint:JSON.parse(localStorage.getItem(cfg.game)||"null"),audioPreferences:{sfx:false,music:false}},"*")}else if(d.type==="elf-arcade-run-checkpoint"){localStorage.setItem(cfg.game,JSON.stringify(d.checkpoint));window.received.push(d.checkpoint);}else if(d.type==="elf-arcade-checkpoint-ack"){window.ack=d.token;}});</script>');return;
 }
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error();
 res.setHeader('Content-Type',MIME[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));
 }catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--mute-audio','--no-sandbox']}: {args:['--mute-audio']})});
try{
 const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});p.setDefaultTimeout(20000);const errors=[];p.on('pageerror',e=>{errors.push(String(e));console.error('PAGEERROR',String(e));});await p.clock.install();
 const open=async(name,advance=false)=>{await p.goto(base+'/fixture?game='+name+(advance?'&advance=1':''));return p.frameLocator('iframe')};
 const snap=async()=>p.evaluate(()=>received.at(-1));
 const flush=async()=>{await p.evaluate(()=>{window.ack=null;flush()});await p.waitForFunction(()=>window.ack==='test');return snap()};
 let f=await open('syrup');await p.waitForFunction(()=>received.length>0);
 const first=makeSyrupBoard(1,1),moves=first.allowance;let pair;outer:for(let a=0;a<first.bottles.length;a++)for(let b=0;b<first.bottles.length;b++)if(syrupCanPour(first.bottles,a,b)){pair=[a,b];break outer}
 await f.locator('[data-index="'+pair[0]+'"]').click();await f.locator('[data-index="'+pair[1]+'"]').click();
 const saved=await flush();assert.deepEqual(saved.pours,[pair]); // force-close during animated pour
 await p.reload();await p.waitForFunction(()=>received.length>0);assert.equal(Number(await f.locator('#pours').textContent()),moves-1);
 assert.equal(await f.locator('#undo').isEnabled(),true);
 await f.locator('#undo').click();await p.clock.runFor(1700);const reversed=await flush();assert.deepEqual(reversed.pours,[pair,['undo']]);await p.reload();await p.waitForFunction(()=>received.length>0);assert.equal(Number(await f.locator('#pours').textContent()),moves-2);assert.equal(await f.locator('#undo').isDisabled(),true);
 f=await open('syrup',true);await p.waitForFunction(()=>received.length>0);assert.equal((await snap()).board,2);assert.deepEqual((await snap()).pours,[]);assert.equal(await f.locator('#score').textContent(),'7');
 console.log('PASS Syrup same board and paid Undo history after mid-pour and post-Undo reload, stale prefix ignored after ledger advances');
 f=await open('knockdown');await f.locator('#playBtn').click();await f.locator('#game').press('Enter');await p.clock.runFor(250);
 const shot=await flush();assert.equal(shot.shots.length,1);assert.ok(shot.ticks>0);await p.reload();await p.waitForFunction(()=>received.length>0);const resumed=await p.evaluate(()=>received[0]);assert.deepEqual(resumed.shots,shot.shots);assert.ok(resumed.ticks>=shot.ticks);assert.equal(resumed.round,0);assert.equal(await f.locator('#overlay').isHidden(),true);
 await p.clock.runFor(1000);const progressed=await flush();assert.ok(progressed.ticks>=resumed.ticks);assert.deepEqual(progressed.shots,shot.shots);
 f=await open('knockdown',true);await f.locator('#playBtn').click();await p.waitForFunction(()=>received.length>0);assert.equal((await snap()).round,1);assert.deepEqual((await snap()).shots,[]);assert.equal(await f.locator('#score').textContent(),'1,100');
 console.log('PASS Knockdown exact launched shot and tick-prefix restoration, then continuing the same round; stale round ignored');
 f=await open('snow');await f.locator('#startBtn').click();await p.clock.runFor(200);if(await f.locator('#welcome').evaluate(e=>e.classList.contains('open')))await f.locator('#startBtn').click();await p.waitForFunction(()=>received.length>0);
 await f.locator('#world').click();await p.keyboard.down('d');await p.clock.runFor(1500);await p.keyboard.up('d');
 const district=await flush();assert.ok(district.ticks>=20);assert.equal(district.controls.length,4*district.ticks);
 await p.reload();await p.waitForFunction(()=>received.length>0);const resumedSnow=await p.evaluate(()=>received[0]);assert.equal(resumedSnow.district,0);assert.ok(resumedSnow.controls.startsWith(district.controls));assert.ok(resumedSnow.ticks>=district.ticks);assert.equal(await f.locator('#welcome').evaluate(e=>e.classList.contains('open')),false);
 await p.clock.runFor(1100);const progressedSnow=await flush();assert.ok(progressedSnow.controls.startsWith(resumedSnow.controls));assert.ok(progressedSnow.ticks>resumedSnow.ticks);
 f=await open('snow',true);await f.locator('#startBtn').click();await p.clock.runFor(100);if(await f.locator('#welcome').evaluate(e=>e.classList.contains('open')))await f.locator('#startBtn').click();await p.waitForFunction(()=>received.length>0);const newDistrict=await p.evaluate(()=>received[0]);assert.equal(newDistrict.district,1);assert.equal(newDistrict.ticks,0);assert.equal(newDistrict.controls,'');
 console.log('PASS Snow Vacuum deterministic input prefix restoration and continuation in the same district; stale district ignored');
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close();}
