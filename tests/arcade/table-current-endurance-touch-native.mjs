import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import '../../games/arcade-star-battle/engine-endurance.js';
import '../../games/arcade-ranked-ice-links/engine-endurance.js';
import '../../games/arcade-ranked-arrow-endurance/engine-endurance.js';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const E={star:globalThis.StarBattleEndurance,ice:globalThis.IceLinksEndurance,arrow:globalThis.ArrowEscapeEndurance},ids={star:'star-battle',ice:'ice-links',arrow:'santas-arrow-escape'},dirs={star:'arcade-star-battle',ice:'arcade-ranked-ice-links',arrow:'arcade-ranked-arrow-endurance'};
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.ttf':'font/ttf','.webp':'image/webp'};
const browser=process.env.BROWSER==='webkit'?await webkit.launch({headless:true,executablePath:process.env.WEBKIT_PATH||undefined}):await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--mute-audio','--no-sandbox']});
try{for(const [w,h] of [[390,745],[320,522]])for(const kind of ['star','ice','arrow']){
 const seed=17,engine=E[kind],game=ids[kind],challenge={version:engine.VERSION,rules:engine.RULES,seed,max_ticks:engine.MAX_MOVES,tick_hz:60,max_bytes:1048576};
 const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(8000);
 await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!=='https://table.local')return r.abort();if(u.pathname==='/'){const html=`<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{width:100vw;height:100vh;border:0}</style><iframe sandbox="allow-scripts allow-same-origin" src="/games/${dirs[kind]}/index.html?arcade=ranked"></iframe><script>window.messages=[];window.saved=null;window.reopen=cp=>{saved=cp;document.querySelector('iframe').src='/games/${dirs[kind]}/index.html?arcade=ranked&resume='+Date.now()};onmessage=e=>{if(e.source!==document.querySelector('iframe').contentWindow)return;const d=e.data;messages.push(d);if(d.type==='elf-arcade-ready')e.source.postMessage({type:'elf-arcade-init',game:${JSON.stringify(game)},challenge:${JSON.stringify(challenge)},checkpoint:saved},'*')}</script>`;return r.fulfill({contentType:'text/html',body:html});}const f=path.join(process.cwd(),decodeURIComponent(u.pathname));if(!fs.existsSync(f)||!fs.statSync(f).isFile())return r.fulfill({status:404});return r.fulfill({contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)});});
 await p.goto('https://table.local/');const f=p.frameLocator('iframe'),latest=()=>p.evaluate(()=>messages.findLast(x=>x.type==='elf-arcade-run-checkpoint')?.checkpoint);
 const tick=async n=>{await p.waitForFunction(n=>messages.some(x=>x.type==='elf-arcade-run-checkpoint'&&x.checkpoint?.trace?.ticks===n),n);return latest()};
 if(kind==='star'){
  const run=new engine.StarRun(seed),sol=run.board.solution;
  await f.locator('#board[data-ready=true]').waitFor();await p.waitForTimeout(300);await f.locator('#mark').tap();assert.equal(await f.locator('#mark').getAttribute('aria-pressed'),'true');
  const mark=Array.from({length:run.board.n**2},(_,i)=>i).find(i=>!sol.includes(i));await f.locator('[data-cell="'+mark+'"]').tap();assert.equal(await f.locator('[data-cell="'+mark+'"]').getAttribute('data-piece'),'mark');await f.locator('[data-cell="'+mark+'"]').tap();assert.equal(await f.locator('[data-cell="'+mark+'"]').getAttribute('data-piece'),null);
  const first=await f.locator('[data-cell="1"]').boundingBox(),last=await f.locator('[data-cell="3"]').boundingBox();await p.mouse.move(first.x+first.width/2,first.y+first.height/2);await p.mouse.down();await p.mouse.move(last.x+last.width/2,last.y+last.height/2,{steps:8});await p.mouse.up();assert.ok(await f.locator('[data-piece=mark]').count()>=3);await f.locator('#undo').tap();assert.equal(await f.locator('[data-piece=mark]').count(),0);
  await f.locator('[data-cell="'+mark+'"]').tap();await p.waitForFunction(i=>messages.findLast(x=>x.type==='elf-arcade-run-checkpoint')?.checkpoint?.cells?.[i]==='2',mark);const cp=await latest();assert.equal(cp.mode,2);await p.evaluate(cp=>window.reopen(cp),cp);await f.locator('#board[data-ready=true]').waitFor();await p.waitForTimeout(300);assert.equal(await f.locator('#mark').getAttribute('aria-pressed'),'true');assert.equal(await f.locator('[data-cell="'+mark+'"]').getAttribute('data-piece'),'mark');await f.locator('#undo').tap();await f.locator('#star').tap();
  for(const [i,cell] of sol.entries()){await f.locator('[data-cell="'+cell+'"]').tap();await tick(i+1);}
  await f.locator('#star-break:not([hidden])').waitFor();assert.match(await f.locator('#break-score').textContent(),/PTS/);assert.equal(await p.evaluate(()=>messages.some(x=>x.type==='elf-arcade-replay')),false,'The completing tap must not also cash out');await p.screenshot({path:'/tmp/table-qa-star-'+w+'.png'});await f.locator('#cashoutStar:not(:disabled)').tap();await p.waitForFunction(()=>messages.some(x=>x.type==='elf-arcade-replay'));
 }else if(kind==='ice'){
  const run=new engine.IceRun(seed),answer=engine.solveUnique(run.board).answer;await f.locator('#board[data-ready=true]').waitFor();let n=0;
  for(const [i,v] of answer.entries())for(let j=0;j<v;j++){const e=run.board.edges[i];await f.locator('[data-island="'+e.a+'"]').tap();await f.locator('[data-island="'+e.b+'"]').tap();await tick(++n);}
  await f.locator('#enduranceBoundary:not([hidden])').waitFor();await p.screenshot({path:'/tmp/table-qa-ice-'+w+'.png'});await f.locator('#boundaryCashout').tap();await p.waitForFunction(()=>messages.some(x=>x.type==='elf-arcade-boundary-cashout'));
 }else{
  const run=new engine.ArrowRun(seed);const canvas=f.locator('#board');await canvas.waitFor();await p.waitForFunction(()=>messages.some(x=>x.type==='elf-arcade-run-checkpoint'));let n=0;
  for(;run.completed===0;){const a=run.paths.find(x=>!engine.blockerIds(run.board,x,run.paths).length);assert.ok(a);const [x,y]=a.points[0],size=await canvas.evaluate(e=>({width:e.width,height:e.height,clientWidth:e.clientWidth,clientHeight:e.clientHeight}));await canvas.tap({position:{x:(8+16*x+8)*size.clientWidth/size.width,y:(8+16*y+8)*size.clientHeight/size.height}});run.step(a.id);await tick(++n);await p.waitForTimeout(480);}
  await f.locator('#boundary:not([hidden])').waitFor();await p.screenshot({path:'/tmp/table-qa-arrow-'+w+'.png'});await f.locator('#cashout').tap();await p.waitForFunction(()=>messages.some(x=>x.type==='elf-arcade-boundary-cashout'));
 }
 assert.deepEqual(errors,[]);console.log('ACTUAL CURRENT ENDURANCE TOUCH PLAY / COMPLETE / CASHOUT PASS',kind,w);await ctx.close();
}}finally{await browser.close();}
