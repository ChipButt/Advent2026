/* Future bundle contract, intentionally synthetic: no actual February/March
   module is installed and nothing in the production manifest is modified. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const webKit=process.env.SEASON_WEBKIT==='1';
const browser=await (webKit?webkit:chromium).launch(webKit?{headless:true}:{headless:true,executablePath:process.env.CHROMIUM,args:['--mute-audio']});
const origin='https://elflympics-workshop-2026.pages.dev',tester='f19ae133-3e32-4da0-ac5b-78f0bba0ecff';
const previewPath='/assets/elfington/seasons/2027-03/mar-test-v1/preview.html';
const scriptPath=previewPath.replace('preview.html','preview-test.js');
const csp=fs.readFileSync('_headers','utf8').split('\n').find(l=>l.trimStart().startsWith('Content-Security-Policy:')).trim().replace(/^Content-Security-Policy: /,'');
const manifest=fs.readFileSync('assets/elfington/seasons/calendar.js','utf8').replace('const RELEASES=testManifest||Object.freeze({','const RELEASES=testManifest||Object.freeze({\n"2027-03":Object.freeze({preview:Object.freeze({kind:"bundle",version:"mar-test-v1"})}),');
const launcher=fs.readFileSync('assets/elfington/seasons/preview.js','utf8');
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
await context.addInitScript(()=>{for(const key of ['AudioContext','webkitAudioContext'])Object.defineProperty(window,key,{configurable:true,value:undefined});if(window.HTMLMediaElement)HTMLMediaElement.prototype.play=function(){this.muted=true;return Promise.resolve()}});
const page=await context.newPage();let networkAttempts=0;
try{
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());
  if(u.origin!==origin){networkAttempts++;return route.abort();}
  if(u.pathname==='/'){return route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset=utf-8><div id="account">private synthetic account</div><script>window.ELFLYMPICS_CONFIG={environment:"staging",isolated:true,supabaseUrl:"https://qkxjvcsnqgpgpdwvdron.supabase.co"};localStorage.setItem("dummy-account","private");</script><script src="/calendar.js"></script><script src="/launcher.js"></script>'});}
  if(u.pathname==='/calendar.js')return route.fulfill({contentType:'application/javascript',body:manifest});
  if(u.pathname==='/launcher.js')return route.fulfill({contentType:'application/javascript',body:launcher});
  if(u.pathname===previewPath)return route.fulfill({headers:{'Content-Type':'text/html','Content-Security-Policy':csp,'Referrer-Policy':'no-referrer'},body:'<!doctype html><meta charset=utf-8><p id="proof">waiting</p><script src="preview-test.js"></script>'});
  if(u.pathname===scriptPath)return route.fulfill({contentType:'application/javascript',body:`(async()=>{const proof={scriptLoaded:true,parentBlocked:false,storageBlocked:false,cookieBlocked:false,networkBlocked:false,context:new URLSearchParams(location.search).get("mode")};try{void parent.document.querySelector('#account')}catch{proof.parentBlocked=true}try{void localStorage.getItem('dummy-account')}catch{proof.storageBlocked=true}try{void document.cookie}catch{proof.cookieBlocked=true}try{await fetch('/should-not-be-called')}catch{proof.networkBlocked=true}document.querySelector('#proof').textContent=JSON.stringify(proof)})()`});
  if(u.pathname==='/should-not-be-called')networkAttempts++;
  return route.fulfill({status:404,body:''});
 });
 await page.goto(origin+'/');
 assert.equal(await page.evaluate(({tester})=>ElfSeasonPreview.open(tester,()=>true,()=>{}),{tester}),true);
 const dialog=page.locator('#seasonPreviewDialog'),select=dialog.locator('#seasonPreviewMonth');
 await select.selectOption('2027-03');
 assert.match(await dialog.locator('#seasonPreviewState').innerText(),/ready for review/);
 await dialog.locator('#seasonPreviewOpen').click();
 const frame=dialog.locator('iframe');assert.equal(await frame.getAttribute('sandbox'),'allow-scripts');
 const src=new URL(await frame.getAttribute('src'));assert.equal(src.pathname,previewPath);assert.equal(src.searchParams.get('version'),'mar-test-v1');assert.equal(src.searchParams.get('month'),'2027-03');assert.equal(src.searchParams.has('owner'),false);
 const proof=dialog.frameLocator('iframe').locator('#proof');
 await proof.waitFor();await proof.waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('#seasonPreviewDialog iframe')!==null);
 await proof.filter({hasText:'"networkBlocked":true'}).waitFor({timeout:10000});
 assert.deepEqual(JSON.parse(await proof.innerText()),{scriptLoaded:true,parentBlocked:true,storageBlocked:true,cookieBlocked:true,networkBlocked:true,context:'workshop-preview'});
 assert.equal(networkAttempts,0,'CSP allowed a real API request');
 await select.selectOption('2027-04');assert.equal(await frame.count(),0);assert.match(await dialog.locator('#seasonPreviewState').innerText(),/not ready/);
 assert.equal(await page.evaluate(()=>localStorage.getItem('dummy-account')),'private');
 console.log('PASS future preview classic script works; sandbox denies parent/account storage/cookies; CSP denies API; switching disposes frame');
}finally{await browser.close();}
