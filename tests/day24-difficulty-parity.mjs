import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFile,mkdir } from 'node:fs/promises';
const app=await readFile('app.js','utf8'), game=await readFile('games/christmas-village-hunt/game-v4.js','utf8');
await mkdir('parity-artifacts',{recursive:true});
const extract=(src,a,b)=>{const x=src.indexOf(a),y=src.indexOf(b,x);assert.ok(x>=0&&y>x,a);return src.slice(x,y)};
// Execute the exact seeded terrain generator for all six village profiles.
const generator=extract(game,'const villageProfiles=','function chooseVillage()');
const layouts=new Function(generator+';return villageProfiles.map(p=>{const l=createVillageLayout(p);return {id:p.id,seed:p.seed,gifts:l.gifts.length,houses:l.houses.length,foes:l.starts.length,ground:l.gifts.filter(p=>!p[2]).length,elevated:l.gifts.filter(p=>p[2]>0).length}})')();
assert.equal(layouts.length,6);assert.equal(new Set(layouts.map(x=>x.seed)).size,6);
for(const l of layouts)assert.deepEqual([l.gifts,l.houses,l.foes,l.ground,l.elevated],[19,7,4,11,8]);
console.log('All six distinct seeded maps have identical gift/cottage/foe counts',JSON.stringify(layouts));
const exactRules=extract(game,'const ELF_DIFFICULTY=','const goalZone=');
const timeRule=extract(game,'function updateChallengeTime(','function tick()');
const check=new Function('state',exactRules+'\n'+timeRule+'\nreturn {diff:elfDifficulty,awardPoints,updateChallengeTime,deliveryTimeBonus}');
for(const [key,mult] of [['easy',.8],['medium',1],['hard',1.3]]){
 const state={mode:'running',playMode:'challenge',difficulty:key,score:0,baseScore:0,activeElapsed:0,time:240,carried:[]};
 const c=check(state);assert.equal(c.diff().multiplier,mult);
 for(const p of [10,20+120,50+60,350,100,150])c.awardPoints(p);
 assert.equal(state.baseScore,860);assert.equal(state.score,Math.round(860*mult));
 assert.equal(c.updateChallengeTime(state,15.5),false);assert.equal(state.time,224.5);
 state.mode='paused';assert.equal(c.updateChallengeTime(state,10),false);assert.equal(state.time,224.5);
 state.mode='running';assert.equal(c.updateChallengeTime(state,224.5),true);assert.equal(state.time,0);
}
const entrySelect=extract(app,'const entrySelect=','function entryImageChoices('),entry=extract(app,'function entryChooseMode(','async function launchEntry(');
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await page.route('**/*',r=>r.request().resourceType()==='script'||!r.request().url().startsWith('http://127.0.0.1:8080/')?r.abort():r.continue());
 await page.goto('http://127.0.0.1:8080/index.html',{waitUntil:'domcontentloaded'});
 await page.evaluate(({entrySelect,entry})=>{
  new Function(`const $=id=>document.getElementById(id),state={selected:null},raceHelp=false,isPublicOpen=()=>true,stopEntryDemo=()=>{},difficultyGames=new Set(["christmas-village-hunt","workshop-watch","word-salad"]),launchEntry=s=>window.selectedFixture=s.options;`+entrySelect+'\n'+entry+';window.chooseFixture=(key,mode)=>{state.selected={day:24,game:{key}};entryChooseMode(mode);};window.startFixture=entryStart;')();
  document.getElementById('eventDialog').showModal();
 },{entrySelect,entry});
 const opts=()=>page.locator('#entryDifficulty option').evaluateAll(xs=>xs.map(x=>[x.value,x.textContent]));
 for(const mode of ['practice','official']){
  await page.evaluate(mode=>window.chooseFixture('christmas-village-hunt',mode),mode);
  assert.deepEqual(await opts(),[['easy','Easy ×0.8'],['medium','Medium ×1'],['hard','Difficult ×1.3']]);
  assert.equal(await page.locator('#entryDifficulty').inputValue(),'medium');
  assert.equal(await page.locator('#setupIntro').isVisible(),true);
  for(const v of ['easy','medium','hard']){await page.locator('#entryDifficulty').selectOption(v);await page.evaluate(()=>window.startFixture());assert.equal(await page.evaluate(()=>window.selectedFixture.difficulty),v)}
  await page.screenshot({path:'parity-artifacts/difficulty-'+mode+'.png'});
 }
 for(const key of ['workshop-watch','word-salad']){
  await page.evaluate(key=>window.chooseFixture(key,'practice'),key);assert.deepEqual(await opts(),[['easy','Easy'],['medium','Medium'],['hard','Difficult']]);assert.equal(await page.locator('#setupIntro').isVisible(),false)
 }
 await page.close();
 console.log('Parent actual choose settings, both modes all values preserved, unrelated game options unchanged.');
 const hook=`\nwindow.__parity={info:()=>({village:profile.id,mode:state.playMode,time:state.time,lives:state.lives,target:targetCount,gifts:gifts.length,cottages:buildings.length,foes:foes.length,difficulty:state.difficulty,multiplier:elfDifficulty().multiplier,detect:elfDifficulty().detect,max:elfDifficulty().max,restartHidden:$('restartBtn').hidden,retryHidden:$('retryBtn').hidden}),check:()=>{state.mode='paused';for(const n of [10,140,110,350,100,150])awardPoints(n);const score=state.score,base=state.baseScore;state.lives=2;state.sleighGifts=1;const heartPoints=remainingHeartPoints('time');state.mode='running';state.activeElapsed=0;state.time=240;const expired=updateChallengeTime(state,240);const time=state.time;state.mode='paused';resetRun('explore');return{score,base,heartPoints,expired,time,afterMode:state.mode,afterPlay:state.playMode,afterScore:state.score};}};`;
 // Actual complete WebGL initialization on the local test server, with exact
 // module bytes plus a fixture-only introspection hook. No application login,
 // no database and no parent event reservation. All 3×3 launch cases.
 for(const [mode,v,mult] of ['practice','preview','official'].flatMap(m=>[['easy',.8],['medium',1],['hard',1.3]].map(([v,x])=>[m,v,x]))){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const pg=await ctx.newPage();const errors=[];pg.on('pageerror',e=>errors.push(String(e)));
  await ctx.addInitScript(()=>{try{localStorage.setItem('elf-village-practice-map-v8','0')}catch{}});
  await pg.route('**/game-v4.js?*',r=>r.fulfill({contentType:'application/javascript',body:game+hook}));
  await pg.goto('http://127.0.0.1:8080/games/christmas-village-hunt/v4.html?elfManaged=1&elfMode='+mode+'&difficulty='+v+'&elfRaceDate=2026-12-24'+(mode==='official'?'&elfAttempt=00000000-0000-4000-8000-000000000024':''),{waitUntil:'domcontentloaded'});
  await pg.waitForFunction(()=>document.getElementById('startBtn')&&!document.getElementById('startBtn').disabled&&window.__parity,{},{timeout:90000});
  await pg.locator('#startBtn').click();
  const info=await pg.evaluate(()=>window.__parity.info());assert.equal(info.mode,'challenge');assert.equal(info.village,mode==='practice'?'lantern-square':'santas-secret-village');assert.ok(info.time<=240&&info.time>235);assert.deepEqual([info.lives,info.target,info.gifts,info.cottages,info.foes],[3,12,19,7,4]);assert.equal(info.difficulty,v);assert.equal(info.multiplier,mult);
  const result=await pg.evaluate(()=>window.__parity.check());assert.equal(result.score,Math.round(860*mult));assert.equal(result.base,860);assert.equal(result.heartPoints,100);assert.equal(result.expired,true);assert.equal(result.time,0);assert.equal(result.afterPlay,'challenge');
  if(mode==='official'){assert.equal(info.restartHidden,true);assert.equal(info.retryHidden,true);assert.equal(result.afterMode,'paused');assert.equal(result.afterScore,result.score)}else{assert.equal(result.afterMode,'running');assert.equal(result.afterScore,0)}
  assert.equal(errors.length,0,errors.join('; '));console.log(mode,v,JSON.stringify(info),JSON.stringify(result));await ctx.close();
 }
}finally{await browser.close()}
console.log('PASS actual 9 managed game launches; equal rules/timer/bonuses/factors; official-only restart restriction; map variety maintained.');
