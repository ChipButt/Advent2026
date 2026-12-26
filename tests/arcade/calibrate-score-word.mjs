import fs from 'node:fs';import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();await db.waitReady;
const files=['tests/sql/elfington-ammo-setup.sql',...fs.readdirSync('supabase/migrations').filter(f=>f.endsWith('.sql')&&f<='20261225234600_elfington_performance_ticket_policy_v2.sql').sort().map(f=>'supabase/migrations/'+f)];
for(const f of files)await db.exec(fs.readFileSync(f,'utf8').replace(/^\\set.*$/gm,''));
const one=async(q,p=[])=>Object.values((await db.query(q,p)).rows[0])[0];
const words=(await db.query('select word from elf_arcade_private.word_dictionary where length(word) between 2 and 5')).rows.map(r=>r.word);
const byLetter=new Map([...Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ')].map(l=>[l,words.filter(w=>w.includes(l))]));
const value=l=>l==='?'?0:'AEILNORSTU'.includes(l)?1:'DG'.includes(l)?2:'BCMP'.includes(l)?3:'FHVWY'.includes(l)?4:l==='K'?5:'JX'.includes(l)?8:10;
function candidates({board,rack}){
 const out=[];const entries=Object.entries(board),empty=!entries.length;const anchors=empty?[[112,{l:null}]]:entries;
 for(const [cell,{l}] of anchors) {const anchor=Number(cell),ar=Math.floor(anchor/15),ac=anchor%15;
 for(const word of empty?words:byLetter.get(l)??[])for(let ai=0;ai<word.length;ai++){
  if(!empty&&word[ai]!==l)continue;
  for(const d of [1,15]){
   const r0=ar-(d===15?ai:0),c0=ac-(d===1?ai:0);if(r0<0||c0<0||r0+(d===15?word.length-1:0)>=15||c0+(d===1?word.length-1:0)>=15)continue;
   const rEnd=r0+(d===15?word.length-1:0),cEnd=c0+(d===1?word.length-1:0);if(d===1&&(c0>0&&board[r0*15+c0-1]||cEnd<14&&board[r0*15+cEnd+1])||d===15&&(r0>0&&board[(r0-1)*15+c0]||rEnd<14&&board[(rEnd+1)*15+c0]))continue;
   const tiles=[],slots=new Set();let total=0,ok=true;
   for(let i=0;i<word.length;i++){const r=r0+(d===15?i:0),c=c0+(d===1?i:0),pos=r*15+c;let placed=board[pos];
    if(placed){if(placed.l!==word[i]){ok=false;break}total+=value(placed.raw);continue}
    const cross=d===1?(r>0&&board[(r-1)*15+c]||r<14&&board[(r+1)*15+c]):(c>0&&board[r*15+c-1]||c<14&&board[r*15+c+1]);if(cross){ok=false;break}
    let slot=rack.findIndex((x,j)=>x===word[i]&&!slots.has(j));if(slot<0)slot=rack.findIndex((x,j)=>x==='?'&&!slots.has(j));if(slot<0){ok=false;break}slots.add(slot);tiles.push({cell:pos,slot,letter:word[i]});total+=value(rack[slot]);
   }
   if(ok&&tiles.length&&tiles.length<=7)out.push({type:'play',tiles,heuristic:total+tiles.length*.1,word});
  }
 }
 }
 return out.sort((a,b)=>b.heuristic-a.heuristic);
}
const results=[],proofs=[];for(let i=0;i<6;i++){
 await db.query('select setseed($1)',[(i+1)/7]);let state=await one('select elf_arcade_private.word_new()'),initial=structuredClone(state),plays=0,actions=[];
 while(state.phase!=='done'){
  const c=candidates(state);let a=c.length?c[i<3?0:Math.min(c.length-1,Math.floor(c.length*.55))]:{type:'pass'};delete a.heuristic;delete a.word;
  try{state=await one('select elf_arcade_private.word_step($1::jsonb,$2::jsonb)',[JSON.stringify(state),JSON.stringify(a)]);actions.push(a);if(a.type==='play')plays++}
  catch(err){state=await one('select elf_arcade_private.word_step($1::jsonb,$2::jsonb)',[JSON.stringify(state),JSON.stringify({type:'pass'})]);actions.push({type:'pass'});}
 }
 proofs.push({initial,actions,score:state.score,plays});results.push({strategy:i<3?'short word greedy':'weaker short word',score:state.score,plays,turns:10});
}
console.log(JSON.stringify(results));fs.writeFileSync('word-calibration.json',JSON.stringify(results,null,2));fs.writeFileSync('word-calibration-traces.json',JSON.stringify(proofs));await db.close()
