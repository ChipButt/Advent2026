(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('puzzleCanvas'),post=m=>parent.postMessage(m,'*'),catalog=window.ElfArcadeJigsawCatalog;
const activeClock=ElfJigsawActiveClock.create();let exitClockHold=false;
let puzzle=null,challenge=null,trace=new Map(),running=false,finished=false,sound=true,ready=false,preview=false,helpPaused=false;
const grids=[3,4,5,6,7,8],clamp=n=>Math.max(0,Math.min(10000,Math.round(n)));
function syncActiveClock(refresh=false){activeClock.set(running&&!finished&&!preview&&!helpPaused&&!exitClockHold&&!document.hidden,refresh);}
function setInput(on){canvas.style.pointerEvents=on?'auto':'none';$('recallPieces').disabled=!on;}
function sendProgress(final=false){if(!running&&!final||!puzzle||!challenge)return;const total=challenge.grid*challenge.grid;if(trace.size===total&&!final)return;const l=puzzle.layout;if(!l)return;const loose={};for(const p of puzzle.pieces){if(p.locked||p.anim||trace.has(challenge.tokens[p.id]))continue;loose[challenge.tokens[p.id]]=[clamp((p.x+p.w/2)*10000/l.width),clamp((p.y+p.h/2)*10000/l.height)];}post({type:'elf-jigsaw-progress',placed:[...trace.values()],loose,active_ms_delta:activeClock.drain()});}
function applySaved(c){trace=new Map();for(const a of c.placed||[]){if(!Array.isArray(a)||a.length!==5)continue;const id=a[1]*c.grid+a[2];if(c.tokens[id]===a[0])trace.set(a[0],a);}const placed=[...trace.values()].map(a=>a[1]*c.grid+a[2]),loose={};Object.entries(c.loose||{}).forEach(([token,v])=>{const id=c.tokens.indexOf(token);if(id>=0)loose[id]=v;});puzzle.restoreProgress(placed,loose);}
async function load(c){
 const item=catalog.find(x=>x.id===c?.picture);
 if(!c||c.version!==3||c.art_version!=='arcade-table-v3'||!grids.includes(c.grid)||typeof c.seed!=='string'||!Array.isArray(c.tokens)||c.tokens.length!==c.grid*c.grid||!item)return;
 if(puzzle)puzzle.destroy();activeClock.reset();exitClockHold=false;challenge=c;trace=new Map();running=false;finished=false;ready=false;setInput(false);$('startPuzzleButton').disabled=true;$('puzzleTitle').textContent=item.title;$('referenceImage').src='./assets/table-pictures/'+item.id+'.webp';$('referenceImage').alt=item.title;
 puzzle=GameBoxJigsaw.create({canvas,image:'./assets/table-pictures/'+c.picture+'.webp',rows:c.grid,columns:c.grid,guideOpacity:0,snapTolerance:.24,snapDuration:125,seed:c.seed,sound,vibration:true,
 onSnap:p=>{if(running&&!finished)trace.set(c.tokens[p.id],[c.tokens[p.id],p.row,p.col,p.dx||0,p.dy||0]);},
 onDrop:()=>sendProgress(),
 onProgress:({placed,total})=>{if(running&&placed===total)activeClock.set(false);const bar=$('raceProgress');$('progressCount').textContent=placed+' / '+total;bar.setAttribute('aria-valuemax',String(total));bar.setAttribute('aria-valuenow',String(placed));bar.setAttribute('aria-valuetext',placed+' of '+total+' pieces');bar.style.setProperty('--progress',100*placed/Math.max(1,total)+'%');if(running&&!finished)sendProgress();},
 onComplete:()=>{if(finished||!running||trace.size!==c.grid*c.grid)return;activeClock.set(false);finished=true;running=false;setInput(false);sendProgress(true);}
 });
 try{await puzzle.ready;ready=true;$('loadStatus').textContent='Ready to start.';$('startPuzzleButton').hidden=false;$('startPuzzleButton').disabled=false;$('retryImage').hidden=true;}
 catch{$('loadStatus').textContent='Picture could not be loaded.';$('retryImage').hidden=false;}
}
$('startPuzzleButton').onclick=()=>{if(!ready||running||finished)return;puzzle.restartCount=0;puzzle.restart(false);applySaved(challenge);running=true;syncActiveClock(true);$('howToSheet').classList.remove('show');setInput(true);if(trace.size===challenge.grid*challenge.grid){activeClock.set(false);finished=true;running=false;setInput(false);sendProgress(true);}};
$('retryImage').onclick=()=>{if(challenge)void load(challenge)};
$('recallPieces').onclick=()=>{if(running&&!preview&&!helpPaused){activeClock.activity();puzzle.recallLoosePieces()}};
$('menuButton').onclick=()=>{if(running&&!finished&&!helpPaused)post({type:'elf-arcade-open-controls'})};
$('hudSound').onclick=()=>{sound=!sound;if(puzzle)puzzle.options.sound=sound;$('hudSound').setAttribute('aria-pressed',String(sound));$('hudSound').setAttribute('aria-label','Sound '+(sound?'on':'off'));$('hudSound').querySelector('img').src='../assets/gamebox/kenney/icons/Game Icons/White/2x/audio'+(sound?'On':'Off')+'.png'};
$('viewPicture').onclick=()=>{if(!running||finished||helpPaused)return;puzzle.cancelDrag();activeClock.set(false);sendProgress();preview=true;setInput(false);$('picturePreview').hidden=false;$('picturePreview').classList.add('show');$('closePicture').focus()};
$('closePicture').onclick=()=>{preview=false;$('picturePreview').classList.remove('show');$('picturePreview').hidden=true;if(running&&!helpPaused){setInput(true);syncActiveClock(true)}};
$('chooseAnotherPuzzle').onclick=()=>post({type:'elf-jigsaw-choose-another'});
$('retrySave').onclick=()=>post({type:'elf-jigsaw-retry-save'});
window.addEventListener('message',e=>{if(e.source!==parent)return;const d=e.data;if(d?.type==='elf-arcade-init'&&d.game==='jigsaw'&&d.challenge){void load(d.challenge)}else if(d?.type==='elf-jigsaw-flush-time'){exitClockHold=true;syncActiveClock();sendProgress();post({type:'elf-jigsaw-flush-time-ack',token:d.token});}else if(d?.type==='elf-jigsaw-resume-time'){exitClockHold=false;syncActiveClock(true);}else if(d?.type==='elf-jigsaw-save-status'){const label=$('saveLabel'),retry=$('retrySave'),state=$('saveState');state.dataset.error=String(!['saving','saved'].includes(d.status));retry.hidden=true;if(d.status==='saving')label.textContent='Saving…';else if(d.status==='saved')label.textContent='Saved';else if(d.status==='replaced'){label.textContent='Puzzle changed elsewhere';exitClockHold=true;syncActiveClock();setInput(false);}else if(d.status==='expired'){label.textContent='Reopen to sync';retry.hidden=true;}else{label.textContent='Not saved';retry.hidden=false;}}});
document.addEventListener('selectstart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('pointerdown',()=>activeClock.activity(),{passive:true});canvas.addEventListener('pointermove',e=>{if(e.buttons||e.pressure>0)activeClock.activity()},{passive:true});canvas.addEventListener('pointerup',()=>activeClock.activity(),{passive:true});
const heartbeat=setInterval(()=>{if(running&&!finished&&activeClock.pending()>=1000)sendProgress()},10000);
document.addEventListener('visibilitychange',()=>{syncActiveClock(!document.hidden);if(document.hidden&&running){puzzle?.cancelDrag();sendProgress()}});
window.addEventListener('pagehide',e=>{activeClock.set(false);if(running&&!finished)sendProgress();if(e.persisted)return;clearInterval(heartbeat);puzzle?.destroy()});window.addEventListener('pageshow',e=>{if(e.persisted)syncActiveClock(true)});
window.elfArcadeHelpPause=(on)=>{if(on){activeClock.set(false);puzzle?.cancelDrag();sendProgress();}helpPaused=!!on;syncActiveClock(!on);setInput(!on&&running&&!preview);return true};(window.ElfArcadeReady?.signal({type:'elf-arcade-ready',game:'jigsaw'})||post({type:'elf-arcade-ready',game:'jigsaw'}));
})();
