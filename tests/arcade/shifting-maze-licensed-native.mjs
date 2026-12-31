import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {chromium} from 'playwright';
const proof=JSON.parse(fs.readFileSync(new URL('./shifting-maze-licensed-fixture.json',import.meta.url),'utf8'));
const root=process.cwd(),host='http://maze.local',width=Number(process.env.WIDTH||390),height=width===320?522:792;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--mute-audio','--no-sandbox']});
const cdp=await browser.newBrowserCDPSession();console.log('GPU',JSON.stringify((await cdp.send('SystemInfo.getInfo')).gpu.devices));const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'no-preference',...(process.env.RECORD==='1'?{recordVideo:{dir:process.env.PROOF_DIR||'/tmp/maze-licensed-record',size:{width,height}}}:{})});
const p=await ctx.newPage();
await p.addInitScript(()=>{try{Object.defineProperty(window,'AudioContext',{configurable:true,value:undefined});Object.defineProperty(window,'webkitAudioContext',{configurable:true,value:undefined});HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve();};}catch{}
window.__fps={shift:[],walk:[],all:[]};window.__trackSamples=[];let last=performance.now(),lastMode=null;function loop(t){let mode=document.querySelector('.mazeMotionPawn')?'walk':document.querySelector('.boardFrame.shifting')?'shift':null;if(mode&&lastMode===mode)window.__fps[mode].push(t-last);if(mode)window.__fps.all.push(t-last);
 if(mode==='shift'){const a=[...document.querySelectorAll('.mazePlanarTrack .mazePlanarTile')].map(e=>e.getBoundingClientRect());if(a.length===8){const horizontal=Math.abs(a[0].left-a[1].left)>Math.abs(a[0].top-a[1].top),primary=r=>horizontal?r.left:r.top,secondary=r=>horizontal?r.top:r.left,size=r=>horizontal?r.width:r.height;a.sort((x,y)=>primary(x)-primary(y));const gaps=a.slice(1).map((r,i)=>primary(r)-primary(a[i])-size(a[i]));window.__trackSamples.push({t,horizontal,origin:primary(a[0]),crossSpread:Math.max(...a.map(secondary))-Math.min(...a.map(secondary)),minGap:Math.min(...gaps),maxGap:Math.max(...gaps)});}}last=t;lastMode=mode;requestAnimationFrame(loop)}requestAnimationFrame(loop);
});
p.on('pageerror',e=>console.log('ERROR',String(e)));
await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==host)return r.abort();
if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,iframe{margin:0;padding:0;display:block;width:100%;height:100%;border:0}</style><iframe id="game" src="/games/arcade-ranked-shift-maze/index.html"></iframe><script>window.proof=null;addEventListener('message',e=>{if(e.source!==game.contentWindow)return;if(e.data.type==='elf-arcade-ready')game.contentWindow.postMessage({type:'elf-arcade-init',game:'shift-in-maze',challenge:${JSON.stringify(proof.challenge)}},'*');if(e.data.type==='elf-arcade-finish')window.proof=e.data.trace;})</script>`});
const f=path.join(root,u.pathname);if(!fs.existsSync(f))return r.fulfill({status:404});const ext=path.extname(f),mime={'.html':'text/html','.svg':'image/svg+xml','.css':'text/css','.js':'application/javascript','.png':'image/png','.woff2':'font/woff2','.woff':'font/woff','.mp3':'audio/mpeg'};return r.fulfill({contentType:mime[ext]||'application/octet-stream',body:fs.readFileSync(f)});});
await p.goto(host+'/');const fr=p.frameLocator('#game');
await fr.locator('.explorer-card').nth(3).waitFor();await fr.locator('.explorer-card img').evaluateAll(es=>Promise.all(es.map(e=>e.decode())));
await p.waitForTimeout(900);if(process.env.RECORD==='1')await p.screenshot({path:(process.env.PROOF_DIR||'/tmp')+'/licensed-selection.png'});await fr.locator('[data-explorer="nia-ash"]').evaluate(e=>e.click());await fr.locator('#explorerStart').evaluate(e=>e.click());await fr.locator('#explorerSelect').waitFor({state:'hidden'});await fr.locator('#rotateRight:enabled').waitFor();
await p.waitForTimeout(500);console.log('ACTUAL CHILD START',Date.now());if(process.env.RECORD==='1')await p.screenshot({path:(process.env.PROOF_DIR||'/tmp')+'/licensed-board.png'});
const result=await fr.locator('body').evaluate(async (body,proof)=>{
 const $=s=>document.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms)),next=()=>new Promise(requestAnimationFrame);
 const until=async fn=>{const t=performance.now();while(!fn()){if(performance.now()-t>12000)throw Error('Timeout waiting for move');await next();}};
 await document.fonts.ready;await wait(600);window.__fps={shift:[],walk:[],all:[]};
 const results=[],timings=[];for(const [n,t] of proof.solution.entries()){
  const spare=$('#spareTile .tileRaster'),rot=Number(spare.style.getPropertyValue('--tile-rot'));for(let j=0;j<(t.rot-rot+4)%4;j++){$('#rotateRight').click();await wait(90);}
  const start=performance.now();$(`.insertBtn[data-side="${t.side}"][data-index="${t.index}"]:not(:disabled)`).click();
  const dest=()=>$(`.cell[data-r="${t.row}"][data-c="${t.col}"]:not(:disabled)`);await until(dest);const shift=performance.now()-start;
  await wait(120);const moveStart=performance.now();dest().click();await until(()=>$('#turnsRemaining').textContent===String(39-n));
  const move=performance.now()-moveStart;timings.push({turn:n+1,shift,move,score:$('#score').textContent});
  results.push($('.pawnArt')?.getAttribute('src'));await wait(300);
 }
 return {fps:window.__fps,timings,results,track:window.__trackSamples};
},proof);
fs.writeFileSync((process.env.PROOF_DIR||'/tmp')+'/licensed-'+width+'-telemetry.json',JSON.stringify(result));
for(const [kind,arr] of Object.entries(result.fps)){let a=arr.slice().sort((a,b)=>a-b);console.log('FRAME TIMING',kind,a.length,'P50',a[Math.floor(a.length*.5)],'P95',a[Math.floor(a.length*.95)],'MAX',a.at(-1),'FPS',1000*a.length/a.reduce((x,y)=>x+y,0));}
console.log('TURN TIMES',JSON.stringify(result.timings));const track=result.track;assert.ok(track.length>100);const gapMin=Math.min(...track.map(x=>x.minGap)),gapMax=Math.max(...track.map(x=>x.maxGap)),cross=Math.max(...track.map(x=>x.crossSpread));assert.ok(gapMin>-.2&&gapMax<1.3&&cross<.15);console.log('PLANAR GEOMETRY',track.length,'frames','gap min/max',gapMin,gapMax,'cross-axis deviation',cross);
const trace=await p.evaluate(()=>window.proof);assert.deepEqual(trace,proof.solution);console.log('PASS REAL NORMAL-MOTION 6-TURN CAMPAIGN',JSON.stringify(result.results));
await p.waitForTimeout(700);const v=p.video();await ctx.close();if(v)await v.saveAs((process.env.PROOF_DIR||'/tmp')+'/licensed-actual.webm');await browser.close();
