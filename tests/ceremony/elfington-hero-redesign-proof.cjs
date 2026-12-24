const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
;(async()=>{const browser=await chromium.launch({headless:true});const root=process.cwd(),host='https://fixture.invalid';
const names=['village','cottage','arcade','standings','store','adoption','profile'];
const titles=['Elfington Village','My Cottage','The Arcade','Overall standings','General Store','Adoption Centre','Competitor profile'];
const shades=['#122c37','#253c36','#22283e','#26333e','#3b352d','#24433d','#303749'];
try{
 for(const n of names){const raw=fs.readFileSync('assets/elfington/hero-'+n+'.svg','utf8');assert.ok(!/<(?:animate|text)\b/.test(raw),n+' must be static and contain no type');
 assert.ok(!/https?:\/\/(?!www\.w3\.org)/.test(raw),n+' should be standalone');}
 const css='<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/assets/elflympics-ui/workshop-w3.css"><link rel="stylesheet" href="/assets/elflympics-ui/frost-w4.css"><link rel="stylesheet" href="/assets/elflympics-ui/tab-polish-v2.css"><link rel="stylesheet" href="/assets/elfington/hero.css">';
 const mime={'.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.avif':'image/avif'};
 const fixture=(mode)=>{const head='<!doctype html><html class="elf-w3 elf-frost-ui elfington-world"><head><meta name="viewport" content="width=device-width,initial-scale=1">'+css+'</head><body>';
 if(mode==='proof')return head+'<style>body{margin:0;background:#eae5da;padding:24px;font-family:Arial}.hero-proof{position:relative;background-size:cover;width:1200px;height:240px;margin:12px 0;overflow:hidden;border-bottom:2px solid #b49a63;color:#fff4dc}.hero-proof h1{position:absolute;left:38px;top:82px;font:700 44px Fredoka,system-ui,sans-serif;text-shadow:0 1px 3px #12232c}</style>'+names.map((n,i)=>'<div class="hero-proof" style="background-image:url(/assets/elfington/hero-'+n+'.svg);background-color:'+shades[i]+'"><h1>'+titles[i]+'</h1></div>').join('')+'</body></html>';
 const rootBanner=(id,txt,cls='page-banner')=>'<section class="view" id="'+id+'" hidden><div class="'+cls+'"><span class="kicker workshop-hero-kicker">North Pole Winter Championship</span><h1>'+txt+'</h1><p class="workshop-hero-date">Thursday, 24 December 2026</p></div></section>';
 const villageBanner=(n,txt)=>'<div class="village-hero" data-hero="'+n+'" hidden><div class="titlebar"><div class="village-title"><h1>'+txt+'</h1><p class="workshop-hero-date">Thursday, 24 December 2026</p></div></div></div>';
 if(mode==='native-village'){
 const html=fs.readFileSync('assets/village-house/index.html','utf8');
 const villageCSS=Array.from(html.matchAll(/<style>([\s\S]*?)<\/style>/g),m=>m[1]).join('\n');
 const standalone='<!doctype html><html class="elfington-world"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+villageCSS+'</style><link rel="stylesheet" href="/assets/elfington/hero.css"></head><body>';
 return standalone+'<div class="app">'+villageBanner('map',titles[0])+villageBanner('shop',titles[4])+villageBanner('adoption',titles[5])+'</div></body></html>';}
 return head+'<div class="app-shell">'+rootBanner('homeView',titles[1],'clubhouse-banner')+rootBanner('eventsView',titles[2])+rootBanner('standingsView',titles[3])+rootBanner('profileView',titles[6])+'</div></body></html>';};
 const setup=async(viewport,mode)=>{const page=await browser.newPage({viewport});
 await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin!==host)return route.abort();if(u.pathname==='/')return route.fulfill({contentType:'text/html',body:fixture(mode)});const f=path.join(root,u.pathname.slice(1));if(!f.startsWith(root)||!fs.existsSync(f))return route.fulfill({status:404});return route.fulfill({contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)});});await page.goto(host+'/');await page.evaluate(()=>document.fonts.ready);return page;};
 const selectors=['.village-hero[data-hero=map]','#homeView>.clubhouse-banner','#eventsView>.page-banner','#standingsView>.page-banner','.village-hero[data-hero=shop]','.village-hero[data-hero=adoption]','#profileView>.page-banner'];
 for(const width of [320,390,1280]){
 const rootPage=await setup({width,height:844},'native'),villagePage=await setup({width,height:844},'native-village');
 for(let i=0;i<names.length;i++){
  const selector=selectors[i],n=names[i],page=[0,4,5].includes(i)?villagePage:rootPage;await page.evaluate(sel=>{document.querySelectorAll('.view,.village-hero').forEach(e=>e.hidden=true);const e=document.querySelector(sel);(e.closest('.view')||e).hidden=false},selector);
  const art=await page.evaluate(async n=>{const im=new Image();im.src='/assets/elfington/hero-'+n+'.svg';await im.decode();return [im.naturalWidth,im.naturalHeight]},n);assert.deepEqual(art,[1200,240]);
  const box=await page.locator(selector).evaluate(e=>{const b=e.getBoundingClientRect(),h=e.querySelector('h1').getBoundingClientRect(),q=e.querySelector('p').getBoundingClientRect(),st=getComputedStyle(e);return {width:b.width,height:b.height,top:b.top,bottom:b.bottom,titleTop:h.top,titleBottom:h.bottom,dateBottom:q.bottom,background:st.backgroundImage,ground:st.backgroundColor,scroll:document.documentElement.scrollWidth};});
  assert.match(box.background,new RegExp('hero-'+n+'\\.svg'));assert.ok(box.height>=76&&box.height<=116,JSON.stringify(box));assert.ok(box.titleTop>=box.top-1&&box.titleBottom<=box.bottom+1&&box.dateBottom<=box.bottom+1,JSON.stringify(box));assert.ok(box.scroll<=width,JSON.stringify(box));
  if(width===390||width===1280)console.log('HERO_V3_'+width+'_'+n+':'+(await page.locator(selector).screenshot({type:'jpeg',quality:85})).toString('base64'));
 }
 await rootPage.close();await villagePage.close();}
 const proof=await setup({width:1250,height:1900},'proof');for(let i=0;i<names.length;i++){console.log('HERO_V3_DETAIL_'+names[i]+':'+(await proof.locator('.hero-proof').nth(i).screenshot({type:'jpeg',quality:82})).toString('base64'));}
 await proof.close();
 console.log('PASS: seven independently decoded vector scenes; exact responsive art, title/date bounds and no horizontal overflow at 320/390/1280.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
