import {VERSION,MAX_TICKS,HZ,CONTROLS,DIFFICULTIES,replayTick} from './replay.mjs';
import {SIZE, CENTER, DIRS, COLORS, PEN, makeGame,start,turn,step,nextLevel,pos,MODES} from './engine.mjs';
import {drawCroc as snap,drawSkiff as hunter,drawSwimmer,drawFish as fish,drawBarrel as barrel,drawSwamp,PALETTE,crocReady,buildCrocFrames} from './bayou-art.mjs';
await crocReady;buildCrocFrames();
const $=id=>document.getElementById(id),C=$('game').getContext('2d'),T=16;let pixelTile=32,pixelScale=2;C.scale(2,2);C.imageSmoothingEnabled=false;
const pref=()=>{try{return JSON.parse(localStorage.getItem('snapman-settings')||'{}')}catch{return{}}};
let settings={difficulty:'normal',sound:true,music:true,...pref()},s=makeGame(settings.difficulty),paused=true,screen='start',last=0,acc=0,priorLives=-1,prevPhase='',audio=null,musicTimer=0,musicBeat=0,muted=document.location.search.includes('mute=1');
const ranked=parent!==window&&['eaGame','arcadeGame'].some(k=>new URLSearchParams(location.search).get(k)==='snapmon');
let rankedSeed=null,rankedDifficulty=2,rankedStep=475,proof='',submitted=false,cashoutPending=false,helpPaused=false,initialized=false,wasPaused=false;
const send=(type,data={})=>parent.postMessage({type,game:'snapmon',...data},'*');
const checkpoint=ranked?window.ElfArcadeReplayCheckpoint.create('snapmon',()=>initialized&&!submitted?{version:1,seed:rankedSeed,trace:{ticks:proof.length,controls:proof},boundary:s.phase==='level',cashoutPending}:null,async cp=>{
 if(!window.ElfArcadeReplayCheckpoint.valid(cp,rankedSeed,MAX_TICKS,x=>x)||!/^[ABCD]*$/.test(cp.trace.controls))throw Error('Invalid saved chase');
 s=makeGame(DIFFICULTIES[rankedDifficulty-1],rankedSeed);proof=cp.trace.controls;
 for(let i=0;i<proof.length;i++){replayTick(s,CONTROLS.indexOf(proof[i]));if(i%3000===2999)await window.ElfArcadeReplayCheckpoint.yieldFrame();}
 if(cp.boundary===true&&s.phase!=='level'||cp.cashoutPending===true&&s.phase!=='level')throw Error('Invalid level boundary');
 cashoutPending=cp.cashoutPending===true;
}):null;
function rankedFinish(){if(submitted)return;checkpoint.publish(true);submitted=true;paused=true;screen='result';$('sheet').hidden=true;send('elf-arcade-replay',{trace:{ticks:proof.length,controls:proof}});}
function rankedCashout(){cashoutPending=true;checkpoint.publish(true);$('actions').querySelectorAll('button').forEach(b=>b.disabled=true);send('elf-arcade-boundary-cashout');}
const displayedScore=()=>ranked?Math.floor(s.score*10/rankedStep):s.score;
const store=()=>{try{localStorage.setItem('snapman-settings',JSON.stringify(settings))}catch{}};
const best=()=>{try{return +(localStorage.getItem('snapmon-v2-best')||0)}catch{return 0}};
function setBest(){try{localStorage.setItem('snapmon-v2-best',Math.max(best(),s.score))}catch{}}
function save(){try{localStorage.setItem('snapmon-bayou-v2-draft-v1',JSON.stringify({...s,board:Array.from(s.board),fish:Array.from(s.fish),barrels:Array.from(s.barrels)}));}catch{}}
function loadDraft(){try{const x=JSON.parse(localStorage.getItem('snapmon-bayou-v2-draft-v1')||'null');if(x&&x.lives>0&&x.board?.length===SIZE*SIZE){x.board=Uint8Array.from(x.board);x.fish=new Set(x.fish);x.barrels=new Set(x.barrels);return x}}catch{}return null;}
function drop(){try{localStorage.removeItem('snapmon-bayou-v2-draft-v1')}catch{}}
function getAudio(){if(muted)return null;try{audio ||= new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();return audio}catch{return null}}
function tone(f,duration=.08,amp=.04,delay=0,type='triangle'){const a=getAudio();if(!a)return;const o=a.createOscillator(),g=a.createGain(),at=a.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,at);g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(amp,at+.009);g.gain.exponentialRampToValueAtTime(.0001,at+duration);o.connect(g);g.connect(a.destination);o.start(at);o.stop(at+duration+.01);o.onended=()=>{o.disconnect();g.disconnect()}}
// Original light swamp groove, intentionally unrelated to Pac-Man's audio.
const notes=[48,55,58,55,51,58,60,55,53,60,63,60,55,62,65,58],top=[0,72,0,67,0,75,70,0,0,69,0,74,0,77,72,0];
function music(dt){if(!settings.music||muted)return;musicTimer-=dt;if(musicTimer>0)return;musicTimer+=.25;const i=musicBeat++%16,hz=n=>440*2**((n-69)/12);tone(hz(notes[i]),.19,.018,0,'triangle');if(top[i])tone(hz(top[i]),.12,.012,.04,'sine');if(i%4===0)tone(87,.04,.016,0,'sine')}
function sfx(k){if(!settings.sound||muted)return;if(k==='fish')tone(640,.045,.025);if(k==='power'){[390,540,740].forEach((f,i)=>tone(f,.11,.04,i*.055))}if(k==='catch'){[850,1120].forEach((f,i)=>tone(f,.12,.04,i*.045))}if(k==='hit'){[225,148].forEach((f,i)=>tone(f,.17,.05,i*.09))}if(k==='level'){[523,659,784,1047].forEach((f,i)=>tone(f,.16,.045,i*.10))}}
let backdrop=null,lastBoard=null;
function staticBoard(){if(lastBoard===s.board&&backdrop)return;backdrop=document.createElement('canvas');backdrop.width=backdrop.height=C.canvas.width;const c=backdrop.getContext('2d');c.scale(pixelScale,pixelScale);drawSwamp(c,s.board,SIZE,T,PEN);lastBoard=s.board;}
function resizePixelBoard(){
 const board=$('game').parentElement;board.style.width='';board.style.height='';
 const screen=board.parentElement,rankedFrame=document.body.classList.contains('ranked');
 let outer;if(rankedFrame){const css=getComputedStyle(screen),gap=parseFloat(css.rowGap)||0,extra=(parseFloat(css.paddingTop)||0)+(parseFloat(css.paddingBottom)||0)+2*gap;
  const hud=screen.querySelector('.hud'),below=screen.querySelector('.below');outer=Math.floor(Math.min(screen.clientWidth,screen.clientHeight-extra-hud.getBoundingClientRect().height-below.getBoundingClientRect().height,540));outer=Math.max(60,outer);screen.style.setProperty('--board',outer+'px');
 }else outer=$('game').getBoundingClientRect().width;
 const dpr=window.devicePixelRatio||1,nativeSize=Math.max(SIZE*4,Math.round(outer*dpr));pixelTile=nativeSize/SIZE;pixelScale=nativeSize/(SIZE*T);
 board.style.width=outer+'px';board.style.height=outer+'px';
 if(C.canvas.width!==nativeSize||C.canvas.height!==nativeSize){C.canvas.width=C.canvas.height=nativeSize;lastBoard=null;}
 C.setTransform(pixelScale,0,0,pixelScale,0,0);C.imageSmoothingEnabled=false;
}
window.addEventListener('resize',()=>{resizePixelBoard();draw()});
const fishStamp=document.createElement('canvas');fishStamp.width=64;fishStamp.height=40;
const fc=fishStamp.getContext('2d');fc.scale(4,4);fish(fc,8,5,1);
function wrappedDistance(a,b){let x=Math.abs(a.x-b.x),y=Math.abs(a.y-b.y);if(a.y===CENTER&&b.y===CENTER)x=Math.min(x,SIZE-x);if(a.x===CENTER&&b.x===CENTER)y=Math.min(y,SIZE-y);return x*x+y*y;}
function drawWrapped(f,p){for(const [dx,dy] of [[0,0],...(p.x<.5?[[SIZE,0]]:p.x>SIZE-1.5?[[-SIZE,0]]:[]),...(p.y<.5?[[0,SIZE]]:p.y>SIZE-1.5?[[0,-SIZE]]:[])])f((p.x+dx+.5)*T,(p.y+dy+.5)*T)}
function draw(){
 staticBoard();C.drawImage(backdrop,0,0,SIZE*T,SIZE*T);
 const player=pos(s.p),wranglers=s.hunters.map(h=>({h,p:pos(h)})),actors=[player,...wranglers.map(h=>h.p)];
 const occluded=(x,y,threshold)=>actors.some(a=>wrappedDistance(a,{x,y})<threshold*threshold);
 // Independently phased floating fish, using one cached crisp original asset.
 // A skiff or crocodile occludes fish under its actual body, rather than
 // making tail/fin graphics poke through the actor as they pass.
 for(const k of s.fish){
  const x=k%SIZE,y=Math.floor(k/SIZE);if(occluded(x,y,.68))continue;
  const phase=(k*2.39996323)%6.283,bob=Math.sin(s.t*(1.8+(k%5)*.12)+phase)*.48,drift=Math.cos(s.t*.85+phase)*.22;
  C.drawImage(fishStamp,(x+.5)*T-8+drift,(y+.5)*T-5+bob,16,10);
 }
 for(const k of s.barrels){const x=k%SIZE,y=Math.floor(k/SIZE),phase=(k*.713)%6.283;if(occluded(x,y,.64))continue;barrel(C,(x+.5)*T,(y+.5)*T+Math.sin(s.t*1.65+phase)*.52,.87,s.t,phase);}
 // Keep actor art within its clear corridor, even when it turns; geometry
 // and collision in the engine are unchanged. Returning and waiting actors
 // remain separately readable, with only a small screen-space offset if two
 // wranglers pass through exactly the same position.
 for(let i=0;i<wranglers.length;i++){const {h,p}=wranglers[i];const overlap=wranglers.slice(0,i).some(z=>wrappedDistance(z.p,p)<.15**2);const drawP=overlap?{x:p.x+(h.d===0||h.d===2?.13:0),y:p.y+(h.d===1||h.d===3?.13:0)}:p;if(h.state==='returning'||h.state==='entering'){if(wrappedDistance(player,p)>.16**2)drawWrapped((x,y)=>drawSwimmer(C,x,y,h,s.t,1.02),drawP);}else drawWrapped((x,y)=>hunter(C,x,y,h,s.power>0&&h.capturedEpoch!==s.powerEpoch,1.00),drawP);}
 drawWrapped((x,y)=>snap(C,x,y,s.p.d,s.t,s.power>0,1.08),player);
 $('level').textContent=String(s.level).padStart(2,'0');$('score').textContent=String(displayedScore()).padStart(6,'0');$('best').textContent=String(ranked?displayedScore():Math.max(best(),s.score)).padStart(6,'0');$('fish').textContent=String(s.fish.size+s.barrels.size).padStart(3,'0');$('frenzy').hidden=s.power<=0;$('power').style.transform='scaleX('+Math.min(1,s.power/MODES[s.difficulty].power)+')';
 if(s.lives!==priorLives){priorLives=s.lives;$('lives').replaceChildren();$('lives').setAttribute('aria-label',s.lives+' lives');for(let i=0;i<s.lives;i++){const c=document.createElement('canvas');c.width=44;c.height=28;snap(c.getContext('2d'),22,14,3,0,false,2);$('lives').append(c);}}
}
function menu(title,html,actions,art=false){paused=true;$('sheet').hidden=false;$('heading').textContent=title;$('art').hidden=!art;$('content').innerHTML=html;$('actions').replaceChildren(...actions.map(([label,style,fn])=>{const b=document.createElement('button');b.textContent=label;b.className=style;b.onclick=()=>{getAudio();fn()};return b;}));}
const guide='<p>Use the arrow buttons or swipe the water to eat the fish.</p><p>Avoid the wranglers in their skiffs or lose a life.</p><p>Eat a <b>TOXIC BARREL</b> to start a feeding frenzy and catch wranglers for bonus points.</p><p>Caught wranglers swim back for new skiffs. Eat every fish and barrel to reach the next level.</p>';
function menuStart(){screen='start';const draft=loadDraft();let controls='<div class="diff">'+['easy','normal','hard'].map(x=>'<button data-diff="'+x+'" aria-pressed="'+(x===settings.difficulty)+'">'+x.toUpperCase()+'</button>').join('')+'</div>';menu('SNAPMON',guide+controls,[...(draft?[['RESUME GAME','primary',()=>{s=draft;run()}],['NEW GAME','',()=>newGame()]]:[['START GAME','primary',()=>newGame()]]),...(draft?[['CASH OUT SAVED RUN','',()=>{s=draft;finish()}]]:[])],true);document.querySelectorAll('[data-diff]').forEach(b=>b.onclick=()=>{settings.difficulty=b.dataset.diff;store();menuStart()});}
function run(){screen='game';$('sheet').hidden=true;paused=false;if(s.phase==='ready')start(s);last=performance.now();acc=0;}
function newGame(){drop();s=makeGame(settings.difficulty);run();}
function menuSettings(){screen='settings';menu('GAME SETTINGS','',[['RESUME','primary',()=>run()],[`SOUND: ${settings.sound?'ON':'OFF'}`,'',()=>{settings.sound=!settings.sound;store();menuSettings()}],[`MUSIC: ${settings.music?'ON':'OFF'}`,'',()=>{settings.music=!settings.music;store();menuSettings()}],['HOW TO PLAY','',()=>{screen='help';menu('HOW TO PLAY',guide,[['RESUME','primary',run]],true)}],['EXIT GAME','danger',confirmExit]])}
function confirmExit(){screen='exit';menu('LEAVE GAME?','<p>Keep your run for later or finish with the points earned so far.</p>',[['SAVE & LEAVE','primary',()=>{save();menuStart()}],['CASH OUT','',finish],['CANCEL','',run]])}
function finish(){if(ranked){rankedFinish();return;}setBest();drop();screen='result';menu('GAME COMPLETE',`<p>FINAL SCORE</p><div class="summary">${s.score}</div><p class="tiny">PREVIEW RUN — NO LIVE TICKETS AWARDED</p>`,[['PLAY AGAIN','primary',()=>newGame()],['BACK TO ARCADE','',menuStart]])}
function levelClear(){screen='level';menu('LEVEL COMPLETE!',`<p>RUN SCORE</p><div class="summary">${displayedScore()}</div>`,[['CONTINUE','primary',()=>{cashoutPending=false;nextLevel(s);run()}],['CASH OUT','',ranked?rankedCashout:finish]]);if(ranked)checkpoint.publish(true)}
$('settings').onclick=()=>screen==='game'?menuSettings():null;$('exit').onclick=()=>screen==='game'?confirmExit():menuStart();
const dmap={ArrowUp:0,ArrowLeft:1,ArrowDown:2,ArrowRight:3,w:0,a:1,s:2,d:3};document.addEventListener('keydown',e=>{if(dmap[e.key]!==undefined&&screen==='game'){if(ranked&&(settings.music||settings.sound))getAudio();e.preventDefault();direction(dmap[e.key]);}if(!ranked&&e.key==='Escape'&&screen==='game')menuSettings();});
let pointer=null,origin=null;const pad=$('dpad'),arrows=[...pad.querySelectorAll('.dpad-button')];
function indicate(d){arrows.forEach(b=>b.classList.toggle('active',Number(b.dataset.dir)===d));}
function direction(d){if(screen!=='game'||paused||helpPaused)return;if(ranked&&(settings.music||settings.sound))getAudio();turn(s,d);indicate(d);}
for(const b of arrows){
 b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(screen==='game'){b.setPointerCapture(e.pointerId);direction(Number(b.dataset.dir));b.classList.add('held');}});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,()=>b.classList.remove('held'));
 b.addEventListener('click',e=>{if(e.detail===0)direction(Number(b.dataset.dir));});
}
const canvas=$('game');
canvas.addEventListener('pointerdown',e=>{if(screen!=='game'||pointer!==null)return;pointer=e.pointerId;canvas.setPointerCapture(pointer);origin={x:e.clientX,y:e.clientY};});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer||!origin)return;const dx=e.clientX-origin.x,dy=e.clientY-origin.y;if(Math.hypot(dx,dy)<13)return;direction(Math.abs(dx)>Math.abs(dy)?dx>0?3:1:dy>0?2:0);origin={x:e.clientX,y:e.clientY};});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(e.pointerId===pointer){pointer=null;origin=null;}});
let lastPaint=0;function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000||0);last=now;if(paused||helpPaused||document.hidden)return;acc+=Math.max(0,dt);while(acc>=1/60){if(ranked){proof+=CONTROLS[s.p.desired];}step(s,1/60);for(const k of s.events)sfx(k);acc-=1/60;if(s.phase!=='playing'||ranked&&proof.length>=MAX_TICKS)break;}if(ranked){checkpoint.publish();if(proof.length>=MAX_TICKS){rankedFinish();return;}}music(dt);if(now-lastPaint>=1000/30-1||s.phase!=='playing'){draw();lastPaint=now;}if(s.phase==='over')finish();else if(s.phase==='level')levelClear();else if(s.phase==='ready'){screen='ready';$('notice').textContent='GET READY';$('notice').hidden=false;paused=true;setTimeout(()=>{if(screen==='ready'&&!helpPaused){$('notice').hidden=true;run()}},850);}}
window.addEventListener('visibilitychange',()=>{if(document.hidden){last=0;acc=0;audio?.suspend?.()}else if(!paused&&!muted)audio?.resume?.()});
// A single illustrated chase, composited exclusively from the approved
// gameplay actor sprites and the same vector mangrove shoreline renderer.
// Two-times native resolution keeps the larger crocodile silhouette crisp.
const h=$('hero').getContext('2d');h.scale(2,2);
const heroSize=19,heroBoard=new Uint8Array(heroSize*heroSize);
for(let y=0;y<heroSize;y++)for(let x=0;x<heroSize;x++){
 const top=x<=2||x>=16?1:0,bottom=x<=1||x>=15?6:7;
 heroBoard[y*heroSize+x]=y>top&&y<bottom?1:0;
}
h.save();h.translate(-8,-5);drawSwamp(h,heroBoard,heroSize,16,{x:8,y:12,w:3,h:3});h.restore();
// Restrained broken wakes echo the real game without changing its art.
const wake=(x,y,len,angle=0)=>{h.save();h.translate(x,y);h.rotate(angle);h.strokeStyle='#82bfb6';h.globalAlpha=.46;h.lineWidth=1.15;h.lineCap='round';for(const side of [-1,1]){h.beginPath();h.moveTo(0,side*5);h.quadraticCurveTo(-len*.65,side*10,-len,side*12);h.stroke();}h.restore();};
wake(17,40,15,.2);hunter(h,40,39,{i:0,d:3,state:'roaming'},false,4.0);
wake(68,76,28,-.1);snap(h,115,69,3,.22,false,6.0);
fish(h,175,60,2.4);fish(h,201,70,1.9);fish(h,213,47,1.7);
hunter(h,254,32,{i:2,d:1,state:'roaming'},false,3.7);barrel(h,250,79,3.5,.4,1);

fish($('fishIcon').getContext('2d'),8,6,1.3);resizePixelBoard();draw();if(!ranked)menuStart();else{
 document.body.classList.add('ranked');$('sheet').hidden=true;
 window.ElfArcadeSound?.subscribe(p=>{settings.sound=p.sfx;settings.music=p.music;});
 window.addEventListener('message',async e=>{
  if(e.source!==parent||e.data?.game&&e.data.game!=='snapmon')return;
  const m=e.data,c=m?.challenge;
  if(m?.type==='elf-arcade-init'&&!initialized&&c?.version===VERSION&&c.rules==='endurance-v2'&&c.max_ticks===MAX_TICKS&&c.tick_hz===HZ&&c.max_bytes===1048576&&Number.isSafeInteger(c.seed)&&c.seed>=0&&c.seed<=0xffffffff&&[1,2,3].includes(c.ranked_level)){
   initialized=true;rankedSeed=c.seed;rankedDifficulty=c.ranked_level;if(Number.isSafeInteger(m.display_policy?.raw_score_step)&&m.display_policy.raw_score_step>0)rankedStep=m.display_policy.raw_score_step;s=makeGame(DIFFICULTIES[rankedDifficulty-1],rankedSeed);await checkpoint.init(m.checkpoint);if(checkpoint.failed)return;resizePixelBoard();draw();send('elf-arcade-auto-started');if(s.phase==='over'||proof.length>=MAX_TICKS)rankedFinish();else if(s.phase==='level'){levelClear();if(cashoutPending)rankedCashout();}else run();
  }else if(m?.type==='elf-arcade-boundary-cashout-retry'){cashoutPending=false;checkpoint.publish(true);$('actions').querySelectorAll('button').forEach(b=>b.disabled=false);}
  else if(m?.type==='elf-arcade-help-pause'){if(!helpPaused){helpPaused=true;wasPaused=paused;paused=true;checkpoint.publish(true);}send('elf-arcade-help-state',{token:m.token,phase:"pause",ok:true});}
  else if(m?.type==='elf-arcade-help-resume'){helpPaused=false;paused=wasPaused;if(screen==='ready'){$('notice').hidden=true;run();}last=performance.now();acc=0;send('elf-arcade-help-state',{token:m.token,phase:"resume",ok:true});}
 });
 window.ElfArcadeReady.signal({type:'elf-arcade-ready',game:'snapmon'});
}requestAnimationFrame(frame);
// Read-only state snapshot for preview QA (not exposed in the production cabinet).
if(!ranked)window.snapmanPreviewState=()=>({phase:s.phase,screen,score:s.score,lives:s.lives,level:s.level,p:pos(s.p),tile:{x:s.p.x,y:s.p.y,d:s.p.d,progress:s.p.progress},hunters:s.hunters.map(h=>({...pos(h),tileX:h.x,tileY:h.y,d:h.d,progress:h.progress,state:h.state,release:h.release,capturedEpoch:h.capturedEpoch})),fishKeys:[...s.fish],barrelKeys:[...s.barrels],mode:s.mode,power:s.power,pixelTile,pixelBacking:C.canvas.width,fish:s.fish.size,barrels:s.barrels.size});
