// Browser transport/state test. Synthetic 2-hour input fixture is deliberately
// NOT presented as gameplay, a score, or a valid physics replay.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {chromium} from 'playwright';
const root=process.cwd(),host='https://advent2026.chipinworks.co.uk',doc=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8');
const games=JSON.parse(app.slice(app.indexOf('const games=')+12,app.indexOf(';\n\nconst conf='))),events=games.map((g,i)=>({day:i+1,game_key:g.key,is_published:true,higher_is_better:g.higher,opens_on:'2026-12-'+String(i+1).padStart(2,'0')}));
const owner='11111111-1111-4111-8111-111111111111',user={id:owner,email:'fixture@example.invalid',user_metadata:{display_name:'Fixture elf',elflympics_intro_completed_2026:true},app_metadata:{}},profile={id:owner,display_name:'Fixture elf',avatar_config:{hair:1,skin:3,outfit:14,hat:3}};
const policy={version:'score-v4',points_basis:'native',raw_score_step:3000,summary:'10 Points = 1 Ticket'};
const challenge={version:'knockdown-endurance-replay-v2',seed:1,tick_hz:60,rules:'round-ledger-v2',max_round_ticks:3600,max_round_bytes:4096};
const trace0={round:0,ticks:200,shots:[[500,-1000]],terminal:'cleared'},trace1={round:1,ticks:300,shots:[[200,-900]],terminal:'out-of-shots'};
const initial={next_round:0,score:0,objective:0,cleared_rounds:0,ticks:0};
const cleared={next_round:1,score:3000,objective:10,cleared_rounds:1,ticks:200};
const failed={...cleared,score:4500,objective:12,ticks:500};
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.txt':'text/plain','.json':'application/json','.mjs':'application/javascript'};
const child=`<!doctype html><meta name="viewport" content="width=device-width"><button id="clear">Synthetic clear</button><button id="loss">Synthetic loss</button><p id="state">waiting</p><p id="reply"></p><script>
const trace0=${JSON.stringify(trace0)},trace1=${JSON.stringify(trace1)};
addEventListener('message',e=>{if(e.source!==parent)return;const d=e.data;if(d.type==='elf-arcade-init'){document.querySelector('#state').textContent=d.challenge.version+':'+d.state.next_round;parent.postMessage({type:'elf-arcade-auto-started',game:'snowball-knockdown'},'*')}else if(d.type==='elf-arcade-knockdown-round-receipt'){document.querySelector('#reply').textContent=d.status+':'+d.round+':'+d.state.score;}else if(d.type==='elf-arcade-knockdown-round-error'){document.querySelector('#reply').textContent='retry:'+d.round;}});
const send=trace=>parent.postMessage({type:'elf-arcade-knockdown-round',game:'snowball-knockdown',trace},'*');document.querySelector('#clear').onclick=()=>send(trace0);document.querySelector('#loss').onclick=()=>send(trace1);parent.postMessage({type:'elf-arcade-ready',game:'snowball-knockdown'},'*');
</script>`;
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});
try{
 for(const scenario of ['network retry','reload pending','interrupted resume']){
  const ctx=await browser.newContext({viewport:{width:390,height:745},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'allow'});await ctx.addInitScript(({owner,user})=>{const D=Date,fixed=D.parse('2027-01-01T10:00:00Z');window.Date=class extends D{constructor(...args){super(...(args.length?args:[fixed]))}static now(){return fixed}};if(window!==top)return;localStorage.setItem('elflympics-session',JSON.stringify({access_token:'fixture-token',refresh_token:'fixture-refresh',expires_at:Date.now()/1000+3600,user}));for(const k of ['elflympics-release-announcement:winter-features-2026:','elflympics-intro-completed-2026:','elfington-finale-seen:2026:'])localStorage.setItem(k+owner,'1');},{owner,user});
  const p=await ctx.newPage();p.setDefaultTimeout(60000);const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept().catch(()=>{}));
  const attemptId='a0000000-0000-4000-8000-00000000000'+String(['network retry','reload pending','interrupted resume'].indexOf(scenario)+1);
  const receipt={attempt_id:attemptId,status:'finished',score:15,tickets_awarded:1,snowballs_awarded:0,tickets:28,personal_best:15,reward_policy:policy,interrupted:false};
  const interruption={...receipt,score:10,interrupted:true};
  let calls=0,settled=0,abandon=0,resumes=0,starts=0,wallet=27,round0Accepted=false;
  await p.route('**/*',async r=>{
   const u=new URL(r.request().url());if(u.origin!==host)return r.abort();
   const json=(x,status=200)=>r.fulfill({status,contentType:'application/json',body:JSON.stringify(x)});
   if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:doc});
   if(u.pathname==='/games/arcade-ranked-snowball-knockdown/index.html')return r.fulfill({contentType:'text/html',body:child});
   if(u.pathname==='/config.js')return r.fulfill({contentType:'application/javascript',body:'window.ELFLYMPICS_CONFIG='+JSON.stringify({environment:'live',expandedFeatures:true,isolated:false,supabaseUrl:host+'/mock',publishableKey:'fixture-key'})});
   if(u.pathname.startsWith('/mock/')){
    const k=u.pathname.slice(6);
    if(k==='functions/v1/arcade-verify-replay'){
     const input=r.request().postDataJSON();assert.equal(input.attempt_id,attemptId);calls++;
     if(input.trace.round===0){assert.deepEqual(input.trace,trace0);if(!round0Accepted){round0Accepted=true;if(scenario!=='interrupted resume')return r.abort('failed');}return json({status:'active',attempt_id:attemptId,ack_round:0,challenge,state:cleared});}
     assert.deepEqual(input.trace,trace1);assert.equal(settled,0);settled++;wallet=28;return json({status:'finished',attempt_id:attemptId,ack_round:1,challenge,state:failed,result:receipt});
    }
    if(k==='rest/v1/rpc/elf_arcade_resume'){resumes++;assert.equal(scenario,'interrupted resume');settled++;wallet=28;return json({attempt_id:attemptId,game_id:'snowball-knockdown',status:'finished',challenge,state:cleared,result:interruption});}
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
    if(k==='rest/v1/rpc/elf_arcade_catalog')return json({open:true,opens_at:'2027-01-01T00:00:00Z',server_now:'2027-01-01T10:00:00Z',games:[{id:'snowball-knockdown',label:'Snowball Knockdown',ranked:true,mode:'ranked',score_unit:'points',ranking:'desc',ticket_cap:null,reward_policy:policy}],ranked_period:{policy:'matched-week-v1',week_start:'2026-12-28'},daily_caps:{tickets:null,snowballs:10},wallet:{tickets:wallet,snowballs:12},pause_supported:true,pause_policy:{version:'ranked-pause-v1',max_cycles:3,max_total_ms:90000}});
    if(k==='rest/v1/rpc/elf_arcade_leaderboard')return json({game_id:'snowball-knockdown',week_start:'2026-12-28',rows:[],personal_best:null});
    if(k==='rest/v1/rpc/elf_arcade_start'){assert.equal(r.request().postDataJSON().p_game_id,'snowball-knockdown');starts++;return json({attempt_id:attemptId,game_id:'snowball-knockdown',challenge,state:initial,status:'active',mode:'ranked',server_now:'2027-01-01T10:00:00Z',reward_policy:policy})}
    if(k==='rest/v1/rpc/elf_arcade_abandon'){abandon++;return json({attempt_id:attemptId,status:'abandoned'})}
    return json([]);
   }
   const file=path.join(root,decodeURIComponent(u.pathname));if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.fulfill({status:404});
   return r.fulfill({contentType:mime[path.extname(file)]||'application/octet-stream',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(file)});
  });
  async function open(){await p.goto(host+'/',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForFunction(()=>document.querySelector('#accountButton')?.getAttribute('aria-label')==='Fixture elf');await p.locator('[data-nav=events]').first().click();await p.locator('[data-action=zone][data-zone=machines]').click();await p.locator('#arcadeSearch').fill('Snowball Knockdown');await p.locator('.arcade-card[data-id=snowball-knockdown]').click();await p.locator('[data-action=play]').click();}
  await open();let f=p.frameLocator('#arcadeGameFrame');await f.locator('#state').filter({hasText:challenge.version+':0'}).waitFor();await f.locator('#clear').click();await expectCall(()=>calls===1);
  if(scenario==='interrupted resume'){await f.locator('#reply').filter({hasText:'active:0:3000'}).waitFor();await open();await p.locator('#arcadeResultDone').waitFor();assert.match(await p.locator('#arcadeGameResult').innerText(),/Run interrupted/i);assert.equal(resumes,1);assert.equal(settled,1);}
  else{await f.locator('#reply').filter({hasText:'retry:0'}).waitFor();const pending=await p.evaluate(owner=>JSON.parse(localStorage.getItem('elfington-arcade-reservation-v1:'+owner)),owner);assert.deepEqual(pending.pendingRound,trace0);
   if(scenario==='reload pending'){await open();f=p.frameLocator('#arcadeGameFrame');await f.locator('#state').filter({hasText:challenge.version+':1'}).waitFor();}else{await f.locator('#clear').click();await f.locator('#reply').filter({hasText:'active:0:3000'}).waitFor();}
   assert.equal(calls,2);assert.equal(resumes,0);assert.equal(settled,0);assert.equal(await p.locator('#arcadeGameResult').isVisible(),false);await f.locator('#loss').click();await p.locator('#arcadeResultDone').waitFor();assert.match(await p.locator('#arcadeGameResult').innerText(),/1 Ticket earned/);assert.equal(calls,3);assert.equal(settled,1);
  }
  assert.equal(starts,1);assert.equal(abandon,0);assert.equal(await p.evaluate(owner=>localStorage.getItem('elfington-arcade-reservation-v1:'+owner),owner),null);assert.deepEqual(errors,[]);
  console.log('PASS synthetic Knockdown round transport',scenario,'same proof, resume boundary, banked result, one settlement');await ctx.close();
 }
}finally{await browser.close()}
async function expectCall(pred){const end=Date.now()+15000;while(!pred()&&Date.now()<end)await new Promise(r=>setTimeout(r,25));assert.ok(pred(),'expected replay request not received')}
