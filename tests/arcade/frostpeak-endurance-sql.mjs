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
const game='tiny-ski-run',row=id=>one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[id]);
const prepare=async(a,id)=>{await actor(a);return one('select public.elf_arcade_prepare_replay($1)',[id])};
const commit=(a,id,t,score,ticks=t.ticks)=>one('select public.elf_arcade_commit_replay($1,$2,$3,$4::jsonb,$5,$6)',[id,a,'1'+a.slice(1),JSON.stringify(t),score,ticks]);
const board=async a=>{await actor(a);return one("select public.elf_arcade_leaderboard('tiny-ski-run',25)")};
const wallet=a=>one("select coalesce((select balance from elf_admin_private.snowball_wallets where player_id=$1),0)",[a]);
const old=await start(A,game),inFlight=await start(B,game);assert.equal(old.challenge.version,'ski-replay-v1');assert.equal(old.challenge.max_ticks,9600);assert.equal(old.reward_policy.raw_score_step,250);
await age(old.attempt_id,161);await prepare(A,old.attempt_id);
const oldTrace={ticks:9600,actions:[[0,1],[30,0],[60,-1],[90,0]],objective:5,reward_ticks:9600};
const oldReceipt=await commit(A,old.attempt_id,oldTrace,2500);assert.equal(oldReceipt.status,'finished');assert.equal(oldReceipt.score,100);
const savedOld=await row(old.attempt_id),savedActive=await row(inFlight.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261227000100_elfington_frostpeak_endurance.sql','utf8'));
assert.deepEqual(await row(old.attempt_id),savedOld);assert.deepEqual(await row(inFlight.attempt_id),savedActive);
assert.equal((await board(A)).rows.length,0);
await age(inFlight.attempt_id,161);await prepare(B,inFlight.attempt_id);assert.equal((await commit(B,inFlight.attempt_id,oldTrace,2500)).score,100);
const x=await start(A,game),ch=x.challenge;
assert.equal(ch.version,'ski-endurance-replay-v2');assert.equal(ch.rules,'endurance-v2');assert.equal(ch.seed,old.challenge.seed);assert.equal(ch.max_ticks,432000);assert.equal(ch.tick_hz,60);assert.equal(ch.max_bytes,1048576);assert.equal(x.reward_policy.raw_score_step,250);
assert.equal(new Date(x.expires_at).getTime()-new Date(x.started_at).getTime(),8100000);
const prefix={ticks:432000,controls:'Pp'.repeat(432000),objective:70,metres:250,terminal:'ranked-cap',reward_ticks:432000},raw=2000;
await age(x.attempt_id,7201);await prepare(A,x.attempt_id);
await assert.rejects(commit(A,x.attempt_id,{...prefix,ticks:431999,reward_ticks:431999,controls:prefix.controls.slice(2)},raw),/Invalid verified Frostpeak replay/);
await assert.rejects(commit(A,x.attempt_id,{...prefix,terminal:'time_limit'},raw),/Invalid verified Frostpeak replay/);
await assert.rejects(commit(A,x.attempt_id,{...prefix,controls:prefix.controls.slice(2)},raw),/Invalid verified Frostpeak replay/);
await assert.rejects(commit(A,x.attempt_id,{...prefix,metres:251},raw),/Invalid verified Frostpeak score/);
await assert.rejects(commit(A,x.attempt_id,{...prefix,extra:1},raw),/Invalid verified Frostpeak replay/);
let balance=await wallet(A);const receipt=await commit(A,x.attempt_id,prefix,raw);
assert.equal(receipt.status,'finished');assert.equal(receipt.score,80);assert.equal(receipt.tickets_awarded,8);assert.equal(receipt.ranked_prefix,true);assert.equal(receipt.verified_ticks,432000);assert.equal(await wallet(A),balance+8);
assert.deepEqual(await commit(A,x.attempt_id,prefix,raw),receipt);assert.equal(await wallet(A),balance+8);
const settled=await row(x.attempt_id);assert.equal(settled.trace.terminal,'ranked-cap');assert.equal(settled.trace.digest.length,64);assert.equal(settled.trace.controls,undefined);
assert.equal((await board(A)).personal_best,80);assert.equal((await board(B)).personal_best,null);
const legacyAgain=await commit(A,old.attempt_id,oldTrace,2500);assert.equal(legacyAgain.score,oldReceipt.score);assert.equal(legacyAgain.personal_best,oldReceipt.personal_best);assert.deepEqual(legacyAgain.reward_policy,oldReceipt.reward_policy);
// Genuine early wipeout still settles; less than 30 steering ticks cannot pay.
let y=await start(A,game);assert.equal(y.challenge.seed,ch.seed);await age(y.attempt_id,31);await prepare(A,y.attempt_id);
let wipe={ticks:1800,controls:'Po'.repeat(1800),objective:5,metres:125,terminal:'wipeout',reward_ticks:0};
balance=await wallet(A);let result=await commit(A,y.attempt_id,wipe,250);assert.equal(result.score,0);assert.equal(result.tickets_awarded,0);assert.equal(result.ranked_prefix,false);assert.equal(await wallet(A),balance);
y=await start(A,game);await age(y.attempt_id,31);await prepare(A,y.attempt_id);
wipe={...wipe,reward_ticks:60};result=await commit(A,y.attempt_id,wipe,250);assert.equal(result.score,10);assert.equal(result.tickets_awarded,1);assert.equal(result.ranked_prefix,false);assert.equal(result.verified_ticks,1800);
// Actual engine proof (not a synthetic service payload) through the Edge handler
// and migrated prepare/commit SQL, with the known deterministic seed configured
// solely in the isolated fixture.
const golden=JSON.parse(fs.readFileSync('tests/arcade/frostpeak-v2-golden.json','utf8'));
await db.query("update elf_arcade_private.ranked_week_challenges set challenge=jsonb_set(challenge,'{seed}',to_jsonb($1::bigint)) where game_id='tiny-ski-run' and validator='ski-endurance-replay-v2'",[golden.seed]);
const actual=await start(A,game);assert.equal(actual.challenge.seed,golden.seed);
await age(actual.attempt_id,Math.ceil(golden.trace.ticks/60)+1);
const {verifySkiReplay}=await import('../../supabase/functions/_shared/arcade-ski-endurance-replay.mjs');
assert.deepEqual(verifySkiReplay(golden.seed,golden.trace,golden.trace.ticks*1000/60+100),golden.verified);
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const args=JSON.parse(opts.body);
 if(url.endsWith('elf_arcade_prepare_replay'))return new Response(JSON.stringify(await prepare(A,args.p_attempt_id)));
 if(url.endsWith('elf_arcade_commit_replay')){assert.equal(opts.headers.apikey,'service');return new Response(JSON.stringify(await commit(A,args.p_attempt_id,args.p_trace,args.p_score,args.p_ticks)));}
 throw Error('Unexpected RPC');
}});
const request=()=>new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:actual.attempt_id,trace:golden.trace})});
let res=await handler(request()),actualReceipt=await res.json();assert.equal(res.status,200,JSON.stringify(actualReceipt));assert.equal(actualReceipt.score,Math.floor(golden.verified.score/25));assert.equal(actualReceipt.tickets_awarded,Math.floor(golden.verified.score/250));assert.equal(actualReceipt.ranked_prefix,false);assert.equal(actualReceipt.verified_ticks,golden.trace.ticks);
assert.deepEqual(await (await handler(request())).json(),actualReceipt);
console.log('PASS actual Frostpeak Edge/SQL wipeout: raw '+golden.verified.score+', '+actualReceipt.score+' displayed points, '+actualReceipt.tickets_awarded+' tickets.');
console.log('PASS Frostpeak v2 SQL: legacy active and receipts unchanged, matched seed new version, prefix exact cap 80 pts/8 tickets duplicate-safe, wipeout payout and idle exclusion, compact digest, isolated highscore, 2h15 reservation.');
await db.close();
