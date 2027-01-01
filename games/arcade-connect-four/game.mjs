import {ROWS,COLS,HUMAN,COMPUTER,newBoard,drop,result,opponentColumn,legalColumns,RULE_VERSION,FORGIVING_EASY,replay} from './rules.mjs?v=forgiving2';
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const params=new URLSearchParams(location.search),ranked=parent!==window&&params.get('elfArcade')==='1'&&params.get('arcade')==='ranked',gameId='connect-four';
let serverSeq=0,initialized=false,pending=null,retry=false,helpPaused=false,serverState=null,presentation=false,nextAllowedAt=0;
const post=(type,extra={})=>parent.postMessage({type,game:gameId,...extra},'*');
const embedded=parent!==window&&(ranked||params.has('workshopPreview'));
if(embedded){document.documentElement.classList.add('embedded');if(!ranked)document.querySelector('.controls').append($('help'));}
if(ranked){document.documentElement.classList.add('ranked');document.querySelector('.scores').setAttribute('aria-label','Players and turn');document.querySelector('.draws small').textContent='TURN';}
let board=newBoard(),turn=HUMAN,level='normal',selected=3,columns=[],phase='human',sound=true,audio=null,epoch=0,last=null;
let record={wins:0,losses:0,draws:0};
let previewStorage=null;
if(!ranked){
 try{previewStorage=await import('../shared/workshop-preview-storage.mjs');}catch{}
 const read=()=>JSON.stringify({record:JSON.parse(sessionStorage.getItem('elf-connect-four-preview-record')||'null'),sound:localStorage.getItem('elf-connect-four-preview-sound')!=='off'});
 try{const saved=previewStorage?await previewStorage.previewLoad(read):{value:read()};const n=JSON.parse(saved.value);if(n?.record&&['wins','losses','draws'].every(k=>Number.isInteger(n.record[k])&&n.record[k]>=0))record=n.record;if(typeof n?.sound==='boolean')sound=n.sound;}catch{}
}
function storePreview(){
 if(ranked)return;const write=()=>{sessionStorage.setItem('elf-connect-four-preview-record',JSON.stringify(record));localStorage.setItem('elf-connect-four-preview-sound',sound?'on':'off');};
 try{if(previewStorage)previewStorage.previewSave(JSON.stringify({record,sound}),write,()=>{});else write();}catch{}
}
const cells=[],buttons=[];
function delay(ms){return new Promise(resolve=>setTimeout(resolve,reduced.matches?Math.min(18,ms):ms));}
function tone(computer=false){if(!sound)return;try{audio||=new (window.AudioContext||window.webkitAudioContext)();if(audio.state!=='running')return;const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(computer?490:620,t);o.frequency.exponentialRampToValueAtTime(computer?190:240,t+.08);g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.1);}catch{}}
function initAudio(){if(!sound)return;try{audio||=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});}catch{}}
function soundUI(){$('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',sound?'Sound on':'Sound off');$('sound').querySelector('b').textContent=sound?'On':'Off';}
function status(s,computer=false){$('message').textContent=s;$('status').classList.toggle('ai',computer);$('status').classList.toggle('draw',s==='Draw');const live=!['done','loading','waiting'].includes(phase);document.querySelector('.player.human').classList.toggle('active',live&&!computer);document.querySelector('.player.computer').classList.toggle('active',live&&computer);}
function showWin(end){
 for(const [r,c] of end.cells)cells[r][c].classList.add('winner');
 if(end.cells.length){const [r1,c1]=end.cells[0],[r2,c2]=end.cells.at(-1);$('winLine').innerHTML=`<svg viewBox="0 0 7 6" preserveAspectRatio="none" aria-hidden="true"><path d="M${c1+.5} ${r1+.5}L${c2+.5} ${r2+.5}" stroke="#f8d891" stroke-width=".055" stroke-linecap="round" fill="none"/></svg>`;}
}
function render(){
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
    const el=cells[r][c],v=board[r][c];el.classList.toggle('last',!!last&&last.row===r&&last.col===c);
    el.setAttribute('aria-label',`Row ${r+1}, column ${c+1}: ${v===HUMAN?'Your red counter':v===COMPUTER?'Computer gold counter':'Empty'}`);
    if(Number(el.dataset.value)!==v){el.replaceChildren();el.dataset.value=String(v);if(v){const p=document.createElement('span');p.className='piece'+(v===COMPUTER?' ai':'');p.setAttribute('aria-hidden','true');el.append(p);}}
  }
  buttons.forEach((b,c)=>{const full=board[0][c]!==0;b.disabled=phase!=='human'||full||helpPaused;b.classList.toggle('selected',c===selected&&phase==='human'&&!full);b.setAttribute('aria-label',`Drop counter in column ${c+1}${full?' (full)':''}`);});
  $('level').disabled=ranked||columns.length>0&&phase!=='done';$('new').disabled=phase==='human-drop'||phase==='computer-drop'||phase==='computer';
  $('wins').textContent=record.wins;$('losses').textContent=record.losses;$('winLabel').textContent=record.wins===1?'win':'wins';$('lossLabel').textContent=record.losses===1?'win':'wins';$('draws').textContent=ranked?Math.min(21,serverSeq+(phase==='done'?0:1)):record.draws;
  $('retry').parentElement.hidden=!ranked||!retry||phase==='done';
  document.querySelector('.player.human').classList.toggle('active',phase==='human'||phase==='human-drop');document.querySelector('.player.computer').classList.toggle('active',phase==='computer'||phase==='computer-drop');
  $('board').dataset.phase=phase;$('board').dataset.moves=String(board.flat().filter(Boolean).length);
}
function create(){
  for(let c=0;c<COLS;c++){const b=document.createElement('button');b.type='button';b.textContent=String(c+1);b.addEventListener('click',()=>{selected=c;play(c)});$('columns').append(b);buttons.push(b);}
  for(let r=0;r<ROWS;r++){const row=[];for(let c=0;c<COLS;c++){const cell=document.createElement('div');cell.className='cell';cell.dataset.value='0';cell.setAttribute('role','gridcell');cell.addEventListener('click',()=>{selected=c;play(c)});$('board').append(cell);row.push(cell);}cells.push(row);}
}
async function showDrop(move,p){
  board=move.board;last=move;render();const piece=cells[move.row][move.col].firstElementChild,ms=190+move.row*47;
  piece.style.setProperty('--rows',String(move.row+1));piece.style.setProperty('--drop-ms',ms+'ms');piece.classList.add('dropping');
  await delay(ms);piece.classList.remove('dropping');tone(p===COMPUTER);
}
async function finish(end,myEpoch){
  phase='done';turn=0;
  const verified=replay({version:RULE_VERSION,level,columns,ai_rules:FORGIVING_EASY});
  if(!verified.completed||verified.result.winner!==end.winner)throw Error('Deterministic result mismatch');
  const won=end.winner===HUMAN,draw=end.winner===0;
  if(won)record.wins++;else if(draw)record.draws++;else record.losses++;
  storePreview();
  status(won?'You win!':draw?'Draw':'Computer wins',!won&&!draw);render();
  showWin(end);
  $('resultTitle').textContent=won?'You win!':draw?'It’s a draw!':'Computer wins';
  $('resultDialog').querySelector('.result-disc').classList.toggle('ai',!won&&!draw);$('resultDialog').querySelector('.result-disc').classList.toggle('draw',draw);
  await delay(900);if(epoch===myEpoch&&!$('helpDialog').open&&!$('resetDialog').open&&!$('resultDialog').open)$('resultDialog').showModal();
}
async function play(c){
  if(phase!=='human'||helpPaused||$('helpDialog').open||$('resetDialog').open||$('resultDialog').open)return;
  if(ranked){requestRankedMove(c);return;}
  initAudio();const move=drop(board,c,HUMAN);if(!move){status('Column full');render();return;}
  const active=epoch;columns.push(c);phase='human-drop';status('Your turn');await showDrop(move,HUMAN);if(active!==epoch)return;
  let end=result(board);if(end){await finish(end,active);return;}
  turn=COMPUTER;phase='computer';status('Computer’s turn',true);render();await delay(370);if(active!==epoch)return;
  const pc=opponentColumn(board,level,FORGIVING_EASY);const response=drop(board,pc,COMPUTER);phase='computer-drop';await showDrop(response,COMPUTER);if(active!==epoch)return;
  end=result(board);if(end){await finish(end,active);return;}
  turn=HUMAN;phase='human';if(board[0][selected]!==0)selected=legalColumns(board)[0];status('Your turn');render();
}
function start(){epoch++;board=newBoard();turn=HUMAN;phase='human';columns=[];selected=3;last=null;level=$('level').value;for(const row of cells)for(const c of row)c.classList.remove('winner');$('winLine').replaceChildren();status('Your turn');render();}
function requestReset(){if(columns.length&&phase!=='done')$('resetDialog').showModal();else start();}
create();soundUI();if(ranked){phase='loading';status('Loading match…');render();}else start();
$('level').addEventListener('change',()=>{if(!columns.length||phase==='done')level=$('level').value;});
$('new').addEventListener('click',()=>{if(!ranked)requestReset();});$('resetCancel').addEventListener('click',()=>$('resetDialog').close());$('resetConfirm').addEventListener('click',()=>{$('resetDialog').close();start();});
$('help').addEventListener('click',()=>$('helpDialog').showModal());$('helpClose').addEventListener('click',()=>$('helpDialog').close());
$('again').addEventListener('click',()=>{$('resultDialog').close();start();});$('viewBoard').addEventListener('click',()=>$('resultDialog').close());
$('sound').addEventListener('click',()=>{sound=!sound;if(sound)initAudio();else audio?.suspend().catch(()=>{});if(ranked)post('elf-arcade-audio-preference',{channel:'sfx',value:sound});else storePreview();soundUI();});
document.addEventListener('keydown',e=>{
 if(phase!=='human'||document.querySelector('dialog[open]')||e.target.tagName==='SELECT')return;
 const n=Number(e.key);
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();selected=(selected+(e.key==='ArrowLeft'?6:1))%7;render();}
 else if(e.key==='Enter'||e.key===' '){if(e.target.tagName==='BUTTON')return;e.preventDefault();play(selected);}
 else if(/^[1-7]$/.test(e.key)){e.preventDefault();selected=n-1;play(selected);}
});

// Ranked transport shares the existing authoritative action RPC via the opaque
// parent. The visible board is rebuilt from verified server state on resume;
// neither a local preview save nor a client score is accepted as evidence.
function isState(s){
 return s?.version===RULE_VERSION&&['battle','done'].includes(s.phase)&&['easy','normal','hard'].includes(s.level)&&Number.isInteger(s.turns)&&s.turns>=0&&s.turns<=21&&Array.isArray(s.board)&&s.board.length===ROWS&&s.board.every(r=>Array.isArray(r)&&r.length===COLS&&r.every(v=>[0,1,2].includes(v)))&&Array.isArray(s.last_moves)&&s.last_moves.length<=2;
}
function validRequestKey(k){return typeof k==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(k);}
function requestKey(){if(crypto.randomUUID)return crypto.randomUUID();const b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;const h=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-');}
function capture(){if(!ranked||!initialized||phase==='done')return null;return {version:1,seq:serverSeq,inflight:pending?{requestKey:pending.requestKey,column:pending.action.column}:null};}
function checkpoint(){const c=capture();if(c)post('elf-arcade-run-checkpoint',{checkpoint:c});return c;}
function sendPending(){if(!pending||helpPaused)return;retry=false;nextAllowedAt=performance.now()+900;phase='waiting';status('Confirming…');render();checkpoint();post('elf-arcade-action',pending);}
function requestRankedMove(c){if(!initialized||phase!=='human'||pending||helpPaused||!drop(board,c,HUMAN))return;initAudio();pending={requestKey:requestKey(),action:{type:'drop',column:c,seq:serverSeq}};sendPending();}
function applyRanked(s,seq){
 serverState=s;serverSeq=seq;level=s.level;$('level').value=level;$('levelBadge').textContent=level[0].toUpperCase()+level.slice(1);board=s.board.map(r=>r.slice());last=s.last_moves.at(-1)||null;
 phase=s.phase==='done'?'done':'human';turn=s.phase==='done'?0:HUMAN;
 if(phase==='done'){const end=result(board);if(end){showWin(end);status(end.winner===HUMAN?'You win!':end.winner===0?'Draw':'Computer wins',end.winner===COMPUTER);}}
 else{if(board[0][selected]!==0)selected=legalColumns(board)[0];status('Your turn');}
 render();
}
async function presentRanked(receipt){
 if(!isState(receipt.state)||!Number.isInteger(receipt.seq)||receipt.seq<serverSeq)return;
 const s=receipt.state,seq=receipt.seq,oldSeq=serverSeq;pending=null;retry=false;
 // Duplicate or resumed acknowledgements can be ahead of the local board.
 // Only animate a proven next turn; otherwise use the complete verified state.
 const next=[];let sim=board;
 if(seq===oldSeq+1&&s.last_moves.length&&s.last_moves[0]?.player===HUMAN){
  for(const m of s.last_moves){const d=drop(sim,m.col,m.player);if(!d||d.row!==m.row){next.length=0;break;}next.push({move:d,player:m.player});sim=d.board;}
  if(JSON.stringify(sim)!==JSON.stringify(s.board))next.length=0;
 }
 serverSeq=seq;serverState=s;phase='waiting';render();checkpoint();
 presentation=true;
 if(next.length){
  for(const {move,player} of next){
   if(player===COMPUTER){phase='computer';turn=COMPUTER;status('Computer’s turn',true);render();await delay(370);}else status('Your turn');
   phase=player===HUMAN?'human-drop':'computer-drop';await showDrop(move,player);
  }
 }
 if(s.phase!=='done'&&performance.now()<nextAllowedAt)await new Promise(resolve=>setTimeout(resolve,nextAllowedAt-performance.now()));
 applyRanked(s,seq);presentation=false;checkpoint();
 if(s.phase==='done'){await delay(900);post('elf-arcade-connect-four-presentation-complete',{seq});}
}
$('retry').addEventListener('click',()=>{if(retry&&pending)sendPending();});
if(ranked){
 window.addEventListener('message',e=>{if(e.source!==parent)return;const m=e.data;if(!m||typeof m!=='object')return;
  if(m.type==='elf-arcade-init'&&!initialized&&m.game===gameId){
   const s=m.state||m.challenge;if(!isState(s))return;initialized=true;
   if(typeof m.audioPreferences?.sfx==='boolean'){sound=m.audioPreferences.sfx;soundUI();}
   applyRanked(s,s.turns);
   const cp=m.checkpoint;if(phase==='human'&&cp?.version===1&&cp.seq===serverSeq&&validRequestKey(cp.inflight?.requestKey)&&Number.isInteger(cp.inflight.column)&&drop(board,cp.inflight.column,HUMAN)){
    pending={requestKey:cp.inflight.requestKey,action:{type:'drop',column:cp.inflight.column,seq:serverSeq}};retry=true;phase='waiting';status('Move not confirmed');render();
   }
   checkpoint();
  }else if(m.type==='elf-arcade-state'&&pending&&m.requestKey===pending.requestKey){
   if(isState(m.receipt?.state)&&Number.isInteger(m.receipt?.seq)){void presentRanked(m.receipt);}else{retry=true;status('Move not confirmed');render();}
  }else if(m.type==='elf-arcade-action-error'&&pending&&m.requestKey===pending.requestKey){
   if(m.retryable===true){retry=true;phase='waiting';status('Move not confirmed');}
   else{pending=null;retry=false;phase='human';status(m.message||'Move unavailable. Try another column.');}
   render();checkpoint();
  }else if(m.type==='elf-arcade-checkpoint-flush'&&(!m.game||m.game===gameId)){post('elf-arcade-checkpoint-flush-ack',{token:m.token,checkpoint:checkpoint()});
  }else if(m.type==='elf-arcade-audio-preferences'&&m.game===gameId&&typeof m.preferences?.sfx==='boolean'){sound=m.preferences.sfx;soundUI();if(!sound)audio?.suspend().catch(()=>{});
  }else if(/^elf-arcade-help-(pause|resume)$/.test(m.type)&&typeof m.token==='string'){
   const action=m.type.endsWith('pause')?'pause':'resume';helpPaused=action==='pause';
   if(action==='resume'&&isState(m.receipt?.state)&&!presentation)applyRanked(m.receipt.state,m.receipt.seq);
   render();post('elf-arcade-help-state',{token:m.token,phase:action,ok:true});
  }
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint();});window.addEventListener('pagehide',checkpoint);
 (window.ElfArcadeReady?.signal({type:'elf-arcade-ready',game:gameId})||post('elf-arcade-ready'));
}else previewStorage?.previewReady();
