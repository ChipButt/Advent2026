import assert from 'node:assert/strict';
import fs from 'node:fs';
import {db,one,A,actor,wallet,enable,start,action,randomUUID} from './connect-four-ranked-db.mjs';
import {replay,RULE_VERSION,FORGIVING_EASY,newBoard,drop,result,opponentColumn,legalColumns} from '../../games/arcade-connect-four/rules.mjs';
const fresh=[
 {outcome:'win',columns:[1,2,6,4,4,1,4,4],points:30},
 {outcome:'loss',columns:[4,0,1,4,6,6,0,3,4,1,0,3,6,6,2,5],points:20},
 {outcome:'draw',columns:[3,6,0,0,4,5,3,5,1,2,2,2,0,5,4,6,3,5,1,1,4],points:20}
];
try{
 await enable();
 const old=await start(A,1),legacy=[2,6,2,3,4,3,2,4,3,6,5,5];let receipt=await action(old,legacy[0],0,randomUUID(),true);
 const oldState=receipt.state;
 const oldFns=await one("select array_agg(pg_get_functiondef(oid) order by proname) from pg_proc where pronamespace='elf_arcade_private'::regnamespace and proname in ('c4_ai','c4_search','c4_eval')");
 await db.exec(fs.readFileSync('supabase/migrations/20270101023500_elfington_connect_four_forgiving_easy.sql','utf8'));
 assert.deepEqual(await one("select array_agg(pg_get_functiondef(oid) order by proname) from pg_proc where pronamespace='elf_arcade_private'::regnamespace and proname in ('c4_ai','c4_search','c4_eval')"),oldFns);
 assert.deepEqual((await one('select public.elf_arcade_resume($1)',[old.id])).state,oldState);
 assert.equal(oldState.ai_rules,undefined);
 for(let i=1;i<legacy.length;i++){receipt=await action(old,legacy[i],i,randomUUID(),true);assert.deepEqual(receipt.state.board,replay({version:RULE_VERSION,level:'easy',columns:legacy.slice(0,i+1)}).board);}
 assert.equal(receipt.result.reward_points,30);await one('select public.elf_arcade_run_ack($1)',[old.id]);
 for(const f of fresh){
  const run=await start(A,1),before=await wallet(A);assert.equal(run.session.challenge.ai_rules,FORGIVING_EASY);
  let final,key;for(const [seq,col] of f.columns.entries()){
   key=randomUUID();final=await action(run,col,seq,key,true);
   const expected=replay({version:RULE_VERSION,level:'easy',ai_rules:FORGIVING_EASY,columns:f.columns.slice(0,seq+1)});
   assert.deepEqual(final.state.board,expected.board);assert.deepEqual(final.state.moves,expected.moves);assert.equal(final.state.ai_rules,FORGIVING_EASY);
  }
  assert.equal(final.status,'finished');assert.equal(final.state.outcome,f.outcome);assert.equal(final.result.reward_points,f.points);assert.equal(await wallet(A),before+f.points/10);
  const again=await action(run,f.columns.at(-1),f.columns.length-1,key,true);assert.deepEqual(again.result,final.result);assert.equal(await wallet(A),before+f.points/10);
  await one('select public.elf_arcade_run_ack($1)',[run.id]);console.log('SQL',f.outcome,'moves',f.columns.length,'tickets',f.points/10);
 }
 // Same deterministic novice player across each policy; never test a scripted
 // perfect player as an estimate of first-time human accessibility.
 let rates={};
 for(const [name,level,policy] of [['newEasy','easy',FORGIVING_EASY],['oldEasy','easy',null],['normal','normal',null],['hard','hard',null]]){
  let outcomes=[0,0,0],seed=723;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/2**32);const pick=cs=>cs[Math.floor(rand()*cs.length)];
  for(let i=0;i<40;i++){let b=newBoard(),end;while(!end){const cs=legalColumns(b),win=cs.find(c=>result(drop(b,c,1).board)?.winner===1),block=cs.find(c=>result(drop(b,c,2).board)?.winner===2),c=win!==undefined&&rand()<.85?win:block!==undefined&&rand()<.65?block:rand()<.5?pick(cs.slice(0,Math.min(3,cs.length))):pick(cs);b=drop(b,c,1).board;end=result(b);if(end)break;b=drop(b,opponentColumn(b,level,policy),2).board;end=result(b);}outcomes[end.winner]++;}
  rates[name]=outcomes;console.log('NOVICE',name,outcomes);
 }
 assert(rates.newEasy[1]>=24&&rates.newEasy[1]<=36);assert(rates.newEasy[1]>rates.oldEasy[1]&&rates.newEasy[1]>rates.normal[1]&&rates.newEasy[1]>rates.hard[1]);
 console.log('PASS old active policy pinned, new natural win/loss/draw parity and payout, Normal/Hard functions untouched, novice calibration');
}finally{await db.close();}
