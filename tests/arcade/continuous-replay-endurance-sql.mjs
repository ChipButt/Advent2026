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
const commit=(a,id,t,score,ticks=t.ticks)=>one('select public.elf_arcade_commit_replay($1,$2,$3,$4::jsonb,$5,$6)',[id,a,'1'+a.slice(1),JSON.stringify(t),score,ticks]);
const prepare=async(a,id)=>{await actor(a);return one('select public.elf_arcade_prepare_replay($1)',[id])};
const row=id=>one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[id]);
const board=async(a,g)=>{await actor(a);return one('select public.elf_arcade_leaderboard($1,25)',[g])};
const wallet=a=>one("select coalesce((select balance from elf_admin_private.snowball_wallets where player_id=$1),0)",[a]);
const old=await start(A,'christmas-dash'),inFlight=await start(B,'snowy-crossing');
await age(old.attempt_id,121);await prepare(A,old.attempt_id);
const oldTrace={ticks:7200,actions:[[0,1]],reward_ticks:300};
const oldReceipt=await commit(A,old.attempt_id,oldTrace,5000);assert.equal(oldReceipt.score,20);
const original=await row(old.attempt_id),activeBefore=await row(inFlight.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261227000110_elfington_continuous_replays.sql','utf8'));
assert.deepEqual(await row(old.attempt_id),original);assert.deepEqual(await row(inFlight.attempt_id),activeBefore);
assert.equal((await board(A,'christmas-dash')).personal_best,null);
await age(inFlight.attempt_id,161);await prepare(B,inFlight.attempt_id);
const legacy=await commit(B,inFlight.attempt_id,{ticks:9600,actions:[[0,1]],objective:10,reward_ticks:100},800);assert.equal(legacy.score,100);
const cases=[
 ['christmas-dash','dash-endurance-replay-v2',1,1400000,300000,2500,{gifts:20000}],
 ['snowy-crossing','crossing-endurance-replay-v2',1,11000,8000,80,{parcels:200}],
 ['block-breaker','block-breaker-replay-v2',2,100000,421,600,{}],
 ['santa-invaders','invaders-replay-v2',2,6000000,150000,350,{}],
 ['chimney-drop-in','chimney-endurance-replay-v2',2,5500000,21000,3000,{}],
];
for(const [g,v,width,score,objective,step,extra] of cases){
 const x=await start(A,g);assert.equal(x.challenge.version,v);assert.equal(x.challenge.rules,'endurance-v2');assert.equal(x.challenge.max_ticks,432000);assert.equal(x.challenge.max_bytes,1048576);assert.equal(x.challenge.ranked_policy,'matched-week-v1');assert.equal(x.reward_policy.raw_score_step,step);assert.equal(new Date(x.expires_at).getTime()-new Date(x.started_at).getTime(),8100000);
 if(g==='christmas-dash')assert.equal(x.challenge.seed,old.challenge.seed);
 if(g==='snowy-crossing')assert.equal(x.challenge.seed,inFlight.challenge.seed);
 const prefix={ticks:432000,controls:'A'.repeat(width*432000),objective,reward_ticks:432000,terminal:'ranked-cap',eligible:true,...extra};
 await age(x.attempt_id,7201);await prepare(A,x.attempt_id);
 // This is a trusted-service SQL boundary fixture only, not a claimed physics run.
 await assert.rejects(commit(A,x.attempt_id,{...prefix,ticks:431999,reward_ticks:431999,controls:prefix.controls.slice(width)},score),/Invalid verified continuous replay/);
 await assert.rejects(commit(A,x.attempt_id,{...prefix,terminal:'time_limit'},score),/Invalid verified continuous replay/);
 await assert.rejects(commit(A,x.attempt_id,{...prefix,controls:prefix.controls.slice(width)},score),/Invalid verified continuous replay/);
 const balance=await wallet(A),receipt=await commit(A,x.attempt_id,prefix,score);assert.equal(receipt.score,Math.floor(score*10/step));assert.equal(receipt.tickets_awarded,Math.floor(score/step));assert.equal(receipt.ranked_prefix,true);assert.equal(receipt.verified_ticks,432000);assert.equal(await wallet(A),balance+receipt.tickets_awarded);
 assert.deepEqual(await commit(A,x.attempt_id,prefix,score),receipt);assert.equal(await wallet(A),balance+receipt.tickets_awarded);
 const saved=await row(x.attempt_id);assert.equal(saved.trace.controls,undefined);assert.equal(saved.trace.digest.length,64);
 assert.equal((await board(A,g)).personal_best,receipt.score);
 console.log(v,'SQL prefix boundary',receipt.score,'points',receipt.tickets_awarded,'tickets');
}
const oldAgain=await commit(A,old.attempt_id,oldTrace,5000);assert.equal(oldAgain.score,oldReceipt.score);assert.equal(oldAgain.personal_best,oldReceipt.personal_best);assert.deepEqual(oldAgain.reward_policy,oldReceipt.reward_policy);
// Actual engine -> Edge verifier -> SQL receipt; synthetic fixture seed only.
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const args=JSON.parse(opts.body);
 if(url.endsWith('elf_arcade_prepare_replay'))return new Response(JSON.stringify(await prepare(A,args.p_attempt_id)));
 if(url.endsWith('elf_arcade_commit_replay')){assert.equal(opts.headers.apikey,'service');return new Response(JSON.stringify(await commit(A,args.p_attempt_id,args.p_trace,args.p_score,args.p_ticks)));}
 throw Error('Unexpected RPC');
}});
for(const [g,v,step,file] of [
 ['christmas-dash','dash-endurance-replay-v2',2500,'dash-endurance-long-golden.json'],
 ['snowy-crossing','crossing-endurance-replay-v2',80,'crossing-endurance-long-golden.json'],
 ['block-breaker','block-breaker-replay-v2',600,'block-endurance-golden.json'],
 ['santa-invaders','invaders-replay-v2',350,'invaders-endurance-golden.json'],
 ['chimney-drop-in','chimney-endurance-replay-v2',3000,'tunnel-endurance-long-golden.json']
]){
 const golden=JSON.parse(fs.readFileSync('tests/arcade/'+file,'utf8')),expected=golden.expected||golden.verified;
 await db.query("update elf_arcade_private.ranked_week_challenges set challenge=jsonb_set(challenge,'{seed}',to_jsonb($1::bigint)) where game_id=$2 and validator=$3",[golden.seed,g,v]);
 const x=await start(A,g);await age(x.attempt_id,Math.ceil(golden.trace.ticks/60)+1);
 const request=(trace=golden.trace)=>new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:x.attempt_id,trace})});
 const res=await handler(request()),receipt=await res.json();assert.equal(res.status,200,JSON.stringify(receipt));assert.equal(receipt.score,Math.floor(expected.score*10/step));assert.equal(receipt.tickets_awarded,Math.floor(expected.score/step));assert.equal(receipt.ranked_prefix,false);assert.equal(receipt.verified_ticks,golden.trace.ticks);assert.deepEqual(await (await handler(request())).json(),receipt);
 console.log('PASS actual '+v+' Edge/SQL natural post-old-cap terminal:',receipt.score,'display points',receipt.tickets_awarded,'tickets');
}
console.log('PASS continuous v2 SQL boundaries, normalisation beyond 1m, exact cap and duplicate receipts, legacy isolation, shared seed and scoped TTL.');
await db.close();
