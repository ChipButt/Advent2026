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

const legacy=await start(A,'christmas-dash');assert.equal(legacy.challenge.version,'dash-endurance-replay-v2');
await age(legacy.attempt_id,250);
for(const f of ['20261230001000_elfington_syrup_score_v4.sql','20261230003000_elfington_sweets_endurance.sql','20261230003100_elfington_knockdown_first_clear_reward.sql','20261230009112_elfington_crystal_burst_score_v3.sql','20261230009120_elfington_dash_course_v3.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const oldv=await import(process.cwd()+'/supabase/functions/_shared/arcade-dash-endurance-replay.mjs');
const oldTry=fs.readFileSync('tests/arcade/dash-endurance-long-golden.json','utf8');
const old=JSON.parse(oldTry);const expected=oldv.verifyDashEnduranceReplay(old.seed,old.trace,250000);
await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::int)) where id=$1",[legacy.attempt_id,old.seed]);
const pinned=await prepare(A,legacy.attempt_id);assert.equal(pinned.challenge.version,'dash-endurance-replay-v2');
const oldProof={...old.trace,objective:expected.objective,terminal:expected.terminal,reward_ticks:expected.rewardTicks,eligible:expected.eligible,gifts:expected.gifts};
const oldReceipt=await commit(A,legacy.attempt_id,oldProof,expected.score);assert.equal(oldReceipt.status,'finished');assert.deepEqual(await commit(A,legacy.attempt_id,oldProof,expected.score),oldReceipt);
const v3=await start(A,'christmas-dash');assert.equal(v3.challenge.version,'dash-endurance-replay-v3');
const desc=v3.reward_policy;assert.equal(desc.raw_score_step,2500);
const verify=await import(process.cwd()+'/supabase/functions/_shared/arcade-dash-course-replay.mjs');
const plan=JSON.parse(fs.readFileSync('tests/arcade/dash-course-v3-golden.json','utf8'));
// For the disposable SQL-only service-role commit fixture, use an actual
// deterministic proof from a fresh private seed. No production IDs/data.
await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::int)) where id=$1",[v3.attempt_id,plan.seed]);
await age(v3.attempt_id,180);
const verified=verify.verifyDashCourseReplay(plan.seed,{ticks:plan.ticks,controls:plan.controls},180000);
const proof={ticks:plan.ticks,controls:plan.controls,objective:verified.objective,terminal:verified.terminal,reward_ticks:verified.rewardTicks,eligible:verified.eligible,gifts:verified.gifts};
const before=await wallet(A);
// Exercise the actual merged Edge handler as well as trusted SQL. RPCs
// are entirely local disposable fixture calls, never the live service.
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const args=JSON.parse(opts.body);
 if(url.endsWith('elf_arcade_prepare_replay'))return Response.json(await prepare(A,args.p_attempt_id));
 if(url.endsWith('elf_arcade_commit_replay')){assert.equal(opts.headers.apikey,'service');return Response.json(await commit(A,args.p_attempt_id,args.p_trace,args.p_score,args.p_ticks));}
 if(url.endsWith('elf_arcade_prepare_cashout')){await actor(A);return Response.json(await one('select public.elf_arcade_prepare_cashout($1)',[args.p_attempt_id]));}
 if(url.endsWith('elf_arcade_commit_cashout')){assert.equal(opts.headers.apikey,'service');return Response.json(await one('select public.elf_arcade_commit_cashout($1,$2,$3,$4::jsonb,$5,$6,$7)',[args.p_attempt_id,args.p_actor,args.p_session,JSON.stringify(args.p_trace),args.p_score,args.p_ticks,args.p_eligible]));}
 throw Error('Unexpected fixture RPC '+url);
}});
const request=(id,trace,cashout=false)=>new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace,...(cashout?{cashout:true}:{})})});
async function send(id,trace,cashout=false){const res=await handler(request(id,trace,cashout)),r=await res.json();assert.equal(res.status,200,JSON.stringify(r));return r;}
const rtrace={ticks:plan.ticks,controls:plan.controls};
const receipt=await send(v3.attempt_id,rtrace);
assert.equal(receipt.status,'finished');assert.equal(receipt.reward_points,Math.floor(verified.score/250));
assert.equal(await wallet(A),before+receipt.tickets_awarded);
assert.deepEqual(await send(v3.attempt_id,rtrace),receipt);
// Explicit exit from a genuinely legal, active run. Verify saved input ties
// and one-time ticket settlement, no modification of score or elapsed count.
const cash=await start(A,'christmas-dash');await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::int)) where id=$1",[cash.attempt_id,plan.seed]);
const lease=randomUUID();await open(cash.attempt_id,lease);
const partial={ticks:2030,controls:plan.controls.slice(0,2030)};
await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-make_interval(secs=>$2),touched_at=clock_timestamp() where attempt_id=$1",[cash.attempt_id,60]);
await age(cash.attempt_id,60);await save(cash.attempt_id,lease,0,randomUUID(),{version:1,seed:plan.seed,trace:partial,pending:[]},true,true);
const cashBefore=await wallet(A),c=await send(cash.attempt_id,partial,true);
assert.equal(c.tickets_awarded,1);assert.equal(c.cashout,true);assert.equal(await wallet(A),cashBefore+1);
const again=await send(cash.attempt_id,partial,true);assert.equal(again.tickets_awarded,1);assert.equal(await wallet(A),cashBefore+1);
// Formerly lucky one-nudge farm (private deterministic fixture). Verify the
// exact same raw score reaches the Edge and SQL but neither pays nor rewrites
// the old v2 eligibility rule. A single held action is not legitimate play.
const {createRun,startRun,advance,steer}=await import('../../supabase/functions/_shared/arcade-dash-engine-v3.mjs');
const {seeded}=await import('../../supabase/functions/_shared/arcade-dash-replay.mjs');
const idleSeed=463,idleRun=createRun(seeded(idleSeed));startRun(idleRun);let packed='';
for(let t=0;t<12000&&idleRun.status==='running';t++){const ops=t===5?['right']:[];if(ops.length)steer(idleRun,1);packed+=verify.encodeDashControls(ops);advance(idleRun,1/60);}
const idleTrace={ticks:packed.length,controls:packed},idleV=verify.verifyDashCourseReplay(idleSeed,idleTrace,60000);
assert.ok(idleV.score>=2500);assert.equal(idleV.eligible,false);
const idleAttempt=await start(A,'christmas-dash');await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::int)) where id=$1",[idleAttempt.attempt_id,idleSeed]);
await age(idleAttempt.attempt_id,60);const idleBalance=await wallet(A),idleReceipt=await send(idleAttempt.attempt_id,idleTrace);
assert.equal(idleReceipt.tickets_awarded,0);assert.equal(await wallet(A),idleBalance);
assert.equal(await one("select elf_arcade_private.continuous_replay_eligible('dash-endurance-replay-v3',jsonb_build_object('eligible',true,'reward_ticks',305),3000,2000)"),false);
assert.equal(await one("select elf_arcade_private.continuous_replay_eligible('dash-endurance-replay-v2',jsonb_build_object('eligible',true,'reward_ticks',305),3000,2000)"),true);
console.log('PASS Edge/SQL previously lucky one-nudge now receives zero tickets',idleV);
console.log('DASH V3 ACTUAL EDGE/SAVED CASHOUT',JSON.stringify(c));
console.log('DASH V3 MIGRATION + OLD PIN + REAL VERIFIED SQL RECEIPT',JSON.stringify({legacy:pinned.challenge.version,v3:v3.challenge.version,receipt,verified,oldGolden:expected}));
await db.close();
