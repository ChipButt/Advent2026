'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const branch=cp.execFileSync('git',['rev-parse','--abbrev-ref','HEAD']).toString().trim();
if((process.env.CF_PAGES_BRANCH||branch)!=='workshop-next')throw Error('Workshop build must use workshop-next');
const origin='https://elflympics-workshop-2026.pages.dev',url='https://qkxjvcsnqgpgpdwvdron.supabase.co',key="sb_publishable_KSD-EH83Y1zdi8jy1aR-iw_z3m8Zz1I";
function edit(p,fn){const old=fs.readFileSync(p,'utf8'),next=fn(old);if(next===old)throw Error('Workshop transform did not match: '+p);fs.writeFileSync(p,next);}
fs.writeFileSync('config.js','// Workshop public config; never access production.\nwindow.ELFLYMPICS_CONFIG=Object.freeze(location.origin==='+JSON.stringify(origin)+'?'+JSON.stringify({environment:"staging",supabaseUrl:"https://qkxjvcsnqgpgpdwvdron.supabase.co",publishableKey:key,authRedirect:"https://elflympics-workshop-2026.pages.dev/",isolated:true})+':{environment:"staging",supabaseUrl:"",publishableKey:"",isolated:true});\n');
edit('app.js',s=>s.replace('const authRedirect=()=> "https://advent2026.chipinworks.co.uk/";','const authRedirect=()=>conf.authRedirect||location.origin+"/";'));
edit('auth/confirm/index.html',s=>s.replaceAll('https://jdijlpxqxiuanyyfflkh.supabase.co',url));
edit('admin/index.html',s=>s.replaceAll('https://advent2026.chipinworks.co.uk/',origin+'/').replace('const pushBase="https://elflympics-push.goldplushighdefinition.workers.dev";','const pushBase="";').replace('async function pushRequest(path,body={}){','async function pushRequest(path,body={}){\n if(conf.isolated)throw Error("Workshop push service is not configured.");'));
edit('assets/elflympics-ui/notifications.js',s=>s.replace('const API="https://elflympics-push.goldplushighdefinition.workers.dev";','const API="";').replace('async function call(path,data){','async function call(path,data){throw Error("Workshop push service is not configured");/*').replace('return result}','return result*/}').replace('async function init(force=false){','async function init(force=false){\n  unsupported="Workshop push service is not configured.";loaded=true;enabled=false;paint();return;'));
edit('index.html',s=>s.replaceAll('https://advent2026.chipinworks.co.uk/',origin+'/').replace('<title>Elflympics 2026 · North Pole Winter Championship</title>','<title>Elflympics Workshop</title>').replace('name="apple-mobile-web-app-title" content="Elflympics"','name="apple-mobile-web-app-title" content="Elflympics Workshop"').replace('manifest.webmanifest?v=3','manifest.webmanifest?v=workshop-1').replace('config.js?v=live-test-1','config.js?v=isolated-workshop-1'));
edit('manifest.webmanifest',s=>{const m=JSON.parse(s);m.name='Elflympics Workshop';m.short_name='Elflympics Workshop';m.id='./';return JSON.stringify(m,null,2)+'\n';});
edit('app.js',s=>{const point='boot().catch(e=>toast(e.message)).finally(installReleaseChecks);';if(!s.includes(point))throw Error('Village boot anchor missing');return s.replace(point,fs.readFileSync('assets/village-house/app-bridge.source.js','utf8')+'\n'+point);});
edit('app.js',s=>{for(const [from,to] of [["Your Home tab is your Clubhouse. See today’s featured event, its leaderboard and the overall championship standings in the Elflympics Times.","Your Clubhouse opens My Cottage. Tap the garden noticeboard to read the Elflympics Times. The Standings tab has the leaderboards."],["\"#homeView .clubhouse-today\",false,\"home\"","'[data-nav=\"home\"]',false,\"home\""],["Edit My Elf is where you customise your character.","Tap your elf in My Cottage to customise your character."],["\"#editElfAvatar\"","'[data-nav=\"home\"]'"]]){if(!s.includes(from))throw Error('Workshop intro copy anchor missing');s=s.replaceAll(from,to);}return s;});
// The guide needs the shell's private state and demo lifecycle. Include it inside the app closure only in Workshop.
edit('app.js',s=>s.replace('boot().catch(e=>toast(e.message)).finally(installReleaseChecks);',fs.readFileSync('assets/elflympics-ui/elf-guide.js','utf8')+'\nboot().catch(e=>toast(e.message)).finally(installReleaseChecks);'));
edit('index.html',s=>s.replace(/<script src="\.\/assets\/elflympics-ui\/elf-guide\.js[^"]*" defer><\/script>/,''));
// Refresh the shared lesson runtime in every deployed game without touching live.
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
require('./build-release.cjs');
 // Bind shell script and stylesheet URLs to the exact built shell. A refreshed
 // document must never execute a previous release's cached app.js or guide.
 const shellVersion=JSON.parse(fs.readFileSync('release.json','utf8')).shell;
 if(!/^[a-f0-9]{20}$/.test(shellVersion))throw Error('Invalid Workshop shell stamp');
 edit('index.html',html=>html.replace(/<(?:script|link)\b[^>]*>/gi,tag=>tag.replace(/\b(src|href)=(["'])(\.\/[^"'?#]+\.(?:js|css))([^"']*)\2/gi,(_all,attr,quote,file,tail)=>{
  const u=new URL(file+tail,'https://elflympics-workshop-2026.pages.dev/');
  u.searchParams.set('elf-shell',shellVersion);
  return attr+'='+quote+'.'+u.pathname+u.search+u.hash+quote;
 })));

const out='workshop-dist';fs.mkdirSync(out,{recursive:true});
const allowed=p=>!/(?:^|\/)(?:\.git|elf-awards-source)(?:\/|$)|\.(?:md|sql|ts|bin)$/i.test(p);
for(const dir of ['assets','games','admin','auth'])fs.cpSync(dir,path.join(out,dir),{recursive:true,filter:allowed});
for(const p of fs.readdirSync('.'))if(fs.statSync(p).isFile()&&(/^[^/]+\.(?:html|js|mjs|css|json|webmanifest|png|svg|ico|webp|woff2?)$/i.test(p)||p==='_headers'))fs.copyFileSync(p,path.join(out,p));
// Pin the preview's rig models into the static deployment, never fetch them during gameplay.
for(const model of ['fox.glb','owl.glb']){
 const target=path.join(out,'assets','companion-rig',model);
 cp.execFileSync('curl',['--fail','--silent','--show-error','--location','--max-time','90','--output',target,'https://elflympics-3d-companion-preview.goldplushighdefinition.workers.dev/'+model],{stdio:'inherit'});
 const bytes=fs.readFileSync(target);if(bytes.length<20||bytes.length>25*1024*1024||bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(8)!==bytes.length)throw Error('Invalid companion model '+model);
}
fs.appendFileSync(path.join(out,'_headers'),'\n/*\n  X-Robots-Tag: noindex, nofollow\n');
console.log('Isolated workshop runtime built; production resources excluded.');
