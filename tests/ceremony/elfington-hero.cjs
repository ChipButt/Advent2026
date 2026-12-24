const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{const browser=await chromium.launch({headless:true});const root=process.cwd(),host='https://fixture.invalid';
try{
 const names=['village','cottage','arcade','store','adoption','standings','profile'];
 for(const name of names){const raw=fs.readFileSync('assets/elfington/hero-'+name+'.svg','utf8');assert.match(raw,/<svg\b/);assert.ok(!/<animate(?:Transform|Motion)?\b/.test(raw),'static artwork only: '+name)}
 const link='<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/assets/elflympics-ui/workshop-w3.css"><link rel="stylesheet" href="/assets/elflympics-ui/frost-w4.css"><link rel="stylesheet" href="/assets/elflympics-ui/tab-polish-v2.css"><link rel="stylesheet" href="/assets/elfington/hero.css">';
 const banner=(id,title,cls='page-banner')=>'<section class="view" id="'+id+'" hidden><div class="'+cls+'"><span class="kicker workshop-hero-kicker">North Pole Winter Championship</span><h1>'+title+'</h1><p class="workshop-hero-date">Thursday, 24 December 2026</p></div></section>';
 const doc='<!doctype html><html class="elf-w3 elf-frost-ui"><head><meta name="viewport" content="width=device-width,initial-scale=1">'+link+'</head><body><div class="app-shell">'+banner('homeView','My Cottage','clubhouse-banner')+banner('eventsView','The Arcade')+banner('standingsView','Overall standings')+banner('profileView','Competitor profile')+banner('villageView','My Cottage','clubhouse-banner workshop-cottage-hero')+'</div></body></html>';
 const mime={'.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.avif':'image/avif','.png':'image/png','.woff2':'font/woff2'};
 for(const viewport of [{width:320,height:568},{width:390,height:844},{width:1280,height:800}]){
  const page=await browser.newPage({viewport});
  await page.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==host)return r.abort();if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:doc});const f=path.join(root,u.pathname.slice(1));if(!f.startsWith(root)||!fs.existsSync(f))return r.fulfill({status:404});return r.fulfill({contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
  await page.goto(host+'/');await page.evaluate(()=>{document.getElementById('eventsView').hidden=false;});
  const before=await page.locator('#eventsView>.page-banner').evaluate(e=>({h:e.getBoundingClientRect().height,img:getComputedStyle(e).backgroundImage}));assert.ok(/avif|webp/.test(before.img));assert.ok(before.h>=110);
  await page.evaluate(()=>document.documentElement.classList.add('elfington-world'));
  for(const [id,name] of [['homeView','cottage'],['eventsView','arcade'],['standingsView','standings'],['profileView','profile'],['villageView','cottage']]){
   await page.evaluate(id=>document.querySelectorAll('.view').forEach(v=>v.hidden=v.id!==id),id);
   const el=page.locator('#'+id+'>div'),g=await el.evaluate(e=>{const r=e.getBoundingClientRect(),h=e.querySelector('h1').getBoundingClientRect(),p=e.querySelector('p').getBoundingClientRect(),cs=getComputedStyle(e);return {y:r.y,b:r.bottom,h:r.height,titleTop:h.top,titleBottom:h.bottom,dateBottom:p.bottom,background:cs.backgroundImage,kicker:getComputedStyle(e.querySelector('.kicker')).display,scroll:document.documentElement.scrollWidth}});
   assert.ok(g.background.includes('/assets/elfington/hero-'+name+'.svg'),JSON.stringify(g));assert.ok(!/avif|webp/.test(g.background));assert.ok(g.h<before.h-10&&g.h<=116,JSON.stringify(g));assert.ok(g.titleTop>=g.y-1&&g.titleBottom<=g.b+1&&g.dateBottom<=g.b+1,JSON.stringify(g));assert.equal(g.kicker,'none');assert.ok(g.scroll<=viewport.width);
   const decoded=await page.evaluate(async name=>{const im=new Image();im.src='/assets/elfington/hero-'+name+'.svg';await im.decode();return im.naturalWidth>0},name);assert.ok(decoded);
   if(viewport.width===390||viewport.width===1280&&id==='eventsView')console.log('HERO_PROOF_'+viewport.width+'_'+id+':'+(await el.screenshot({type:'jpeg',quality:66})).toString('base64'));
  }
  await page.evaluate(()=>{document.documentElement.classList.remove('elfington-world');document.querySelectorAll('.view').forEach(v=>v.hidden=v.id!=='eventsView')});const after=await page.locator('#eventsView>.page-banner').evaluate(e=>({h:e.getBoundingClientRect().height,img:getComputedStyle(e).backgroundImage}));assert.equal(after.img,before.img,'historical pre-finale art untouched');assert.ok(Math.abs(after.h-before.h)<=.02,'historical pre-finale geometry unchanged within subpixel rounding');
  await page.close();
 }
 console.log('PASS: static SVG hero images and compact dimensions for each tab at 320/390/1280px; historical geometry and art exact on reset.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
