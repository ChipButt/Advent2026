const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
(async()=>{const browser=await (process.env.ARCADE_ENGINE==='webkit'?webkit:chromium).launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--mute-audio']});
try{for(const [width,height] of [[390,844],[320,568]]){const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));const root=process.cwd(),host='https://elflympics-workshop-2026.pages.dev';
const fixture=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{display:block;width:100vw;height:100vh;border:0}</style><iframe src="/assets/village-house/index.html?connected=1&embedded=1&start=cottage"></iframe><script>
const players=[{id:'a',name:'Aurora',avatar:{hat:2,outfitColor:2}},{id:'b',name:'Frost',avatar:{hat:1}},{id:'c',name:'Holly',avatar:{hat:3}},{id:'d',name:'Pine',avatar:{hat:4}}];
const medals=[{id:'a',rank:1},{id:'b',rank:2},{id:'c',rank:3}];
let calls=[];
addEventListener('message',e=>{const d=e.data;if(d.type!=='elf-village-request'||!d.id)return;calls.push(d.method);e.source.postMessage({type:'elf-village-reply',id:d.id,ok:true,data:d.method==='directory'?{owner:'a',players,finalMedals:medals,store:{balance:10,adopted:[]},shop:{balance:10,inventory:{}},standings:[]}:d.method==='giftInbox'?[]:true},location.origin)});
function updateMedals(rows){document.querySelector('iframe').contentWindow.postMessage({type:'elf-cottage-medals',owner:'a',medals:rows},location.origin)}
function navigate(action){document.querySelector('iframe').contentWindow.postMessage({type:'elf-village-navigation',owner:'a',action},location.origin)}
function setWorld(enabled){document.documentElement.classList.toggle('elfington-world',enabled);document.querySelector('iframe').contentWindow.postMessage({type:'elf-village-world-brand',elfington:enabled},location.origin)}
</script>`;
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.gif':'image/gif'};
await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==host)return r.abort();if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:fixture});const f=path.join(root,u.pathname.slice(1));if(!f.startsWith(root)||!fs.existsSync(f))return r.fulfill({status:404});return r.fulfill({contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
await page.goto(host+'/');const frame=await page.locator('iframe').contentFrame();const child=page.frames()[1],trophy=frame.locator('#garden [data-cottage-trophy]');
await frame.locator('#garden [data-cottage-trophy="1"]').waitFor();await page.screenshot({path:'/tmp/cottage-gold-'+width+'.png'});
async function visitUI(id,name){
 await page.evaluate(()=>navigate('map'));
 await frame.locator('[data-destination=accommodation]').waitFor({state:'visible'});
 await frame.locator('[data-destination=accommodation]').tap();
 await frame.locator('.accommodation-tile').filter({hasText:name}).tap();
 await frame.locator('#title').filter({hasText:name}).waitFor({state:'visible'});
 await frame.locator('#garden').waitFor({state:'visible'});
}
for(const [id,name,rank] of [['b','Frost',2],['c','Holly',3],['d','Pine',null]]){
 await visitUI(id,name);if(rank){await trophy.waitFor();assert.equal(await trophy.getAttribute('data-cottage-trophy'),String(rank));}else assert.equal(await trophy.count(),0);
}
await page.evaluate(()=>navigate('cottage'));await frame.locator('#garden [data-cottage-trophy="1"]').waitFor();
await page.evaluate(()=>setWorld(true));
await child.waitForFunction(()=>document.documentElement.classList.contains('elfington-world'));
await trophy.waitFor({state:'detached'});
assert.equal(await frame.locator('.workshop-hero-kicker').textContent(),'');assert.equal(await frame.locator('.workshop-hero-kicker').evaluate(el=>getComputedStyle(el).display),'none');
// Late/cached winner rankings may still arrive, but cannot restore any props.
await page.evaluate(()=>updateMedals([{id:'a',rank:1},{id:'b',rank:2},{id:'c',rank:3}]));
for(const [id,name] of [['b','Frost'],['c','Holly'],['d','Pine']]){await visitUI(id,name);assert.equal(await trophy.count(),0);}
await page.evaluate(()=>navigate('cottage'));await frame.locator('#garden').waitFor({state:'visible'});assert.equal(await trophy.count(),0);
await page.screenshot({path:'/tmp/cottage-elfington-no-trophy-'+width+'.png'});
// Legacy championship scenes are still rendered if the world is historical.
await page.evaluate(()=>setWorld(false));
await child.waitForFunction(()=>!document.documentElement.classList.contains('elfington-world'));
await frame.locator('#garden [data-cottage-trophy="1"]').waitFor();
assert.equal(await frame.locator('.workshop-hero-kicker').textContent(),'NORTH POLE WINTER CHAMPIONSHIP');assert.equal(await frame.locator('.workshop-hero-kicker').evaluate(el=>el.hidden),false);
await page.evaluate(()=>updateMedals([]));await trophy.waitFor({state:'detached'});
assert.equal(await page.evaluate(()=>calls.includes('cottage')),false,'trophy must not save cottage data');
assert.deepEqual(errors,[]);console.log('PASS',width,'own gold and visited silver/bronze winners: historical trophies visible, Elfington all absent even after stale medal message; no cottage write');await page.close();
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
