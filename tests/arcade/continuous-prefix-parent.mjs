// Browser transport/state test. Synthetic 2-hour input fixture is deliberately
// NOT presented as gameplay, a score, or a valid physics replay.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {chromium} from 'playwright';
const root=process.cwd(),host='https://advent2026.chipinworks.co.uk',doc=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8');
const games=JSON.parse(app.slice(app.indexOf('const games=')+12,app.indexOf(';\n\nconst conf='))),events=games.map((g,i)=>({day:i+1,game_key:g.key,is_published:true,higher_is_better:g.higher,opens_on:'2026-12-'+String(i+1).padStart(2,'0')}));
const owner='11111111-1111-4111-8111-111111111111',user={id:owner,email:'fixture@example.invalid',user_metadata:{display_name:'Fixture elf',elflympics_intro_completed_2026:true},app_metadata:{}},profile={id:owner,display_name:'Fixture elf',avatar_config:{hair:1,skin:3,outfit:14,hat:3}};
const variant=process.env.ARCADE_PREFIX_VARIANT||'tunnel';
const configs={tunnel:{game:'chimney-drop-in',label:'Tunnel Drop',version:'chimney-endurance-replay-v2',rules:'endurance-v2',rate:3000},parcel:{game:'present-stack',label:'Parcel Line',version:'stack-replay-v1',rules:'endurance-prefix-v3',rate:10},cookie:{game:'north-pole-pizzeria',label:'Cookie Creation',version:'cookie-co-replay-v1',rules:'endurance-prefix-v3',rate:10}};const cfg=configs[variant];assert.ok(cfg);const {game,label}=cfg;
const policy={version:'score-v4',points_basis:'native',raw_score_step:cfg.rate,summary:'10 Points = 1 Ticket'};
const challenge={version:cfg.version,seed:0,rules:cfg.rules,...(variant==='cookie'?{max_ms:7200000,max_bytes:1048576,prefix_bytes:1040384,max_orders:1200}:{tick_hz:60,max_ticks:432000,max_bytes:1048576})};
const trace=variant==='cookie'?{ticks:7200000,orders:[{expired:1000},{expired:2000},{expired:3000}]}:{ticks:432000,controls:'A'.repeat(variant==='parcel'?216000:864000)};
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.txt':'text/plain','.json':'application/json','.mjs':'application/javascript'};
const child=`<!doctype html><meta name="viewport" content="width=device-width"><button id="prefix">Send synthetic prefix</button><button id="crash">Synthetic terminal event</button><button id="tamper">Different final trace</button><p id="state">waiting</p><script>
let challenge;const trace=${variant==='cookie'?JSON.stringify(trace):`{ticks:432000,controls:'A'.repeat(${trace.controls.length})}`} ;
addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='elf-arcade-init'){challenge=e.data.challenge;document.querySelector('#state').textContent=challenge.version;parent.postMessage({type:'elf-arcade-auto-started',game:'${game}'},'*')}});
const send=(type,proof)=>parent.postMessage({type,game:'${game}',trace:proof},'*');
document.querySelector('#prefix').onclick=()=>send('elf-arcade-ranked-prefix',trace);
document.querySelector('#crash').onclick=()=>send('elf-arcade-replay',trace);
document.querySelector('#tamper').onclick=()=>send('elf-arcade-replay',(trace.controls?{ticks:trace.ticks,controls:'B'+trace.controls.slice(1)}:{...trace,orders:[{expired:1001},...trace.orders.slice(1)]}));
parent.postMessage({type:'elf-arcade-ready',game:'${game}'},'*');
</script>`;
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});
try{
 for(const scenario of ['delayed success','network interruption']){
  const ctx=await browser.newContext({viewport:{width:390,height:745},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'allow'});await ctx.addInitScript(({owner,user})=>{const D=Date,fixed=D.parse('2027-01-01T10:00:00Z');window.Date=class extends D{constructor(...args){super(...(args.length?args:[fixed]))}static now(){return fixed}};if(window!==top)return;localStorage.setItem('elflympics-session',JSON.stringify({access_token:'fixture-token',refresh_token:'fixture-refresh',expires_at:Date.now()/1000+3600,user}));for(const k of ['elflympics-release-announcement:winter-features-2026:','elflympics-intro-completed-2026:','elfington-finale-seen:2026:'])localStorage.setItem(k+owner,'1');},{owner,user});
  const p=await ctx.newPage();p.setDefaultTimeout(60000);const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept().catch(()=>{}));
  const attemptId=scenario==='delayed success'?'a0000000-0000-4000-8000-000000000001':'a0000000-0000-4000-8000-000000000002';
  const receipt={attempt_id:attemptId,status:'finished',score:1230,tickets_awarded:123,snowballs_awarded:0,tickets:150,personal_best:1230,reward_policy:policy,ranked_prefix:true,ranked_prefix_reason:'time'};
  let calls=0,settled=0,abandon=0,release;const gate=new Promise(r=>{release=r});let wallet=27;
  await p.route('**/*',async r=>{
   const u=new URL(r.request().url());if(u.origin!==host)return r.abort();
   const json=(x,status=200)=>r.fulfill({status,contentType:'application/json',body:JSON.stringify(x)});
   if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:doc});
   if(u.pathname==='/games/arcade-ranked-'+(variant==='cookie'?'cookie-co':game)+'/index.html')return r.fulfill({contentType:'text/html',body:child});
   if(u.pathname==='/config.js')return r.fulfill({contentType:'application/javascript',body:'window.ELFLYMPICS_CONFIG='+JSON.stringify({environment:'live',expandedFeatures:true,isolated:false,supabaseUrl:host+'/mock',publishableKey:'fixture-key'})});
   if(u.pathname.startsWith('/mock/')){
    const k=u.pathname.slice(6);
    if(k==='functions/v1/arcade-verify-replay'){
     const input=r.request().postDataJSON();assert.deepEqual(input,{attempt_id:attemptId,trace});calls++;
     if(calls===1){await gate;if(scenario==='network interruption')return r.abort('failed');}
     assert.equal(settled,0,'no second credit for same prefix');settled++;wallet=receipt.tickets;
     return json(receipt);
    }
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
    if(k==='rest/v1/rpc/elf_arcade_catalog')return json({open:true,opens_at:'2027-01-01T00:00:00Z',server_now:'2027-01-01T10:00:00Z',games:[{id:game,label,ranked:true,mode:'ranked',score_unit:'points',ranking:'desc',ticket_cap:null,reward_policy:policy}],ranked_period:{policy:'matched-week-v1',week_start:'2026-12-28'},daily_caps:{tickets:null,snowballs:10},wallet:{tickets:wallet,snowballs:12},pause_supported:true,pause_policy:{version:'ranked-pause-v1',max_cycles:3,max_total_ms:90000}});
    if(k==='rest/v1/rpc/elf_arcade_leaderboard')return json({game_id:game,week_start:'2026-12-28',rows:[],personal_best:null});
    if(k==='rest/v1/rpc/elf_arcade_start'){assert.equal(r.request().postDataJSON().p_game_id,game);return json({attempt_id:attemptId,game_id:game,challenge,status:'active',mode:'ranked',server_now:'2027-01-01T10:00:00Z',reward_policy:policy})}
    if(k==='rest/v1/rpc/elf_arcade_abandon'){abandon++;return json({attempt_id:attemptId,status:'abandoned'})}
    return json([]);
   }
   const file=path.join(root,decodeURIComponent(u.pathname));if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.fulfill({status:404});
   return r.fulfill({contentType:mime[path.extname(file)]||'application/octet-stream',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(file)});
  });
  await p.goto(host+'/',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForFunction(()=>document.querySelector('#accountButton')?.getAttribute('aria-label')==='Fixture elf');await p.locator('[data-nav=events]').first().click();await p.locator('[data-action=zone][data-zone=machines]').click();await p.locator('#arcadeSearch').fill(label);await p.locator('.arcade-card[data-id='+game+']').click();await p.locator('[data-action=play]').click();
  const f=p.frameLocator('#arcadeGameFrame'),frame=p.locator('#arcadeGameFrame'),result=p.locator('#arcadeGameResult');
  await f.locator('#state').filter({hasText:challenge.version}).waitFor();
  const noResult=async()=>{assert.equal(await frame.isVisible(),true);assert.equal(await result.isVisible(),false);assert.equal(await result.locator('#arcadeResultDone').count(),0);};
  await f.locator('#prefix').click();await expectCall(()=>calls===1);await noResult();
  await f.locator('#tamper').click();await p.waitForTimeout(150);await noResult();assert.equal(calls,1);
  await f.locator('#prefix').click();await p.waitForTimeout(150);assert.equal(calls,1);
  const pending=await p.evaluate(owner=>JSON.parse(localStorage.getItem('elfington-arcade-reservation-v1:'+owner)),owner);
  assert.deepEqual(pending.pending,{version:challenge.version,trace});
  if(scenario==='delayed success'){release();await expectCall(()=>settled===1);await p.waitForTimeout(250);await noResult();assert.equal(calls,1);await f.locator('#crash').click();}
  else{release();await p.waitForTimeout(300);await noResult();assert.equal(calls,1);await f.locator('#crash').click();}
  await p.locator('#arcadeResultDone').waitFor();const copy=await result.innerText();
  assert.match(copy,/Well played!/i);assert.match(copy,/first 2 hours/);assert.match(copy,/123 Tickets earned/);assert.equal(await result.locator('.arcade-result-score').innerText(),'1,230');assert.equal(settled,1);assert.equal(calls,scenario==='delayed success'?1:2);assert.equal(abandon,0);
  assert.equal(await p.evaluate(owner=>localStorage.getItem('elfington-arcade-reservation-v1:'+owner),owner),null);assert.deepEqual(errors,[]);
  console.log('PASS synthetic '+label+' packed prefix',scenario,'same prefix retained; live frame until terminal event; one settlement; ranked prefix receipt');await ctx.close();
 }
}finally{await browser.close()}
async function expectCall(pred){const end=Date.now()+15000;while(!pred()&&Date.now()<end)await new Promise(r=>setTimeout(r,25));assert.ok(pred(),'expected replay request not received')}
