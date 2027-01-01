// Produces one offline playable HTML for review without a server or build tooling.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),out=process.argv[2]||'Elfington-Solitaire-Preview.html';
const read=f=>fs.readFileSync(path.join(here,f),'utf8');
const code=['../shared/workshop-preview-storage.mjs','engine.mjs','cards.mjs','deals.mjs','ranked-proof.mjs','game.mjs'].map(f=>read(f).replace(/^import [^\n]*;\s*$/gm,'').replace(/^export\s+/gm,'')).join('\n');
const body=read('index.html').replace(/<script src="\.\.\/shared\/arcade-(?:ready|table-checkpoint)\.js"><\/script>/g,'').replace('<link rel="stylesheet" href="style.css">','<style>\n'+read('style.css')+'\n</style>').replace('<script type="module" src="game.mjs"></script>',()=>'<script type="module">\n'+code+'\n</script>');
fs.writeFileSync(out,body);console.log('Wrote offline preview',out);
