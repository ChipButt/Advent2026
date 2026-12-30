import fs from 'node:fs';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const sql=fs.readFileSync('supabase/migrations/20261230009205_elfington_block_fit_endurance.sql','utf8');
const shapes=JSON.parse(sql.match(/shapes jsonb:='([^']+)'/)[1]);const colors=['red','green','yellow','blue'];
const rand=(seed,key,m)=>createHash('sha256').update(seed+'|'+key).digest().readUInt32BE()%m;
export function tray(seed,index){let stage=Math.min(6,1+Math.floor(index/5));return [1,2,3].map(i=>{const lo=i===1?0:Math.min(14,(stage-1)*2),hi=i===1?Math.min(12,6+stage):Math.min(shapes.length,12+(stage-1)*4);return {cells:shapes[lo+rand(seed,'block-v2:'+index+':'+i+':shape',hi-lo)],color:colors[rand(seed,'block-v2:'+index+':'+i+':color',4)],used:false}})}
export function choices(b,t,mode){let opts=[];for(let slot=0;slot<3;slot++){if(t[slot].used)continue;const cells=t[slot].cells;for(let r=0;r<10;r++)for(let c=0;c<10;c++){if(cells.some(([dx,dy])=>c+dx>9||r+dy>9||b[(r+dy)*10+c+dx]))continue;
const next=b.slice();let contact=0;for(const [dx,dy] of cells){const x=c+dx,y=r+dy;for(const [u,v] of [[0,-1],[0,1],[-1,0],[1,0]])if(x+u<0||x+u>9||y+v<0||y+v>9||b[(y+v)*10+x+u])contact++;next[y*10+x]=1}
let rows=[],cols=[];for(let i=0;i<10;i++){if(next.slice(i*10,i*10+10).every(Boolean))rows.push(i);if(Array.from({length:10},(_,j)=>next[j*10+i]).every(Boolean))cols.push(i)}
for(let i of rows)next.fill(0,i*10,i*10+10);for(let i of cols)for(let j=0;j<10;j++)next[j*10+i]=0;
const lines=rows.length+cols.length,gain=cells.length*10+lines*300+Math.max(0,lines-1)*80;
let holes=0,centres=0,almost=0;for(let y=0;y<10;y++)for(let x=0;x<10;x++){if(next[y*10+x]){centres+=Math.min(x,9-x,y,9-y);continue}let adj=0;for(const [u,v] of [[0,-1],[0,1],[-1,0],[1,0]])if(x+u>=0&&x+u<10&&y+v>=0&&y+v<10&&!next[(y+v)*10+x+u])adj++;holes+=adj===0?3:adj===1?1:0}
for(let i=0;i<10;i++){almost+=(next.slice(i*10,i*10+10).reduce((a,v)=>a+v,0)/10)**4;let count=0;for(let j=0;j<10;j++)count+=next[j*10+i];almost+=(count/10)**4}
let val=mode==='weak'?gain*.25-contact*1.7-holes*2+centres*.6:gain*2+contact*5-holes*10+almost*20-centres*1.5;
opts.push({slot,r,c,next,lines,gain,val});}}
return opts.sort((a,b)=>b.val-a.val);}
const median=xs=>xs.slice().sort((a,b)=>a-b)[Math.floor(xs.length/2)];
if(!process.env.BLOCK_FIT_IMPORT_ONLY)for(const [mode,secs] of [['weak',4],['steady',3],['strong',2.5]]){let runs=[];for(let k=0;k<20;k++){const seed='audit:'+k;let t=tray(seed,0),b=Array(100).fill(0),moves=0,score=0,lines=0,progress={},oldProgress={};
 for(;moves<360;){const opts=choices(b,t,mode);if(!opts.length)break;let ch=opts[0];if(mode==='weak')ch=opts[Math.min(opts.length-1,rand(seed,'weak:'+moves,8))];if(mode==='strong'){let best=-Infinity;for(const o of opts.slice(0,12)){const tt=t.map((p,i)=>i===o.slot?{...p,used:true}:p);const remaining=tt.every(p=>p.used);const candidates=remaining?[]:choices(o.next,tt,'strong');const merit=o.val+(remaining?0:candidates[0]?candidates[0].val*.6:-1e6);if(merit>best){best=merit;ch=o;}}}
 b=ch.next;score+=ch.gain+(lines===0&&ch.lines>0?600:0);lines+=ch.lines;t[ch.slot].used=true;moves++;if(t.every(p=>p.used))t=tray(seed,moves/3);
 for(const m of [2,5,10])if(!progress[m]&&moves*secs>=m*60){progress[m]=score;oldProgress[m]=score-lines*180-(lines>0?600:0);}
 }
 for(const m of [2,5,10])if(progress[m]===undefined){progress[m]=score;oldProgress[m]=score-lines*180-(lines>0?600:0);}
 runs.push({moves,score,lines,finished:moves<360,progress,oldProgress});
 }
 console.log(mode,JSON.stringify({n:runs.length,medianMoves:median(runs.map(x=>x.moves)),medianScore:median(runs.map(x=>x.score)),medianLines:median(runs.map(x=>x.lines)),beyond60:runs.filter(x=>x.moves>60).length,beyond110:runs.filter(x=>x.moves>110).length,allGameOver:runs.filter(x=>x.finished).length,medianTicketRate:median(runs.map(x=>Math.floor(x.score/1000)/(x.moves*secs/60))),medianProgress:[2,5,10].map(m=>[m,median(runs.map(x=>Math.floor(x.progress[m]/1000))),median(runs.map(x=>Math.floor(x.oldProgress[m]/1000)))])}));
}
for(let index=0;index<300;index++){const t=tray('audit',index);assert.equal(t.length,3);assert.ok(t.every(p=>p.cells.every(([x,y])=>x<10&&y<10)))}
