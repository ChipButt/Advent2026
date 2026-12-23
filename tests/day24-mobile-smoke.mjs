import fs from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const app=fs.readFileSync('app.js','utf8');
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
async function setup(browser,mode){
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const page=await ctx.newPage(),fatal=[];
 page.on('pageerror',e=>{fatal.push(String(e));console.log('pageerror',String(e))});
 page.on('console',m=>{if(m.type()==='error')console.log('console error',m.text())});
 page.on('requestfailed',r=>console.log('request failed',r.url(),r.failure()?.errorText));
 await page.route(origin+'/__day24_fixture',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><div id=raceLoading>Loading event</div><iframe id=raceFrame style="visibility:hidden;width:390px;height:780px;border:0"></iframe>'}));
 await page.goto(origin+'/__day24_fixture');
 await page.evaluate(({mode})=>{document.getElementById('raceFrame').src='/games/christmas-village-hunt/v4.html?elfManaged=1&elfWorkshop=1&elfMode='+mode+'&elfRaceDate=2026-12-24&difficulty=medium';},{mode});
 const f=page.frameLocator('#raceFrame');await f.locator('#startBtn').waitFor({state:'attached',timeout:30000});
 return {ctx,page,f,fatal};
}
let browser=await chromium.launch({headless:true,args:flags});
try{
 for(let mode of ['practice','preview']){
  let {ctx,page,f,fatal}=await setup(browser,mode);
  try{
   let result=await page.evaluate(async ({waitSource,launchSource,mode})=>{
    const frame=document.getElementById('raceFrame'),r={game:{key:'christmas-village-hunt'},mode,day:24,loadEpoch:1,done:false,options:{difficulty:'medium'}};
    let f=new Function('$','protectedRaceLoad','currentRaceLoad','stopRaceLoadWatch','entryStarts','recordPracticeLaunch',waitSource+'\n'+launchSource+'return launchManagedGame;')(id=>document.getElementById(id),()=>true,()=>true,()=>{}, {'christmas-village-hunt':'#startBtn'},()=>Promise.resolve());
    await f(frame.contentDocument,r,1);
    return {started:r.launchStarted,loading:document.getElementById('raceLoading').hidden,visible:frame.style.visibility};
   },{waitSource,launchSource,mode});
   assert.deepEqual(result,{started:true,loading:true,visible:'visible'});await f.locator('#startOverlay.hidden').waitFor({state:'attached'});
   assert.match(await f.locator('#timer').innerText(),/^(4:00|3:5[0-9])$/); // Clock starts at four minutes.
   const snap=await f.locator('#world').screenshot({timeout:15000});assert(snap.length>5000,'3D scene screenshot blank');
   assert.equal(fatal.length,0);fs.writeFileSync('day24-'+mode+'.png',snap);console.log(mode+' mobile managed launch: real 3D canvas, ready click, overlay hidden, no uncaught errors');
  }finally{await ctx.close()}
 }
}finally{await browser.close()}
browser=await chromium.launch({headless:true,args:['--disable-webgl','--disable-dev-shm-usage']});
try{let {ctx,page,f}=await setup(browser,'practice');try{await f.locator('#startBtn[data-load-error]').waitFor({state:'attached',timeout:60000});const msg=await f.locator('#startBtn').getAttribute('data-load-error');assert.match(msg,/3D graphics could not start/);assert(await f.locator('#startBtn').isDisabled());const message=await page.evaluate(async waitSource=>{let r={game:{key:'christmas-village-hunt'},loadEpoch:1};let w=new Function('currentRaceLoad',waitSource+'return waitForGame;')(()=>true);try{await w(document.querySelector('iframe').contentDocument,'#startBtn',r)}catch(e){return e.message}},waitSource);assert.match(message,/3D graphics could not start/);console.log('No-WebGL mobile fails explicitly without launching or consuming practice.');}finally{await ctx.close()}}finally{await browser.close()}
