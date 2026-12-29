// Render actual final native WebAudio oscillator and percussion nodes using
// Chrome OfflineAudioContext. A virtual scheduling clock is only used to
// accelerate 15 real audio renders; music score/synthesis is unmodified.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http');
const source=fs.readFileSync(process.env.ARCADE_MUSIC_SOURCE||'games/shared/arcade-music-engine.js');
const list=[['block-breaker',142,'Ricochet Riff'],['gift-bubble-shooter',115,'Bubble Parade'],['present-stack',130,'Crate Groove'],['tiny-ski-run',150,'Glacier Glide'],['christmas-dash',154,'Rush Hour'],['north-pole-pizzeria',128,'Pixel Funk'],['santas-sorting-shift',126,'Conveyor Shuffle'],['santa-letter-sort',122,'Postbox Pop'],['snowy-crossing',136,'River Hop'],['chimney-drop-in',146,'Copper Tunnels'],['workshop-watch',128,'Clockwork Guard'],['snow-shoveller',112,'Clean Sweep'],['snowball-knockdown',118,'Target Swing'],['christmas-village-hunt',120,'Market Trail'],['santa-invaders',86,'Retro Chase']];
const server=http.createServer((req,res)=>{res.setHeader('Content-Type',req.url.endsWith('.js')?'text/javascript':'text/html');res.end(req.url.endsWith('.js')?source:'<script src="/engine.js"></script>')});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox']}: {})});
try{const p=await b.newPage();await p.goto('http://127.0.0.1:'+server.address().port+'/');const results=[];
for(const [id,bpm,title] of list){const proof=await p.evaluate(async({id,bpm})=>{
 const rate=44100,period=32*60/bpm,sec=period*3+.3,offline=new OfflineAudioContext(2,Math.ceil(sec*rate),rate),events=[];
 const originalOsc=OscillatorNode.prototype.start,originalBuffer=AudioBufferSourceNode.prototype.start;
 OscillatorNode.prototype.start=function(t,...args){if(this.context===offline)events.push({kind:'osc',type:this.type,f:this.frequency.value,t});return originalOsc.call(this,t,...args)};
 AudioBufferSourceNode.prototype.start=function(t,...args){if(this.context===offline)events.push({kind:'drum',len:this.buffer.duration,t});return originalBuffer.call(this,t,...args)};
 try {
 let clock=0;
 const context=new Proxy(offline,{get(t,k){if(k==='state')return 'running';if(k==='currentTime')return clock;const x=Reflect.get(t,k,t);return typeof x==='function'?x.bind(t):x;}});
 const bus=offline.createGain();bus.gain.value=.22;bus.connect(offline.destination);
 const player=ElfArcadeMusic.create(id,context,bus);if(!player)throw Error('missing '+id);
 for(clock=0;clock<sec+.05;clock+=.010)player.update({active:true,threat:0});
 const rendered=await offline.startRendering(),a=rendered.getChannelData(0),z=rendered.getChannelData(1),start=events[0].t,raw=events.filter(e=>e.kind==='osc').slice(0,100).map(e=>[Math.round((e.t-start)*1000),Math.round(e.f)]);
 const sig=t=>events.filter(e=>Math.abs(e.t-t)<.003).map(e=>e.kind==='osc'?'f'+Math.round(e.f):'d'+Math.round(e.len*1000)).sort();
 let peak=0,energy=0;for(let i=0;i<a.length;i++){peak=Math.max(peak,Math.abs(a[i]),Math.abs(z[i]));energy+=a[i]*a[i]+z[i]*z[i];}
 const loopIndex=Math.round((start+period)*rate),seam=Math.max(Math.abs(a[loopIndex]-a[loopIndex-1]),Math.abs(z[loopIndex]-z[loopIndex-1]));
 const begin=Math.round((start+period)*rate),n=Math.round((period+.05)*rate),sample=new Uint8Array(44+n*4),dv=new DataView(sample.buffer);
 function txt(i,s){for(let j=0;j<s.length;j++)sample[i+j]=s.charCodeAt(j);}
 txt(0,'RIFF');dv.setUint32(4,36+n*4,true);txt(8,'WAVE');txt(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);dv.setUint32(24,rate,true);dv.setUint32(28,rate*4,true);dv.setUint16(32,4,true);dv.setUint16(34,16,true);txt(36,'data');dv.setUint32(40,n*4,true);
 for(let i=0;i<n;i++){dv.setInt16(44+i*4,Math.round(Math.max(-1,Math.min(1,a[begin+i]||0))*32767),true);dv.setInt16(46+i*4,Math.round(Math.max(-1,Math.min(1,z[begin+i]||0))*32767),true);}
 let base64='';for(let i=0;i<sample.length;i+=16384)base64+=String.fromCharCode(...sample.subarray(i,i+16384));
 return {id,period,events:events.length,osc:events.filter(e=>e.kind==='osc').length,drums:events.filter(e=>e.kind==='drum').length,first:sig(start+period),repeat:sig(start+2*period),signature:JSON.stringify(raw),peak:20*Math.log10(peak),rms:10*Math.log10(energy/(a.length*2)),seam,base64:btoa(base64)};
 }finally{OscillatorNode.prototype.start=originalOsc;AudioBufferSourceNode.prototype.start=originalBuffer;}
 },{id,bpm});
 assert.deepEqual(proof.first,proof.repeat,id+' phrase did not repeat');assert(proof.osc>100&&proof.drums>40,id+' incomplete instrument arrangement');assert(proof.peak< -3&&proof.peak> -36,id+' clipping or inaudible');assert(proof.seam<.1,id+' discontinuous seam');if(process.env.ARCADE_BESPOKE_PROOF){fs.mkdirSync(process.env.ARCADE_BESPOKE_PROOF,{recursive:true});fs.writeFileSync(process.env.ARCADE_BESPOKE_PROOF+'/'+id+'.wav',Buffer.from(proof.base64,'base64'));}delete proof.base64;results.push({...proof,title});console.log('PASS',title,JSON.stringify({period:proof.period,events:proof.events,osc:proof.osc,drums:proof.drums,peak:proof.peak,seam:proof.seam}));}
 assert.equal(new Set(results.map(x=>x.signature)).size,15,'not 15 distinct actual musical signatures');if(process.env.ARCADE_BESPOKE_PROOF)fs.writeFileSync(process.env.ARCADE_BESPOKE_PROOF+'/proof.json',JSON.stringify(results,null,2));console.log('PASS 15/15 complete audio loops and distinct actual voices/percussion, zero clipping');
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
