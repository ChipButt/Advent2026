(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('puzzleCanvas'),stage=$('puzzleStage'),post=m=>parent.postMessage(m,'*');
let puzzle=null,challenge=null,trace=[],running=false,finished=false,started=0,sound=true,ready=false,raf=0;
const format=ms=>{const d=Math.max(0,Math.floor(ms/100));return String(Math.floor(d/600)).padStart(2,'0')+':'+String(Math.floor(d/10)%60).padStart(2,'0')+'.'+d%10;};
function tick(){if(running&&!eaHelpPaused)$('raceTime').textContent=format(performance.now()-started);raf=requestAnimationFrame(tick);}
function setInput(on){canvas.style.pointerEvents=on?'auto':'none';$('recallPieces').disabled=!on;}
async function load(c){
 if(!c||c.version!==2||c.art_version!=="arcade-year-round-v1"||c.grid!==6||typeof c.seed!=='string'||!Array.isArray(c.tokens)||c.tokens.length!==36||!window.ElfArcadeJigsawCatalog.some(x=>x.id===c.picture&&x.difficulty==='medium'))return;
 if(puzzle)puzzle.destroy();challenge=c;trace=[];running=false;finished=false;ready=false;setInput(false);$('startPuzzleButton').disabled=true;
 $('puzzleTitle').textContent=window.ElfArcadeJigsawCatalog.find(x=>x.id===c.picture).title;
 puzzle=GameBoxJigsaw.create({canvas,image:'./assets/year-round/'+c.picture+'.webp',rows:6,columns:6,guideOpacity:0,snapTolerance:.24,snapDuration:125,seed:c.seed,sound,vibration:true,
 onSnap:p=>{if(running&&!finished)trace.push([c.tokens[p.id],p.row,p.col,p.dx||0,p.dy||0]);},
 onProgress:({placed,total})=>{$('raceProgress').textContent=placed+' / '+total;},
 onComplete:()=>{if(finished||!running||trace.length!==36)return;finished=true;running=false;setInput(false);$('raceTime').textContent=format(performance.now()-started);post({type:'elf-arcade-finish',trace});}
 });
 try{await puzzle.ready;ready=true;$('loadStatus').textContent='Ready to start.';$('startPuzzleButton').hidden=false;$('startPuzzleButton').disabled=false;$('retryImage').hidden=true;}
 catch{$('loadStatus').textContent='Picture could not be loaded.';$('retryImage').hidden=false;}
}
$('startPuzzleButton').onclick=()=>{if(!ready||running||finished)return;puzzle.restartCount=0;puzzle.restart(false);trace=[];running=true;started=performance.now();$('howToSheet').classList.remove('show');setInput(true);};
$('retryImage').onclick=()=>{if(challenge)void load(challenge);};
$('recallPieces').onclick=()=>{if(running)puzzle.recallLoosePieces();};
$('menuButton').onclick=()=>{if(running&&!finished&&!eaHelpPaused)post({type:'elf-arcade-open-controls'});};
$('closeMenu').onclick=()=>{$('menuSheet').classList.remove('show');if(running)setInput(true);};
function toggleSound(){sound=!sound;if(puzzle)puzzle.options.sound=sound;$('soundState').textContent=sound?'On':'Off';$('hudSound').setAttribute('aria-pressed',String(sound));$('hudSound').setAttribute('aria-label','Sound '+(sound?'on':'off'));$('hudSound').querySelector('img').src='../assets/gamebox/kenney/icons/Game Icons/White/2x/audio'+(sound?'On':'Off')+'.png';}$('soundButton').onclick=toggleSound;$('hudSound').onclick=toggleSound;
$('howToButton').onclick=()=>{$('menuSheet').classList.remove('show');$('howToSheet').classList.add('show');$('startPuzzleButton').hidden=true;$('howToBack').hidden=false;};
$('howToBack').onclick=()=>{$('howToSheet').classList.remove('show');$('howToBack').hidden=true;if(running)setInput(true);};
window.addEventListener('message',e=>{if(e.source!==parent||e.data?.type!=='elf-arcade-init'||e.data.game!=='jigsaw'||!e.data.challenge)return;void load(e.data.challenge);});
document.addEventListener('selectstart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('pagehide',e=>{if(e.persisted)return;cancelAnimationFrame(raf);puzzle?.destroy();});
tick();post({type:'elf-arcade-ready'});

/* Authoritative ranked guide pause: freeze visual timer and accept server elapsed on resume. */
var eaHelpPaused=false;window.elfArcadeHelpPause=(on,receipt)=>{if(on){if(!running)return false;eaHelpPaused=true;setInput(false);return true;}if(eaHelpPaused){if(Number.isFinite(receipt?.effective_elapsed_ms))started=performance.now()-receipt.effective_elapsed_ms;eaHelpPaused=false;if(running)setInput(true);}return true;};
})();