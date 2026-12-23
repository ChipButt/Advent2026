import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const source=await fs.readFile('games/christmas-village-hunt/game-v4.js','utf8');
const origin='http://127.0.0.1:8080';
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try {
 for(const [width,height] of [[390,844],[320,568]]){
 const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const testProbe=`
 window.__sprintProbe=()=>({mode:state.mode,elapsed:state.elapsed,stamina:state.stamina,joyPointer,sprintPointer,touchSprint,joyX,joyY,position:hero?.group.position.toArray(),pressed:runBtn.getAttribute('aria-pressed'),sprinting:runBtn.classList.contains('sprinting'),keyShift:keys.has('ShiftLeft')||keys.has('ShiftRight'),grounded:state.grounded});
 window.__sprintSetup=()=>{for(let z=10;z<=23;z+=1)for(let x=-22;x<=22;x+=1){if(foes.some(f=>Math.hypot(f.group.position.x-x,f.group.position.z-z)<10))continue;let clear=true;for(let t=0;t<=10;t+=.25){for(const dx of [-.3,0,.3])if(buildingAt(x+dx,z-t)||!canWalk(x+dx,z-t,.38,0)||groundAt(x+dx,z-t,0)>.05){clear=false;break;}if(!clear)break;}if(clear){hero.group.position.set(x,0,z);canvasYaw=0;state.grounded=true;state.jumpVel=0;return [x,z];}}throw Error('No clear test lane in this practice map');};
 `;
 await page.route('**/game-v4.js?*',r=>r.fulfill({contentType:'text/javascript',body:source+testProbe}));
 await page.goto(origin+'/games/christmas-village-hunt/v4.html?elfMode=practice&elfManaged=1&elfRaceDate=2026-12-24&difficulty=easy',{waitUntil:'domcontentloaded'});
 await page.locator('#startBtn').waitFor({state:'visible',timeout:90000});
 await page.waitForFunction(()=>!document.getElementById('startBtn').disabled,{},{timeout:90000});
 await page.locator('#startBtn').tap();
 await page.waitForFunction(()=>window.__sprintProbe?.().mode==='running');
 console.log('clear lane',await page.evaluate(()=>window.__sprintSetup()));
 const session=await ctx.newCDPSession(page);
 const joy=await page.locator('#joystick').boundingBox(),run=await page.locator('#runBtn').boundingBox(),jump=await page.locator('#jumpBtn').boundingBox();
 const j={x:Math.round(joy.x+joy.width/2),y:Math.round(joy.y+joy.height*.17),id:11};
 const r={x:Math.round(run.x+run.width/2),y:Math.round(run.y+run.height/2),id:12};
 const b={x:Math.round(jump.x+jump.width/2),y:Math.round(jump.y+jump.height/2),id:13};
 const touch=(type,pts)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(p=>({...p,radiusX:6,radiusY:6,force:1}))});
 const probe=()=>page.evaluate(()=>window.__sprintProbe());
 const wait=async pred=>{try{await page.waitForFunction(pred,{},{timeout:7000});}catch(e){console.error('probe state',await probe(),String(pred));throw e;}};
 await touch('touchStart',[j]);
 await wait(()=>window.__sprintProbe().joyPointer!==null&&Math.abs(window.__sprintProbe().joyY)>.1);
 await touch('touchStart',[r]);
 await wait(()=>window.__sprintProbe().touchSprint&&window.__sprintProbe().sprinting);
 const sprintStart=await probe();
 await page.waitForFunction(v=>window.__sprintProbe().stamina<v-1.5,sprintStart.stamina,{timeout:10000});
 const sprintEnd=await probe();assert.ok(sprintEnd.stamina<sprintStart.stamina-1,'stamina consumed while sprinting');
 // Release only sprint finger: movement continues and stamina immediately recovers.
 await touch('touchEnd',[r]);
 await wait(()=>!window.__sprintProbe().touchSprint&&!window.__sprintProbe().sprinting&&window.__sprintProbe().sprintPointer===null&&window.__sprintProbe().joyPointer!==null);
 const walkStart=await probe();assert.equal(walkStart.pressed,'false');
 await page.waitForFunction(v=>window.__sprintProbe().stamina>v+0.6,walkStart.stamina,{timeout:10000});
 const walkEnd=await probe();const speed=(a,b)=>Math.hypot(...b.position.map((x,i)=>x-a.position[i]))/(b.elapsed-a.elapsed);console.log('observed simulation speeds',speed(sprintStart,sprintEnd),speed(walkStart,walkEnd));assert.ok(speed(sprintStart,sprintEnd)>speed(walkStart,walkEnd)*1.3,'sprint speed exceeds walking speed');assert.ok(walkEnd.stamina>walkStart.stamina+0.5,'stamina recovers immediately on sprint release');assert.ok(Math.hypot(...walkEnd.position.map((x,i)=>x-walkStart.position[i]))>.05,'movement continues after sprint release');
 console.log(width+' two physical touch pointers, sprint drained '+(sprintStart.stamina-sprintEnd.stamina).toFixed(2)+', walking recovered '+(walkEnd.stamina-walkStart.stamina).toFixed(2));
 // Repress sprint then release joystick only. Hold remains active; no stamina drain if stationary.
 await touch('touchStart',[r]);await wait(()=>window.__sprintProbe().touchSprint&&window.__sprintProbe().sprinting);
 await touch('touchEnd',[j]);await wait(()=>window.__sprintProbe().joyPointer===null&&!window.__sprintProbe().sprinting&&window.__sprintProbe().touchSprint);
 const idle=await probe();await page.waitForTimeout(500);assert.ok((await probe()).stamina>=idle.stamina,'stationary held sprint does not consume stamina');
 await touch('touchEnd',[]);await wait(()=>window.__sprintProbe().sprintPointer===null&&!window.__sprintProbe().touchSprint);
 // A real pointer cancellation clears sprint, even without a normal release.
 await touch('touchStart',[r]);await wait(()=>window.__sprintProbe().touchSprint);await touch('touchCancel',[]);await wait(()=>!window.__sprintProbe().touchSprint&&window.__sprintProbe().sprintPointer===null);
 // Defensive capture-lost and blur logic through actual event handlers.
 await page.evaluate(()=>{window.__sprintCaptureSeen=false;document.getElementById('runBtn').addEventListener('gotpointercapture',()=>window.__sprintCaptureSeen=true,{once:true});});
 await touch('touchStart',[r]);await wait(()=>window.__sprintProbe().touchSprint);
 await touch('touchMove',[{...r,x:r.x+14}]);await wait(()=>window.__sprintCaptureSeen);
 await page.evaluate(()=>{const p=window.__sprintProbe().sprintPointer;document.getElementById('runBtn').releasePointerCapture(p);});
 await touch('touchMove',[{...r,x:r.x-14}]);await wait(()=>window.__sprintProbe().sprintPointer===null&&!window.__sprintProbe().touchSprint);
 await touch('touchEnd',[]);
 // Jump still works; keyboard shift can be held/released on a touch-capable desktop.
 await page.evaluate(()=>window.__sprintSetup());
 await page.locator('#jumpBtn').tap();await wait(()=>!window.__sprintProbe().grounded);
 await page.keyboard.down('ArrowUp');await page.keyboard.down('Shift');await wait(()=>window.__sprintProbe().sprinting);
 const keyboardStart=await probe();await page.waitForFunction(v=>window.__sprintProbe().stamina<v-.5,keyboardStart.stamina,{timeout:10000});const keyboardEnd=await probe();assert.ok(keyboardEnd.stamina<keyboardStart.stamina);
 await page.keyboard.up('Shift');await wait(()=>!window.__sprintProbe().sprinting&&!window.__sprintProbe().keyShift);
 const released=await probe();await page.waitForFunction(v=>window.__sprintProbe().stamina>v+.25,released.stamina,{timeout:10000});assert.ok((await probe()).stamina>released.stamina);
 await page.keyboard.up('ArrowUp');
 assert.equal(errors.length,0,errors.join('\n'));await ctx.close();
 console.log(width+' cancellation, capture loss, no stale state, jump, keyboard Shift release passed.');
 }
}finally{await browser.close()}
console.log('All real WebGL touch sprint regressions passed.');
