// Actual native stage boundary test: deterministic legal engine controls enter
// the unmodified live renderer through a test-only input closure.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'/tmp/elfington-real-shell-deps/node_modules/playwright/index.mjs');
import {verifySnowDistrictPrefix} from '../../supabase/functions/_shared/arcade-ledger-prefix-verifiers.mjs';
import {verifySnowDistrict} from '../../supabase/functions/_shared/arcade-snow-campaign-replay.mjs';
const golden=JSON.parse(fs.readFileSync('tests/arcade/beach-two-pass-golden.json','utf8'));
const snowClosure=`window.__auditSnow={manual(on){window.__auditManual=on},renderNow(){updateHud();render()},get(){return {ticks:run?.ticks,score:raceResult().score,district:state.level,cleared:progress(),fraction:run?.clearedFraction(),bag:state.player.bag,workers:helpers.map(h=>({id:h.id,bag:h.bag,x:h.x,y:h.y,sucking:h.sucking,equipped:h.equipped,mode:h.mode,pose:vacuumPose(h,h.x*T,h.y*T,.82)})),walkers:(run?.travelers||[]).map(h=>({id:h.id,x:h.x,y:h.y,equipped:h.equipped,pose:vacuumPose(h,h.x*T,h.y*T,.82)})),player:{x:state.player.x,y:state.player.y,pose:vacuumPose(state.player,state.player.x*T,state.player.y*T,1.08)},coins:state.coins,sealVisual:beachReleaseSnapshot(),oilSamples:(()=>{if(run.ticks%20!==0)return null;let half=0,clear=0,positive=0;for(let i=0;i<run.field.length;i++){const b=run.baseline[i],v=run.field[i];if(b<.000001)continue;positive++;if(v===0)clear++;else if(v===Math.fround(b*.5))half++;}return {half,clear,positive};})(),pending:pendingDistrict,proofLimited,limitConfirmed,freeFinished,running,finished,packed,checkpoint:run?.ticks&&districtTicks===0&&!pendingDistrict&&state.level>1&&!finished?run.checkpoint():null}},drive(controls){window.__auditManual=true;const originalController=controller;const a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';for(let t=0;t<controls.length;t+=4){let n=0;for(let k=0;k<4;k++)n=n*64+a.indexOf(controls[t+k]);joyVector={x:((n>>>11)-127)/127,y:(((n>>>3)&255)-127)/127};controller=()=>joyVector;pendingUpgrade=upgradeCodes[n&7]||null;tick(STEP);if(pendingDistrict&&t+4!==controls.length)throw Error('early terminal');}controller=originalController;joyVector={x:0,y:0};}};`;
const root=process.cwd(),host='https://advent2026.chipinworks.co.uk',doc=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8');
const games=JSON.parse(app.slice(app.indexOf('const games=')+12,app.indexOf(';\n\nconst conf='))),events=games.map((g,i)=>({day:i+1,game_key:g.key,is_published:true,higher_is_better:g.higher,opens_on:'2026-12-'+String(i+1).padStart(2,'0')}));
const owner='11111111-1111-4111-8111-111111111111',user={id:owner,email:'fixture@example.invalid',user_metadata:{display_name:'Fixture elf',elflympics_intro_completed_2026:true},app_metadata:{}},profile={id:owner,display_name:'Fixture elf',avatar_config:{hair:1,skin:3,outfit:14,hat:3}};
const policy={version:'score-v4',points_basis:'native',raw_score_step:1500,score_step:10,summary:'1 Ticket per 10 points.'};
const challenge={version:'snow-campaign-replay-v2',seed:golden.seed,tick_hz:20,rules:'district-ledger-v2',rescue_rules:'beach-two-pass-v3',max_district_ticks:144000,max_bytes:1048576};
const trace0={district:0,ticks:200,controls:'AAAA'.repeat(200)},trace1={district:1,ticks:300,controls:'AAAB'.repeat(300)};
const initial={districts:0,banked:0,ticks:0};
const cleared={districts:1,banked:3000,ticks:200};
const failed={...cleared,districts:2,banked:4500,ticks:500};
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.txt':'text/plain','.json':'application/json','.mjs':'application/javascript'};
const child=`<!doctype html><meta name="viewport" content="width=device-width"><button id="clear">Synthetic clear</button><button id="loss">Synthetic loss</button><button id="limit">Synthetic proof limit</button><button id="free-finish">Synthetic free completion</button><p id="state">waiting</p><p id="reply"></p><script>
const trace0=${JSON.stringify(trace0)},trace1=${JSON.stringify(trace1)};
addEventListener('message',e=>{if(e.source!==parent)return;const d=e.data;if(d.type==='elf-arcade-init'){document.querySelector('#state').textContent=d.challenge.version+':'+d.state.districts+':'+Boolean(d.state.restarted_district);parent.postMessage({type:'elf-arcade-auto-started',game:'snow-shoveller'},'*')}else if(d.type==='elf-arcade-snow-district-receipt'){document.querySelector('#reply').textContent=d.status+':'+d.district+':'+d.state.banked;}else if(d.type==='elf-arcade-snow-proof-limit-receipt'){document.querySelector('#reply').textContent='banked:'+d.state.banked;}else if(d.type==='elf-arcade-snow-district-error'){document.querySelector('#reply').textContent='retry:'+d.district;}});
const send=trace=>parent.postMessage({type:'elf-arcade-snow-district',game:'snow-shoveller',trace},'*');document.querySelector('#clear').onclick=()=>send(trace0);document.querySelector('#loss').onclick=()=>send(trace1);document.querySelector('#limit').onclick=()=>parent.postMessage({type:'elf-arcade-snow-proof-limit',game:'snow-shoveller'},'*');document.querySelector('#free-finish').onclick=()=>parent.postMessage({type:'elf-arcade-snow-free-finish',game:'snow-shoveller'},'*');parent.postMessage({type:'elf-arcade-ready',game:'snow-shoveller'},'*');
</script>`;
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});
try{
 for(const [w,h,scenario] of [[Number(process.env.WIDTH||390),Number(process.env.HEIGHT||844),'complete']]){
  const ctx=await browser.newContext({...(process.env.NO_RECORD?{}:{recordVideo:{dir:'/tmp/beach-v6-boundary-browser',size:{width:w,height:h}}}),viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500,reducedMotion:'reduce',serviceWorkers:'allow'});await ctx.addInitScript(({owner,user})=>{const D=Date,fixed=D.parse('2027-01-01T10:00:00Z');window.Date=class extends D{constructor(...args){super(...(args.length?args:[fixed]))}static now(){return fixed}};if(window!==top)return;localStorage.setItem('elflympics-session',JSON.stringify({access_token:'fixture-token',refresh_token:'fixture-refresh',expires_at:Date.now()/1000+3600,user}));for(const k of ['elflympics-release-announcement:winter-features-2026:','elflympics-intro-completed-2026:','elfington-finale-seen:2026:'])localStorage.setItem(k+owner,'1');},{owner,user});
  const videoStartMs=Date.now();const p=await ctx.newPage();p.setDefaultTimeout(60000);const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept().catch(()=>{}));
  const attemptId='a0000000-0000-4000-8000-00000000000'+String(['network retry','reload pending','resume restart','proof limit'].indexOf(scenario)+1);
  const receipt={attempt_id:attemptId,status:'finished',score:30,tickets_awarded:3,snowballs_awarded:0,tickets:28,personal_best:30,reward_policy:policy,interrupted:false};
  const interruption={...receipt,score:20,tickets_awarded:2,interrupted:true};
  let calls=0,settled=0,abandon=0,resumes=0,starts=0,wallet=27,round0Accepted=false,state=null,revision=0,saved=null,verified=[];
  await p.route('**/*',async r=>{
   const u=new URL(r.request().url());if(u.origin!==host)return r.abort();
   const json=(x,status=200)=>r.fulfill({status,contentType:'application/json',body:JSON.stringify(x)});
   if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:doc});
   if(u.pathname==='/games/arcade-ranked-snow-shoveller/index.html'){let body=fs.readFileSync(path.join(root,u.pathname),'utf8').replace('if(running&&!finished&&!pendingDistrict&&!stageBoundary){accumulator','if(running&&!finished&&!pendingDistrict&&!stageBoundary&&!window.__auditManual){accumulator').replace('\n})();\n</script>',`\n${snowClosure}\n})();\n</script>`);if(scenario==='complete')body=body.replace('window.__auditSnow={','window.__auditManual=true;window.__auditSnow={');return r.fulfill({contentType:'text/html',body});}
   if(u.pathname==='/config.js')return r.fulfill({contentType:'application/javascript',body:'window.ELFLYMPICS_CONFIG='+JSON.stringify({environment:'live',expandedFeatures:true,isolated:false,supabaseUrl:host+'/mock',publishableKey:'fixture-key'})});
   if(u.pathname.startsWith('/mock/')){
    const k=u.pathname.slice(6);
    if(k==='functions/v1/arcade-verify-replay'){
     const input=r.request().postDataJSON();assert.equal(input.attempt_id,attemptId);calls++;
     if(input.cashout){assert.deepEqual(input.trace,{district:state.districts,controls:'',ticks:0});const q=verifySnowDistrictPrefix(golden.seed,state,input.trace,5000,'beach-two-pass-v3');assert.equal(q.score,state.banked);assert.equal(q.terminal,'cashout');settled++;const score=Math.floor(q.score/150),tickets=Math.floor(q.score/1500);wallet+=tickets;return json({...receipt,score,tickets_awarded:tickets,tickets:wallet,personal_best:score,cashout:true});}
     const v=verifySnowDistrict(golden.seed,state,input.trace,input.trace.ticks*50+5000,'beach-two-pass-v3');verified.push(v);state=v.state;
     if(v.terminal!=='campaign_clear')return json({status:'active',attempt_id:attemptId,ack_district:input.trace.district,challenge,state});
     settled++;const score=Math.floor(v.score/150),tickets=Math.floor(v.score/1500);wallet+=tickets;
     return json({status:'finished',attempt_id:attemptId,ack_district:input.trace.district,challenge,state,result:{...receipt,score,tickets_awarded:tickets,tickets:wallet,personal_best:score}});
    }
    if(k==='rest/v1/rpc/elf_arcade_run_open')return json({attempt_id:attemptId,status:'active',checkpoint:saved?.checkpoint??null,revision,parked:false,end_requested:false,server_now:new Date().toISOString()});
    if(k==='rest/v1/rpc/elf_arcade_run_save'){const a=r.request().postDataJSON();saved={attempt_id:attemptId,status:'active',revision:++revision,checkpoint:a.p_checkpoint??saved?.checkpoint,parked:a.p_park,end_requested:a.p_end,save_id:a.p_save_id,server_now:new Date().toISOString()};return json(saved)}
    if(k==='rest/v1/rpc/elf_arcade_run_ack')return json(true);
    if(k==='rest/v1/rpc/elf_arcade_resume')return json({attempt_id:attemptId,game_id:'snow-shoveller',status:'active',challenge,state:state||initial,reward_policy:policy});
    if(k==='auth/v1/user')return json(user);
    if(k==='functions/v1/family-clubhouse')return json({family:false});
    if(k==='rest/v1/profiles')return json([profile]);
    if(k==='rest/v1/events')return json(events);
    if(k==='rest/v1/overall_standings')return json([{player_id:owner,display_name:'Fixture elf',events_finished:24,position:1,total_points:250,avatar_config:profile.avatar_config}]);
    if(k==='rest/v1/rpc/elf_my_moderation')return json({status:'active',messages:[]});
    if(k==='rest/v1/rpc/elf_winter_sync')return json({enabled:true,balance:wallet,metrics:{},earned:[],incoming:[],hits:{}});
    if(k==='rest/v1/rpc/elf_snowball_supply')return json({tickets:wallet,snowballs:12,separate:true});
    if(k==='rest/v1/rpc/elf_village_directory')return json({owner,players:[{id:owner,name:'Fixture elf',avatar:profile.avatar_config,cottage:{},companion:null}],store:{balance:wallet,adopted:[],looks:{}}});
    if(k==='rest/v1/rpc/elf_village_shop')return json({balance:wallet,inventory:{},avatar:profile.avatar_config});
    if(k==='rest/v1/rpc/elf_arcade_catalog')return json({open:true,opens_at:'2027-01-01T00:00:00Z',server_now:'2027-01-01T10:00:00Z',games:[{id:'snow-shoveller',label:'Beach Cleaners',ranked:true,mode:'ranked',score_unit:'points',ranking:'desc',ticket_cap:null,reward_policy:policy}],ranked_period:{policy:'matched-week-v1',week_start:'2026-12-28'},daily_caps:{tickets:null,snowballs:10},wallet:{tickets:wallet,snowballs:12},pause_supported:true,pause_policy:{version:'ranked-pause-v1',max_cycles:3,max_total_ms:90000}});
    if(k==='rest/v1/rpc/elf_arcade_leaderboard')return json({game_id:'snow-shoveller',week_start:'2026-12-28',rows:[],personal_best:null});
    if(k==='rest/v1/rpc/elf_arcade_start'){assert.equal(r.request().postDataJSON().p_game_id,'snow-shoveller');starts++;return json({attempt_id:attemptId,game_id:'snow-shoveller',challenge,state:state||initial,status:'active',mode:'ranked',server_now:'2027-01-01T10:00:00Z',reward_policy:policy})}
    if(k==='rest/v1/rpc/elf_arcade_abandon'){abandon++;settled++;return json({attempt_id:attemptId,status:'finished',result:interruption})}
    return json([]);
   }
   const file=path.join(root,decodeURIComponent(u.pathname));if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.fulfill({status:404});
   return r.fulfill({contentType:mime[path.extname(file)]||'application/octet-stream',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(file)});
  });
  async function open(){await p.goto(host+'/',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForFunction(()=>document.querySelector('#accountButton')?.getAttribute('aria-label')==='Fixture elf');await p.locator('[data-nav=events]').first().click();await p.locator('[data-action=zone][data-zone=machines]').click();await p.locator('#arcadeSearch').fill('Beach Cleaners');await p.locator('.arcade-card[data-id=snow-shoveller]').click();for(let i=0;i<2;i++)await p.locator('[data-action=guide-next]').click();await p.locator('[data-action=play]').click();}
  await open();
  const f=p.frameLocator('#arcadeGameFrame');await p.locator('#arcadeGameDialog[data-ea-auto-started=true]').waitFor();await f.locator('#welcome').waitFor({state:'hidden'});const frame=p.frames().find(x=>x.url().includes('arcade-ranked-snow-shoveller'));assert.ok(frame);await frame.evaluate(()=>document.fonts.ready);await frame.waitForFunction(()=>document.documentElement.dataset.desertAssetsReady==='true');await p.waitForTimeout(400);

  await frame.evaluate(c=>{window.__auditSnow.drive(c);window.__auditSnow.renderNow()},golden.districts[0].trace.controls);
  await f.locator('#arcadeStageChoice:not([hidden])').waitFor();assert.equal(verified.length,1);assert.deepEqual(state,golden.districts[0].result.state);
  const expected=Math.floor(state.banked/150);assert.equal(Number(await f.locator('#stageChoiceScore').textContent()),expected);
  assert.equal(Number(await f.locator('#stageChoiceTickets').textContent()),Math.floor(expected/10));
  const fit=await f.locator('#arcadeStageChoice').evaluate(el=>{const r=el.querySelector('.stage-choice-card').getBoundingClientRect(),a=el.querySelector('#stageChoiceContinue').getBoundingClientRect(),b=el.querySelector('#stageChoiceCashout').getBoundingClientRect();return {r:[r.left,r.right,r.top,r.bottom],w:innerWidth,h:innerHeight,a:[a.width,a.height],b:[b.width,b.height]}});assert.ok(fit.r[0]>=0&&fit.r[1]<=fit.w+1&&fit.r[2]>=0&&fit.r[3]<=fit.h+1&&fit.a[1]>=44&&fit.a[1]===fit.b[1]&&Math.abs(fit.a[0]-fit.b[0])<1,JSON.stringify(fit));
  const out=process.env.PROOF_DIR;fs.mkdirSync(out,{recursive:true});await p.screenshot({path:out+'/'+w+'-boundary.jpg',type:'jpeg',quality:94});
  const frozen=await frame.evaluate(()=>window.__auditSnow.get());await p.keyboard.press('Escape');await p.waitForTimeout(400);assert.ok(await f.locator('#arcadeStageChoice').isVisible());assert.equal((await frame.evaluate(()=>window.__auditSnow.get())).ticks,frozen.ticks);assert.equal(frozen.running,false);
  await p.getByRole('button',{name:'Exit Game',exact:true}).click();await p.locator('#arcadeGameDialog').waitFor({state:'hidden'});assert.equal(saved.checkpoint.boundary,true);assert.equal(saved.checkpoint.district,1);assert.equal(saved.checkpoint.ticks,0);
  for(let i=0;i<2&&await p.locator('[data-action=guide-next]').isEnabled();i++)await p.locator('[data-action=guide-next]').click();await p.locator('[data-action=play]').click();await p.locator('#arcadeGameDialog[data-ea-auto-started=true]').waitFor();await f.locator('#arcadeStageChoice:not([hidden])').waitFor();assert.equal(Number(await f.locator('#stageChoiceScore').textContent()),expected);
  if(process.env.BRANCH==='full'){
   for(let i=1;i<10;i++){await f.locator('#stageChoiceContinue').tap();assert.equal(await f.locator('#arcadeStageChoice').isVisible(),false);const f2=p.frames().find(x=>x.url().includes('arcade-ranked-snow-shoveller'));await f2.evaluate(c=>{window.__auditSnow.drive(c);window.__auditSnow.renderNow()},golden.districts[i].trace.controls);if(i<9){await f.locator('#arcadeStageChoice:not([hidden])').waitFor();assert.equal(verified.length,i+1);assert.deepEqual(state,golden.districts[i].result.state);assert.equal(Number(await f.locator('#stageChoiceScore').textContent()),Math.floor(state.banked/150));assert.equal(settled,0);await p.screenshot({path:out+'/'+w+'-district-'+(i+1)+'.jpg',type:'jpeg',quality:94});}else{await p.locator('#arcadeResultDone').waitFor();assert.equal(settled,1);assert.equal(verified.length,10);assert.deepEqual(state,golden.districts[i].result.state);assert.equal(wallet,27+98);assert.match(await p.locator('#arcadeGameResult').innerText(),/Game Complete!/i);await p.screenshot({path:out+'/'+w+'-game-complete.jpg',type:'jpeg',quality:94});}console.log('PASS actual district',w,i+1,state.banked);}
   console.log('PASS NATIVE ten districts, nine explicit Continue choices',w,986,98);
  }else if(process.env.BRANCH==='continue'){await f.locator('#stageChoiceContinue').tap();assert.equal(await f.locator('#arcadeStageChoice').isVisible(),false);const f2=p.frames().find(x=>x.url().includes('arcade-ranked-snow-shoveller'));await f2.evaluate(c=>{window.__auditSnow.drive(c);window.__auditSnow.renderNow()},golden.districts[1].trace.controls.slice(0,12*4));assert.equal((await f2.evaluate(()=>window.__auditSnow.get())).district,2);assert.equal((await f2.evaluate(()=>window.__auditSnow.get())).ticks,frozen.ticks+12);assert.equal(settled,0);await p.screenshot({path:out+'/'+w+'-continue.jpg',type:'jpeg',quality:94});console.log('PASS NATIVE Continue new beach',w,fit);}
  else{await f.locator('#stageChoiceCashout').tap();await p.locator('#arcadeResultDone').waitFor();assert.equal(settled,1);assert.equal(wallet,27+Math.floor(expected/10));await p.screenshot({path:out+'/'+w+'-cashout.jpg',type:'jpeg',quality:94});console.log('PASS NATIVE Cash Out',w,expected,Math.floor(expected/10),fit);}
  assert.deepEqual(errors,[]);await ctx.close();
 }
}finally{await browser.close()}
