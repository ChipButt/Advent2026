/* Snowy Sweets · GameBox. Original match-three engine using existing Kenney artwork. */
(() => {
  "use strict";
  const N = 8;
  const launch=new URLSearchParams(location.search);
  const managed=launch.get("elfManaged")==="1"&&launch.get("elfDemo")!=="1";
  const official=managed&&launch.get("elfMode")==="official";
  const RACE_MOVES=24, ICE_BONUS=1000;
  let seed=0, reported=false;
  document.body.classList.toggle("elf-managed",managed);
  document.body.classList.toggle("elf-official",official);
  // A single animation language for the entire match → resolve → fall loop.
  // Clear/morph must be long enough to read, while completed moves have no
  // arbitrary dead waits. Durations in milliseconds (normal-motion mode).
  const MOTION=Object.freeze({
    swap:235,invalid:260,invalidPreview:200,
    clear:260,merge:355,form:340,
    fallBase:235,fallPerPixel:.85,fallMaximum:630,
    beam:310,burst:400,settle:65,celebrate:340
  });
  // Smooth original vector illustrations; SVG backgrounds are genuinely transparent.
  const svg=(body,defs="")=>"data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>'+defs+'</defs>'+body+'</svg>');
  const g=(id,a,b)=>'<linearGradient id="'+id+'" x1="0%" y1="0%" x2="70%" y2="100%"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
  const sweets=[
    ['<circle cx="50" cy="53" r="36" fill="url(#base)" stroke="#a85b30" stroke-width="2"/><circle cx="50" cy="49" r="32" fill="none" stroke="url(#pink)" stroke-width="22"/><circle cx="50" cy="50" r="12" fill="none" stroke="#b55c38" stroke-width="2"/><path d="M25 30l5 4m25-12 3 6m19 14-6 2M27 62l5-3m33 14 5-4m-23-2 1 5" stroke="#fff7d4" stroke-width="4" stroke-linecap="round"/><path d="M35 23l5 2m34 33-5-2m-12 15-2 4" stroke="#40d4ca" stroke-width="4" stroke-linecap="round"/>',g("base","#eec77c","#ba682c")+g("pink","#ffb2d8","#dd397c")],
    ['<path d="M36 85V34a19 19 0 0 1 38 0v5" fill="none" stroke="#983d40" stroke-width="21" stroke-linecap="round"/><path d="M36 84V34a19 19 0 0 1 38 0v5" fill="none" stroke="url(#white)" stroke-width="17" stroke-linecap="round"/><path d="M36 84V34a19 19 0 0 1 38 0v5" fill="none" stroke="#e83c48" stroke-width="17" stroke-dasharray="12 13"/><path d="M31 78V34a24 24 0 0 1 25-24" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="3" stroke-linecap="round"/>',g("white","#fff","#e6d5c6")],
    ['<rect x="44" y="68" width="12" height="25" rx="6" fill="#e2a965" stroke="#a36a32" stroke-width="2"/><rect x="24" y="10" width="52" height="66" rx="22" fill="url(#mint)" stroke="#177c83" stroke-width="2"/><path d="M28 48q22 10 44-3v11q-24 13-44 1z" fill="#b7f8e4" opacity=".8"/><path d="M34 35V29q0-11 13-13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>',g("mint","#91f7da","#159f9e")],
    ['<circle cx="50" cy="52" r="36" fill="url(#cookie)" stroke="#9b5429" stroke-width="3"/><circle cx="50" cy="49" r="29" fill="none" stroke="#ffe0a0" stroke-width="2" stroke-dasharray="3 5"/><path d="M50 25l7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="url(#icing)" stroke="#fff8de" stroke-width="2"/><circle cx="28" cy="56" r="3" fill="#8b4a2d"/><circle cx="69" cy="34" r="3" fill="#8b4a2d"/><circle cx="65" cy="70" r="3" fill="#8b4a2d"/>',g("cookie","#ffd99a","#be6a31")+g("icing","#fff5df","#f2c575")],
    ['<path d="M28 49h44L53 91q-3 5-6 0z" fill="url(#cone)" stroke="#9e6032" stroke-width="2"/><path d="M35 58l25 19m-20-4 24-17m-23 25 14-13" stroke="#b8793e" stroke-width="2" opacity=".65"/><path d="M20 48c0-9 6-15 14-17-2-14 7-24 19-24 15 0 25 12 23 25 9 3 12 9 11 16-1 8-12 11-18 7-6 5-14 4-19 0-6 5-14 4-19 0-7 2-11-2-11-7z" fill="url(#berry)" stroke="#6d49a4" stroke-width="2"/><path d="M42 29q2-12 13-13" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7" fill="none"/>',g("cone","#ffe2a0","#c58345")+g("berry","#dbc9ff","#8553c9")],
    ['<path d="M19 51h62L71 84H29z" fill="url(#cup)" stroke="#355fba" stroke-width="2"/><path d="M34 56l5 21m11-21v23m16-23-5 21" stroke="#a5dafa" stroke-width="3" stroke-linecap="round"/><path d="M19 50c-1-8 5-13 13-15-4-8 0-15 10-18 0-8 9-13 18-9 8 4 7 13 4 16 12 0 17 7 13 15 10 3 12 12 6 16H20z" fill="url(#cream)" stroke="#d09248" stroke-width="2"/><path d="M33 36q17 5 33-3M38 22q9 5 19 0" stroke="#fff5d8" fill="none" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="10" r="7" fill="#e63e4b" stroke="#ac2540" stroke-width="1.5"/>',g("cup","#7cc9ff","#3b66c4")+g("cream","#fff8d8","#f0ba5f")]
  ];
  const ART=sweets.map(([b,d])=>svg(b,d));
  const powers=Object.fromEntries(["row","col","burst"].map(k=>[k,sweets.map(([b,d])=>{
    const colour=k==="row"?"#ffd95b":k==="col"?"#9cfaff":"#ff9fdd";
    const mark=k==="burst"?'<path d="M50 7l5 13 14 1-10 9 3 14-12-7-12 7 3-14-10-9 14-1z" fill="'+colour+'" stroke="#fff" stroke-width="2"/>':'<path d="'+(k==="row"?"M13 50h74":"M50 10v80")+'" stroke="#28374d" stroke-opacity=".65" stroke-width="10" stroke-linecap="round"/><path d="'+(k==="row"?"M13 50h74":"M50 10v80")+'" stroke="'+colour+'" stroke-width="6" stroke-linecap="round"/>';
    return svg(b+'<circle cx="50" cy="50" r="45" fill="none" stroke="'+colour+'" stroke-width="4" stroke-dasharray="8 4"/>'+mark,d);
  })]));
  const GLASS=svg('<rect x="3" y="3" width="94" height="94" rx="13" fill="#b8f1ff" fill-opacity=".15" stroke="#eaffff" stroke-width="5"/><path d="M8 31l23-23m-13 69 59-59M69 92l23-23" stroke="#fff" stroke-opacity=".65" stroke-width="4" stroke-linecap="round"/><path d="M8 12l15 9-2 13 14 9M93 83l-19-7-8 8" stroke="#77d3f6" stroke-width="2" fill="none"/>');
  const NAMES=["ICED DOUGHNUTS","CANDY CANES","ICE LOLLIES","BISCUITS","ICE CREAMS","FROSTED SUNDAES"];
  const FX_ART={row:"assets/fx/row.svg",col:"assets/fx/col.svg",burst:"assets/fx/burst.svg"};
  function spriteUrl(piece){return piece.s?powers[piece.s][piece.t]:ART[piece.t];}
  const REDUCED_MOTION = !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const LEVELS = [
    {kind:"collect",target:0,goal:8,moves:24},
    {kind:"collect",target:1,goal:12,moves:23},
    {kind:"score",goal:3050,moves:22},
    {kind:"ice",moves:26,pattern:0},
    {kind:"collect",target:2,goal:16,moves:24},
    {kind:"score",goal:4700,moves:22},
    {kind:"ice",moves:30,pattern:1},
    {kind:"collect",target:3,goal:17,moves:22},
    {kind:"score",goal:6600,moves:21},
    {kind:"ice",moves:36,pattern:2},
    {kind:"collect",target:5,goal:20,moves:23},
    {kind:"score",goal:8600,moves:20}
  ];
  const ICE_PATTERNS = [
    [18,19,20,21,34,35],
    [9,14,18,21,27,28,35,36,42,45],
    [9,10,13,14,17,22,25,30,33,38,41,46,49,50,53,54]
  ];
  const $ = (id) => document.getElementById(id);
  const boardEl = $("board");
  // A stable 8×8 DOM and keyed candy nodes replace full-board redraws.
  const spriteEls = new Map();
  const CELL_COUNT = N*N;
  let audioContext = null, touch = null, selected = -1, currentLevel = 0;
  let board = [], ice = [], goal = 0, progress = 0, moves = 0, score = 0;
  let mode = "ready", toastTimer = null, lastFocused = null, generation = 0;
  let settings = {last:0,best:0,sound:true,stars:{},levelBest:{}};
  try {
    const data = JSON.parse(localStorage.getItem("gamebox-snowy-sweets-v1") || "{}");
    if (data && typeof data === "object") settings = Object.assign(settings,data);
  } catch (_) {}
  if (!settings.stars || typeof settings.stars !== "object") settings.stars = {};
  if (!settings.levelBest || typeof settings.levelBest !== "object") settings.levelBest = {};
  const save = () => {try{localStorage.setItem("gamebox-snowy-sweets-v1",JSON.stringify(settings));}catch(_){}};
  const sleep = (ms) => new Promise(resolve => setTimeout(resolve,ms));
  const rand = (n) => {if(!official)return Math.floor(Math.random()*n);seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};
  let candyIdentity=0;
  const makeSweet = () => ({id:++candyIdentity,t:rand(ART.length),s:null});
  const neighbours = (i) => {
    const x=i%N,y=Math.floor(i/N),out=[];
    if(x>0)out.push(i-1);if(x<N-1)out.push(i+1);
    if(y>0)out.push(i-N);if(y<N-1)out.push(i+N);
    return out;
  };
  const adjacent = (a,b) => a>=0 && b>=0 && neighbours(a).includes(b);
  const swap = (a,b) => {const t=board[a];board[a]=board[b];board[b]=t;};
  function matches(cells) {
    const groups=[];
    for(let y=0;y<N;y++){
      let x=0;
      while(x<N){
        const start=x,kind=cells[y*N+x]?.t;
        if(kind===undefined){x++;continue;}
        while(x<N && cells[y*N+x]?.t===kind)x++;
        if(x-start>=3)groups.push({axis:"row",indexes:Array.from({length:x-start},(_,k)=>y*N+start+k)});
      }
    }
    for(let x=0;x<N;x++){
      let y=0;
      while(y<N){
        const start=y,kind=cells[y*N+x]?.t;
        if(kind===undefined){y++;continue;}
        while(y<N && cells[y*N+x]?.t===kind)y++;
        if(y-start>=3)groups.push({axis:"col",indexes:Array.from({length:y-start},(_,k)=>(start+k)*N+x)});
      }
    }
    return groups;
  }
  function findMove(cells) {
    for(let i=0;i<N*N;i++){
      if(cells[i]?.s){const ns=neighbours(i);if(ns.length)return [i,ns[0]];}
      for(const j of [i+1,i+N]){
        if(j>=N*N || !adjacent(i,j))continue;
        const temp=cells[i];cells[i]=cells[j];cells[j]=temp;
        const good=matches(cells).length>0;
        cells[j]=cells[i];cells[i]=temp;
        if(good)return [i,j];
      }
    }
    return null;
  }
  function newBoard() {
    let test=[];
    for(let attempt=0;attempt<100;attempt++){
      test=[];
      for(let i=0;i<N*N;i++){
        const invalid=[];
        if(i%N>=2 && test[i-1].t===test[i-2].t)invalid.push(test[i-1].t);
        if(i>=2*N && test[i-N].t===test[i-2*N].t)invalid.push(test[i-N].t);
        const choices=Array.from({length:ART.length},(_,t)=>t).filter(t=>!invalid.includes(t));
        test.push({id:++candyIdentity,t:choices[rand(choices.length)],s:null});
      }
      if(findMove(test))return test;
    }
    return test;
  }
  function goalAmount(config) {
    if(config.kind!=="ice")return config.goal;
    return ice.reduce((sum,n)=>sum+n,0);
  }
  function startLevel(index) {
    if(official&&generation>0)return;
    generation++;
    if(official){seed=2166136261;for(const c of (launch.get("elfRaceDate")||"snowy-sweets"))seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;}
    if(managed){index=3;reported=false;}
    currentLevel=Math.max(0,Math.min(LEVELS.length-1,index));
    settings.last=currentLevel;save();
    const config=LEVELS[currentLevel];
    clearSpriteNodes();
    board=newBoard();
    ice=Array(N*N).fill(0);
    if(config.kind==="ice"){
      for(const cell of ICE_PATTERNS[config.pattern]){
        ice[cell]=config.pattern===2 && cell%3===0 ? 2:1;
      }
    }
    goal=goalAmount(config);
    progress=0;moves=managed?RACE_MOVES:config.moves;score=0;selected=-1;touch=null;mode="playing";
    hideAll();render();updateHUD();
  }
  function updateHUD() {
    const level=LEVELS[currentLevel];
    $("levelNumber").textContent=managed?"07":String(currentLevel+1).padStart(2,"0");
    $("movesValue").textContent=moves;
    const scoreNode=$("scoreValue");
    const lastScore=Number(scoreNode.dataset.previousScore||0);
    scoreNode.textContent=score.toLocaleString("en-GB");
    scoreNode.dataset.previousScore=String(score);
    if(!REDUCED_MOTION && score>lastScore && mode==="busy"){
      scoreNode.classList.remove("score-tick");
      void scoreNode.offsetWidth;
      scoreNode.classList.add("score-tick");
    }else if(score===0)scoreNode.classList.remove("score-tick");
    $("bestValue").textContent=(settings.levelBest[currentLevel]||0).toLocaleString("en-GB");
    let label="";
    if(level.kind==="collect")label="COLLECT "+NAMES[level.target];
    else if(level.kind==="ice")label="BREAK ALL THE ICE";
    else label="REACH THE SCORE";
    $("missionLabel").textContent=label;
    $("missionIcon").src=level.kind==="collect"?ART[level.target]:level.kind==="ice"?GLASS:ART[0];
    $("movesValue").classList.toggle("lowMoves",moves<=5);
    $("missionProgress").textContent=managed&&progress>=goal?"BONUS EARNED":progress.toLocaleString("en-GB")+" / "+goal.toLocaleString("en-GB");
    $("missionFill").style.width=(Math.min(1,progress/goal)*100)+"%";
    if(managed)return;
    const thresholds=[0.35,0.65,0.9];
    thresholds.forEach((ratio,i)=>{
      const star=$("star"+(i+1)),earned=progress>=goal*ratio;
      const justEarned=earned&&!star.classList.contains("earned");
      star.classList.toggle("earned",earned);
      if(!earned)star.classList.remove("star-award");
      else if(justEarned&&!REDUCED_MOTION){
        star.classList.remove("star-award");
        void star.offsetWidth;
        star.classList.add("star-award");
      }
    });
  }
  function cellAt(i){return boardEl.children[i];}
  function ensureCells(){
    if(boardEl.children.length===CELL_COUNT)return;
    const frag=document.createDocumentFragment();
    for(let i=0;i<CELL_COUNT;i++){
      const el=document.createElement("button");
      el.type="button";
      el.className="cell";
      el.dataset.index=i;
      el.tabIndex=i===0?0:-1;
      el.setAttribute("role","gridcell");
      frag.appendChild(el);
    }
    boardEl.replaceChildren(frag);
  }
  function spriteFor(piece){
    let node=spriteEls.get(piece.id);
    if(!node){
      node=document.createElement("span");
      node.className="piece";
      node.dataset.pieceId=String(piece.id);
      const img=document.createElement("img");
      img.className="candy"+((piece.t===1||piece.t===2)?" fullLengthCandy":"");
      img.alt="";img.draggable=false;
      node.appendChild(img);
      spriteEls.set(piece.id,node);
    }
    const img=node.querySelector(".candy");
    const src=spriteUrl(piece);
    if(img.getAttribute("src")!==src)img.setAttribute("src",src);
    return node;
  }
  function render(){
    ensureCells();
    for(let i=0;i<CELL_COUNT;i++){
      const cell=cellAt(i),piece=board[i];
      // Move an existing DOM image into its next cell, keeping its identity.
      if(piece){
        const sprite=spriteFor(piece);
        if(sprite.parentElement!==cell)cell.appendChild(sprite);
      }else{
        const old=cell.querySelector(".piece");
        if(old)old.remove();
      }
      cell.classList.toggle("selected",selected===i);
      cell.classList.remove("hint");
      for(const kind of ["row","col","burst"])cell.classList.toggle("power-"+kind,piece?.s===kind);
      cell.setAttribute("aria-label","Row "+(1+Math.floor(i/N))+", column "+(1+i%N)+": "+
        (piece?NAMES[piece.t].toLowerCase():"empty")+(piece?.s?", "+piece.s+" power":"")+(ice[i]?", ice "+ice[i]:""));
      let glass=cell.querySelector(".iceOverlay");
      if(ice[i]){
        if(!glass){
          glass=document.createElement("img");
          glass.className="iceOverlay";glass.src=GLASS;glass.alt="";glass.draggable=false;
          cell.appendChild(glass);
        }
      }else if(glass)glass.remove();
      let badge=cell.querySelector(".iceBadge");
      if(ice[i]>1){
        if(!badge){badge=document.createElement("span");badge.className="iceBadge";cell.appendChild(badge);}
        badge.textContent=String(ice[i]);
      }else if(badge)badge.remove();
    }
  }
  function clearSpriteNodes(){
    for(const el of spriteEls.values())el.remove();
    spriteEls.clear();
  }
  // A single consumed candy may belong to overlapping horizontal/vertical
  // matches. Assign it to one surviving special so it never flies twice.
  function creationSourceTargets(groups,spawns,clear,activated){
    const targets=new Map();
    for(const group of groups){
      if(group.indexes.length<4)continue;
      const anchors=group.indexes.filter(i=>spawns.has(i)&&!clear.has(i)&&!activated.has(i));
      if(!anchors.length)continue;
      for(const index of group.indexes){
        if(!clear.has(index)||targets.has(index))continue;
        const nearest=anchors.reduce((best,next)=>{
          const dist=i=>Math.abs(i%N-index%N)+Math.abs(Math.floor(i/N)-Math.floor(index/N));
          return dist(next)<dist(best)?next:best;
        });
        targets.set(index,nearest);
      }
    }
    return targets;
  }
  async function clearMatches(indices,converging=new Map()){
    const effects=[],marked=[];
    if(!REDUCED_MOTION){
      for(const i of indices){
        const piece=board[i],node=piece&&spriteEls.get(piece.id);
        if(!node)continue;
        const cell=cellAt(i),target=converging.get(i);
        cell.classList.add("sweet-ping");
        marked.push(cell);
        if(!node.animate)continue;
        let frames,duration;
        if(target!==undefined){
          const from=cell.getBoundingClientRect(),to=cellAt(target).getBoundingClientRect();
          const dx=to.left-from.left,dy=to.top-from.top;
          duration=MOTION.merge;
          cell.classList.add("is-merging");
          frames=[
            {transform:"translate3d(0,0,0) scale(1)",opacity:1,offset:0},
            {transform:"translate3d("+dx*.16+"px,"+dy*.16+"px,0) scale(1.07)",opacity:1,offset:.2},
            {transform:"translate3d("+dx*.64+"px,"+dy*.64+"px,0) scale(.74)",opacity:1,offset:.68},
            {transform:"translate3d("+dx+"px,"+dy+"px,0) scale(.08)",opacity:0,offset:1}
          ];
        }else{
          duration=MOTION.clear;
          frames=[
            {transform:"scale(1)",opacity:1,offset:0},
            {transform:"scale(1.15)",opacity:1,offset:.34},
            {transform:"scale(1.21)",opacity:.9,offset:.55},
            {transform:"scale(.1)",opacity:0,offset:1}
          ];
        }
        const anim=node.animate(frames,{
          duration,
          easing:target!==undefined?"cubic-bezier(.31,.02,.27,1)":"cubic-bezier(.17,.75,.31,1)",
          fill:"forwards"
        });
        effects.push(anim);
      }
      if(effects.length)await Promise.all(effects.map(a=>a.finished.catch(()=>{})));
    }
    // Remove sprites before dropping the animation's fill-forwards state.
    // Otherwise Safari briefly flashes the sweets at their original position.
    for(const index of indices){
      const piece=board[index];
      if(piece)spriteEls.get(piece.id)?.remove();
    }
    for(const effect of effects)effect.cancel();
    for(const cell of marked)cell.classList.remove("sweet-ping","is-merging");
  }
  function toast(message,ms=1100) {
    const el=$("gameToast");clearTimeout(toastTimer);
    el.textContent=message;el.classList.add("show");
    toastTimer=setTimeout(()=>el.classList.remove("show"),ms);
  }
  function tone(freq=500,duration=.09,shape="sine") {
    if(!settings.sound)return;
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      if(!audioContext)audioContext=new Audio();
      if(audioContext.state==="suspended")audioContext.resume();
      const start=audioContext.currentTime;
      const osc=audioContext.createOscillator(),gain=audioContext.createGain();
      osc.type=shape;osc.frequency.setValueAtTime(freq,start);
      gain.gain.setValueAtTime(.055,start);
      gain.gain.exponentialRampToValueAtTime(.001,start+duration);
      osc.connect(gain);gain.connect(audioContext.destination);
      osc.start(start);osc.stop(start+duration);
    }catch(_){}
  }
  function vibrate(){try{navigator.vibrate?.(16);}catch(_){}}
  function hideAll() {
    document.querySelectorAll(".sheet").forEach(el=>el.classList.remove("show"));
  }
  function show(id) {
    if(mode==="busy")return;
    hideAll();$(id).classList.add("show");
    lastFocused=document.activeElement;
  }
  function closeSheet(id){
    $(id).classList.remove("show");
    lastFocused?.focus?.({preventScroll:true});
  }
  function hasOverlay(){return !!document.querySelector(".sheet.show");}
  function applyGravity() {
    const fall=new Map(),spawn=new Set();
    for(let x=0;x<N;x++){
      const kept=[];
      for(let y=N-1;y>=0;y--){
        const piece=board[y*N+x];
        if(piece)kept.push({piece,row:y});
      }
      for(let y=N-1;y>=0;y--){
        const index=y*N+x;
        const old=kept[N-1-y];
        if(old){
          board[index]=old.piece;
          if(old.row!==y)fall.set(index,old.row);
        }else{
          board[index]=makeSweet();
          spawn.add(index);
          fall.set(index,y-(N-kept.length)-1);
        }
      }
    }
    return {fall,spawn};
  }
  function cellStride(){
    ensureCells();
    const a=cellAt(0).getBoundingClientRect();
    const right=cellAt(1).getBoundingClientRect();
    const down=cellAt(N).getBoundingClientRect();
    return {x:right.left-a.left,y:down.top-a.top};
  }
  async function animatePositions(movements,spawn){
    if(REDUCED_MOTION)return;
    const step=cellStride(),effects=[],movingCells=[];
    const layer=$("fallLayer"), bounds=layer.getBoundingClientRect(),landed=[];
    for(const [index,originalRow] of movements){
      const sprite=board[index]&&spriteEls.get(board[index].id);
      if(!sprite?.animate)continue;
      const cell=cellAt(index);
      cell.classList.add("is-falling");movingCells.push(cell);
      const rect=cell.getBoundingClientRect();
      Object.assign(sprite.style,{position:"absolute",left:(rect.left-bounds.left)+"px",top:(rect.top-bounds.top)+"px",width:rect.width+"px",height:rect.height+"px"});
      layer.appendChild(sprite);landed.push([sprite,cell]);
      const dist=(originalRow-Math.floor(index/N))*step.y;
      const isNew=spawn.has(index);
      const a=sprite.animate([
        {transform:"translate3d(0,"+dist+"px,0)",opacity:1,offset:0,easing:"cubic-bezier(.45,.04,.75,.65)"},
        {transform:"translate3d(0,0,0)",opacity:1,offset:.83,easing:"ease-out"},
        {transform:"translate3d(0,2px,0) scale(1.04,.96)",offset:.91,easing:"ease-in-out"},
        {transform:"translate3d(0,0,0)",opacity:1,offset:1}
      ],{duration:Math.min(MOTION.fallMaximum,MOTION.fallBase+Math.abs(dist)*MOTION.fallPerPixel),
        delay:isNew?Math.min(60,(index%N)*6):0,easing:"linear",fill:"both"});
      effects.push(a);
    }
    if(effects.length)await Promise.all(effects.map(a=>a.finished.catch(()=>{})));
    for(const [sprite,cell] of landed){cell.appendChild(sprite);for(const key of ["position","left","top","width","height"])sprite.style[key]="";}
    for(const a of effects)a.cancel();
    for(const cell of movingCells)cell.classList.remove("is-falling");
  }
  async function animateSwap(a,b,valid,preview=null){
    const step=cellStride();
    const dx=(b%N-a%N)*step.x,dy=(Math.floor(b/N)-Math.floor(a/N))*step.y;
    const fromA=preview?.b===b?[preview.dx,preview.dy]:[0,0];
    const fromB=preview?.b===b?[-preview.dx*.28,-preview.dy*.28]:[0,0];
    // COMMIT FIRST: both sprites are now physically in their destination
    // cells, so cancelling their completed animations cannot snap them back.
    if(valid){swap(a,b);render();}
    const atB=valid?board[b]:board[a],atA=valid?board[a]:board[b];
    const nodeA=atB&&spriteEls.get(atB.id),nodeB=atA&&spriteEls.get(atA.id);
    if(!nodeA||!nodeB)return;
    const cellA=cellAt(a),cellB=cellAt(b);
    cellA.classList.add("is-dragging");cellB.classList.add("is-dragging");
    if(REDUCED_MOTION){
      nodeA.style.transform="";nodeB.style.transform="";
      cellA.classList.remove("is-dragging");cellB.classList.remove("is-dragging");
      return;
    }
    const effects=[];
    const firstStart=valid?[fromA[0]-dx,fromA[1]-dy]:fromA;
    const secondStart=valid?[fromB[0]+dx,fromB[1]+dy]:fromB;
    for(const [node,start,travel] of [[nodeA,firstStart,[dx,dy]],[nodeB,secondStart,[-dx,-dy]]]){
      const tr=(p)=>"translate3d("+p[0]+"px,"+p[1]+"px,0)";
      const frames=valid?[
        {transform:tr(start)+" scale(1.035)",offset:0},
        {transform:tr([0,0])+" scale(1)",offset:1}
      ]:preview?.b===b?[
        {transform:tr(start),offset:0},
        {transform:tr([0,0]),offset:1}
      ]:[
        {transform:tr([0,0]),offset:0},
        {transform:tr(travel)+" scale(1.035)",offset:.45},
        {transform:tr([0,0]),offset:1}
      ];
      const animation=node.animate(frames,{
        duration:valid?MOTION.swap:(preview?.b===b?MOTION.invalidPreview:MOTION.invalid),
        easing:valid?"cubic-bezier(.18,.8,.26,1)":"cubic-bezier(.2,.65,.32,1)",
        fill:"both"
      });
      effects.push(animation);
    }
    try{await Promise.all(effects.map(effect=>effect.finished.catch(()=>{})));}
    finally{
      nodeA.style.transform="";nodeB.style.transform="";
      // Their current DOM positions ARE the landing positions.
      for(const effect of effects)effect.cancel();
      cellA.classList.remove("is-dragging");cellB.classList.remove("is-dragging");
    }
  }
  function showScoreFloat(index,points,chain){
    if(REDUCED_MOTION)return;
    const cell=boardEl.children[index];
    const root=$("board").parentElement;
    if(!cell || !root || !cell.getBoundingClientRect)return;
    const bounds=cell.getBoundingClientRect(),holder=root.getBoundingClientRect();
    const el=document.createElement("span");
    el.className="scoreFloat";
    el.textContent=chain>1?"COMBO ×"+chain:"+"+points;
    el.style.left=(bounds.left-holder.left+bounds.width/2)+"px";
    el.style.top=(bounds.top-holder.top+bounds.height/2)+"px";
    el.style.color=chain>1?"#ffe873":"#ffffff";
    el.addEventListener("animationend",()=>el.remove(),{once:true});
    root.appendChild(el);
    setTimeout(()=>el.remove(),850);
  }
  function playPowerEffects(activated){
    if(REDUCED_MOTION || !activated.size)return;
    const shell=boardEl.parentElement;
    if(!shell)return;
    const boardRect=boardEl.getBoundingClientRect();
    const shellRect=shell.getBoundingClientRect();
    const cell=cellAt(0).getBoundingClientRect();
    const stride=cellStride();
    for(const index of activated){
      const kind=board[index]?.s;
      if(!FX_ART[kind])continue;
      const x=index%N,y=Math.floor(index/N);
      const flash=document.createElement("img");
      flash.className="power-effect power-effect-"+kind;
      flash.src=FX_ART[kind];flash.alt="";
      flash.setAttribute("aria-hidden","true");
      flash.draggable=false;
      const originX=boardRect.left-shellRect.left;
      const originY=boardRect.top-shellRect.top;
      if(kind==="row"){
        flash.style.left=originX+"px";flash.style.top=(originY+y*stride.y+cell.height*.2)+"px";
        flash.style.width=boardRect.width+"px";flash.style.height=(cell.height*.6)+"px";
      }else if(kind==="col"){
        flash.style.left=(originX+x*stride.x+cell.width*.2)+"px";flash.style.top=originY+"px";
        flash.style.width=(cell.width*.6)+"px";flash.style.height=boardRect.height+"px";
      }else{
        flash.style.left=(originX+x*stride.x-cell.width)+"px";
        flash.style.top=(originY+y*stride.y-cell.height)+"px";
        flash.style.width=cell.width*3+"px";flash.style.height=cell.height*3+"px";
      }
      shell.appendChild(flash);
      const anim=flash.animate(kind==="row"?[
        {transform:"scaleX(.02)",opacity:.8},{transform:"scaleX(1)",opacity:1,offset:.55},{transform:"scaleX(1)",opacity:0}
      ]:kind==="col"?[
        {transform:"scaleY(.02)",opacity:.8},{transform:"scaleY(1)",opacity:1,offset:.55},{transform:"scaleY(1)",opacity:0}
      ]:[
        {transform:"scale(.15) rotate(-12deg)",opacity:0},
        {transform:"scale(1.12) rotate(0deg)",opacity:1,offset:.55},
        {transform:"scale(1.5) rotate(12deg)",opacity:0}
      ],{duration:kind==="burst"?MOTION.burst:MOTION.beam,easing:"cubic-bezier(.2,.62,.26,1)",fill:"forwards"});
      anim.finished.catch(()=>{}).then(()=>{anim.cancel();flash.remove()});
    }
  }
  async function playCreatedPowerEffect(indices){
    if(!indices.length)return;
    const running=[],born=[];
    for(const index of indices){
      const piece=board[index],sprite=piece&&spriteEls.get(piece.id);
      if(!piece?.s||!sprite)continue;
      const art=sprite.querySelector(".candy");
      if(!art)continue;
      sprite.classList.add("special-born");
      born.push(sprite);
      if(!REDUCED_MOTION&&art.animate){
        const anim=art.animate([
          {transform:"scale(.72) rotate(-8deg)",filter:"brightness(1.7)",offset:0},
          {transform:"scale(1.18) rotate(4deg)",filter:"brightness(1.45)",offset:.43},
          {transform:"scale(1.08) rotate(-2deg)",filter:"brightness(1.15)",offset:.72},
          {transform:"scale(1) rotate(0deg)",filter:"brightness(1)",offset:1}
        ],{duration:MOTION.form,easing:"cubic-bezier(.19,.73,.25,1)",fill:"both"});
        running.push(anim);
      }
      tone(piece.s==="burst"?1040:880,.16);
    }
    if(running.length){
      await Promise.all(running.map(anim=>anim.finished.catch(()=>{})));
      // Finish visibly at rest before gravity moves the special.
      for(const anim of running)anim.cancel();
    }
    for(const sprite of born)sprite.classList.remove("special-born");
  }
  function collectPower(index,cleared,queue,activated) {
    const piece=board[index];
    if(!piece?.s || activated.has(index))return;
    activated.add(index);
    const x=index%N,y=Math.floor(index/N);
    if(piece.s==="row")for(let col=0;col<N;col++)queue.push(y*N+col);
    else if(piece.s==="col")for(let row=0;row<N;row++)queue.push(row*N+x);
    else {
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if(x+dx>=0&&x+dx<N&&y+dy>=0&&y+dy<N)queue.push((y+dy)*N+x+dx);
      }
    }
  }
  async function resolveTurn(a,b,preview=null){
    if(mode!=="playing"||hasOverlay()||!adjacent(a,b))return;
    const currentGeneration=generation;
    mode="busy";selected=-1;
    render();
    swap(a,b);
    const groupsAtSwap=matches(board);
    const forced=[a,b].filter(i=>board[i]?.s);
    swap(a,b);
    const valid=groupsAtSwap.length>0||forced.length>0;
    tone(valid?510:230,.06);
    await animateSwap(a,b,valid,preview);
    if(currentGeneration!==generation)return;
    if(!valid){
      mode="playing";render();return;
    }
    // The FLIP animation already swapped the logical pieces and landed them.
    let groups=groupsAtSwap;
    moves--;
    updateHUD();
    let chain=0, clearedTotal=0;
    do{
      chain++;
      const clear=new Set(groups.flatMap(g=>g.indexes));
      const spawns=new Map();
      for(const group of groups){
        if(group.indexes.length<4)continue;
        const candidate=group.indexes.includes(b)?b:group.indexes.includes(a)?a:group.indexes[Math.floor(group.indexes.length/2)];
        const crossing=groups.some(other=>other!==group && other.indexes.includes(candidate));
        const special=group.indexes.length>=5 || crossing?"burst":group.axis;
        if(!spawns.has(candidate)||special==="burst")spawns.set(candidate,special);
      }
      const queue=Array.from(clear).concat(chain===1?forced:[]);
      const activated=new Set();
      for(let qi=0;qi<queue.length;qi++){
        const at=queue[qi];
        if(at<0||at>=N*N)continue;
        if(!clear.has(at))clear.add(at);
        collectPower(at,clear,queue,activated);
      }
      // A newly created special is the surviving destination of its match.
      for(const index of spawns.keys())if(!activated.has(index))clear.delete(index);
      const merging=creationSourceTargets(groups,spawns,clear,activated);
      if(!clear.size)break;
      clearedTotal+=clear.size;
      if(chain>2)toast("CHAIN ×"+chain,570);
      const earned=clear.size*(60+Math.min(chain,6)*20)+Math.max(0,clear.size-3)*15+spawns.size*100+activated.size*150;
      if(chain>1 || clear.size>=5)showScoreFloat([...clear][Math.floor(clear.size/2)],earned,chain);
      for(const index of clear){
        if(ice[index]>0){
          ice[index]--;
          if(LEVELS[currentLevel].kind==="ice")progress++;
        }
        if(LEVELS[currentLevel].kind==="collect" && board[index]?.t===LEVELS[currentLevel].target)progress++;
        score+=60+Math.min(chain,6)*20;
      }
      score+=Math.max(0,clear.size-3)*15+spawns.size*100+activated.size*150;
      if(LEVELS[currentLevel].kind==="score")progress=score;
      tone(Math.min(920,425+chain*110),.09);
      if(chain===1)vibrate();
      playPowerEffects(activated);
      await clearMatches(clear,merging);
      if(currentGeneration!==generation)return;
      for(const index of clear){
        const old=board[index];
        if(old){const sprite=spriteEls.get(old.id);sprite?.remove();spriteEls.delete(old.id);}
        board[index]=null;
      }
      // The consumed pieces have now reached their shared destination.
      // Change the surviving art immediately, before the next gravity pass.
      const created=[];
      for(const [index,power] of spawns){
        if(clear.has(index))continue;
        const piece=board[index];
        if(piece){piece.s=power;created.push(index);}
      }
      render();
      // Formation is a reward moment: let the new special fully transform
      // before the column settles. No detached or overlapping transforms.
      await playCreatedPowerEffect(created);
      if(currentGeneration!==generation)return;
      const falling=applyGravity();
      render();
      updateHUD();
      await animatePositions(falling.fall,falling.spawn);
      if(currentGeneration!==generation)return;
      groups=matches(board);
      // A small visual beat between consecutive chains distinguishes
      // one cascade from the next without stalling ordinary single matches.
      if(groups.length && !REDUCED_MOTION)await sleep(MOTION.settle);
    }while((groups.length>0) && chain<40);
    if(currentGeneration!==generation)return;
    render();updateHUD();
    if(!managed&&progress>=goal && !REDUCED_MOTION){
      // Let the winning clear visibly land before opening the result sheet.
      await sleep(MOTION.celebrate);
      if(currentGeneration!==generation)return;
    }
    if(!managed&&progress>=goal){
      finish(true);
    }else if(moves<=0){
      finish(managed&&progress>=goal);
    }else{
      mode="playing";
      if(!findMove(board)){
        clearSpriteNodes();board=newBoard();render();
        toast("Sweet shuffle!");
      }
    }
  }
  function starsEarned(){
    const original=LEVELS[currentLevel].moves;
    const share=moves/original;
    return share>=.43?3:share>=.18?2:1;
  }
  function finish(won){
    if(managed&&reported)return;
    if(managed){reported=true;if(progress>=goal)score+=ICE_BONUS;}
    mode=won?"won":"lost";
    settings.best=Math.max(settings.best,score);
    settings.levelBest[currentLevel]=Math.max(settings.levelBest[currentLevel]||0,score);
    if(won){
      const stars=starsEarned();
      settings.stars[currentLevel]=Math.max(settings.stars[currentLevel]||0,stars);
    }
    save();
    updateHUD();
    $("resultEyebrow").textContent=managed?"EVENT COMPLETE":won?"SWEET SUCCESS":"OUT OF MOVES";
    $("resultTitle").textContent=managed?"Final Score":won?"Level Complete!":"Snowed In!";
    $("resultStars").textContent=won?"★".repeat(starsEarned())+"☆".repeat(3-starsEarned()):"☆☆☆";
    $("resultScore").textContent=score.toLocaleString("en-GB");
    $("resultBest").textContent=settings.levelBest[currentLevel].toLocaleString("en-GB");
    $("resultMessage").textContent=won?"Goal cleared with "+moves+" moves left!":"You were "+Math.max(0,goal-progress).toLocaleString("en-GB")+" away from the goal.";
    if(managed)$("resultMessage").textContent=progress>=goal?"Ice cleared: +1,000 bonus points!":"All 24 moves used.";
    $("resultPrimaryLabel").textContent=won?(currentLevel===LEVELS.length-1?"All Levels Complete":"Next Level"):"Try Again";
    if(won){tone(760,.16);setTimeout(()=>tone(960,.22),130);}
    else tone(190,.26,"triangle");
    show("resultSheet");
{const launch=new URLSearchParams(location.search);if(launch.get("elfManaged")==="1"&&launch.get("elfDemo")!=="1"&&window.parent!==window)window.parent.postMessage({type:"elflympics-finish",version:1,game:"snowy-sweets",attemptId:launch.get("elfAttempt"),score:Number(score)},location.origin);}

  }
  function clickCell(i) {
    if(mode!=="playing"||hasOverlay())return;
    if(selected===i){selected=-1;render();return;}
    if(selected>=0 && adjacent(selected,i)){
      const a=selected;selected=-1;resolveTurn(a,i);return;
    }
    selected=i;render();tone(400,.045);
  }
  function clearDrag(drag){
    if(!drag)return;
    const a=cellAt(drag.i)?.querySelector(".piece");
    if(a)a.style.transform="";
    if(drag.b!=null){
      const b=cellAt(drag.b)?.querySelector(".piece");
      if(b)b.style.transform="";
      cellAt(drag.b)?.classList.remove("is-dragging");
    }
    cellAt(drag.i)?.classList.remove("is-dragging");
  }
  boardEl.addEventListener("pointerdown",e=>{
    const button=e.target.closest(".cell");
    if(!button||mode!=="playing"||hasOverlay())return;
    touch={i:Number(button.dataset.index),x:e.clientX,y:e.clientY,pointer:e.pointerId,
      b:null,dx:0,dy:0,didDrag:false,step:cellStride()};
    try{boardEl.setPointerCapture(e.pointerId)}catch(_){}
  });
  boardEl.addEventListener("pointermove",e=>{
    if(!touch||touch.pointer!==e.pointerId||mode!=="playing")return;
    const drag=touch;
    const rawX=e.clientX-drag.x,rawY=e.clientY-drag.y;
    if(Math.max(Math.abs(rawX),Math.abs(rawY))<7&&!drag.didDrag)return;
    drag.didDrag=true;
    const horizontal=Math.abs(rawX)>=Math.abs(rawY);
    const step=drag.step;
    const candidate=drag.i+(horizontal?(rawX>=0?1:-1):(rawY>=0?N:-N));
    const next=adjacent(drag.i,candidate)?candidate:null;
    if(drag.b!==null&&drag.b!==next){
      const old=cellAt(drag.b)?.querySelector(".piece");
      if(old)old.style.transform="";
      cellAt(drag.b)?.classList.remove("is-dragging");
    }
    drag.b=next;
    if(next===null){const current=cellAt(drag.i)?.querySelector(".piece");if(current)current.style.transform="";drag.dx=0;drag.dy=0;return;}
    drag.dx=horizontal?Math.max(-step.x,Math.min(step.x,rawX)):0;
    drag.dy=horizontal?0:Math.max(-step.y,Math.min(step.y,rawY));
    const a=cellAt(drag.i),b=cellAt(next);
    a.classList.add("is-dragging");b.classList.add("is-dragging");
    const current=a.querySelector(".piece"),other=b.querySelector(".piece");
    if(current)current.style.transform="translate3d("+drag.dx+"px,"+drag.dy+"px,0)";
    if(other)other.style.transform="translate3d("+(-drag.dx*.28)+"px,"+(-drag.dy*.28)+"px,0)";
  });
  boardEl.addEventListener("pointerup",e=>{
    if(!touch||touch.pointer!==e.pointerId)return;
    const drag=touch;touch=null;
    const rawX=e.clientX-drag.x,rawY=e.clientY-drag.y;
    const horizontal=Math.abs(rawX)>=Math.abs(rawY);
    const dest=drag.i+(horizontal?(rawX>=0?1:-1):(rawY>=0?N:-N));
    if(Math.max(Math.abs(rawX),Math.abs(rawY))>17&&adjacent(drag.i,dest)){
      // If the finger took another direction at release, discard earlier preview.
      if(drag.b!==dest)clearDrag(drag);
      resolveTurn(drag.i,dest,drag.b===dest?drag:null);
    }else{
      clearDrag(drag);
      if(!drag.didDrag)clickCell(drag.i);
    }
  });
  boardEl.addEventListener("pointercancel",()=>{clearDrag(touch);touch=null;});
  boardEl.addEventListener("keydown",e=>{
    const b=e.target.closest(".cell");if(!b)return;
    const i=Number(b.dataset.index),next={ArrowRight:i+1,ArrowLeft:i-1,ArrowDown:i+N,ArrowUp:i-N}[e.key];
    if(e.key==="Enter"||e.key===" "){e.preventDefault();clickCell(i);}
    if(next!==undefined && adjacent(i,next)){
      e.preventDefault();boardEl.querySelectorAll(".cell").forEach(el=>el.tabIndex=-1);
      const target=boardEl.querySelector('[data-index="'+next+'"]');
      target.tabIndex=0;target.focus({preventScroll:true});
    }
  });
  function hint() {
    if(official||mode!=="playing"||hasOverlay())return;
    const possible=findMove(board);
    if(!possible)return toast("Shuffling...");
    selected=-1;render();
    possible.forEach(i=>cellAt(i)?.classList.add("hint"));
    toast("Try these sweets");
    tone(700,.08);
  }
  function showLevels() {
    if(managed||mode==="busy")return;
    $("levelsGrid").replaceChildren();
    LEVELS.forEach((level,i)=>{
      const button=document.createElement("button");button.type="button";
      button.className="levelChoice"+(i===currentLevel?" current":"");
      button.innerHTML="<span>"+String(i+1).padStart(2,"0")+"</span><small>"+("★".repeat(settings.stars[i]||0)||"PLAY")+"</small>";
      button.setAttribute("aria-label","Level "+(i+1)+(settings.stars[i]?", "+settings.stars[i]+" stars":""));
      button.addEventListener("click",()=>startLevel(i));
      $("levelsGrid").appendChild(button);
    });
    show("levelsSheet");
  }
  const bind=(id,fn)=>$(id).addEventListener("click",fn);
  bind("playButton",()=>{closeSheet("startSheet");mode="playing";});
  bind("startLevels",showLevels);
  bind("menuButton",()=>{if(mode==="playing"||mode==="won"||mode==="lost"){ $("menuBest").textContent=settings.best.toLocaleString("en-GB");show("menuSheet");}});
  bind("closeMenu",()=>closeSheet("menuSheet"));
  bind("soundButton",()=>{
    settings.sound=!settings.sound;save();
    $("soundLabel").textContent="Sound "+(settings.sound?"On":"Off");
    $("soundButton").querySelector("img").src="../assets/gamebox/kenney/icons/Game Icons/White/2x/"+(settings.sound?"audioOn":"audioOff")+".png";
    tone(640,.1);
  });
  bind("helpButton",()=>show("helpSheet"));
  bind("closeHelp",()=>closeSheet("helpSheet"));
  bind("levelPicker",showLevels);bind("openLevels",showLevels);
  bind("closeLevels",()=>closeSheet("levelsSheet"));
  bind("restartQuick",()=>{if(mode!=="busy"&&!hasOverlay())startLevel(currentLevel);});
  bind("menuRestart",()=>startLevel(currentLevel));
  bind("hintButton",hint);
  bind("resultPrimary",()=>{
    if(mode==="won" && currentLevel===LEVELS.length-1)showLevels();
    else if(mode==="won")startLevel(currentLevel+1);
    else startLevel(currentLevel);
  });
  bind("resultRetry",()=>startLevel(currentLevel));
  bind("resultLevels",showLevels);
  window.addEventListener("keydown",e=>{
    if(e.key==="Escape"){
      if($("helpSheet").classList.contains("show"))show("menuSheet");
      else if($("levelsSheet").classList.contains("show"))closeSheet("levelsSheet");
      else if($("menuSheet").classList.contains("show"))closeSheet("menuSheet");
    }
  });
  startLevel(Math.min(LEVELS.length-1,Math.max(0,Number(settings.last)||0)));
  $("startSheet").classList.add("show");
  $("playButton").textContent=managed?"Start 24-move run":"Play Level "+(currentLevel+1);
  if(managed){$("levelPicker").disabled=true;$("levelPicker").querySelector("small").textContent="EVENT";$("startSheet").querySelector("p").textContent="Make as many matches as you can in 24 moves. Clear every ice tile for a 1,000-point bonus.";}
  document.querySelectorAll(".splashPieces img").forEach((img,i)=>img.src=ART[[0,1,4,5][i]]);
  $("soundLabel").textContent="Sound "+(settings.sound?"On":"Off");
  $("soundButton").querySelector("img").src="../assets/gamebox/kenney/icons/Game Icons/White/2x/"+(settings.sound?"audioOn":"audioOff")+".png";
  for(const artwork of [...ART,...Object.values(powers).flat(),GLASS]){const img=new Image();img.src=artwork;}
  for(const artwork of Object.values(FX_ART)){
    const img=new Image();img.src=artwork;
  }

if(window.ElfDemo)window.ElfDemo.run(async d=>{await d.click("#playButton");await d.wait(180);const pair=findMove(board);if(!pair)throw Error("No match available");await d.say("Tap a sweet to select it.",cellAt(pair[0]));await d.tapAction(cellAt(pair[0]),()=>clickCell(pair[0]));await d.say("Tap the neighbouring sweet to swap them and make a row of three.",cellAt(pair[1]));await d.tapAction(cellAt(pair[1]),()=>clickCell(pair[1]));while(mode==="busy")await d.wait(80);await d.wait(300);await d.say("See how the matching sweets disappear and new ones fall down?");const nextPair=findMove(board);if(nextPair&&mode==="playing"){await d.say("You can also swipe a sweet towards its neighbour.",cellAt(nextPair[0]));await d.gesture(cellAt(nextPair[0]),cellAt(nextPair[0]),cellAt(nextPair[1]),330);while(mode==="busy")await d.wait(80)}await d.say("Make as many matches as you can in 24 moves. Clear all the ice for a 1,000-point bonus.");});
})();