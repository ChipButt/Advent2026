import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const app=fs.readFileSync('app.js','utf8'),html=fs.readFileSync('games/christmas-village-hunt/v4.html','utf8');
const origin='http://127.0.0.1:8080';
function extract(a,b){const i=app.indexOf(a),j=app.indexOf(b,i);assert(i>=0&&j>i);return app.slice(i,j)}
const guard=extract('function raceFrameMatches(','$("raceFrame").addEventListener("load"');
const listener=extract('$("raceFrame").addEventListener("load"','window.addEventListener("message",finishedGame)');
const wait=extract('function waitForGame(','async function recordPracticeLaunch');
const launch=extract('async function launchManagedGame(','function openEvent(');
const need=extract('function protectedRaceLoad(','function stopRaceLoadWatch');
const match=new Function('location',guard+'return raceFrameMatches')({origin,href:origin+'/'});
const base=origin+'/games/christmas-village-hunt/',q='?elfMode=practice&elfManaged=1&elfRaceDate=2026-12-24&elfLoadRetry=2',r={game:{key:'christmas-village-hunt'},frameUrl:base+'v4.html'+q};
for(const [url,ok] of [[r.frameUrl,true],[base+'v4'+q,true],[base+'v4'+q.replace('elfLoadRetry=2','elfLoadRetry=1'),false],[base+'v4'+q.replace('practice','official'),false],[base+'v3'+q,false],['https://elsewhere.invalid/games/christmas-village-hunt/v4'+q,false],[base+'v4'+q+'#x',false]])assert.equal(match(r,{URL:url}),ok);
assert.equal(match({...r,game:{key:'fourfold'}},{URL:base+'v4'+q}),false);
console.log('Exact Day24 canonical redirect accepted; wrong mode, origin, path, fragment, stale retry and other event rejected.');
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 for(const mode of ['practice','official']){
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.route(origin+'/__fixture',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><div id=raceLoading><span id=raceLoadingText>Loading event...</span></div><button id=raceRetryBack hidden>Retry</button><iframe id=raceFrame style="visibility:hidden;width:390px;height:780px;border:0"></iframe>'}));
  // Reproduce the production Pages 308 precisely; preserve the full raw query.
  await page.route('**/games/christmas-village-hunt/v4.html?*',r=>r.fulfill({status:308,headers:{Location:r.request().url().replace('/v4.html?','/v4?')}}));
  await page.route('**/games/christmas-village-hunt/v4?*',r=>r.fulfill({contentType:'text/html',body:html}));
  await page.goto(origin+'/__fixture');
  const attempt=mode==='official'?'&elfAttempt=00000000-0000-4000-8000-000000000024':'';
  const requested=base+'v4.html?elfMode='+mode+'&elfManaged=1&elfRaceDate=2026-12-24&difficulty=medium&elfLoadRetry=2'+attempt;
  await page.evaluate(({requested,mode,guard,listener,wait,launch,need})=>{
   const state={race:{game:{key:'christmas-village-hunt'},mode,day:24,frameUrl:requested,loadEpoch:2,loadFailed:false,launchStarted:false,done:false,options:{difficulty:'medium'}}};
   const $=id=>document.getElementById(id);
   window.fixtureState=state;
   // The actual source listener, stale-load guard, launch adapter and readiness code run together.
   new Function('$','state','entryStarts','stopRaceLoadWatch','recordPracticeLaunch','installRaceSelectionGuard','bindSharedRaceHeader','focusRaceGameplay','raceLoadFailure',need+'\n'+guard+'\n'+wait+'\n'+launch+'\n'+listener)($,state,{'christmas-village-hunt':'#startBtn'},()=>{},()=>Promise.resolve(),()=>{},()=>{window.bound=true},()=>{},(r,e,msg)=>{r.loadFailed=true;window.failure=msg});
   $('raceFrame').src=requested;
  },{requested,mode,guard,listener,wait,launch,need});
  const f=page.frameLocator('#raceFrame');
  await f.locator('#startOverlay.hidden').waitFor({state:'attached',timeout:90000});
  await page.waitForFunction(()=>window.bound===true,{},{timeout:10000});
  const result=await page.evaluate(()=>({current:document.getElementById('raceFrame').contentDocument.URL,requested:window.fixtureState.race.frameUrl,epoch:window.fixtureState.race.loadingEpoch,started:window.fixtureState.race.launchStarted,visible:document.getElementById('raceFrame').style.visibility,hidden:document.getElementById('raceLoading').hidden,failed:window.fixtureState.race.loadFailed}));
  assert.equal(result.current,requested.replace('/v4.html?','/v4?'));assert.equal(result.requested,requested);assert.equal(result.epoch,2);assert.equal(result.started,true);assert.equal(result.visible,'visible');assert.equal(result.hidden,true);assert.equal(result.failed,false);assert.equal(errors.length,0);
  console.log(mode+' actual redirected iframe load handler, WebGL game start, same query/attempt and hidden loading overlay passed.');
  await ctx.close();
 }
}finally{await browser.close()}
