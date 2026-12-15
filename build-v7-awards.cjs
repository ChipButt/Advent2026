'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
module.exports=function buildV7Awards(){
 const root=path.join('assets','elf-awards'),sandbox={window:{}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'vector-v7.js'),'utf8'),sandbox);
 vm.runInNewContext(fs.readFileSync(path.join(root,'vector-v2-catalogue.js'),'utf8'),sandbox);
 const api=sandbox.window.ElfAwardsV7,sets=sandbox.window.ElfAwardsV2Catalogue,caps=api.collectionTitleCaps(sets);
 const files=[],keys=new Set(),old=JSON.parse(fs.readFileSync(path.join(root,'catalogue.json'),'utf8'));
 const catalogue=sets.map(s=>({...s,awards:s.awards.map((a,i)=>{
  const key=s.id+':'+a.milestone;if(keys.has(key))throw Error('Duplicate award '+key);keys.add(key);
  const file='v7/'+s.id+'-'+a.milestone+'.svg',target=path.join(root,file);
  const svg=api.render({collection:s.name,title:a.name,titleCap:caps[s.id],icon:a.icon,palette:s.id,value:s.id==='firsts'?null:a.milestone,requirement:a.requirement||s.unit,rank:s.id==='firsts'||['fashion','sniper','magnet','streak'].includes(s.id)?0:Math.min(5,i+1)});
  if(!svg.startsWith('<svg')||!svg.endsWith('</svg>')||/NaN|undefined/.test(svg))throw Error('Invalid award art '+key);
  fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,svg);files.push(target);return {...a,file};
 })}));
 if(catalogue.length!==16||keys.size!==107||old.flatMap(c=>c.awards.map(a=>c.id+':'+a.milestone)).some(k=>!keys.has(k)))throw Error('V7 catalogue must preserve all 53 original award keys and contain 107 total');
 const index=path.join(root,'catalogue-v7.json');fs.writeFileSync(index,JSON.stringify(catalogue));files.push(index);console.log('Built 107 deterministic V7 shield badges across 16 collections');return files;
};
