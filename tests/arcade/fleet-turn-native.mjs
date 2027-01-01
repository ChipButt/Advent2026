import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await (process.env.ARCADE_ENGINE==='webkit'?webkit:chromium).launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--mute-audio','--no-sandbox']});
const host='https://fleet-test.invalid',root=process.cwd();
const fixture=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{display:block;border:0;width:100vw;height:100vh}</style>
<iframe src="/games/arcade-ranked-fleet/index.html" sandbox="allow-scripts"></iframe><script>
const frame=document.querySelector('iframe'),ships=[[0,1,2,3,4],[10,11,12,13],[20,21,22],[30,31,32],[40,41]];
window.actions=[];window.receipts=[];window.acks=[];window.saved=null;window.state={phase:'battle',own_fleet:ships,own_shots:[],enemy_shots:[],enemy_sunk:0,own_sunk:0,shots:0};window.seq=0;
const emit=m=>frame.contentWindow.postMessage(m,'*');
window.reopen=()=>frame.src=frame.src;
window.nearEnd=()=>{state={...state,phase:'battle',own_shots:[...state.own_shots,...[70,71,72,73,74,80,81,82,83,90,91,92,93].map((cell,i)=>({cell,hit:true,wreck_id:['galleon-1','galleon-2','galleon-3','galleon-4','galleon-5','brig-1','brig-2','brig-3','brig-4','schooner-1','schooner-2','schooner-3','sloop-1'][i]}))],enemy_sunk:4};seq++;saved=null;reopen();};
addEventListener('message',e=>{
 if(e.source!==frame.contentWindow||e.origin!=='null')return;const m=e.data;
 if(m.type==='elf-arcade-ready'){emit({type:'elf-arcade-init',game:'fleet-battle',state,seq,checkpoint:saved});return;}
 if(m.type==='elf-arcade-run-checkpoint'){saved=m.checkpoint;return;}
 if(m.type==='elf-arcade-fleet-presentation-complete'){acks.push(m);return;}
 if(m.type!=='elf-arcade-action')return;actions.push(m);const {cell}=m.action;
 const scripted={50:{shot:{cell:50,hit:false},opp:{cell:99,hit:false}},51:{shot:{cell:51,hit:true,wreck_id:'rowboat-1'},opp:{cell:40,hit:true}},52:{shot:{cell:52,hit:true,wreck_id:'rowboat-2'},opp:{cell:41,hit:true},own_sunk:1,enemy_sunk:1},53:{shot:{cell:53,hit:false},opp:{cell:98,hit:false}},54:{shot:{cell:54,hit:true,wreck_id:'sloop-3'},won:true,enemy_sunk:5}};
 const t=scripted[cell];if(!t)return;state={...state,own_shots:[...state.own_shots,t.shot],enemy_shots:t.opp?[...state.enemy_shots,t.opp]:state.enemy_shots,own_sunk:t.own_sunk??state.own_sunk,enemy_sunk:t.enemy_sunk??state.enemy_sunk,phase:t.won?'won':'battle'};state.shots=state.own_shots.length;seq++;const receipt={state,seq,status:t.won?'finished':'active'};receipts.push(receipt);
 emit({type:'elf-arcade-state',requestKey:m.requestKey,receipt});
 // A second asynchronous response to the same network request must not retrigger a turn.
 emit({type:'elf-arcade-state',requestKey:m.requestKey,receipt});
});
</script>`;
const mime={'.html':'text/html','.js':'application/javascript','.svg':'image/svg+xml','.css':'text/css','.png':'image/png','.webp':'image/webp'};
try{for(const [w,h] of [[390,844],[320,568]]){
 const p=await browser.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.addInitScript(()=>{for(const n of ['AudioContext','webkitAudioContext'])if(window[n]){const C=window[n];window[n]=class extends C{constructor(...a){super(...a);this.suspend().catch(()=>{})}resume(){return Promise.resolve()}}}});
 await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==host)return r.abort();if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:fixture});const f=path.join(root,u.pathname);if(!f.startsWith(root)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.fulfill({status:404});return r.fulfill({contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 await p.goto(host+'/');const f=p.frameLocator('iframe'),main=f.locator('main'),enemy=f.locator('#enemy'),own=f.locator('#own'),status=f.locator('#status .status-current');
 const count=()=>p.evaluate(()=>actions.length);
 async function ready(){await main.locator('[id=enemy]').waitFor({state:'visible'});await f.locator('main[data-turn=player]').waitFor();assert.match(await status.innerText(),/Your turn/);}
 async function fire(cell,oppCell,shotHit,oppHit,sink=false){
  const before=await count(),target=enemy.locator('[data-cell="'+cell+'"]');await target.tap();
  await f.locator('main[data-turn=player-result]').waitFor();assert.equal(await enemy.isVisible(),true);assert.equal(await own.isVisible(),false);
  if(sink){assert.equal(await f.locator('#sunkAlert').getAttribute('data-side'),'enemy');assert.match(await f.locator('#sunkAlert').innerText(),/Rowboat sunk!/);}else assert.match(await status.innerText(),shotHit?/Hit!/:/Miss!/);
  assert.equal(await enemy.locator('.cell:not(:disabled)').count(),0);assert.equal(await f.locator('#view').isEnabled(),false);
  await enemy.locator('[data-cell="55"]').evaluate(b=>b.click());assert.equal(await count(),before+1);
  await f.locator('main[data-turn=opponent]').waitFor();assert.equal(await own.isVisible(),true);assert.equal(await enemy.isVisible(),false);
  if(!sink)assert.match(await status.innerText(),oppHit?/Opponent: .*hit!/:/Opponent: .*miss/);
  assert.equal(await own.locator('[data-cell="'+oppCell+'"]').evaluate((e,hit)=>e.classList.contains(hit?'hit':'miss'),oppHit),true);
  assert.equal(await own.locator('.cell:not(:disabled)').count(),0);
  if(sink){assert.equal(await f.locator('#sunkAlert').getAttribute('data-side'),'own');assert.match(await f.locator('#sunkAlert').innerText(),/Rowboat sunk!/);}
  await p.screenshot({path:'/tmp/fleet-opponent-'+w+'-'+cell+'.png'});
  await ready();assert.equal(await count(),before+1);
 }
 await ready();
 await fire(50,99,false,false);await fire(51,40,true,true);await fire(52,41,true,true,true);
 // The authoritative reply arrived, but a page reload interrupts the presentation.
 await enemy.locator('[data-cell="53"]').tap();await f.locator('main[data-turn=player-result]').waitFor();
 assert.equal(await p.evaluate(()=>state.enemy_shots.length),4);await p.evaluate(()=>reopen());
 await ready();assert.equal(await count(),4);await f.locator('#view').tap();await own.waitFor({state:'visible'});assert.equal(await own.locator('[data-cell="98"]').evaluate(e=>e.classList.contains('miss')),true);await f.locator('#view').tap();await ready();
 // A final successful shot has no CPU response. It still gets presented before parent receives the completion ack.
 await p.evaluate(()=>nearEnd());await ready();await enemy.locator('[data-cell="54"]').tap();await f.locator('main[data-turn=player-result]').waitFor();assert.equal(await p.evaluate(()=>acks.length),0);await p.waitForFunction(()=>acks.length===1,{},{timeout:10000});assert.equal(await p.evaluate(()=>state.enemy_shots.length),4);assert.equal(await count(),5);assert.match(await status.innerText(),/Victory/);
 assert.deepEqual(errors,[]);console.log('FLEET TURN PASS',w,'alternating hit/miss/sink, locked grid, reload, one action per shot, final receipt ack');await p.close();
}}finally{await browser.close()}
