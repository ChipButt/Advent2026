// Actual native pointer input with full parent shell; fixture RPC uses the unchanged real physics verifier.
// The corresponding SQL test independently exercises the real Edge and durable ledger.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.cwd(),host='https://advent2026.chipinworks.co.uk',doc=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8');
const games=JSON.parse(app.slice(app.indexOf('const games=')+12,app.indexOf(';\n\nconst conf='))),events=games.map((g,i)=>({day:i+1,game_key:g.key,is_published:true,higher_is_better:g.higher,opens_on:'2026-12-'+String(i+1).padStart(2,'0')}));
const owner='11111111-1111-4111-8111-111111111111',user={id:owner,email:'fixture@example.invalid',user_metadata:{display_name:'Fixture elf',elflympics_intro_completed_2026:true},app_metadata:{}},profile={id:owner,display_name:'Fixture elf',avatar_config:{hair:1,skin:3,outfit:14,hat:3}};
const policy={mode:'score',score_step:10,version:'score-v4',points_basis:'native',raw_score_step:10,summary:'1 Snowball per 10 points.'};
// A synthetic 36-tile valid board: match pairs from the top level, then
// outside-to-inside on each base row.
const tiles=[];for(let y=0;y<5;y++)for(let x=0;x<6;x++)tiles.push({id:tiles.length,x,y,z:0});
for(let y=0;y<3;y++)for(let x=0;x<2;x++)tiles.push({id:tiles.length,x:x+2.5,y:y+1.5,z:1});
let remaining=tiles.slice(),trace=[];const free=(t,a)=>!a.some(q=>q.z>t.z&&Math.abs(q.x-t.x)<1-1e-7&&Math.abs(q.y-t.y)<1-1e-7)&&(!a.some(q=>q.z===t.z&&q.x<t.x&&t.x-q.x<=1+1e-7&&Math.abs(q.y-t.y)<1-1e-7)||!a.some(q=>q.z===t.z&&q.x>t.x&&q.x-t.x<=1+1e-7&&Math.abs(q.y-t.y)<1-1e-7));
while(remaining.length){const [a,b]=remaining.filter(t=>free(t,remaining));assert(a&&b);a.face=b.face=trace.length;trace.push([a.id,b.id]);remaining=remaining.filter(t=>t!==a&&t!==b);}
const challenge={version:1,level:0,cols:6,rows:5,tiles,mahjong_rules:'matching-choice-v3'};
const initial={};
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.txt':'text/plain','.json':'application/json','.mjs':'application/javascript'};
const browser=await (process.env.WEBKIT?webkit:chromium).launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--mute-audio','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});
try{
 const ctx=await browser.newContext({viewport:{width:Number(process.env.WIDTH||390),height:Number(process.env.HEIGHT||844)},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});await ctx.addInitScript(({owner,user})=>{const D=Date,fixed=D.parse('2027-01-01T10:00:00Z');window.Date=class extends D{constructor(...args){super(...(args.length?args:[fixed]))}static now(){return fixed}};if(window!==top)return;localStorage.setItem('elflympics-session',JSON.stringify({access_token:'fixture-token',refresh_token:'fixture-refresh',expires_at:Date.now()/1000+3600,user}));for(const k of ['elflympics-release-announcement:winter-features-2026:','elflympics-intro-completed-2026:','elfington-finale-seen:2026:','elfington-january-welcome-2027:','elfington-special-edition-v1:','elflympics-post-update-tour:village-expansion-2026-12-15:'])localStorage.setItem(k+owner,'1');},{owner,user});
 await ctx.addInitScript(()=>{if(window===top){window.msgs=[];addEventListener('message',e=>{if(e.data?.type?.includes('arcade'))window.msgs.push(e.data);});}});const p=await ctx.newPage();await p.addInitScript(()=>{for(const k of ['AudioContext','webkitAudioContext'])Object.defineProperty(window,k,{value:undefined,configurable:false,writable:false});Object.defineProperty(HTMLMediaElement.prototype,'play',{value:()=>Promise.resolve(),configurable:false});});p.on('console',m=>{if(m.type()==='error')console.log('browser',m.text())});p.setDefaultTimeout(30000);const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept().catch(()=>{}));
 const attemptId='a0000000-0000-4000-8000-000000000001',requestId='a0000000-0000-4000-8000-000000000002';
 let state=initial,revision=1,wallet=27,starts=0,settled=0,finishCalls=0,abandonCalls=0;
 let saved={attempt_id:attemptId,request_id:requestId,game_id:'mahjong',status:'active',revision,checkpoint:{version:1,trace,selected:-1,elapsed_ms:42000},parked:true,end_requested:false};
 const result={attempt_id:attemptId,status:'finished',score:90,tickets_awarded:0,snowballs_awarded:9,tickets:wallet,snowballs:21,personal_best:90,reward_policy:policy};
 const failBudget=process.env.TEST_MODE==='new'?0:process.env.TEST_MODE==='leave'?3:2;
 await p.route('**/*',async r=>{
   const u=new URL(r.request().url());if(u.origin!==host)return r.abort();const json=(x,status=200)=>r.fulfill({status,contentType:'application/json',body:JSON.stringify(x)});
   if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:doc});
   if(u.pathname==='/config.js')return r.fulfill({contentType:'application/javascript',body:'window.ELFLYMPICS_CONFIG='+JSON.stringify({environment:'live',expandedFeatures:true,isolated:false,supabaseUrl:host+'/mock',publishableKey:'fixture-key'})});
   if(u.pathname.startsWith('/mock/')){
    const k=u.pathname.slice(6),input=r.request().method() === "POST"?r.request().postDataJSON():null;
    if(k.includes('elf_arcade')||k.includes('arcade-verify'))console.log('RPC',k,input?.p_park,input?.p_end,input?.cashout,input?.p_checkpoint?.trace?.ticks);
    if(k==='rest/v1/rpc/elf_arcade_finish'){
      assert.equal(input.p_attempt_id,attemptId);assert.deepEqual(input.p_trace,trace);finishCalls++;
      if(finishCalls<=failBudget)return json({message:'canceling statement due to statement timeout',code:'57014'},500);
      if(!settled){settled++;saved.status='finished';}return json(result);
    }
    if(k==='rest/v1/rpc/elf_arcade_abandon'){abandonCalls++;throw Error('Completed board should not be abandoned');}
    if(k==='rest/v1/rpc/elf_arcade_run_open'){return json({attempt_id:attemptId,status:'active',revision,checkpoint:saved?.checkpoint??null,state,parked:false,server_now:'2027-01-01T10:00:00Z'});}
    if(k==='rest/v1/rpc/elf_arcade_run_save'){assert.equal(input.p_revision,revision);revision++;saved={...saved,attempt_id:attemptId,status:'active',revision,checkpoint:input.p_checkpoint??saved?.checkpoint,parked:input.p_park,end_requested:input.p_end};return json(saved);}
    if(k==='rest/v1/rpc/elf_arcade_run_ack')return json(true);
    if(k==='rest/v1/rpc/elf_arcade_saved_run')return json(saved?.parked?saved:null);
    if(k==='rest/v1/rpc/elf_arcade_resume')return json({attempt_id:attemptId,game_id:'mahjong',challenge,state,status:settled?'finished':'active',reward_kind:'snowball',result:settled?result:null,reward_policy:policy});
    if(k==='auth/v1/user')return json(user);
    if(k==='functions/v1/family-clubhouse')return json({family:false});
    if(k==='rest/v1/profiles')return json([profile]);if(k==='rest/v1/events')return json(events);
    if(k==='rest/v1/overall_standings')return json([{player_id:owner,display_name:'Fixture elf',events_finished:24,position:1,total_points:250,avatar_config:profile.avatar_config}]);
    if(k==='rest/v1/rpc/elf_my_moderation')return json({status:'active',messages:[]});
    if(k==='rest/v1/rpc/elf_winter_sync')return json({enabled:true,balance:wallet,metrics:{},earned:[],incoming:[],hits:{}});
    if(k==='rest/v1/rpc/elf_snowball_supply')return json({tickets:wallet,snowballs:12,separate:true});
    if(k==='rest/v1/rpc/elf_village_directory')return json({owner,players:[{id:owner,name:'Fixture elf',avatar:profile.avatar_config,cottage:{},companion:null}],store:{balance:wallet,adopted:[],looks:{}}});
    if(k==='rest/v1/rpc/elf_village_shop')return json({balance:wallet,inventory:{},avatar:profile.avatar_config});
    if(k==='rest/v1/rpc/elf_arcade_catalog')return json({open:true,opens_at:'2027-01-01T00:00:00Z',server_now:'2027-01-01T10:00:00Z',games:[{id:'mahjong',label:'Mahjong Solitaire',ranked:true,mode:'ranked',score_unit:'points',ranking:'desc',ticket_cap:null,reward_policy:policy}],ranked_period:{policy:'matched-week-v1',week_start:'2026-12-28'},daily_caps:{tickets:null,snowballs:10},wallet:{tickets:wallet,snowballs:12},pause_supported:true,pause_policy:{version:'ranked-pause-v1',max_cycles:3,max_total_ms:90000}});
    if(['rest/v1/rpc/elf_arcade_leaderboard','rest/v1/rpc/elf_arcade_level_leaderboard'].includes(k))return json({game_id:'mahjong',ranking_policy:'fixed-level-v1',level:input?.p_level||2,rows:[],personal_best:null});
    if(['rest/v1/rpc/elf_arcade_start','rest/v1/rpc/elf_arcade_start_level'].includes(k)){starts++;return json({attempt_id:attemptId,game_id:'mahjong',challenge,state,status:'active',mode:'ranked',server_now:'2027-01-01T10:00:00Z',reward_policy:policy});}
    return json([]);
   }
   let file=path.join(root,decodeURIComponent(u.pathname));if(!file.startsWith(root)||!fs.existsSync(file))return r.fulfill({status:404});if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');if(!fs.existsSync(file))return r.fulfill({status:404});
   return r.fulfill({contentType:mime[path.extname(file)]||'application/octet-stream',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(file)});
 });
 await p.goto(host+'/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#accountButton')?.getAttribute('aria-label')==='Fixture elf');await p.locator('[data-nav=events]').first().click();
 await p.locator('[data-action=zone][data-zone=table]').click();await p.locator('#arcadeSearch').fill('Mahjong');await p.locator('.arcade-card[data-id=mahjong]').click();
 await p.locator('[data-action=play]').click();await p.locator('[data-saved-choice='+ (process.env.TEST_MODE==='new'?'new':'resume') +']').click();
 if(process.env.TEST_MODE==='leave'){
   await p.locator('#arcadeResultRetry').waitFor();assert.equal(finishCalls,3);assert.equal(settled,0);
   assert.match(await p.locator('#arcadeGameResult').innerText(),/Your result is saved/);
   await p.locator('#arcadeGameClose').click();await p.locator('#arcadeConfirmAccept').click();
   await p.locator('#arcadeGameDialog').waitFor({state:'hidden'});assert.equal(abandonCalls,0);await p.locator('[data-action=play]').click();
 }
 await p.locator('#arcadeResultDone').waitFor({timeout:20000});assert.equal(settled,1);assert.equal(abandonCalls,0);assert.equal(finishCalls,failBudget+1);assert.match(await p.locator('#arcadeGameResult').innerText(),/9 snowballs earned/);
 assert.deepEqual(errors,[]);console.log('PASS',process.env.TEST_MODE||'retry','completed saved proof recovered exactly once',finishCalls,'requests');await ctx.close();
}finally{await browser.close();}
