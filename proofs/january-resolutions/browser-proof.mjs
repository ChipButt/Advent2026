import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {db,one,enable,A,B} from './browser-db.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--mute-audio']});
const tmp=process.env.PROOF_OUTPUT||'/tmp/january-resolution-ui';
fs.mkdirSync(tmp,{recursive:true});
const host='https://resolution-fixture.invalid';
const script='<script>let villageLoaded=true,current="me",villageMode=false,zoomZone=false,introView=false,villageSceneActive=true,giftPanelOpen=false;let state={plots:{me:{companion:true}}};const $=id=>document.getElementById(id);let giftIconState=()=>{};function openPet(){}function showVillage(){}async function openOwnedGiftPicker(){}async function closeGiftInbox(){}async function villageRequest(op,args={}){return parent.rpc(op,args)}</script>';
const pageHTML='<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font-family:sans-serif;background:#5ab1b0}#overview{height:100dvh;position:relative}</style><div id="overview"></div>'+script+'<script src="resolutions.js"></script><script>installResolutions()</script>';
const keys=['visit-players','own-companion-care','give-gift','gym-workout','sauna-relax'];
try {
 for(const [w,h] of [[320,425],[390,650]]){
 const ctx=await browser.newContext({viewport:{width:w,height:h}}),page=await ctx.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.exposeFunction('rpc',async(op,args)=>{if(op==='resolutionState')return one('select public.elf_resolutions_state()');if(op==='resolutionChoose')return one('select public.elf_resolutions_choose($1::text[])',[args.p_keys]);throw Error(op);});
 await page.route(host+'/**',async route=>{
 const u=new URL(route.request().url());
 if(u.pathname==='/')return route.fulfill({contentType:'text/html',body:'<style>body{margin:0}iframe{width:100vw;height:100vh;border:0}</style><iframe src="/assets/village-house/test.html"></iframe>'});
 if(u.pathname.endsWith('test.html'))return route.fulfill({contentType:'text/html',body:pageHTML});
 const file=path.join(process.cwd(),u.pathname);
 if(fs.existsSync(file)&&fs.statSync(file).isFile())return route.fulfill({path:file,...(file.endsWith('.js')?{contentType:'application/javascript; charset=utf-8'}:{})});
 return route.abort();
 });
 await page.goto(host);const frame=page.frameLocator('iframe');
 await frame.locator('#resolutionButton').waitFor({state:w===320?'hidden':'visible'});
 if(w===320){assert.equal(await one("select (public.elf_resolutions_state()->>'enabled')::bool"),false);await enable();await frame.locator('#overview').evaluate(()=>window.dispatchEvent(new Event('elf-wellness-proof')));await frame.locator('#overview').evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await frame.locator('#resolutionButton').waitFor({state:'visible'});}
 await frame.locator('#resolutionButton').click();
 if(w===320){assert.equal(await frame.locator('.res-choice').count(),7);for(const k of keys)await frame.locator('.res-choice[data-resolution="'+k+'"]').click();await page.screenshot({path:path.join(tmp,'selection-'+w+'.png')});await frame.locator('.res-primary').click();await frame.locator('.res-row').first().waitFor();assert.deepEqual((await one('select public.elf_resolutions_state()')).selection.sort(),keys.slice().sort());await one("select public.elf_village_gift_send($1,'demo',1,$2)",[B,randomUUID()]);await frame.locator('#overview').evaluate(()=>window.dispatchEvent(new CustomEvent('elf-wellness-proof',{detail:{kind:'complete'}})));}
 await frame.locator('.res-row.completed[data-resolution="give-gift"]').waitFor();
 assert.equal(await frame.locator('[data-total]').textContent(),'×1.1');assert.match(await frame.locator('[data-timer="give-gift"]').textContent(),/^(2:00:00|1:59:[0-5][0-9])$/);
 const paper=await frame.locator('.res-paper').boundingBox();assert.ok(paper.width<=w&&paper.height<=h);
 const checks=await frame.locator('.res-row').evaluateAll(rows=>rows.map(r=>({sw:r.scrollWidth,cw:r.clientWidth})));assert.ok(checks.every(x=>x.sw<=x.cw+1),JSON.stringify(checks));
 await page.screenshot({path:path.join(tmp,'progress-'+w+'.png')});assert.deepEqual(errors,[]);await ctx.close();console.log('PASS',w,h,'disabled gate, server selection and recorded gift boost, responsive progress');
 }
} finally {await browser.close();await db.close();}
