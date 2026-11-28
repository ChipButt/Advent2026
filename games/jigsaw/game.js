(function(){
'use strict';
const $=id=>document.getElementById(id);
const launch=new URLSearchParams(location.search),mode=launch.get('elfMode')||'practice';
const official=mode==='official',workshop=/(^|\.)elflympics-workshop-2026\.pages\.dev$/.test(location.hostname)||launch.get('elfWorkshop')==='1',embedded=window.parent!==window;
let preview=mode==='preview'&&workshop,race=official||preview,practice=!race,chosen=official||preview;
const managed=launch.get('elfManaged')==='1'&&embedded;
const attempt=launch.get('elfAttempt'),LOCK_KEY='elflympics-jigsaw-started:'+attempt;
const catalog=[{"id":"easy-snowman","title":"Snowman’s Cottage","difficulty":"easy","mode":"practice","src":"assets/christmas/easy-snowman.webp"},{"id":"easy-tree","title":"Christmas Tree","difficulty":"easy","mode":"practice","src":"assets/christmas/easy-tree.webp"},{"id":"easy-sleigh","title":"Santa’s Sleigh","difficulty":"easy","mode":"official","src":"assets/christmas/easy-sleigh.webp"},{"id":"medium-market","title":"Christmas Market","difficulty":"medium","mode":"practice","src":"assets/christmas/medium-market.webp"},{"id":"medium-baking","title":"Gingerbread Kitchen","difficulty":"medium","mode":"practice","src":"assets/christmas/medium-baking.webp"},{"id":"medium-fireplace","title":"Christmas Fireplace","difficulty":"medium","mode":"official","src":"assets/christmas/medium-fireplace.webp"},{"id":"hard-workshop","title":"Santa’s Workshop","difficulty":"hard","mode":"practice","src":"assets/christmas/hard-workshop.webp"},{"id":"hard-village","title":"Christmas Village","difficulty":"hard","mode":"practice","src":"assets/christmas/hard-village.webp"},{"id":"hard-ornaments","title":"Christmas Decorations","difficulty":"hard","mode":"official","src":"assets/christmas/hard-ornaments.webp"}];
const officialImages=catalog.filter(x=>x.mode==='official');
const labels={easy:'Easy',medium:'Medium',hard:'Difficult'};
const canvas=$('puzzleCanvas'),stage=$('puzzleStage'),menu=$('menuSheet'),howTo=$('howToSheet'),win=$('winOverlay'),start=$('startPuzzleButton'),status=$('loadStatus');
const difficulty=$('imageDifficulty'),choices=$('imageChoices'),pieceCount=$('practicePieceCount'),retry=$('retryImage');
document.body.classList.toggle('official',official);document.body.classList.toggle('competition-preview',preview);document.body.classList.toggle('practice-mode',practice);document.body.classList.toggle('embedded',embedded);
let started=null,finished=null,submitted=false,ready=false,busy=true,startedOnce=false,sound=true,round=0,totalMs=0,advancing=false,failed=false;
let active= race?officialImages[0]:catalog.find(x=>x.mode==='practice'&&x.difficulty==='easy');
const ICON_BASE='../assets/gamebox/kenney/icons/Game Icons/White/2x/',CHECK_EMPTY='../assets/gamebox/kenney/ui/UI Pack/Grey/Double/check_square_grey.png',CHECK_ON='../assets/gamebox/kenney/ui/UI Pack/Green/Double/check_square_color_checkmark.png';
const format=ms=>{const ticks=Math.max(0,Math.floor(ms/100+1e-9));return String(Math.floor(ticks/600)).padStart(2,'0')+':'+String(Math.floor(ticks/10)%60).padStart(2,'0')+'.'+ticks%10;};
function paintTime(){const ms=finished!==null?finished:started!==null?performance.now()-started:0;$('raceTime').textContent=format(totalMs+ms);}
function setInput(on){canvas.style.pointerEvents=on?'auto':'none';}
function hideBoard(on){canvas.style.visibility=on?'hidden':'visible';}
function closeMenu(){menu.classList.remove('show');}
function openMenu(){if(!busy)menu.classList.add('show');}
function updateSoundVisual(){$('soundState').textContent=sound?'On':'Off';$('soundIcon').src=ICON_BASE+(sound?'audioOn.png':'audioOff.png');$('soundCheck').src=sound?CHECK_ON:CHECK_EMPTY;$('soundButton').dataset.enabled=sound?'true':'false';}
function syncStageArt(){const l=puzzle.layout;if(!l)return;stage.style.setProperty('--board-x',l.boardX+'px');stage.style.setProperty('--board-y',l.boardY+'px');stage.style.setProperty('--board-size',l.boardSize+'px');}
function unavailable(){if(!official||startedOnce)return false;if(!attempt)return true;try{return !!sessionStorage.getItem(LOCK_KEY);}catch(_){return false;}}
function refreshControls(){start.disabled=!chosen||!ready||busy||unavailable();retry.hidden=!failed;retry.disabled=busy;difficulty.disabled=busy;pieceCount.disabled=busy;for(const b of choices.querySelectorAll('button'))b.disabled=busy;}
function onProgress({placed,total}){$('raceProgress').textContent=placed+' / '+total;if(total>0&&placed===total&&started!==null&&finished===null){finished=Math.max(1,performance.now()-started);paintTime();setInput(false);}}
function complete(){
 if(started===null||finished===null||submitted||!puzzle.completed||advancing)return;
 submitted=true;
 if(official&&round<officialImages.length-1){
  totalMs+=finished;started=null;finished=null;round++;paintTime();
  advancing=true;void prepareRound(true);return;
 }
 const score=Math.ceil((totalMs+finished)/100)/10;
 if(practice){if(managed){window.parent.postMessage({type:'elflympics-practice-complete',game:'jigsaw',score},location.origin);return;}returnToModes('Practice complete · '+format(Math.round(score*1000)));return;}
 $('finalTime').textContent=format(Math.round(score*1000));
 $('completeTitle').textContent=race?'Race complete':'Puzzle complete';
 $('completeSummary').textContent=official?'All three puzzles completed.':'All puzzle pieces are in place.';
 win.classList.add('show');
 if(official&&embedded)window.parent.postMessage({type:'elflympics-finish',version:1,game:'jigsaw',attemptId:attempt,score},location.origin);
}
const puzzle=GameBoxJigsaw.create({canvas,image:active.src,rows:6,columns:6,guideOpacity:0,snapTolerance:.24,snapDuration:125,seed:'elflympics-jigsaw-fixed-v1',sound:true,vibration:true,onProgress,onComplete:complete});
setInput(false);hideBoard(true);start.disabled=true;
function showStart(message){
 syncModeUI();started=null;finished=null;submitted=false;paintTime();setInput(false);hideBoard(true);win.classList.remove('show');closeMenu();howTo.classList.add('show');status.textContent=unavailable()?'Official attempt unavailable. Return to the championship.':message;refreshControls();}
function lockOfficial(){if(!official||startedOnce)return true;if(unavailable())return false;try{sessionStorage.setItem(LOCK_KEY,'1');}catch(_){}startedOnce=true;return true;}
function begin(){
 if(!chosen)return;
 if(!ready||busy||started!==null||!lockOfficial())return;
 puzzle.restartCount=0;puzzle.restart(false);closeMenu();howTo.classList.remove('show');started=performance.now();finished=null;submitted=false;hideBoard(false);setInput(true);paintTime();
}
function updateHeading(){
 if(!official){$('roundLabel').hidden=true;$('puzzleTitle').textContent=active.title;return;}
 $('puzzleTitle').textContent=race?'Round '+(round+1)+' · '+labels[active.difficulty]:active.title;
 if(race){$('raceRound').textContent=(round+1)+' / 3';$('roundLabel').hidden=false;$('challengeRules').innerHTML='<strong>Round '+(round+1)+' of 3 · '+labels[active.difficulty]+'</strong><span>36 pieces per round. Complete all three in the fastest combined time.</span>';}
}
function renderChoices(){
 choices.replaceChildren();if(!practice)return;
 for(const item of catalog.filter(x=>x.mode==='practice'&&x.difficulty===difficulty.value)){
  const b=document.createElement('button');b.type='button';b.className='artChoice';b.setAttribute('aria-pressed',String(active.id===item.id));
  const img=document.createElement('img');img.src=item.src;img.alt='';const caption=document.createElement('span');caption.textContent=item.title;b.append(img,caption);b.onclick=()=>{if(!busy)void selectArt(item);};choices.append(b);
 }
 refreshControls();
}
async function selectArt(item,auto=false){
 active=item;busy=true;ready=false;failed=false;updateHeading();showStart('Loading picture…');renderChoices();
 try{await puzzle.setImage(item.src);ready=true;syncStageArt();}
 catch(_){failed=true;}
 finally{busy=false;advancing=false;showStart(ready?'Ready to start.':'Picture could not be loaded. Retry to continue.');renderChoices();}
 if(auto&&ready)begin();
}
function prepareRound(auto){return selectArt(officialImages[round],auto);}
function syncModeUI(){
 $('modeButtons').hidden=chosen;
 $('challengeOptions').hidden=!chosen||official;
 $('imageChoices').hidden=!practice;
 start.hidden=!chosen;
 $('selectedMode').textContent=preview?'Official Attempt · Workshop test': 'Practice';
 start.textContent=preview?'Start Official Attempt':official?'Start Puzzle':'Start Practice';
 $('chooseOfficial').disabled=!workshop||busy;
 $('choosePractice').disabled=busy;
 document.body.classList.toggle('competition-preview',preview);
 document.body.classList.toggle('practice-mode',practice);
 $('challengeRules').innerHTML=official?'<strong>Competition rules</strong><span>Complete all three puzzles in the fastest combined time.</span>':preview?'<strong>Official Attempt</strong><span>Workshop test only. Choose image difficulty and number of pieces. No live score is recorded.</span>':'<strong>Choose your mode</strong><span>Practise as often as you like. Choose image difficulty and number of pieces for your attempt.</span>';
}
function returnToModes(message){
 chosen=false;preview=false;race=false;practice=true;round=0;totalMs=0;showStart(message);
}
function chooseMode(isOfficial){
 if(busy||official||(isOfficial&&!workshop))return;
 chosen=true;preview=isOfficial;race=preview;practice=!preview;totalMs=0;round=0;
 syncModeUI();void selectArt(catalog.find(x=>x.mode===(preview?'official':'practice')&&x.difficulty===difficulty.value));
}
function exitToElflympics(){
 if(embedded)window.parent.postMessage({type:'elflympics-exit',game:'jigsaw'},location.origin);
 else location.href='../../';
}
$('choosePractice').onclick=()=>chooseMode(false);
$('chooseOfficial').onclick=()=>chooseMode(true);
$('howToBack').onclick=()=>{if(busy)return;if(chosen&&!managed&&!official)returnToModes('Choose your challenge.');else exitToElflympics();};
$('howToButton').onclick=()=>{if(!official&&!busy)returnToModes('Choose your challenge.');};
function restartPractice(){if(busy||official)return;returnToModes('Choose your challenge.');}
difficulty.onchange=()=>{if(!official&&!busy)void selectArt(catalog.find(x=>x.mode===(preview?'official':'practice')&&x.difficulty===difficulty.value));};
pieceCount.onchange=()=>{if(official||busy||!ready)return;const grid=Number(pieceCount.value);if(!Number.isInteger(grid)||grid<3||grid>13)return;puzzle.setGrid(grid,grid);syncStageArt();showStart('Ready to start.');};
retry.onclick=()=>{if(!busy)void selectArt(active,false);};
$('menuButton').onclick=openMenu;$('closeMenu').onclick=closeMenu;menu.addEventListener('click',e=>{if(e.target===menu)closeMenu();});start.onclick=begin;
$('restartButton').onclick=restartPractice;$('winRestart').onclick=restartPractice;$('winHome').onclick=exitToElflympics;
$('soundButton').onclick=()=>{sound=!sound;puzzle.setSound(sound);updateSoundVisual();};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('show'))closeMenu();});
if(practice){$('challengeRules').innerHTML='<strong>Practice</strong><span>Choose a picture and piece count. Drag every piece into its correct position as quickly as you can.</span>';}
if(!embedded){document.querySelector('.hud a').href='../../';document.querySelector('.hud a').setAttribute('aria-label','Back to Elflympics');document.querySelector('.homeAction').href='../../';document.querySelector('.homeAction span').textContent='Back to Elflympics';$('winHome').querySelector('span').textContent='Back to Elflympics';}
syncModeUI();updateSoundVisual();updateHeading();renderChoices();
Promise.resolve(puzzle.ready).then(async()=>{busy=false;ready=true;syncStageArt();if(managed&&!official){chosen=true;const d=launch.get('difficulty');difficulty.value=['easy','medium','hard'].includes(d)?d:'easy';const p=Number(launch.get('pieces'));if(Number.isInteger(p)&&p>=3&&p<=13){pieceCount.value=String(p);puzzle.setGrid(p,p);syncStageArt();}const selected=catalog.find(x=>x.id===launch.get('picture')&&x.mode==='practice'&&x.difficulty===difficulty.value);const item=selected||catalog.find(x=>x.mode===(preview?'official':'practice')&&x.difficulty===difficulty.value);await selectArt(item);}else{showStart(race?'Ready · three official puzzles.':'Ready to start.');renderChoices();}}).catch(()=>{busy=false;failed=true;showStart('Picture could not be loaded. Retry to continue.');});
window.addEventListener('resize',()=>requestAnimationFrame(syncStageArt),{passive:true});setInterval(paintTime,100);
if(window.ElfDemo)window.ElfDemo.run(async d=>{
 await puzzle.ready;
 while(busy)await d.wait(80);
 chosen=true;puzzle.setGrid(3,3);pieceCount.value="3";puzzle.setSound(false);sound=false;puzzle.options.vibration=false;syncStageArt();begin();setInput(false);d.ready();
 await d.wait(450);
 for(let i=0;i<5;i++){
  const p=puzzle.pieces.find(p=>!p.locked&&!p.anim);if(!p)break;
  puzzle.options.snapDuration=650;puzzle.snapPiece(p);await d.wait(1050);
 }
});
})();