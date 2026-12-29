// Actual Chromium AudioNodes and MediaRecorder, full eight-bar loops plus
// Garden threat ramp. No native game simulation or altered music source.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http');
const source=fs.readFileSync(process.env.ARCADE_MUSIC_SOURCE||'games/shared/arcade-music-engine.js');
const server=http.createServer((req,res)=>{res.setHeader('Content-Type',req.url.endsWith('.js')?'text/javascript':'text/html');if(req.url.endsWith('.js'))return res.end(source);res.end('<button id="start">Start</button><script src="/engine.js"></script><script>let context,bus,music,active=false,threat=0;start.onclick=()=>{context=new AudioContext();bus=context.createGain();bus.gain.value=.22;bus.connect(context.destination);music=ElfArcadeMusic.create(location.search.slice(1),context,bus);context.resume();active=true};function frame(){music?.update({active,threat});requestAnimationFrame(frame)}frame()</script>')});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox']}: {})});try{
 for(const [id,bpm] of [['santa-letter-sort',122],['chimney-drop-in',146],['santa-invaders',86]]){
  const ctx=await b.newContext(),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));await ctx.addInitScript(()=>{
   let rec,parts=[];const events=[];let contextCount=0;
   const connect=AudioNode.prototype.connect;AudioNode.prototype.connect=function(dest,...args){const r=connect.call(this,dest,...args);if(dest===this.context.destination&&this.context instanceof AudioContext&&!rec){const stream=this.context.createMediaStreamDestination();connect.call(this,stream);rec=new MediaRecorder(stream.stream,{mimeType:'audio/webm;codecs=opus'});rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};rec.start(100);contextCount++;}return r;};
   const osc=OscillatorNode.prototype.start,buf=AudioBufferSourceNode.prototype.start;
   OscillatorNode.prototype.start=function(t,...a){events.push({kind:'osc',type:this.type,f:this.frequency.value,t});return osc.call(this,t,...a)};
   AudioBufferSourceNode.prototype.start=function(t,...a){events.push({kind:'drum',len:this.buffer?.duration,t});return buf.call(this,t,...a)};
   window.qa={events,get contextCount(){return contextCount},async capture(){await new Promise(r=>{rec.onstop=r;rec.stop()});return Array.from(new Uint8Array(await new Blob(parts,{type:'audio/webm'}).arrayBuffer()));}};
  });
  await p.goto('http://127.0.0.1:'+server.address().port+'/?'+id);await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>qa.contextCount),0);await p.click('#start');await p.waitForTimeout(1300);const first=await p.evaluate(()=>qa.events);assert(first.some(e=>e.kind==='osc'&&e.type==='custom'));assert(first.some(e=>e.kind==='drum'&&Math.abs(e.len-.18)<.002));assert(first.some(e=>e.kind==='drum'&&Math.abs(e.len-.15)<.002));
  if(id!=='santa-invaders'){
   const duration=32*60/bpm;await p.waitForTimeout((2*duration+1.2)*1000-1300);const e=await p.evaluate(()=>qa.events);const t0=e[0].t,t1=t0+duration,t2=t1+duration;
   // The first downbeat has no prior phrase's echo tail; compare settled
   // second and third downbeats instead, preserving exact timing tolerance.
   const sig=t=>e.filter(x=>Math.abs(x.t-t)<.004).map(x=>x.kind==='osc'?'f'+Math.round(x.f):'d'+Math.round(x.len*1000)).sort();
   assert.deepEqual(sig(t2),sig(t1),id+' complete settled phrase does not repeat at exact next bar');assert(sig(t1).length>=3);console.log('PASS complete repeated 8-bar phrase',id,JSON.stringify({seconds:duration,first:sig(t1),repeat:sig(t2),events:e.length}));
  }else{
   await p.waitForTimeout(1600);const low=await p.evaluate(()=>qa.events.filter(x=>x.kind==='drum'&&Math.abs(x.len-.055)<.002).map(x=>x.t));await p.evaluate(()=>threat=1);await p.waitForTimeout(3400);const high=await p.evaluate(()=>qa.events.filter(x=>x.kind==='drum'&&Math.abs(x.len-.055)<.002).map(x=>x.t));const delta=xs=>Math.min(...xs.slice(1).map((x,i)=>x-xs[i]).filter(x=>x>.06));assert(Math.abs(delta(low)-30/86)<.025);assert(Math.abs(delta(high.slice(-6))-30/154)<.025);console.log('PASS Garden actual hat tempo',delta(low),delta(high.slice(-6)));
  }
  await p.evaluate(()=>active=false);const off=await p.evaluate(()=>qa.events.length);await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>qa.events.length),off,'music starts after pause');await p.evaluate(()=>active=true);await p.waitForTimeout(450);assert((await p.evaluate(()=>qa.events.length))>off);assert.deepEqual(errors,[]);
  const bytes=Buffer.from(await p.evaluate(()=>qa.capture()));if(process.env.ARCADE_MUSIC_PROOF){fs.mkdirSync(process.env.ARCADE_MUSIC_PROOF,{recursive:true});fs.writeFileSync(process.env.ARCADE_MUSIC_PROOF+'/'+id+'.webm',bytes);}console.log('PASS pause and resume',id,'recorded bytes',bytes.length);await ctx.close();
 }
 }finally{await b.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
