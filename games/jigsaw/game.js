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
if(window.ElfDemo)document.body.classList.add('jigsaw-tutorial');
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
 await puzzle.ready;while(busy)await d.wait(80);
 if(!ready)throw Error("Puzzle artwork not ready");
 const layout=puzzle.computeLayout.bind(puzzle);
 // Use the real canvas and frame. Reserve only a little space inside the scene for the instruction overlay.
 puzzle.computeLayout=(w,h)=>{
  const l=layout(w,h),top=h<300?50:66;
  const side=Math.max(40,Math.floor(Math.min(w-38,(h-top-25)*.55,430)));
  const trayTop=top+side+17;
  return {...l,width:w,height:h,boardX:Math.round((w-side)/2),boardY:top,boardSize:side,frameOutset:13,trayTop,trayPiecesTop:trayTop+4,trayX:8,trayHeight:Math.max(1,h-trayTop-4)};
 };
 puzzle.setGrid(3,3);puzzle.resize(true);syncStageArt();
 chosen=true;pieceCount.value="3";puzzle.setSound(false);sound=false;puzzle.options.vibration=false;puzzle.options.snapDuration=400;
 begin();setInput(false);
 const overlay=document.createElement("div");overlay.className="tutorial-overlay";overlay.setAttribute("aria-hidden","true");
 overlay.innerHTML='<div class="tutorial-instruction"></div><div class="tutorial-highlight"></div><div class="tutorial-finger"><svg viewBox="0 0 60 76" width="60" height="76" aria-hidden="true"><path d="M20 44V11C20 5 29 5 29 11V34V29C29 23 38 23 38 29V37V33C38 27 47 28 47 34V40V37C47 32 56 33 56 39V52C56 64 48 72 35 72H30C22 72 18 67 15 62L4 45C0 38 8 34 12 40L20 49Z" fill="#fff8e7" stroke="#20364a" stroke-width="2.8" stroke-linejoin="round"/><path d="M29 34V43M38 37V44M47 40V46" stroke="#c4a890" stroke-width="1.5" stroke-linecap="round"/><path d="M24 12V25" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg></div>';
 stage.append(overlay);
 const judge=window.ElfJudges?.create(overlay,{mode:"overlay"});
 const caption=overlay.querySelector(".tutorial-instruction"),halo=overlay.querySelector(".tutorial-highlight"),finger=overlay.querySelector(".tutorial-finger");
 const at=(el,x,y)=>{el.style.left=x+"px";el.style.top=y+"px"};
 const copy={
  "Tap a puzzle piece to select it":["Tap a puzzle piece","to select it."],
  "Drag the piece onto the board":["Drag onto the board","Keep your finger held down."],
  "When dropped in the correct position, the piece will snap into place":["Drop to snap","Release in the correct position."],
  "Complete the puzzle as fast as possible":["Complete the puzzle","As fast as possible."]
 };
 const action=document.createElement("strong"),detail=document.createElement("span");
 action.className="tutorial-action";detail.className="tutorial-detail";
 const dots=document.createElement("div");dots.className="tutorial-steps";
 for(let i=1;i<=4;i++){const dot=document.createElement("i");dot.dataset.index=String(i);dots.append(dot)}
 caption.replaceChildren(action,detail,dots);
 const say=async(s,anchor)=>{
  const step=s.startsWith("Tap")?"1":s.startsWith("Drag")?"2":s.startsWith("Complete")?"4":"3";
  caption.dataset.step=step;action.textContent=copy[s][0];detail.textContent=copy[s][1];
  if(judge){const ok=await judge.show({judge:"cal",side:anchor&&anchor.x<stage.clientWidth/2?"right":"left",text:step==="1"?"Tap a piece to pick it up.":step==="2"?"Keep your finger down and drag it onto the board.":step==="3"?"Let go in the right spot and it'll snap into place!":"Complete the puzzle as fast as possible!",anchor});caption.hidden=ok;}
  else caption.hidden=false;
  for(const dot of dots.children)dot.classList.toggle("current",dot.dataset.index===step);
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&caption.animate)caption.animate([{opacity:.15,transform:"translateY(-3px)"},{opacity:1,transform:"translateY(0)"}],{duration:220,easing:"ease-out"});
 };
 const touch=(type,x,y)=>{const r=canvas.getBoundingClientRect();return {type,clientX:r.left+x,clientY:r.top+y,pointerId:-1,pointerType:"touch",demo:true,preventDefault(){}}};
 const move=async(x0,y0,x1,y1,ms)=>{
  const t0=performance.now();
  await new Promise(resolve=>{function frame(t){const n=Math.min(1,(t-t0)/ms),e=n*n*(3-2*n),x=x0+(x1-x0)*e,y=y0+(y1-y0)*e;at(finger,x,y);puzzle.pointerMove(touch("pointermove",x,y));if(n<1)requestAnimationFrame(frame);else resolve()}requestAnimationFrame(frame)});
 };
 function resetScene(){
  puzzle.restart(false);const l=puzzle.layout;
  const chosenPiece=puzzle.pieces[0],others=puzzle.pieces.filter(p=>p!==chosenPiece);
  const row0=others.slice(0,5),row1=[others[5],others[6],chosenPiece,others[7]];
  for(const [row,group] of [[0,row0],[1,row1]])group.forEach((p,i)=>{
   const left=10,right=l.width-p.w-10,step=(right-left)/Math.max(1,group.length-1);
   p.x=left+i*step;p.y=row===0?l.trayTop+4:Math.max(l.trayTop+4,l.height-p.h-10);p.z=row*10+i;
  });
  chosenPiece.z=99;puzzle.render();return chosenPiece;
 }
 let first=true;
 while(true){
  const p=resetScene();
  const x=p.x+p.w*.5,y=p.y+p.h*.5;
  halo.style.width=p.w+16+"px";halo.style.height=p.h+16+"px";at(halo,p.x-8,p.y-8);halo.hidden=false;
  at(finger,x,y);finger.classList.remove("press");finger.hidden=false;
  await say("Tap a puzzle piece to select it",{x,y});
  if(first){d.ready();first=false}
  // Hold the real board still while the first instruction is read, then perform a real selection.
  await d.wait(1900);
  finger.classList.add("press");puzzle.pointerDown(touch("pointerdown",x,y));
  if(puzzle.dragging?.piece!==p)throw Error("Tutorial selection did not select the highlighted piece");
  await d.wait(450);
  halo.hidden=true;
  await say("Drag the piece onto the board",{x,y});
  await d.wait(1700);
  const offset=Math.min(p.w,p.h)*.14,tx=p.targetX+p.w*.5+offset,ty=p.targetY+p.h*.5+offset;
  judge?.hide();await move(x,y,tx,ty,1450);
  await say("When dropped in the correct position, the piece will snap into place",{x:tx,y:ty});
  // Pause with the piece held slightly off-centre before the real drop/snap.
  await d.wait(2500);
  puzzle.pointerUp(touch("pointerup",tx,ty));finger.classList.remove("press");
  await d.wait(250);finger.hidden=true;
  await d.wait(1350);
  if(!p.locked)throw Error("Tutorial drop did not snap into position");
  await say("Complete the puzzle as fast as possible",null);
  await d.wait(4500);
  judge?.hide();
  // Restart in the same document: no flash of the menu or part-completed board.
 }
});
})();