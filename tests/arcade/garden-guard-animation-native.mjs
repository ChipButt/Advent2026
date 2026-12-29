// Executes actual native fixed-tick and rendering logic using a test-only
// closure adapter. The adapter is injected in the local test server only.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import fs from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=process.cwd(),mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff':'font/woff','.woff2':'font/woff2','.json':'application/json'};
const cases={'santa-invaders':{version:'invaders-replay-v4',seed:0,rate:350,start:'#primaryButton'}};
const hookFor=()=>`
const originalDraw=ctx.drawImage.bind(ctx);
let recorded=[];
ctx.drawImage=function(...args){
 const source=args[0],src=source?.getAttribute?.('src')||'';
 if(args.length===9&&(src.endsWith('fox-walk.png')||src.endsWith('sprites.png'))){
  const a=ctx.getTransform().a;recorded.push({src,cellX:args[1],cellY:args[2],width:args[7],height:args[8],flip:a<0,tick,x:player.x,move:visualMoveDx,phase:game.state,direction:game.direction});
  if(recorded.length>50000)recorded.shift();
 }
 return originalDraw(...args);
};
window.animationState=()=>({tick,x:player.x,move:visualMoveDx,distance:visualWalkDistance,state:game.state,direction:game.direction});
window.animationRecords=()=>recorded;
window.animationReset=()=>{recorded=[]};
window.animationFrozenStart=()=>{ui.primary.click();started=false;recorded=[];};
window.animationSample=()=>{recorded=[];draw();return {state:window.animationState(),records:recorded,slugs:game.invaders.filter(e=>e.alive&&e.type==='rabbit'&&(!gardenIngress()||game.state!=='ingress'||game.ingress>=e.ingressIndex*.045)).map(e=>({target:game.gridX+e.col*STEP_X,position:xy(e)})),special:game.special?{...game.special}:null}};
window.animationTravel=(n)=>{for(let i=0;i<n&&!submitted;i++){mask=0;pendingX=-1;pendingFireTap=false;stepRankedTick();}return window.animationSample();};
window.animationReverse=()=>{let dir=game.direction;for(let i=0;i<1200&&!submitted;i++){mask=0;pendingX=-1;stepRankedTick();if(game.direction!==dir)return window.animationSample();}throw Error('formation never reversed');};
window.animationButterfly=()=>{let prior=null,samples=[];for(let i=0;i<2500&&!submitted;i++){mask=0;pendingX=i%180<90?250:3350;stepRankedTick();const special=game.special;if(special&&(!prior||special.phase!==prior.phase||Math.sign(special.vx)!==Math.sign(prior.vx))){samples.push(window.animationSample());}else if(prior?.phase==='exiting'&&!special){samples.push(window.animationSample());break;}prior=special?{...special}:null;}return samples;};

`;
const server=createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 const id=u.searchParams.get('game'),d=cases[id];assert.ok(d);res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden}iframe{border:0;width:100%;height:100dvh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-'+id+'/index.html?arcade=ranked&gesturePilot=1"></iframe><script>window.received=[];window.helpAcks=[];const f=document.querySelector("iframe");addEventListener("message",e=>{if(e.source!==f.contentWindow||e.origin!=="null")return;if(e.data.type==="elf-arcade-ready")e.source.postMessage({type:"elf-arcade-init",game:'+JSON.stringify(id)+',challenge:'+JSON.stringify({version:d.version,seed:d.seed,tick_hz:60,max_ticks:432000})+',display_policy:'+JSON.stringify({version:'score-v4',points_basis:'native',raw_score_step:d.rate})+'},"*");else if(e.data.type==="elf-arcade-help-state")window.helpAcks.push(e.data);else if(e.data.type==="elf-arcade-replay"||e.data.type==="elf-arcade-ranked-prefix")window.received.push(e.data)});</script>');return}
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())throw Error('bad path');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');
 const m=u.pathname.match(/^\/games\/arcade-ranked-(block-breaker|santa-invaders)\/game\.js$/);if(m){const js=fs.readFileSync(f,'utf8');assert.match(js,/\}\)\(\);\s*$/);res.end(js.replace(/\}\)\(\);\s*$/,hookFor(m[1])+'\n})();'));return}
 res.end(fs.readFileSync(f));
}catch{res.statusCode=404;res.end('Not found')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});

try{
 const p=await browser.newPage({viewport:{width:1100,height:760}}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(base+'/fixture?game=santa-invaders');const f=p.frames().find(f=>f.url().includes('/arcade-ranked-santa-invaders/'));
 await f.waitForFunction(()=>window.animationState&&!document.querySelector('#primaryButton').disabled);await f.locator('#primaryButton').click();
 const get=()=>f.evaluate(()=>window.animationState());
 const reset=()=>f.evaluate(()=>window.animationReset());
 const records=()=>f.evaluate(()=>window.animationRecords());
 const walking=r=>r.filter(x=>x.src.endsWith('fox-walk.png')&&x.width===42&&x.height===42);
 const frames=r=>new Set(r.map(x=>x.cellX+','+x.cellY));
 const idle=r=>r.filter(x=>x.src.endsWith('sprites.png')&&x.cellX===0&&x.cellY===0&&x.width===42);
 const checkWalk=(r,flip)=>{const w=walking(r);assert.ok(w.length>0);assert.equal(frames(w).size,4);assert.ok(w.every(x=>x.flip===flip),JSON.stringify(w.slice(0,4)));return {frames:[...frames(w)],draws:w.length}};
 let begin=await get();await reset();
 await p.keyboard.down('ArrowRight');await f.waitForFunction(x=>window.animationState().x>=x+110,begin.x);await p.keyboard.up('ArrowRight');
 await f.waitForFunction(()=>Math.abs(window.animationState().move)<.001);const right=await records();assert.ok(idle(right).length);console.log('actual right keyboard walk',checkWalk(right,true));
 begin=await get();await reset();await p.keyboard.down('ArrowLeft');await f.waitForFunction(x=>window.animationState().x<=x-110,begin.x);await p.keyboard.up('ArrowLeft');await f.waitForFunction(()=>Math.abs(window.animationState().move)<.001);
 const left=await records();assert.ok(idle(left).length);console.log('actual left keyboard walk',checkWalk(left,false));
 begin=await get();await reset();const b=await f.locator('#game').boundingBox();assert.ok(b);
 await p.mouse.move(b.x+b.width*.25,b.y+b.height*.7);await p.mouse.down();await p.mouse.move(b.x+b.width*.85,b.y+b.height*.7,{steps:1});await f.waitForFunction(x=>window.animationState().x>=x+110,begin.x);await p.mouse.up();await f.waitForFunction(()=>Math.abs(window.animationState().move)<.001);
 const pointer=await records();assert.ok(idle(pointer).length);console.log('actual right pointer walk',checkWalk(pointer,true));
 assert.deepEqual(errors,[]);await p.close();
 const q=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true}),moreErrors=[];q.on('pageerror',e=>moreErrors.push(String(e)));await q.goto(base+'/fixture?game=santa-invaders');const g=q.frames().find(f=>f.url().includes('/arcade-ranked-santa-invaders/'));
 await g.waitForFunction(()=>window.animationFrozenStart&&!document.querySelector('#primaryButton').disabled);await g.evaluate(()=>window.animationFrozenStart());
 const slug=r=>r.records.filter(x=>x.src.endsWith('sprites.png')&&x.cellX===0&&x.cellY===64&&x.width===30&&x.height===30);
 let ingress=await g.evaluate(()=>window.animationTravel(40));assert.equal(ingress.state.state,'ingress');
 const slugs=slug(ingress);assert.equal(slugs.length,ingress.slugs.length);assert.ok(slugs.length>0);for(let i=0;i<slugs.length;i++)assert.equal(slugs[i].flip,ingress.slugs[i].target>168);
 const initial=await g.evaluate(()=>window.animationTravel(31));assert.equal(initial.state.state,'playing');assert.ok(slug(initial).length>0);assert.ok(slug(initial).every(s=>s.flip===true));
 const reversal=await g.evaluate(()=>window.animationReverse());assert.equal(reversal.state.direction,-1);assert.ok(slug(reversal).length>0);assert.ok(slug(reversal).every(s=>s.flip===false));
 console.log('actual slug facing ingress / right / reversal left',slugs.map(s=>s.flip),slug(initial).map(s=>s.flip),slug(reversal).map(s=>s.flip));assert.deepEqual(moreErrors,[]);await q.close();
 const r=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true}),bonusErrors=[];r.on('pageerror',e=>bonusErrors.push(String(e)));await r.goto(base+'/fixture?game=santa-invaders');const rf=r.frames().find(f=>f.url().includes('/arcade-ranked-santa-invaders/'));
 await rf.waitForFunction(()=>window.animationFrozenStart&&!document.querySelector('#primaryButton').disabled);await rf.evaluate(()=>window.animationFrozenStart());
 const samples=await rf.evaluate(()=>window.animationButterfly()),bonus=s=>s.records.filter(x=>x.src.endsWith('sprites.png')&&x.cellX===128&&x.cellY===64&&x.width===38);
 const observed=new Set();for(const s of samples){if(!s.special){assert.equal(bonus(s).length,0);observed.add('returned');continue;}const phase=s.special.phase;observed.add(phase);const sprites=bonus(s);assert.equal(sprites.length,1);assert.equal(sprites[0].flip,(phase==='flying'&&s.special.vx>0)||(phase==='exiting'&&s.special.exitStartX<180));if(phase==='flying')observed.add(s.special.vx>0?'right':'left');}
 assert.ok(['entering','flying','right','left','exiting','returned'].every(k=>observed.has(k)),JSON.stringify([...observed]));
 assert.deepEqual(bonusErrors,[]);console.log('actual butterfly facing and return',samples.map(s=>s.special?{phase:s.special.phase,flip:bonus(s)[0].flip}: {phase:'returned'}));await r.close();

 console.log('PASS v4 actual atlas frame sampling, keyboard/pointer movement, idle and slug direction reversal');
}finally{await browser.close();server.close()}
