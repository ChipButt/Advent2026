import assert from 'node:assert/strict';import {createServer} from 'node:http';import {readFile,stat} from 'node:fs/promises';import {resolve,extname,sep} from 'node:path';import {verifyKnockdownRound} from '../../supabase/functions/_shared/arcade-knockdown-endurance-replay.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.cwd(),mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer(async(req,res)=>{try{let u=new URL(req.url,'http://localhost');if(u.pathname==='/fixture'){
 res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe sandbox="allow-scripts" src="/games/arcade-ranked-snowball-knockdown/index.html"></iframe><script>window.received=[];const frame=document.querySelector("iframe");window.ack=(round,status)=>frame.contentWindow.postMessage({type:"elf-arcade-knockdown-round-receipt",round,status},"*");window.retry=(round)=>frame.contentWindow.postMessage({type:"elf-arcade-knockdown-round-error",round,message:"Test connection failure",retryable:true},"*");addEventListener("message",e=>{if(e.source!==frame.contentWindow||e.origin!=="null")return;const m=e.data;if(m.type==="elf-arcade-ready"){const state=location.search?{next_round:4,score:9100,objective:32,cleared_rounds:4,ticks:523}:null;e.source.postMessage({type:"elf-arcade-init",game:"snowball-knockdown",challenge:{version:"knockdown-endurance-replay-v2",seed:1},state},"*")}else if(m.type==="elf-arcade-knockdown-round"){window.received.push(m.trace)}});</script>');return}
 let f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep)||!(await stat(f)).isFile())throw Error();res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Access-Control-Allow-Origin','*');res.end(await readFile(f));}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']}: {})});
try{
 const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});p.setDefaultTimeout(15000);const errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.clock.install();await p.goto(base+'/fixture');const fr=p.frameLocator('iframe');await fr.locator('#playBtn').click();
 const bb=await fr.locator('#game').boundingBox(),scale=Math.min(bb.width/420,bb.height/600),ox=(bb.width-420*scale)/2,oy=(bb.height-600*scale)/2,at=(x,y)=>({x:bb.x+ox+x*scale,y:bb.y+oy+y*scale});
 const shot=async([vx,vy])=>{const a=at(91,445),z=at(91-vx/285,445-vy/285);await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(z.x,z.y,{steps:3});await p.mouse.up();await p.clock.runFor(7000);};
 const gold=[[[17375,-8853]],[[21006,-8063]],[[15588,-9000]],[[18652,-15104],[15096,-9804]],[[18203,-13225],[20284,-5435]]];
 let checkpointCount=0,clears=0;
 for(let r=0;r<gold.length;r++){
  for(const v of gold[r]){await shot(v);if((await p.evaluate(()=>received.length))>checkpointCount)break;}
  // Native pointer conversion can alter quantisation by <1 unit; if a layout
  // needs another shot, fire the final vector again until the actual terminal.
  for(let n=0;n<5&&!(await p.evaluate(k=>received.length>k,checkpointCount));n++)await shot(gold[r].at(-1));
  const data=await p.evaluate(k=>received[k],checkpointCount);assert.ok(data,'no checkpoint for round '+r);assert.equal(data.round,r);let result;try{result=verifyKnockdownRound(1,r,data,120000)}catch(e){console.error('ACTUAL TRACE',JSON.stringify(data));throw e;}assert.equal(result.terminal,'cleared','real pointer round '+r);
  if(r===1){await p.evaluate(r=>window.retry(r),r);await p.clock.runFor(3000);const retries=await p.evaluate((r)=>received.filter(x=>x.round===r),r);assert.ok(retries.length>=2);assert.ok(retries.every(t=>JSON.stringify(t)===JSON.stringify(retries[0])));}
  await p.evaluate(r=>window.ack(r,'active'),r);await p.clock.runFor(2000);checkpointCount=await p.evaluate(()=>received.length);clears++;
 }
 assert.ok(clears>=4);assert.equal(await fr.locator('#round').textContent(),'6');
 await p.goto(base+'/fixture?resume=1');await fr.locator('#playBtn').click();assert.equal(await fr.locator('#round').textContent(),'5');assert.equal(await fr.locator('#score').textContent(),'9,100');assert.deepEqual(errors,[]);
 console.log('PASS native Knockdown actual catapult pointer, '+clears+' verified clears, exact retry checkpoint, transition beyond old round cap and authoritative resume.');
}finally{await browser.close();server.close();}
