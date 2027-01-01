// Actual native pointer input with full parent shell; fixture RPC uses the unchanged real physics verifier.
// The corresponding SQL test independently exercises the real Edge and durable ledger.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');import {verifyKnockdownRound} from '../../supabase/functions/_shared/arcade-knockdown-endurance-replay.mjs';
const root=process.cwd(),host='https://advent2026.chipinworks.co.uk',doc=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8');
const games=JSON.parse(app.slice(app.indexOf('const games=')+12,app.indexOf(';\n\nconst conf='))),events=games.map((g,i)=>({day:i+1,game_key:g.key,is_published:true,higher_is_better:g.higher,opens_on:'2026-12-'+String(i+1).padStart(2,'0')}));
const owner='11111111-1111-4111-8111-111111111111',user={id:owner,email:'fixture@example.invalid',user_metadata:{display_name:'Fixture elf',elflympics_intro_completed_2026:true},app_metadata:{}},profile={id:owner,display_name:'Fixture elf',avatar_config:{hair:1,skin:3,outfit:14,hat:3}};
const policy={version:'score-v4',points_basis:'native',raw_score_step:3000,summary:'10 Points = 1 Ticket'};
const challenge={version:'knockdown-endurance-replay-v2',seed:1,tick_hz:60,rules:'round-ledger-v2',max_round_ticks:3600,max_round_bytes:4096};
const initial={next_round:0,score:0,objective:0,cleared_rounds:0,ticks:0};
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.txt':'text/plain','.json':'application/json','.mjs':'application/javascript'};
const browser=await (process.env.WEBKIT?webkit:chromium).launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});
try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});await ctx.addInitScript(({owner,user})=>{const D=Date,fixed=D.parse('2027-01-01T10:00:00Z');window.Date=class extends D{constructor(...args){super(...(args.length?args:[fixed]))}static now(){return fixed}};if(window!==top)return;localStorage.setItem('elflympics-session',JSON.stringify({access_token:'fixture-token',refresh_token:'fixture-refresh',expires_at:Date.now()/1000+3600,user}));for(const k of ['elflympics-release-announcement:winter-features-2026:','elflympics-intro-completed-2026:','elfington-finale-seen:2026:','elfington-january-welcome-2027:','elfington-special-edition-v1:','elflympics-post-update-tour:village-expansion-2026-12-15:'])localStorage.setItem(k+owner,'1');},{owner,user});
 await ctx.addInitScript(()=>{if(window===top){window.msgs=[];addEventListener('message',e=>{if(e.data?.type?.includes('arcade'))window.msgs.push(e.data);});}});const p=await ctx.newPage();p.on('console',m=>{if(m.type()==='error')console.log('browser',m.text())});p.setDefaultTimeout(30000);const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept().catch(()=>{}));
 const attemptId='a0000000-0000-4000-8000-000000000001';let state=initial,revision=0,saved=null,roundCalls=0,cashCalls=0,wallet=27,starts=0,settled=0,roundTwoProof=null,attemptsTwo=0;
 await p.route('**/*',async r=>{
   const u=new URL(r.request().url());if(u.origin!==host)return r.abort();const json=(x,status=200)=>r.fulfill({status,contentType:'application/json',body:JSON.stringify(x)});
   if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:doc});
   if(u.pathname==='/config.js')return r.fulfill({contentType:'application/javascript',body:'window.ELFLYMPICS_CONFIG='+JSON.stringify({environment:'live',expandedFeatures:true,isolated:false,supabaseUrl:host+'/mock',publishableKey:'fixture-key'})});
   if(u.pathname.startsWith('/mock/')){
    const k=u.pathname.slice(6),input=r.request().method() === "POST"?r.request().postDataJSON():null;
    if(k==='functions/v1/arcade-verify-replay'){
     assert.equal(input.attempt_id,attemptId);
     if(input.cashout){cashCalls++;assert.deepEqual(input.trace,{round:state.next_round,ticks:0,shots:[]});assert.ok(saved.parked&&saved.end_requested);assert.equal(cashCalls,1);settled++;const points=Math.floor(state.score/300),tickets=Math.floor(points/10);wallet+=tickets;return json({attempt_id:attemptId,status:'finished',score:points,tickets_awarded:tickets,snowballs_awarded:0,tickets:wallet,personal_best:points,reward_policy:policy,cashout:true});}
     roundCalls++;const v=verifyKnockdownRound(1,state.next_round,input.trace,120000);assert.equal(v.terminal,'cleared');if(state.next_round===1){attemptsTwo++;if(!roundTwoProof)roundTwoProof=input.trace;else assert.deepEqual(input.trace,roundTwoProof);if(attemptsTwo===1)return json({error:'Invalid knockdown round replay'},422);if(attemptsTwo===2)return json({error:'Connection interrupted'},503);}state={next_round:state.next_round+1,cleared_rounds:state.cleared_rounds+1,score:state.score+(state.next_round===0?Math.max(3000,v.score):v.score),objective:state.objective+v.objective,ticks:state.ticks+v.ticks};return json({status:'active',attempt_id:attemptId,ack_round:input.trace.round,challenge:{...challenge,first_clear_min_raw:3000},state});
    }
    if(k==='rest/v1/rpc/elf_arcade_run_open'){return json({attempt_id:attemptId,status:'active',revision,checkpoint:saved?.checkpoint??null,state,parked:false,server_now:'2027-01-01T10:00:00Z'});}
    if(k==='rest/v1/rpc/elf_arcade_run_save'){assert.equal(input.p_revision,revision);revision++;saved={attempt_id:attemptId,status:'active',revision,checkpoint:input.p_checkpoint??saved?.checkpoint,parked:input.p_park,end_requested:input.p_end};return json(saved);}
    if(k==='rest/v1/rpc/elf_arcade_run_ack')return json(true);
    if(k==='rest/v1/rpc/elf_arcade_saved_run')return json(null);
    if(k==='rest/v1/rpc/elf_arcade_resume')return json({attempt_id:attemptId,game_id:'snowball-knockdown',challenge,state,status:'active',reward_policy:policy});
    if(k==='auth/v1/user')return json(user);
    if(k==='functions/v1/family-clubhouse')return json({family:false});
    if(k==='rest/v1/profiles')return json([profile]);if(k==='rest/v1/events')return json(events);
    if(k==='rest/v1/overall_standings')return json([{player_id:owner,display_name:'Fixture elf',events_finished:24,position:1,total_points:250,avatar_config:profile.avatar_config}]);
    if(k==='rest/v1/rpc/elf_my_moderation')return json({status:'active',messages:[]});
    if(k==='rest/v1/rpc/elf_winter_sync')return json({enabled:true,balance:wallet,metrics:{},earned:[],incoming:[],hits:{}});
    if(k==='rest/v1/rpc/elf_snowball_supply')return json({tickets:wallet,snowballs:12,separate:true});
    if(k==='rest/v1/rpc/elf_village_directory')return json({owner,players:[{id:owner,name:'Fixture elf',avatar:profile.avatar_config,cottage:{},companion:null}],store:{balance:wallet,adopted:[],looks:{}}});
    if(k==='rest/v1/rpc/elf_village_shop')return json({balance:wallet,inventory:{},avatar:profile.avatar_config});
    if(k==='rest/v1/rpc/elf_arcade_catalog')return json({open:true,opens_at:'2027-01-01T00:00:00Z',server_now:'2027-01-01T10:00:00Z',games:[{id:'snowball-knockdown',label:'Knockdown',ranked:true,mode:'ranked',score_unit:'points',ranking:'desc',ticket_cap:null,reward_policy:policy}],ranked_period:{policy:'matched-week-v1',week_start:'2026-12-28'},daily_caps:{tickets:null,snowballs:10},wallet:{tickets:wallet,snowballs:12},pause_supported:true,pause_policy:{version:'ranked-pause-v1',max_cycles:3,max_total_ms:90000}});
    if(k==='rest/v1/rpc/elf_arcade_leaderboard')return json({game_id:'snowball-knockdown',week_start:'2026-12-28',rows:[],personal_best:null});
    if(k==='rest/v1/rpc/elf_arcade_start'){starts++;return json({attempt_id:attemptId,game_id:'snowball-knockdown',challenge:{...challenge,first_clear_min_raw:3000},state,status:'active',mode:'ranked',server_now:'2027-01-01T10:00:00Z',reward_policy:policy});}
    return json([]);
   }
   let file=path.join(root,decodeURIComponent(u.pathname));if(!file.startsWith(root)||!fs.existsSync(file))return r.fulfill({status:404});if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');if(!fs.existsSync(file))return r.fulfill({status:404});
   return r.fulfill({contentType:mime[path.extname(file)]||'application/octet-stream',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(file)});
 });
 await p.goto(host+'/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#accountButton')?.getAttribute('aria-label')==='Fixture elf');await p.locator('[data-nav=events]').first().click();await p.locator('[data-action=zone][data-zone=machines]').click();await p.locator('#arcadeSearch').fill('Knockdown');await p.locator('.arcade-card[data-id=snowball-knockdown]').click();await p.locator('[data-action=play]').click();
 const f=p.frameLocator('#arcadeGameFrame');await f.locator('#game').waitFor();await f.locator('#overlay').waitFor({state:'hidden'});await p.waitForFunction(()=>document.querySelector('#arcadeGameDialog')?.dataset.eaAutoStarted==='true');await p.waitForTimeout(500);
 const shot=async(vx,vy)=>{const bb=await f.locator('#game').boundingBox(),scale=Math.min(bb.width/420,bb.height/600),ox=(bb.width-420*scale)/2,oy=(bb.height-600*scale)/2,at=(x,y)=>({x:bb.x+ox+x*scale,y:bb.y+oy+y*scale});const a=at(91,445),z=at(91-vx/285,445-vy/285);await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(z.x,z.y,{steps:3});await p.mouse.up();};
 await shot(17375,-8853);await f.locator('#roundBoundary').waitFor();assert.equal(roundCalls,1);assert.equal(starts,1);
 await f.locator('#roundContinue').click();await shot(21006,-8063);
 await f.locator('#roundVerifyTitle').filter({hasText:'ROUND NOT CONFIRMED'}).waitFor();assert.equal(attemptsTwo,1);
 const card=f.locator('.roundVerifyCard');const bounds=await card.boundingBox();const frame=await p.locator('#arcadeGameFrame').boundingBox();assert(bounds.x>=frame.x&&bounds.y>=frame.y&&bounds.x+bounds.width<=frame.x+frame.width&&bounds.y+bounds.height<=frame.y+frame.height);assert.equal(await card.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(74, 44, 67)');
 await p.screenshot({path:'/tmp/knockdown-verified-recovery-panel.png'});
 // Permanent 422 must not endlessly resubmit the identical proof. Save & leave
 // then enter the actual Arcade again; the preserved exact proof is retried.
 await p.waitForTimeout(5500);assert.equal(attemptsTwo,1);
 await f.locator('#roundVerifyLeave').click();await p.locator('#arcadeGameDialog').waitFor({state:'hidden'});assert(saved.parked);assert(!saved.end_requested);
 await p.locator('[data-action=play]').click();await p.locator('[data-saved-choice=resume]').click();
 await f.locator('#roundBoundaryTitle').filter({hasText:'ROUND 2 COMPLETE!'}).waitFor();assert.equal(attemptsTwo,3);assert.equal(starts,1);assert.equal(state.next_round,2);
 await f.locator('#roundCashout').click();await p.locator('#arcadeResultDone').waitFor();assert.equal(cashCalls,1);assert.equal(settled,1);assert.equal(wallet,27+Math.floor(state.score/3000));assert.match(await p.locator('#arcadeGameResult').innerText(),/Ticket[s]? earned/i);assert.deepEqual(errors,[]);
 console.log('PASS real full app: round 2 permanent 422 bounded; opaque fitted recovery card; saved leave; re-enter exact proof; 503 retry; same run, settled once.');await ctx.close();
}finally{await browser.close()}
