const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
const db=new PGlite();await db.waitReady;
const files=['tests/sql/elfington-ammo-setup.sql', 'supabase/migrations/20261224090000_elfington_separate_snowballs.sql', 'supabase/migrations/20261224090500_elfington_refund_report.sql', 'supabase/migrations/20261225000500_elfington_arcade_ranked.sql', 'supabase/migrations/20261225000600_elfington_arcade_actions.sql', 'supabase/migrations/20261225000610_elfington_word_dictionary_part1.sql', 'supabase/migrations/20261225000611_elfington_word_dictionary_part2.sql', 'supabase/migrations/20261225000700_elfington_arcade_more_puzzles.sql', 'supabase/migrations/20261225000800_elfington_arcade_word_salad.sql', 'supabase/migrations/20261225000900_elfington_arcade_fourfold.sql', 'supabase/migrations/20261225001000_elfington_arcade_shift_maze.sql', 'supabase/migrations/20261225001100_elfington_arcade_festive_blocks.sql', 'supabase/migrations/20261225001200_elfington_arcade_weekly_bonus.sql', 'supabase/migrations/20261225001300_elfington_arcade_letter_sort.sql', 'supabase/migrations/20261225001400_elfington_arcade_jigsaw.sql', 'supabase/migrations/20261225001500_elfington_arcade_replay_gateway.sql', 'supabase/migrations/20261225001600_elfington_arcade_cookie_replay.sql', 'supabase/migrations/20261225001700_elfington_arcade_chimney_stack_replay.sql', 'supabase/migrations/20261225001800_elfington_arcade_sorting_replay.sql', 'supabase/migrations/20261225001900_elfington_arcade_knockdown_replay.sql', 'supabase/migrations/20261225002000_elfington_arcade_bubble_replay.sql', 'supabase/migrations/20261225002100_elfington_arcade_five_replays.sql', 'supabase/migrations/20261225002200_elfington_arcade_final_replays.sql', 'supabase/migrations/20261225002300_elfington_arcade_rotation.sql', 'supabase/migrations/20261225063240_elfington_uncapped_verified_ticket_rewards.sql'];
for(const f of files)await db.exec(fs.readFileSync(f,'utf8').replace(/^\\set.*$/gm,''));
await db.exec(fs.readFileSync('tests/sql/elfington-arcade-uncapped-policy.sql','utf8').replace(/^\\set.*$/gm,''));
await db.exec(fs.readFileSync('supabase/migrations/20261226000300_elfington_arcade_jigsaw_year_round.sql','utf8'));
for(const f of ['20261225234600_elfington_performance_ticket_policy_v2.sql','20261226010300_elfington_score_ticket_policy_v3.sql','20261226011500_elfington_arcade_common_score_v4.sql','20261226011510_elfington_arcade_pinned_score_resume.sql','20261226235959_elfington_arcade_ranked_pause.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const one=async(sql,params=[])=>{const {rows}=await db.query(sql,params);assert.equal(rows.length,1,sql);return Object.values(rows[0])[0]};
const A='00000000-0000-0000-0000-000000000001',B='00000000-0000-0000-0000-000000000002',OLD='00000000-0000-0000-0000-000000000015';
async function actor(a){await one("select set_config('request.jwt.claim.sub',$1,false)",[a]);await one("select set_config('request.jwt.claim.session_id',$1,false)",['1'+a.slice(1)])}
async function prior(a){await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '3 hours') where player_id=$1 and status<>'active'",[a])}
async function start(a,g){await actor(a);await prior(a);return one('select public.elf_arcade_start($1,$2)',[g,randomUUID()])}
async function abort(a,id){await actor(a);return one('select public.elf_arcade_abandon($1)',[id])}
async function age(id,sec){await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-make_interval(secs=>$2),expires_at=greatest(expires_at,clock_timestamp()+interval '1 hour') where id=$1",[id,sec])}

await actor(OLD);await one('select public.elf_arcade_finish(attempt_id,trace) from public.test_arcade_uncapped');
for(const f of ['20261227000000_elfington_matched_week_fairness.sql','20261227000010_elfington_indexed_week_fairness.sql','20261227000020_elfington_fixed_levels.sql','20261227000030_elfington_retryable_native_receipts.sql','20261227000040_elfington_block_breaker_12_stages.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));


for(const f of ['20261227000050_elfington_parcel_stack_endurance.sql','20261227000060_elfington_parcel_line_label.sql','20261227000070_elfington_cookie_creation_endurance.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));


for(const f of ['20261227000080_elfington_jigsaw_table_progress.sql','20261227000090_elfington_jigsaw_telemetry.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));

await db.exec(fs.readFileSync('supabase/migrations/20261227000100_elfington_frostpeak_endurance.sql','utf8'));
const commit=(a,id,t,score,ticks=t.ticks)=>one('select public.elf_arcade_commit_replay($1,$2,$3,$4::jsonb,$5,$6)',[id,a,'1'+a.slice(1),JSON.stringify(t),score,ticks]);
const prepare=async(a,id)=>{await actor(a);return one('select public.elf_arcade_prepare_replay($1)',[id])};
const row=id=>one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[id]);
const board=async(a,g)=>{await actor(a);return one('select public.elf_arcade_leaderboard($1,25)',[g])};
const wallet=a=>one("select coalesce((select balance from elf_admin_private.snowball_wallets where player_id=$1),0)",[a]);

for (const f of ["20261227000110_elfington_continuous_replays.sql","20261227000120_elfington_letter_sort_endurance.sql","20261227000130_elfington_endurance_prefix_v3.sql","20261227000135_elfington_bubble_sorting_endurance.sql"]) await db.exec(fs.readFileSync("supabase/migrations/"+f,"utf8"));

for(const f of ['20261227000140_elfington_knockdown_round_ledger.sql','20261227000150_elfington_village_workshop_endurance.sql']) await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));

await db.exec(fs.readFileSync('supabase/migrations/20261227000160_elfington_snow_district_ledger.sql','utf8'));



await db.exec(fs.readFileSync('supabase/migrations/20261227000170_elfington_word_salad_year_round.sql','utf8'));

for(const f of fs.readdirSync('supabase/migrations').filter(f=>f>='20261227000180'&&f<'20261229000330').sort()) await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));

for(const f of ['20261229000330_elfington_syrup_sort_endurance.sql','20261229000340_elfington_syrup_paid_undo.sql','20261230000900_elfington_arcade_durable_runs.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const open=(id,lease)=>one('select public.elf_arcade_run_open($1,$2)',[id,lease]);const save=(id,lease,rev,req,cp,park=false,end=false)=>one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,$6,$7)',[id,lease,rev,req,JSON.stringify(cp),park,end]);
const m=await start(A,'mahjong'),id=m.attempt_id,lease=randomUUID(),lease2=randomUUID();let r=await open(id,lease);assert.equal(r.revision,0);assert.equal(r.status,'active');
assert.equal((await row(id)).expires_at,'infinity');
await assert.rejects(open(id,lease2),/another screen/);assert.equal((await open(id,lease)).revision,0);
const req=randomUUID(),snap={version:1,trace:[[0,1]],elapsed_ms:20};r=await save(id,lease,0,req,snap);assert.equal(r.revision,1);assert.deepEqual(r.checkpoint,snap);
assert.equal((await save(id,lease,0,req,snap)).revision,1);
assert.equal((await save(id,lease,0,randomUUID(),snap)).conflict,true);
await actor(B);await assert.rejects(open(id,lease),/unavailable/);await assert.rejects(save(id,lease,1,randomUUID(),snap),/unavailable/);assert.equal(await one('select public.elf_arcade_saved_run()'),null);
await actor(A);r=await save(id,lease,1,randomUUID(),snap,true);assert.equal(r.parked,true);assert.equal(r.revision,2);assert.equal((await one('select public.elf_arcade_saved_run()')).attempt_id,id);
await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '3 hours',touched_at=clock_timestamp()-interval '2 hours 59 minutes',ended_at=clock_timestamp()-interval '2 hours 59 minutes' where id=(select max(id) from elf_arcade_private.run_segments where attempt_id=$1)",[id]);await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '3 hours' where id=$1",[id]);
assert.ok(await one("select elf_arcade_private.active_ms_between($1,(select started_at from elf_arcade_private.attempts where id=$1),clock_timestamp())",[id])<61000);
r=await open(id,lease2);assert.deepEqual(r.checkpoint,snap);assert.equal(r.revision,2);assert.equal(r.parked,false);assert.equal((await one('select public.elf_arcade_resume($1)',[id])).status,'active');
await abort(A,id);
const letter=await start(A,'santa-letter-sort'),lid=letter.attempt_id,ll=randomUUID(),ll2=randomUUID();r=await open(lid,ll);assert.equal(r.status,'active');
let ar=await one('select public.elf_arcade_action($1,$2,$3::jsonb)',[lid,randomUUID(),JSON.stringify({type:'begin'})]);
for(let i=0;i<28;i++){
 await new Promise(r=>setTimeout(r,220));const letter=ar.state.letter;ar=await one('select public.elf_arcade_action($1,$2,$3::jsonb)',[lid,randomUUID(),JSON.stringify({type:'sort',zone:letter.zone})]);
}
const before=await wallet(A);r=await save(lid,ll,0,randomUUID(),{version:1},true,true);assert.equal(r.end_requested,true);
const receipt=await one('select public.elf_arcade_cashout_action($1)',[lid]),again=await one('select public.elf_arcade_cashout_action($1)',[lid]);assert.equal(receipt.status,'finished');assert.deepEqual(again,receipt);assert.equal(await wallet(A),before+receipt.tickets_awarded);assert.equal((await one('select public.elf_arcade_saved_run()')).result.attempt_id,lid);assert.equal(await one('select public.elf_arcade_run_ack($1)',[lid]),true);assert.equal(await one('select public.elf_arcade_saved_run()'),null);
const timed=await start(A,'santa-letter-sort'),tid=timed.attempt_id,tlease=randomUUID();await open(tid,tlease);
ar=await one('select public.elf_arcade_action($1,$2,$3::jsonb)',[tid,randomUUID(),JSON.stringify({type:'begin'})]);assert.equal(ar.state.stamps,3);
await save(tid,tlease,0,randomUUID(),{version:1},true,false);
await db.query("update elf_arcade_private.action_state set secret=jsonb_set(secret,'{issued_ms}',to_jsonb((secret->>'issued_ms')::bigint-5700)) where attempt_id=$1",[tid]);
r=await open(tid,randomUUID());assert.equal(r.status,'active');assert.equal(r.state.stamps,2);assert.equal(r.state.score,0);
const pausedLease=await one('select lease_id from elf_arcade_private.run_saves where attempt_id=$1',[tid]);await save(tid,pausedLease,r.revision,randomUUID(),{version:1},true,false);
await db.query("update elf_arcade_private.action_state set secret=jsonb_set(secret,'{issued_ms}',to_jsonb((secret->>'issued_ms')::bigint-30000)) where attempt_id=$1",[tid]);
r=await open(tid,randomUUID());assert.equal(r.status,'finished');assert.equal(r.result.score,0);assert.equal(r.result.tickets_awarded,0);
assert.equal((await one('select public.elf_arcade_saved_run()')).result.attempt_id,tid);await one('select public.elf_arcade_run_ack($1)',[tid]);
for(const game of ['christmas-potion-sort','snowball-knockdown','snow-shoveller']){
 const ledger=await start(A,game),aid=ledger.attempt_id,lease=randomUUID();assert.ok(aid,game);await open(aid,lease);await save(aid,lease,0,randomUUID(),{version:1},true,false);const rr=await one('select public.elf_arcade_resume($1)',[aid]);assert.equal(rr.status,'active',game);assert.equal(rr.game_id,game);assert.equal((await row(aid)).status,'active',game);await open(aid,randomUUID());await abort(A,aid);
}
console.log('PASS real SQL all three ledger resumes stay active instead of settling');
const cookie=await start(A,'north-pole-pizzeria'),cid=cookie.attempt_id,cl=randomUUID();
await open(cid,cl);await assert.rejects(one('select public.elf_arcade_prepare_cashout($1)',[cid]),/unavailable/);
await save(cid,cl,0,randomUUID(),{version:1,elapsed_ms:1,orders:[]});
await assert.rejects(save(cid,cl,1,randomUUID(),{version:1,elapsed_ms:0,orders:[]}),/backwards/);
await save(cid,cl,1,randomUUID(),{version:1,elapsed_ms:1,orders:[]},true,true);
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
let calls=0;
const handler=createReplayHandler({env:key=>({SUPABASE_URL:'https://test.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service'}[key]),fetchImpl:async(url,req)=>{
 const args=JSON.parse(req.body),name=url.split('/').at(-1);try{
 if(name==='elf_arcade_prepare_cashout'){await actor(A);return Response.json(await one('select public.elf_arcade_prepare_cashout($1)',[args.p_attempt_id]));}
 if(name==='elf_arcade_commit_cashout'){calls++;assert.equal(req.headers.authorization,'Bearer service');return Response.json(await one('select public.elf_arcade_commit_cashout($1,$2,$3,$4::jsonb,$5,$6,$7)',[args.p_attempt_id,args.p_actor,args.p_session,JSON.stringify(args.p_trace),args.p_score,args.p_ticks,args.p_eligible]));}
 }catch(e){console.error(e.message);return new Response('',{status:400});}throw Error('Unexpected '+name);
}});
const pay=(id=cid,trace={ticks:1,orders:[]})=>handler(new Request('https://test.invalid',{method:'POST',headers:{authorization:'Bearer test'},body:JSON.stringify({attempt_id:id,trace,cashout:true})}));
const pay1=await pay();assert.equal(pay1.status,200);const cr=await pay1.json();assert.equal(cr.status,'finished');assert.equal(cr.tickets_awarded,0);
const pay2=await pay();assert.equal(pay2.status,200);assert.equal((await pay2.json()).attempt_id,cid);assert.equal(calls,1);
console.log('PASS actual Edge cashout zero Cookie and single trusted DB commit');
await one('select public.elf_arcade_run_ack($1)',[cid]);
const dash=await start(A,'christmas-dash'),did=dash.attempt_id,dl=randomUUID();
const {verifyDashEnduranceReplay}=await import('../../supabase/functions/_shared/arcade-dash-endurance-replay.mjs');
const golden=JSON.parse(fs.readFileSync('tests/arcade/dash-endurance-long-golden.json','utf8')),ticks=golden.trace.ticks-1,trace={ticks,controls:golden.trace.controls.slice(0,ticks)};
await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::bigint)) where id=$1",[did,golden.seed]);
await open(did,dl);await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '10 minutes',touched_at=clock_timestamp() where attempt_id=$1",[did]);await age(did,600);
const proof=verifyDashEnduranceReplay(golden.seed,trace,600000,true);assert.ok(proof.eligible);assert.equal(proof.terminal,'cashout');assert.throws(()=>verifyDashEnduranceReplay(golden.seed,trace,600000),/Incomplete/);
await save(did,dl,0,randomUUID(),{version:1,seed:golden.seed,trace});
await assert.rejects(save(did,dl,1,randomUUID(),{version:1,seed:golden.seed,trace:{ticks:ticks-1,controls:trace.controls.slice(0,-1)}}),/backwards/);
await save(did,dl,1,randomUUID(),{version:1,seed:golden.seed,trace},true,true);
const oldWallet=await wallet(A),cash=await pay(did,trace);assert.equal(cash.status,200);const dr=await cash.json();assert.equal(dr.status,'finished');assert.ok(dr.tickets_awarded>0);
assert.equal((await pay(did,trace)).status,200);assert.equal(await wallet(A),oldWallet+dr.tickets_awarded);assert.equal(calls,2);
console.log('PASS actual Edge > DB positive Dash prefix cashout, monotonic rollback rejected',dr.tickets_awarded);

if(process.env.TEST_INDEPENDENT_SAVES==="1"){
 await db.exec(fs.readFileSync('supabase/migrations/20270101004500_elfington_independent_arcade_saves.sql','utf8'));
 await actor(A);assert.equal((await one('select public.elf_arcade_saved_run($1)',['christmas-dash'])).result.attempt_id,did);
 await one('select public.elf_arcade_run_ack($1)',[did]);
 // Two real active attempts, but only one running lease. A pending receipt
 // from one cabinet cannot replace another cabinet's save.
 const cookie=await start(A,'north-pole-pizzeria'),c=cookie.attempt_id,cl=randomUUID();
 await open(c,cl);const savedCookie=await save(c,cl,0,randomUUID(),{version:1,elapsed_ms:0,orders:[]},true);
 const maze=await start(A,'shift-in-maze'),m=maze.attempt_id,ml=randomUUID();assert.notEqual(c,m);
 assert.equal((await one('select public.elf_arcade_saved_run($1)',['north-pole-pizzeria'])).attempt_id,c);
 await open(m,ml);
 await assert.rejects(open(c,randomUUID()),/Another Arcade game is open/);
 await assert.rejects(start(A,'word-tiles'),/Another Arcade game is open/);
 const ms=await save(m,ml,0,randomUUID(),{version:1},true);
 const words=await start(A,'word-tiles'),w=words.attempt_id,wl=randomUUID();await open(w,wl);
 assert.equal((await one('select public.elf_arcade_saved_run($1)',['shift-in-maze'])).attempt_id,m);
 assert.equal((await one('select public.elf_arcade_saved_run($1)',['word-tiles'])).attempt_id,w);
 assert.equal(await one("select count(*)::int from elf_arcade_private.attempts where status='active' and player_id=$1",[A]),3);
 await actor(B);assert.equal(await one('select public.elf_arcade_saved_run($1)',['north-pole-pizzeria']),null);await assert.rejects(open(c,randomUUID()),/unavailable/);
 const bWord=await start(B,'word-tiles'),bwId=bWord.attempt_id,bwLease=randomUUID();await open(bwId,bwLease);assert.notEqual(bwId,w);
 assert.equal((await one('select public.elf_arcade_saved_run($1)',['word-tiles'])).attempt_id,bwId);
 await actor(A);assert.equal((await one('select public.elf_arcade_saved_run($1)',['word-tiles'])).attempt_id,w);
 assert.equal(await one("select count(*)::int from elf_arcade_private.run_segments t join elf_arcade_private.attempts r on r.id=t.attempt_id where r.game_id='word-tiles' and r.id in ($1,$2) and t.ended_at is null",[w,bwId]),2);
 await save(w,wl,0,randomUUID(),{version:1},true);
 const cl2=randomUUID(),opened=await open(c,cl2);assert.deepEqual(opened.checkpoint,savedCookie.checkpoint);
 await save(c,cl2,opened.revision,randomUUID(),savedCookie.checkpoint,true,true);
 const bw=await wallet(A),cr=await pay(c,{ticks:1,orders:[]});assert.equal(cr.status,200);assert.equal((await pay(c,{ticks:1,orders:[]})).status,200);assert.equal(await wallet(A),bw);
 await one('select public.elf_arcade_run_ack($1)',[c]);assert.equal(await one('select public.elf_arcade_saved_run($1)',['north-pole-pizzeria']),null);
 const ml2=randomUUID(),m2=await open(m,ml2);assert.deepEqual(m2.checkpoint,ms.checkpoint);
 await save(m,ml2,m2.revision,randomUUID(),m2.checkpoint,true);
 const j=await one('select public.elf_jigsaw_begin($1,$2,$3,$4)',['puzzle-01',3,randomUUID(),false]);
 assert.equal(j.status,'active');
 assert.equal((await one('select public.elf_arcade_saved_run($1)',['word-tiles'])).attempt_id,w);
 const wl2=randomUUID(),w2=await open(w,wl2),jsave=()=>one('select public.elf_jigsaw_save_timed($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7)',[j.attempt_id,j.challenge.generation,0,'[]','{}',0,randomUUID()]);
 await assert.rejects(jsave(),/Another Arcade game is open/);await save(w,wl2,w2.revision,randomUUID(),w2.checkpoint,true);assert.equal((await jsave()).status,'active');

 console.log('PASS independent real SQL saves: per-game lookup, three parked attempts, cross-actor denial, concurrent lease blocked, exact resume, repeated cashout once, independent Jigsaw, A and B simultaneous same Word Tiles');
}
console.log('PASS durable server: actor isolation, idempotent save/revision, concurrent lease, >2h pause resume and clock, letter score cash-out once, recovered receipt ack',receipt);await db.close();
