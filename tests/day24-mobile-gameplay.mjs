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
 for(const [mode,width,height] of [['practice',320,568],['preview',390,844],['official',390,844]]){
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const page=await ctx.newPage(),errors=[];
  await page.route('**/game-v4.js?*',async r=>{const res=await r.fetch();const source=await res.text();await r.fulfill({response:res,body:source+'\n'+"window.__day24Test=()=>{\nconst result={paths:0,failed:[],solid:0,edges:[],unstuck:0,stalls:[]};\nconst saved=hero.group.position.clone(),mode=state.mode;state.mode='paused';hero.group.position.set(sleigh.x,deckHeight,sleigh.z);\nfor(const h of buildings){\nconst out=housePoint(h,0,4.85);\nfor(const x of [-2.45,-1.55,0,1.55,2.45])for(const z of [-1.75,-.45,.85,2.1]){\nconst p=housePoint(h,x,z);if(!canFoeWalk(p.x,p.z,.52))continue;\nlet route=findRoute(p.x,p.z,out.x,out.z),prev=[p.x,p.z];\nif(!route.length||Math.hypot(route.at(-1)[0]-out.x,route.at(-1)[1]-out.z)>.001||route.some(n=>{const fail=!clearFoePath(...prev,...n,.52);prev=n;return fail}))result.failed.push([h.x,h.z,x,z]);else result.paths++;\n}\nconst f=foes[0],p=housePoint(h,-2.45,-.45);if(canFoeWalk(p.x,p.z,.52)){f.group.position.set(p.x,0,p.z);f.path=[];f.pathTimer=0;f.attackTime=0;f.distractedUntil=0;f.chasing=false;for(let i=0;i<210&&buildingAt(f.group.position.x,f.group.position.z)===h;i++)updateFoes(1/30);if(buildingAt(f.group.position.x,f.group.position.z)!==h)result.unstuck++;else result.stalls.push([h.x,h.z]);}\n}\nfor(const p of treeBlockers.filter(p=>p.top)){if(!canWalk(p.x,p.z,.38,0)&&canWalk(p.x,p.z,.38,p.top)&&groundAt(p.x,p.z,p.top)===p.top)result.solid++;}\nresult.edges=[[3,0,0],[-3,0,0],[0,-3,0],[0,3,0],[0,3,Math.PI/2],[0,12,0]].map(([x,z,y])=>threatEdges(0,0,x,z,y));setThreatEdges(result.edges[0]);result.variance=getComputedStyle(document.getElementById('threatEdges')).getPropertyValue('--right');hero.group.position.copy(saved);state.mode=mode;return result;};" });});page.on('pageerror',e=>errors.push(String(e)));
  await page.route(origin+'/__fixture',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><div id=raceLoading><span id=raceLoadingText>Loading event...</span></div><button id=raceRetryBack hidden>Retry</button><iframe id=raceFrame style="visibility:hidden;width:100%;height:calc(100vh - 40px);border:0"></iframe>'}));
  // Server reproduces Cloudflare's real HTTP 308 and exact raw query.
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
  const frame=page.frames().find(z=>z.url().includes('/v4?'));
  const stats=await frame.evaluate(()=>window.__day24Test());console.log('Path and collision',mode,JSON.stringify(stats));assert.equal(stats.failed.length,0);assert.equal(stats.stalls.length,0);assert.ok(stats.paths>60);assert.equal(stats.solid,10);assert.ok(stats.unstuck>=6);assert.ok(stats.edges[0][1]>.7&&stats.edges[1][0]>.7&&stats.edges[2][2]>.7&&stats.edges[3][3]>.7&&stats.edges[4][0]>.7&&stats.edges[5].every(x=>x===0));assert.ok(Number(stats.variance)>.7);
  if(mode!=='official'){
    const run=f.locator('#runBtn');await run.dispatchEvent('pointerdown',{pointerType:'touch',pointerId:52,bubbles:true,cancelable:true});assert.equal(await run.getAttribute('aria-pressed'),'true');await run.dispatchEvent('pointerup',{pointerType:'touch',pointerId:52,bubbles:true});assert.equal(await run.getAttribute('aria-pressed'),'true');await run.dispatchEvent('pointerdown',{pointerType:'touch',pointerId:52,bubbles:true,cancelable:true});assert.equal(await run.getAttribute('aria-pressed'),'false');
    const joy=await f.locator('#joystick').boundingBox(),jump=await f.locator('#jumpBtn').boundingBox(),sprint=await run.boundingBox();assert.ok(joy.width>=105&&jump.width>=60&&sprint.width>=60);assert.ok(joy.x+joy.width<sprint.x&&sprint.x+sprint.width<jump.x);assert.ok(jump.x+jump.width<=width&&joy.y+joy.height<=height);
    await page.screenshot({path:'day24-mobile-'+width+'.png'});
  }
  await ctx.close();
 }
}finally{await browser.close()}
