import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import {db,one,A,actor,wallet,enable,start,action,fixtures as legacyFixtures,randomUUID} from './connect-four-ranked-db.mjs';
import {replay,RULE_VERSION,FORGIVING_EASY} from '../../games/arcade-connect-four/rules.mjs';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.cwd(),runs=new Map(),width=Number(process.env.C4_WIDTH||320),height=width===320?568:844,engine=process.env.C4_ENGINE||'chromium';
const forgiving=process.env.C4_FORGIVING==='1',fixtures=forgiving?[
 {winner:1,columns:[1,2,6,4,4,1,4,4],outcome:'win',points:30},
 {winner:2,columns:[4,0,1,4,6,6,0,3,4,1,0,3,6,6,2,5],outcome:'loss',points:20},
 {winner:0,columns:[3,6,0,0,4,5,3,5,1,2,2,2,0,5,4,6,3,5,1,1,4],outcome:'draw',points:20}
]:legacyFixtures;
if(forgiving)await db.exec(fs.readFileSync('supabase/migrations/20270101023500_elfington_connect_four_forgiving_easy.sql','utf8'));
await enable();
const body=req=>new Promise((resolve,reject)=>{let s='';req.on('data',d=>s+=d);req.on('end',()=>{try{resolve(JSON.parse(s||'{}'))}catch(e){reject(e)}});req.on('error',reject)});
const send=(res,data,status=200)=>{res.statusCode=status;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data));};
const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.mjs':'application/javascript','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://localhost');
  if(u.pathname==='/fixture'){
   const run=await start(A,1);runs.set(run.id,run);
   res.setHeader('Content-Type','text/html; charset=utf-8');res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:#173737;width:100%;height:100%;overflow:hidden}iframe{width:100vw;height:calc(100dvh - 42px);border:0}#receipt{display:none}</style><div style="height:42px;color:white;background:#173737;display:grid;place-items:center">Connect Four · Table Games</div><div id="receipt"></div><script>
   const runId=${JSON.stringify(run.id)};let init=${JSON.stringify({type:'elf-arcade-init',game:'connect-four',challenge:run.session.challenge,state:run.session.state||null,seq:0,audioPreferences:{sfx:false}})};
   window.events=[];window.lastCheckpoint=null;window.failNext=null;window.receipt=null;window.lastServer=null;window.actionKeys=[];
   let iframe;function openFrame(){iframe=document.createElement('iframe');iframe.sandbox='allow-scripts';iframe.src='/games/arcade-connect-four/index.html?elfArcade=1&elfMode=practice&arcade=ranked&eaGame=connect-four';document.body.append(iframe);}
   window.addEventListener('message',async e=>{if(e.source!==iframe?.contentWindow)return;const m=e.data;events.push(m.type);
    if(m.type==='elf-arcade-ready'){iframe.contentWindow.postMessage(init,'*');}
    else if(m.type==='elf-arcade-run-checkpoint')lastCheckpoint=m.checkpoint;
    else if(m.type==='elf-arcade-checkpoint-flush-ack')lastCheckpoint=m.checkpoint||lastCheckpoint;
    else if(m.type==='elf-arcade-action'){
     actionKeys.push(m.requestKey);const fail=failNext;failNext=null;
     if(fail==='before'){iframe.contentWindow.postMessage({type:'elf-arcade-action-error',requestKey:m.requestKey,retryable:true},'*');return;}
     const reply=await fetch('/api/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:runId,key:m.requestKey,action:m.action})});const j=await reply.json();
     if(!reply.ok||fail==='after'){iframe.contentWindow.postMessage({type:'elf-arcade-action-error',requestKey:m.requestKey,retryable:true,message:j.error},'*');return;}
     lastServer=j;iframe.contentWindow.postMessage({type:'elf-arcade-state',requestKey:m.requestKey,receipt:j},'*');}
    else if(m.type==='elf-arcade-connect-four-presentation-complete'){if(lastServer?.seq===m.seq&&lastServer.result){receipt=lastServer.result;document.querySelector('#receipt').dataset.outcome=receipt.connect_four_match.outcome;}}
   });
   window.parkReopen=async()=>{iframe.contentWindow.postMessage({type:'elf-arcade-checkpoint-flush',game:'connect-four',token:'fixture'},'*');await new Promise(r=>setTimeout(r,100));const response=await fetch('/api/park',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:runId,checkpoint:lastCheckpoint})});const j=await response.json();if(!response.ok)throw Error(j.error);init={...init,state:j.state,seq:j.seq,checkpoint:j.checkpoint};iframe.remove();openFrame();return j;};
   openFrame();</script>`);return;
  }
  if(u.pathname==='/api/action'){
   const p=await body(req),run=runs.get(p.id);assert(run);const r=await action(run,p.action.column,p.action.seq,p.key,false);return send(res,r);
  }
  if(u.pathname==='/api/park'){
   const p=await body(req),run=runs.get(p.id);assert(run);await actor(A);
   const rev=(await one('select public.elf_arcade_saved_run($1)',['connect-four'])).revision;
   await one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,true,false)',[run.id,run.lease,rev,randomUUID(),JSON.stringify(p.checkpoint)]);
   run.lease=randomUUID();const v=await one('select public.elf_arcade_run_open($1,$2)',[run.id,run.lease]);return send(res,v);
  }
  const f=path.resolve(root,'.'+decodeURI(u.pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.statusCode=404;return res.end('Not found');}
  res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(fs.readFileSync(f));
 }catch(e){console.error('fixture',uSafe(req.url),e.message);send(res,{error:e.message},500);}
});
function uSafe(s){return String(s).split('?')[0];}
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await ({chromium,webkit}[engine]).launch({...(engine==='chromium'&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
try{
 for(const f of fixtures.filter(x=>!process.env.C4_OUTCOME||x.outcome===process.env.C4_OUTCOME)){
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));const before=await wallet(A);
  await page.goto(base+'/fixture');let frame=page.frameLocator('iframe');const ready=()=>frame.locator('#board[data-phase=human]').waitFor();
  await ready();assert.ok((await frame.locator('html').getAttribute('class')).split(' ').includes('ranked'));assert.equal(await frame.locator('#level').inputValue(),'easy');assert.equal(await frame.locator('#level').isDisabled(),true);
  const fit=await frame.locator('html').evaluate(el=>({w:el.scrollWidth,h:el.scrollHeight,iw:innerWidth,ih:innerHeight,controls:document.querySelector('.controls').getBoundingClientRect().bottom}));
  assert(fit.w<=fit.iw&&fit.h<=fit.ih+2&&fit.controls<=fit.ih,JSON.stringify(fit));
  let played=[];
  for(const [i,c] of f.columns.entries()){
   await ready();
   if(i===0&&f.outcome!=='draw')await page.evaluate(mode=>window.failNext=mode,f.outcome==='win'?'after':'before');
   await frame.locator('#columns button').nth(c).tap();
   if(i===0&&f.outcome!=='draw'){await frame.locator('#retry').waitFor();await frame.locator('#retry').tap();}
   played.push(c);await frame.locator('#board').evaluate(el=>new Promise(resolve=>{const check=()=>{if(['human','done'].includes(el.dataset.phase))resolve();else setTimeout(check,25)};check();}));
   const expected=replay({version:RULE_VERSION,level:'easy',columns:played,ai_rules:forgiving?FORGIVING_EASY:undefined}),values=await frame.locator('.cell').evaluateAll(els=>els.map(e=>Number(e.dataset.value)));
   assert.deepEqual(values,expected.board.flat());
   if(i===2&&f.outcome==='win'){const reopened=await page.evaluate(()=>window.parkReopen());assert.equal(reopened.seq,3);frame=page.frameLocator('iframe');await ready();assert.deepEqual(await frame.locator('.cell').evaluateAll(els=>els.map(e=>Number(e.dataset.value))),expected.board.flat());}
  }
  await page.waitForFunction(()=>window.receipt!==null);const receipt=await page.evaluate(()=>window.receipt);
  assert.equal(receipt.connect_four_match.outcome,f.outcome);assert.equal(receipt.reward_points,f.points);assert.equal(receipt.tickets_awarded,f.points/10);assert.equal(await wallet(A),before+f.points/10);
  if(f.winner)assert.equal(await frame.locator('.winner').count(),4);assert.deepEqual(errors,[]);
  const id=[...runs.keys()].at(-1);assert.equal(await one('select count(*)::int from elf_arcade_private.action_receipts where attempt_id=$1',[id]),f.columns.length);assert.equal(await one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[id]),1);
  await page.screenshot({path:`/tmp/connect-four-ranked-${engine}-${width}-${f.outcome}.png`});console.log('PASS',engine,width,f.outcome,'real SQL action and receipt',receipt.tickets_awarded,'counter animations, replay parity, retries/park, fit');await context.close();
 }
}finally{await browser.close();server.close();await db.close();}
