import {db,one,A,actor,wallet} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
for(const f of fs.readdirSync('supabase/migrations').filter(f=>f>'20261231011020_elfington_kitchen_receipts_disabled.sql'&&f<='20270101182000_elfington_snapmon_ranked.sql').sort()){
 if(f.includes('personal_awards')||f.includes('admin_january'))continue;
 console.log('Applying',f);await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
}
console.log('migration applied');
await actor(A);
await assert.rejects(()=>one('select public.elf_arcade_start_level($1,$2,$3)',['snapmon',randomUUID(),2]),/not yet available/);
await db.exec(fs.readFileSync("scripts/release-gates/snapmon-approved-activation.sql","utf8"));
const catalog=await one('select public.elf_arcade_catalog()');
console.log('CATALOG',catalog.games.find(g=>g.id==='snapmon'));
const start=await one('select public.elf_arcade_start_level($1,$2,$3)',['snapmon',randomUUID(),2]);
console.log('START',start);
const v1engine=await import('../../games/arcade-ranked-snapmon/engine.mjs');const v2engine=await import('../../games/arcade-ranked-snapmon-v2/engine.mjs');let {makeGame,legalDirections,nextTile,SIZE}=v1engine;
const v1proof=await import('../../supabase/functions/_shared/arcade-snapmon-replay.mjs');const v2proof=await import('../../supabase/functions/_shared/arcade-snapmon-replay-v2.mjs');let {replayTick,verifySnapMonReplay,CONTROLS}=v1proof;
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
const handler=createReplayHandler({env:key=>({SUPABASE_URL:'https://test.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service'}[key]),fetchImpl:async(url,req)=>{
 const a=JSON.parse(req.body),n=url.split('/').at(-1);try{
 if(n==='elf_arcade_prepare_cashout'||n==='elf_arcade_prepare_replay')return Response.json(await one('select public.'+n+'($1)',[a.p_attempt_id]));
 if(n==='elf_arcade_commit_replay')return Response.json(await one('select public.elf_arcade_commit_replay($1,$2,$3,$4::jsonb,$5,$6)',[a.p_attempt_id,a.p_actor,a.p_session,JSON.stringify(a.p_trace),a.p_score,a.p_ticks]));
 if(n==='elf_arcade_commit_cashout')return Response.json(await one('select public.elf_arcade_commit_cashout($1,$2,$3,$4::jsonb,$5,$6,$7)',[a.p_attempt_id,a.p_actor,a.p_session,JSON.stringify(a.p_trace),a.p_score,a.p_ticks,a.p_eligible]));
 }catch(e){console.error(e.message);return new Response('',{status:400});}throw Error('Unexpected '+n);
}});
const send=(id,trace,cashout=false)=>handler(new Request('https://test.invalid',{method:'POST',headers:{authorization:'Bearer test'},body:JSON.stringify({attempt_id:id,trace,...(cashout?{cashout:true}:{})})}));
const makeTrace=(seed,level,partial=false)=>{let s=makeGame(['easy','normal','hard'][level-1],seed),d=3,r=seed>>>0,controls='';while(controls.length<432000&&s.phase!=='over'&&(!partial||controls.length<900)){if(s.p.progress===0){let dirs=legalDirections(s.board,s.p),fresh=dirs.filter(d=>{const n=nextTile(s.board,s.p.x,s.p.y,d);return s.fish.has(n.y*SIZE+n.x)||s.barrels.has(n.y*SIZE+n.x)}),opts=fresh.length?fresh:dirs;if(opts.length){r=(Math.imul(r,1664525)+1013904223)>>>0;d=opts[r%opts.length]}}replayTick(s,d);controls+=CONTROLS[d]}return {ticks:controls.length,controls}};
assert.equal(await one("select has_function_privilege('authenticated','public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)','execute')"),false);
const open=async(session)=>{const id=session.attempt_id,lease=randomUUID();await one('select public.elf_arcade_run_open($1,$2)',[id,lease]);return {id,lease}};
const age=async(id,seconds)=>{await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-make_interval(secs=>$2),touched_at=clock_timestamp() where attempt_id=$1",[id,seconds]);await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-make_interval(secs=>$2),expires_at=greatest(expires_at,clock_timestamp()+interval '10 minutes') where id=$1",[id,seconds])};
const before=await wallet(A),{id,lease}=await open(start),trace=makeTrace(start.challenge.seed,2);console.log('TRACE',trace.ticks);
const expected=verifySnapMonReplay(start.challenge.seed,trace,trace.ticks*1000/60+1000,false,2);
await age(id,Math.ceil(trace.ticks/60)+1);
// Park the genuine v1 proof before migrating; then prove it resumes exactly.
const savedCp={version:1,seed:start.challenge.seed,trace,boundary:false,cashoutPending:false};
const saved=await one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,true,false)',[id,lease,0,randomUUID(),JSON.stringify(savedCp)]);
await db.exec(fs.readFileSync('supabase/migrations/20270101183100_elfington_snapmon_small_map.sql','utf8'));
const reopenedV1=await one('select public.elf_arcade_run_open($1,$2)',[id,lease]);assert.deepEqual(reopenedV1.checkpoint,savedCp);
assert.equal((await one('select public.elf_arcade_resume($1)',[id])).challenge.version,'snapmon-endurance-replay-v1');
await age(id,Math.ceil(trace.ticks/60)+1);
await assert.rejects(()=>one('select public.elf_arcade_finish($1,$2::jsonb)',[id,JSON.stringify(trace)]),/replay|verification|trace/i);
const response=await send(id,trace);const receipt=await response.json();console.log('TERMINAL',response.status,receipt);assert.equal(response.status,200);assert.equal(receipt.status,'finished');assert.equal(receipt.reward_policy.ranked_level,2);assert.equal(receipt.reward_points,Math.max(10,Math.floor(expected.score*10/475)));assert.equal(await wallet(A),before+receipt.tickets_awarded);
const repeat=await send(id,trace);assert.equal(repeat.status,200);assert.deepEqual(await repeat.json(),receipt);
assert.equal(await one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[id]),1);
const board=await one('select public.elf_arcade_level_leaderboard($1,$2,$3)',['snapmon',25,2]);assert.equal(board.rows.length,0);console.log('Legacy receipt preserved; new compact leaderboard starts fresh.');
await one('select public.elf_arcade_run_ack($1)',[id]);
await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '3 hours' where id=$1",[id]);
const session=await one('select public.elf_arcade_start_level($1,$2,$3)',['snapmon',randomUUID(),3]),r=await open(session);assert.equal(session.challenge.ranked_level,3);
assert.equal(session.challenge.version,'snapmon-endurance-replay-v2');({makeGame,legalDirections,nextTile,SIZE}=v2engine);({replayTick,verifySnapMonReplay,CONTROLS}=v2proof);const partial=makeTrace(session.challenge.seed,3,true);await age(r.id,Math.ceil(partial.ticks/60)+1);
const cp={version:1,seed:session.challenge.seed,trace:partial,boundary:false,cashoutPending:false};
const save=(rev,park,end)=>one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,$6,$7)',[r.id,r.lease,rev,randomUUID(),JSON.stringify(cp),park,end]);
const parked=await save(0,true,false);const reopened=await one('select public.elf_arcade_run_open($1,$2)',[r.id,r.lease]);assert.deepEqual(reopened.checkpoint,cp);
await save(reopened.revision,true,true);const partialBefore=await wallet(A),cash=await send(r.id,partial,true),cashReceipt=await cash.json();console.log('CASHOUT',cash.status,cashReceipt);assert.equal(cash.status,200);assert.equal(cashReceipt.status,'finished');assert.equal(cashReceipt.reward_policy.ranked_level,3);assert.equal(await wallet(A),partialBefore+cashReceipt.tickets_awarded);
const compactBoard=await one('select public.elf_arcade_level_leaderboard($1,$2,$3)',['snapmon',25,3]);assert(compactBoard.rows.length>0);assert.equal((await send(r.id,partial,true)).status,200);assert.equal(await one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[r.id]),1);
console.log('PASS v1 parked migration and resume with authoritative v1 terminal receipt; v2 compact start, ranked difficulty, receipts/ACL, exact save and cashout');await db.close();
