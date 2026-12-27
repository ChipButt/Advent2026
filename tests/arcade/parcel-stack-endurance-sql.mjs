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
// SQL boundary regression. Trusted service payloads are synthetic here;
// separate engine/Edge tests prove actual deterministic game outputs.
const wallet=a=>one("select coalesce((select balance from elf_admin_private.snowball_wallets where player_id=$1),0)",[a]);
const row=id=>one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[id]);
const prepare=async(a,id)=>{await actor(a);return one('select public.elf_arcade_prepare_replay($1)',[id])};
const commit=(a,id,trace,score,ticks=trace.ticks)=>one('select public.elf_arcade_commit_replay($1,$2,$3,$4::jsonb,$5,$6)',[id,a,'1'+a.slice(1),JSON.stringify(trace),score,ticks]);
const packed=(ticks,objective,terminal='out-of-hearts',reward_ticks=ticks,pushes=reward_ticks>0?1:0)=>({ticks,controls:'I'+'A'.repeat(Math.ceil(ticks/2)-1),objective,terminal,reward_ticks,pushes});
const points=n=>10*n+5*(Math.floor(n/2)*(Math.floor(n/2)-1)+(n%2)*Math.floor(n/2));
async function board(a){await actor(a);return one("select public.elf_arcade_leaderboard('present-stack',25)")}
async function policy(a){await actor(a);const c=await one('select public.elf_arcade_catalog()');return c.games.find(g=>g.id==='present-stack').reward_policy}
const legacyTrace={ticks:7200,actions:[[0,1],[1,0],[2,2],[3,0]],objective:2,reward_ticks:7200};
assert.equal((await policy(A)).raw_score_step,2500);
const old=await start(A,'present-stack'),inFlight=await start(B,'present-stack');
assert.equal(old.challenge.max_ticks,7200);assert.equal(old.challenge.seed,inFlight.challenge.seed);
assert.equal(old.reward_policy.raw_score_step,2500);
await age(old.attempt_id,121);await prepare(A,old.attempt_id);
const before=await wallet(A),oldReceipt=await commit(A,old.attempt_id,legacyTrace,5000);
assert.equal(oldReceipt.score,20);assert.equal(oldReceipt.tickets_awarded,2);assert.equal(await wallet(A),before+2);
const original=await row(old.attempt_id),oldActive=await row(inFlight.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261227000050_elfington_parcel_stack_endurance.sql','utf8'));
assert.deepEqual(await row(old.attempt_id),original);assert.deepEqual(await row(inFlight.attempt_id),oldActive);
assert.equal((await board(A)).rows.length,0);assert.equal((await board(A)).personal_best,null);
assert.equal((await policy(A)).raw_score_step,10);assert.equal((await policy(A)).rules,'endurance-v2');
// Existing active v1 attempt remains verifiable and old receipts retain old policy.
await age(inFlight.attempt_id,121);await prepare(B,inFlight.attempt_id);
const legacyB=await commit(B,inFlight.attempt_id,legacyTrace,7500);assert.equal(legacyB.score,30);assert.equal(legacyB.tickets_awarded,3);
assert.equal(legacyB.reward_policy.raw_score_step,2500);assert.equal((await board(B)).rows.length,0);
const first=await start(A,'present-stack');
assert.equal(first.challenge.rules,'endurance-v2');assert.equal(first.challenge.max_ticks,432000);
assert.equal(first.challenge.tick_hz,60);assert.equal(first.challenge.seed,old.challenge.seed);
assert.equal(first.reward_policy.raw_score_step,10);
const t=packed(601,1);
await age(first.attempt_id,11);await prepare(A,first.attempt_id);
await db.exec('set role authenticated');
await assert.rejects(commit(A,first.attempt_id,t,10),/permission denied/i);
await db.exec('reset role');
await assert.rejects(commit(A,first.attempt_id,{...t,terminal:'time_limit'},10),/Invalid verified endurance replay/);
await assert.rejects(commit(A,first.attempt_id,{...t,controls:t.controls.slice(0,-1)+'J'},10),/Invalid verified endurance replay/);
await assert.rejects(commit(A,first.attempt_id,{...t,controls:t.controls.slice(1)},10),/Invalid verified endurance replay/);
await assert.rejects(commit(A,first.attempt_id,{...t,extra:1},10),/Invalid verified endurance replay/);
await assert.rejects(commit(A,first.attempt_id,{...t,reward_ticks:602},10),/Invalid verified replay activity|Invalid verified endurance score/);
await assert.rejects(commit(A,first.attempt_id,{...t,objective:1201},10),/Invalid verified endurance score/);
const {pushes:_,...missingPushes}=t;
await assert.rejects(commit(A,first.attempt_id,missingPushes,10),/Invalid verified endurance replay/);
await assert.rejects(commit(A,first.attempt_id,{...t,pushes:0},10),/Invalid verified endurance score/);
await assert.rejects(commit(A,first.attempt_id,{...t,pushes:602},10),/Invalid verified endurance score/);
await assert.rejects(commit(A,first.attempt_id,{...t,pushes:'1'},10),/Invalid verified endurance replay/);
await assert.rejects(commit(A,first.attempt_id,t,15),/Invalid verified endurance score/);
await assert.rejects(commit(A,first.attempt_id,packed(7200,1),10),/Invalid verified endurance replay/);
let balance=await wallet(A);
const firstReceipt=await commit(A,first.attempt_id,t,10);
assert.equal(firstReceipt.score,10);assert.equal(firstReceipt.tickets_awarded,1);assert.equal(firstReceipt.personal_best,10);
assert.equal(firstReceipt.reward_policy.raw_score_step,10);assert.equal(await wallet(A),balance+1);
assert.deepEqual(await commit(A,first.attempt_id,t,10),firstReceipt);
const saved=await row(first.attempt_id);assert.equal(saved.trace.rules,'endurance-v2');assert.equal(saved.trace.terminal,t.terminal);
assert.equal(saved.trace.objective,1);assert.equal(saved.trace.pushes,1);assert.equal(saved.trace.digest.length,64);assert.equal('controls' in saved.trace,false);
// No current v2 receipt can supplant a v1 personal best.
const oldAgain=await commit(A,old.attempt_id,legacyTrace,5000);
assert.equal(oldAgain.personal_best,20);assert.equal(oldAgain.score,oldReceipt.score);assert.equal(oldAgain.tickets_awarded,oldReceipt.tickets_awarded);
assert.equal(oldAgain.reward_policy.raw_score_step,2500);assert.equal((await board(A)).personal_best,10);

// Repeat payout: same matched seed and same qualifying result pay each run,
// but an identical verification retry never pays twice.
for(let k=0;k<2;k++){
 const next=await start(A,'present-stack');assert.equal(next.challenge.seed,first.challenge.seed);
 await age(next.attempt_id,121);await prepare(A,next.attempt_id);
 const trace=packed(7210,3,'stack-overflow'),priorBalance=await wallet(A);
 const rr=await commit(A,next.attempt_id,trace,points(3));
 assert.equal(rr.score,35);assert.equal(rr.tickets_awarded,3);assert.equal(rr.personal_best,35);assert.equal(await wallet(A),priorBalance+3);
 assert.deepEqual(await commit(A,next.attempt_id,trace,points(3)),rr);
}
assert.equal((await board(A)).rows.length,1);assert.equal((await board(A)).personal_best,35);
assert.equal((await board(B)).personal_best,null);
// Actual terminal with no verified input remains a non-paying result, not
// an eligibility bypass. Edge computes reward_ticks; service guard will not
// pay a zero-activity row count.
const idle=await start(B,'present-stack');await age(idle.attempt_id,123);await prepare(B,idle.attempt_id);
const zero=await commit(B,idle.attempt_id,packed(7300,1,'out-of-hearts',0),10);assert.equal(zero.score,0);assert.equal(zero.tickets_awarded,0);

// A genuine push alone cannot earn points, even with verified activity.
const pushOnly=await start(B,'present-stack');await age(pushOnly.attempt_id,123);await prepare(B,pushOnly.attempt_id);
const noRow=await commit(B,pushOnly.attempt_id,packed(7300,0),0);assert.equal(noRow.score,0);assert.equal(noRow.tickets_awarded,0);
assert.equal((await row(pushOnly.attempt_id)).trace.pushes,1);

// The existing two-hour attempt expiry remains. A technical-limit trace may
// never be accepted as a terminal even if the input is otherwise well formed.
const big=await start(A,'present-stack');await age(big.attempt_id,7191);await prepare(A,big.attempt_id);
const bigTrace=packed(431400,1100,'stack-overflow');
assert.equal(bigTrace.controls.length,215700);assert.ok(points(1100)>1000000&&points(1100)<2000000);
await assert.rejects(commit(A,big.attempt_id,packed(432001,1100),points(1100)),/Invalid verified endurance replay/);
const bigReceipt=await commit(A,big.attempt_id,bigTrace,points(1100));
assert.equal(bigReceipt.score,points(1100));assert.equal(bigReceipt.tickets_awarded,Math.floor(points(1100)/10));
assert.equal((await row(big.attempt_id)).trace.controls,undefined);
console.log('Parcel Stack Endurance SQL: old v1 attempts/receipts preserved; separate current leaderboard; 10 points per ticket, repeat awards, compact canonical validation, real push and cleared-row eligibility, true terminals, bounded 2h proof, no duplicate payout.');
const beforeLabel=await one("select to_jsonb(g) from elf_arcade_private.games g where id='present-stack'");
const attemptsBefore=await one("select jsonb_agg(to_jsonb(a) order by id) from elf_arcade_private.attempts a where game_id='present-stack'");
await db.exec(fs.readFileSync('supabase/migrations/20261227000060_elfington_parcel_line_label.sql','utf8'));
assert.deepEqual(await one("select to_jsonb(g) from elf_arcade_private.games g where id='present-stack'"),{...beforeLabel,label:'Parcel Line'});
assert.deepEqual(await one("select jsonb_agg(to_jsonb(a) order by id) from elf_arcade_private.attempts a where game_id='present-stack'"),attemptsBefore);
await actor(A);assert.equal((await one('select public.elf_arcade_catalog()')).games.find(g=>g.id==='present-stack').label,'Parcel Line');
console.log('Parcel Line display name preserved stable ID, policy and every prior receipt.');
await db.close();
