// Real browser journeys + checked-in production SQL in a disposable PGlite.
// Only authentication, event standings and unrelated app APIs are synthetic.
// No network requests can reach a real service.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
process.env.VILLAGE_CORE_REAL='1';
const {db,one,actor,A,B}=await import('../../proofs/january-resolutions/browser-db.mjs');
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.cwd(),host='https://advent2026.chipinworks.co.uk',width=Number(process.env.VILLAGE_PHONE_WIDTH||390),height=width===320?568:844;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--mute-audio','--no-sandbox']});
const doc=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8'),hub=fs.readFileSync('assets/elfington/arcade-hub.js','utf8');
const meta=JSON.parse(hub.slice(hub.indexOf('Object.freeze(')+14,hub.indexOf(');\nconst CATS'))),games=JSON.parse(app.slice(app.indexOf('const games=')+12,app.indexOf(';\n\nconst conf='))),events=games.map((g,i)=>({day:i+1,game_key:g.key,is_published:true,higher_is_better:g.higher,opens_on:'2026-12-'+String(i+1).padStart(2,'0')}));
const catalog=Object.entries(meta).map(([id,m])=>({id,label:m.label,ranked:false,mode:'practice',score_unit:'points',ranking:'desc',ticket_cap:null}));
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.txt':'text/plain','.json':'application/json','.glb':'model/gltf-binary'};
const names={[A]:'Fixture elf',[B]:'Fixture friend'},errors=[],rpcCalls=[],unhandled=[],failures=[];let failNext=new Set(),rpcChain=Promise.resolve();
const profiles=[A,B].map(id=>({id,display_name:names[id],avatar_config:null}));
const standings=profiles.map((p,i)=>({...p,player_id:p.id,position:i+1,total_points:250-i,events_finished:24}));
const allFns=()=>db.query("select p.proname name,p.proargnames names,ARRAY(select format_type(x,null) from unnest(p.proargtypes::oid[]) x) types,p.pronargdefaults defaults from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'elf_%'");
let defs=[];
const rpc=async(owner,name,body={})=>{
 const keys=Object.keys(body);
 const f=defs.find(x=>x.name===name&&keys.every(k=>(x.names||[]).includes(k))&&keys.length>=x.types.length-x.defaults);
 if(!f)return {found:false};
 const run=async()=>{await actor(owner);const values=keys.map(k=>{const t=f.types[f.names.indexOf(k)];return t==='jsonb'||t==='json'?JSON.stringify(body[k]):body[k]});const sql='select public.'+name+'('+keys.map((k,i)=>k+'=> $'+(i+1)+'::'+f.types[f.names.indexOf(k)]).join(',')+')';return {found:true,value:await one(sql,values)};};
 const work=rpcChain.then(run);rpcChain=work.catch(()=>{});return work;
};
const wallet=id=>one("select balance from elf_admin_private.snowball_wallets where player_id=$1",[id]);
const inv=(id,item)=>one("select coalesce((select quantity from elf_village_private.shop_inventory where player_id=$1 and item=$2),0)::int",[id,item]);
const design=id=>one("select coalesce((select design from elf_village_private.cottages where player_id=$1),'{}'::jsonb)",[id]);
const count=(table,where,args=[])=>one('select count(*)::int from '+table+' where '+where,args);
async function until(desc,f,limit=10000){const start=Date.now();let val;while(Date.now()-start<limit){val=await f();if(val)return val;await new Promise(r=>setTimeout(r,120));}throw Error('Timed out: '+desc+' last='+JSON.stringify(val));}
async function createClient(owner){
 const profile=profiles.find(p=>p.id===owner),user={id:owner,email:'fixture-'+owner.slice(-1)+'@example.invalid',user_metadata:{display_name:profile.display_name,elflympics_intro_completed_2026:true},app_metadata:{}};
 const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
 await ctx.addInitScript(({user,owner})=>{for(const C of [window.AudioContext,window.webkitAudioContext])if(C)C.prototype.resume=function(){return Promise.resolve()};if(window.HTMLMediaElement)HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()};const D=Date,fixed=D.parse('2027-01-01T10:00:00Z');window.Date=class extends D{constructor(...args){super(...(args.length?args:[fixed]))}static now(){return fixed}};if(window===top){localStorage.setItem('elflympics-session',JSON.stringify({access_token:'fixture-token-'+owner,refresh_token:'fixture-refresh',expires_at:Date.now()/1000+3600,user}));for(const k of ['elflympics-release-announcement:winter-features-2026:','elflympics-post-update-tour:village-expansion-2026-12-15:','elfington-january-welcome-2027:','elfington-special-edition-v1:'])localStorage.setItem(k+owner,'1');localStorage.setItem('elflympics-final-ceremony-v1:'+owner,'complete');}},{user,owner});
 const page=await ctx.newPage();page.on('pageerror',e=>{errors.push(String(e));console.log('APP ERROR',String(e))});page.on('dialog',async d=>{errors.push('Unexpected native dialog: '+d.message());await d.dismiss()});
 await page.route('**/*',async r=>{
  const u=new URL(r.request().url());
  if(u.origin==='https://cdn.jsdelivr.net'&&u.pathname.startsWith('/npm/three@')){const dir=process.env.THREE_MODULE_DIR||'/tmp/elfington-thermal-deps/node_modules/three',f=path.join(dir,u.pathname.replace(/^\/npm\/three@[^/]+\//,''));if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(f)});}
  if(u.origin!==host)return r.abort();
  const json=(obj,status=200)=>r.fulfill({contentType:'application/json',body:JSON.stringify(obj),status});
  if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:doc});
  if(u.pathname==='/config.js')return r.fulfill({contentType:'application/javascript',body:'window.ELFLYMPICS_CONFIG='+JSON.stringify({environment:'live',expandedFeatures:true,isolated:false,supabaseUrl:host+'/mock',publishableKey:'fixture-key'})});
  if(u.pathname.startsWith('/mock/')){
   const p=u.pathname.slice(6);
   if(p==='auth/v1/user')return json(user);
   if(p==='functions/v1/family-clubhouse')return json({family:false});
   if(p==='rest/v1/profiles')return json(u.searchParams.get('id')?[profile]:[profile]);
   if(p==='rest/v1/events')return json(events);
   if(p==='rest/v1/overall_standings')return json(standings);
   if(p==='rest/v1/rpc/elf_my_moderation')return json({status:'active',messages:[]});
   if(p==='rest/v1/rpc/elf_arcade_catalog')return json({open:true,opens_at:'2027-01-01T00:00:00Z',server_now:'2027-01-01T10:00:00Z',games:catalog,weekly:{game_id:'star-battle',week_start:'2027-01-01',reward_kind:'snowball'},wallet:{tickets:await wallet(owner),snowballs:12}});
   if(p.startsWith('rest/v1/rpc/')){
    const name=p.slice('rest/v1/rpc/'.length),body=r.request().postDataJSON()||{};rpcCalls.push({owner,name,body});
    // All core village/commerce/companion/snowball mutations & readbacks are
    // checked-in SQL. Missing unrelated app startup endpoints are logged.
    try{
     const v=await rpc(owner,name,body);if(v.found){if(failNext.has(name)){failNext.delete(name);console.log('DROPPED RESPONSE AFTER COMMIT',name,JSON.stringify(body));return json({message:'Connection interrupted after request'},503);}return json(v.value);}
     unhandled.push(name);return json([]);
    }catch(e){failures.push({name,message:e.message});console.log('RPC ERROR',name,e.message);return json({message:e.message,code:e.code||'P0001'},400);}
   }return json([]);
  }
  const f=path.join(root,decodeURIComponent(u.pathname));if(!f.startsWith(root)||!fs.existsSync(f))return r.fulfill({status:404});const file=fs.statSync(f).isDirectory()?path.join(f,'index.html'):f;if(!fs.existsSync(file))return r.fulfill({status:404});return r.fulfill({contentType:mime[path.extname(file)]||'application/octet-stream',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(file)});
 });
 await page.goto(host+'/');await page.waitForFunction(n=>document.querySelector('#accountButton')?.getAttribute('aria-label')===n,profile.display_name,{timeout:30000});
 const vf=page.frameLocator('#villageView iframe');await page.locator('[data-nav=home]').click();await vf.locator('#overview').waitFor({timeout:30000});
 return {ctx,page,vf,owner};
}
async function settleNotices(c){await c.page.bringToFront();await c.page.waitForTimeout(300);
 for(let i=0;i<4;i++){const notice=c.page.locator('dialog.village-gift-notice[open]');if(!await notice.count())break;const next=notice.getByRole('button',{name:'Tap to continue',exact:true});if(!await next.count())break;await next.click();await notice.waitFor({state:'hidden'});}}
async function ackIncoming(c,kind){
 await c.page.bringToFront();
 const query=kind==='gift'?"select count(*)::int from elf_village_private.player_gifts where recipient=$1 and announced_at is null and opened_at is null":"select count(*)::int from elf_village_private.gift_thanks t join elf_village_private.player_gifts g on g.id=t.gift_id where g.sender=$1 and t.announced_at is null and t.read_at is null";
 if(!await one(query,[c.owner]))return;
 const notice=c.page.locator('dialog.village-gift-notice[open]').filter({has:c.page.getByRole('button',{name:'Tap to continue',exact:true})});await notice.waitFor({timeout:30000});await notice.getByRole('button',{name:'Tap to continue',exact:true}).click();await notice.waitFor({state:'hidden'});await until('incoming '+kind+' acknowledged',async()=>!await one(query,[c.owner]),10000);
}
async function home(c){await settleNotices(c);await c.page.locator('[data-nav=home]').click();await c.vf.locator('#overview').waitFor();}
async function visit(c,target){await settleNotices(c);await c.page.locator('[data-nav=village]').click();await c.vf.locator('[data-destination=accommodation]').click();await c.vf.locator('.accommodation-tile').filter({hasText:names[target]}).click();await c.vf.locator('#overview').waitFor();assert.equal(await c.vf.locator('#cottageGiftButton').isVisible(),false);}
async function shopPage(c){await c.page.locator('[data-nav=village]').click();await c.vf.locator('[data-destination=shop][data-department=general]').click();await c.vf.locator('.shop-department[data-department=decorations]').click();await c.vf.locator('.retail-product').first().waitFor();}
async function receipt(c){const d=c.vf.locator('dialog.elf-purchase-receipt[open]');await d.waitFor();await d.locator('#elfPurchaseReceiptDone').click({timeout:20000});await d.waitFor({state:'hidden'});}
const bauble=c=>c.vf.locator('.retail-product').filter({hasText:'Classic Bauble'});
async function tree(c){
 await home(c);await c.vf.locator('#garden [data-zone=tree]').click();await c.vf.locator('#focusView[data-zone=tree]').waitFor();
 const swatch=c.vf.getByRole('button',{name:/Red Classic Bauble|Classic Bauble.*Red|red.*unused/i}).first();
 console.log('TREE SWATCHES',await c.vf.locator('.tree-colour').evaluateAll(es=>es.map(e=>e.getAttribute('aria-label'))));
 await swatch.waitFor();const unused=await swatch.getAttribute('aria-label'),total=await inv(A,'tree:red');
 await swatch.click();const svg=c.vf.locator('#world');const at=async(x,y)=>svg.evaluate((e,{x,y})=>{const p=new DOMPoint(x,y).matrixTransform(e.getScreenCTM());return {x:p.x,y:p.y};},{x,y});
 const first=await at(304,235),moved=await at(290,255);
 // Native mouse input on the SVG screen; pointer coordinates use the viewBox transform.
 const frame=c.page.frames().find(f=>f.url().includes('village-house')),frameEl=await frame.frameElement(),frameBox=await frameEl.boundingBox();const abs=p=>({x:p.x+frameBox.x,y:p.y+frameBox.y});
 await settleNotices(c);await c.page.locator('.award-unlock-overlay').waitFor({state:'hidden'});const add=abs(first);await c.page.mouse.click(add.x,add.y);
 await until('saved tree add',async()=>((await design(A)).decorations||[]).some(d=>d.key==='red'));
 assert.equal(await inv(A,'tree:red'),total,'placed stock remains owned');
 const placed=(await design(A)).decorations.find(d=>d.key==='red');console.log('TREE PLACED',placed,unused,await swatch.getAttribute('aria-label'));
 await home(c);await c.page.reload();await c.vf.locator('#overview').waitFor();await c.vf.locator('#garden [data-zone=tree]').click();await c.vf.locator('#focusView[data-zone=tree]').waitFor();
 assert.equal(await c.vf.locator('#treeDecorations [data-decoration]').count(),1);const decoration=c.vf.locator('#treeDecorations [data-decoration]').first(),box=await decoration.boundingBox();assert.ok(box);
 const target=abs(moved);await c.page.mouse.move(box.x+box.width/2,box.y+box.height/2);await c.page.mouse.down();await c.page.mouse.move(target.x,target.y,{steps:8});await c.page.mouse.up();
 const after=await until('saved moved decoration',async()=>{const d=(await design(A)).decorations.find(d=>d.key==='red');return d&&(d.x!==placed.x||d.y!==placed.y)&&d;});console.log('TREE MOVED',after);
 await c.vf.getByRole('button',{name:'Remove',exact:true}).click();await c.vf.locator('#treeDecorations [data-decoration]').first().click();
 await until('saved tree remove',async()=>!(await design(A)).decorations?.length);assert.equal(await inv(A,'tree:red'),total);
 await home(c);await c.page.reload();await c.vf.locator('#overview').waitFor();assert.equal(await c.vf.locator('#treeDecorations [data-decoration]').count(),0);
 console.log('TREE ADD/MOVE/REMOVE authorship and reload PASS',width);
}
async function house(c){
 await home(c);await c.vf.locator('#garden [data-zone=house]').click();await c.vf.locator('#focusView[data-zone=house]').waitFor();
 await c.vf.getByRole('button',{name:'Decorations',exact:true}).click();await c.vf.getByRole('button',{name:'Wreaths',exact:true}).click();
 const owned=await inv(A,'house:wreath:classic');assert.ok(owned>0);
 await c.vf.getByRole('button',{name:'Classic holly',exact:true}).click();await until('house wreath save',async()=>(await design(A)).houseStyles?.wreath==='classic');
 assert.equal(await inv(A,'house:wreath:classic'),owned);
 await home(c);await c.page.reload();await c.vf.locator('#overview').waitFor();await c.vf.locator('#garden [data-zone=house]').click();await c.vf.getByRole('button',{name:'Decorations',exact:true}).click();await c.vf.getByRole('button',{name:'Wreaths',exact:true}).click();
 assert.equal(await c.vf.getByRole('button',{name:'Classic holly',exact:true}).getAttribute('aria-pressed'),'true');
 await c.vf.getByRole('button',{name:'Remove all',exact:true}).click();const dialog=c.vf.locator('dialog.village-confirm[open]');await dialog.waitFor();await dialog.getByRole('button',{name:'Cancel',exact:true}).click();
 assert.equal((await design(A)).houseStyles?.wreath,'classic');
 await c.vf.getByRole('button',{name:'Remove all',exact:true}).click();await dialog.getByRole('button',{name:'Remove all',exact:true}).click();await until('house wreath removal persisted',async()=>(await design(A)).houseStyles?.wreath==='none');assert.equal(await inv(A,'house:wreath:classic'),owned);
 await home(c);console.log('HOUSE add, reload, cancellation, remove once PASS',width);
}
async function ownedGift(c,lose=true,reload=false){
 await home(c);await c.vf.locator('#cottageGiftButton').click();await c.vf.locator('#cottageGifts').getByRole('button',{name:'Send a gift',exact:true}).click();
 await c.vf.getByLabel('Inventory',{exact:true}).selectOption('decorations');const style=c.vf.getByLabel('Item',{exact:true});await style.selectOption({label:'Classic Bauble'});const variant=c.vf.getByLabel('Colour / variant',{exact:true});await variant.selectOption('tree:red');
 await c.vf.getByRole('button',{name:'Choose recipient',exact:true}).click();await c.vf.getByLabel('Choose a competitor').selectOption(B);
 const btn=c.vf.getByRole('button',{name:'Send gift',exact:true});await btn.waitFor();
 const before=await inv(A,'tree:red'),balance=await wallet(A),n=await count('elf_village_private.player_gifts','sender=$1 and recipient=$2 and cost=0',[A,B]);if(lose)failNext.add('elf_village_gift_transfer');
 await btn.click();await until('first transfer committed',async()=>await count('elf_village_private.player_gifts','sender=$1 and recipient=$2 and cost=0',[A,B])===n+1);
 if(lose){if(reload){await c.page.reload();await c.vf.locator('#overview').waitFor();await c.vf.locator('#cottageGiftButton').click();await c.vf.locator('#cottageGifts').getByRole('button',{name:'Send a gift',exact:true}).click();await c.vf.getByRole('button',{name:/Retry .* gift to Fixture friend/}).click();assert.equal(await c.vf.getByLabel('Choose a competitor').isDisabled(),true);}const retry=c.vf.getByRole('button',{name:/^(Send gift|Retry gift)$/});await retry.waitFor();await retry.click();}
 await until('gift transfer UI closed',async()=>!await c.vf.locator('.gift-send-form').isVisible());
 const attempts=rpcCalls.filter(x=>x.owner===A&&x.name==='elf_village_gift_transfer').slice(lose?-2:-1);
 console.log('OWNED GIFT ATTEMPTS',attempts.map(x=>x.body.p_request));
 assert.equal(await count('elf_village_private.player_gifts','sender=$1 and recipient=$2 and cost=0',[A,B]),n+1,'response loss must not send duplicate gift');
 assert.equal(await inv(A,'tree:red'),before-1,'one donated item');assert.equal(await wallet(A),balance,'no ticket charge');
 if(lose)assert.equal(attempts[0].body.p_request,attempts[1].body.p_request,'retry keeps request identity');
 console.log('OWNED GIFT RESPONSE-LOSS PASS',width);
}
async function collectGift(c,sender,thanks=true){
 await ackIncoming(c,'gift');await home(c);await c.vf.locator('#cottageGiftButton').click();const open=c.vf.getByRole('button',{name:'Open present from '+names[sender]}).first();await open.waitFor({timeout:20000});await open.click();
 const collect=c.vf.getByRole('button',{name:/Collect .*Bauble/i});await collect.waitFor();await collect.click();
 if(thanks){await c.vf.locator('.thanks-paper').waitFor();await c.vf.locator('.thanks-paper').getByRole('button',{name:'Send a Thank You',exact:true}).click();await c.vf.locator('.thanks-paper').waitFor({state:'hidden'});}else if(await c.vf.locator('.thanks-paper').isVisible())await c.vf.locator('.thanks-paper').getByRole('button',{name:/Later|Close/i}).click();
}
async function adopt(c){
 const before=await wallet(c.owner);await c.page.locator('[data-nav=village]').click();await c.vf.locator('[data-destination=shop][data-department=adoption]').click();
 const af=c.vf.frameLocator('iframe[title="Adoption Center"]');const cards=af.locator('.resident-card');await cards.first().waitFor({timeout:30000});assert.ok(await cards.count()>=7);const card=cards.first(),resident=await card.getAttribute('data-value');await card.click();
 const adoptBtn=af.getByRole('button',{name:/^Adopt ·/});await adoptBtn.waitFor({timeout:30000});await adoptBtn.click();const confirm=af.getByRole('button',{name:'Confirm',exact:true});await confirm.waitFor();await confirm.click();
 const d=af.locator('dialog.elf-purchase-receipt[open]');await d.waitFor({timeout:30000});await d.locator('#elfPurchaseReceiptDone').click({timeout:20000});
 const result=await one('select to_jsonb(c) from elf_village_private.companions c where player_id=$1',[c.owner]);assert.equal(result.resident_id,resident);assert.equal(await wallet(c.owner),before-25);assert.equal(await count('elf_village_private.companions','player_id=$1',[c.owner]),1);
 await home(c);await c.vf.locator('#cottagePet').waitFor();await c.vf.locator('#cottagePet').click();const cf=c.vf.frameLocator('iframe[title="My Companion"]');
 await cf.getByRole('button',{name:'Pet',exact:true}).waitFor({timeout:30000});await cf.getByRole('button',{name:'Pet',exact:true}).click();await cf.locator('#care-feedback').filter({hasText:'loves the attention'}).waitFor();
 await cf.getByRole('button',{name:'Give Treat',exact:true}).click();await cf.locator('#care-feedback').filter({hasText:'loved the treat'}).waitFor();await c.page.waitForTimeout(1800);
 await cf.getByRole('button',{name:'Play',exact:true}).click();await cf.locator('#care-feedback').filter({hasText:'loves playing'}).waitFor();
 await until('real care calls',async()=>rpcCalls.filter(x=>x.owner===c.owner&&x.name==='elf_village_award_action'&&x.body.p_kind==='care').length===3);
 assert.equal(await count('elf_village_private.award_activity','player_id=$1 and kind=\'care\'',[c.owner]),1,'same-day care recorded once');
 await home(c);await c.vf.locator('#cottagePet').waitFor();await c.page.reload();await c.vf.locator('#overview').waitFor();await c.vf.locator('#cottagePet').waitFor();assert.equal(await count('elf_village_private.companions','player_id=$1',[c.owner]),1);
 console.log('ADOPTION + CARE actual SQL and reload PASS',width,c.owner);
}
async function snow(c){
 await visit(c,B);await until('actual visit recording',async()=>await count('elf_village_private.award_activity','player_id=$1 and target=$2 and kind=\'visit\'',[A,B])>0);
 await c.vf.getByRole('button',{name:'Open snowball game',exact:true}).first().click();const arena=c.vf.frameLocator('#gameFrame');const surface=arena.locator('#inputSurface');await surface.waitFor({timeout:30000});
 await c.vf.locator('#gameFrame:not(.loading)').waitFor({timeout:30000});await arena.locator('#elf').waitFor({state:'visible',timeout:30000});
 // Visit milestone celebrations can briefly intercept the arena pointer.
 await c.page.waitForTimeout(2800);await c.page.locator('.award-unlock-overlay').waitFor({state:'hidden'});
 const rect=await surface.boundingBox(),balance=await one('select elf_admin_private.ammo_balance($1)',[A]),tickets=await wallet(A),n=await count('elf_admin_private.winter_shots','sender=$1 and target=$2',[A,B]);
 const cdp=width===320?await c.ctx.newCDPSession(c.page):null;
 const f=c.page.frames().find(x=>x.url().includes('snowball-fight'));
 await f.evaluate(()=>{window.__nativeSnowEvents=[];for(const n of ['mousedown','mouseup','mousemove','pointerdown','pointerup','pointermove','touchstart','touchend','blur'])window.addEventListener(n,e=>{if(n.includes('move')&&window.__nativeSnowEvents.length>20)return;window.__nativeSnowEvents.push({n,x:e.clientX,y:e.clientY,buttons:e.buttons,target:e.target.id})},true)});
 console.log('SNOW TOP TARGET',await c.page.evaluate(p=>({tag:document.elementFromPoint(p.x,p.y)?.tagName,id:document.elementFromPoint(p.x,p.y)?.id,cls:document.elementFromPoint(p.x,p.y)?.className}),{x:rect.x+rect.width*.5,y:rect.y+rect.height*.9}));console.log('SNOW GEOMETRY',rect,await surface.evaluate(e=>({box:e.getBoundingClientRect().toJSON(),pointer:getComputedStyle(e).pointerEvents,target:document.elementFromPoint(e.getBoundingClientRect().left+e.clientWidth*.5,e.getBoundingClientRect().top+e.clientHeight*.9)?.id})));
 async function throwAt(x,y){
  const from={x:rect.x+rect.width*.5,y:rect.y+rect.height*.9},to={x,y};
  if(cdp){const send=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});await send('touchStart',[from]);for(let i=1;i<=12;i++)await send('touchMove',[{x:from.x+(to.x-from.x)*i/12,y:from.y+(to.y-from.y)*i/12}]);await send('touchEnd',[]);}
  else{await c.page.mouse.move(from.x,from.y);await c.page.mouse.down();await c.page.mouse.move(to.x,to.y,{steps:12});await c.page.mouse.up();}
 }
 // Throw at an empty corner deliberately, then aim at the visible elf's
 // exposed head using the real 48px aim offset. No internal state is modified.
 await throwAt(rect.x+rect.width*.92,rect.y+rect.height*.13);
 try{await until('actual snowball reserved',async()=>await count('elf_admin_private.winter_shots','sender=$1 and target=$2',[A,B])===n+1);}catch(e){console.log('SNOW INPUT DEBUG',await f.evaluate(()=>({events:window.__nativeSnowEvents,status:document.querySelector('#status').textContent,ammo:document.querySelector('#ammoCount').textContent,reticle:document.querySelector('#aimReticle').getAttribute('visibility'),arena:document.querySelector('#arena').className})),rpcCalls.slice(-16));await c.page.screenshot({path:'/tmp/old-snow-input-debug-'+width+'.png'});throw e;}
 await until('actual snowball resolved',async()=>await count('elf_admin_private.winter_shots','sender=$1 and target=$2 and resolved_at is not null',[A,B])===n+1,20000);
 let thrown=1,hit=await count('elf_admin_private.winter_shots','sender=$1 and target=$2 and hit is not null',[A,B]);
 for(let i=0;i<5&&!hit;i++){
  const elf=arena.locator('#elf');await elf.waitFor({state:'visible',timeout:10000});await c.page.waitForTimeout(250);
  const box=await elf.boundingBox();if(!box||!await elf.isVisible())continue;
  const tx=box.x+box.width*.5,ty=Math.max(rect.y+20,Math.min(rect.y+rect.height-10,box.y+box.height*.23+48));await throwAt(tx,ty);thrown++;
  await until('aimed snowball settled',async()=>await count('elf_admin_private.winter_shots','sender=$1 and target=$2 and resolved_at is not null',[A,B])===n+thrown,20000);
  hit=await count('elf_admin_private.winter_shots','sender=$1 and target=$2 and hit is not null',[A,B]);
 }
 assert.ok(hit>0,'actual native aim should land at least one snowball');
 const rows=(await db.query('select id,resolved_at,hit,funding from elf_admin_private.winter_shots where sender=$1 and target=$2 order by created_at',[A,B])).rows;
 console.log('SNOWBALL RESULTS',rows);assert.ok(rows.every(r=>r.funding==='ammo'&&r.resolved_at));assert.equal(await wallet(A),tickets);assert.equal(await one('select elf_admin_private.ammo_balance($1)',[A]),balance-thrown);
 const hitRow=rows.find(r=>r.hit);const receiver=await rpc(B,'elf_winter_sync',{});assert.ok(receiver.value.incoming.some(x=>x.id===A),'receiver sees actual hit notice');assert.ok(receiver.value.hits[B].length>=1,'receiver sees persistent splat');
 await home(c);await c.vf.locator('#overview').waitFor();assert.equal(await c.vf.locator('#cottageGiftButton').isVisible(),true);console.log('VISIT / REAL SNOWBALL / RETURN PASS',width);
}
try{
 for(const name of ['20261231011030_elfington_resolution_social_evidence_disabled.sql','20261231011040_elfington_resolution_specific_exercise_disabled.sql','20261231011050_elfington_hydration_resolution_disabled.sql','20261231011060_elfington_resolution_window_policy_disabled.sql','20261231011070_elfington_resolution_daily_policy_disabled.sql','20261231011080_elfington_january_approved_activation.sql','20261231011090_elfington_resolution_care_progress_detail.sql','20261231011100_elfington_kitchen_owned_recipe_book.sql','20261231195000_elfington_january_personal_awards.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+name,'utf8'));
 await db.exec("begin;set local elfington.workshop_preview='isolated-no-real-wallets';"+fs.readFileSync('supabase/workshop-release/january-2027-isolated-preview.sql','utf8')+"commit;");
 await db.query("update public.profiles set display_name=case id when $1 then 'Fixture elf' else 'Fixture friend' end where id=any($2::uuid[])",[A,[A,B]]);
 await db.query("update elf_admin_private.snowball_wallets set balance=150 where player_id=any($1::uuid[])",[[A,B]]);
 await db.query("insert into elf_admin_private.snowball_ammo(player_id,balance) values($1,12),($2,12) on conflict(player_id) do update set balance=excluded.balance",[A,B]);
 await db.query("insert into elf_admin_private.winter_collection_reveals(player_id,initial_awards,revealed_at) values($1,'[]',now()),($2,'[]',now()) on conflict(player_id) do update set revealed_at=now()",[A,B]);
 defs=(await allFns()).rows;console.log('REAL SQL READY',width,await one('select count(*) from elf_village_private.shop_catalog'),defs.length);
 if(process.env.VILLAGE_AUDIT_PHASE==='owned-gift-reload')await db.query("update elf_village_private.shop_inventory set quantity=1 where player_id=$1 and item='tree:red'",[A]);
 const a=await createClient(A);
 if(['owned-gift','owned-gift-reload'].includes(process.env.VILLAGE_AUDIT_PHASE)){await ownedGift(a,true,process.env.VILLAGE_AUDIT_PHASE==='owned-gift-reload');await a.ctx.close();console.log('PASS PHASE OWNED GIFT',width);process.exitCode=0;}
 else if(process.env.VILLAGE_AUDIT_PHASE==='tree'){await tree(a);await house(a);await a.ctx.close();}
 else if(process.env.VILLAGE_AUDIT_PHASE==='adopt'){await adopt(a);await a.ctx.close();}
 else if(process.env.VILLAGE_AUDIT_PHASE==='snow'){await snow(a);await a.ctx.close();}
 else{
 await shopPage(a);await bauble(a).click();const price=await one("select price from elf_village_private.shop_catalog where item='tree:red'");const initial=await inv(A,'tree:red'),balance=await wallet(A);
 await a.vf.getByRole('button',{name:/Add(?: [0-9]+)? to basket/i}).click();await a.vf.getByRole('button',{name:/Basket \(1\)/i}).click();const check=a.vf.getByRole('button',{name:/Checkout ·/i});failNext.add('elf_village_checkout');await check.click();
 await a.vf.getByText(/Purchase not confirmed/).waitFor({timeout:20000});await a.vf.getByRole('button',{name:'Retry checkout',exact:true}).click();await receipt(a);
 assert.equal(await inv(A,'tree:red'),initial+1);assert.equal(await wallet(A),balance-price);const checks=rpcCalls.filter(x=>x.name==='elf_village_checkout');assert.equal(checks.length,2);assert.equal(checks[0].body.p_request,checks[1].body.p_request);console.log('STORE checkout response-loss exactly once PASS',width);
 await bauble(a).click();await a.vf.getByRole('button',{name:'Send as a gift',exact:true}).click();await a.vf.getByLabel('Choose a competitor').selectOption(B);const paidBal=await wallet(A);await a.vf.getByRole('button',{name:/Send gift ·/}).click();await receipt(a);assert.equal(await wallet(A),paidBal-price);assert.equal(await count('elf_village_private.player_gifts','sender=$1 and recipient=$2 and cost>0',[A,B]),1);
 const b=await createClient(B),bi=await inv(B,'tree:red');await collectGift(b,A,true);await until('gift actual opened',async()=>await count('elf_village_private.player_gifts','sender=$1 and recipient=$2 and opened_at is not null',[A,B])===1);assert.equal(await inv(B,'tree:red'),bi+1);assert.equal(await count('elf_village_private.gift_thanks','true'),1);await b.page.reload();await b.vf.locator('#overview').waitFor();assert.equal(await inv(B,'tree:red'),bi+1);await a.page.reload();await a.vf.locator('#overview').waitFor();await ackIncoming(a,'thanks');await a.vf.locator('#cottageThanksButton').click();await a.vf.locator('.thanks-row').filter({hasText:'From Fixture friend'}).click();await a.vf.locator('.thanks-paper').waitFor();await a.vf.getByRole('button',{name:'Close card'}).click();await until('thank-you read',async()=>await count('elf_village_private.gift_thanks','read_at is not null')===1);await a.vf.locator('#cottageThanks').getByRole('button',{name:'Close',exact:true}).click();console.log('PAID GIFT/OPEN/THANK-YOU SQL and reload PASS',width);
 await ownedGift(a);const ownedRecipientBefore=await inv(B,'tree:red');await b.page.reload();await b.vf.locator('#overview').waitFor();await collectGift(b,A,true);
 await until('owned gift actual opened',async()=>await count('elf_village_private.player_gifts','sender=$1 and recipient=$2 and cost=0 and opened_at is not null',[A,B])===1);assert.equal(await inv(B,'tree:red'),ownedRecipientBefore+1);assert.equal(await count('elf_village_private.gift_thanks','true'),2);await ackIncoming(a,'thanks');console.log('OWNED GIFT RECIPIENT + THANKS PASS',width);
 await tree(a);await house(a);await adopt(a);if(process.env.VILLAGE_SKIP_SNOW!=='1')await snow(a);else console.log('Snowball tested separately');
 console.log('UNHANDLED NONCORE',Array.from(new Set(unhandled)),'FAILED RPCs',failures);assert.equal(errors.length,0,JSON.stringify(errors));
 await a.ctx.close();await b.ctx.close();console.log(process.env.VILLAGE_SKIP_SNOW==='1'?'ALL NON-SNOW OLD VILLAGE CORE JOURNEYS PASS':'ALL OLD VILLAGE CORE NATIVE JOURNEYS PASS',width);
 }
}finally{await browser.close();await db.close();}
