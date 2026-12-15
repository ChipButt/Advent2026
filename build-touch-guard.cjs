'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),cp=require('node:child_process');
const script='assets/elflympics-ui/player-touch-guard.js';
module.exports=function(){
 const hash=crypto.createHash('sha256').update(fs.readFileSync(script)).digest('hex').slice(0,16);
 const files=cp.execFileSync('git',['ls-files','-z'],{maxBuffer:32*1024*1024}).toString().split('\0').filter(p=>p==='index.html'||/^(assets|games)\/.*\.html$/i.test(p));
 const required=new Set(['index.html','assets/village-house/index.html','assets/snowball-fight/preview.html','games/jigsaw/index.html','games/fourfold/index.html']);
 let count=0;
 for(const file of files){
  let markup=fs.readFileSync(file,'utf8');
  if(!/<head\b[^>]*>/i.test(markup))continue;
  const viewport=/<meta\b[^>]*\bname\s*=\s*(?:"viewport"|'viewport'|viewport)(?=[\s/>])[^>]*>/i;
  if(!viewport.test(markup))continue;
  const tag='<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"><script src="/'+script+'?v='+hash+'"></script>';
  markup=markup.replace(viewport,tag);
  fs.writeFileSync(file,markup);required.delete(file);count++;
 }
 if(required.size)throw Error('Touch protection missing from '+[...required].join(', '));
 console.log('Installed player touch protection in '+count+' HTML documents');
};
