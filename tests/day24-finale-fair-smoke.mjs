import fs from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const app=fs.readFileSync('app.js','utf8'), gameSource=fs.readFileSync('games/christmas-village-hunt/game-v4.js','utf8'), index=fs.readFileSync('index.html','utf8');
const timerSource=gameSource.slice(gameSource.indexOf('function updateChallengeTime'),gameSource.indexOf('function tick(){'));
const updateTime=new Function(timerSource+'return updateChallengeTime')();
for(const fps of [10,20,60]){const state={mode:'running',playMode:'challenge',activeElapsed:0,time:240};let n=0;while(!updateTime(state,1/fps)){n++;assert(n<240*fps+5)}assert(Math.abs((n+1)/fps-240)<.11);assert.equal(state.time,0)}
const paused={mode:'paused',playMode:'challenge',activeElapsed:60,time:180};assert.equal(updateTime(paused,600),false);assert.equal(paused.time,180);paused.mode='running';updateTime(paused,1);assert.equal(paused.time,179);
console.log('Real active countdown: 240s at 10, 20 and 60fps, paused time excluded.');
const links=[...index.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)].map(m=>m[0]).join('\n'),styles=[...index.matchAll(/<style[^>]*>[\s\S]*?<\/style>/g)].map(m=>m[0]).join('\n');
const dialog=index.slice(index.indexOf('<dialog id="raceDialog"'),index.indexOf('</dialog>',index.indexOf('<dialog id="raceDialog"'))+9);
const fixture='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'+links+styles+'</head><body class="elf-cozy-ui elf-w3 elf-frost-ui">'+dialog+'</body></html>';
const bindSource=app.slice(app.indexOf('function bindSharedRaceHeader('),app.indexOf('function setInvadersRaceHeader('));
function fn(name,next){let a=app.indexOf('function '+name+'('),b=app.indexOf(next,a);assert(a>=0&&b>a,name);return app.slice(a,b)}
const waitSource=fn('waitForGame','async function recordPracticeLaunch');
const launchSource='async '+fn('launchManagedGame','function openEvent(');
const retrySource=fn('retryRaceLoad','function waitForGame(');
let now=0,callback;
let wait=new Function('Date','setInterval','clearInterval','currentRaceLoad',waitSource+'return waitForGame')({now:()=>now},f=>{callback=f;return 1},()=>{},()=>true);
let disabled={disabled:true,dataset:{},getClientRects:()=>[1],closest:()=>null};
let doc={querySelector:()=>disabled};
let village={game:{key:'christmas-village-hunt'},loadEpoch:1};
let p=wait(doc,'#startBtn',village);now=40000;callback();disabled.disabled=false;callback();assert.equal(await p,disabled);
disabled.disabled=true;now=0;p=wait(doc,'#startBtn',{game:{key:'fourfold'},loadEpoch:1});now=25001;callback();await assert.rejects(p,/Game did not become ready/);
now=0;disabled.dataset.loadError='3D graphics unavailable';p=wait(doc,'#startBtn',village);callback();await assert.rejects(p,/3D graphics unavailable/);
let arm=0,release=0,frame={src:'',contentWindow:{}},r={game:{key:'christmas-village-hunt'},mode:'official',owner:'fixture',attemptId:'same',day:24,loadFailed:true,launchStarted:false,loadEpoch:1,frameUrl:'http://localhost/fixture?elfAttempt=same'},state={race:r,session:{user:{id:'fixture'}}};
let retry=new Function('state','location','protectedRaceLoad','releaseVillageFrame','$','armRaceLoad',retrySource+'return retryRaceLoad')(state,{href:'http://localhost'},()=>true,()=>release++,()=>frame,()=>arm++);
retry();assert.equal(arm,1);assert.equal(release,1);assert.equal(new URL(frame.src).searchParams.get('elfAttempt'),'same');assert.equal(new URL(frame.src).searchParams.get('elfLoadRetry'),'2');
console.log('Village-only timeout, immediate explicit load failure, other event timeout unchanged, official retry keeps exact reservation.');
const flags=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'];
const origin='http://127.0.0.1:8080';
async function setup(browser,mode,width=390,height=844,instrument=false){
 const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const page=await ctx.newPage(),fatal=[];
 if(instrument)await page.route('**/games/christmas-village-hunt/game-v4.js?*',async route=>{const response=await route.fetch();const body=(await response.text())+'\nwindow.__day24test={state,resetRun,finishRun,pause,resume};';await route.fulfill({response,body});});
 page.on('pageerror',e=>{fatal.push(String(e));console.log('pageerror',String(e))});
 page.on('console',m=>{if(m.type()==='error')console.log('console error',m.text())});
 page.on('requestfailed',r=>console.log('request failed',r.url(),r.failure()?.errorText));
 await page.route(origin+'/__day24_fixture',route=>route.fulfill({contentType:'text/html',body:fixture}));
 await page.goto(origin+'/__day24_fixture');
 await page.evaluate(({mode})=>{const d=document.getElementById('raceDialog');d.dataset.raceGame='christmas-village-hunt';d.style.setProperty('--race-width','1200px');document.getElementById('raceTitle').textContent='Christmas Village Hunt';document.getElementById('raceType').textContent='PRACTICE · WORKSHOP TEST';document.getElementById('raceLoading').hidden=false;document.getElementById('raceFrame').style.visibility='hidden';d.showModal();window.finished=[];addEventListener('message',e=>{if(e.data?.type==='elflympics-finish')window.finished.push(e.data)});document.getElementById('raceFrame').src='/games/christmas-village-hunt/v4.html?elfManaged=1&elfWorkshop=1&elfMode='+mode+'&elfRaceDate=2026-12-24&difficulty=medium'+(mode==='official'?'&elfAttempt=00000000-0000-4000-8000-000000000024':'');},{mode});
 const f=page.frameLocator('#raceFrame');await f.locator('#startBtn').waitFor({state:'attached',timeout:30000});
 return {ctx,page,f,fatal};
}
let browser=await chromium.launch({headless:true,args:flags});
try{
 for(let [mode,w,h] of [['practice',390,844],['preview',320,568]]){
  let {ctx,page,f,fatal}=await setup(browser,mode,w,h);
  try{
   let result=await page.evaluate(async ({waitSource,launchSource,bindSource,mode})=>{
    const frame=document.getElementById('raceFrame'),r={game:{key:'christmas-village-hunt'},mode,day:24,loadEpoch:1,done:false,options:{difficulty:'medium'}};
    let f=new Function('$','protectedRaceLoad','currentRaceLoad','stopRaceLoadWatch','entryStarts','recordPracticeLaunch',waitSource+'\n'+launchSource+'return launchManagedGame;')(id=>document.getElementById(id),()=>true,()=>true,()=>{}, {'christmas-village-hunt':'#startBtn'},()=>Promise.resolve());
    await f(frame.contentDocument,r,1);
    new Function('state','$','clearSharedRaceHeader','sharedRaceHeaders','sharedRaceStats','installSharedRaceSettings',bindSource+'return bindSharedRaceHeader;')({race:r},id=>document.getElementById(id),()=>{}, {'christmas-village-hunt':['header.hud','#pauseBtn','stats']},{'christmas-village-hunt':[['Time','#timer'],['Sleigh','#gifts'],['Carry','#carryCount'],['Score','#score'],['Lives','#hearts'],['Trees','#treeCount']]},()=>{})(frame.contentDocument,r);
    return {started:r.launchStarted,loading:document.getElementById('raceLoading').hidden,visible:frame.style.visibility};
   },{waitSource,launchSource,bindSource,mode});
   assert.deepEqual(result,{started:true,loading:true,visible:'visible'});await f.locator('#startOverlay.hidden').waitFor({state:'attached'});
   assert.match(await f.locator('#timer').textContent(),/^(4:00|3:5[0-9])$/); // Clock starts at four minutes.
   const rects=await page.evaluate(()=>{const frame=document.querySelector('#raceFrame'),doc=frame.contentDocument,rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}},q=id=>rect(doc.getElementById(id));return {iframe:rect(frame),header:rect(document.querySelector('.race-head')),width:doc.documentElement.clientWidth,height:doc.documentElement.clientHeight,scrollWidth:doc.documentElement.scrollWidth,scrollHeight:doc.documentElement.scrollHeight,joy:q('joystick'),jump:q('jumpBtn'),sprint:q('runBtn'),map:q('map')}}); 
   assert(rects.header.bottom<=rects.iframe.y+1,'Parent header overlaps canvas');
   assert(rects.scrollWidth<=rects.width+1&&rects.scrollHeight<=rects.height+1,'Frame overflow '+JSON.stringify(rects));
   for(const a of [rects.joy,rects.jump,rects.sprint])assert(a.w>=44&&a.h>=44&&a.x>=0&&a.right<=rects.width+.5&&a.y>=0&&a.bottom<=rects.height-5,'Touch bounds '+JSON.stringify(rects));
   assert(rects.joy.right+12<rects.sprint.x&&rects.sprint.right<rects.jump.x&&rects.map.bottom<rects.jump.y,'Touch controls overlap');
   console.log(w+'x'+h+' actual parent race banner + frame bounds: '+JSON.stringify(rects));
   const snap=await page.screenshot({timeout:25000});assert(snap.length>5000,'3D scene screenshot blank');fs.writeFileSync('day24-'+w+'-'+mode+'.png',snap);
   // Real touchscreen jump and sustained sprint with joystick movement.
   const jump=rects.jump,sprint=rects.sprint,joy=rects.joy,frame=rects.iframe;
   await page.touchscreen.tap(frame.x+jump.x+jump.w/2,frame.y+jump.y+jump.h/2);
   await f.locator('#jumpBtn.airborne').waitFor({state:'attached',timeout:2500});
   await f.locator('#jumpBtn:not(.airborne)').waitFor({state:'attached',timeout:20000});
   const cdp=await ctx.newCDPSession(page);
   const pts=[{x:frame.x+joy.x+joy.w/2,y:frame.y+joy.y+joy.h*.23,id:1},{x:frame.x+sprint.x+sprint.w/2,y:frame.y+sprint.y+sprint.h/2,id:2}];
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pts});
   await f.locator('#runBtn.sprinting').waitFor({state:'attached',timeout:15000});
   const move=await f.locator('#knob').getAttribute('style');assert(move&&!/translate\(0(?:px)?,\s*0(?:px)?\)/.test(move),'Joystick did not move');
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await f.locator('#runBtn:not(.sprinting)').waitFor({state:'attached',timeout:15000});
   console.log(w+'x'+h+' real touch jump, joystick movement, sprint hold/release passed');
   assert.equal(fatal.length,0);fs.writeFileSync('day24-'+w+'-'+mode+'.png',snap);console.log(mode+' mobile managed launch: real 3D canvas, ready click, overlay hidden, no uncaught errors');
  }finally{await ctx.close()}
 }

// Test-only instrumentation serves the actual candidate module with one synthetic local debug export.
// The live repo module is never modified and no backend URL is opened.
for(const mode of ['official','practice']){
 const {ctx,page,f,fatal}=await setup(browser,mode,390,844,true);
 try{
  await page.evaluate(async ({waitSource,launchSource,mode})=>{
    const frame=document.getElementById('raceFrame'),r={game:{key:'christmas-village-hunt'},mode,day:24,loadEpoch:1,done:false,options:{difficulty:'medium'}};
    let f=new Function('$','protectedRaceLoad','currentRaceLoad','stopRaceLoadWatch','entryStarts','recordPracticeLaunch',waitSource+'\n'+launchSource+'return launchManagedGame;')(id=>document.getElementById(id),()=>true,()=>true,()=>{}, {'christmas-village-hunt':'#startBtn'},()=>Promise.resolve());
    await f(frame.contentDocument,r,1);
  },{waitSource,launchSource,mode});
  const result=await page.evaluate(mode=>{
    const frame=document.getElementById('raceFrame'),win=frame.contentWindow,doc=frame.contentDocument,d=win.__day24test;
    d.state.score=321;d.state.baseScore=321;d.state.activeElapsed=41;d.state.time=199;
    win.dispatchEvent(new win.Event('blur'));const paused=d.state.mode==='paused',restartHidden=doc.getElementById('restartBtn').hidden,retryHidden=doc.getElementById('retryBtn').hidden,restartDisplay=win.getComputedStyle(doc.getElementById('restartBtn')).display;
    doc.getElementById('restartBtn').click();d.resetRun('challenge');const after={score:d.state.score,mode:d.state.mode,time:d.state.time};
    if(mode==='official'){d.resume();d.finishRun('time');d.finishRun('time');doc.getElementById('retryBtn').click();d.resetRun('challenge');}
    return {paused,restartHidden,retryHidden,restartDisplay,after,finalMode:d.state.mode,finalScore:d.state.score}
  },mode);
  if(mode==='official'){
    assert(result.paused&&result.restartHidden&&result.retryHidden&&result.restartDisplay==='none');assert.deepEqual(result.after,{score:321,mode:'paused',time:199});
    assert.equal(result.finalMode,'ended');assert.equal(result.finalScore,321);
    await page.waitForFunction(()=>window.finished.length===1,{timeout:4000});
    const msgs=await page.evaluate(()=>window.finished);assert.equal(msgs.length,1);assert.equal(msgs[0].attemptId,'00000000-0000-4000-8000-000000000024');assert.equal(msgs[0].score,321);
  }else{assert(result.paused&&!result.restartHidden&&!result.retryHidden);assert.equal(result.after.score,0);assert.equal(result.after.mode,'running');assert.equal(result.after.time,240)}
  assert.equal(fatal.length,0);console.log(mode+' native pause, direct Restart handler, direct reset guard, '+(mode==='official'?'one final message with inert attempt ID':'practice reset allowed')+' verified.');
 }finally{await ctx.close()}
}
}finally{await browser.close()}
browser=await chromium.launch({headless:true,args:['--disable-webgl','--disable-dev-shm-usage']});
try{let {ctx,page,f}=await setup(browser,'practice');try{await f.locator('#startBtn[data-load-error]').waitFor({state:'attached',timeout:60000});const msg=await f.locator('#startBtn').getAttribute('data-load-error');assert.match(msg,/3D graphics could not start/);assert(await f.locator('#startBtn').isDisabled());const message=await page.evaluate(async waitSource=>{let r={game:{key:'christmas-village-hunt'},loadEpoch:1};let w=new Function('currentRaceLoad',waitSource+'return waitForGame;')(()=>true);try{await w(document.querySelector('iframe').contentDocument,'#startBtn',r)}catch(e){return e.message}},waitSource);assert.match(message,/3D graphics could not start/);console.log('No-WebGL mobile fails explicitly without launching or consuming practice.');}finally{await ctx.close()}}finally{await browser.close()}
