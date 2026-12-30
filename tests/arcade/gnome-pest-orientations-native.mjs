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
 const challenge={version:d.version,seed:Number(u.searchParams.get('seed')||d.seed),rules:'endurance-v2',tick_hz:20,max_ticks:144000,max_bytes:1048576};
 res.setHeader('Content-Type','text/html');res.end(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-${game}/index.html?arcade=ranked&amp;arcadeGame=workshop-watch"></iframe><script>window.latest=null;window.acks=[];const frame=document.querySelector("iframe");window.send=(type,p={})=>frame.contentWindow.postMessage({game:${JSON.stringify(game)},type,...p},"*");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){window.send("elf-arcade-init",{challenge:${JSON.stringify(challenge)},display_policy:{version:"score-v4",points_basis:"native",raw_score_step:200},checkpoint:JSON.parse(sessionStorage.getItem("checkpoint")||"null")});}else if(m.type==="elf-arcade-run-checkpoint"){window.latest=m.checkpoint;}else if(m.type==="elf-arcade-checkpoint-ack"){window.acks.push(m.token)}});</script>`);return;
 }const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));
}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--mute-audio','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});

try{
const goldens=JSON.parse(await readFile('tests/arcade/workshop-endurance-goldens.json','utf8'));
const all=new Map();
for(const golden of goldens){
 const ticks=golden.trace.ticks-200,cp={version:1,seed:golden.seed,trace:{ticks,actions:golden.trace.actions.filter(a=>a[0]<ticks)},pending:[],buildType:null,selectedTower:-1};
 const page=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')console.log('CHILD',m.text())});
 const game=await readFile('games/arcade-ranked-workshop-watch/game.js','utf8');
 const instrumented=game.replace('const im=new Image();','const im=new Image();im.crossOrigin="anonymous";').replace('}catch{trace.ticks=0;','}catch(e){console.error("proof restore error",e);trace.ticks=0;').replace('if(trace.ticks%400===0)await new Promise(r=>setTimeout(r,0));','if(trace.ticks%8===0&&level>=2)draw();if(trace.ticks%400===0)await new Promise(r=>setTimeout(r,0));').replace('  drawPlacementGhost();',(`drawPlacementGhost();
   if(restoring){window.__pestViews??={};for(const e of enemies){if(e.kind==='ginger'||e.kind==='boss'||e.dead||e.x<26||e.y<26||e.x>W-26||e.y>H-26||enemies.some(o=>o!==e&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<35))continue;
      const key=e.kind+'-'+e.row;if(window.__pestViews[key])continue;const snap=document.createElement('canvas');snap.width=snap.height=56;snap.getContext('2d').drawImage(canvas,Math.round(e.x)-28,Math.round(e.y)-28,56,56,0,0,56,56);
      window.__pestViews[key]={png:snap.toDataURL(),tick:trace.ticks,stage:level,x:e.x,y:e.y,dir:['front','left','right','rear'][e.row]};}}
  `));
 await page.route('**/games/arcade-ranked-workshop-watch/game.js?*',r=>r.fulfill({body:instrumented,contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await page.addInitScript(cp=>{if(window===window.top)sessionStorage.setItem('checkpoint',JSON.stringify(cp));Object.defineProperty(window,'AudioContext',{value:class{constructor(){throw Error('Muted test')}}});Object.defineProperty(window,'webkitAudioContext',{value:window.AudioContext})},cp);
 await page.goto(base+'/fixture?game=workshop-watch&seed='+golden.seed);const f=page.frameLocator('iframe');
 await page.waitForFunction(t=>window.latest?.trace?.ticks>=t,ticks);
 const seen=await f.locator('body').evaluate(()=>window.__pestViews||{});for(const [key,value] of Object.entries(seen)){if(!all.has(key))all.set(key,value)}
 console.log('ACTUAL VERIFIED REPLAY CAPTURES seed',golden.seed,Object.keys(seen).join(', '),'total',all.size,JSON.stringify([...all].map(([key,val])=>[key,val.stage,val.tick])));
 assert.deepEqual(errors,[]);await page.close();if(all.size===12)break;
}
const {writeFile}=await import('node:fs/promises');for(const [key,value] of all)await writeFile(process.env.PROOF_DIR+'/pest-'+key+'.png',Buffer.from(value.png.split(',')[1],'base64'));
await writeFile(process.env.PROOF_DIR+'/pest-views.json',JSON.stringify([...all].map(([key,{png,...v}])=>[key,v]),null,2));assert.equal(all.size,12);
}finally{await browser.close();server.close();}
