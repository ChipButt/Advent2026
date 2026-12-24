const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('node:vm');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 const root=process.cwd(),host='https://elflympics-workshop-2026.pages.dev';
 const fixture=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#edf7f7}iframe{display:block;width:100vw;height:calc(100vh - 100px);border:0}header{height:100px;box-sizing:border-box;background:#28564e;color:white;display:grid;place-content:center;font-size:22px}</style><header>Village map · synthetic fixture</header><iframe src="/assets/village-house/index.html?connected=1&embedded=1&start=map"></iframe><script>
const players=[{id:'a',name:'Aurora',avatar:{hat:2,outfitColor:2}},{id:'b',name:'Frost',avatar:{hat:1}},{id:'c',name:'Holly',avatar:{hat:3}},{id:'d',name:'Pine',avatar:{hat:4}}];
let calls=[];
addEventListener('message',e=>{const d=e.data;if(e.source!==document.querySelector('iframe').contentWindow||e.origin!==location.origin||d.type!=='elf-village-request')return;calls.push(d.method);if(!d.id)return;e.source.postMessage({type:'elf-village-reply',id:d.id,ok:true,data:d.method==='directory'?{owner:'a',players,finalMedals:[],store:{balance:10,adopted:[]},shop:{balance:10,inventory:{}},standings:[]}:d.method==='giftInbox'?[]:true},location.origin)});
function world(active){document.documentElement.classList.toggle('elfington-world',active);document.querySelector('iframe').contentWindow.postMessage({type:'elf-village-world-brand',elfington:active},location.origin)}
</script>`;
 const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.gif':'image/gif','.woff2':'font/woff2'};
 for(const [width,height] of [[390,744],[1280,740]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==host)return r.abort();if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:fixture});const f=path.join(root,u.pathname.slice(1));if(!f.startsWith(root)||!fs.existsSync(f))return r.fulfill({status:404});return r.fulfill({contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
  await page.goto(host+'/');assert.equal(await page.evaluate(()=>innerWidth),width,'fixture must use the actual mobile viewport');const iframe=page.locator('iframe'),frame=iframe.contentFrame();
  await frame.locator('#villageMap [data-destination=accommodation]').waitFor();
  const accommodation=frame.locator('#villageMap [data-destination=accommodation]'),arcade=frame.locator('#villageMap [data-destination=arcade]'),upper=frame.locator('#villageMap .map-mini-plot[transform$=" -143)"]');
  const before=await frame.locator('#villageMap .map-mini-plot').count(),upperBefore=await upper.count(),heroBefore=await frame.locator('.village-hero[data-hero=map]').evaluate(e=>({height:e.getBoundingClientRect().height,background:getComputedStyle(e).backgroundImage}));assert.match(heroBefore.background,/hero-artwork\.png/);
  assert.ok(upperBefore>0&&before>upperBefore,'original upper decorative homes must exist');
  assert.equal(await arcade.count(),0,'pre-finale map must not display Arcade');assert.equal(await frame.locator('#title').textContent(),'Elflympics Village');
  await iframe.screenshot({path:'/tmp/village-before-'+width+'.png'});
  // Existing accommodation remains a real directory with the same fixture players.
  await accommodation.click();await frame.locator('.accommodation-tile').first().waitFor();assert.equal(await frame.locator('.accommodation-tile').count(),3);
  await page.frames()[1].evaluate(()=>showVillage('map'));await accommodation.waitFor();
  await page.evaluate(()=>world(true));await arcade.waitFor();assert.equal(await frame.locator('#title').textContent(),'Elfington Village');assert.equal(await upper.count(),0);assert.ok(await frame.locator('#villageMap .map-mini-plot').count()>0);const heroAfter=await frame.locator('.village-hero[data-hero=map]').evaluate(e=>({height:e.getBoundingClientRect().height,background:getComputedStyle(e).backgroundImage,head:e.querySelector('h1').getBoundingClientRect().bottom,edge:e.getBoundingClientRect().bottom}));assert.ok(heroAfter.height<heroBefore.height-10&&heroAfter.height<=116,JSON.stringify(heroAfter));assert.match(heroAfter.background,/hero-village\.svg/);assert.ok(heroAfter.head<=heroAfter.edge+1);
  assert.equal(await arcade.getAttribute('role'),'button');assert.equal(await arcade.getAttribute('aria-label'),'Arcade');assert.equal((await arcade.locator('text').textContent()).toLowerCase(),'arcade');assert.equal(await arcade.locator('animate,animateTransform').count(),0);
  const map=await frame.locator('#villageMap').boundingBox(),building=await arcade.boundingBox(),shop=await frame.locator('#villageMap [data-department=general]').boundingBox();
  assert.ok(building.x>=map.x-1&&building.x+building.width<=map.x+map.width+1,'Arcade clipped at '+width);assert.ok(building.y>=shop.y+shop.height-1,'Arcade overlaps store at '+width+' '+JSON.stringify({map,building,shop}));assert.ok(building.width>=95&&building.height>=60,'Arcade artwork/tap area too small');
  await iframe.screenshot({path:'/tmp/village-after-'+width+'.png'});if(width===390) console.log('ROOF_VILLAGE_MAP '+(await iframe.screenshot({type:'jpeg',quality:75})).toString('base64'));
  await arcade.click();await page.waitForFunction(()=>calls.filter(x=>x==='open-arcade').length===1);
  await arcade.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>calls.filter(x=>x==='open-arcade').length===2);
  await accommodation.click();await frame.locator('.accommodation-tile').first().waitFor();assert.equal(await frame.locator('.accommodation-tile').count(),3,'real accommodation directory unchanged after rebrand');
  await page.frames()[1].evaluate(()=>showVillage('map'));await arcade.waitFor();
  await page.evaluate(()=>world(false));await arcade.waitFor({state:'detached'});assert.equal(await frame.locator('#title').textContent(),'Elflympics Village');assert.equal(await frame.locator('#villageMap .map-mini-plot').count(),before);assert.equal(await upper.count(),upperBefore);const restoredHero=await frame.locator('.village-hero[data-hero=map]').evaluate(e=>({height:e.getBoundingClientRect().height,background:getComputedStyle(e).backgroundImage}));assert.deepEqual(restoredHero,heroBefore);
  assert.ok(!(await page.evaluate(()=>calls)).some(x=>['cottage','purchase','shopBuy','awardAction'].includes(x)),'no user writes from map navigation');assert.deepEqual(errors,[]);await page.close();
 }
 // Test the real injected parent bridge handler with synthetic states; the outer listener already checks exact iframe/source/origin/session.
 const source=fs.readFileSync('assets/village-house/app-bridge.source.js','utf8');assert.match(source,/e\.source!==target\.contentWindow\|\|e\.origin!==location\.origin\|\|!winterCurrent\(id\)/);
 const gate=source.match(/if\(d\.method==="open-arcade"\)\{[^\n]+\}/)[0],context=vm.createContext({elfingtonWorldActive:()=>false,state:{view:'village'},activeVillageTab:'village',host:{hidden:false},seen:[],show(v){context.seen.push(v)}});
 vm.runInContext('function run(d){'+gate+'}',context);vm.runInContext('run({method:"open-arcade"})',context);assert.equal(context.seen.length,0);
 context.elfingtonWorldActive=()=>true;vm.runInContext('run({method:"open-arcade"})',context);assert.deepEqual(context.seen,['events']);context.activeVillageTab='home';vm.runInContext('run({method:"open-arcade"})',context);assert.equal(context.seen.length,1);context.activeVillageTab='village';context.host.hidden=true;vm.runInContext('run({method:"open-arcade"})',context);assert.equal(context.seen.length,1);
 console.log('PASS: exact post-finale Arcade on mobile and desktop; one upper decorative row removed; real directory unchanged; accessible click and keyboard; original map restored; guarded parent events navigation; no player writes.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
