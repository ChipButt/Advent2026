import assert from 'node:assert/strict';
import {db,one,A,B,actor,wallet,enable,start,action,fixtures,randomUUID} from './connect-four-ranked-db.mjs';
import {newBoard,drop,result,legalColumns,opponentColumn,replay,RULE_VERSION} from '../../games/arcade-connect-four/rules.mjs';
const omitClock=({server_now,...r})=>r;
try{
 await assert.rejects(()=>start(A,1),/not yet available/);await enable();
 const catalog=await one('select public.elf_arcade_catalog()'),g=catalog.games.find(x=>x.id==='connect-four');assert(g.ranked&&g.ranked_level_type==='difficulty');assert.equal(g.ranked_level_options.length,3);
 const noLease=await start(A,1,false);const noBefore=await wallet(A);await assert.rejects(()=>action(noLease,3,0),/Open the saved game/);
 await assert.rejects(()=>one('select public.elf_arcade_finish($1,$2::jsonb)',[noLease.id,'{"winner":"human"}']),/action|trace|move/i);
 await one('select public.elf_arcade_abandon($1)',[noLease.id]);assert.equal(await wallet(A),noBefore);
 const check=await start(A,1),firstKey=randomUUID(),first=await action(check,3,0,firstKey);assert.equal(first.seq,1);assert.equal(first.state.moves.length,2);assert.equal(first.result,null);assert.equal(await wallet(A),noBefore);
 await assert.rejects(()=>action(check,2,1),/Wait for the previous turn/);
 assert.deepEqual(omitClock(await action(check,3,0,firstKey)),omitClock(first));
 await assert.rejects(()=>action(check,1,0,firstKey),/reference already used/);
 await assert.rejects(()=>action(check,2,0,randomUUID(),true),/stale/);
 await actor(B);await assert.rejects(()=>one('select public.elf_arcade_resume($1)',[check.id]),/Attempt unavailable/);await actor(A);
 const rev=(await one('select public.elf_arcade_saved_run($1)',['connect-four'])).revision,oldLease=check.lease;
 await one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,true,false)',[check.id,oldLease,rev,randomUUID(),JSON.stringify({version:1,seq:1,inflight:null})]);
 await assert.rejects(()=>action(check,2,1,randomUUID(),true),/Open the saved game/);
 check.lease=randomUUID();const opened=await one('select public.elf_arcade_run_open($1,$2)',[check.id,check.lease]);assert.equal(opened.seq,1);assert.deepEqual(opened.state,first.state);
 await assert.rejects(()=>action(check,2,1,randomUUID(),true,oldLease),/Open the saved game/);
 assert.deepEqual(omitClock(await action(check,3,0,firstKey,false,check.lease)),omitClock(first));
 const resumes=await one('select public.elf_arcade_resume($1)',[check.id]);assert.deepEqual(resumes.state,first.state);
 await one('select public.elf_arcade_abandon($1)',[check.id]);assert.equal(await wallet(A),noBefore);
 console.log('PASS disabled gate, no lease, forged finish, no idle/quit reward, pacing, idempotent move, stale seq, cross-actor denied, park/reopen exact, stale lease rejected');

 async function match(f,level=1,featured=false){
  const run=await start(A,level);let response,key;const before=await wallet(A),seen=[];
  for(const [seq,col] of f.columns.entries()){
   key=randomUUID();response=await action(run,col,seq,key,true);seen.push(col);
   const expected=replay({version:RULE_VERSION,level:['easy','normal','hard'][level-1],columns:seen});
   assert.deepEqual(response.state.board,expected.board);assert.deepEqual(response.state.moves,expected.moves);assert.equal(response.seq,seq+1);assert.equal(response.state.phase,expected.completed?'done':'battle');
   assert.ok(!('human_bits' in response.state)&&!('computer_bits' in response.state));
   if(!expected.completed)assert.equal(response.result,null);
  }
  assert.equal(response.status,'finished');assert.equal(response.state.outcome,f.outcome);assert.equal(response.result.connect_four_match.outcome,f.outcome);assert.equal(response.result.connect_four_match.moves,response.state.moves.length);assert.equal(response.result.reward_points,f.points);
  assert.equal(response.result.tickets_awarded,featured?0:f.points/10);assert.equal(response.result.snowballs_awarded,featured?f.points/10:0);
  assert.equal(await wallet(A),before+(featured?0:f.points/10));
  const repeat=await action(run,f.columns.at(-1),f.columns.length-1,key,true);assert.deepEqual(omitClock(repeat),omitClock(response));
  const after=await action(run,0,f.columns.length,randomUUID(),true);assert.equal(after.status,'finished');assert.deepEqual(after.result,response.result);
  assert.equal(await one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[run.id]),1);
  assert.equal(await one('select count(*)::int from elf_arcade_private.action_receipts where attempt_id=$1',[run.id]),f.columns.length);
  const recovered=await one('select public.elf_arcade_saved_run($1)',['connect-four']);assert.equal(recovered.attempt_id,run.id);assert.equal(recovered.status,'finished');assert.equal(recovered.end_requested,true);assert.deepEqual(recovered.result,response.result);
  assert.equal(await one('select public.elf_arcade_run_ack($1)',[run.id]),true);assert.equal(await one('select public.elf_arcade_saved_run($1)',['connect-four']),null);
  console.log('MATCH',level,f.outcome,f.columns.length,'points',f.points,'tickets',response.result.tickets_awarded,'snowballs',response.result.snowballs_awarded);
 }
 for(const f of fixtures)await match(f);
 // Different difficulty native AI parity through complete natural matches.
 for(const level of [2,3]){
  let b=newBoard(),columns=[],end=null;
  while(!end){const cs=legalColumns(b);const c=cs.find(c=>result(drop(b,c,1).board)?.winner===1)??cs[(columns.length*3+1)%cs.length];columns.push(c);b=drop(b,c,1).board;end=result(b);if(end)break;b=drop(b,opponentColumn(b,['easy','normal','hard'][level-1]),2).board;end=result(b);}
  const outcome=['draw','win','loss'][end.winner],points=outcome==='win'?20+level*10:outcome==='draw'?30:columns.length>=12?20:10;
  await match({columns,outcome,points},level);
 }
 const ranked=await one('select public.elf_arcade_level_leaderboard($1,$2,$3)',['connect-four',25,1]);assert.equal(ranked.game_id,'connect-four');assert(ranked.rows.length>0);
 const overall=await one('select public.elf_arcade_overall_high_scores($1,25)',['connect-four']);assert(overall.rows.length>0);
 await db.query("update elf_arcade_private.weekly set game_id='connect-four' where week_start=elf_arcade_private.uk_week(now())");
 await match(fixtures[0],1,true);await match(fixtures[1],1,true);await match(fixtures[2],1,true);
 console.log('PASS all three outcomes, SQL vs independent JS AI on all difficulties, exact receipt retries, normal and featured currency exclusive, leaderboard');
}finally{await db.close();}
