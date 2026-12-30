(() => {
  "use strict";

  const { Grid, PixelStage, PAL, mix, hash2 } = window.GBPixel || {};
  if (!Grid || !PixelStage || !PAL) {
    document.body.innerHTML = "<p style='padding:24px;font:16px sans-serif;color:white'>The GameBox pixel renderer did not load. Return to GameBox and try again.</p>";
    throw new Error("GameBox pixel renderer is required by Letter Sort.");
  }

  const $ = (id) => document.getElementById(id);
  const WORLD_W = 160;
  const WORLD_H = 156;
  const LEVEL_LENGTH = 6;
  const BEST_KEY = "gamebox.santaLetterSort.record.v2";
  const RECIPIENTS = [
    "MILO", "ELSIE", "THEO", "LUNA", "OLIVER", "RUBY", "JACK", "MAPLE",
    "IVY", "NOAH", "POPPY", "FINN", "ARLO", "MABEL", "ELLA", "KIT",
  ];
  const STREETS = ["MEADOW", "WILLOW", "MAPLE", "FROSTY", "OAK"];
  const ZONES = [
    { id: "toy-town", name: "TOY TOWN", code: "TT", color: "#bd3744", icon: "TOYS", ink: "#fff8e9" },
    { id: "pine-woods", name: "PINE WOODS", code: "PW", color: "#267647", icon: "PINES", ink: "#fff8e9" },
    { id: "ice-bay", name: "ICE BAY", code: "IB", color: "#317a98", icon: "ICE", ink: "#fff8e9" },
    { id: "sugar-ridge", name: "SUGAR RIDGE", code: "SR", color: "#ecc85d", icon: "SWEET", ink: "#263324" },
    { id: "star-harbour", name: "STAR HARBOUR", code: "SH", color: "#7653a4", icon: "STAR", ink: "#fff8e9" },
    { id: "holly-hill", name: "HOLLY HILL", code: "HH", color: "#a44b26", icon: "HOLLY", ink: "#fff8e9" },
  ];

  const C = {
    ink: PAL.ink,
    paper: PAL.paper,
    gold: PAL.gold,
    teal: PAL.teal,
    rose: PAL.rose,
    wall: "#714b3c",
    wallLight: "#9b6750",
    wallDark: "#4b332d",
    timber: "#70432d",
    timberLight: "#a56c3c",
    timberDark: "#39291f",
    snow: "#eaf7f5",
    ice: "#a8dfeb",
    sky: "#426f86",
    pine: "#123b29",
    pineLight: "#276040",
    pineShade: "#0a291d",
    red: "#d83f45",
    redLight: "#f16668",
    skin: "#efc496",
    beard: "#ece6d5",
  };

  const ui = {
    home: $("homeScreen"),
    game: $("gameScreen"),
    over: $("overScreen"),
    pauseOverlay: $("pauseOverlay"),
    best: $("bestScore"),
    score: $("scoreLabel"),
    shift: $("shiftLabel"),
    stamps: $("stampRow"),
    combo: $("comboLabel"),
    progress: $("progressBar"),
    progressLabel: $("progressLabel"),
    timer: $("timerFill"),
    timerLabel: $("timerLabel"),
    serial: $("letterSerial"),
    postmark: $("postmark"),
    destination: $("destinationLabel"),
    recipient: $("recipientLabel"),
    address: $("addressLabel"),
    routeCount: $("routeCount"),
    sacks: $("sackGrid"),
    feedback: $("feedback"),
    finalScore: $("finalScore"),
    deepestShift: $("deepestShift"),
    resultCopy: $("resultCopy"),
  };

  const state = {
    screen: "home",
    level: 1,
    progress: 0,
    score: 0,
    streak: 0,
    stamps: 3,
    turn: 0,
    letter: null,
    startedAt: 0,
    duration: 0,
    pausedAt: 0,
    best: { score: 0, level: 1 },
    feedbackTimeout: 0,
  };

  function activeZones(level) {
    return ZONES.slice(0, Math.min(ZONES.length, 4 + Math.floor((level - 1) / 2)));
  }

  function roundDuration(level) {
    return Math.max(1400, 5200 - (level - 1) * 320);
  }

  function numberLabel(value) {
    return String(value).padStart(5, "0");
  }

  function makeLetter(level) {
    const routes = activeZones(level);
    const zone = routes[Math.floor(Math.random() * routes.length)];
    const recipient = RECIPIENTS[Math.floor(Math.random() * RECIPIENTS.length)];
    const street = STREETS[Math.floor(Math.random() * STREETS.length)];
    const streetNumber = Math.ceil(Math.random() * 98);
    return {
      zone,
      recipient,
      address: `${streetNumber} ${street} LANE · ELFINGTON`,
    };
  }

  function loadRecord() {
    try {
      const stored = JSON.parse(localStorage.getItem(BEST_KEY) || "null");
      if (stored && Number.isFinite(stored.score) && Number.isFinite(stored.level)) {
        state.best = {
          score: Math.max(0, stored.score),
          level: Math.max(1, stored.level),
        };
      }
    } catch {
      ui.feedback.textContent = "LOCAL SCORE SAVING IS UNAVAILABLE";
      ui.feedback.classList.add("bad");
    }
    ui.best.textContent = numberLabel((window.elfArcadeDisplayPoints?.(state.best.score)??(state.best.score)));
  }

  function saveRecord() {
    const next = {
      score: Math.max(state.best.score, state.score),
      level: Math.max(state.best.level, state.level),
    };
    if (next.score === state.best.score && next.level === state.best.level) return;
    state.best = next;
    ui.best.textContent = numberLabel((window.elfArcadeDisplayPoints?.(next.score)??(next.score)));
    try {
      localStorage.setItem(BEST_KEY, JSON.stringify(next));
    } catch {
      ui.feedback.textContent = "LOCAL SCORE SAVING IS UNAVAILABLE";
      ui.feedback.classList.add("bad");
    }
  }

  function playHaptic(pattern) {
    if (typeof navigator.vibrate !== "function") return;
    navigator.vibrate(pattern);
  }

  function buildWorld() {
    const g = new Grid(WORLD_W, WORLD_H);
    g.rect(0, 0, WORLD_W, 135, (x, y) => {
      if (y < 8) return C.wallDark;
      const grain = hash2(x, y, 91);
      return grain > 0.9 ? mix(C.wall, C.wallLight, 0.42) : mix(C.wallDark, C.wall, 0.72);
    });

    for (let y = 14; y < 105; y += 15) {
      g.hline(0, WORLD_W - 1, y, C.wallDark);
      for (let x = (y % 30 === 14 ? 12 : 46); x < WORLD_W; x += 45) {
        g.vline(x, y + 1, y + 13, C.wallLight);
      }
      for (let x = 4; x < WORLD_W; x += 13) {
        if (hash2(x, y, 14) > 0.65) g.set(x, y + 4, C.wallLight);
      }
    }

    // Frosted window and the pine line beyond it.
    g.rect(99, 18, 50, 50, C.timberDark);
    g.rect(102, 21, 44, 44, C.ice);
    g.rect(104, 23, 40, 39, C.sky);
    g.rect(104, 47, 40, 15, C.snow);
    g.rect(107, 42, 8, 8, "#d3e8e3");
    g.rect(120, 37, 7, 12, "#d3e8e3");
    g.rect(133, 44, 8, 6, "#d3e8e3");
    g.rect(110, 32, 3, 3, "#f7eed9");
    g.rect(126, 28, 3, 3, "#f7eed9");
    g.rect(138, 34, 3, 3, "#f7eed9");
    drawPine(g, 108, 31, 17);
    drawPine(g, 131, 29, 21);
    g.rect(97, 16, 4, 55, C.timberLight);
    g.rect(147, 16, 4, 55, C.timberLight);
    g.rect(97, 15, 54, 4, C.timberLight);
    g.rect(97, 68, 54, 4, C.timberLight);
    g.rect(122, 20, 3, 44, C.timberDark);
    g.rect(102, 42, 44, 3, C.timberDark);

    // Wall-mounted parcel shelving.
    g.rect(6,25,87,2,C.timberDark);g.rect(6,23,87,2,C.timberLight);
    g.rect(7, 45, 75, 3, C.timberDark);
    g.rect(7, 43, 75, 2, C.timberLight);
    g.rect(83, 50, 67, 3, C.timberDark);
    g.rect(83, 48, 67, 2, C.timberLight);
    drawGift(g, 17, 31, 13, 12, C.red);
    drawGift(g, 36, 32, 11, 11, C.teal);
    drawGift(g, 53, 31, 17, 12, C.gold);
    drawSackOnWorld(g, 91, 37, C.rose, "#f99a82");
    drawSackOnWorld(g, 117, 38, C.teal, C.ice);

    // The sorting table and timber mail bins.
    g.rect(8, 104, 144, 7, C.timberDark);
    g.rect(10, 102, 140, 5, C.timberLight);
    g.rect(15, 111, 6, 28, C.timberDark);
    g.rect(139, 111, 6, 28, C.timberDark);
    g.rect(19, 114, 122, 3, "#9f663c");
    g.rect(24, 118, 30, 20, "#705034");
    g.rect(56, 118, 30, 20, "#79563a");
    g.rect(88, 118, 30, 20, "#694b34");
    g.rect(120, 118, 16, 20, "#79563a");
    g.hline(25, 53, 121, C.timberLight);
    g.hline(57, 85, 121, C.timberLight);
    g.hline(89, 117, 121, C.timberLight);
    g.hline(121, 135, 121, C.timberLight);

    // Snow at the sill and floor-level gift parcels.
    g.rect(0, 139, WORLD_W, 17, "#d4e9dc");
    g.hline(0, WORLD_W - 1, 139, C.snow);
    for (let x = 3; x < WORLD_W; x += 11) {
      if (hash2(x, 145, 50) > 0.45) g.rect(x, 143 + (x % 3), 3, 2, C.snow);
    }
    drawGift(g, 17, 142, 13, 10, C.red);
    drawGift(g, 33, 144, 10, 8, C.gold);
    drawPine(g, 134, 127, 26);

    return g.toCanvas();
  }

  function drawPine(g, x, y, height) {
    const rows = Math.max(3, Math.floor(height / 4));
    const center = x + Math.floor(height / 5);
    g.rect(center - 1, y + height - 5, 4, 7, C.timberDark);
    for (let row = 0; row < rows; row++) {
      const width = 3 + row * 2;
      const left = center - Math.floor(width / 2);
      const top = y + row * 3;
      g.rect(left, top, width, 4, row % 2 ? C.pine : C.pineLight);
      g.vline(left, top + 1, top + 3, C.pineShade);
      if (width > 5) g.set(left + width - 2, top + 1, "#398154");
    }
    g.hline(center - 2, center + 2, y + height + 1, "#edf8e9");
  }

  function drawGift(g, x, y, width, height, color) {
    g.rect(x + 1, y + 2, width, height, C.timberDark);
    g.rect(x, y, width, height - 2, color);
    g.rect(x + Math.floor(width / 2) - 1,y,3,height - 2,C.cream);
    g.rect(x+2,y+3,4,4,C.paper);
  }

  function drawSackOnWorld(g, x, y, color, highlight) {
    g.rect(x + 2, y + 3, 13, 16, C.timberDark);
    g.rect(x + 4, y + 4, 11, 14, color);
    g.rect(x + 2, y + 7, 3, 7, color);
    g.rect(x + 5, y + 2, 8, 3, highlight);
    g.rect(x + 7, y, 4, 3, C.gold);
    g.vline(x + 5, y + 7, y + 15, highlight);
    g.hline(x + 6, x + 12, y + 17, C.timberDark);
  }

  function makeSanta() {
    const g=new Grid(25,35);
    g.rect(7,0,12,3,C.teal);g.rect(5,3,16,4,C.teal);g.rect(4,6,18,3,C.ice);
    g.rect(7,9,14,10,C.skin);g.rect(7,9,3,9,C.timberDark);g.set(10,12,C.ink);g.set(17,12,C.ink);
    g.rect(12,15,4,1,C.timberDark);
    g.rect(5,19,18,12,C.teal);g.rect(3,21,4,9,C.ice);g.rect(21,21,4,9,C.teal);
    g.rect(8,30,5,5,C.ink);g.rect(16,30,5,5,C.ink);g.rect(11,21,4,3,C.gold);g.set(12,25,C.cream);return g.toCanvas();
  }

  function makeEnvelope(stampColor) {
    const g = new Grid(21, 15);
    g.rect(1, 1, 19, 13, C.timberDark);
    g.rect(2, 0, 17, 12, C.paper);
    g.rect(2, 11, 17, 2, "#d7c7a8");
    g.line(2, 1, 10, 8, "#d6c6a7");
    g.line(18, 1, 10, 8, "#d6c6a7");
    g.rect(14, 2, 3, 3, stampColor);
    g.set(15, 3, C.gold);
    g.hline(4, 9, 10, "#ad9470");
    g.hline(4, 12, 12, "#ad9470");
    return g.toCanvas();
  }

  function createCanvasAssets() {
    return {
      room: buildWorld(),
      santa: makeSanta(),
    };
  }

  const assets = createCanvasAssets();
  const canvas = $("world");
  const stageWrap = $("stageWrap");
  const stage = new PixelStage(canvas, WORLD_W, WORLD_H, stageWrap);
  const ctx = stage.ctx;
  const zoneSprites = new Map();
  let animationFrame = 0;
  let timerFrame = 0;
  let lastFrame = 0;

  function drawWorld(now) {
    if (!lastFrame || now - lastFrame > 95) {
      lastFrame = now;
      const bob = Math.round(Math.sin(now / 270) * 2);
      ctx.clearRect(0, 0, WORLD_W, WORLD_H);
      ctx.drawImage(assets.room, 0, 0);
      ctx.drawImage(assets.santa, 32, 67 + bob);
      const stampColor = state.letter ? state.letter.zone.color : C.gold;
      if (!zoneSprites.has(stampColor)) {
        zoneSprites.set(stampColor, makeEnvelope(stampColor));
      }
      ctx.drawImage(zoneSprites.get(stampColor), 68, 76 + bob);
    }
    animationFrame = requestAnimationFrame(drawWorld);
  }

  function renderStamps() {
    ui.stamps.innerHTML = Array.from({ length: 3 }, (_, i) =>
      `<span class="stamp${i >= state.stamps ? " lost" : ""}" aria-hidden="true"></span>`,
    ).join("");
    ui.stamps.setAttribute("aria-label", `${state.stamps} of 3 stamps remaining`);
  }

  function renderProgress() {
    ui.progress.innerHTML = Array.from({ length: LEVEL_LENGTH }, (_, i) =>
      `<span class="progress-segment${i < state.progress ? " filled" : ""}" aria-hidden="true"></span>`,
    ).join("");
    ui.progress.setAttribute("aria-valuenow", String(state.progress));
    ui.progressLabel.textContent = `${String(state.progress).padStart(2, "0")} / 06`;
  }

  function renderSacks() {
    const routes = activeZones(state.level);
    ui.routeCount.textContent = `${routes.length} ACTIVE ROUTES`;
    if (ui.sacks.dataset.count === String(routes.length)) return;
    ui.sacks.dataset.count = String(routes.length);
    ui.sacks.innerHTML = routes.map((zone, index) => `
      <button
        class="sack-button"
        type="button"
        data-zone="${zone.id}"
        aria-label="Sort to ${zone.name}. Keyboard shortcut ${index + 1}."
        style="--sack-color:${zone.color};--route-ink:${zone.ink}"
      >
        <span class="route-code" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${({TT:"M6 24h16v16H6z M26 24h16v16H26z M16 6h16v16H16z M12 30h4 M14 28v4 M32 29l5 6 M37 29l-5 6 M21 13h6",PW:"M24 4 9 25h8L6 37h36L31 25h8z M24 37v8",IB:"M24 4v40 M7 14l34 20 M7 34l34-20 M18 8l6 6 6-6 M18 40l6-6 6 6",SR:"M13 19Q13 12 24 12Q35 12 35 19V29Q35 36 24 36Q13 36 13 29Z M13 19 4 12v24l9-7 M35 19l9-7v24l-9-7 M18 20l12 9 M18 27l12-9",SH:"m24 4 6 13 14 2-10 10 2 15-12-7-12 7 2-15L4 19l14-2z",HH:"M24 27C7 29 4 16 6 8c8 7 18 3 18 19z M24 27C41 29 44 16 42 8c-8 7-18 3-18 19z M24 27v9"})[zone.code]}"/><circle cx="24" cy="39" r="3" fill="currentColor" stroke="none" opacity="${zone.code==="HH"?1:0}"/></svg></span>
        <span class="route-name">${zone.name}</span>
        <span class="route-hint">${zone.code}</span>
      </button>
    `).join("");
  }

  function renderLetter() {
    if (!state.letter) return;
    ui.serial.textContent = `ELFINGTON · ${String(state.turn).padStart(3, "0")}`;
    ui.postmark.textContent = state.letter.zone.code;
    ui.postmark.style.color = state.letter.zone.color;
    ui.postmark.style.borderColor = state.letter.zone.color;
    ui.destination.textContent = state.letter.zone.name;
    ui.recipient.textContent = `ATTN: ${state.letter.recipient}`;
    ui.address.textContent = state.letter.address.replace(/NORTH POLE/gi,'ELFINGTON').replace(/MISTLETOE/gi,'MEADOW').replace(/CANDY CANE/gi,'WILLOW').replace(/TINSEL/gi,'MAPLE').replace(/JINGLE/gi,'OAK');
  }

  function renderStats() {
    ui.score.textContent = numberLabel((window.elfArcadeDisplayPoints?.(state.score)??(state.score)));
    ui.shift.textContent = `SHIFT ${String(state.level).padStart(2, "0")}`;
    ui.combo.textContent = String(state.streak);
    renderStamps();
    renderProgress();
    renderSacks();
    renderLetter();
  }

  function setFeedback(message, isBad = false) {
    window.clearTimeout(state.feedbackTimeout);
    ui.feedback.textContent = message;
    ui.feedback.classList.toggle("bad", isBad);
    state.feedbackTimeout = window.setTimeout(() => {
      ui.feedback.textContent = "";
      ui.feedback.classList.remove("bad");
    }, 820);
  }

  function showScreen(screen) {
    state.screen = screen;
    document.body.classList.toggle("sorting", screen === "game" || screen === "paused");
    ui.home.hidden = screen !== "home";
    ui.game.hidden = screen !== "game" && screen !== "paused";
    ui.over.hidden = screen !== "over";
    ui.pauseOverlay.hidden = screen !== "paused";
    if (screen === "game") $("pauseButton").focus({ preventScroll: true });
    if (screen === "home") $("startButton").focus({ preventScroll: true });
    if (screen === "over") $("againButton").focus({ preventScroll: true });
  }


  let pending=null,seq=0,deadline=0,initialized=false;
  function requestUUID(){if(globalThis.crypto?.randomUUID)return crypto.randomUUID();const bytes=crypto.getRandomValues(new Uint8Array(16));bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;const h=Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20);}
  const post=(m)=>parent.postMessage(m,'*');
  function setBusy(b){ui.sacks.querySelectorAll('button').forEach(x=>x.disabled=b);$('startButton').disabled=b;}
  function sendAction(action){
    if(pending||!initialized)return;
    pending={type:'elf-arcade-action',action,requestKey:requestUUID()};
    setBusy(true);post(pending);
  }
  let letterCueContext=null;
  function letterCue(bad){if(window.ElfArcadeSound?.enabled('sfx')===false)return;if(window.ElfRaceAudio?.enabled===true){window.ElfRaceAudio.cue(bad?'bad':'good');return;}try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;letterCueContext ||= new C();if(letterCueContext.state==='suspended')void letterCueContext.resume().catch(()=>{});(bad?[205,145]:[660,880]).forEach((hz,i)=>{const t=letterCueContext.currentTime+i*.07,o=letterCueContext.createOscillator(),g=letterCueContext.createGain();o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.045,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.11);o.connect(g).connect(letterCueContext.destination);o.start(t);o.stop(t+.12);});}catch{}}
  function applyState(s,serverNow,result,acknowledged=false){
    if(!s||typeof s!=='object')return;
    state.level=s.level;state.progress=s.progress;state.score=s.score;state.streak=s.streak;
    state.stamps=s.stamps;state.turn=s.turn;state.duration=s.duration_ms;
    state.letter=s.letter?{zone:ZONES.find(z=>z.id===s.letter.zone),recipient:s.letter.recipient,address:s.letter.address}:null;
    if(s.phase==='ready'){showScreen('home');return;}
    renderStats();setBusy(!!pending);
    if(s.phase==='done'){if(acknowledged)letterCue(true);
      ui.finalScore.textContent=numberLabel((window.elfArcadeDisplayPoints?.(state.score)??(state.score)));
      ui.deepestShift.textContent=String(state.level).padStart(2,'0');
      ui.resultCopy.textContent=numberLabel((window.elfArcadeDisplayPoints?.(state.score)??(state.score)))+' points · '+s.correct+' letters delivered';
      showScreen('over');return;
    }
    if(state.screen!=='game')showScreen('game');
    const now=Date.parse(serverNow||'');
    deadline=performance.now()+Math.max(0,s.issued_ms+s.duration_ms+350-(Number.isFinite(now)?now:Date.now()));
    ui.timer.style.width='100%';
    if(s.notice){
      const bad=s.notice.includes('LOST');setFeedback(window.elfArcadePointsActive?.()?s.notice.replace(/\+\s*\d+\s*(?:POINTS?|PTS)?/gi,'').trim():s.notice,bad);if(acknowledged)letterCue(bad);
    }
    if(result&&result.personal_best!=null)ui.best.textContent=numberLabel(result.personal_best);
  }
  function updateTimer(now){window.ElfArcadeSound?.musicUpdate({active:initialized&&state.screen==='game'&&!eaHelpPaused,threat:Math.min(1,Math.max(0,1-(deadline-now)/Math.max(1,state.duration||1)))});
    if(!eaHelpPaused&&state.screen==='game'&&state.duration>0){
      const remaining=Math.max(0,deadline-now),ratio=Math.min(1,remaining/state.duration);
      ui.timer.style.width=Math.max(0,ratio*100)+'%';
      ui.timer.classList.toggle('danger',ratio<.28);
      ui.timerLabel.textContent=ratio<.28?'HURRY':'NEXT LETTER';
      if(!remaining&&!pending)sendAction({type:'timeout'});
    }
    timerFrame=requestAnimationFrame(updateTimer);
  }
  function sort(zone){if(state.screen==='game'&&!pending)sendAction({type:'sort',zone});}
  window.addEventListener('message',e=>{
    if(e.source!==parent||!e.data||typeof e.data!=='object')return;
    const d=e.data;
    if(d.type==='elf-arcade-init'&&d.game==='santa-letter-sort'&&(d.state||d.challenge)){
      initialized=true;seq=Number(d.seq)||0;applyState(d.state||d.challenge,d.server_now);setBusy(false);
    }else if(d.type==='elf-arcade-state'&&pending&&d.requestKey===pending.requestKey&&d.receipt&&d.receipt.seq>=seq){
      const r=d.receipt;
      if(r.ack_seq==null&&r.status==='active')return;
      seq=r.seq;pending=null;
      if(['expired','abandoned','lost','invalid'].includes(r.status)){ui.resultCopy.textContent='This run is no longer active. Return to the Arcade.';ui.finalScore.textContent='—';ui.deepestShift.textContent=String(state.level).padStart(2,'0');showScreen('over');setBusy(true);return;}
      applyState(r.state,r.server_now,r.result,true);setBusy(false);
    }else if(d.type==='elf-arcade-action-error'&&pending&&d.requestKey===pending.requestKey){
      clearTimeout(state.feedbackTimeout);
      ui.feedback.textContent='';const retry=document.createElement('button');retry.type='button';
      retry.className='primary-button';retry.textContent='Retry connection';retry.addEventListener('click',()=>{retry.disabled=true;post(pending);});ui.feedback.append(retry);
    }
  });
  $('startButton').addEventListener('click',()=>sendAction({type:'begin'}));
  ui.sacks.addEventListener('click',e=>{const b=e.target.closest('[data-zone]');if(b)sort(b.dataset.zone);});
  document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!/^[1-6]$/.test(e.key))return;const b=ui.sacks.querySelectorAll('[data-zone]')[Number(e.key)-1];if(b)sort(b.dataset.zone);});
  renderStats();setBusy(true);animationFrame=requestAnimationFrame(drawWorld);timerFrame=requestAnimationFrame(updateTimer);
  window.addEventListener('pagehide',e=>{if(e.persisted)return;cancelAnimationFrame(animationFrame);cancelAnimationFrame(timerFrame);stage.destroy();});
  post({type:'elf-arcade-ready'});

/* Authoritative ranked guide pause: freeze visual timer and accept server elapsed on resume. */
var eaHelpPaused=false;window.elfArcadeActionAudioEnabled=()=>!!(initialized&&state.screen==='game'&&!eaHelpPaused&&(window.ElfArcadeSound?.enabled('sfx')??(window.ElfRaceAudio?.enabled!==false)));
window.elfArcadeHelpPause=(on,receipt)=>{if(on){if(pending||!initialized)return false;eaHelpPaused=true;setBusy(true);return true;}if(eaHelpPaused){if(receipt?.state){seq=Number(receipt.seq)||seq;applyState(receipt.state,receipt.server_now,null);}eaHelpPaused=false;setBusy(false);}return true;};
})();
