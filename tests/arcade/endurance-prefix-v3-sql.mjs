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
async function age(id,sec){await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-make_interval(secs=>$2),expires_at=clock_timestamp()+interval '1 hour' where id=$1",[id,sec])}

await actor(OLD);await one('select public.elf_arcade_finish(attempt_id,trace) from public.test_arcade_uncapped');
for(const f of ['20261227000000_elfington_matched_week_fairness.sql','20261227000010_elfington_indexed_week_fairness.sql','20261227000020_elfington_fixed_levels.sql','20261227000030_elfington_retryable_native_receipts.sql','20261227000040_elfington_block_breaker_12_stages.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));


for(const f of ['20261227000050_elfington_parcel_stack_endurance.sql','20261227000060_elfington_parcel_line_label.sql','20261227000070_elfington_cookie_creation_endurance.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));


for(const f of ['20261227000080_elfington_jigsaw_table_progress.sql','20261227000090_elfington_jigsaw_telemetry.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));

await db.exec(fs.readFileSync('supabase/migrations/20261227000100_elfington_frostpeak_endurance.sql','utf8'));

for(const f of ['20261227000110_elfington_continuous_replays.sql','20261227000120_elfington_letter_sort_endurance.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const commit=(a,id,t,score,ticks=t.ticks)=>one('select public.elf_arcade_commit_replay($1,$2,$3,$4::jsonb,$5,$6)',[id,a,'1'+a.slice(1),JSON.stringify(t),score,ticks]);
const prepare=async(a,id)=>{await actor(a);return one('select public.elf_arcade_prepare_replay($1)',[id])};
const row=id=>one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[id]);
const board=async(a,g)=>{await actor(a);return one('select public.elf_arcade_leaderboard($1,25)',[g])};
const wallet=a=>one("select coalesce((select balance from elf_admin_private.snowball_wallets where player_id=$1),0)",[a]);
const old=await start(A,'present-stack'),oldCookie=await start(B,'north-pole-pizzeria');
const oldT={ticks:601,controls:'I'+'A'.repeat(300),objective:1,pushes:1,reward_ticks:600,terminal:'out-of-hearts'};
await age(old.attempt_id,11);await prepare(A,old.attempt_id);const oldReceipt=await commit(A,old.attempt_id,oldT,10);
const oldRow=await row(old.attempt_id),oldCookieRow=await row(oldCookie.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261227000130_elfington_endurance_prefix_v3.sql','utf8'));
assert.deepEqual(await row(old.attempt_id),oldRow);assert.deepEqual(await row(oldCookie.attempt_id),oldCookieRow);
assert.equal((await board(A,'present-stack')).personal_best,null);
await age(oldCookie.attempt_id,100);await prepare(B,oldCookie.attempt_id);
const oldC={ticks:90000,orders:[{}, {}, {}, {}],objective:1,reward_ticks:10000,terminal:'out-of-hearts'};
const oldCR=await commit(B,oldCookie.attempt_id,oldC,10);assert.equal(oldCR.score,10);assert.equal(oldCR.reward_policy.rules,'endurance-v2');
const oldAgain=await commit(A,old.attempt_id,oldT,10);assert.equal(oldAgain.reward_policy.rules,oldReceipt.reward_policy.rules);assert.equal(oldAgain.personal_best,oldReceipt.personal_best);
let x=await start(A,'present-stack');assert.equal(x.challenge.rules,'endurance-prefix-v3');assert.equal(x.challenge.seed,old.challenge.seed);assert.equal(x.reward_policy.raw_score_step,10);assert.equal(new Date(x.expires_at).getTime()-new Date(x.started_at).getTime(),8100000);
await age(x.attempt_id,7201);await prepare(A,x.attempt_id);
const p={ticks:432000,controls:'I'+'A'.repeat(215999),objective:2,pushes:3,reward_ticks:3000,terminal:'ranked-cap'};
await assert.rejects(commit(A,x.attempt_id,{...p,ticks:431999,controls:p.controls},20),/Invalid verified endurance replay/);
let balance=await wallet(A),receipt=await commit(A,x.attempt_id,p,20);assert.equal(receipt.ranked_prefix,true);assert.equal(receipt.score,20);assert.equal(receipt.tickets_awarded,2);assert.equal(await wallet(A),balance+2);assert.deepEqual(await commit(A,x.attempt_id,p,20),receipt);
const saved=await row(x.attempt_id);assert.equal(saved.trace.rules,'endurance-prefix-v3');assert.equal(saved.trace.controls,undefined);assert.equal(saved.trace.digest.length,64);
x=await start(A,'north-pole-pizzeria');assert.equal(x.challenge.rules,'endurance-prefix-v3');assert.equal(x.challenge.seed,oldCookie.challenge.seed);assert.equal(x.challenge.prefix_bytes,1040384);assert.equal(x.challenge.max_orders,1200);assert.equal(new Date(x.expires_at).getTime()-new Date(x.started_at).getTime(),8100000);
await age(x.attempt_id,7201);await prepare(A,x.attempt_id);
const c={ticks:7200000,orders:[{}],objective:1,reward_ticks:6000,terminal:'ranked-cap',prefix_reason:'time',last_order_ms:7195000,proof_bytes:100};
await assert.rejects(commit(A,x.attempt_id,{...c,ticks:7199999},10),/Invalid verified cookie prefix score/);
await assert.rejects(commit(A,x.attempt_id,{...c,last_order_ms:7000000},10),/Invalid verified cookie prefix score/);
await assert.rejects(commit(A,x.attempt_id,{...c,ticks:7195000,prefix_reason:'orders'},10),/Invalid verified cookie prefix score/);
await assert.rejects(commit(A,x.attempt_id,{...c,ticks:7195000,prefix_reason:'bytes'},10),/Invalid verified cookie prefix score/);
balance=await wallet(A);receipt=await commit(A,x.attempt_id,c,10);assert.equal(receipt.ranked_prefix,true);assert.equal(receipt.tickets_awarded,1);assert.equal(await wallet(A),balance+1);assert.deepEqual(await commit(A,x.attempt_id,c,10),receipt);
// True engine-generated Cookie proof reaches actual byte threshold before 2h.
// This is not a synthetic service payload: every recipe is decoded and replayed.
const {makeTrace}=await import('./cookie-creation-endurance.mjs');
const {verifyCookieEndurance,PREFIX_BYTES,PREFIX_RULES}=await import('../../supabase/functions/_shared/arcade-cookie-replay-v2.mjs');
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
const seed=19,full=makeTrace(seed,580);let orders=[],prefix=null,bytes=0;
for(const item of full.orders){if(!Object.hasOwn(item,'serve')||item.shape===null)break;orders.push(item);bytes+=JSON.stringify(item).length+1;const n=JSON.stringify({ticks:item.serve,orders:[]}).length+bytes-1;if(n>=PREFIX_BYTES){prefix={ticks:item.serve,orders};break;}}
assert.ok(prefix);const verified=verifyCookieEndurance(seed,prefix,prefix.ticks+100,PREFIX_RULES);assert.equal(verified.terminal,'ranked-cap');assert.equal(verified.prefixReason,'bytes');assert.ok(verified.proofBytes>=PREFIX_BYTES&&verified.proofBytes<=1048576);assert.throws(()=>verifyCookieEndurance(seed,prefix,prefix.ticks+100),/Invalid|not complete/);
const tooEarly={ticks:prefix.orders.at(-2).serve,orders:prefix.orders.slice(0,-1)};assert.throws(()=>verifyCookieEndurance(seed,tooEarly,tooEarly.ticks+100,PREFIX_RULES),/ranked proof limit/);
await db.query("update elf_arcade_private.ranked_week_challenges set challenge=jsonb_set(challenge,'{seed}',to_jsonb($1::bigint)) where game_id='north-pole-pizzeria' and validator='cookie-co-replay-v1'",[seed]);
x=await start(A,'north-pole-pizzeria');await age(x.attempt_id,Math.ceil(prefix.ticks/1000)+1);
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const args=JSON.parse(opts.body);if(url.endsWith('elf_arcade_prepare_replay'))return new Response(JSON.stringify(await prepare(A,args.p_attempt_id)));
 if(url.endsWith('elf_arcade_commit_replay'))return new Response(JSON.stringify(await commit(A,args.p_attempt_id,args.p_trace,args.p_score,args.p_ticks)));throw Error('Unexpected RPC');
}});
const request=()=>new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:x.attempt_id,trace:prefix})});
let res=await handler(request());receipt=await res.json();assert.equal(res.status,200,JSON.stringify(receipt));assert.equal(receipt.score,verified.score);assert.equal(receipt.ranked_prefix,true);assert.equal(receipt.tickets_awarded,Math.floor(verified.score/10));assert.equal(receipt.ranked_prefix_reason,'bytes');assert.deepEqual(await (await handler(request())).json(),receipt);
console.log('PASS actual Cookie byte-limit prefix',JSON.stringify({orders:prefix.orders.length,ticks:prefix.ticks,proofBytes:verified.proofBytes,score:receipt.score,tickets:receipt.tickets_awarded}));
console.log('PASS Parcel/Cookie v3 SQL prefix bounds, no early prefix, legacy isolation, matching seed, exact reward and idempotent receipt.');
await db.close();
