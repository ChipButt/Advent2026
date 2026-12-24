import {chromium} from 'playwright';import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root=process.cwd(),origin='https://elflympics-workshop-2026.pages.dev',app=fs.readFileSync('app.js','utf8'),bridge=fs.readFileSync('assets/village-house/app-bridge.source.js','utf8'),village=fs.readFileSync('assets/village-house/index.html','utf8'),raw=fs.readFileSync('index.html','utf8');
const extract=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const newspaper=extract(app,'let finalNewspaperOwner=','function renderClubhouseEvent(){');
const headline=extract(app,'let headlineObserver=null','function renderClubhouseNews(');
const util=extract(app,'function clean(s)','function storageGet()')+extract(app,'function table(headers,rows)','let clubhouseDay=')+extract(app,'function homeMessage(','function topRows(');
const avatars=extract(app,'function portraitUri(','let activeFlagOverride=')+extract(app,'function avatarName(','let workshopAvatar=');
const dialog=extract(bridge,'function installWorkshopNewspaper(){','installVillage();');
const style=extract(bridge,' const transitionNewsStyle=',' const transitionNewsKey=');
const board=extract(village,'function gardenNoticeboard()','function openGardenNewspaper()')+extract(village,'function mapBoard(','function mapShop(')+extract(village,'function villageTicketsActive()','function villageCurrencyIcon()');
const script='const $=id=>document.getElementById(id);const state={session:{user:{id:"fixture-owner"}}},workshop=false,conf={isolated:true},isolatedFinalPreview=true,finalEventCutoff=Date.parse("2026-12-25T00:30:00Z");let active=false,finalPreviewMedalsOwner="fixture-owner",finalPreviewMedals=[{player_id:"fixture-a",display_name:"Aurora",position:1,total_points:2450,events_finished:24},{player_id:"fixture-b",display_name:"Frost",position:2,total_points:2180,events_finished:24},{player_id:"fixture-c",display_name:"Holly",position:3,total_points:1960,events_finished:24}];const finalPreviewActive=()=>true,elfingtonWorldActive=()=>active,homeVisible=()=>true,refreshHomeBoards=async()=>{},snowPreviewEnabled=()=>false,avatarCache=new Map(),snowPortraitSources=new Map();let homeBoardVersion=0,homeBoardBusy=false,homeBoardSignature="",homeBoardLast=0;'+util+avatars+headline+newspaper+style+dialog+board+';function renderClubhouseEvent(){renderFinalClubhouseNews()}const realPaper=installWorkshopNewspaper();window.test={open:realPaper.open,close:realPaper.close,active:v=>{active=v;document.documentElement.classList.toggle("elfington-world",v)},gardenNoticeboard,mapBoard,noticeboardHit,medals:v=>{finalPreviewMedals=v;renderFinalClubhouseNews()}};';
const html=raw.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace('</body>','<script src="/assets/elf-avatar/team-flag.js"></script><script src="/assets/elf-avatar/renderer.js"></script><script>'+script+'</script></body>');
const types={'.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.avif':'image/avif','.woff2':'font/woff2','.js':'application/javascript'};
const browser=await chromium.launch({headless:true});try{

 const standard=['Aurora','Frost','Holly'];
 for(const [width,height] of [[320,568],[390,844],[1280,900]]){
  const p=await browser.newPage({viewport:{width,height},isMobile:width<600,hasTouch:width<600,reducedMotion:width===320?'reduce':'no-preference'});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:html});const f=path.join(root,u.pathname.slice(1));if(!f.startsWith(root)||!fs.existsSync(f))return r.fulfill({status:404});return r.fulfill({contentType:types[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
  await p.goto(origin+'/');await p.evaluate(()=>test.open());await p.locator('#workshopNewspaper[open]').waitFor();assert.equal(await p.locator('.newspaper-source .bulletin-name').innerText(),'The Elflympics Times');assert.equal(await p.locator('#workshopNewspaper').getAttribute('data-page-mode'),null);assert.ok(await p.locator('.newspaper-controls').isHidden());assert.match(await p.evaluate(()=>test.gardenNoticeboard()),/>ELFLYMPICS<\/text>/);
  await p.evaluate(()=>{test.close();test.active(true);test.open()});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(180);assert.equal(await p.locator('.newspaper-page .bulletin-name').innerText(),'The Elfington Times');
  assert.equal(await p.locator('#workshopNewspaper').getAttribute('aria-label'),'The Elfington Times noticeboard');assert.equal(await p.locator('.newspaper-source .elfington-key-updates li').count(),5);assert.equal(await p.locator('.newspaper-page .elfington-key-updates').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(241, 232, 211)');
  assert.match(await p.evaluate(()=>test.gardenNoticeboard()),/>ELFINGTON<\/text>/);assert.match(await p.evaluate(()=>test.noticeboardHit()),/Read The Elfington Times/);assert.match(await p.evaluate(()=>test.mapBoard(0,0)),/The Elfington Times/);
  const prev=p.getByRole('button',{name:'Previous page'}),next=p.getByRole('button',{name:'Next page'}),counter=p.locator('.newspaper-page-count');
  const collect=async(screens=false)=>{
   const bullets=[],winners=[],article=[],reports=[];let i=0,sectionKinds=[];
   while(true){
    const visible=p.locator('.newspaper-page');await visible.waitFor();const bounds=await visible.evaluate(e=>{const b=e.querySelector('.newspaper-page-body'),s=e.closest('.noticeboard-scroll'),nav=document.querySelector('.newspaper-controls'),d=document.querySelector('#workshopNewspaper');return {w:innerWidth,h:innerHeight,page:e.getBoundingClientRect().toJSON(),nav:nav.getBoundingClientRect().toJSON(),d:d.getBoundingClientRect().toJSON(),bodyOverflow:b.scrollHeight-b.clientHeight,bodyWide:b.scrollWidth-b.clientWidth,pageOverflow:e.scrollHeight-e.clientHeight,scroll:s.scrollHeight-s.clientHeight,scrollLeft:s.scrollLeft,scrollTop:s.scrollTop,ids:[...e.querySelectorAll('[id]')].map(x=>x.id)}});
    assert.ok(bounds.page.width<=width+1&&bounds.page.bottom<=bounds.nav.top+2&&bounds.nav.bottom<=height+1,JSON.stringify(bounds));assert.ok(bounds.bodyOverflow<=1&&bounds.bodyWide<=1&&bounds.pageOverflow<=1&&bounds.scroll<=1&&bounds.scrollTop===0&&bounds.scrollLeft===0,JSON.stringify(bounds));assert.deepEqual(bounds.ids,[]);
    sectionKinds.push(await visible.getAttribute('data-section'));bullets.push(...await visible.locator('.elfington-key-updates li strong').allTextContents());winners.push(...await visible.locator('.clubhouse-board tbody tr .avatar-name>span:last-child').allTextContents());article.push(...await visible.locator('.news-copy').allTextContents());reports.push(...await visible.locator('.final-village-report p').allTextContents());
    i++;assert.match(await counter.innerText(),new RegExp('^Page '+i+' of '));
    if(screens){fs.mkdirSync('opened-paper-proofs',{recursive:true});await p.waitForTimeout(250);await p.screenshot({path:'opened-paper-proofs/elfington-times-'+width+'-page-'+String(i).padStart(2,'0')+'.png'});}
    if(await next.isDisabled())break;await next.click();assert.ok(i<100,'pagination must terminate');await p.waitForTimeout(250);
   }
   return {bullets,winners,article,reports,sectionKinds,i};
  };
  assert.ok(await prev.isDisabled());const found=await collect(width<600);if(width===390)assert.ok(found.i<=3,"390px edition must fit in at most three meaningful pages: "+found.i);assert.equal(found.bullets.length,5);assert.deepEqual(found.winners,standard);assert.ok(found.article.join(' ').includes('Aurora')&&found.article.join(' ').includes('Frost')&&found.article.join(' ').includes('Holly'));assert.equal(found.reports.length,1);assert.equal(found.sectionKinds[0],'updates');assert.equal(found.sectionKinds.at(-1),'standings');
  await p.keyboard.press('ArrowLeft');assert.match(await counter.innerText(),new RegExp('^Page '+(found.i-1)+' of '));
  if(width<600){const stage=p.locator('.newspaper-stage');await stage.dispatchEvent('pointerdown',{pointerType:'touch',pointerId:11,clientX:220,clientY:150});await stage.dispatchEvent('pointerup',{pointerType:'touch',pointerId:11,clientX:100,clientY:154});assert.match(await counter.innerText(),new RegExp('^Page '+found.i+' of '));}
  if(width>=600){await p.keyboard.press("ArrowRight");assert.match(await counter.innerText(),new RegExp("^Page "+found.i+" of "));}
   if(width===320)assert.equal(await p.locator('.newspaper-page').evaluate(e=>e.getAnimations().length),0);
  // Real async renderer update: preserve the current section and all tied rows.
  const tied=Array.from({length:24},(_,i)=>({player_id:'tied-'+i,display_name:'The Extra Long Champion '+String(i).padStart(2,'0'),position:i<12?1:i<20?2:3,total_points:i<12?2500:i<20?2400:2300,events_finished:24}));
  await p.evaluate(v=>test.medals(v),tied);await p.waitForTimeout(120);
  assert.equal(await p.locator('.newspaper-page').getAttribute('data-section'),'standings');
  await p.evaluate(()=>{test.close();test.open()});await p.waitForTimeout(100);
  const extended=await collect(false);assert.equal(extended.bullets.length,5);assert.deepEqual(extended.winners,tied.map(x=>x.display_name));const articleText=extended.article.join(' ');tied.forEach(x=>assert.ok(articleText.includes(x.display_name),'missing article name: '+x.display_name));assert.equal(extended.reports.length,1);
  assert.equal(await p.locator('#todayEvent').count(),1);assert.equal(await p.locator('#todayLeaderboard').count(),1);
  await p.getByRole('button',{name:'Back to Cottage'}).click();assert.equal(await p.locator('#workshopNewspaper[open]').count(),0);assert.deepEqual(errors,[]);await p.close();console.log('PASS actual page-turning newspaper '+width+'px: '+found.i+' regular / '+extended.i+' tied sheets, all updates and winners, no scrolling/clipping, keys/touch, dynamic refresh, close');
 }
}finally{await browser.close()}
