// Local-only filming harness. The game code is unchanged; read-only state is exposed
// in intercepted responses solely to guide real keyboard/mouse input.
const {chromium}=require("playwright");
const fs=require("fs"),path=require("path"),os=require("os"),cp=require("child_process");
const id=process.argv[2];
const catalog={
 "01-cookie":["north-pole-pizzeria","index.html","#boardWrap","#playBtn"],
 "02-jigsaw":["jigsaw","index.html","#puzzleCanvas","#choosePractice"],
 "03-ski":["tiny-ski-run","index.html","#gameCanvas","#startButton"],
 "07-sweets":["snowy-sweets","index.html",".boardShell","#playButton"],
 "08-tower":["workshop-watch","index.html","#gameCanvas","#playButton"],
 "09-runner":["christmas-dash","index.html","#world","#startBtn"],
 "11-cans":["snowball-knockdown","index.html","#game","#playBtn"],
 "17-ice-breaker":["block-breaker","index.html","#gameCanvas","#startGameButton"],
 "18-vacuum":["snow-shoveller","index.html","#world","#startBtn"],
 "21-chimney":["chimney-drop-in","index.html","#world","#primaryButton"],
 "22-presents":["present-stack","index.html","#game","#start"],
 "24-village":["christmas-village-hunt","v4.html","#world","#startBtn"],
};
if(!catalog[id])throw Error("Unknown game "+id);
const [game,entry,selector,startButton]=catalog[id];
const W=540,H=960;
const wait=(page,ms)=>page.waitForTimeout(ms);
const hook={
 "01-cookie":["game.mjs","()=>({order:structuredClone(order),stage,coverage:coverage(order,cookie),toppings:cookie.toppings.length})"],
 "02-jigsaw":["game.js","()=>({pieces:puzzle.pieces.map(({id,x,y,w,h,targetX,targetY,z,locked,anim})=>({id,x,y,w,h,targetX,targetY,z,locked,anim:!!anim})),drag:puzzle.dragging?{id:puzzle.dragging.piece.id,grabX:puzzle.dragging.grabX,grabY:puzzle.dragging.grabY}:null,completed:puzzle.completed})"],
 "03-ski":["game.js","()=>({running,crashing,gameOver,distance,x:player?.x,y:player?.y,bounds:player?boundsAtWorld(scroll+player.y):null,obstacles:obstacles.map(o=>obstaclePosition(o,scroll)),gates:courseGates.map(g=>({x:g.x,worldY:g.worldY})),scroll})"],
 "07-sweets":["game.js","()=>({pair:findMove(board),mode,score})"],
 "08-tower":["game.js","()=>({spots:Array.from({length:42},(_,i)=>({x:32+(i%7)*43,y:100+Math.floor(i/7)*65})).filter(p=>canPlaceTower(p.x,p.y)).sort((a,b)=>distanceToActivePath(a.x,a.y)-distanceToActivePath(b.x,b.y)),towers:towers.length,waveActive,defeated,gameEnded})"],
 "09-runner":["game.js","()=>({status:currentRun.status,run:structuredClone(currentRun)})",true],
 "11-cans":["index.html","()=>({seed,index:s.index,cleared:s.cleared,total:s.cans.length,scale,ox,oy,ready:E.ready(s),keyAim,roundsCleared})",true],
 "17-ice-breaker":["game-christmas-v13.js","()=>({state,balls:balls.map(b=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy,stuck:b.stuck})),paddle:{x:paddle.x,y:paddle.y},bricks:bricks.length})"],
 "21-chimney":["game.js","()=>({mode,x:game.x,distance:game.distance,entities:game.entities.map(e=>({x:e.x,y:e.y,kind:e.kind,type:e.type,depth:e.depth}))})"],
 "22-presents":["game.js","()=>({status:game.status,elapsed:game.elapsed,player:{x:game.player.x,y:game.player.y},incoming:game.incoming,lines:game.lines})"],
 "24-village":["game-v4.js","()=>({mode:state.mode,elapsed:state.elapsed})",true],
};
const out=path.resolve("gameplay-clips");
fs.mkdirSync(out,{recursive:true});
async function film(){
 const browser=await chromium.launch({channel:"chrome",headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--enable-unsafe-swiftshader","--use-gl=angle","--use-angle=swiftshader"]});
 const ctx=await browser.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,reducedMotion:"no-preference"});
 const p=await ctx.newPage(),errs=[];
 p.on("pageerror",e=>errs.push(String(e)));
 // Intercept just one source file to add a read-only diagnostic. Never seed, move,
 // spawn, reset, remove, modify or replace gameplay entities or override simulation.
 if(hook[id]){
   const [file,expression,global]=hook[id];
   await p.route("**/games/"+game+"/"+file+"*",async route=>{
     const response=await route.fetch();let body=await response.text();
     const inject="\nwindow.__filmState="+expression+";\n";
     if(global&&file.endsWith(".html"))body=body.replace(/<\/script>\s*<\/body>/i,inject+"</script></body>");
     else if(global)body+=inject;
     else {const n=body.lastIndexOf("})();");if(n<0)throw Error("No module closure: "+file);body=body.slice(0,n)+inject+body.slice(n)}
     await route.fulfill({response,body});
   });
 }
 const query=new URLSearchParams({elfWorkshop:"1",elfMode:"practice",difficulty:"easy",pieces:"3",picture:"easy-snowman",sound:"off"});
 // Never use tutorial/demo mode, never create or sign in to a player account.
 const url="http://127.0.0.1:8765/games/"+game+"/"+entry+"?"+query;
 await p.goto(url,{waitUntil:"domcontentloaded",timeout:45000});
 await p.locator(startButton).click({timeout:45000});
 await wait(p,250);
 const filmState=()=>p.evaluate(()=>window.__filmState?.()||{});
 const click=async s=>p.locator(s).click({timeout:7000});
 const box=async(s=selector)=>{const b=await p.locator(s).boundingBox();if(!b||b.width<60||b.height<60)throw Error("Invalid game bounds "+JSON.stringify(b));return b;};
 const point=async(x,y,s=selector)=>{let b=await box(s);return {x:b.x+b.width*x,y:b.y+b.height*y};};
 const tap=async(x,y,s=selector)=>{let q=await point(x,y,s);await p.mouse.click(q.x,q.y);};
 const drag=async(x0,y0,x1,y1,ms=600,s=selector)=>{let a=await point(x0,y0,s),b=await point(x1,y1,s);await p.mouse.move(a.x,a.y);await p.mouse.down();for(let i=1;i<=12;i++){await p.mouse.move(a.x+(b.x-a.x)*i/12,a.y+(b.y-a.y)*i/12);await wait(p,ms/12);}await p.mouse.up();};
 const hold=async(key,ms)=>{await p.keyboard.down(key);await wait(p,ms);await p.keyboard.up(key)};
 if(id==="02-jigsaw"){await p.locator("#startPuzzleButton").click({timeout:20000});await wait(p,500);}
 if(id==="01-cookie"){
  const order=(await filmState()).order;
  if(!order)throw Error("No real cookie order");
  await click('[data-ingredient="'+order.shape+'"]');
  await tap(.5,.5,"#pizzaCanvas");await click("#mainBtn");await wait(p,Math.max(100,order.bake*1000-120));await click("#mainBtn");
  await click('[data-ingredient="'+order.frost+'"]');
 }
 if(id==="08-tower"){
  let n=0;
  for(let i=0;i<3;i++){const state=await filmState();if(!state.spots?.length)break;try{await click('[data-tower="snowA"]');const b=state.spots[Math.min(i*3,state.spots.length-1)];await tap(b.x/336,b.y/480);await wait(p,150);n=(await filmState()).towers;}catch(e){break}}
  if(n<1)throw Error("No actual defenders built");
  await click("#startWaveButton");
  await wait(p,1500);
 }
 // Hide only UI that physically overlaps the gameplay canvas. Do not suppress
 // game over or loading overlays: those disqualify a shot.
 await p.addStyleTag({content: id==="24-village"?".hud,.sidehud,.controls,.toast,.objective,.crosshair,.prompt,.desktop-key{visibility:hidden!important}":id==="07-sweets"?"#gameToast,#rewardLayer{visibility:hidden!important}":""});
 const b=await box();
 let crop={x:Math.max(0,Math.ceil(b.x/2)*2),y:Math.max(0,Math.ceil(b.y/2)*2),w:Math.floor(Math.min(b.width,W-b.x)/2)*2-2,h:Math.floor(Math.min(b.height,H-b.y)/2)*2-2};
 if(crop.x+crop.w>W)crop.w=W-crop.x;if(crop.y+crop.h>H)crop.h=H-crop.y;
 if(crop.w<100||crop.h<100)throw Error("Crop too small "+JSON.stringify(crop));
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"elf-film-"));
 const cdp=await ctx.newCDPSession(p);
 let frames=[],active=false,first=null;
 cdp.on("Page.screencastFrame",async e=>{
   try{await cdp.send("Page.screencastFrameAck",{sessionId:e.sessionId});}catch{}
   if(!active)return;
   const ts=e.metadata.timestamp;
   if(first===null)first=ts;
   if(frames.length&&ts-frames[frames.length-1].ts<1/31)return;
   const f=path.join(tmp,String(frames.length).padStart(5,"0")+".jpg");
   fs.writeFileSync(f,Buffer.from(e.data,"base64"));frames.push({f,ts});
 });
 await cdp.send("Page.enable");
 await cdp.send("Page.startScreencast",{format:"jpeg",quality:95,maxWidth:W,maxHeight:H,everyNthFrame:1});
 active=true;
 await wait(p,300);
 let result={};
 try{
 switch(id){
  case "01-cookie":{
    const order=(await filmState()).order;
    // Paint each sweep through the real cookie geometry using actual mouse events.
    for(const y of [.21,.29,.37,.45,.53,.61,.69,.77])await drag(.18,y,.82,y,280,"#pizzaCanvas");
    await click("#mainBtn");
    if(order.sprinkles){await click('[data-ingredient="sprinkles"]');for(const y of [.26,.40,.54,.68,.76])await drag(.24,y,.76,y,270,"#pizzaCanvas");}
    for(const [kind,count] of Object.entries(order.toppings||{})){await click('[data-ingredient="'+kind+'"]');const points=[[.5,.28],[.36,.50],[.64,.50],[.5,.66],[.5,.46],[.37,.35],[.63,.35]];for(let n=0;n<count;n++){const q=points[n%points.length];await tap(q[0],q[1],"#pizzaCanvas");await wait(p,260);}}
    await wait(p,850);result=await filmState();break;
  }
  case "02-jigsaw":{
    const cb=await box("#puzzleCanvas");
    for(let i=0;i<7;i++){
      const s=await filmState();if(!s.pieces||s.completed)break;
      const q=s.pieces.filter(q=>!q.locked&&!q.anim).sort((a,b)=>b.z-a.z)[0];if(!q)break;
      await p.mouse.move(cb.x+q.x+q.w*.5,cb.y+q.y+q.h*.5);await p.mouse.down();
      let d=(await filmState()).drag;
      if(!d){await p.mouse.up();continue;}
      let actual=s.pieces.find(x=>x.id===d.id);
      for(let k=1;k<=18;k++){let v=k/18;await p.mouse.move(cb.x+actual.x+d.grabX+(actual.targetX-actual.x)*v,cb.y+actual.y+d.grabY+(actual.targetY-actual.y)*v);await wait(p,27);}
      await p.mouse.up();await wait(p,220);
    }
    await wait(p,350);result=await filmState();break;
  }
  case "03-ski":{
    // Follow naturally generated piste; steer using actual key controls.
    for(let i=0;i<55;i++){let s=await filmState();if(s.crashing||s.gameOver||!s.running)break;
      let target=180;const bd=s.bounds;if(bd){const l=bd.left??bd.l??55,r=bd.right??bd.r??305;target=(l+r)/2;}
      const obstacles=(s.obstacles||[]).filter(q=>q&&q.y>s.y+5&&q.y<s.y+110&&Math.abs(q.x-s.x)<42);
      if(obstacles.length)target=s.x<180?230:130;
      if(Math.abs(target-s.x)>12)await hold(target>s.x?"ArrowRight":"ArrowLeft",105);else await wait(p,105);
    }
    result=await filmState();break;
  }
  case "07-sweets":{
    for(let i=0;i<6;i++){let s=await filmState();if(!s.pair||s.mode!=="playing"){await wait(p,300);continue;}await p.locator("#board").locator(":scope > *").nth(s.pair[0]).click();await wait(p,160);await p.locator("#board").locator(":scope > *").nth(s.pair[1]).click();await wait(p,850);for(let k=0;k<20&&(await filmState()).mode==="busy";k++)await wait(p,120);}
    result=await filmState();break;
  }
  case "08-tower":await wait(p,9500);result=await filmState();break;
  case "09-runner":{
    for(let i=0;i<45;i++){let s=await filmState();if(s.status!=="running")break;let r=s.run;
      // Real input only: respond to upcoming objects in the current lane.
      const q=(r.objects||[]).filter(q=>q.lane===r.lane&&q.z!==undefined).sort((a,b)=>b.z-a.z)[0];
      if(i%8===0&&i>0)await p.keyboard.press("Space");
      if(i%13===0&&i>0)await p.keyboard.press(r.lane===2?"ArrowLeft":r.lane===0?"ArrowRight":Math.random()<.5?"ArrowLeft":"ArrowRight");
      await wait(p,155);
    }result=await filmState();break;
  }
  case "11-cans":{
    const s=await filmState();if(!s.ready)throw Error("Catapult not ready");
    // Find a viable real shot in an independent copy of this procedural round.
    const best=await p.evaluate(({seed,index})=>{let E=window.Knockdown,best=null;for(let x=12;x<=24;x+=2)for(let y=-22;y<=-6;y+=2){if(Math.hypot(x,y)>25)continue;let r=E.makeRound(index,seed);E.launch(r,{x,y});for(let j=0;j<210&&!r.finished;j++)E.step(r);if(!best||r.cleared>best.n)best={x,y,n:r.cleared,total:r.cans.length};if(best.n===best.total)return best;}return best;},s);
    if(!best||best.n<1)throw Error("No successful trajectory");
    // Aim with real keyboard controls; the simulation on the page is never altered.
    let aim=s.keyAim;for(let i=0;i<40;i++){let a=(await filmState()).keyAim;if(Math.abs(a.x-best.x)<.7&&Math.abs(a.y-best.y)<.7)break;await p.keyboard.press(Math.abs(a.x-best.x)>Math.abs(a.y-best.y)?a.x<best.x?"ArrowRight":"ArrowLeft":a.y<best.y?"ArrowDown":"ArrowUp");}
    await p.keyboard.press("Space");await wait(p,3500);result=await filmState();result.expected=best;break;
  }
  case "17-ice-breaker":{
    await p.keyboard.press("Space");
    for(let i=0;i<90;i++){let s=await filmState();const q=(s.balls||[]).find(b=>!b.stuck&&b.vy>0);if(q){let tx=q.x;let dx=tx-s.paddle.x;if(Math.abs(dx)>9)await hold(dx>0?"ArrowRight":"ArrowLeft",Math.min(90,Math.abs(dx)*2));else await wait(p,90);}else{if((s.balls||[]).some(b=>b.stuck))await p.keyboard.press("Space");await wait(p,90);}}
    result=await filmState();break;
  }
  case "18-vacuum":{
    await hold("ArrowUp",2000);await hold("ArrowRight",1600);await hold("ArrowDown",1800);await hold("ArrowLeft",1400);await hold("ArrowUp",1500);result={motion:"walk and vacuum"};break;
  }
  case "21-chimney":{
    for(let i=0;i<45;i++){const s=await filmState();if(s.mode!=="play")break;const target=180+Math.sin(i*.25)*45;const dx=target-s.x;if(Math.abs(dx)>10)await hold(dx>0?"ArrowRight":"ArrowLeft",100);else await wait(p,100);}result=await filmState();break;
  }
  case "22-presents":{
    for(let i=0;i<10;i++){const s=await filmState();if(s.status!=="playing")break;await hold(i%4<2?"ArrowRight":"ArrowLeft",400);if(i%2===0)await p.keyboard.press("Space");await wait(p,260);}result=await filmState();break;
  }
  case "24-village":{
    await hold("KeyW",2100);await p.keyboard.press("Space");await hold("KeyW",1800);await hold("KeyD",900);await hold("KeyW",1800);await p.keyboard.press("Space");await hold("KeyA",950);result=await filmState();break;
  }
 }
 }finally{active=false;await cdp.send("Page.stopScreencast").catch(()=>{});}
 await browser.close();
 if(frames.length<20)throw Error("Too few actual moving frames: "+frames.length+" errors "+errs.join(";"));
 // Keep natural timing, not accelerated screenshots. Cap the last duration so
 // pauses in transport do not create a long fake hold.
 const elapsed=frames.at(-1).ts-frames[0].ts;
 if(elapsed<2.5)throw Error("Recording too short: "+elapsed);
 const files=frames.map((f,i)=>"file '"+f.f+"'\nduration "+Math.max(.025,Math.min(.5,(frames[i+1]?.ts||f.ts+.04)-f.ts))+"\n").join("")+"file '"+frames.at(-1).f+"'\n";
 fs.writeFileSync(path.join(tmp,"frames.txt"),files);
 const target=path.join(out,id+".mp4");
 cp.execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-y","-f","concat","-safe","0","-i",path.join(tmp,"frames.txt"),"-vf","crop="+crop.w+":"+crop.h+":"+crop.x+":"+crop.y+",scale=ceil(iw*720/ih/2)*2:720:flags=lanczos,fps=30,setsar=1","-an","-c:v","libx264","-preset","fast","-crf","19","-pix_fmt","yuv420p","-movflags","+faststart",target],{stdio:"inherit"});
 // Preserve the first/middle/last actual frames for visual review.
 cp.execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-y","-i",target,"-vf","fps=1/2,scale=240:-2,tile=6x1","-frames:v","1",path.join(out,id+"-contact.jpg")]);
 fs.writeFileSync(path.join(out,id+".json"),JSON.stringify({game,id,elapsed,frames:frames.length,crop,source:url,errors:errs,result},null,2));
 console.log(JSON.stringify({id,elapsed,frames:frames.length,bytes:fs.statSync(target).size,result,errors:errs}));
}
film().catch(e=>{console.error(e);process.exitCode=1});
