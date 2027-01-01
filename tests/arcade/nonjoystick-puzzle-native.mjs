// Real gameplay from opaque native ranked frames against a disposable current SQL
// fixture. Solver answers are from the fixture only; all gameplay is via touch.
import {db,one,actor,A,start,wallet} from '../../proofs/january-resolutions/browser-db.mjs';
import {ArrowRun} from '../../supabase/functions/_shared/arcade-arrow-endurance-replay.mjs';
import {IceRun} from '../../supabase/functions/_shared/arcade-ice-endurance-replay.mjs';
import {StarRun} from '../../supabase/functions/_shared/arcade-star-endurance-replay.mjs';
import {createReplayHandler} from '../../supabase/functions/arcade-verify-replay/handler.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {createServer} from 'node:http';
process.env.BLOCK_FIT_IMPORT_ONLY='1';
const {choices}=await import('./block-fit-v2-balance.mjs');
for(const f of ['20261231011030_elfington_resolution_social_evidence_disabled.sql','20261231011040_elfington_resolution_specific_exercise_disabled.sql','20261231011050_elfington_hydration_resolution_disabled.sql','20261231011060_elfington_resolution_window_policy_disabled.sql','20261231011070_elfington_resolution_daily_policy_disabled.sql','20261231011080_elfington_january_approved_activation.sql','20261231011090_elfington_resolution_care_progress_detail.sql','20261231011100_elfington_kitchen_owned_recipe_book.sql','20261231182100_elfington_arcade_final_catalog_labels.sql','20261231190100_elfington_economy_pilot_v1.sql','20261231191000_elfington_economy_pilot_v1_extension.sql','20261231192000_elfington_qualified_completion_floor.sql','20261231193000_elfington_fleet_participation.sql','20261231194000_elfington_january_times_data.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--mute-audio']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const games={'santas-arrow-escape':'arcade-ranked-arrow-endurance','ice-links':'arcade-ranked-ice-links','star-battle':'arcade-star-battle','fourfold':'arcade-ranked-fourfold','festive-blocks':'arcade-ranked-festive-blocks'};
const MIME={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.mp3':'audio/mpeg','.json':'application/json'};
const root=process.cwd();let game,session,lease,revision,last,receipt,actions,cp,errors,server;
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const q=JSON.parse(opts.body),name=url.split('/').at(-1);try{
 if(name==='elf_arcade_prepare_cashout'||name==='elf_arcade_prepare_replay'){await actor(A);return Response.json(await one('select public.'+name+'($1)',[q.p_attempt_id]));}
 if(name==='elf_arcade_commit_cashout'||name==='elf_arcade_commit_replay'){assert.equal(opts.headers.apikey,'service');const args=[q.p_attempt_id,q.p_actor,q.p_session,JSON.stringify(q.p_trace),q.p_score,q.p_ticks];if(name.endsWith('cashout'))args.push(q.p_eligible);return Response.json(await one('select public.'+name+'($1,$2,$3,$4::jsonb,$5,$6'+(args.length===7?',$7':'')+')',args));}
 }catch(e){return Response.json({error:e.message},{status:409});}throw Error(name);
}});
async function submit(trace,cashout=false){let response=await handler(new Request('https://fixture.invalid/replay',{method:'POST',headers:{authorization:'Bearer fixture',origin:'https://fixture.invalid','content-type':'application/json'},body:JSON.stringify({attempt_id:session.attempt_id,trace,...(cashout?{cashout:true}:{})})}));assert.equal(response.status,200,await response.clone().text());return response.json();}
async function action(msg){await actor(A);return one('select public.elf_arcade_action($1,$2,$3::jsonb)',[session.attempt_id,msg.requestKey,JSON.stringify(msg.action)]);}
async function handle(req,res){try {
 const u=new URL(req.url,'http://localhost');
 if(u.pathname==='/fixture'){res.writeHead(200,{'content-type':'text/html'});return res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,iframe{width:100%;height:100%;border:0;margin:0;display:block;overflow:hidden}</style><iframe id="game" sandbox="allow-scripts" src="/games/${games[game]}/index.html?arcade=ranked&arcadeGame=${game}&elfArcade=1&elfMode=practice&arcadeAutoStart=1"></iframe><script>
 const frame=document.getElementById('game'), init=${JSON.stringify({type:'elf-arcade-init',game,challenge:session.challenge,state:session.state,seq:session.seq,server_now:session.server_now,display_policy:session.reward_policy,audioPreferences:{music:false,sfx:false}})};
 window.events=[];window.errorMessages=[];window.replies=[];window.cp=null;
 const post=async(msg,extra={})=>{const r=await fetch('/event',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({msg,...extra})});if(!r.ok)throw Error(await r.text());return r.json();};
 addEventListener('message',async ev=>{if(ev.source!==frame.contentWindow||ev.origin!=='null')return;const m=ev.data;events.push(m);try{if(m.type==='elf-arcade-ready'){frame.contentWindow.postMessage(init,'*');return;}
 if(m.type==='elf-arcade-run-checkpoint'){cp=m.checkpoint;return;}
 if(m.type==='elf-arcade-action'){const r=await post(m,{cp});replies.push(r);frame.contentWindow.postMessage({type:'elf-arcade-state',requestKey:m.requestKey,receipt:r},'*');}
 if(m.type==='elf-arcade-boundary-cashout'||m.type==='elf-arcade-replay'){const r=await post(m,{cp});replies.push(r);frame.contentWindow.postMessage({type:'elf-arcade-result',game:init.game,result:r},'*');}
 }catch(e){errorMessages.push(e.message)}});
 </script>`);}
 if(u.pathname==='/event'){let buf='';for await(const c of req)buf+=c;const {msg,cp:checkpoint}=JSON.parse(buf);let r;
 if(msg.type==='elf-arcade-action'){const saved=await one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,$6,$7)',[session.attempt_id,lease,revision,randomUUID(),JSON.stringify(checkpoint),false,false]);assert.equal(saved.conflict,undefined);revision=saved.revision;r=await action(msg);actions.push(msg);last=r;if(r.status==='finished')receipt=r.result;}
 else if(msg.type==='elf-arcade-boundary-cashout'){cp=checkpoint;assert.ok(cp?.boundary&&cp?.cashoutPending);let saved=await one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,$6,$7)',[session.attempt_id,lease,revision,randomUUID(),JSON.stringify(cp),true,true]);assert.ok(saved.end_requested);receipt=r=await submit(cp.trace,true);}
 else if(msg.type==='elf-arcade-replay'){cp={trace:msg.trace};receipt=r=await submit(msg.trace);}
 else throw Error(msg.type);
 res.writeHead(200,{'content-type':'application/json'});return res.end(JSON.stringify(r));}
 const file=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
 res.writeHead(200,{'content-type':MIME[path.extname(file)]||'application/octet-stream','access-control-allow-origin':'*'});fs.createReadStream(file).pipe(res);
 }catch(e){errors.push(String(e.stack||e));res.writeHead(500);res.end(String(e.message||e));}}
server=createServer(handle);await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
async function wait(test,desc,ms=15000){const deadline=Date.now()+ms;while(Date.now()<deadline){if(errors.length)throw Error(errors.join('\n'));if(await test())return;await sleep(50)}throw Error('Timed out: '+desc);}
const widths=[Number(process.env.WIDTH||390)];
for(const width of widths)for(const id of (process.env.PUZZLE_GAMES?.split(',').filter(Boolean)||Object.keys(games))){game=id;last=receipt=cp=null;actions=[];errors=[];session=await start(A,game);assert.equal(session.status,'active');const before=await wallet(A);lease=randomUUID();revision=(await one('select public.elf_arcade_run_open($1,$2)',[session.attempt_id,lease])).revision;
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));try{
 await p.goto(base+'/fixture');const f=p.frameLocator('#game');await p.waitForFunction(()=>events.some(e=>e.type==='elf-arcade-ready'));console.log('PLAY',game,session.challenge.version,width);
 const touch=sel=>f.locator(sel).tap();const box=sel=>f.locator(sel).boundingBox();const tapXY=(x,y)=>p.touchscreen.tap(x,y);
 const waitAction=async(n)=>{await wait(()=>actions.length>=n,'accepted action '+n);await p.waitForFunction(n=>replies.length>=n,n);await sleep(260);};
 if(game==='santas-arrow-escape'){
  const r=new ArrowRun(session.challenge.seed),E=globalThis.ArrowEscapeEndurance,board=r.board;await f.locator('#board[data-ready=true]').waitFor();
  const touchPath=async q=>{const [x,y]=q.points.at(-1),b=await box('#board');await tapXY(b.x+(16+x*16)/(16+board.cols*16)*b.width,b.y+(16+y*16)/(16+board.rows*16)*b.height);r.step(q.id);await sleep(330);};
  const blocked=r.paths.find(q=>E.blockerIds(board,q,r.paths).length);if(blocked)await touchPath(blocked);
  while(r.board===board&&!r.terminal){const q=r.paths.find(q=>!E.blockerIds(board,q,r.paths).length);assert.ok(q);await touchPath(q);}
  assert.equal(r.completed,1);await f.locator('#boundary').waitFor({state:'visible'});assert.match(await f.locator('#completionTitle').innerText(),/COMPLETE/);await touch('#cashout');await wait(()=>receipt,'arrow receipt');assert.equal(receipt.score,r.score);
 }else if(game==='ice-links'){
  const r=new IceRun(session.challenge.seed),b=r.board;await f.locator('[data-island]').first().waitFor();for(let i=0;i<b.solution.length;i++)for(let n=0;n<b.solution[i];n++){await touch('[data-island="'+b.edges[i].a+'"]');await touch('[data-island="'+b.edges[i].b+'"]');r.step(i);await sleep(165);}
  assert.equal(r.completed,1);await f.locator('#enduranceBoundary').waitFor({state:'visible'});assert.equal(Number(await f.locator('#boundaryScore').innerText()),r.score);await touch('#boundaryCashout');await wait(()=>receipt,'ice receipt');assert.equal(receipt.score,r.score);
 }else if(game==='star-battle'){
  const r=new StarRun(session.challenge.seed);await f.locator('#board[data-ready=true]').waitFor();for(const i of r.board.solution){const b=await box('[data-cell="'+i+'"]');await tapXY(b.x+b.width/2,b.y+b.height/2);r.step(i);await sleep(220);}
  assert.equal(r.completed,1);await f.locator('#star-break').waitFor({state:'visible'});assert.match(await f.locator('#break-score').innerText(),new RegExp(String(r.score)));assert.equal(receipt,null,'last planting must not activate newly revealed cashout');await sleep(400);await touch('#cashoutStar');await wait(()=>receipt,'garden receipt');assert.equal(receipt.score,r.score);
 }else if(game==='fourfold'){
  const secret=await one('select secret from elf_arcade_private.action_state where attempt_id=$1',[session.attempt_id]);const target=secret.tiles.find(t=>t.id===secret.sealed_id).word;await touch('[data-tile="'+secret.sealed_id+'"]');
  if(secret.mini_kind==='wordle'){for(const c of target)await touch('[data-letter="'+c+'"]');}
  else if(secret.mini_kind==='cross'){for(let i=0;i<secret.cross_layout.entries.length;i++){await touch('[data-clue="'+i+'"]');await f.locator('#crossAnswer').fill(secret.cross_layout.entries[i].answer);}}
  else await f.locator('#cipherAnswer').fill(target);
  await touch('#miniSubmit');await waitAction(1);assert.equal(last.state.seal,null);let n=1;
  await sleep(12500);for(const group of secret.groups){for(const t of group.tiles)await touch('[data-tile="'+t+'"]');await touch('#submit');await waitAction(++n);}
  await f.locator('#endOverlay').waitFor({state:'visible'});assert.ok(last.state.banked>0);await touch('#endCashout');await waitAction(++n);await wait(()=>receipt,'fourfold cashout');
  console.log('FOURFOLD MINI',secret.mini_kind,'points',last.state.banked);
 }else if(game==='festive-blocks'){
  let state=session.state||session.challenge;await f.locator('#gameCanvas').waitFor();await p.waitForFunction(()=>events.some(e=>e.type==='elf-arcade-run-checkpoint'));const cdp=await ctx.newCDPSession(p);let n=0,cleared=false;
  while(state.phase==='battle'&&n<100){const opts=choices(state.board.flat().map(Boolean).map(Number),state.tray,'strong');assert.ok(opts.length);const o=cleared?opts.at(-1):opts[0],piece=state.tray[o.slot],cw=Math.max(...piece.cells.map(c=>c[0]))+1,ch=Math.max(...piece.cells.map(c=>c[1]))+1;const b=await box('#gameCanvas'),pos=(x,y)=>({x:b.x+x/390*b.width,y:b.y+y/650*b.height,id:1});const source=pos([12,137,262][o.slot]+58,540),target=pos(21.5+o.c*35+(cw-1)*35/2+16,88+o.r*35+(ch-1)*35/2+16+66);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[source]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[target]});await sleep(60);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await waitAction(++n);state=last.state;await sleep(900);assert.equal(actions.at(-1).action.row,o.r);assert.equal(actions.at(-1).action.col,o.c);assert.equal(actions.at(-1).action.slot,o.slot);assert.deepEqual(state.board.flat().map(Boolean).map(Number),o.next);cleared=cleared||state.lines>0;
  }assert.ok(cleared,'at least one line clear');await wait(()=>receipt,'block fit terminal');assert.equal(state.phase,'done');console.log('BLOCK FIT',n,'placements',state.lines,'lines',state.score,'raw score',await one('select elf_arcade_private.active_ms_between(id,started_at,completed_at) from elf_arcade_private.attempts where id=$1',[session.attempt_id]),'active ms');
 }
 if(process.env.PROOF_DIR){fs.mkdirSync(process.env.PROOF_DIR,{recursive:true});await p.screenshot({path:path.join(process.env.PROOF_DIR,game+'-'+width+'-native-terminal.png')});}
 assert.ok(receipt&&receipt.tickets_awarded>0,JSON.stringify(receipt));const after=await wallet(A);assert.equal(after-before,receipt.tickets_awarded,'actual disposable SQL wallet credit');
 const duplicate=actions.length?(await action(actions.at(-1))).result:await submit(cp.trace,cp.cashoutPending===true);assert.equal(duplicate.attempt_id,receipt.attempt_id);assert.equal(await wallet(A),after,'retry must not credit again');
 const visual=await p.locator('iframe').evaluate(el=>({bottom:el.getBoundingClientRect().bottom,height:innerHeight}));assert.ok(visual.bottom<=visual.height+1);
 assert.deepEqual(errs,[]);console.log('PASS',game,width,'SQL receipt',receipt.score,receipt.tickets_awarded,'idempotent wallet');
 }catch(e){console.error('FAIL',game,e,errors,errs,await p.evaluate(()=>({events:events.slice(-5),errors:errorMessages,replies:replies.slice(-2)})).catch(()=>null));await p.screenshot({path:'/tmp/nonjoy-'+game+'-failure.png'}).catch(()=>{});await actor(A);await one('select public.elf_arcade_abandon($1)',[session.attempt_id]).catch(()=>{});process.exitCode=1;
 }finally{await ctx.close();}
}
await browser.close();server.close();await db.close();
