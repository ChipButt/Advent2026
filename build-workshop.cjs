'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const branch=cp.execFileSync('git',['rev-parse','--abbrev-ref','HEAD']).toString().trim();
if((process.env.CF_PAGES_BRANCH||branch)!=='workshop-next')throw Error('Workshop build must use workshop-next');
const origin='https://elflympics-workshop-2026.pages.dev',url='https://qkxjvcsnqgpgpdwvdron.supabase.co',key="sb_publishable_KSD-EH83Y1zdi8jy1aR-iw_z3m8Zz1I";
function edit(p,fn){const old=fs.readFileSync(p,'utf8'),next=fn(old);if(next===old)throw Error('Workshop transform did not match: '+p);fs.writeFileSync(p,next);}
fs.writeFileSync('config.js','// Workshop public config; never access production.\nwindow.ELFLYMPICS_CONFIG=Object.freeze(location.origin==='+JSON.stringify(origin)+'?'+JSON.stringify({environment:"staging",expandedFeatures:true,supabaseUrl:"https://qkxjvcsnqgpgpdwvdron.supabase.co",publishableKey:key,authRedirect:"https://elflympics-workshop-2026.pages.dev/",isolated:true})+':{environment:"staging",supabaseUrl:"",publishableKey:"",isolated:true});\n');
edit('app.js',s=>s.replace('const authRedirect=()=> "https://advent2026.chipinworks.co.uk/";','const authRedirect=()=>conf.authRedirect||location.origin+"/";'));
edit('auth/confirm/index.html',s=>s.replaceAll('https://jdijlpxqxiuanyyfflkh.supabase.co',url));
edit('admin/index.html',s=>s.replace('const pushBase="https://elflympics-push.goldplushighdefinition.workers.dev";','const pushBase="";').replace('async function pushRequest(path,body={}){','async function pushRequest(path,body={}){\n if(conf.isolated)throw Error("Workshop push service is not configured.");'));
edit('assets/elflympics-ui/notifications.js',s=>s.replace('const API="https://elflympics-push.goldplushighdefinition.workers.dev";','const API="";').replace('async function call(path,data){','async function call(path,data){throw Error("Workshop push service is not configured");/*').replace('return result}','return result*/}').replace('async function init(force=false){','async function init(force=false){\n  unsupported="Workshop push service is not configured.";loaded=true;enabled=false;paint();return;'));
edit('index.html',s=>s.replaceAll('https://advent2026.chipinworks.co.uk/',origin+'/').replace('<title>Elflympics 2026 · North Pole Winter Championship</title>','<title>Elflympics Workshop</title>').replace('name="apple-mobile-web-app-title" content="Elflympics"','name="apple-mobile-web-app-title" content="Elflympics Workshop"').replace('manifest.webmanifest?v=3','manifest.webmanifest?v=workshop-1').replace('config.js?v=live-test-1','config.js?v=isolated-workshop-1'));
for(const guide of ['install-guide.html','install-guide-elfington.html'])edit(guide,s=>s.replaceAll('advent2026.chipinworks.co.uk',new URL(origin).hostname));
edit('manifest.webmanifest',s=>{const m=JSON.parse(s);m.name='Elflympics Workshop';m.short_name='Elflympics Workshop';m.id='./';return JSON.stringify(m,null,2)+'\n';});
process.env.ELF_WORKSHOP_BUILD='1';
require('./build-release.cjs');

const out='workshop-dist';fs.mkdirSync(out,{recursive:true});
const allowed=p=>!/(?:^|\/)(?:\.git|elf-awards-source)(?:\/|$)|\.(?:md|sql|ts|bin)$/i.test(p);
for(const dir of ['assets','games','admin','auth'])fs.cpSync(dir,path.join(out,dir),{recursive:true,filter:allowed});
for(const p of fs.readdirSync('.'))if(fs.statSync(p).isFile()&&(/^[^/]+\.(?:html|js|mjs|css|json|webmanifest|png|svg|ico|webp|woff2?)$/i.test(p)||p==='_headers'))fs.copyFileSync(p,path.join(out,p));
fs.appendFileSync(path.join(out,'_headers'),'\n/*\n  X-Robots-Tag: noindex, nofollow\n');
console.log('Isolated workshop runtime built; production resources excluded.');
