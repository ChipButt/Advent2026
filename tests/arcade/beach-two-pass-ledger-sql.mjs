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
const old=await start(B,'snow-shoveller'),oldRow=await row(old.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261227000160_elfington_snow_district_ledger.sql','utf8'));
assert.deepEqual(await row(old.attempt_id),oldRow);
await age(old.attempt_id,181);await prepare(B,old.attempt_id);const oldReceipt=await commit(B,old.attempt_id,{ticks:3600,actions:[[0,1]],objective:1,reward_ticks:300,terminal:'time_limit'},3000);assert.equal(oldReceipt.tickets_awarded,2);assert.equal((await board(B,'snow-shoveller')).personal_best,null);
assert.equal(await one("select has_function_privilege('authenticated','public.elf_arcade_commit_snow_district(uuid,uuid,uuid,jsonb,jsonb,int,int,int,int,text,timestamptz)','execute')"),false);
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
let currentActor=A;
const districtcommit=(a,args)=>one('select public.elf_arcade_commit_snow_district($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7,$8,$9,$10,$11)',[args.p_attempt_id,a,'1'+a.slice(1),JSON.stringify(args.p_trace),args.p_state===null?null:JSON.stringify(args.p_state),args.p_score,args.p_ticks,args.p_objective,args.p_reward_ticks,args.p_terminal,args.p_epoch]);
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const args=JSON.parse(opts.body);try{
 if(url.endsWith('elf_arcade_prepare_replay'))return new Response(JSON.stringify(await prepare(currentActor,args.p_attempt_id)));
 if(url.endsWith('elf_arcade_commit_snow_district')){assert.equal(opts.headers.apikey,'service');return new Response(JSON.stringify(await districtcommit(currentActor,args)));}
 }catch(e){console.log('fixture RPC rejection:',e.message);return new Response(JSON.stringify({error:e.message}),{status:e.code==='42501'?403:409});}
 throw Error('Unexpected RPC');
}});
const send=async(id,trace)=>{const res=await handler(new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace})}));return {status:res.status,data:await res.json()}};
const previousGolden=JSON.parse(fs.readFileSync('tests/arcade/snow-campaign-district-golden.json','utf8'));
const oldGolden=JSON.parse(fs.readFileSync('tests/arcade/scrap-rescue-golden.json','utf8'));
const beachGolden=JSON.parse(fs.readFileSync('tests/arcade/beach-logistics-golden.json','utf8'));
const sweepGolden=JSON.parse(fs.readFileSync('tests/arcade/beach-sweep-golden.json','utf8'));
const golden=JSON.parse(fs.readFileSync('tests/arcade/beach-two-pass-golden.json','utf8'));
await db.query("update elf_arcade_private.ranked_week_challenges set challenge=jsonb_set(challenge,'{seed}',to_jsonb($1::bigint)) where game_id='snow-shoveller' and validator='snow-campaign-replay-v2'",[golden.seed]);
// Preserve pinned old-v2 attempts and completed historical rows while new attempts receive rescue v1.
await db.query("update elf_arcade_private.ranked_week_challenges set challenge=jsonb_set(challenge,'{seed}',to_jsonb($1::bigint)) where game_id='snow-shoveller' and validator='snow-campaign-replay-v2'",[previousGolden.seed]);
const legacy=await start(B,'snow-shoveller');const legacyRow=await row(legacy.attempt_id);assert.equal(legacy.challenge.rescue_rules,undefined);
await db.exec(fs.readFileSync('supabase/migrations/20261230003200_elfington_scrap_rescue_clear_path.sql','utf8'));assert.deepEqual(await row(legacy.attempt_id),legacyRow);
currentActor=B;await districtage(legacy.attempt_id,999);const legacyResult=await send(legacy.attempt_id,previousGolden.districts[0].trace);assert.equal(legacyResult.status,200,JSON.stringify(legacyResult));assert.deepEqual(legacyResult.data.state,previousGolden.districts[0].result.state);
await actor(B);await one('select public.elf_arcade_abandon($1)',[legacy.attempt_id]);currentActor=A;
await db.query("update elf_arcade_private.ranked_week_challenges set challenge=jsonb_set(challenge,'{seed}',to_jsonb($1::bigint)) where game_id='snow-shoveller' and validator='snow-campaign-replay-v2'",[golden.seed]);
const dust=await start(B,'snow-shoveller'),dustRow=await row(dust.attempt_id);assert.equal(dust.challenge.rescue_rules,'clear-path-v1');
await db.exec(fs.readFileSync('supabase/migrations/20261230003300_elfington_beach_logistics.sql','utf8'));assert.deepEqual(await row(dust.attempt_id),dustRow);
currentActor=B;await districtage(dust.attempt_id,999);const oldResult=await send(dust.attempt_id,oldGolden.districts[0].trace);assert.equal(oldResult.status,200,JSON.stringify(oldResult));assert.deepEqual(oldResult.data.state,oldGolden.districts[0].result.state);
await actor(B);await one('select public.elf_arcade_abandon($1)',[dust.attempt_id]);currentActor=A;
const beachAttempt=await start(B,'snow-shoveller'),beachRow=await row(beachAttempt.attempt_id);assert.equal(beachAttempt.challenge.rescue_rules,'beach-logistics-v1');
await db.exec(fs.readFileSync('supabase/migrations/20261230003400_elfington_beach_sweep.sql','utf8'));assert.deepEqual(await row(beachAttempt.attempt_id),beachRow);
currentActor=B;await districtage(beachAttempt.attempt_id,999);const beachResult=await send(beachAttempt.attempt_id,beachGolden.districts[0].trace);assert.equal(beachResult.status,200,JSON.stringify(beachResult));assert.deepEqual(beachResult.data.state,beachGolden.districts[0].result.state);
await actor(B);await one('select public.elf_arcade_abandon($1)',[beachAttempt.attempt_id]);currentActor=A;
const sweepAttempt=await start(B,'snow-shoveller'),sweepRow=await row(sweepAttempt.attempt_id);assert.equal(sweepAttempt.challenge.rescue_rules,'beach-sweep-v2');
await db.exec(fs.readFileSync('supabase/migrations/20261230003500_elfington_beach_two_pass.sql','utf8'));assert.deepEqual(await row(sweepAttempt.attempt_id),sweepRow);
currentActor=B;await districtage(sweepAttempt.attempt_id,999);const sweepResult=await send(sweepAttempt.attempt_id,sweepGolden.districts[0].trace);assert.equal(sweepResult.status,200,JSON.stringify(sweepResult));assert.deepEqual(sweepResult.data.state,sweepGolden.districts[0].result.state);
await actor(B);await one('select public.elf_arcade_abandon($1)',[sweepAttempt.attempt_id]);currentActor=A;
const x=await start(A,'snow-shoveller');assert.equal(x.challenge.rules,'district-ledger-v2');assert.equal(x.challenge.rescue_rules,'beach-two-pass-v3');assert.equal(x.challenge.seed,golden.seed);assert.equal(x.reward_policy.raw_score_step,1500);
async function districtage(id,seconds){await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '1 hour'),last_verify_at=clock_timestamp()-interval '3 seconds',expires_at=greatest(expires_at,clock_timestamp()+interval '1 hour') where id=$1",[id]);await db.query("update elf_arcade_private.snow_district_flags set started_at=clock_timestamp()-make_interval(secs=>$2) where attempt_id=$1",[id,seconds]);}
const balance=await wallet(A);let last;
await districtage(x.attempt_id,999);assert.notEqual((await send(x.attempt_id,golden.districts[1].trace)).status,200);
for(const [i,{trace,result}] of golden.districts.entries()){
 await districtage(x.attempt_id,Math.ceil(trace.ticks/20)+5);
 const res=await send(x.attempt_id,trace);assert.equal(res.status,200,JSON.stringify(res));assert.equal(res.data.ack_district,i);assert.deepEqual(res.data.state,result.state);assert.equal(res.data.status,i===9?'finished':'active');
 if(i<9){assert.equal(await wallet(A),balance);await districtage(x.attempt_id,999);assert.deepEqual((await send(x.attempt_id,trace)).data,res.data);const bad={...trace,controls:trace.controls.slice(0,-1)+(trace.controls.endsWith('A')?'B':'A')};await districtage(x.attempt_id,999);assert.notEqual((await send(x.attempt_id,bad)).status,200);}
 last=res.data;console.log('district',i+1,result.score,result.ticks);
}
assert.equal(last.result.score,Math.floor(golden.districts[9].result.score/150));assert.equal(last.result.tickets_awarded,Math.floor(golden.districts[9].result.score/1500));assert.equal(last.result.interrupted,false);assert.equal(await wallet(A),balance+last.result.tickets_awarded);assert.deepEqual((await send(x.attempt_id,golden.districts[9].trace)).data,last);
currentActor=B;assert.equal((await send(x.attempt_id,golden.districts[9].trace)).status,403);currentActor=A;
const y=await start(A,'snow-shoveller');await actor(A);await districtage(y.attempt_id,999);
const preRestart=await prepare(A,y.attempt_id);
const first=golden.districts[0];const oldEpoch={p_attempt_id:y.attempt_id,p_trace:first.trace,p_state:first.result.state,p_score:first.result.score,p_ticks:first.result.ticks,p_objective:first.result.objective,p_reward_ticks:first.result.rewardTicks,p_terminal:first.result.terminal,p_epoch:preRestart.epoch};
const resumed=await one('select public.elf_arcade_resume($1)',[y.attempt_id]);assert.equal(resumed.status,'active');assert.equal(resumed.state.restarted_district,true);
await districtage(y.attempt_id,1000);await prepare(A,y.attempt_id);
await assert.rejects(districtcommit(A,oldEpoch),/Invalid verified snow checkpoint/);
await districtage(y.attempt_id,1000);const restarted=await send(y.attempt_id,golden.districts[0].trace);assert.equal(restarted.status,200,JSON.stringify(restarted));assert.ok(restarted.data.state.banked<golden.districts[0].result.state.banked);
const secondResume=await one('select public.elf_arcade_resume($1)',[y.attempt_id]);assert.equal(secondResume.state.districts,1);assert.equal(secondResume.state.restarted_district,true);assert.equal(secondResume.state.banked,restarted.data.state.banked);
const ab=await one('select public.elf_arcade_abandon($1)',[y.attempt_id]);assert.equal(ab.result.interrupted,true);assert.equal(ab.result.districts,1);assert.equal(ab.result.score,Math.floor(restarted.data.state.banked/150));
const z=await start(A,'snow-shoveller');await districtage(z.attempt_id,999);
await db.query("update elf_arcade_private.attempts set expires_at=clock_timestamp()-interval '1 second' where id=$1",[z.attempt_id]);
const late=await send(z.attempt_id,golden.districts[0].trace);assert.equal(late.status,200,JSON.stringify(late));assert.equal(late.data.state.districts,1);
await actor(A);await one('select public.elf_arcade_abandon($1)',[z.attempt_id]);
console.log('PASS ten actual district legal checkpoints, uninterrupted campaign score',last.result.score,last.result.tickets_awarded,'Tickets; exact resume bank, no duplicate, reload bonus disabled',restarted.data.state.banked);
await db.close();
