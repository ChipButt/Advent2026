(function(){
'use strict';
const $=id=>document.getElementById(id);
const launch=new URLSearchParams(location.search),mode=launch.get('elfMode')||'practice';
const review=mode==='images',official=mode==='official',preview=mode==='preview',race=official||preview,practice=!review&&!race,embedded=window.parent!==window;
const attempt=launch.get('elfAttempt'),LOCK_KEY='elflympics-jigsaw-started:'+attempt;
const catalog=[{"id":"easy-snowman","title":"Snowman’s Cottage","difficulty":"easy","mode":"practice"},{"id":"easy-tree","title":"Christmas Tree","difficulty":"easy","mode":"practice"},{"id":"easy-sleigh","title":"Santa’s Sleigh","difficulty":"easy","mode":"official"},{"id":"medium-market","title":"Christmas Market","difficulty":"medium","mode":"practice"},{"id":"medium-baking","title":"Gingerbread Kitchen","difficulty":"medium","mode":"practice"},{"id":"medium-fireplace","title":"Christmas Fireplace","difficulty":"medium","mode":"official"},{"id":"hard-workshop","title":"Santa’s Workshop","difficulty":"hard","mode":"practice"},{"id":"hard-village","title":"Christmas Village","difficulty":"hard","mode":"practice"},{"id":"hard-ornaments","title":"Christmas Decorations","difficulty":"hard","mode":"official"}];
const officialImages=catalog.filter(x=>x.mode==='official');
const labels={easy:'Easy',medium:'Medium',hard:'Difficult'};
const packPath='assets/christmas-art-v1.json';
const IMG='assets/test-christmas-scene.svg';
const canvas=$('puzzleCanvas'),stage=$('puzzleStage'),menu=$('menuSheet'),howTo=$('howToSheet'),win=$('winOverlay'),start=$('startPuzzleButton'),status=$('loadStatus'),fileInput=$('imageFile');
const pieces=[...document.querySelectorAll('[data-piece-grid]')],difficulty=$('imageDifficulty'),choices=$('imageChoices'),pieceCount=$('practicePieceCount');
document.body.classList.toggle('image-review',review);document.body.classList.toggle('official',official);document.body.classList.toggle('competition-preview',preview);document.body.classList.toggle('practice-mode',practice);document.body.classList.toggle('embedded',embedded);
let started=null,finished=null,submitted=false,ready=false,busy=false,startedOnce=false,guideIndex=0,sound=true,activeImage=IMG,activeId=null,round=0,totalMs=0,pack=null,packSource=null,advancing=false;
const guideValues=[0,.10,.28],guideLabels=['Off','Faint','Strong'],guideKeys=['off','faint','strong'];
const ICON_BASE='../assets/gamebox/kenney/icons/Game Icons/White/2x/',CHECK_EMPTY='../assets/gamebox/kenney/ui/UI Pack/Grey/Double/check_square_grey.png',CHECK_ON='../assets/gamebox/kenney/ui/UI Pack/Green/Double/check_square_color_checkmark.png';
const format=ms=>{const ticks=Math.max(0,Math.floor(ms/100+1e-9));return String(Math.floor(ticks/600)).padStart(2,'0')+':'+String(Math.floor(ticks/10)%60).padStart(2,'0')+'.'+ticks%10;};
function paintTime(){const ms=finished!==null?finished:started!==null?performance.now()-started:0;$('raceTime').textContent=format(totalMs+ms);}
function setInput(on){canvas.style.pointerEvents=on?'auto':'none';}
function closeMenu(){menu.classList.remove('show');}
function openMenu(){menu.classList.add('show');}
function updateGuideVisual(){const key=guideKeys[guideIndex];$('guideState').textContent=guideLabels[guideIndex];$('guideButton').dataset.guide=key;document.querySelectorAll('[data-guide-label]').forEach(item=>item.classList.toggle('active',item.dataset.guideLabel===key));}
function updateSoundVisual(){$('soundState').textContent=sound?'On':'Off';$('soundIcon').src=ICON_BASE+(sound?'audioOn.png':'audioOff.png');$('soundCheck').src=sound?CHECK_ON:CHECK_EMPTY;$('soundButton').dataset.enabled=sound?'true':'false';}
function syncStageArt(){const l=puzzle.layout;if(!l)return;stage.style.setProperty('--board-x',l.boardX+'px');stage.style.setProperty('--board-y',l.boardY+'px');stage.style.setProperty('--board-size',l.boardSize+'px');}
function onProgress({placed,total}){$('raceProgress').textContent=placed+' / '+total;$('winPieceCount').textContent=total;if(total>0&&placed===total&&started!==null&&finished===null){finished=Math.max(1,performance.now()-started);paintTime();setInput(false);}}
function complete(){
 if(started===null||finished===null||submitted||!puzzle.completed||advancing)return;
 submitted=true;
 if(race&&round<officialImages.length-1){
  totalMs+=finished;started=null;finished=null;round++;paintTime();
  advancing=true;win.classList.remove('show');void prepareRound(true);
  return;
 }
 const score=Math.ceil((totalMs+finished)/100)/10;
 $('finalTime').textContent=format(Math.round(score*1000));
 $('completeTitle').textContent=race?'Race complete':'Puzzle complete';
 $('completeSummary').textContent=race?'All three official-difficulty puzzles completed.':'All puzzle pieces are in place.';
 win.classList.add('show');
 if(!review&&!preview&&embedded)window.parent.postMessage({type:'elflympics-finish',version:1,game:'jigsaw',attemptId:attempt,score},location.origin);
}
const puzzle=GameBoxJigsaw.create({canvas,image:IMG,rows:6,columns:6,guideOpacity:0,snapTolerance:.24,snapDuration:125,seed:'elflympics-jigsaw-fixed-v1',sound:true,vibration:true,onProgress,onComplete:complete});
setInput(false);start.disabled=true;
function updateStart(){start.disabled=!ready||busy||(!review&&!pack)||(official&&packSource!=='published');}
function showStart(message){started=null;finished=null;submitted=false;paintTime();setInput(false);win.classList.remove('show');closeMenu();howTo.classList.add('show');status.textContent=message;updateStart();$('closeHowTo').hidden=true;}
function lockOfficial(){if(!official||startedOnce)return !official||startedOnce;if(!attempt)return false;try{if(sessionStorage.getItem(LOCK_KEY))return false;sessionStorage.setItem(LOCK_KEY,'1');}catch(_){}startedOnce=true;return true;}
function begin(){
 if(!ready||busy||started!==null||(!review&&!pack))return;
 if(official&&(packSource!=='published'||!lockOfficial())){status.textContent='Official attempt unavailable. Return to the championship.';start.disabled=true;return;}
 puzzle.restartCount=0;puzzle.restart(false);closeMenu();howTo.classList.remove('show');started=performance.now();finished=null;submitted=false;setInput(true);paintTime();
}
function restartReview(){if(official||busy)return;round=0;totalMs=0;if(race){void prepareRound(false);return;}puzzle.restartCount=0;puzzle.restart(false);showStart('Ready to start.');}
function validatePack(input){
 if(input?.version!==1||!Array.isArray(input.images)||input.images.length!==catalog.length)throw Error('Expected the approved nine-image Christmas pack.');
 const map=new Map();
 for(const item of catalog){const found=input.images.filter(x=>x.id===item.id);if(found.length!==1)throw Error('Missing or duplicate approved image: '+item.id);const f=found[0];if(f.mode!==item.mode||f.difficulty!==item.difficulty||f.width!==1024||f.height!==1024||typeof f.src!=='string'||!/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(f.src))throw Error('Invalid image entry: '+item.id);map.set(item.id,{...item,src:f.src});}
 return map;
}
async function loadArt(id){
 if(!pack||!pack.has(id))return;
 busy=true;ready=false;updateStart();setInput(false);status.textContent='Preparing picture…';
 try{const item=pack.get(id);started=null;finished=null;submitted=false;await puzzle.setImage(item.src);activeImage=item.src;activeId=id;ready=true;$('puzzleTitle').textContent=item.title;syncStageArt();}
 catch(err){status.textContent=err.message||'Image could not be loaded.';ready=false;}
 finally{busy=false;updateStart();}
}
function renderChoices(){
 choices.replaceChildren();if(!pack||!practice)return;
 for(const item of catalog.filter(x=>x.mode==='practice'&&x.difficulty===difficulty.value)){
  const b=document.createElement('button');b.type='button';b.className='artChoice';b.setAttribute('aria-pressed',String(activeId===item.id));
  const img=document.createElement('img');img.src=pack.get(item.id).src;img.alt='';const caption=document.createElement('span');caption.textContent=item.title;b.append(img,caption);b.onclick=async()=>{if(busy)return;await loadArt(item.id);renderChoices();showStart(ready?'Ready to start.':'Image failed to load.');};choices.append(b);
 }
}
async function selectDifficulty(){
 if(!practice||!pack||busy)return;const item=catalog.find(x=>x.mode==='practice'&&x.difficulty===difficulty.value);await loadArt(item.id);renderChoices();showStart(ready?'Ready to start.':'Image failed to load.');
}
async function prepareRound(auto){
 const item=officialImages[round];if(!item)return;
 $('raceRound').textContent=(round+1)+' / 3';$('roundLabel').hidden=false;
 $('challengeRules').innerHTML='<strong>Official image '+(round+1)+' of 3 · '+labels[item.difficulty]+'</strong><span>36 pieces in each round. Complete all three in the fastest combined time. No picture guide.</span>';
 await loadArt(item.id);
 advancing=false;
 if(!ready){showStart('Could not load the next approved picture.');return;}
 showStart(auto?'Next round ready. Your completed time is preserved.':'Ready · three official-difficulty puzzles.');
 if(auto)begin();
}
async function installPack(data,source){
 if(busy)return;
 pack=validatePack(data);packSource=source;
 $('packImport').hidden=source==='published'||official;
 if(practice){await selectDifficulty();}
 else if(race){round=0;totalMs=0;await prepareRound(false);}
 else{ready=true;showStart('Nine-image pack loaded. Use image review to test a local picture.');}
}
async function loadPublished(){
 try{const res=await fetch(packPath,{cache:'no-cache'});if(!res.ok)throw Error('Approved image pack not installed on the server.');await installPack(await res.json(),'published');}
 catch(err){if(!review){ready=false;showStart(official?'Official image pack unavailable. Contact the organiser.':err.message+' Import the approved pack to playtest on this device.');$('packImport').hidden=official;}}
}
$('packFile').onchange=async()=>{if(official)return;const file=$('packFile').files?.[0];if(!file)return;try{if(file.size>12*1024*1024)throw Error('Pack is too large.');await installPack(JSON.parse(await file.text()),'local');}catch(e){status.textContent=e.message||'Invalid artwork pack.';}};
$('packImport').onclick=()=>$('packFile').click();
difficulty.onchange=selectDifficulty;
pieceCount.onchange=()=>{if(!practice||busy||!ready)return;const grid=Number(pieceCount.value);if(grid<3||grid>13||!Number.isInteger(grid))return;puzzle.setGrid(grid,grid);restartReview();syncStageArt();};
function chooseImage(){if(!review||busy)return;fileInput.value='';fileInput.click();}
async function loadLocal(file){
 if(!review||busy||!file)return;
 if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>20*1024*1024){showStart('Choose a PNG, JPG or WebP image under 20 MB.');return;}
 busy=true;ready=false;showStart('Preparing your image…');const url=URL.createObjectURL(file);
 try{const im=new Image();await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject;im.src=url;});const size=Math.min(im.naturalWidth,im.naturalHeight);if(size<256)throw Error('Please use an image at least 256 × 256 pixels.');const c=document.createElement('canvas');c.width=c.height=Math.min(size,1024);c.getContext('2d').drawImage(im,(im.naturalWidth-size)/2,(im.naturalHeight-size)/2,size,size,0,0,c.width,c.height);const next=c.toDataURL('image/png');await puzzle.setImage(next);activeImage=next;$('puzzleTitle').textContent=file.name.replace(/\.[^.]+$/,'').slice(0,28)||'Uploaded image';ready=true;syncStageArt();status.textContent='Image loaded. This preview is not an official score.';}
 catch(err){try{await puzzle.setImage(activeImage);ready=true;syncStageArt();}catch(_){ready=false;}status.textContent=err.message||'The image could not be loaded.';}
 finally{URL.revokeObjectURL(url);busy=false;updateStart();}
}
$('menuButton').onclick=openMenu;$('closeMenu').onclick=closeMenu;menu.addEventListener('click',e=>{if(e.target===menu)closeMenu();});start.onclick=begin;
$('closeHowTo').onclick=()=>{if(review&&started!==null)howTo.classList.remove('show');};$('howToButton').onclick=()=>{if(review){closeMenu();$('closeHowTo').hidden=started===null;howTo.classList.add('show');}};
$('restartButton').onclick=restartReview;$('winRestart').onclick=restartReview;$('chooseImage').onclick=chooseImage;$('reviewUpload').onclick=chooseImage;$('winChooseImage').onclick=chooseImage;$('winHome').onclick=()=>{if(!embedded)location.href='../../';};
$('guideButton').onclick=()=>{if(review){guideIndex=(guideIndex+1)%guideValues.length;puzzle.setGuideOpacity(guideValues[guideIndex]);updateGuideVisual();}};
pieces.forEach(button=>button.onclick=()=>{if(!review||busy||!ready)return;const grid=Number(button.dataset.pieceGrid);puzzle.setGrid(grid,grid);pieces.forEach(item=>{const selected=item===button;item.classList.toggle('selected',selected);item.setAttribute('aria-pressed',String(selected));});restartReview();requestAnimationFrame(syncStageArt);});
$('soundButton').onclick=()=>{sound=!sound;puzzle.setSound(sound);updateSoundVisual();};fileInput.onchange=()=>loadLocal(fileInput.files?.[0]);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('show'))closeMenu();});
if(review){$('puzzleTitle').textContent='Image review';$('challengeRules').innerHTML='<strong>Image review mode</strong><span>Upload a picture, choose the piece count and test the result. No official score is submitted.</span>';}
if(practice){$('challengeRules').innerHTML='<strong>Practice</strong><span>Choose an image difficulty and a separate piece count. Only practice artwork is shown here.</span>';}
if(!embedded){document.querySelector('.hud a').href='../../';document.querySelector('.hud a').setAttribute('aria-label','Back to Elflympics');document.querySelector('.homeAction').href='../../';document.querySelector('.homeAction span').textContent='Back to Elflympics';$('winHome').querySelector('span').textContent='Back to Elflympics';}
updateGuideVisual();updateSoundVisual();
Promise.resolve(puzzle.ready).then(()=>{syncStageArt();if(review){ready=true;showStart('Upload a picture or try the test illustration.');}else{showStart('Loading approved Christmas artwork…');void loadPublished();}if(official){let used=false;try{used=!!sessionStorage.getItem(LOCK_KEY);}catch(_){}if(!attempt||used){start.disabled=true;status.textContent='Official attempt unavailable. Return to the championship.';}}}).catch(()=>{status.textContent='Picture failed to load. Return to the championship and report this issue.';});
window.addEventListener('resize',()=>requestAnimationFrame(syncStageArt),{passive:true});setInterval(paintTime,100);
})();