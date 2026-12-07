'use strict';
const fs=require('node:fs');
const crypto=require('node:crypto');
const cp=require('node:child_process');
// Cloudflare Pages executes this before publishing. Only deployment output
// is stamped; Git source and the production database are never modified.
const awardFiles=require('./build-awards.cjs')();
const tracked=cp.execFileSync('git',['ls-files','-z'],{maxBuffer:32*1024*1024}).toString().split('\0').filter(Boolean).sort();
const rootRuntime=/^[^/]+\.(?:html|js|mjs|css|json|webmanifest|png|svg|ico|webp|woff2?)$/i;
const shellFiles=tracked.filter(p=>rootRuntime.test(p)&&p!=='release.json'||p.startsWith('assets/')||p==='games/shared/elf-confirm.js'||/^games\/jigsaw\/(?:picker\.(?:css|js)|scoring\.js|catalog\.js)$/.test(p));
const digest=crypto.createHash('sha256');
for(const p of [...new Set([...shellFiles,...awardFiles])].sort()){if(!fs.existsSync(p))continue;digest.update(p+'\0');digest.update(fs.readFileSync(p));digest.update('\0');}
const shell=digest.digest('hex').slice(0,20);
const release=String(process.env.CF_PAGES_COMMIT_SHA||cp.execFileSync('git',['rev-parse','HEAD']).toString().trim());
if(!/^[a-f0-9]{40}$/i.test(release))throw Error('Missing valid release commit');
const marker='<meta name="elf-release" content="'+release+'"><meta name="elf-shell" content="'+shell+'">';
const index=fs.readFileSync('index.html','utf8');
if(!index.includes('</head>')||index.includes('name="elf-release"'))throw Error('Cannot stamp app shell');
fs.writeFileSync('index.html',index.replace('</head>',marker+'\n</head>'));
fs.writeFileSync('release.json',JSON.stringify({release,shell})+'\n');
console.log('Elflympics release '+release+' shell '+shell);
