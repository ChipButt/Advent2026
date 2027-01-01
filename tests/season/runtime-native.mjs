/* Live runtime calendar activation contract in synthetic browser only:
   hypothetical reviewed bundles, fake clock through Playwright (not app
   code), and no connection to Live or Workshop. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const webKit=process.env.SEASON_WEBKIT==='1';
const browser=await (webKit?webkit:chromium).launch(webKit?{headless:true}:{headless:true,executablePath:process.env.CHROMIUM,args:['--mute-audio']});
const origin='https://advent2026.chipinworks.co.uk';
const jan="/assets/elfington/seasons/2027-01/jan-test-v1/live.mjs",mar="/assets/elfington/seasons/2027-03/mar-test-v2/live.mjs";
const manifest=fs.readFileSync('assets/elfington/seasons/calendar.js','utf8')
 .replace('  "2027-02":Object.freeze({preview:Object.freeze({version:"feb-heart-v1",kind:"bundle"})}),','  "2027-02":{preview:{kind:"bundle",version:"feb-review-v1"},live:{kind:"bundle",version:"feb-unapproved-v1",approved:false}},"2027-03":{preview:{kind:"bundle",version:"mar-review-v3"},live:{kind:"bundle",version:"mar-test-v2",approved:true}},')
 .replace('live:Object.freeze({version:"january-2027-v1",approved:true,kind:"existing-january"})','live:Object.freeze({version:"jan-test-v1",approved:true,kind:"bundle"})');
const context=await browser.newContext({serviceWorkers:'block'}),page=await context.newPage(),requests=[];
await context.addInitScript(()=>{for(const key of ['AudioContext','webkitAudioContext'])Object.defineProperty(window,key,{configurable:true,value:undefined});if(window.HTMLMediaElement)HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()}});
try{
 await page.clock.install({time:new Date("2027-01-31T23:59:59.000Z")});
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());requests.push(u.pathname);
  if(u.origin!==origin)return route.abort();
  if(u.pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><script>window.calls=[];window.ELFLYMPICS_CONFIG={supabaseUrl:"https://jdijlpxqxiuanyyfflkh.supabase.co"};localStorage.setItem("preview-month","2027-03")</script><script src="/calendar.js"></script><script>ElfSeasonCalendar.startLive()</script>'});
  if(u.pathname==='/calendar.js')return route.fulfill({contentType:'application/javascript',body:manifest});
  if([jan,mar].includes(u.pathname))return route.fulfill({contentType:'application/javascript',body:`export function activate(context){window.calls.push(['start',context.monthKey,context.version,context.mode]);return ()=>window.calls.push(['stop',context.monthKey])}`});
  return route.fulfill({status:404,body:''});
 });
 await page.goto(origin+'/?month=2027-03&preview=2027-03');
 await page.waitForFunction(()=>window.calls.length===1);
 assert.deepEqual(await page.evaluate(()=>window.calls),[['start','2027-01','jan-test-v1','live']]);
 // Let the runtime's scheduled boundary wake, no user/manual push.
 await page.clock.runFor(1600);
 await page.waitForFunction(()=>window.calls.length===2);
 assert.deepEqual(await page.evaluate(()=>window.calls),[['start','2027-01','jan-test-v1','live'],['stop','2027-01']]);
 assert.equal(requests.some(x=>x.includes('feb-')),false);
 // Resume an existing tab after next month's real boundary.
 await page.clock.setSystemTime(new Date('2027-03-01T00:00:00Z'));
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
 await page.waitForFunction(()=>window.calls.length===3);
 assert.deepEqual(await page.evaluate(()=>window.calls[2]),['start','2027-03','mar-test-v2','live']);
 // March ends at 23:00 UTC because UK summer time has begun.
 await page.clock.setSystemTime(new Date('2027-03-31T22:59:59Z'));
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
 await page.clock.runFor(1600);
 await page.waitForFunction(()=>window.calls.length===4);
 assert.deepEqual(await page.evaluate(()=>window.calls[3]),['stop','2027-03']);
 assert.deepEqual(requests.filter(x=>x.endsWith('/live.mjs')),[jan,mar]);
 console.log("PASS active approved Live bundle starts by London calendar, unapproved February skipped, March activates on resume and stops at BST boundary; preview URL/storage ignored");
}finally{await browser.close();}
