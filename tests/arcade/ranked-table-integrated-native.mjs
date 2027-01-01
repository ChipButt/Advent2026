// Full compiled app and production native iframe protocol; only login/profile
// are fixture identities. Every Arcade RPC is real disposable PostgreSQL.
import {db,one,actor,A,wallet} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {replay,RULE_VERSION,FORGIVING_EASY} from '../../games/arcade-connect-four/rules.mjs';
import {deal,move,draw,key,getRun,won,autoFinishPlan} from '../../games/table-solitaire/engine.mjs';
const root=path.resolve(process.env.MATRIX_BUILD||process.cwd());
const engine=process.env.MATRIX_ENGINE||'webkit',w=Number(process.env.MATRIX_WIDTH||320),h=w===320?568:844;
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const host='https://elflympics-workshop-2026.pages.dev',backend='https://qkxjvcsnqgpgpdwvdron.supabase.co',owner=A;
const user={id:owner,email:'fixture@example.invalid',user_metadata:{display_name:'Fixture elf',elflympics_intro_completed_2026:true},app_metadata:{}};
const profile={id:owner,display_name:'Fixture elf',avatar_config:{hair:1,skin:3,outfit:14,hat:3}};
const gamesFilter=process.env.TABLE_TEST_GAMES?.split(',')||['connect-four','solitaire'];
const migrations=fs.readdirSync('supabase/migrations').filter(f=>f>'20261231011020_elfington_kitchen_receipts_disabled.sql'&&f<='20270101023300_elfington_solitaire_ranked.sql').sort();
for(const f of migrations){if(f.includes('personal_awards'))continue;await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));}
await db.exec('update elf_resolution_private.config set enabled=false');await actor(owner);await one('select public.elf_arcade_catalog()');
await db.query("update elf_arcade_private.weekly set game_id='star-battle' where week_start=elf_arcade_private.uk_week(now())");
await db.exec(fs.readFileSync('supabase/migrations/20270101023400_elfington_enable_reviewed_table_games.sql','utf8'));
await db.exec(fs.readFileSync('supabase/migrations/20270101023500_elfington_connect_four_forgiving_easy.sql','utf8'));
assert.equal(await one("select count(*)::int from elf_arcade_private.games where id in ('connect-four','solitaire') and active and ranked_enabled"),2);
const catalog=await one('select public.elf_arcade_catalog()');for(const id of gamesFilter)assert(catalog.games.find(x=>x.id===id)?.ranked,id+' ranked fixture unavailable');
console.log('REAL SQL CATALOG READY',catalog.games.filter(x=>gamesFilter.includes(x.id)).map(x=>({id:x.id,levels:x.ranked_levels,reward:x.reward_policy})));
const app=fs.readFileSync(path.join(root,'app.js'),'utf8'),games=JSON.parse(app.slice(app.indexOf('const games=')+12,app.indexOf(';\n\nconst conf='))),events=games.map((g,i)=>({day:i+1,game_key:g.key,is_published:true,higher_is_better:g.higher,opens_on:'2026-12-'+String(i+1).padStart(2,'0')}));
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.json':'application/json','.glb':'model/gltf-binary','.ogg':'audio/ogg','.wav':'audio/wav','.mp3':'audio/mpeg'};
const browser=await ({chromium,webkit}[engine]).launch({headless:true,...(engine==='chromium'?{executablePath:process.env.CHROMIUM,args:['--mute-audio','--no-sandbox','--disable-dev-shm-usage']}:{})});
let queue=Promise.resolve(),calls=[],currentAttempt=null,actionReceipts=[],actualReceipts=[],routeErrors=[];
const rpcAllowed=new Set(['elf_arcade_catalog','elf_arcade_start','elf_arcade_start_level','elf_arcade_saved_run','elf_arcade_resume','elf_arcade_run_open','elf_arcade_run_save','elf_arcade_run_ack','elf_arcade_action','elf_arcade_finish','elf_arcade_abandon','elf_arcade_leaderboard','elf_arcade_level_leaderboard','elf_arcade_overall_high_scores','elf_arcade_word_tiles_high_scores','elf_arcade_pause','elf_arcade_unpause']);
const rpc=async(name,args)=>{
 assert(rpcAllowed.has(name),name+' is not allowed in SQL fixture');
 await actor(owner);const entries=Object.entries(args||{});
 assert(entries.every(([k])=>/^p_[a-z_]+$/.test(k)),JSON.stringify(args));
 // Keep real SQL defaults, types and policy; never synthesize arcade receipts.
 const result=await one('select public.'+name+'('+entries.map(([k],i)=>k+'=> $'+(i+1)).join(',')+')',entries.map(([k,v])=>v!==null&&typeof v==='object'?JSON.stringify(v):v));
 calls.push({name,args,result});
 if(name==='elf_arcade_start'||name==='elf_arcade_start_level')currentAttempt=result;
 if(name==='elf_arcade_action')actionReceipts.push(result);
 if(name==='elf_arcade_finish')actualReceipts.push(result);
 if(name==='elf_arcade_action'&&result.status==='finished')actualReceipts.push(result.result);
 return result;
};
const replyHeaders={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
try{
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,serviceWorkers:'block',reducedMotion:'reduce'});
 // Silence test hardware without changing real system volume.
 await ctx.addInitScript(({user,owner})=>{for(const n of ['AudioContext','webkitAudioContext'])if(window[n]){const C=window[n];window[n]=class extends C{constructor(...a){super(...a);this.suspend().catch(()=>{})}}}if(window!==top)return;localStorage.setItem('elflympics-session',JSON.stringify({access_token:'fixture-token',refresh_token:'fixture-refresh',expires_at:Date.now()/1000+86400,user}));for(const k of ['elflympics-release-announcement:winter-features-2026:','elflympics-post-update-tour:village-expansion-2026-12-15:','elfington-special-edition-v1:','elfington-january-welcome-2027:'])localStorage.setItem(k+owner,'1');localStorage.setItem('elflympics-final-ceremony-v1:'+owner,'complete');},{user,owner});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>{errors.push('Unexpected browser dialog: '+d.message());d.dismiss().catch(()=>{});});
 p.setDefaultTimeout(25000);
 await p.route('**/*',async route=>{
  const u=new URL(route.request().url()),json=(value,status=200)=>route.fulfill({status,contentType:'application/json',headers:replyHeaders,body:JSON.stringify(value)});
  try{
   if(u.origin===backend){
    const k=u.pathname.slice(1),q=route.request().postDataJSON()||{};
    if(route.request().method()==='OPTIONS')return json({});
    if(k==='auth/v1/user')return json(user);
    if(k==='functions/v1/family-clubhouse')return json({family:false});
    if(k==='rest/v1/profiles')return json([profile]);
    if(k==='rest/v1/events')return json(events);
    if(k==='rest/v1/overall_standings')return json([{player_id:owner,display_name:profile.display_name,events_finished:24,position:1,total_points:250,avatar_config:profile.avatar_config}]);
    if(k.endsWith('/elf_my_moderation'))return json({status:'active',messages:[]});
    if(k.endsWith('/elf_winter_sync'))return json({enabled:true,balance:await wallet(owner),metrics:{},earned:[],incoming:[],hits:{}});
    if(k.endsWith('/elf_snowball_supply'))return json({tickets:await wallet(owner),snowballs:0,separate:true});
    if(k.endsWith('/elf_village_directory'))return json({owner,players:[{id:owner,name:profile.display_name,avatar:profile.avatar_config,cottage:{},companion:null}],store:{balance:await wallet(owner),inventory:{},looks:{}}});
    if(k.endsWith('/elf_village_shop'))return json({balance:await wallet(owner),inventory:{},avatar:profile.avatar_config});
    if(k.endsWith('/elf_resolutions_state')||k.endsWith('/elf_january_times'))return json({enabled:false});
    if(k.startsWith('rest/v1/rpc/elf_arcade_')){
     const name=k.split('/').at(-1),task=queue.then(()=>rpc(name,q));queue=task.catch(()=>{});
     return json(await task);
    }
    return json([]);
   }
   if(u.origin!==host)return route.abort();
   let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(f===root)f=path.join(root,'index.html');
   if(!f.startsWith(root+path.sep)||!fs.existsSync(f))return route.fulfill({status:404});
   if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');
   if(!fs.existsSync(f))return route.fulfill({status:404});
   return route.fulfill({contentType:mime[path.extname(f)]||'application/octet-stream',headers:replyHeaders,body:fs.readFileSync(f)});
  }catch(e){routeErrors.push({url:u.pathname,message:e.message});console.error('RPC error',u.pathname,e.message);return json({message:e.message},400);}
 });
 await p.goto(host+'/',{waitUntil:'domcontentloaded',timeout:60000});
 await p.waitForFunction(()=>document.querySelector('#accountButton')?.getAttribute('aria-label')==='Fixture elf');
 await p.locator('[data-nav=events]').tap();await p.locator('.arcade-room-hotspot[data-zone=table]').waitFor();
 const f=p.frameLocator('#arcadeGameFrame');
 async function openGame(id,level=null,resume=false,terminal=false){
  if(await p.locator('[data-action=catalog]:visible').count())await p.locator('[data-action=catalog]:visible').first().tap();
  if(!await p.locator('#arcadeSearch').count()){if(await p.locator('[data-action=room]:visible').count())await p.locator('[data-action=room]:visible').tap();await p.locator('.arcade-room-hotspot[data-zone=table]').tap();}
  assert.equal(await p.locator('.arcade-card[data-id="'+id+'-preview"]').count(),0,'ranked row suppresses preview');
  await p.locator('#arcadeSearch').fill(id==='connect-four'?'Connect Four':'Solitaire');
  await p.locator('.arcade-card[data-id="'+id+'"]').tap();
  if(level!==null&&!resume){await p.locator('#arcadeLevel').selectOption(String(level));}
  await p.locator('[data-action=play]').tap();
  if(resume){const choice=p.locator('#arcadeSavedChoice[open]');await choice.waitFor();await choice.getByRole('button',{name:/continue|resume|return/i}).first().tap();}
  await p.locator('#arcadeGameDialog[open]').waitFor();
  if(terminal){await p.locator('#arcadeGameResult:not([hidden])').waitFor();return;}
  console.log('OPEN',id,'resume',resume,'attempt',currentAttempt?.attempt_id);
  await (id==='connect-four'?f.locator('#board[data-phase=human]'):f.locator('#board .card').first()).waitFor();
  assert.equal(await p.locator('#arcadeGameWallet').isVisible(),true);
 }
 const ready=()=>f.locator('#board[data-phase=human]').waitFor();
 const saveLeave=async()=>{await p.locator('#arcadeGameClose').tap();await p.locator('#arcadeConfirmAccept').waitFor();await p.locator('#arcadeConfirmAccept').tap();await p.locator('#arcadeGameDialog').waitFor({state:'hidden'});};
 const receiptBack=async()=>{await p.locator('#arcadeGameResult:not([hidden])').waitFor();assert.match(await p.locator('#arcadeGameResult').innerText(),/ticket/i);await p.locator('#arcadeResultDone').tap();await p.locator('#arcadeGameDialog').waitFor({state:'hidden'});};
 const settle=async (before,expected,outcome)=>{const receipt=actualReceipts.at(-1);assert.equal(receipt.status,'finished');assert.equal(receipt.tickets_awarded,expected);assert.equal(await wallet(owner),before+expected);if(outcome)assert.equal(receipt.connect_four_match.outcome,outcome);assert.equal(await one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[receipt.attempt_id]),1);return receipt;};
 const fixtureC4=[
  {columns:[4,0,1,4,6,6,0,3,4,1,0,3,6,6,2,5],outcome:'loss',tickets:2},
  {columns:[1,2,6,4,4,1,4,4],outcome:'win',tickets:3}
 ];
 if(gamesFilter.includes('connect-four')){
  for(const match of fixtureC4){
   const before=await wallet(owner),played=[];await openGame('connect-four',1);const attempt=currentAttempt.attempt_id;
   assert.equal(await f.locator('#level').inputValue(),'easy');
   for(const [i,c] of match.columns.entries()){
    await ready();await f.locator('#columns button').nth(c).tap();
    played.push(c);if(i<match.columns.length-1)await f.locator('#board[data-phase=human]').waitFor();
    const expected=replay({version:RULE_VERSION,level:'easy',ai_rules:FORGIVING_EASY,columns:played});
    // Parent may replace the last native frame with a verified receipt, so
    // inspect board on every non-terminal turn and verify the exact final SQL result.
    if(i<match.columns.length-1){assert.deepEqual(await f.locator('.cell').evaluateAll(els=>els.map(e=>Number(e.dataset.value))),expected.board.flat());await p.waitForTimeout(860);}
    if(i===2&&match.outcome==='win'){await saveLeave();const saved=await one('select public.elf_arcade_saved_run($1)',['connect-four']);assert.equal(saved.attempt_id,attempt);assert.equal(saved.revision>0,true);await openGame('connect-four',null,true);assert.deepEqual(await f.locator('.cell').evaluateAll(els=>els.map(e=>Number(e.dataset.value))),expected.board.flat());await p.waitForTimeout(900);}
   }
   await p.locator('#arcadeGameResult:not([hidden])').waitFor();console.log('RESULT',await p.locator('#arcadeGameResult').innerText());const out=await settle(before,match.tickets,match.outcome);
   assert.equal(await one('select count(*)::int from elf_arcade_private.action_receipts where attempt_id=$1',[attempt]),played.length);
   assert.match(await p.locator('#arcadeGameResult').innerText(),match.outcome==='win'?/win|won/i:/lost|loss|computer/i);
   await p.screenshot({path:'/tmp/ranked-c4-'+engine+'-'+w+'-'+match.outcome+'.png'});
   if(process.env.TABLE_RECOVERY==='1'&&match.outcome==='loss'){
    const saved=await one('select public.elf_arcade_saved_run($1)',['connect-four']);assert.equal(saved.status,'finished');assert.equal(saved.attempt_id,attempt);
    // A fresh browser/device has no local reservation or lease. Simulate that
    // storage state and reload, keeping only the disposable fixture sign-in.
    await p.evaluate(()=>{for(const k of Object.keys(localStorage))if(k.startsWith('elfington-arcade-reservation'))localStorage.removeItem(k);sessionStorage.clear();});
    await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#accountButton')?.getAttribute('aria-label')==='Fixture elf');await p.locator('[data-nav=events]').tap();await p.locator('.arcade-room-hotspot[data-zone=table]').waitFor();
    await openGame('connect-four',null,false,true);
    assert.match(await p.locator('#arcadeGameResult').innerText(),/Computer wins/i);
    assert.equal(await wallet(owner),before+match.tickets);
    assert.equal(await one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[attempt]),1);
    console.log('C4 TERMINAL RECEIPT RESTORED WITH NO LOCAL LEASE',engine,w);
   }
   await receiptBack();
   if(process.env.TABLE_RECOVERY==='1'){await p.waitForTimeout(300);await queue;assert.equal(await one('select public.elf_arcade_saved_run($1)',['connect-four']),null,'ack hides receipt');}
   console.log('C4 REAL RANKED',engine,w,match.outcome,out.tickets_awarded,'verified tickets; natural touch and exit');
   await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '3 hours') where player_id=$1 and status<>'active'",[owner]);
  }
 }
 if(gamesFilter.includes('solitaire')){
  const before=await wallet(owner);await openGame('solitaire');const attempt=currentAttempt.attempt_id,ch=currentAttempt.challenge;
  const raw=JSON.parse(fs.readFileSync(new URL('../solitaire/deal-proofs.json',import.meta.url)))[ch.seed];
  const proof=raw.map(a=>a.length===1?a:[a[0],a[0]==='f'?ch.suit_map[a[1]]:a[1],a[2],a[3],a[3]==='f'?ch.suit_map[a[4]]:a[4]]);
  let state=deal(ch.seed,ch.suit_map);
  const snap=()=>p.frames().find(fr=>fr.url().includes('/games/table-solitaire/')).evaluate(()=>window.SolitairePreview.snapshot());
  const card=c=>f.locator('.card[data-card="'+c+'"]'),tap=async l=>{const b=await l.boundingBox();assert.ok(b);await p.touchscreen.tap(b.x+b.width/2,b.y+Math.min(7,b.height*.18));};
  const kinds={w:'waste',t:'tableau',f:'foundation'};
  const play=async(s,a)=>{if(a[0]==='d'){const top=s.stock.at(-1);await tap(top===undefined?f.locator('[data-slot=stock]'):card(top));return draw(s).state;}const from={kind:kinds[a[0]],col:a[1],index:a[2]},to={kind:kinds[a[3]],col:a[4]},c=getRun(s,from)[0];await tap(card(c));const pile=to.kind==='foundation'?s.foundations[to.col]:s.tableau[to.col];await tap(pile.length?card(to.kind==='foundation'?pile.at(-1):pile.at(-1).c):f.locator('[data-slot='+(to.kind==='foundation'?'f':'t')+to.col+']'));return move(s,from,to).state;};
  assert.equal(key(await snap()),key(state));assert.equal(await f.locator('#new').isVisible(),false);
  let manual=0,automatic=0;
  for(let i=0;i<proof.length;i++){
   const plan=autoFinishPlan(state);
   if(plan){
    automatic=plan.length;
    // Accelerated fixture clock only; native auto-completion emits a real legal trace.
    await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '100 seconds' where id=$1",[attempt]);
    await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '90 seconds',touched_at=clock_timestamp() where attempt_id=$1 and ended_at is null",[attempt]);
    for(const a of plan)state=(a.draw?draw(state):move(state,a.from,a.to)).state;
    break;
   }
   if(i===proof.length-1){await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '100 seconds' where id=$1",[attempt]);await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '90 seconds',touched_at=clock_timestamp() where attempt_id=$1 and ended_at is null",[attempt]);}
   state=await play(state,proof[i]);manual++;if(i<proof.length-1&&!won(state))assert.equal(key(await snap()),key(state),'legal move '+(i+1));
   if(i===19){await saveLeave();const saved=await one('select public.elf_arcade_saved_run($1)',['solitaire']);assert.deepEqual(saved.checkpoint.trace,proof.slice(0,20));await openGame('solitaire',null,true);assert.equal(key(await snap()),key(state),'restored server-backed deal');}
  }
  assert.ok(won(state));assert.ok(automatic>0);await p.locator('#arcadeGameResult:not([hidden])').waitFor({timeout:90000});const out=await settle(before,10);assert.equal(out.solitaire_win,true);assert.equal(out.game_stat.value,manual+automatic);
  await p.screenshot({path:'/tmp/ranked-solitaire-'+engine+'-'+w+'.png'});await receiptBack();
  console.log('SOLITAIRE REAL RANKED',engine,w,manual,'manual native touch actions,',automatic,'automatic legal moves, server save/resume,',out.tickets_awarded,'verified tickets');

 }
 assert.deepEqual(errors,[]);assert.deepEqual(routeErrors,[]);
 console.log('TABLE INTEGRATED REAL SQL PASS',engine,w,calls.filter(c=>rpcAllowed.has(c.name)).length,'actual RPCs',actualReceipts.length,'verified receipts');
 await ctx.close();
}finally{await browser.close();await db.close();}
