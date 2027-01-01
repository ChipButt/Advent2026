import {previewLoad,previewSave,previewReady} from "../shared/workshop-preview-storage.mjs";
import {ROWS,COLS,HUMAN,COMPUTER,newBoard,drop,result,opponentColumn,legalColumns,RULE_VERSION,replay} from './rules.mjs';
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let board=newBoard(),turn=HUMAN,level='normal',selected=3,columns=[],phase='human',sound=true,audio=null,epoch=0,last=null;
let record={wins:0,losses:0,draws:0};
const saved=await previewLoad(()=>JSON.stringify({record:JSON.parse(sessionStorage.getItem('elf-connect-four-preview-record')||'null'),sound:localStorage.getItem('elf-connect-four-preview-sound')!=='off'}));
try{const n=JSON.parse(saved.value);if(n?.record&&["wins","losses","draws"].every(k=>Number.isInteger(n.record[k])&&n.record[k]>=0))record=n.record;if(typeof n?.sound==="boolean")sound=n.sound;}catch{}
function storePreview(){previewSave(JSON.stringify({record,sound}),()=>{sessionStorage.setItem('elf-connect-four-preview-record',JSON.stringify(record));localStorage.setItem('elf-connect-four-preview-sound',sound?'on':'off')},null)}
const cells=[],buttons=[];
function delay(ms){return new Promise(resolve=>setTimeout(resolve,reduced.matches?Math.min(18,ms):ms));}
function tone(computer=false){if(!sound)return;try{audio||=new (window.AudioContext||window.webkitAudioContext)();if(audio.state!=='running')return;const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(computer?490:620,t);o.frequency.exponentialRampToValueAtTime(computer?190:240,t+.08);g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.1);}catch{}}
function initAudio(){if(!sound)return;try{audio||=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});}catch{}}
function soundUI(){$('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',sound?'Sound on':'Sound off');$('sound').querySelector('b').textContent=sound?'On':'Off';}
function status(s,computer=false){$('message').textContent=s;$('status').classList.toggle('ai',computer);}
function render(){
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
    const el=cells[r][c],v=board[r][c];el.classList.toggle('last',!!last&&last.row===r&&last.col===c);
    el.setAttribute('aria-label',`Row ${r+1}, column ${c+1}: ${v===HUMAN?'Your red counter':v===COMPUTER?'Computer gold counter':'Empty'}`);
    if(Number(el.dataset.value)!==v){el.replaceChildren();el.dataset.value=String(v);if(v){const p=document.createElement('span');p.className='piece'+(v===COMPUTER?' ai':'');p.setAttribute('aria-hidden','true');el.append(p);}}
  }
  buttons.forEach((b,c)=>{const full=board[0][c]!==0;b.disabled=phase!=='human'||full;b.classList.toggle('selected',c===selected&&phase==='human'&&!full);b.setAttribute('aria-label',`Drop counter in column ${c+1}${full?' (full)':''}`);});
  $('level').disabled=columns.length>0&&phase!=='done';$('new').disabled=phase==='human-drop'||phase==='computer-drop'||phase==='computer';
  $('wins').textContent=record.wins;$('losses').textContent=record.losses;$('draws').textContent=record.draws;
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
  const verified=replay({version:RULE_VERSION,level,columns});
  if(!verified.completed||verified.result.winner!==end.winner)throw Error('Deterministic result mismatch');
  const won=end.winner===HUMAN,draw=end.winner===0;
  if(won)record.wins++;else if(draw)record.draws++;else record.losses++;
  storePreview();
  status(won?'Four in a row! You win.':draw?'Board full. It’s a draw.':'Four in a row. Computer wins.',!won&&!draw);render();
  for(const [r,c] of end.cells)cells[r][c].classList.add('winner');
  $('resultTitle').textContent=won?'You win!':draw?'It’s a draw!':'Computer wins';
  $('resultText').textContent=won?'Four in a row. Nicely played!':draw?'Neither player made four in a row.':'Four gold counters in a row. Try another match.';
  $('resultDialog').querySelector('.result-disc').classList.toggle('ai',!won&&!draw);
  await delay(900);if(epoch===myEpoch&&!$('helpDialog').open&&!$('resetDialog').open&&!$('resultDialog').open)$('resultDialog').showModal();
}
async function play(c){
  if(phase!=='human'||$('helpDialog').open||$('resetDialog').open||$('resultDialog').open)return;
  initAudio();const move=drop(board,c,HUMAN);if(!move){status('That column is full. Choose another.');render();return;}
  const active=epoch;columns.push(c);phase='human-drop';status('Your counter');await showDrop(move,HUMAN);if(active!==epoch)return;
  let end=result(board);if(end){await finish(end,active);return;}
  turn=COMPUTER;phase='computer';status('Computer’s turn…',true);render();await delay(370);if(active!==epoch)return;
  const pc=opponentColumn(board,level);const response=drop(board,pc,COMPUTER);phase='computer-drop';await showDrop(response,COMPUTER);if(active!==epoch)return;
  end=result(board);if(end){await finish(end,active);return;}
  turn=HUMAN;phase='human';if(board[0][selected]!==0)selected=legalColumns(board)[0];status('Your turn – choose a column');render();
}
function start(){epoch++;board=newBoard();turn=HUMAN;phase='human';columns=[];selected=3;last=null;level=$('level').value;for(const row of cells)for(const c of row)c.classList.remove('winner');status('Your turn – choose a column');render();}
function requestReset(){if(columns.length&&phase!=='done')$('resetDialog').showModal();else start();}
create();soundUI();start();
$('level').addEventListener('change',()=>{if(!columns.length||phase==='done')level=$('level').value;});
$('new').addEventListener('click',requestReset);$('resetCancel').addEventListener('click',()=>$('resetDialog').close());$('resetConfirm').addEventListener('click',()=>{$('resetDialog').close();start();});
$('help').addEventListener('click',()=>$('helpDialog').showModal());$('helpClose').addEventListener('click',()=>$('helpDialog').close());
$('again').addEventListener('click',()=>{$('resultDialog').close();start();});$('viewBoard').addEventListener('click',()=>$('resultDialog').close());
$('sound').addEventListener('click',()=>{sound=!sound;if(sound)initAudio();else audio?.suspend().catch(()=>{});storePreview();soundUI();});
document.addEventListener('keydown',e=>{
 if(phase!=='human'||document.querySelector('dialog[open]')||e.target.tagName==='SELECT')return;
 const n=Number(e.key);
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();selected=(selected+(e.key==='ArrowLeft'?6:1))%7;render();}
 else if(e.key==='Enter'||e.key===' '){if(e.target.tagName==='BUTTON')return;e.preventDefault();play(selected);}
 else if(/^[1-7]$/.test(e.key)){e.preventDefault();selected=n-1;play(selected);}
});

previewReady();
