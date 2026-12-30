import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
import {COLOUR_LETTERS,letterInk,letterPosition} from '../../games/arcade-ranked-syrup-sort/glass-art.mjs';
assert.equal(Object.keys(COLOUR_LETTERS).length,10);
assert.equal(new Set(Object.values(COLOUR_LETTERS).map(p=>p.join(''))).size,10);
for(const rows of Object.values(COLOUR_LETTERS)){assert.equal(rows.length,5);assert.ok(rows.every(r=>/^[01]{3}$/.test(r)));}
for(const [letter,rows] of Object.entries(COLOUR_LETTERS)){
 const pixels=rows.flatMap((row,y)=>[...row].flatMap((v,x)=>v==='1'?[[x,y]]:[]));
 for(const layers of [[0,1,2,3],[0,0,0,0]])for(let layer=0;layer<4;layer++){
  const pos=letterPosition(letter,layer,layers,4),top=Math.min(...pixels.map(p=>p[1]+pos.y)),bottom=Math.max(...pixels.map(p=>p[1]+pos.y+1));
  const left=Math.min(...pixels.map(p=>p[0]+pos.x)),right=Math.max(...pixels.map(p=>p[0]+pos.x+1));
  assert.equal((top+bottom)/2,(pos.top+pos.bottom)/2);assert.equal((left+right)/2,16);
  assert.equal(pos.x*2,Math.round(pos.x*2));assert.equal(pos.y*2,Math.round(pos.y*2));
  assert.ok(top>=pos.top&&bottom<=pos.bottom);assert.equal(pos.top,38-layer*8+((layer===3||layers[layer]!==layers[layer+1])?1:0));
 }
}
for(const fill of ['#f23b52','#21c779','#ffda32','#2e9cea','#ed70c6','#9164e8','#ff9137','#25d6d0','#b97445','#a5e33b']){
 const rgb=fill.slice(1).match(/../g).map(c=>parseInt(c,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),L=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
 const black=(L+.05)/.05,white=1.05/(L+.05);assert.equal(letterInk(fill),black>=white?'#000000':'#ffffff');assert.ok(Math.max(black,white)>=4.5);
}

const root=process.cwd(),game='christmas-potion-sort',mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.webp':'image/webp','.woff':'font/woff','.wav':'audio/wav','.ogg':'audio/ogg'};
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
   const level=Number(u.searchParams.get('level'));
   const state={next_board:level,score:level===17?209:level===3?10:0,cleared_boards:level-1};
   const challenge={version:'potion-sort-endurance-v3',rules:'board-ledger-undo-v3',seed:123,max_pours:50};
   res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><script>addEventListener("message",e=>{const f=document.querySelector("iframe");if(e.source!==f.contentWindow||e.origin!=="null"||e.data?.type!=="elf-arcade-ready")return;f.contentWindow.postMessage('+JSON.stringify({type:'elf-arcade-init',game,challenge,state,audioPreferences:{sfx:false,music:false}})+',"*")})</script><iframe sandbox="allow-scripts" src="/games/arcade-ranked-syrup-sort/index.html"></iframe>');return;
 }
 const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error('not found');res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));
}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port,b=await chromium.launch({headless:true,args:['--mute-audio',...(process.env.CHROMIUM?['--no-sandbox']:[])],...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{})});
try{for(const [w,h] of [[320,568],[320,700],[390,844],[1280,900],[844,390]])for(const level of [1,3,17]){
 const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500,reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(base+'/fixture?level='+level);const fr=p.frameLocator('iframe');await fr.locator('.bottle').first().waitFor();const f=p.frames().find(x=>x.url().includes('arcade-ranked-syrup-sort'));
 await f.waitForFunction(n=>Number(document.querySelector('#level').textContent)===n,level);await f.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
 const layout=await f.evaluate(()=>{const bounds=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}},rack=document.querySelector('#bottles'),bottles=[...rack.children],r=bounds(rack);return {rack:r,scene:bounds(document.querySelector('#scene')),controls:bounds(document.querySelector('.controls')),buttons:[...document.querySelectorAll('.controls button')].map(bounds),bottles:bottles.map(bounds),rows:Number(rack.style.getPropertyValue('--rows')),cols:Number(rack.style.getPropertyValue('--cols')),asset:getComputedStyle(document.querySelector('#scene')).backgroundImage,ledges:[...document.querySelectorAll('.ledge')].map(bounds)}});
 assert.equal(layout.asset,'none','Clean retro playfield must not contain a decorative frame image');assert.equal(layout.ledges.length,layout.rows);assert.equal(layout.bottles.length,level===1?5:level===3?6:12);assert.ok(layout.controls.y>=layout.scene.bottom-1&&layout.controls.bottom<=h+1);
 for(const q of layout.bottles){assert.ok(q.x>=layout.rack.x-1&&q.right<=layout.rack.right+1&&q.y>=layout.rack.y-1&&q.bottom<=layout.rack.bottom+1,JSON.stringify({w,h,level,q,layout}));assert.ok(Math.abs(q.w/q.h-.61)<.035,'Do not stretch bottles');}
 for(let row=0;row<layout.rows;row++){const xs=layout.bottles.slice(row*layout.cols,(row+1)*layout.cols);assert.ok(Math.abs((xs[0].x+xs.at(-1).right)/2-(layout.rack.x+layout.rack.w/2))<3,'Center incomplete bottle row');}
 const empty=()=>f.evaluate(()=>[...document.querySelectorAll('.bottle')].filter(x=>x.getAttribute('aria-label').includes(': empty')).map(x=>x.querySelector('canvas').toDataURL()));
 const before=await empty();assert.equal(before.length,2);
 await fr.locator('#symbols').click();const after=await empty();assert.deepEqual(after,before,'No phantom letters or liquid in empty bottles when colour symbols enabled');
 assert.ok(await f.evaluate(()=>[...document.querySelectorAll('.bottle canvas')].every(c=>{const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data,colors=new Set();for(let i=0;i<a.length;i+=4)colors.add([a[i],a[i+1],a[i+2],a[i+3]].join(','));return colors.size<=40;})),'Native pixel glass palette should remain flat and discrete');for(let row=0;row<layout.rows;row++){const q=layout.bottles[row*layout.cols],ledge=layout.ledges[row];assert.ok(Math.abs(ledge.y-(q.y+q.h*49/52))<2,'Ledge aligns with glass feet '+JSON.stringify({w,h,level,row,ledge,bottle:q,diff:ledge.y-(q.y+q.h*49/52)}));}
 if(process.env.ARCADE_RETRO_PROOF){await mkdir(process.env.ARCADE_RETRO_PROOF,{recursive:true});await p.screenshot({path:process.env.ARCADE_RETRO_PROOF+'/'+w+'x'+h+'-L'+level+'.png'});}
 if(w>=390&&level===1){const q=await fr.locator('#symbols').boundingBox();await p.mouse.move(q.x+q.width/2,q.y+q.height/2);await p.mouse.down();await f.waitForFunction(()=>document.querySelector('#symbols').dataset.eaActionPressed==='true');await p.mouse.up();await f.waitForFunction(()=>document.querySelector('#symbols').dataset.eaActionPressed===undefined);}
 assert.deepEqual(errors,[]);console.log('RETRO_LAYOUT_PASS',w,h,'level',level,'bottles',layout.bottles.length);await ctx.close();
}}finally{await b.close();server.close();}
