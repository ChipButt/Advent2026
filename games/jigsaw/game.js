(function(){
'use strict';
const $=id=>document.getElementById(id);
const launch=new URLSearchParams(location.search);
const mode=launch.get('elfMode')||'practice';
const review=mode==='images',official=mode==='official',embedded=window.parent!==window;
const attempt=launch.get('elfAttempt');
document.body.classList.toggle('image-review',review);
document.body.classList.toggle('official',official);
document.body.classList.toggle('embedded',embedded);
const canvas=$('puzzleCanvas'),stage=$('puzzleStage'),menu=$('menuSheet'),howTo=$('howToSheet'),win=$('winOverlay');
const start=$('startPuzzleButton'),status=$('loadStatus'),fileInput=$('imageFile'),pieceButtons=[...document.querySelectorAll('[data-piece-grid]')];
const LOCK_KEY='elflympics-jigsaw-started:'+attempt;
const IMG='assets/test-christmas-scene.svg';
let started=null,finished=null,submitted=false,ready=false,busy=false,startedOnce=false,guideIndex=0,sound=true,activeImage=IMG;
const guideValues=[0,.10,.28],guideLabels=['Off','Faint','Strong'],guideKeys=['off','faint','strong'];
const ICON_BASE='../assets/gamebox/kenney/icons/Game Icons/White/2x/',CHECK_EMPTY='../assets/gamebox/kenney/ui/UI Pack/Grey/Double/check_square_grey.png',CHECK_ON='../assets/gamebox/kenney/ui/UI Pack/Green/Double/check_square_color_checkmark.png';
const format=ms=>{const ticks=Math.max(0,Math.floor(ms/100+1e-9));return String(Math.floor(ticks/600)).padStart(2,'0')+':'+String(Math.floor(ticks/10)%60).padStart(2,'0')+'.'+ticks%10;};
function paintTime(){const ms=finished!==null?finished:started!==null?performance.now()-started:0;$('raceTime').textContent=format(ms);}
function setInput(on){canvas.style.pointerEvents=on?'auto':'none';}
function closeMenu(){menu.classList.remove('show');}
function openMenu(){menu.classList.add('show');}
function updateGuideVisual(){const key=guideKeys[guideIndex];$('guideState').textContent=guideLabels[guideIndex];$('guideButton').dataset.guide=key;document.querySelectorAll('[data-guide-label]').forEach(item=>item.classList.toggle('active',item.dataset.guideLabel===key));}
function updateSoundVisual(){$('soundState').textContent=sound?'On':'Off';$('soundIcon').src=ICON_BASE+(sound?'audioOn.png':'audioOff.png');$('soundCheck').src=sound?CHECK_ON:CHECK_EMPTY;$('soundButton').dataset.enabled=sound?'true':'false';}
function syncStageArt(){const l=puzzle.layout;if(!l)return;stage.style.setProperty('--board-x',l.boardX+'px');stage.style.setProperty('--board-y',l.boardY+'px');stage.style.setProperty('--board-size',l.boardSize+'px');}
function onProgress({placed,total}){$('raceProgress').textContent=placed+' / '+total;$('winPieceCount').textContent=total;if(total>0&&placed===total&&started!==null&&finished===null){finished=Math.max(1,performance.now()-started);paintTime();setInput(false);}}
function complete(){if(started===null||finished===null||submitted||!puzzle.completed)return;submitted=true;const score=Math.ceil(finished/100)/10;$('finalTime').textContent=format(Math.round(score*1000));win.classList.add('show');if(!review&&embedded)window.parent.postMessage({type:'elflympics-finish',version:1,game:'jigsaw',attemptId:attempt,score},location.origin);}
const puzzle=GameBoxJigsaw.create({canvas,image:IMG,rows:6,columns:6,guideOpacity:0,snapTolerance:.24,snapDuration:125,seed:'elflympics-jigsaw-fixed-v1',sound:true,vibration:true,onProgress,onComplete:complete});
setInput(false);start.disabled=true;
function showStart(message){started=null;finished=null;submitted=false;paintTime();setInput(false);win.classList.remove('show');closeMenu();howTo.classList.add('show');status.textContent=message;start.disabled=!ready||busy;$('closeHowTo').hidden=true;}
function lockOfficial(){
 if(!official)return true;if(!attempt||startedOnce)return false;
 try{if(sessionStorage.getItem(LOCK_KEY))return false;sessionStorage.setItem(LOCK_KEY,'1');}catch(_){/* storage unavailable; server attempt remains reserved */}
 startedOnce=true;return true;
}
function begin(){
 if(!ready||busy||started!==null)return;
 if(!lockOfficial()){status.textContent='This official attempt has already started. Return to the championship.';start.disabled=true;return;}
 puzzle.restartCount=0;puzzle.restart(false);closeMenu();howTo.classList.remove('show');started=performance.now();finished=null;submitted=false;setInput(true);paintTime();
}
function restartReview(){if(official||busy)return;puzzle.restartCount=0;puzzle.restart(false);showStart('Ready to start.');}
function chooseImage(){if(!review||busy)return;fileInput.value='';fileInput.click();}
async function loadLocal(file){
 if(!review||busy||!file)return;
 if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>20*1024*1024){showStart('Choose a PNG, JPG or WebP image under 20 MB.');return;}
 busy=true;ready=false;showStart('Preparing your image…');
 const url=URL.createObjectURL(file);
 try{
  const im=new Image();await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject;im.src=url;});
  const size=Math.min(im.naturalWidth,im.naturalHeight);
  if(size<256)throw Error('Please use an image at least 256 × 256 pixels.');
  const c=document.createElement('canvas');c.width=c.height=Math.min(size,1024);
  c.getContext('2d').drawImage(im,(im.naturalWidth-size)/2,(im.naturalHeight-size)/2,size,size,0,0,c.width,c.height);
  const next=c.toDataURL('image/png');await puzzle.setImage(next);activeImage=next;$('puzzleTitle').textContent=file.name.replace(/\.[^.]+$/,'').slice(0,28)||'Uploaded image';
  ready=true;syncStageArt();status.textContent='Image loaded. This preview is not an official score.';
 }catch(err){
  try{await puzzle.setImage(activeImage);ready=true;syncStageArt();}catch(_){ready=false;}
  status.textContent=err.message||'The image could not be loaded.';
 }finally{URL.revokeObjectURL(url);busy=false;start.disabled=!ready;}
}
$('menuButton').onclick=openMenu;$('closeMenu').onclick=closeMenu;
menu.addEventListener('click',e=>{if(e.target===menu)closeMenu();});
$('startPuzzleButton').onclick=begin;
$('closeHowTo').onclick=()=>{if(review&&started!==null)howTo.classList.remove('show');};
$('howToButton').onclick=()=>{if(review){closeMenu();$('closeHowTo').hidden=started===null;howTo.classList.add('show');}};
$('restartButton').onclick=restartReview;$('winRestart').onclick=restartReview;
$('chooseImage').onclick=chooseImage;$('reviewUpload').onclick=chooseImage;$('winChooseImage').onclick=chooseImage;
$('winHome').onclick=()=>{if(!embedded)location.href='../../';};
$('guideButton').onclick=()=>{if(review){guideIndex=(guideIndex+1)%guideValues.length;puzzle.setGuideOpacity(guideValues[guideIndex]);updateGuideVisual();}};
pieceButtons.forEach(button=>button.onclick=()=>{if(!review||busy||!ready)return;const grid=Number(button.dataset.pieceGrid);puzzle.setGrid(grid,grid);pieceButtons.forEach(item=>{const selected=item===button;item.classList.toggle('selected',selected);item.setAttribute('aria-pressed',String(selected));});restartReview();requestAnimationFrame(syncStageArt);});
$('soundButton').onclick=()=>{sound=!sound;puzzle.setSound(sound);updateSoundVisual();};
fileInput.onchange=()=>loadLocal(fileInput.files?.[0]);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('show'))closeMenu();});
if(review){$('puzzleTitle').textContent='Image review';$('challengeRules').innerHTML='<strong>Image review mode</strong><span>Upload a picture, choose the piece count and test the result. Images stay on this device; no official score is submitted.</span>';}
if(!embedded){document.querySelector('.hud a').href='../../';document.querySelector('.hud a').setAttribute('aria-label','Back to Elflympics');document.querySelector('.homeAction').href='../../';document.querySelector('.homeAction span').textContent='Back to Elflympics';$('winHome').querySelector('span').textContent='Back to Elflympics';}
updateGuideVisual();updateSoundVisual();
Promise.resolve(puzzle.ready).then(()=>{ready=true;syncStageArt();showStart(review?'Upload a picture or try the test illustration.':'Ready · same 36-piece challenge for every player.');if(official){let used=false;try{used=!!sessionStorage.getItem(LOCK_KEY);}catch(_){}if(!attempt||used){start.disabled=true;status.textContent='Official attempt unavailable. Return to the championship.';}}}).catch(()=>{status.textContent='Picture failed to load. Return to the championship and report this issue.';});
window.addEventListener('resize',()=>requestAnimationFrame(syncStageArt),{passive:true});setInterval(paintTime,100);
})();