import fs from 'node:fs';import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();await db.waitReady;
const files=['tests/sql/elfington-ammo-setup.sql',...fs.readdirSync('supabase/migrations').filter(f=>f.endsWith('.sql')&&f<='20261225234600_elfington_performance_ticket_policy_v2.sql').sort().map(f=>'supabase/migrations/'+f)];
for(const f of files)await db.exec(fs.readFileSync(f,'utf8').replace(/^\\set.*$/gm,''));
const one=async(q,p=[])=>Object.values((await db.query(q,p)).rows[0])[0];
function candidates(state){
 const b=state.board,options=[];
 for(let slot=0;slot<state.tray.length;slot++){const piece=state.tray[slot];if(piece.used)continue;for(let row=0;row<10;row++)for(let col=0;col<10;col++){
 if(!piece.cells.every(([x,y])=>row+y>=0&&row+y<10&&col+x>=0&&col+x<10&&b[row+y][col+x]===null))continue;
 let next=b.map(r=>r.slice());for(const [x,y] of piece.cells)next[row+y][col+x]='c';
 const rows=next.flatMap((r,i)=>r.every(Boolean)?[i]:[]),cols=Array.from({length:10},(_,i)=>i).filter(i=>next.every(r=>!!r[i]));const lines=rows.length+cols.length;
 for(const y of rows)next[y].fill(null);for(const x of cols)for(let y=0;y<10;y++)next[y][x]=null;
 let near=0,edge=0,holes=0;for(let y=0;y<10;y++)for(let x=0;x<10;x++){if(next[y][x]===null){let n=0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(x+dx<0||x+dx>=10||y+dy<0||y+dy>=10||next[y+dy][x+dx])n++;if(n===4)holes++;near+=n}else if(x===0||x===9||y===0||y===9)edge++}
 options.push({type:'place',slot,row,col,heuristic:lines*100+edge*2-near*.3-holes*20});
 }}
 return options.sort((a,b)=>b.heuristic-a.heuristic);
}
let results=[];for(let i=0;i<12;i++){
 await db.query('select setseed($1)',[(i+1)/13]);let state=await one('select elf_arcade_private.blocks_new()'),moves=0;
 while(state.phase==='battle'){
 let a=candidates(state);if(!a.length)throw Error('No action in live state');const best=i<6?a[0]:a[(i*13+moves*7)%a.length];delete best.heuristic;
 state=await one('select elf_arcade_private.blocks_step($1::jsonb,$2::jsonb)',[JSON.stringify(state),JSON.stringify(best)]);moves++;
 }
 results.push({strategy:i<6?'greedy':'deterministic sample',score:state.score,moves,minActionSeconds:moves*.2});
}
console.log(JSON.stringify(results));fs.writeFileSync('blocks-calibration.json',JSON.stringify(results,null,2));await db.close()
