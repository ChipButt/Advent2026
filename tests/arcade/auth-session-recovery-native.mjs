// Browser-native account hardening regression. Synthetic credentials only;
// every network request is intercepted, with no real auth or player writes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.cwd(),host='https://advent2026.chipinworks.co.uk',A='11111111-1111-4111-8111-111111111111',email='fixture-recovery@example.invalid',wrongEmail='stale-other@example.invalid',clock='2027-01-01T22:30:00Z',now=Date.parse(clock)/1000;
const user={id:A,email,created_at:'2026-12-01T00:00:00Z',user_metadata:{display_name:'Fixture elf',elflympics_intro_completed_2026:true,elfington_intro_completed_newcomer:true},app_metadata:{}};
const profile={id:A,display_name:'Fixture elf',avatar_config:{skin:3,hair:2,outfit:0,hat:0}};
const app=fs.readFileSync('app.js','utf8'),events=JSON.parse(app.slice(app.indexOf('const games=')+12,app.indexOf(';\n\nconst conf='))).map((g,i)=>({day:i+1,game_key:g.key,is_published:true,opens_on:'2026-12-'+String(i+1).padStart(2,'0'),higher_is_better:g.higher}));
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.json':'application/json','.webmanifest':'application/manifest+json'};
let currentPassword='SyntheticOriginal2027',serial=0,userFailure=0,familyFailure=0,refreshFailure=0,refreshTemporaryFailure=0,loginFailure=0,wellnessSteps=[],wellnessStarts=0,validRecovery=new Set(['fixture-recovery-1','fixture-recovery-2']),tokens=new Set(['fixture-initial-token','fixture-initial-refresh']),refreshCalls=0,logoutCalls=0,putCalls=0,passwordCalls=[];
const session=(expiry=now+3600)=>{const a='fixture-at-'+(++serial),r='fixture-rt-'+serial;tokens.add(a);tokens.add(r);return {access_token:a,refresh_token:r,expires_at:expiry,expires_in:3600,user};};
const initial={access_token:'fixture-initial-token',refresh_token:'fixture-initial-refresh',expires_at:now+3600,user};
const browser=await (process.env.ENGINE==='webkit'?webkit:chromium).launch({headless:true,...(process.env.ENGINE==='webkit'?{}:{executablePath:process.env.CHROMIUM,args:['--mute-audio','--no-sandbox']})});
const errors=[];
async function makePage({remember=null,installed=false,staleDraft=false}={}){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
 await context.addInitScript(({A,clock,installed,remember,staleDraft,wrongEmail})=>{
  const D=Date,base=D.parse(clock);let offset=0;window.Date=class extends D{constructor(...args){super(...(args.length?args:[base+offset]))}static now(){return base+offset}};window.advanceFixtureTime=ms=>offset+=ms;
  for(const C of [window.AudioContext,window.webkitAudioContext])if(C)C.prototype.resume=function(){return Promise.resolve()};
  if(window.HTMLMediaElement)HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()};
  if(window!==top)return;Object.defineProperty(navigator,'standalone',{configurable:true,value:installed});
  localStorage.setItem('elflympics-welcome-seen-2026','1');for(const k of ['elflympics-release-announcement:winter-features-2026:','elfington-january-welcome-2027:','elfington-special-edition-v1:','elflympics-post-update-tour:village-expansion-2026-12-15:'])localStorage.setItem(k+A,'1');localStorage.setItem('elflympics-final-ceremony-v1:'+A,'complete');
  if(remember&&!localStorage.getItem('elflympics-session'))localStorage.setItem('elflympics-session',JSON.stringify(remember));
  if(staleDraft)sessionStorage.setItem('elflympics-auth-draft-v3',JSON.stringify({mode:'register',email:wrongEmail,name:'Wrong elf',status:'',error:false}));
 },{A,clock,remember,installed,staleDraft,wrongEmail});
 const p=await context.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(String(e)));
 await p.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url());if(u.origin!==host)return r.abort();
  const json=(x,status=200)=>r.fulfill({status,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(x)});
  if(u.pathname==='/app.js')return r.fulfill({contentType:'application/javascript',body:app.replace(/\}\)\(\);\s*$/,'window.fixtureAuth={ensureSession,pending:()=>familyAuthPending};})();')});
  if(u.pathname==='/config.js')return r.fulfill({contentType:'application/javascript',body:'window.ELFLYMPICS_CONFIG='+JSON.stringify({environment:'live',expandedFeatures:true,supabaseUrl:host+'/mock',publishableKey:'fixture-key'})});
  if(u.pathname.startsWith('/mock/')){
   const k=u.pathname.slice(6),q=req.method()==='GET'?{}:req.postDataJSON()||{},token=req.headers().authorization?.replace(/^Bearer /,'');
   if(k==='auth/v1/token'){
    if(u.searchParams.get('grant_type')==='refresh_token'){refreshCalls++;await new Promise(r=>setTimeout(r,180));if(refreshTemporaryFailure-->0)return json({msg:'Temporary unavailable'},503);if(refreshFailure-->0||!tokens.has(q.refresh_token))return json({error_code:'refresh_token_not_found',msg:'Invalid refresh token'},401);return json(session(now+12000));}
    passwordCalls.push({email:q.email,password:q.password});if(loginFailure-->0)return json({msg:'Temporary unavailable'},503);
    if(q.email!==email||q.password!==currentPassword)return json({error_code:'invalid_credentials',msg:'Invalid login credentials'},400);
    return json(session());
   }
   if(k==='auth/v1/user'){if(userFailure-->0)return json({msg:'Temporary unavailable'},503);if(!tokens.has(token)&&!validRecovery.has(token))return json({msg:'Session expired'},401);
    if(req.method()==='PUT'&&q.password){assert(validRecovery.has(token));putCalls++;currentPassword=q.password;validRecovery.delete(token);}return json(user);
   }
   if(k==='auth/v1/logout'){logoutCalls++;return r.fulfill({status:204,body:''});}
   if(k==='functions/v1/family-clubhouse'){assert.equal(q.action,'open');if(familyFailure-->0)return json({error:'Transient family lookup'},503);return json({family:false});}
   if(k==='rest/v1/profiles')return json([profile]);
   if(k==='rest/v1/events')return json(events);
   if(k==='rest/v1/overall_standings')return json([]);
   if(k==='rest/v1/rpc/elf_my_moderation')return json({status:'active',messages:[]});
   if(k==='rest/v1/rpc/elf_winter_sync')return json({enabled:true,balance:100,metrics:{},earned:[],incoming:[],hits:{}});
   if(k==='rest/v1/rpc/elf_snowball_supply')return json({tickets:100,snowballs:12,separate:true});
   if(k==='rest/v1/rpc/elf_village_directory')return json({owner:A,players:[{id:A,name:'Fixture elf',avatar:profile.avatar_config,cottage:{},companion:null}],store:{balance:100,adopted:[],looks:{}}});
   if(k==='rest/v1/rpc/elf_village_shop')return json({balance:100,inventory:{},avatar:profile.avatar_config});
   if(k==='rest/v1/rpc/elf_arcade_catalog')return json({open:true,games:[]});
   if(k==='rest/v1/rpc/elf_resolutions_state')return json({enabled:true,server_now:clock,season:'2027-01',uk_day:'2027-01-01',active_count:0,selection:['gym-stamina'],progress:[{key:'gym-stamina',completed_today:false,target:1,current:0}],definitions:[{key:'gym-stamina',title:'Improve stamina',target:1}],choose_exactly:5});
   if(k==='rest/v1/rpc/elf_wellness_start'){assert.equal(q.p_activity,'run');assert.ok(tokens.has(token));wellnessStarts++;return json({accepted:true,session_id:'44444444-4444-4444-8444-444444444444'});}
   if(k==='rest/v1/rpc/elf_wellness_step'){assert.ok(tokens.has(token));assert.equal(q.p_session_id,'44444444-4444-4444-8444-444444444444');wellnessSteps.push({token,seq:q.p_seq,op:q.p_op,events:q.p_events});return json({accepted:true,complete:false,count:wellnessSteps.reduce((n,x)=>n+x.events.length,0),active_ms:2500*wellnessSteps.length});}

   return json([]);
  }
  let file=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(file===root)file=path.join(root,'index.html');if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return r.fulfill({status:404,body:''});if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');if(!fs.existsSync(file))return r.fulfill({status:404,body:''});return r.fulfill({contentType:mime[path.extname(file)]||'application/octet-stream',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(file)});
 });
 return {p,context};
}
const findSession=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('elflympics-session')||'null'));
const expectPrivate=async p=>{const stored=await p.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));for(const s of ['SyntheticOriginal2027','SyntheticRecovered2027','SyntheticFallback2027'])assert(!stored.includes(s),'plaintext password persisted');};
const expectSignedIn=async p=>{await p.waitForFunction(()=>JSON.parse(localStorage.getItem('elflympics-session')||'null')?.user?.id==='11111111-1111-4111-8111-111111111111'&&document.querySelector('#accountButton')?.getAttribute('aria-label')==='Fixture elf'&&!window.fixtureAuth.pending());};
const resetFields=async(p,pw)=>{await p.locator('#recoveryForm [name=new_password]').fill(pw);await p.locator('#recoveryForm [name=confirm_password]').fill(pw);};
const enter=async(p,pw)=>{await p.locator('#authForm [name=email]').fill(email);await p.locator('#authForm [name=password]').fill(pw);await p.locator('#authSubmit').tap();};
try{
 // Initial boot user lookup failure then family classification failure. Neither
 // is a revocation: both retain remembered credentials, without exposing gameplay.
 userFailure=1;familyFailure=1;
 let {p,context}=await makePage({remember:initial,installed:true});
 await p.goto(host+'/',{waitUntil:'domcontentloaded'});await p.locator('#accountReconnectDialog[open]').waitFor();assert.equal((await findSession(p)).user.id,A);assert.equal(logoutCalls,0);assert.equal(await p.evaluate(()=>window.fixtureAuth.pending()),true);await p.locator('#accountReconnectRetry').tap();await p.locator('#accountReconnectDialog[open]').waitFor();await p.locator('#accountReconnectRetry').waitFor();await p.waitForFunction(()=>!document.querySelector('#accountReconnectRetry').disabled);assert.equal((await findSession(p)).user.id,A);assert.equal(logoutCalls,0);
 await p.locator('#accountReconnectRetry').tap();await expectSignedIn(p);await p.locator('#accountReconnectDialog').waitFor({state:'hidden'});
 // Concurrent callers execute one refresh and preserve exact owner.
 await p.evaluate(()=>advanceFixtureTime(3550000));const beforeRefresh=refreshCalls;await p.evaluate(()=>Promise.all(Array.from({length:4},()=>window.fixtureAuth.ensureSession())));assert.equal(refreshCalls-beforeRefresh,1);const renewed=await findSession(p);assert.notEqual(renewed.refresh_token,initial.refresh_token);assert.equal(renewed.user.id,A);
 // Another same-origin tab refreshed while this tab still held an old token.
 // Simulate its storage event and a definitive rejection of our stale token.
 await p.evaluate(()=>advanceFixtureTime(9000000));const newer=session(now+18000);await p.evaluate(s=>localStorage.setItem('elflympics-session',JSON.stringify(s)),newer);refreshFailure=1;
 await p.evaluate(()=>window.fixtureAuth.ensureSession());assert.equal((await findSession(p)).refresh_token,newer.refresh_token);
 await p.locator('[data-nav=profile]').first().tap();await p.locator('#signOut').tap();await p.locator('#accountSignOutDialog[open]').waitFor();await p.locator('#accountSignOutCancel').tap();assert.equal(logoutCalls,0);assert.equal((await findSession(p)).user.id,A);
 // Non-family switch must also cancel without logging out or showing auth.
 await p.locator('[data-family-login]').tap();await p.locator('#accountSignOutTitle').filter({hasText:'Switch accounts?'}).waitFor();await p.locator('#accountSignOutCancel').tap();assert.equal(logoutCalls,0);assert.equal(await p.locator('#authDialog[open]').count(),0);
 await p.locator('#signOut').tap();await p.locator('#accountSignOutAccept').tap();await p.locator('#profileSignIn').waitFor();await p.waitForFunction(()=>!localStorage.getItem('elflympics-session'));await p.waitForTimeout(150);assert.equal(logoutCalls,1);await p.locator('#profileSignIn').tap();assert.match(await p.locator('#authTitle').innerText(),/Welcome back|Sign in/);await expectPrivate(p);await context.close();
 console.log('PASS remembered session survives user and family transient failures; single refresh for concurrent calls; signout and switch confirmation cancel safely.');
 // Separate browser context, a stale registration draft for another email,
 // a consumed recovery URL, exact reset and automatic normal password login.
 ({p,context}=await makePage({staleDraft:true}));
 await p.goto(host+'/#type=recovery&access_token=fixture-recovery-1&refresh_token=fixture-recovery-refresh&expires_in=3600',{waitUntil:'domcontentloaded'});await p.locator('#recoveryIdentity').filter({hasText:email}).waitFor();assert.equal(await p.evaluate(()=>location.hash),'');assert.equal(await findSession(p),null);
 await resetFields(p,'SyntheticRecovered2027');await p.locator('#recoveryForm [name=confirm_password]').fill('WrongConfirm');await p.locator('#recoverySubmit').tap();assert.match(await p.locator('#recoveryStatus').innerText(),/Passwords do not match/);assert.equal(putCalls,0);
 await p.locator('#recoveryForm [name=confirm_password]').fill('SyntheticRecovered2027');await p.locator('#recoverySubmit').tap();await p.locator('#recoverySuccessDialog[open]').waitFor();await expectSignedIn(p);assert.equal(putCalls,1);assert.deepEqual(passwordCalls.at(-1),{email,password:'SyntheticRecovered2027'});assert.match(await p.locator('#recoverySuccessDialog').innerText(),/Home Screen/);assert.match(await p.locator('#recoverySuccessDialog').innerText(),/does not transfer/);if(process.env.AUTH_SCREENSHOT)await p.screenshot({path:process.env.AUTH_SCREENSHOT});await expectPrivate(p);await context.close();
 // Installed PWA starts in separate storage; no claimed transfer. Old password
 // fails clearly, new password signs in, exact account remains selected.
 refreshFailure=1;({p,context}=await makePage({installed:true,remember:{...initial,expires_at:now-20}}));await p.goto(host+'/',{waitUntil:'domcontentloaded'});await p.locator('#authStatus').filter({hasText:'Your sign-in expired'}).waitFor();assert.equal(await findSession(p),null);assert.equal(await p.locator('#authForm [name=email]').inputValue(),email);
 await enter(p,'SyntheticOriginal2027');await p.locator('#authStatus').filter({hasText:'Email or password not recognised'}).waitFor();assert.equal(await p.locator('#authForm [name=email]').inputValue(),email);assert.equal(await p.locator('#authForm [name=password]').inputValue(),'');assert.equal(await findSession(p),null);await enter(p,'SyntheticRecovered2027');await expectSignedIn(p);await expectPrivate(p);await context.close();
 console.log('PASS separate browser recovery then independent installed app sign-in, exact email/password and no plaintext storage.');
 // Spent link cannot update or send a new signup; return to normal login.
 ({p,context}=await makePage());await p.goto(host+'/#type=recovery&access_token=fixture-recovery-1&refresh_token=spent&expires_in=3600',{waitUntil:'domcontentloaded'});await p.locator('#recoveryIdentity').filter({hasText:'expired or already been used'}).waitFor();assert.equal(await p.locator('#recoverySubmit').isDisabled(),true);await p.locator('#recoveryCancel').tap();await p.locator('#authDialog[open]').waitFor();assert.equal(putCalls,1);await context.close();
 // Reset succeeded but temporary automatic sign-in failure: verified account
 // email locked in login form; never refill an old password or show signup.
 loginFailure=1;({p,context}=await makePage({staleDraft:true}));await p.goto(host+'/#type=recovery&access_token=fixture-recovery-2&refresh_token=fixture-recovery-refresh&expires_in=3600',{waitUntil:'domcontentloaded'});await p.locator('#recoveryIdentity').filter({hasText:email}).waitFor();await resetFields(p,'SyntheticFallback2027');await p.locator('#recoverySubmit').tap();await p.locator('#authStatus').filter({hasText:'sign-in was not confirmed'}).waitFor();assert.equal(await p.locator('#authForm [name=email]').inputValue(),email);assert.equal(await p.locator('#authForm [name=email]').getAttribute('readonly'),'');assert.equal(await p.locator('#authForm [name=password]').inputValue(),'');assert.equal(await findSession(p),null);assert.deepEqual(passwordCalls.at(-1),{email,password:'SyntheticFallback2027'});await p.locator('#authForm [name=password]').fill('SyntheticFallback2027');await p.locator('#authSubmit').tap();await expectSignedIn(p);assert.equal(putCalls,2);await expectPrivate(p);await context.close();
 console.log('PASS spent recovery link blocked; successful reset/unconfirmed login preserves verified email and explicit manual retry.');
 // Definitively revoked refresh is not treated as network failure.
 refreshFailure=1;({p,context}=await makePage({remember:{...initial,expires_at:now-20}}));await p.goto(host+'/',{waitUntil:'domcontentloaded'});await p.locator('#authStatus').filter({hasText:'Your sign-in expired'}).waitFor();assert.equal(await findSession(p),null);assert.equal(await p.locator('#authForm [name=email]').inputValue(),email);assert.equal(logoutCalls,1);await context.close();
 console.log('PASS invalid refresh session cleared only on confirmed rejection.');
 // Native parent + Village iframe start a real treadmill interaction. The
 // synthetic backend accepts only authenticated start/step calls; no rewards
 // or completion fabricated here. A transient refresh while the old access
 // token still has 50 seconds left does not clear or interrupt the workout.
 ({p,context}=await makePage({remember:initial,installed:true}));await p.goto(host+'/',{waitUntil:'domcontentloaded'});await expectSignedIn(p);
 await p.locator('[data-nav=wellness]').tap();const frame=p.frameLocator('iframe[src*="village-house"]').first();await frame.locator('[data-entry=gym]').tap();await frame.locator('[data-station-zone=run]').tap();const run=frame.locator('[data-station-tap=run]');await run.waitFor();const child=p.frames().find(f=>f.url().includes('village-house'));await child.waitForFunction(()=>window.WellnessEvidence?.activity()==='run');await run.tap();assert.equal(wellnessStarts,1);
 refreshTemporaryFailure=1;await p.evaluate(()=>advanceFixtureTime(3550000));const previousRefresh=refreshCalls;await run.tap();await p.waitForTimeout(3100);assert.ok(refreshCalls>previousRefresh);assert.ok(wellnessSteps.length>0);assert.equal(await child.evaluate(()=>window.WellnessEvidence.activity()),'run');assert.equal(await p.locator('#authDialog[open],#accountReconnectDialog[open]').count(),0);assert.equal((await findSession(p)).user.id,A);
 for(let i=0;i<5;i++){await run.tap();await p.waitForTimeout(650);}assert.ok(wellnessSteps.some(x=>x.token!==initial.access_token));assert.equal(wellnessStarts,1);assert.equal(await child.evaluate(()=>window.WellnessEvidence.activity()),'run');
 // Later a definitive revoked refresh prompts sign-in, not silent game failure.
 refreshFailure=1;await p.evaluate(()=>advanceFixtureTime(9000000));await p.locator('#authStatus').filter({hasText:'Your sign-in expired'}).waitFor({timeout:15000});assert.equal(await findSession(p),null);assert.equal(await p.locator('#authForm [name=email]').inputValue(),email);assert.equal(logoutCalls,1);await enter(p,'SyntheticFallback2027');await expectSignedIn(p);await expectPrivate(p);await context.close();
 console.log('PASS native treadmill active proof survives temporary refresh, accepts subsequent authenticated steps with new token, and confirmed revocation surfaces same-account sign-in.');

 assert.deepEqual(errors,[]);
}finally{await browser.close()}
