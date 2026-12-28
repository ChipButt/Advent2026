import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.cwd(),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const initial={phase:'ready',rules:'letter-endurance-v2',level:1,progress:0,score:0,streak:0,stamps:3,turn:0,correct:0,letter:null,issued_ms:0,duration_ms:0,notice:''};
// A deterministic authoritative parent fixture advances accepted actions immediately
// so 270 native interaction events do not need to spend minutes in real network time.
// The real Postgres migration and payout are tested separately in the SQL test.
const fixture='<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-letter-sort/index.html"></iframe><script>'+
'let state='+JSON.stringify(initial)+',seq=0;const frame=document.querySelector("iframe");const zones=["toy-town","pine-woods","ice-bay","sugar-ridge","star-harbour","holly-hill"];window.received=[];window.state=state;let failed=false;const ack=new Map();const reply=(e,m,status="active",result=null)=>e.source.postMessage({type:"elf-arcade-state",requestKey:m.requestKey,receipt:{state,seq,ack_seq:seq,status,server_now:new Date().toISOString(),result}},"*");'+
'const issue=()=>{state.turn++;state.letter={zone:zones[state.turn%Math.min(6,4+Math.floor((state.level-1)/2))],recipient:"MILO",address:"12 TINSEL LANE"};state.issued_ms=Date.now();state.duration_ms=Math.max(1400,5200-(state.level-1)*240);state.phase="battle";};'+
'addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){e.source.postMessage({type:"elf-arcade-init",game:"santa-letter-sort",challenge:{version:1,...state},seq,server_now:new Date().toISOString(),display_policy:{version:"score-v4",points_basis:"native",raw_score_step:3500}},"*");return;}if(m.type!=="elf-arcade-action")return;window.received.push(m);if(ack.has(m.requestKey)){reply(e,m);return;}if(state.turn===150&&!failed){failed=true;e.source.postMessage({type:"elf-arcade-action-error",requestKey:m.requestKey,message:"Retry test",retryable:true},"*");return;}seq++;ack.set(m.requestKey,true);if(m.action.type==="begin"){issue();reply(e,m);return;}if(m.action.type==="sort"&&m.action.zone===state.letter.zone){state.correct++;state.progress=state.correct%6;state.level=1+Math.floor(state.correct/6);state.score+=180;state.streak++;state.notice="DELIVERED!";}else{state.stamps--;state.streak=0;state.notice="ONE STAMP LOST";}if(state.stamps===0){state.phase="done";state.letter=null;state.duration_ms=0;reply(e,m,"finished",{score:Math.floor(state.score/350),tickets_awarded:Math.floor(state.score/3500)});}else{issue();reply(e,m);}});</script>';
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){res.setHeader('Content-Type','text/html');res.end(fixture);return;}const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error();res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.end(await readFile(f));}catch{res.statusCode=404;res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/fixture';
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']}: {})});
try{
 const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});p.setDefaultTimeout(15000);
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto(url);const fr=p.frameLocator('iframe');
 await fr.locator('#startButton').click();await fr.locator('#destinationLabel').filter({hasText:'PINE WOODS'}).waitFor();
 const frame=p.frames().find(f=>f.url().includes('arcade-ranked-letter-sort'));
 for(let i=0;i<270;i++){
  const zone=await p.evaluate(()=>window.state.letter.zone);
  await frame.evaluate(zone=>document.querySelector('[data-zone="'+zone+'"]').click(),zone);
  if(i===149){await fr.getByRole('button',{name:'Retry connection'}).click();}
  await p.waitForFunction(n=>window.state.correct===n,i+1);
  // Wait for the actual new letter to be rendered and enabled in the iframe.
  await frame.waitForFunction(turn=>document.querySelector('#letterSerial').textContent.endsWith(String(turn).padStart(3,'0'))&&[...document.querySelectorAll('[data-zone]')].every(b=>!b.disabled),i+2);
 }
 assert.equal(await fr.locator('#shiftLabel').textContent(),'SHIFT 46');
 const calls=await p.evaluate(()=>window.received);assert.equal(calls.length,272);assert.equal(new Set(calls.map(x=>x.requestKey)).size,271);assert.ok(calls.every(x=>/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(x.requestKey)));
 assert.equal(calls[150].requestKey,calls[151].requestKey);
 for(let i=0;i<3;i++){const good=await p.evaluate(()=>window.state.letter.zone);await frame.evaluate(good=>[...document.querySelectorAll('[data-zone]')].find(b=>b.dataset.zone!==good).click(),good);await p.waitForFunction(n=>window.state.stamps===n,2-i);if(i<2)await frame.waitForFunction(n=>document.querySelector('#stampRow').getAttribute('aria-label').startsWith(n+' of'),2-i);}
 await fr.locator('#overScreen').waitFor({state:'visible'});assert.match(await fr.locator('#resultCopy').textContent(),/270 letters delivered/);assert.deepEqual(errors,[]);
 console.log('PASS native Letter Sort: 270 accepted real UI actions, UUID per request, same-key Retry connection, 46 shifts, three wrong sacks terminal (fast authoritative fixture).');
}finally{await browser.close();server.close();}
