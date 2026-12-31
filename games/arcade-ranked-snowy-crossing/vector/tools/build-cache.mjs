// Offline exact vector-to-texture compiler. Requires Playwright and Chromium.
// The original SVG source and each posed vector sheet remain editable.
import {fileURLToPath,pathToFileURL} from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'meadow-vector-cache-'));fs.writeFileSync(path.join(tmp,'index.html'),'<!doctype html><title>SVG compiler</title>');
const b=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--allow-file-access-from-files']});
try{
 const p=await b.newPage();await p.goto(pathToFileURL(path.join(tmp,'index.html')).href);
 const specs=JSON.parse(fs.readFileSync(path.join(root,'rig-manifest.json'))),cache=JSON.parse(fs.readFileSync(path.join(root,'cache-manifest.json'))),provenance=JSON.parse(fs.readFileSync(path.join(root,'cache-provenance.json')));const only=process.env.MEADOW_CACHE_ONLY;
 for(const [name,s] of Object.entries(specs)){
  if(only&&!name.startsWith(only))continue;
  const file=path.join(root,name+'-rig.svg'),url=pathToFileURL(file).href,k=.5;
  const data=await p.evaluate(async({url,s,k})=>{const im=new Image();im.src=url;await im.decode();const c=document.createElement('canvas');c.width=Math.round(s.w*k)*s.cols;c.height=Math.round(s.h*k)*Math.ceil(s.n/s.cols);const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/png');},{url,s,k});
  const bytes=Buffer.from(data.split(',')[1],'base64');const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
  fs.writeFileSync(path.join(root,name+'-cache.png'),bytes);cache[name]={w:Math.round(s.w*k),h:Math.round(s.h*k),n:s.n,cols:s.cols};provenance[name]={svg_sha256:sha(fs.readFileSync(file)),cache_sha256:sha(bytes)};
 }
 fs.writeFileSync(path.join(root,'cache-manifest.json'),JSON.stringify(cache,null,2)+'\n');
 fs.writeFileSync(path.join(root,'cache-provenance.json'),JSON.stringify(provenance,null,2)+'\n');
}finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true});}
