const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));const root=process.cwd(),host='https://elflympics-workshop-2026.pages.dev';
const fixture=`<!doctype html><style>body{margin:0}iframe{width:100vw;height:100vh;border:0}</style><iframe src="/assets/village-house/index.html?connected=1&embedded=1&start=cottage"></iframe><script>
const players=[{id:'a',name:'Aurora',avatar:{hat:2,outfitColor:2}},{id:'b',name:'Frost',avatar:{hat:1}},{id:'c',name:'Holly',avatar:{hat:3}},{id:'d',name:'Pine',avatar:{hat:4}}];
const medals=[{id:'a',rank:1},{id:'b',rank:2},{id:'c',rank:3}];
let calls=[];
addEventListener('message',e=>{const d=e.data;if(d.type!=='elf-village-request'||!d.id)return;calls.push(d.method);e.source.postMessage({type:'elf-village-reply',id:d.id,ok:true,data:d.method==='directory'?{owner:'a',players,finalMedals:medals,store:{balance:10,adopted:[]},shop:{balance:10,inventory:{}},standings:[]}:d.method==='giftInbox'?[]:true},location.origin)});
function updateMedals(rows){document.querySelector('iframe').contentWindow.postMessage({type:'elf-cottage-medals',owner:'a',medals:rows},location.origin)}
</script>`;
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.gif':'image/gif'};
await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==host)return r.abort();if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:fixture});const f=path.join(root,u.pathname.slice(1));if(!f.startsWith(root)||!fs.existsSync(f))return r.fulfill({status:404});return r.fulfill({contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
await page.goto(host+'/');const frame=await page.locator('iframe').contentFrame();await frame.locator('#garden [data-cottage-trophy="1"]').waitFor();await page.screenshot({path:'/tmp/cottage-gold.png'});
for(const [id,rank] of [['b',2],['c',3],['d',null],['me',1]]){await page.frames()[1].evaluate(id=>visit(id),id);const trophy=frame.locator('#garden [data-cottage-trophy]');if(rank){await trophy.waitFor();assert.equal(await trophy.getAttribute('data-cottage-trophy'),String(rank));}else assert.equal(await trophy.count(),0);}
await page.evaluate(()=>{document.documentElement.classList.add('elfington-world');document.querySelector('iframe').contentWindow.postMessage({type:'elf-village-world-brand',elfington:true},location.origin)});
 await page.frames()[1].waitForFunction(()=>document.documentElement.classList.contains('elfington-world'));assert.equal(await frame.locator('.workshop-hero-kicker').textContent(),'');assert.equal(await frame.locator('.workshop-hero-kicker').evaluate(el=>getComputedStyle(el).display),'none');
 await page.evaluate(()=>{document.documentElement.classList.remove('elfington-world');document.querySelector('iframe').contentWindow.postMessage({type:'elf-village-world-brand',elfington:false},location.origin)});
 await page.frames()[1].waitForFunction(()=>!document.documentElement.classList.contains('elfington-world'));assert.equal(await frame.locator('.workshop-hero-kicker').textContent(),'NORTH POLE WINTER CHAMPIONSHIP');assert.equal(await frame.locator('.workshop-hero-kicker').evaluate(el=>el.hidden),false);
 await page.evaluate(()=>updateMedals([]));await frame.locator('#garden [data-cottage-trophy]').waitFor({state:'detached'});
assert.equal(await page.evaluate(()=>calls.includes('cottage')),false,'trophy must not save cottage data');
assert.deepEqual(errors,[]);console.log('PASS: gold, silver, bronze, nonwinner, reset; no cottage write');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
