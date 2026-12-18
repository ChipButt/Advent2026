"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{chromium}=require("playwright-core");
const exe=[process.env.CHROME_BIN,"/usr/bin/google-chrome","/usr/bin/chromium","/opt/google/chrome/chrome"].filter(Boolean).find(fs.existsSync);
if(!exe)throw Error("Chromium binary missing");
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:exe,args:["--no-sandbox","--disable-dev-shm-usage"]});
 try{
  for(const size of [{width:390,height:844},{width:360,height:740}]){
   const page=await browser.newPage({viewport:size,isMobile:true,hasTouch:true,deviceScaleFactor:1});
   const errors=[],missing=[];page.on("pageerror",e=>errors.push(e.message));page.on("response",r=>{if(r.status()===404)missing.push(r.url());});
   const response=await page.goto("http://127.0.0.1:8787/snowball-knockdown/",{waitUntil:"networkidle"});
   assert.equal(response.status(),200);assert.match(await page.title(),/Snowball Knockdown/);
   assert.equal(await page.locator("#overlay").isVisible(),true);
   assert.match(await page.locator("#copy").innerText(),/catapult.*cans/i);
   await page.locator("#playBtn").click();
   assert.equal(await page.locator("#overlay").isVisible(),false);
   const box=await page.locator("#game").boundingBox();assert.ok(box.width>280&&box.height>340);
   const pos=(wx,wy)=>{const s=Math.min(box.width/420,box.height/600);return{x:box.x+(box.width-s*420)/2+wx*s,y:box.y+(box.height-s*600)/2+wy*s};};
   const initial=Number(await page.locator("#balls").innerText());
   const from=pos(91,445),to=pos(91-63.15789473684211,445+31.578947368421055);
   await page.mouse.move(from.x,from.y);await page.mouse.down();await page.mouse.move(to.x,to.y,{steps:12});await page.mouse.up();
   assert.equal(Number(await page.locator("#balls").innerText()),initial-1,"Drag and release expends one snowball");
   await page.locator("#pause").click();assert.equal(await page.locator("#settings").isVisible(),true);
   const paused=await page.locator("#score").innerText();await page.waitForTimeout(400);assert.equal(await page.locator("#score").innerText(),paused);
   await page.locator("#settingsClose").click();assert.equal(await page.locator("#settings").isVisible(),false);
   await page.screenshot({path:"snowball-knockdown/playing-"+size.width+".png"});
   await page.reload({waitUntil:"networkidle"});await page.locator("#playBtn").click();
   assert.equal(await page.locator("#round").innerText(),"1");assert.equal(await page.locator("#score").innerText(),"0");
   const restarted=Number(await page.locator("#balls").innerText());
   assert.ok(Number.isInteger(restarted)&&restarted>=2&&restarted<=3,"New random first round has valid starting ammunition");
   const dim=await page.evaluate(()=>({w:document.documentElement.scrollWidth,viewport:innerWidth,bottom:document.querySelector(".stage").getBoundingClientRect().bottom,h:innerHeight}));
   assert.ok(dim.w<=dim.viewport+3,"Horizontal overflow "+JSON.stringify(dim));
   assert.ok(dim.bottom<=dim.h+1,"Game stage below fold "+JSON.stringify(dim));
   assert.deepEqual(errors,[],"JavaScript errors");assert.deepEqual(missing,[],"Missing assets");
   console.log("PASS snowball touch play, hit, pause, restart, layout "+size.width+"x"+size.height,dim);
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
