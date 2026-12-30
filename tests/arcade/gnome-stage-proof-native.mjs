import assert from 'node:assert/strict';
import {createWorkshopRun} from '../../supabase/functions/_shared/arcade-workshop-endurance-engine.mjs';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright');
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.gltf':'model/gltf+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const games={'workshop-watch':{version:'workshop-watch-endurance-v2',seed:0,start:'#playButton'}};
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost'),game=u.searchParams.get('game'),d=games[game];if(u.pathname==='/fixture'){
 const challenge={version:d.version,seed:d.seed,rules:'endurance-v2',tick_hz:20,max_ticks:144000,max_bytes:1048576};
 res.setHeader('Content-Type','text/html');res.end(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-${game}/index.html?arcade=ranked&amp;arcadeGame=workshop-watch"></iframe><script>window.latest=null;window.acks=[];const frame=document.querySelector("iframe");window.send=(type,p={})=>frame.contentWindow.postMessage({game:${JSON.stringify(game)},type,...p},"*");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){window.send("elf-arcade-init",{challenge:${JSON.stringify(challenge)},display_policy:{version:"score-v4",points_basis:"native",raw_score_step:200},checkpoint:JSON.parse(sessionStorage.getItem("checkpoint")||"null")});}else if(m.type==="elf-arcade-run-checkpoint"){window.latest=m.checkpoint;}else if(m.type==="elf-arcade-checkpoint-ack"){window.acks.push(m.token)}});</script>`);return;
 }const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));
}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--mute-audio','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
const golden=JSON.parse(await readFile('tests/arcade/workshop-endurance-goldens.json','utf8'))[0];
for(const ticks of [3000,5700,9000]){
 const run=createWorkshopRun(golden.seed);let pos=0;for(let t=0;t<ticks;t++){while(golden.trace.actions[pos]?.[0]===t)run.action(golden.trace.actions[pos++].slice(1));run.step();}
 const snap=run.snapshot(),cp={version:1,seed:golden.seed,trace:{ticks,actions:golden.trace.actions.filter(a=>a[0]<ticks)},pending:[],buildType:null,selectedTower:-1};
 assert.ok(snap.tracks>=1&&!snap.done);
 const page=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});page.setDefaultTimeout(45000);const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(cp=>{if(window===window.top)sessionStorage.setItem('checkpoint',JSON.stringify(cp));Object.defineProperty(window,'AudioContext',{value:class{constructor(){throw Error('Muted test')}}});Object.defineProperty(window,'webkitAudioContext',{value:window.AudioContext})},cp);
 await page.goto(base+'/fixture?game=workshop-watch');const f=page.frameLocator('iframe');
 await page.waitForFunction(t=>window.latest?.trace?.ticks>=t,ticks);
 await f.locator('#stageHud').filter({hasText:String(snap.tracks+1).padStart(2,'0')}).waitFor();
 assert.equal(Number(await f.locator('#scoreHud').textContent()),Math.floor(snap.defence/20));await page.screenshot({path:process.env.PROOF_DIR+'/390-stage-'+(snap.tracks+1)+'.jpg',type:'jpeg',quality:94});
 assert.deepEqual(errors,[]);console.log('RESTORED REAL VERIFIED PREFIX',ticks,JSON.stringify(snap),await f.locator('#stageHud').textContent());await page.close();
}
}finally {await browser.close();server.close();}
