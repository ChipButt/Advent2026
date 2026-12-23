import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';
const app=await fs.readFile('app.js','utf8'),game=await fs.readFile('games/christmas-village-hunt/game-v4.js','utf8'),index=await fs.readFile('index.html','utf8');
const timerSrc=game.slice(game.indexOf('function updateChallengeTime('),game.indexOf('function tick(){'));
const advance=new Function(timerSrc+';return updateChallengeTime')();
for(const hz of [10,20,60]){
 const s={mode:'running',playMode:'challenge',activeElapsed:220,time:20,carried:[{}],finalWarningAt:null};
 for(let i=0;i<10*hz;i++)advance(s,1/hz);
 assert.ok(s.finalWarningAt>=225&&s.finalWarningAt<=225+1/hz+.0001);assert.match(s.finalWarningText,/DELIVER YOUR PRESENTS/);const first=s.finalWarningAt;
 s.mode='paused';advance(s,100);assert.equal(s.finalWarningAt,first);s.mode='running';advance(s,.1);assert.equal(s.finalWarningAt,first);
}
const none={mode:'running',playMode:'challenge',activeElapsed:224,time:16,carried:[],finalWarningAt:null};advance(none,3);assert.equal(none.finalWarningAt,227);assert.match(none.finalWarningText,/COLLECT AND DELIVER NOW/);const late={...none,time:16,activeElapsed:224,finalWarningAt:null};advance(late,20);assert.equal(late.finalWarningAt,null);
console.log('15-second active clock fixtures pass 10/20/60fps, pause, once, carry/empty, skipped expiration.');
const origin='http://127.0.0.1:8080',base=origin+'/games/christmas-village-hunt/';
const strip=index.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
const hdrConfig=app.slice(app.indexOf('const sharedRaceHeaders='),app.indexOf('const raceSettingsAdapters='));
const hdrBind=app.slice(app.indexOf('let headerObserver=null;'),app.indexOf('function setInvadersRaceHeader('));
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
await fs.mkdir('guide-artifacts',{recursive:true});
try{
 for(const [width,height] of [[320,568],[390,844]]){
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.route(origin+'/__hud',r=>r.fulfill({contentType:'text/html',body:strip}));
  const probe='\nwindow.__hudTest={set15:(carried)=>{state.activeElapsed=224.9;state.time=15.1;state.carried=carried?[{i:0}]:[];state.finalWarningAt=null;state.finalWarningText="";},state:()=>({time:state.time,warning:state.finalWarningAt,score:state.score,mode:state.mode}),reset:()=>resetRun("challenge")};';
  await page.route('**/game-v4.js?*',r=>r.fulfill({contentType:'text/javascript',body:game+probe}));
  await page.goto(origin+'/__hud',{waitUntil:'domcontentloaded'});
  await page.evaluate(url=>{const d=document.getElementById('raceDialog');d.dataset.raceGame='christmas-village-hunt';d.style.setProperty('--race-width','1200px');d.showModal();document.getElementById('raceTitle').textContent='Christmas Village Hunt';document.getElementById('raceType').textContent='UNLIMITED PRACTICE';document.getElementById('raceFrame').src=url;},base+'v4.html?elfMode=practice&elfManaged=1&difficulty=medium');
  const f=page.frameLocator('#raceFrame');await f.locator('#startBtn').waitFor({state:'visible',timeout:90000});
  await page.waitForFunction(()=>{const d=document.getElementById('raceFrame').contentDocument;return d.getElementById('startBtn')&&!d.getElementById('startBtn').disabled},{},{timeout:90000});
  await page.evaluate(({hdrConfig,hdrBind})=>{const $=id=>document.getElementById(id),r={game:{key:'christmas-village-hunt'},done:false};const state={race:r};const doc=$('raceFrame').contentDocument;new Function('$','state','doc','r','installSharedRaceSettings',hdrConfig+'\n'+hdrBind+'\nbindSharedRaceHeader(doc,r);')($,state,doc,r,()=>{});doc.getElementById('startBtn').click();},{hdrConfig,hdrBind});
  await f.locator('#carryBadge').waitFor({state:'visible',timeout:30000});
  const layout=await page.evaluate(()=>{const doc=document.getElementById('raceFrame').contentDocument,q=s=>doc.querySelector(s),rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
   const c=q('#carryGiftIcon'),data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let count=0,minX=96,minY=96,maxX=0,maxY=0;
   for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>0){count++;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}
   return {carry:rect(q('#carryBadge')),map:rect(q('.sidehud')),controls:rect(q('.controls')),frame:rect(document.getElementById('raceFrame')),iconHidden:c.hidden,fallbackHidden:q('#carryGiftFallback').hidden,count,minX,minY,maxX,maxY,hudHidden:q('header.hud').getAttribute('aria-hidden')};
  });
  console.log(width,JSON.stringify(layout));
  assert.equal(layout.hudHidden,'true');assert.ok(!layout.iconHidden&&layout.fallbackHidden,'actual rendered model visible');
  assert.ok(layout.count>500&&layout.count<96*96&&layout.minX>0&&layout.minY>0&&layout.maxX<95&&layout.maxY<95,'transparent unclipped exact present render');
  assert.ok(layout.carry.y<=5&&layout.map.y<=5&&layout.carry.x<=5&&layout.frame.w-layout.map.right<=5);assert.ok(layout.carry.right<layout.map.x);
  await page.screenshot({path:'guide-artifacts/hud-'+width+'.png'});
  await page.evaluate(()=>document.getElementById('raceFrame').contentWindow.__hudTest.set15(true));
  await f.locator('#finalSecondsNotice.visible').waitFor({state:'visible',timeout:10000});
  assert.match(await f.locator('#finalSecondsNotice').textContent(),/15 SECONDS LEFT — DELIVER YOUR PRESENTS/);
  const alert=await page.evaluate(()=>{const d=document.getElementById('raceFrame').contentDocument,r=d.getElementById('finalSecondsNotice').getBoundingClientRect(),c=d.querySelector('.controls').getBoundingClientRect();return {bottom:r.bottom,controls:c.top};});
  assert.ok(alert.bottom<alert.controls,'warning above all touch controls');
  await page.screenshot({path:'guide-artifacts/alert-'+width+'.png'});
  const once=await page.evaluate(()=>document.getElementById('raceFrame').contentWindow.__hudTest.state().warning);await page.waitForTimeout(400);assert.equal(await page.evaluate(()=>document.getElementById('raceFrame').contentWindow.__hudTest.state().warning),once);
  await page.evaluate(()=>document.getElementById('raceFrame').contentWindow.__hudTest.reset());await f.locator('#finalSecondsNotice.visible').waitFor({state:'detached',timeout:10000});assert.equal(await page.evaluate(()=>document.getElementById('raceFrame').contentWindow.__hudTest.state().warning),null);
  await page.evaluate(()=>document.getElementById('raceFrame').contentWindow.__hudTest.set15(false));await f.locator('#finalSecondsNotice.visible').waitFor({state:'visible',timeout:10000});assert.match(await f.locator('#finalSecondsNotice').textContent(),/COLLECT AND DELIVER NOW/);
  assert.equal(errors.length,0,errors.join('\n'));await ctx.close();console.log(width+' actual embedded HUD, icon, warning and reset all passed');
 }
 // Real parent document, actual isolated tutorial iframe and real judge renderer.
 const ctx=await browser.newContext({viewport:{width:320,height:568},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.route(origin+'/__guide',r=>r.fulfill({contentType:'text/html',body:strip.replace('</head>','<script src="./assets/elflympics-ui/judges.js"></script></head>')}));
 await page.goto(origin+'/__guide',{waitUntil:'domcontentloaded'});
 await page.evaluate(url=>{
  const dialog=document.getElementById('eventModal')||document.querySelector('#eventDialog');if(dialog)dialog.showModal();
  const area=document.getElementById('demoCaptionArea');area.parentElement.hidden=false;const frame=document.getElementById('demoFrame');frame.style.cssText='width:320px;height:385px;border:0;';frame.src=url;
  window.demoEvidence=[];window.demoError=null;const judge=window.ElfJudges.create(area,{mode:'inline'});
  window.addEventListener('message',async e=>{
   if(e.source!==frame.contentWindow||e.origin!==location.origin||e.data?.demoToken!=='day24actual')return;
   if(e.data.type==='elf-demo-error'){window.demoError=e.data.error;return;}
   if(e.data.type==='elf-demo-replay'){window.demoDone=true;return;}
   if(e.data.type==='elf-demo-step'){
    const data=e.data;if(!window.demoEvidence.find(v=>v.id===data.id)){
     const ok=await judge.show({judge:'ad',side:'right',text:data.text});const b=judge.root.querySelector('.elf-judge-bubble').getBoundingClientRect(),h=area.getBoundingClientRect();
     window.demoEvidence.push({id:data.id,text:data.text,ok,bh:b.height,ah:h.height,overflow:b.height>h.height+2});
    }
   }
  });
 },base+'v4.html?elfDemo=1&elfWorkshop=1&elfMode=practice&elfGuided=1&demoToken=day24actual&demoSeed=12024&demoManual=0');
 await page.waitForFunction(()=>window.demoDone||window.demoError,{},{timeout:160000});
 const demo=await page.evaluate(()=>({e:window.demoEvidence,error:window.demoError,done:window.demoDone}));console.log(JSON.stringify(demo));assert.equal(demo.error,null);assert.equal(demo.done,true);assert.equal(demo.e.length,18);
 const all=demo.e.map(v=>v.text).join(' ');for(const term of [/four minutes/,/three hearts/,/10 base points/,/20 points/,/350 points/,/50 points plus/,/100 extra/,/50 points per remaining heart/,/0\.8/,/1\.3/,/official attempt/,/Sprint/,/Red screen edges/])assert.match(all,term);
 assert.ok(demo.e.every(v=>v.ok),'actual judge captions rendered');assert.ok(demo.e.every(v=>!v.overflow),'caption heights within 320px parent area');
 await page.screenshot({path:'guide-artifacts/tutorial-320.png'});assert.equal(errors.length,0,errors.join('\n'));await ctx.close();
 console.log('Actual guided tutorial 18 captions, controls, scoring and map progression passed.');
}finally{await browser.close()}
