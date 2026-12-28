const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
const db=new PGlite();await db.waitReady;
const files=['tests/sql/elfington-ammo-setup.sql', 'supabase/migrations/20261224090000_elfington_separate_snowballs.sql', 'supabase/migrations/20261224090500_elfington_refund_report.sql', 'supabase/migrations/20261225000500_elfington_arcade_ranked.sql', 'supabase/migrations/20261225000600_elfington_arcade_actions.sql', 'supabase/migrations/20261225000610_elfington_word_dictionary_part1.sql', 'supabase/migrations/20261225000611_elfington_word_dictionary_part2.sql', 'supabase/migrations/20261225000700_elfington_arcade_more_puzzles.sql', 'supabase/migrations/20261225000800_elfington_arcade_word_salad.sql', 'supabase/migrations/20261225000900_elfington_arcade_fourfold.sql', 'supabase/migrations/20261225001000_elfington_arcade_shift_maze.sql', 'supabase/migrations/20261225001100_elfington_arcade_festive_blocks.sql', 'supabase/migrations/20261225001200_elfington_arcade_weekly_bonus.sql', 'supabase/migrations/20261225001300_elfington_arcade_letter_sort.sql', 'supabase/migrations/20261225001400_elfington_arcade_jigsaw.sql', 'supabase/migrations/20261225001500_elfington_arcade_replay_gateway.sql', 'supabase/migrations/20261225001600_elfington_arcade_cookie_replay.sql', 'supabase/migrations/20261225001700_elfington_arcade_chimney_stack_replay.sql', 'supabase/migrations/20261225001800_elfington_arcade_sorting_replay.sql', 'supabase/migrations/20261225001900_elfington_arcade_knockdown_replay.sql', 'supabase/migrations/20261225002000_elfington_arcade_bubble_replay.sql', 'supabase/migrations/20261225002100_elfington_arcade_five_replays.sql', 'supabase/migrations/20261225002200_elfington_arcade_final_replays.sql', 'supabase/migrations/20261225002300_elfington_arcade_rotation.sql', 'supabase/migrations/20261225063240_elfington_uncapped_verified_ticket_rewards.sql'];
for(const f of files)await db.exec(fs.readFileSync(f,'utf8').replace(/^\\set.*$/gm,''));
await db.exec(fs.readFileSync('tests/sql/elfington-arcade-uncapped-policy.sql','utf8').replace(/^\\set.*$/gm,''));
for(const f of ['20261225234600_elfington_performance_ticket_policy_v2.sql','20261226010300_elfington_score_ticket_policy_v3.sql','20261226011500_elfington_arcade_common_score_v4.sql','20261226011510_elfington_arcade_pinned_score_resume.sql','20261226235959_elfington_arcade_ranked_pause.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const one=async(sql,params=[])=>{const {rows}=await db.query(sql,params);assert.equal(rows.length,1,sql);return Object.values(rows[0])[0]};
const A='00000000-0000-0000-0000-000000000001',B='00000000-0000-0000-0000-000000000002',OLD='00000000-0000-0000-0000-000000000015';
async function actor(a){await one("select set_config('request.jwt.claim.sub',$1,false)",[a]);await one("select set_config('request.jwt.claim.session_id',$1,false)",['1'+a.slice(1)])}
async function prior(a){await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '3 hours') where player_id=$1 and status<>'active'",[a])}
async function start(a,g){await actor(a);await prior(a);return one('select public.elf_arcade_start($1,$2)',[g,randomUUID()])}
async function abort(a,id){await actor(a);return one('select public.elf_arcade_abandon($1)',[id])}
async function age(id,sec){await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-make_interval(secs=>$2),expires_at=clock_timestamp()+interval '1 hour' where id=$1",[id,sec])}

await actor(OLD);await one('select public.elf_arcade_finish(attempt_id,trace) from public.test_arcade_uncapped');
for(const f of ['20261227000000_elfington_matched_week_fairness.sql','20261227000010_elfington_indexed_week_fairness.sql','20261227000020_elfington_fixed_levels.sql','20261227000030_elfington_retryable_native_receipts.sql','20261227000040_elfington_block_breaker_12_stages.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));

import {makeTrace} from './cookie-creation-endurance.mjs';
import {createReplayHandler} from '../../supabase/functions/arcade-verify-replay/handler.mjs';
for(const f of ['20261227000050_elfington_parcel_stack_endurance.sql','20261227000060_elfington_parcel_line_label.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const game='north-pole-pizzeria',wallet=a=>one("select coalesce((select balance from elf_admin_private.snowball_wallets where player_id=$1),0)",[a]);
const row=id=>one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[id]);
const prepare=async(a,id)=>{await actor(a);return one('select public.elf_arcade_prepare_replay($1)',[id])};
const commit=(a,id,trace,score,ticks=trace.ticks)=>one('select public.elf_arcade_commit_replay($1,$2,$3,$4::jsonb,$5,$6)',[id,a,'1'+a.slice(1),JSON.stringify(trace),score,ticks]);
const board=async a=>{await actor(a);return one("select public.elf_arcade_leaderboard('north-pole-pizzeria',25)")};
const old=await start(A,game),inFlight=await start(B,game);assert.equal(old.challenge.duration_ms,180000);assert.equal(old.reward_policy.raw_score_step,200);
const legacy={ticks:180000,orders:[{},{}],reward_ticks:180000};await age(old.attempt_id,181);await prepare(A,old.attempt_id);
const oldReceipt=await commit(A,old.attempt_id,legacy,400),before=await row(old.attempt_id),activeBefore=await row(inFlight.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261227000070_elfington_cookie_creation_endurance.sql','utf8'));
assert.deepEqual(await row(old.attempt_id),before);assert.deepEqual(await row(inFlight.attempt_id),activeBefore);
assert.equal((await board(A)).personal_best,null);
await age(inFlight.attempt_id,181);await prepare(B,inFlight.attempt_id);const legacyB=await commit(B,inFlight.attempt_id,legacy,400);assert.equal(legacyB.score,oldReceipt.score);
const first=await start(A,game);assert.equal(first.challenge.rules,'endurance-v2');assert.equal(first.challenge.max_ms,7200000);assert.equal(first.challenge.max_bytes,1048576);assert.equal(first.challenge.seed,old.challenge.seed);assert.equal(first.reward_policy.raw_score_step,10);
const trace=makeTrace(first.challenge.seed),elapsed=Math.ceil(trace.ticks/1000)+2;await age(first.attempt_id,elapsed);
let committed;
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const args=JSON.parse(opts.body);
 if(url.endsWith('elf_arcade_prepare_replay')){try{return new Response(JSON.stringify(await prepare(A,args.p_attempt_id)))}catch(e){console.error(e.message);return new Response('{}',{status:409})}}
 if(url.endsWith('elf_arcade_commit_replay')){assert.equal(opts.headers.apikey,'service');committed=args;try{return new Response(JSON.stringify(await commit(A,args.p_attempt_id,args.p_trace,args.p_score,args.p_ticks)))}catch(e){console.error(e);return new Response('{}',{status:409})}}throw Error('Unexpected RPC');
}});
const request=(id,t)=>new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace:t})});
const pauseId=randomUUID();await actor(A);await one('select public.elf_arcade_pause($1,$2)',[first.attempt_id,pauseId]);
let res=await handler(request(first.attempt_id,trace));assert.equal(res.status,409);assert.equal(committed,undefined);
await db.query("update elf_arcade_private.attempt_pauses set started_at=clock_timestamp()-interval '10 seconds' where attempt_id=$1",[first.attempt_id]);
await one('select public.elf_arcade_unpause($1,$2)',[first.attempt_id,pauseId]);
res=await handler(request(first.attempt_id,trace));assert.equal(res.status,422);
await age(first.attempt_id,elapsed+11);await new Promise(resolve=>setTimeout(resolve,1100));
let balance=await wallet(A);res=await handler(request(first.attempt_id,trace));const receipt=await res.json();assert.equal(res.status,200,JSON.stringify(receipt));assert.equal(receipt.score,62);assert.equal(receipt.tickets_awarded,6);assert.equal(receipt.personal_best,62);assert.equal(await wallet(A),balance+6);
assert.equal((await board(A)).personal_best,62);assert.equal((await board(B)).personal_best,null);
assert.deepEqual(await (await handler(request(first.attempt_id,trace))).json(),receipt);assert.equal(await wallet(A),balance+6);
const saved=await row(first.attempt_id);assert.equal(saved.trace.rules,'endurance-v2');assert.equal(saved.trace.terminal,'out-of-hearts');assert.equal(saved.trace.objective,6);assert.equal(saved.trace.digest.length,64);assert.equal(saved.trace.orders,9);
const oldAgain=await commit(A,old.attempt_id,legacy,400);assert.deepEqual(oldAgain.reward_policy,oldReceipt.reward_policy);assert.equal(oldAgain.personal_best,oldReceipt.personal_best);
const second=await start(A,game);assert.equal(second.challenge.seed,first.challenge.seed);await age(second.attempt_id,elapsed);await prepare(A,second.attempt_id);
const actual=committed.p_trace;
await assert.rejects(commit(A,second.attempt_id,{...actual,terminal:'time_limit'},62),/Invalid verified cookie endurance replay/);
await assert.rejects(commit(A,second.attempt_id,{...actual,objective:7},62),/Invalid verified cookie endurance score/);
await assert.rejects(commit(A,second.attempt_id,actual,63),/Invalid verified cookie endurance score/);
await assert.rejects(commit(A,second.attempt_id,{...actual,reward_ticks:0},62),/Invalid verified cookie endurance score/);
await new Promise(resolve=>setTimeout(resolve,1100));balance=await wallet(A);res=await handler(request(second.attempt_id,trace));assert.equal(res.status,200);assert.equal((await res.json()).tickets_awarded,6);assert.equal(await wallet(A),balance+6);
const master=await start(A,game),masterTrace=makeTrace(master.challenge.seed,101);await age(master.attempt_id,Math.ceil(masterTrace.ticks/1000)+2);await new Promise(resolve=>setTimeout(resolve,1100));balance=await wallet(A);res=await handler(request(master.attempt_id,masterTrace));const masterReceipt=await res.json();assert.equal(res.status,200,JSON.stringify(masterReceipt));assert.equal(masterReceipt.score,2948);assert.equal(masterReceipt.tickets_awarded,294);assert.equal(await wallet(A),balance+294);assert.equal((await board(A)).personal_best,2948);const masterMeta=committed.p_trace;assert.equal(masterMeta.objective,101);const masterRetry=await start(A,game);await age(masterRetry.attempt_id,Math.ceil(masterTrace.ticks/1000)+2);await prepare(A,masterRetry.attempt_id);await assert.rejects(commit(A,masterRetry.attempt_id,masterMeta,2950),/Invalid verified cookie endurance score/);await abort(A,masterRetry.attempt_id);console.log('PASS Cookie Creation master tier: 101 legal cookies, Edge + authoritative SQL 2948 points/294 Tickets; legacy uncapped score rejected.');
const blank=await start(A,game),empty=makeTrace(blank.challenge.seed,0);await age(blank.attempt_id,Math.ceil(empty.ticks/1000)+1);balance=await wallet(A);res=await handler(request(blank.attempt_id,empty));assert.equal(res.status,200);const zero=await res.json();assert.equal(zero.score,0);assert.equal(zero.tickets_awarded,0);assert.equal(await wallet(A),balance);
const expired=await start(A,game);await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '3 hours',expires_at=clock_timestamp()-interval '1 hour' where id=$1",[expired.attempt_id]);res=await handler(request(expired.attempt_id,trace));assert.equal(res.status,409);
console.log('PASS Cookie Creation SQL + actual Edge replay: legacy receipts preserved, separate leaderboard, pinned same seed, 62 pts/6 tickets, pause timing, retries idempotent, repeat pays, forged metadata rejected, blank terminal 0, expiry blocked.');
await db.close();
