process.env.BLOCK_FIT_IMPORT_ONLY='1';
const {choices,tray}=await import('./block-fit-v2-balance.mjs');
const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
for(const m of [{name:'weak',sec:4,n:20},{name:'steady',sec:3,n:20},{name:'strong',sec:2.5,n:8}]){
 let sample=[];for(let k=0;k<m.n;k++){
 const seed='audit:'+k;let t=tray(seed,0),b=Array(100).fill(0),moves=0,raw=0,lines=0,at60=null,first=null;
 for(;moves<360;){const opts=choices(b,t,m.name);if(!opts.length)break;let ch=opts[0];
 if(m.name==='weak')ch=opts[Math.min(opts.length-1,(k*7+moves*13)%8)];
 if(m.name==='strong'){let merit=-Infinity;for(const o of opts.slice(0,12)){const tt=t.map((p,i)=>i===o.slot?{...p,used:true}:p),r=tt.every(p=>p.used)?0:(choices(o.next,tt,'strong')[0]?.val*.6??-1e6);if(o.val+r>merit){merit=o.val+r;ch=o;}}}
 raw+=ch.gain+(lines===0&&ch.lines>0?600:0);lines+=ch.lines;b=ch.next;t[ch.slot].used=true;moves++;
 if(first===null&&lines>0)first={secs:moves*m.sec,raw};
 if(t.every(p=>p.used))t=tray(seed,moves/3);
 if(at60===null&&moves*m.sec>=60)at60=raw;
 }
 sample.push({secs:moves*m.sec,raw,lines,at60:at60??raw,first,finished:moves<360});
 }
 const denom=[1000,700],rate=d=>median(sample.map(x=>Math.floor(x.raw/d)*60/x.secs));
 console.log(m.name,JSON.stringify({n:sample.length,finished:sample.filter(x=>x.finished).length,medianSec:median(sample.map(x=>x.secs)),medianRaw:median(sample.map(x=>x.raw)),medianLines:median(sample.map(x=>x.lines)),rates:denom.map(rate),near60:denom.map(d=>median(sample.map(x=>Math.floor(x.at60/d)))),medianFirstSecs:median(sample.filter(x=>x.first).map(x=>x.first.secs))}));
}
