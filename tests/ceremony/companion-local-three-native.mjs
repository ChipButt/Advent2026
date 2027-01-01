import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.cwd(),host='https://companion-local-fixture.invalid';
const vendor='assets/companion-rig/vendor/three-r170';
const manifest=fs.readFileSync(path.join(root,vendor,'DEPENDENCIES.txt'),'utf8');
for(const [_,sha,rel] of manifest.matchAll(/^([a-f0-9]{64})  (.+)$/gm))assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root,vendor,rel))).digest('hex'),sha,rel);
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.json':'application/json','.glb':'model/gltf-binary','.woff2':'font/woff2','.txt':'text/plain'};
const fixture=spec=>`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{width:100vw;height:100vh;border:0;display:block}</style><script>
window.calls=[];window.ElfCompanionAsleep=()=>false;window.ElfCompanionWake=()=>true;
addEventListener('message',e=>{const d=e.data;if(d.type!=='elf-companion-request')return;calls.push({method:d.method,args:d.args});const payload=d.method==='store'?{balance:20,adopted:['${spec}'],owned:[],looks:{'${spec}':{name:'Fixture Pet'}},residents:[],companionId:'fixture',snowHits:[]}:true;e.source.postMessage({type:'elf-companion-reply',id:d.id,ok:true,data:payload},location.origin)});
</script><iframe id="care" src="/assets/companion-rig/index.html?store=1&connected=1&care=1&embedded=1&tab=mine"></iframe>`;
const browser=await(process.env.ARCADE_ENGINE==='webkit'?webkit:chromium).launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--mute-audio','--no-sandbox']});
try{
for(const [width,height,spec] of [[390,844,'fox'],[320,568,'owl']]){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:'block',reducedMotion:'reduce'});
 const p=await ctx.newPage(),errors=[],loaded=new Set(),external=[];
 p.on('pageerror',e=>errors.push(String(e)));
 await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==host){external.push(u.href);return r.abort();}if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:fixture(spec)});const f=path.join(root,u.pathname);if(!f.startsWith(root)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.fulfill({status:404});loaded.add(u.pathname);return r.fulfill({contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 await p.goto(host+'/');const frame=p.frames().find(f=>f.url().includes('companion-rig'))||await p.locator('#care').contentFrame();
 const child=p.frameLocator('#care');
 await child.locator('[data-store-action=care-pet]').waitFor({timeout:25000});
 const care=p.frames().find(f=>f.url().includes('companion-rig'));assert.ok(care);
 await care.waitForFunction(()=>window.preview?.ready===true);
 const pixels=()=>care.evaluate(()=>{const c=document.querySelector('#draw2d'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let count=0,x=0;for(let i=3;i<d.length;i+=4)if(d[i]>40){count++;x=(x*31+d[i-2]+d[i-1])|0;}return{count,digest:x,width:c.width,height:c.height}});
 await care.waitForFunction(()=>{const c=document.querySelector('#draw2d');return c.width>0&&c.height>0});
 const a=await pixels();await p.waitForTimeout(270);const b=await pixels();assert.ok(a.count>200&&b.count>200&&a.digest!==b.digest,'idle frame must render and advance');
 await child.locator('[data-store-action=care-pet]').tap();assert.match(await child.locator('#care-feedback').textContent(),/loves the attention/);
 await child.locator('[data-store-action=care-play]').tap();assert.match(await child.locator('#care-feedback').textContent(),/loves playing/);
 await child.locator('[data-store-action=care-treat]').tap();assert.match(await child.locator('#care-feedback').textContent(),/loved the treat/);
 await p.waitForFunction(()=>calls.filter(x=>x.method==='awardCare').length===3);
 const calls=await p.evaluate(()=>calls.filter(x=>x.method==='awardCare').map(x=>x.args.kind));
 assert.deepEqual(calls,['pet','play','eat']);
 // Real garden thumbnail renderer (not a mocked method) receives the same local modules.
 await p.evaluate(()=>{const f=document.createElement('iframe');f.id='garden';f.src='/assets/companion-rig/index.html?garden=1';f.style.cssText='position:fixed;left:-10000px;top:0;width:240px;height:240px;visibility:hidden';document.body.append(f)});
 const garden=p.frames().find(f=>f.url().includes('garden=1'))||await p.locator('#garden').contentFrame();
 const gf=p.frameLocator('#garden');await gf.locator('#draw2d').waitFor({state:'attached',timeout:25000});
 const thumb=p.frames().find(f=>f.url().includes('garden=1'));await thumb.waitForFunction(()=>window.preview?.ready===true);
 const image=await thumb.evaluate(async spec=>{const url=window.preview.gardenThumb(spec,{name:'Fixture Pet'}),im=new Image();im.src=url;await im.decode();const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let visible=0;for(let i=3;i<d.length;i+=4)if(d[i]>40)visible++;return{width:c.width,height:c.height,visible,prefix:url.slice(0,22)}},spec);
 assert.ok(image.width>20&&image.height>20&&image.visible>200&&image.prefix==='data:image/png;base64,',JSON.stringify(image));
 assert.ok([...loaded].some(x=>x.includes(vendor+'/build/three.module.min.js')));for(const file of ['GLTFLoader.js','BufferGeometryUtils.js','meshopt_decoder.module.js','OrbitControls.js','RoomEnvironment.js','OutlineEffect.js','fox.glb','owl.glb'])assert.ok([...loaded].some(x=>x.endsWith(file)),file);
 assert.ok(!external.some(url=>/cdn\.jsdelivr\.net.*three/i.test(url)),JSON.stringify(external));assert.deepEqual(errors,[]);
 console.log('COMPANION_LOCAL_CDN_BLOCKED_PASS',width,height,spec,JSON.stringify({idle:[a.count,b.count],calls,image,external}));
 await ctx.close();
}
}finally{await browser.close()}
