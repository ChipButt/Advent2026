(function(){
'use strict';
const $=id=>document.getElementById(id);
const launch=new URLSearchParams(location.search),mode=launch.get('elfMode')||'practice';
const official=mode==='official',workshop=/(^|\.)elflympics-workshop-2026\.pages\.dev$/.test(location.hostname)||launch.get('elfWorkshop')==='1',embedded=window.parent!==window;
let preview=mode==='preview'&&workshop,race=official||preview,practice=!race,chosen=official||preview;
const managed=launch.get('elfManaged')==='1'&&embedded;
const attempt=launch.get('elfAttempt'),LOCK_KEY='elflympics-jigsaw-started:'+attempt;
const catalog=[{"id":"easy-snowman","title":"Snowman’s Cottage","difficulty":"easy","mode":"practice","src":"assets/christmas/easy-snowman.webp"},{"id":"easy-tree","title":"Christmas Tree","difficulty":"easy","mode":"practice","src":"assets/christmas/easy-tree.webp"},{"id":"easy-sleigh","title":"Santa’s Sleigh","difficulty":"easy","mode":"official","src":"assets/christmas/easy-sleigh.webp"},{"id":"medium-market","title":"Christmas Market","difficulty":"medium","mode":"practice","src":"assets/christmas/medium-market.webp"},{"id":"medium-baking","title":"Gingerbread Kitchen","difficulty":"medium","mode":"practice","src":"assets/christmas/medium-baking.webp"},{"id":"medium-fireplace","title":"Christmas Fireplace","difficulty":"medium","mode":"official","src":"assets/christmas/medium-fireplace.webp"},{"id":"hard-workshop","title":"Santa’s Workshop","difficulty":"hard","mode":"practice","src":"assets/christmas/hard-workshop.webp"},{"id":"hard-village","title":"Christmas Village","difficulty":"hard","mode":"practice","src":"assets/christmas/hard-village.webp"},{"id":"hard-ornaments","title":"Christmas Decorations","difficulty":"hard","mode":"official","src":"assets/christmas/hard-ornaments.webp"}];
const validDifficulty=d=>['easy','medium','hard'].includes(d)?d:'easy';
 const validGrid=g=>Number.isInteger(g)&&g>=3&&g<=13?g:6;
 const initialDifficulty=validDifficulty(launch.get('difficulty'));
 let grid=validGrid(Number(launch.get('pieces')));
const labels={easy:'Easy',medium:'Medium',hard:'Difficult'};
if(window.ElfDemo)document.body.classList.add('jigsaw-tutorial');
const canvas=$('puzzleCanvas'),stage=$('puzzleStage'),menu=$('menuSheet'),howTo=$('howToSheet'),win=$('winOverlay'),start=$('startPuzzleButton'),status=$('loadStatus');
const difficulty=$('imageDifficulty'),choices=$('imageChoices'),pieceCount=$('practicePieceCount'),retry=$('retryImage');
document.body.classList.toggle('official',official);document.body.classList.toggle('competition-preview',preview);document.body.classList.toggle('practice-mode',practice);document.body.classList.toggle('embedded',embedded);
let started=null,finished=null,submitted=false,ready=false,busy=true,startedOnce=false,sound=true,failed=false;
let active=catalog.find(x=>x.mode===(race?'official':'practice')&&x.difficulty===initialDifficulty);
const ICON_BASE='../assets/gamebox/kenney/icons/Game Icons/White/2x/',CHECK_EMPTY='../assets/gamebox/kenney/ui/UI Pack/Grey/Double/check_square_grey.png',CHECK_ON='../assets/gamebox/kenney/ui/UI Pack/Green/Double/check_square_color_checkmark.png';
const format=ms=>{const ticks=Math.max(0,Math.floor(ms/100+1e-9));return String(Math.floor(ticks/600)).padStart(2,'0')+':'+String(Math.floor(ticks/10)%60).padStart(2,'0')+'.'+ticks%10;};
function paintTime(){const ms=finished!==null?finished:started!==null?performance.now()-started:0;$('raceTime').textContent=format(ms);}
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
 if(started===null||finished===null||submitted||!puzzle.completed)return;
 submitted=true;
 const score=ElfJigsawScoring.points(active.difficulty,grid,finished);
 const details={difficulty:active.difficulty,pieces:grid*grid,elapsed:Math.round(finished/100)/10,target:Math.round(ElfJigsawScoring.targetSeconds(active.difficulty,grid)*10)/10};
 if(practice&&managed){window.parent.postMessage({type:'elflympics-practice-complete',game:'jigsaw',score,details},location.origin);return;}
 $('finalTime').textContent=format(finished);$('finalScore').textContent=score.toLocaleString('en-GB')+' pts';
 $('completeTitle').textContent='Puzzle complete';$('completeSummary').textContent=labels[active.difficulty]+' picture · '+details.pieces+' pieces';win.classList.add('show');
 if((official||preview)&&embedded)window.parent.postMessage({type:'elflympics-finish',version:1,game:'jigsaw',attemptId:attempt,score,details},location.origin);
 }
const puzzle=GameBoxJigsaw.create({canvas,image:active.src,rows:grid,columns:grid,guideOpacity:0,snapTolerance:.24,snapDuration:125,seed:'elflympics-jigsaw-fixed-v1',sound:true,vibration:true,onProgress,onComplete:complete});
setInput(false);hideBoard(true);start.disabled=true;
function showStart(message){
 syncModeUI();started=null;finished=null;submitted=false;paintTime();setInput(false);hideBoard(true);win.classList.remove('show');closeMenu();howTo.classList.add('show');status.textContent=unavailable()?'Official attempt unavailable. Return to the championship.':message;refreshControls();}
function lockOfficial(){if(!official||startedOnce)return true;if(unavailable())return false;try{sessionStorage.setItem(LOCK_KEY,'1');}catch(_){}startedOnce=true;return true;}
function begin(){
 if(!chosen)return;
 if(!ready||busy||started!==null||!lockOfficial())return;
 puzzle.restartCount=0;puzzle.restart(false);closeMenu();howTo.classList.remove('show');started=performance.now();finished=null;submitted=false;hideBoard(false);setInput(true);paintTime();
}
function updateHeading(){$('roundLabel').hidden=true;$('puzzleTitle').textContent=race?labels[active.difficulty]+' · '+grid*grid+' pieces':active.title;}
function renderChoices(){
 choices.replaceChildren();if(!practice)return;
 for(const item of catalog.filter(x=>x.mode==='practice'&&x.difficulty===difficulty.value)){
  const b=document.createElement('button');b.type='button';b.className='artChoice';b.setAttribute('aria-pressed',String(active.id===item.id));
  const img=document.createElement('img');img.src=item.src;img.alt='';const caption=document.createElement('span');caption.textContent=item.title;b.append(img,caption);b.onclick=()=>{if(!busy)void selectArt(item);};choices.append(b);
 }
 refreshControls();
}
async function selectArt(item){
 active=item;busy=true;ready=false;failed=false;updateHeading();showStart('Loading picture…');renderChoices();
 try{await puzzle.setImage(item.src);ready=true;syncStageArt();}
 catch(_){failed=true;}
 finally{busy=false;showStart(ready?'Ready to start.':'Picture could not be loaded. Retry to continue.');renderChoices();}
}
function syncModeUI(){
 $('modeButtons').hidden=chosen;
 $('challengeOptions').hidden=!chosen||official||managed;
 $('imageChoices').hidden=!practice;
 start.hidden=!chosen;
 $('selectedMode').textContent=preview?'Official Attempt · Workshop test':official?'Official Attempt':'Practice';
 start.textContent=preview?'Start Official Attempt':official?'Start Puzzle':'Start Practice';
 $('chooseOfficial').disabled=!workshop||busy;
 $('choosePractice').disabled=busy;
 document.body.classList.toggle('competition-preview',preview);
 document.body.classList.toggle('practice-mode',practice);
 $('challengeRules').innerHTML='<strong>'+(race?'Event attempt':'Practice')+'</strong><span>Complete one puzzle. Harder images and more pieces earn more points for the same time. '+(preview?'Workshop only; no live score.':'')+'</span>';
}
function returnToModes(message){
 chosen=false;preview=false;race=false;practice=true;showStart(message);
}
function chooseMode(isOfficial){
 if(busy||official||(isOfficial&&!workshop))return;
 chosen=true;preview=isOfficial;race=preview;practice=!preview;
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
pieceCount.onchange=()=>{if(official||busy||!ready)return;grid=validGrid(Number(pieceCount.value));puzzle.setGrid(grid,grid);syncStageArt();updateHeading();showStart('Ready to start.');};
retry.onclick=()=>{if(!busy)void selectArt(active,false);};
$('menuButton').onclick=openMenu;$('closeMenu').onclick=closeMenu;menu.addEventListener('click',e=>{if(e.target===menu)closeMenu();});start.onclick=begin;
$('restartButton').onclick=restartPractice;$('winRestart').onclick=restartPractice;$('winHome').onclick=exitToElflympics;
$('soundButton').onclick=()=>{sound=!sound;puzzle.setSound(sound);updateSoundVisual();};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('show'))closeMenu();});
if(practice){$('challengeRules').innerHTML='<strong>Practice</strong><span>Choose a picture and piece count. Drag every piece into its correct position as quickly as you can.</span>';}
if(!embedded){document.querySelector('.hud a').href='../../';document.querySelector('.hud a').setAttribute('aria-label','Back to Elflympics');document.querySelector('.homeAction').href='../../';document.querySelector('.homeAction span').textContent='Back to Elflympics';$('winHome').querySelector('span').textContent='Back to Elflympics';}
difficulty.value=initialDifficulty;pieceCount.value=String(grid);syncModeUI();updateSoundVisual();updateHeading();renderChoices();
Promise.resolve(puzzle.ready).then(async()=>{busy=false;ready=true;syncStageArt();if(managed||official){chosen=true;const selected=catalog.find(x=>x.id===launch.get('picture')&&x.mode==='practice'&&x.difficulty===initialDifficulty);await selectArt(practice&&selected?selected:active);}else{showStart('Ready to start.');renderChoices();}}).catch(()=>{busy=false;failed=true;showStart('Picture could not be loaded. Retry to continue.');});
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
 // Demonstrate the real game settings before gameplay.
  // Native option popups are not captured in iframes, so render the options
  // from the real selects and apply each illustrated choice to the game.
  const setup=document.createElement("section");setup.className="jigsaw-demo-setup";setup.setAttribute("aria-hidden","true");
  setup.innerHTML='<div class="jigsaw-demo-panel"><h2>Choose your settings</h2><p>Select your challenge settings, then start.</p><div class="jigsaw-demo-fields"></div><p class="jigsaw-demo-benchmark"></p><button type="button" class="primary jigsaw-demo-start">Start Event Attempt</button></div>';
  document.body.append(setup);
  const fields=setup.querySelector(".jigsaw-demo-fields"),benchmark=setup.querySelector(".jigsaw-demo-benchmark");
  const refreshBenchmark=()=>{benchmark.textContent="One puzzle · "+ElfJigsawScoring.targetSeconds(difficulty.value,Number(pieceCount.value)).toFixed(1)+" seconds = about 1,000 points.";};
  function makeField(label,source){
   const row=document.createElement("div");row.className="jigsaw-demo-field";
   const name=document.createElement("span");name.textContent=label;
   const wrap=document.createElement("div");wrap.className="jigsaw-demo-dropdown";
   const trigger=document.createElement("button");trigger.type="button";trigger.className="jigsaw-demo-select";trigger.textContent=source.selectedOptions[0].textContent;
   const list=document.createElement("div");list.className="jigsaw-demo-options";list.hidden=true;
   for(const option of source.options){const b=document.createElement("button");b.type="button";b.dataset.value=option.value;b.textContent=option.textContent;b.setAttribute("aria-selected",String(option.selected));list.append(b);}
   wrap.append(trigger,list);row.append(name,wrap);fields.append(row);
   return {trigger,list,source};
  }
  const imageField=makeField("Image difficulty",difficulty),pieceField=makeField("Number of pieces",pieceCount);
  refreshBenchmark();
  async function demoChoose(field,value,apply){
   await d.tapAction(field.trigger,()=>{field.list.hidden=false;});await d.wait(550);
   const option=Array.from(field.list.children).find(b=>b.dataset.value===value);
   if(!option)throw Error("Missing Jigsaw demo option "+value);
   await d.tapAction(option,()=>{field.source.value=value;field.trigger.textContent=option.textContent;field.list.hidden=true;for(const b of field.list.children)b.setAttribute("aria-selected",String(b===option));refreshBenchmark();});
   await apply();
  }
  await d.say("First, choose an Easy, Medium or Difficult picture.",imageField.trigger);
  await demoChoose(imageField,"medium",()=>selectArt(catalog.find(x=>x.mode==="practice"&&x.difficulty==="medium")));
  if(!ready)throw Error("Demo picture failed to load");
  await d.say("Next, choose how many pieces: 9 to 169!",pieceField.trigger);
  await demoChoose(pieceField,"3",async()=>{grid=Number(pieceCount.value);puzzle.setGrid(grid,grid);syncStageArt();});
  const demoStart=setup.querySelector(".jigsaw-demo-start");
  await d.say("Harder puzzles earn more points in the same time. Ready? Start your attempt!",demoStart);
  await d.tapAction(demoStart,()=>{setup.remove();});
  puzzle.resize(true);syncStageArt();
  chosen=true;puzzle.setSound(false);sound=false;puzzle.options.vibration=false;puzzle.options.snapDuration=400;
  begin();setInput(false);
 const overlay=document.createElement("div");overlay.className="tutorial-overlay";overlay.setAttribute("aria-hidden","true");stage.append(overlay);
 const finger=document.createElement("div");finger.className="tutorial-finger";overlay.append(finger);
 const at=(el,x,y)=>{el.style.left=x+"px";el.style.top=y+"px"};
 const touch=(type,x,y)=>{const r=canvas.getBoundingClientRect();return {type,clientX:r.left+x,clientY:r.top+y,pointerId:-1,pointerType:"touch",demo:true,preventDefault(){}}};
 const move=async(x0,y0,x1,y1,ms)=>{
  const t0=performance.now();
  await new Promise(resolve=>{function frame(t){const n=Math.min(1,(t-t0)/ms),e=n*n*(3-2*n),x=x0+(x1-x0)*e,y=y0+(y1-y0)*e;d.contact(d.at(x,y,stage.clientWidth,stage.clientHeight,canvas),true);puzzle.pointerMove(touch("pointermove",x,y));if(n<1)requestAnimationFrame(frame);else resolve()}requestAnimationFrame(frame)});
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
 const p=resetScene(),x=p.x+p.w*.5,y=p.y+p.h*.5;
 const pt=(xx,yy)=>d.at(xx,yy,stage.clientWidth,stage.clientHeight,canvas);
 await d.say("Tap a puzzle piece to pick it up.",pt(x,y));
 d.contact(pt(x,y),true);puzzle.pointerDown(touch("pointerdown",x,y));
 if(puzzle.dragging?.piece!==p)throw Error("Tutorial selection did not select the highlighted piece");
 await d.wait(450);
 await d.say("Keep your finger down and drag the piece onto the board.",pt(x,y));
 const offset=Math.min(p.w,p.h)*.14,tx=p.targetX+p.w*.5+offset,ty=p.targetY+p.h*.5+offset;
 await move(x,y,tx,ty,1450);
 await d.say("Let go in the right spot and the piece will snap into place!",pt(tx,ty));
 d.contact(pt(tx,ty),true);await d.wait(200);puzzle.pointerUp(touch("pointerup",tx,ty));d.contact(pt(tx,ty),false);
 await d.wait(1350);d.clearCue();
 if(!p.locked)throw Error("Tutorial drop did not snap into position");
 
 
 

});
})();