import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium,webkit} from 'playwright';
const root=process.cwd(),mime={'.html':'text/html','.js':'application/javascript','.svg':'image/svg+xml','.css':'text/css','.png':'image/png','.webp':'image/webp'};
const fixtureScript=String.raw`
const frame=document.querySelector('iframe'),game=frame.dataset.game;
window.received=[];let seq=0;
let state=game==='fleet-battle'?{phase:'setup',own_fleet:[],own_shots:[],enemy_shots:[],enemy_sunk:0,own_sunk:0,shots:0}:{phase:'battle',board:{},rack:['C','A','T','?','O','G','S'],score:0,turns_left:10,bag_count:93,last_words:[]};
const emit=(m)=>frame.contentWindow.postMessage(m,'*');
addEventListener('message',e=>{
 if(e.source!==frame.contentWindow||e.origin!=='null')return;
 const m=e.data;if(m?.type==='elf-arcade-ready'){emit({type:'elf-arcade-init',game,state,seq});return}
 if(m?.type!=='elf-arcade-action')return;window.received.push(m);
 if(game==='fleet-battle'){
  if(m.action.type==='setup'){state={...state,phase:'battle',own_fleet:m.action.ships};seq++}
  if(m.action.type==='fire'){
   if(window.received.filter(r=>r.action.type==='fire').length===1){emit({type:'elf-arcade-action-error',requestKey:m.requestKey,message:'Connection lost',retryable:true});return;}
   state={...state,own_shots:[{cell:m.action.cell,hit:true}],enemy_shots:[{cell:99,hit:false}],shots:1};seq++;
  }
 }else{
  if(m.action.type==='play'){
   if(window.received.filter(r=>r.action.type==='play').length===1){emit({type:'elf-arcade-action-error',requestKey:m.requestKey,message:'Please retry the word',retryable:false});return}
   if(state.turns_left===10){state={...state,board:{111:{l:'C',raw:'C'},112:{l:'A',raw:'A'},113:{l:'T',raw:'T'}},rack:['?','O','G','S','E','I','N'],score:10,turns_left:9,bag_count:90,last_words:['CAT']};seq++}
   else{state={...state,board:{...state.board,114:{l:'S',raw:'?'}},rack:['O','G','S','E','I','N','A'],score:15,turns_left:8,bag_count:89,last_words:['CATS']};seq++}
  }else if(m.action.type==='pass'){state={...state,turns_left:state.turns_left-1,last_words:[]};seq++}
 }
 emit({type:'elf-arcade-state',requestKey:m.requestKey,receipt:{attempt_id:'fixture-only',status:'active',state,seq}});
});
`;
const server=createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://localhost');
  if(u.pathname==='/fixture'){
   const game=u.searchParams.get('game'),path=game==='fleet-battle'?'arcade-ranked-fleet':'arcade-ranked-word-tiles';
   res.setHeader('Content-Type','text/html');res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe data-game="'+game+'" sandbox="allow-scripts" src="/games/'+path+'/index.html"></iframe><script>'+fixtureScript+'</script>');return;
  }
  const f=resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+sep))throw Error('bad path');
  const info=await stat(f);if(!info.isFile())throw Error('not found');
  res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.end(await readFile(f));
 }catch{res.statusCode=404;res.end('Not found')}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
try{
 for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await engine.launch({headless:true});try{
   const p=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});
   let errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.goto(base+'/fixture?game=fleet-battle');const f=p.frameLocator('iframe');
   await f.locator('#random:not(:disabled)').waitFor();await f.locator('#random').click();await f.locator('#start').click();
   await f.locator('#enemy [data-cell="0"]:not(:disabled)').waitFor();
   const first=await p.evaluate(()=>window.received[0]);assert.equal(first.action.type,'setup');assert.deepEqual(first.action.ships.map(s=>s.length),[5,4,3,3,2]);assert(!('score' in first.action));
   await f.locator('#enemy [data-cell="0"]').click();await f.locator('#retry:visible').click();
   await f.locator('#enemy [data-cell="0"].hit').waitFor();
   const rr=await p.evaluate(()=>window.received);assert.equal(rr[1].requestKey,rr[2].requestKey);assert.deepEqual(rr[1].action,{type:'fire',cell:0});
   assert.equal(await f.locator('#enemy .ship').count(),0,'No unhit opponent ships in DOM');
   await f.locator('#view').click();await f.locator('#own [data-cell="99"].miss').waitFor();
   assert.deepEqual(errors,[]);console.log(name,'Fleet native action bridge: setup, hidden opponent, idempotent retry, own view');
   await p.goto(base+'/fixture?game=word-tiles');await f.locator('#rack [data-rack="0"]').waitFor();
   for(let i=0;i<3;i++){await f.locator('#rack [data-rack="'+i+'"]').click();await f.locator('#board [data-cell="'+(111+i)+'"]').click();}
   await f.locator('#play').click();await f.locator('#status').filter({hasText:'Please retry'}).waitFor();
   assert.equal(await f.locator('#board .pending').count(),3);await f.locator('#play').click();
   await f.locator('#points0').filter({hasText:'10'}).waitFor();
   assert.equal(await f.locator('#board .pending').count(),0);assert.equal(await f.locator('#points1').textContent(),'9');
   const actions=await p.evaluate(()=>window.received);assert.deepEqual(actions[0].action,{type:'play',tiles:[{cell:111,slot:0,letter:'C'},{cell:112,slot:1,letter:'A'},{cell:113,slot:2,letter:'T'}]});assert.notEqual(actions[0].requestKey,actions[1].requestKey);
   await f.locator('#rack [data-rack="0"]').click();await f.locator('#board [data-cell="114"]').click();
   await f.getByRole('button',{name:'S',exact:true}).last().click();
   await f.locator('#play').click();await f.locator('#points0').filter({hasText:'15'}).waitFor();assert.equal(await f.locator('#points1').textContent(),'8');
   const last=await p.evaluate(()=>window.received.at(-1));assert.deepEqual(last.action,{type:'play',tiles:[{cell:114,slot:0,letter:'S'}]});
   assert.deepEqual(errors,[]);console.log(name,'Word Tiles native action bridge: exact slot placements, rejected-word recovery, authoritative score and blank');
  }finally{await browser.close()}
 }
}finally{server.close()}
