'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),vm=require('node:vm');
function edit(p,fn){const old=fs.readFileSync(p,'utf8'),next=fn(old);if(next===old)throw Error('Player runtime transform did not match: '+p);fs.writeFileSync(p,next);}
function prepare(){
edit('app.js',s=>{const point='boot().catch(e=>toast(e.message)).finally(installReleaseChecks);';if(!s.includes(point))throw Error('Village boot anchor missing');return s.replace(point,fs.readFileSync('assets/village-house/app-bridge.source.js','utf8')+'\n'+point);});
edit('app.js',s=>{for(const [from,to] of [["Your Home tab is your Clubhouse. See today’s featured event, its leaderboard and the overall championship standings in the Elflympics Times.","Your Clubhouse opens My Cottage. Tap the garden noticeboard to read the Elflympics Times. The Standings tab has the leaderboards."],["\"#homeView .clubhouse-today\",false,\"home\"","'[data-nav=\"home\"]',false,\"home\""],["Edit My Elf is where you customise your character.","Tap your elf in My Cottage to customise your character."],["\"#editElfAvatar\"","'[data-nav=\"home\"]'"]]){if(!s.includes(from))throw Error('Workshop intro copy anchor missing');s=s.replaceAll(from,to);}return s;});
// Inject the guide inside the app closure in both environments.
edit('app.js',s=>s.replace('boot().catch(e=>toast(e.message)).finally(installReleaseChecks);',fs.readFileSync('assets/elflympics-ui/elf-guide.js','utf8')+'\nboot().catch(e=>toast(e.message)).finally(installReleaseChecks);'));
edit('index.html',s=>s.replace(/<script src="\.\/assets\/elflympics-ui\/elf-guide\.js[^"]*" defer><\/script>/,''));
// Refresh the shared lesson runtime in every deployed game.
for(const p of fs.readdirSync('games',{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name)){
 for(const name of fs.readdirSync(path.join('games',p)).filter(n=>n.endsWith('.html'))){
  const file=path.join('games',p,name),s=fs.readFileSync(file,'utf8');
  let next=s.replace(/(instruction-demo\.js\?v=)[^"'& ]+/g,'$1w12-interactive-training-2');
  if(p==='jigsaw')next=next.replace('game.js?v=ios-selection-recall-guide-3','game.js?v=ios-selection-recall-training-4');
  if(p==='santas-sorting-shift')next=next.replace('game.js?v=event13-v4-parcels-guide-3','game.js?v=event13-v4-parcels-training-4');
  if(next!==s)fs.writeFileSync(file,next);
 }
}
require('./build-tutorials.cjs')();
require('./build-touch-guard.cjs')();

// Install the closing ceremony after the village and guide bridges.
edit('app.js',s=>s.replace('boot().catch(e=>toast(e.message)).finally(installReleaseChecks);',fs.readFileSync('assets/elflympics-ui/finale.source.js','utf8')+'\nboot().catch(e=>toast(e.message)).finally(installReleaseChecks);'));
new vm.Script(fs.readFileSync('app.js','utf8'),{filename:'built app.js'});
}
// Pin and validate the runtime models in both builds.
function pinModels(){
 const files=[];
 for(const model of ['fox.glb','owl.glb']){
  const target=path.join('assets','companion-rig',model);
  if(!fs.existsSync(target))cp.execFileSync('curl',['--fail','--silent','--show-error','--location','--max-time','90','--output',target,'https://elflympics-3d-companion-preview.goldplushighdefinition.workers.dev/'+model],{stdio:'inherit'});
  const bytes=fs.readFileSync(target);if(bytes.length<20||bytes.length>25*1024*1024||bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(8)!==bytes.length)throw Error('Invalid companion model '+model);
  files.push(target);
 }
 return files;
}
function stampShell(shell){
 if(!/^[a-f0-9]{20}$/.test(shell))throw Error('Invalid shell stamp');
 function stamp(html){return html.replace(/<(?:script|link)\b[^>]*>/gi,tag=>tag.replace(/\b(src|href)=(["'])([^"'?#]+\.(?:js|mjs|css))([^"']*)\2/gi,(all,attr,quote,file,tail)=>{
   if(/^(?:https?:|\/\/|data:)/i.test(file))return all;
   const split=tail.indexOf('#'),query=split<0?tail:tail.slice(0,split),hash=split<0?'':tail.slice(split);
   const params=query.replace(/^\?/,'').split('&').filter(x=>x&&!x.startsWith('elf-shell='));
   params.push('elf-shell='+shell);
   return attr+'='+quote+file+'?'+params.join('&')+hash+quote;
 }));}
 fs.writeFileSync('index.html',stamp(fs.readFileSync('index.html','utf8')));
 // The village is a separately loaded iframe. Its script URLs must carry the
 // same release stamp; otherwise an updated PWA can keep a stale avatar/gym runtime.
 const village='assets/village-house/index.html';fs.writeFileSync(village,stamp(fs.readFileSync(village,'utf8')));
 for(const game of fs.readdirSync('games',{withFileTypes:true}).filter(x=>x.isDirectory()))for(const name of fs.readdirSync(path.join('games',game.name)).filter(n=>n.endsWith('.html'))){const file=path.join('games',game.name,name);fs.writeFileSync(file,stamp(fs.readFileSync(file,'utf8')));}
}
module.exports={prepare,pinModels,stampShell};
