// Actual native pointer input with full parent shell; fixture RPC uses the unchanged real physics verifier.
// The corresponding SQL test independently exercises the real Edge and durable ledger.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');import {verifySnapMonReplay} from '../../supabase/functions/_shared/arcade-snapmon-replay-v2.mjs';
const root=process.cwd(),host='https://advent2026.chipinworks.co.uk',doc=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8');
const games=JSON.parse(app.slice(app.indexOf('const games=')+12,app.indexOf(';\n\nconst conf='))),events=games.map((g,i)=>({day:i+1,game_key:g.key,is_published:true,higher_is_better:g.higher,opens_on:'2026-12-'+String(i+1).padStart(2,'0')}));
const owner='11111111-1111-4111-8111-111111111111',user={id:owner,email:'fixture@example.invalid',user_metadata:{display_name:'Fixture elf',elflympics_intro_completed_2026:true},app_metadata:{}},profile={id:owner,display_name:'Fixture elf',avatar_config:{hair:1,skin:3,outfit:14,hat:3}};
const policy={mode:'score',score_step:10,version:'score-v4',points_basis:'native',raw_score_step:475,summary:'1 Ticket per 10 points.'};
const challenge={version:'snapmon-endurance-replay-v2',seed:2341,tick_hz:60,rules:'endurance-v2',max_ticks:432000,max_bytes:1048576,ranked_policy:'fixed-level-v1',ranked_level:2};
const initial={next_round:0,score:0,objective:0,cleared_rounds:0,ticks:0};
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.txt':'text/plain','.json':'application/json','.mjs':'application/javascript'};
const browser=await (process.env.WEBKIT?webkit:chromium).launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--mute-audio','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});
try{
 const ctx=await browser.newContext({viewport:{width:Number(process.env.WIDTH||390),height:Number(process.env.HEIGHT||844)},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});await ctx.addInitScript(({owner,user})=>{const D=Date,fixed=D.parse('2027-01-01T10:00:00Z');window.Date=class extends D{constructor(...args){super(...(args.length?args:[fixed]))}static now(){return fixed}};if(window!==top)return;localStorage.setItem('elflympics-session',JSON.stringify({access_token:'fixture-token',refresh_token:'fixture-refresh',expires_at:Date.now()/1000+3600,user}));for(const k of ['elflympics-release-announcement:winter-features-2026:','elflympics-intro-completed-2026:','elfington-finale-seen:2026:','elfington-january-welcome-2027:','elfington-special-edition-v1:','elflympics-post-update-tour:village-expansion-2026-12-15:'])localStorage.setItem(k+owner,'1');},{owner,user});
 await ctx.addInitScript(()=>{if(window===top){window.msgs=[];addEventListener('message',e=>{if(e.data?.type?.includes('arcade'))window.msgs.push(e.data);});}});const p=await ctx.newPage();await p.addInitScript(()=>{for(const k of ['AudioContext','webkitAudioContext'])Object.defineProperty(window,k,{value:undefined,configurable:false,writable:false});Object.defineProperty(HTMLMediaElement.prototype,'play',{value:()=>Promise.resolve(),configurable:false});});p.on('console',m=>{if(m.type()==='error')console.log('browser',m.text())});p.setDefaultTimeout(30000);const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept().catch(()=>{}));
 const attemptId='a0000000-0000-4000-8000-000000000001';let state=initial,revision=0,saved=null,roundCalls=0,cashCalls=0,wallet=27,starts=0,settled=0,roundTwoProof=null,attemptsTwo=0;
 await p.route('**/*',async r=>{
   const u=new URL(r.request().url());if(u.origin!==host)return r.abort();const json=(x,status=200)=>r.fulfill({status,contentType:'application/json',body:JSON.stringify(x)});
   if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:doc});
   if(u.pathname==='/config.js')return r.fulfill({contentType:'application/javascript',body:'window.ELFLYMPICS_CONFIG='+JSON.stringify({environment:'live',expandedFeatures:true,isolated:false,supabaseUrl:host+'/mock',publishableKey:'fixture-key'})});
   if(u.pathname.startsWith('/mock/')){
    const k=u.pathname.slice(6),input=r.request().method() === "POST"?r.request().postDataJSON():null;
    if(k.includes('elf_arcade')||k.includes('arcade-verify'))console.log('RPC',k,input?.p_park,input?.p_end,input?.cashout,input?.p_checkpoint?.trace?.ticks);
    if(k==='functions/v1/arcade-verify-replay'){
      assert.equal(input.attempt_id,attemptId);const v=verifySnapMonReplay(challenge.seed,input.trace,120000,!!input.cashout,2);if(input.cashout){cashCalls++;assert.deepEqual(input.trace,saved.checkpoint.trace);assert(saved.parked&&saved.end_requested)}settled++;const points=Math.max(v.eligible?10:0,Math.floor(v.score*10/475)),tickets=Math.floor(points/10);wallet+=tickets;return json({attempt_id:attemptId,status:'finished',score:points,tickets_awarded:tickets,snowballs_awarded:0,tickets:wallet,personal_best:points,reward_policy:{...policy,ranked_policy:'fixed-level-v1',ranked_level:2,level_type:'difficulty'},cashout:true});
    }
    if(k==='rest/v1/rpc/elf_arcade_run_open'){return json({attempt_id:attemptId,status:'active',revision,checkpoint:saved?.checkpoint??null,state,parked:false,server_now:'2027-01-01T10:00:00Z'});}
    if(k==='rest/v1/rpc/elf_arcade_run_save'){assert.equal(input.p_revision,revision);revision++;saved={attempt_id:attemptId,status:'active',revision,checkpoint:input.p_checkpoint??saved?.checkpoint,parked:input.p_park,end_requested:input.p_end};return json(saved);}
    if(k==='rest/v1/rpc/elf_arcade_run_ack')return json(true);
    if(k==='rest/v1/rpc/elf_arcade_saved_run')return json(saved?.parked?saved:null);
    if(k==='rest/v1/rpc/elf_arcade_resume')return json({attempt_id:attemptId,game_id:'snapmon',challenge,state,status:'active',reward_policy:policy});
    if(k==='auth/v1/user')return json(user);
    if(k==='functions/v1/family-clubhouse')return json({family:false});
    if(k==='rest/v1/profiles')return json([profile]);if(k==='rest/v1/events')return json(events);
    if(k==='rest/v1/overall_standings')return json([{player_id:owner,display_name:'Fixture elf',events_finished:24,position:1,total_points:250,avatar_config:profile.avatar_config}]);
    if(k==='rest/v1/rpc/elf_my_moderation')return json({status:'active',messages:[]});
    if(k==='rest/v1/rpc/elf_winter_sync')return json({enabled:true,balance:wallet,metrics:{},earned:[],incoming:[],hits:{}});
    if(k==='rest/v1/rpc/elf_snowball_supply')return json({tickets:wallet,snowballs:12,separate:true});
    if(k==='rest/v1/rpc/elf_village_directory')return json({owner,players:[{id:owner,name:'Fixture elf',avatar:profile.avatar_config,cottage:{},companion:null}],store:{balance:wallet,adopted:[],looks:{}}});
    if(k==='rest/v1/rpc/elf_village_shop')return json({balance:wallet,inventory:{},avatar:profile.avatar_config});
    if(k==='rest/v1/rpc/elf_arcade_catalog')return json({open:true,opens_at:'2027-01-01T00:00:00Z',server_now:'2027-01-01T10:00:00Z',games:[{id:'snapmon',label:'SnapMon',ranked:true,mode:'ranked',score_unit:'points',ranking:'desc',ticket_cap:null,reward_policy:policy,ranked_level_type:'difficulty',ranked_level_policy:'fixed-level-v1',ranked_level_options:[1,2,3].map(number=>({kind:'difficulty',number,max_points:null})),ranked_next_level:1,ranked_completed_levels:[]}],ranked_period:{policy:'matched-week-v1',week_start:'2026-12-28'},daily_caps:{tickets:null,snowballs:10},wallet:{tickets:wallet,snowballs:12},pause_supported:true,pause_policy:{version:'ranked-pause-v1',max_cycles:3,max_total_ms:90000}});
    if(['rest/v1/rpc/elf_arcade_leaderboard','rest/v1/rpc/elf_arcade_level_leaderboard'].includes(k))return json({game_id:'snapmon',ranking_policy:'fixed-level-v1',level:input?.p_level||2,rows:[],personal_best:null});
    if(['rest/v1/rpc/elf_arcade_start','rest/v1/rpc/elf_arcade_start_level'].includes(k)){starts++;assert.equal(input.p_level,2);return json({attempt_id:attemptId,game_id:'snapmon',challenge,state,status:'active',mode:'ranked',server_now:'2027-01-01T10:00:00Z',reward_policy:policy});}
    return json([]);
   }
   let file=path.join(root,decodeURIComponent(u.pathname));if(!file.startsWith(root)||!fs.existsSync(file))return r.fulfill({status:404});if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');if(!fs.existsSync(file))return r.fulfill({status:404});
   return r.fulfill({contentType:mime[path.extname(file)]||'application/octet-stream',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(file)});
 });
 await p.goto(host+'/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#accountButton')?.getAttribute('aria-label')==='Fixture elf');await p.locator('[data-nav=events]').first().click();await p.locator('[data-action=zone][data-zone=machines]').click();await p.locator('#arcadeSearch').fill('SnapMon');await p.locator('.arcade-card[data-id=snapmon]').click();await p.locator('.arcade-fixed-pane').waitFor();await p.locator('.arcade-start-score-rows').getByText('No scores yet').waitFor();
for(let i=0;i<2;i++){await p.locator('.arcade-fixed-pane img').evaluate(el=>el.decode());const x=await p.locator('.arcade-fixed-pane').evaluate(el=>({height:el.clientHeight,scroll:el.scrollHeight}));assert(x.scroll<=x.height+1,JSON.stringify(x));await p.screenshot({path:'/tmp/snapmon-v2-parent-guide-'+(process.env.WIDTH||390)+'-'+i+'.png'});if(i===0)await p.locator('[data-action=guide-next]').click();}
await p.locator('[data-action=play]').click();
 const f=p.frameLocator('#arcadeGameFrame');await f.locator('#game').waitFor();await p.waitForFunction(()=>document.querySelector('#arcadeGameDialog')?.dataset.eaAutoStarted==='true');await p.waitForTimeout(1500);
 await f.locator('button[data-dir="0"]').tap();await p.waitForTimeout(600);await f.locator('button[data-dir="3"]').tap();await p.waitForTimeout(650);await f.locator('button[data-dir="2"]').tap();await p.waitForTimeout(650);await f.locator('button[data-dir="1"]').tap();await p.waitForTimeout(650);await p.screenshot({path:'/tmp/snapmon-v2-parent-game-'+(process.env.WIDTH||390)+'.png'});
 await p.locator('#arcadeGameClose').click();await p.locator('#arcadeConfirmAccept').click();await p.locator('#arcadeGameDialog').waitFor({state:'hidden'});assert(saved.parked&&!saved.end_requested);assert(saved.checkpoint.trace.ticks>100);assert.equal(settled,0);
 await p.locator('[data-action=play]').click();await p.locator('[data-saved-choice=cashout]').click();await p.locator('#arcadeResultDone').waitFor({timeout:12000}).catch(async e=>{console.log('FAIL SCREEN',await p.locator('body').innerText(),JSON.stringify(saved));await p.screenshot({path:'/tmp/snapmon-v2-parent-fail.png'});throw e;});assert.equal(cashCalls,1);assert.equal(settled,1);await p.locator('#arcadeResultDone').click();await p.locator('#arcadeGameDialog').waitFor({state:'hidden'});assert.deepEqual(errors,[]);console.log('PASS native App entry, fixed instructions, default Normal, arcade D-pad, parked exit, saved cashout, authoritative score and final exit');await ctx.close();
}finally{await browser.close();}
