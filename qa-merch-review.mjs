import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {chromium} from 'playwright';
const dir='merch-review';fs.mkdirSync(dir,{recursive:true});
const renderer=fs.readFileSync('assets/elf-avatar/renderer.js','utf8'),village=fs.readFileSync('assets/village-house/index.html','utf8'),pet=fs.readFileSync('assets/companion-rig/index.html','utf8');
const sandbox={window:{}};vm.createContext(sandbox);vm.runInContext(renderer,sandbox);const api=sandbox.window.ElfAvatar;
const names=field=>vm.runInNewContext('['+renderer.match(new RegExp(field+":\\{label:'[^']+',names:\\[([^\\]]+)\\]"))[1]+']');
const held=names('held'),outfit=names('outfit');
const db=JSON.parse(village.match(/Object\.assign\(catalog,(\{"topperCrystalGold".*?\})\);/)[1]);
const petKeys=JSON.parse(pet.match(/premiumPetKeys=(\{.*?\});/)[1]);
const actualSvgFn=village.slice(village.indexOf('const premiumMerchArt='),village.indexOf('function topperFigure'));
const draw=vm.runInNewContext(actualSvgFn+';premiumMerchSVG');
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1080,height:1440},deviceScaleFactor:1.5});
const styles='body{margin:0;background:#f4f5f6;color:#202b35;font:16px system-ui,sans-serif;padding:28px}h1{font-size:32px;margin:0 0 3px}header p{margin:4px 0 20px;color:#60707c}main{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.tile{background:#fff;border:1px solid #d7dde1;border-radius:13px;padding:10px;text-align:center;break-inside:avoid}.tile .art{height:140px;display:flex;align-items:center;justify-content:center}.tile svg,.tile img{display:block;max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain}.tile p{font-size:15px;font-weight:650;min-height:38px;margin:4px 0}.code{font-size:12px;color:#70808b;letter-spacing:.04em}';
async function sheet(file,title,items){const html='<!doctype html><meta charset=utf-8><style>'+styles+'</style><header><h1>'+title+'</h1><p>Existing Workshop artwork • isolated review, not redesigned • one example colour</p></header><main>'+items.map(({id,name,art})=>'<div class="tile"><div class="code">'+id+'</div><div class="art">'+art+'</div><p>'+name+'</p></div>').join('')+'</main>';await page.setContent(html);await page.screenshot({path:dir+'/'+file+'.png',fullPage:true});fs.writeFileSync(dir+'/'+file+'.html',html);}
await sheet('held-items','Held items',held.slice(16,39).map((name,i)=>({id:'H'+String(i+1).padStart(2,'0'),name,art:api.clothingItem({...api.defaults(),held:i+16},'held')})));
await sheet('clothing','Clothing',outfit.slice(13,33).map((name,i)=>({id:'C'+String(i+1).padStart(2,'0'),name,art:api.clothingItem({...api.defaults(),outfit:i+13,outfitColor:0},'outfit')})));
await sheet('tree-toppers','Christmas tree toppers',Object.entries(db).filter(([key,spec])=>key.endsWith('Gold')).map(([key,spec],i)=>({id:'T'+String(i+1).padStart(2,'0'),name:spec.label.replace(/^Gold /,''),art:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-27 -25 54 50"><g transform="scale(.53)">'+draw(spec.premiumKey,spec.topperPalette)+'</g></svg>'})));
/* Run the production companion charm and accessory-only artwork with its own Canvas helpers.
   The drawing code is extracted unchanged, with a fixed idle canvas context. */
const petData=pet.slice(pet.indexOf('const premiumPetArt='),pet.indexOf('function charm(x,y)'));
const charm=pet.slice(pet.indexOf('function charm(x,y)'),pet.indexOf('function drawBodywear',pet.indexOf('function charm(x,y)')));
const start=pet.indexOf("else if(accessoryOnly==='neck'){");
const end=pet.indexOf(" });return;",start);
const block=pet.slice(start+"else ".length,end);
const canvasHelpers=String.raw
"'use strict';\nconst canvas=document.createElement('canvas');canvas.width=360;canvas.height=360;const ctx=canvas.getContext('2d');let custom={neck:'heart',collar:'red'},accessoryOnly='neck',neckColors=['#ed7075','#c73346','#942c3a'],species='husky',t=0,wag=0,shaking=false;\nfunction local(x,y,s,a,f,fn){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s*f,s);fn();ctx.restore();}\nfunction grad(y0,y1,cs){const g=ctx.createLinearGradient(0,y0,0,y1);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g;}\nfunction path(d,fill,stroke='#35313b',line=1.65){const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p);}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(p);}}\nfunction ellipse(x,y,rx,ry,fill,stroke=null,line=1.65){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}}\n";

const companionItems=await page.evaluate(({src,keys})=>{
 const create=new Function(src+';return function(key){custom.neck=key;ctx.clearRect(0,0,360,360);local(180,160,3.2,0,1,()=>{'+keys.block+'});return canvas.toDataURL("image/png")};')();
 return keys.ids.map(key=>create(key));
},{src:canvasHelpers+petData+charm,keys:{block,ids:Object.keys(petKeys)}});
const petNames=['Heart collar','Moon collar','Snowflake collar','Medal collar','Bandana','Holly charm','Paw-print tag','Candy cane charm','Present charm','Christmas tree charm','Twin bells','Ice crystal pendant','Gemstone pendant','Gingerbread charm','Rosette collar','Flower collar','Crown pendant','Explorer medallion','Cable-knit scarf','Tartan bandana'];
await sheet('companion-accessories','Companion accessories',companionItems.map((src,i)=>({id:'A'+String(i+1).padStart(2,'0'),name:petNames[i],art:'<img src="'+src+'">'})));
await browser.close();
