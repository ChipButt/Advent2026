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

// Apply the exact later pinned Knockdown reward patch; historical validators remain unchanged.
for(const f of ['20261230001000_elfington_syrup_score_v4.sql','20261230003000_elfington_sweets_endurance.sql','20261230003100_elfington_knockdown_first_clear_reward.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
await db.exec(fs.readFileSync('supabase/migrations/20270101180100_elfington_knockdown_cross_engine_ticks.sql','utf8'));
const {verifyKnockdownRound}=await import('../../supabase/functions/_shared/arcade-knockdown-endurance-replay.mjs');
const {verifyKnockdownRoundPrefix}=await import('../../supabase/functions/_shared/arcade-ledger-prefix-verifiers.mjs');
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
const E=globalThis.KnockdownEndurance;
const seed=Number(process.env.KNOCKDOWN_TEST_SEED||1),firstShots=JSON.parse(process.env.KNOCKDOWN_TEST_FIRST||'[[17375,-8853]]'),secondShots=JSON.parse(process.env.KNOCKDOWN_TEST_SECOND||'[[21006,-8063]]');
const terminal=(round,shots)=>{const sim=E.makeRound(round,seed);let ticks=0;for(const v of shots){assert(E.launch(sim,{x:v[0]/1000,y:v[1]/1000}));while(!sim.finished&&!E.ready(sim)){E.step(sim);ticks++;assert(ticks<=3600);}}assert(sim.finished&&sim.cleared===sim.cans.length);return {round,ticks,shots,terminal:'cleared'};};
const first=terminal(0,firstShots),second=terminal(1,secondShots);
const drift=Number(process.env.KNOCKDOWN_TEST_DRIFT||34),short={...second,ticks:Math.max(1,second.ticks-drift)},long={...second,ticks:second.ticks+drift};
for(const trace of [short,long])assert.deepEqual(verifyKnockdownRound(seed,1,trace,600000),verifyKnockdownRound(seed,1,second,600000));
assert.throws(()=>verifyKnockdownRound(seed,1,short,20),/Invalid|Incomplete/);
assert.throws(()=>verifyKnockdownRound(seed,1,{...short,terminal:'out-of-shots'},600000),/Incomplete/);
assert.throws(()=>verifyKnockdownRound(seed,1,{...short,shots:[[99999,-1]]},600000),/Illegal/);
assert.throws(()=>verifyKnockdownRound(seed,1,{...short,shots:[...short.shots,[1000,-1000]]},600000),/Illegal/);
const prefix=({round,ticks,shots})=>({round,ticks,shots});
assert.equal(verifyKnockdownRoundPrefix(seed,1,prefix(long),600000).ticks,second.ticks);
assert.throws(()=>verifyKnockdownRoundPrefix(seed,1,prefix({...long,shots:[...long.shots,[1000,-1000]]}),600000),/Illegal|continued/);
assert.equal(await one("select has_function_privilege('authenticated','public.elf_arcade_commit_knockdown_round(uuid,uuid,uuid,jsonb,int,int,int)','execute')"),false);
assert.equal(await one("select has_function_privilege('authenticated','public.elf_arcade_commit_cashout(uuid,uuid,uuid,jsonb,int,int,boolean)','execute')"),false);
const handler=createReplayHandler({env:key=>({SUPABASE_URL:'https://test.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service'}[key]),fetchImpl:async(url,req)=>{
 const a=JSON.parse(req.body),n=url.split('/').at(-1);try{
 if(n==='elf_arcade_prepare_cashout'||n==='elf_arcade_prepare_replay')return Response.json(await one('select public.'+n+'($1)',[a.p_attempt_id]));
 if(n==='elf_arcade_commit_knockdown_round')return Response.json(await one('select public.elf_arcade_commit_knockdown_round($1,$2,$3,$4::jsonb,$5,$6,$7)',[a.p_attempt_id,a.p_actor,a.p_session,JSON.stringify(a.p_trace),a.p_score,a.p_ticks,a.p_objective]));
 if(n==='elf_arcade_commit_cashout')return Response.json(await one('select public.elf_arcade_commit_cashout($1,$2,$3,$4::jsonb,$5,$6,$7)',[a.p_attempt_id,a.p_actor,a.p_session,JSON.stringify(a.p_trace),a.p_score,a.p_ticks,a.p_eligible]));
 }catch(e){console.error(e.message);return new Response('',{status:400});}throw Error('Unexpected '+n);
}});
const send=(id,trace,cashout=false)=>handler(new Request('https://test.invalid',{method:'POST',headers:{authorization:'Bearer test'},body:JSON.stringify({attempt_id:id,trace,...(cashout?{cashout:true}:{})})}));
async function scenario(a,cashoutAtPending){
 const kd=await start(a,'snowball-knockdown'),id=kd.attempt_id,lease=randomUUID();assert.equal(kd.challenge.first_clear_min_raw,3000);
 await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::bigint)) where id=$1",[id,seed]);await open(id,lease);
 await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '10 minutes',touched_at=clock_timestamp() where attempt_id=$1",[id]);await age(id,600);
 const r0=await send(id,first);assert.equal(r0.status,200);const a0=await r0.json();assert.equal(a0.state.next_round,1);
 await db.query("update elf_arcade_private.knockdown_rounds set accepted_at=clock_timestamp()-interval '3 minutes' where attempt_id=$1",[id]);
 await db.query("update elf_arcade_private.attempts set last_verify_at=clock_timestamp()-interval '2 seconds' where id=$1",[id]);const before=await wallet(a);
 let result,cp;
 if(cashoutAtPending){
  cp={version:1,seed,round:1,ticks:long.ticks,shots:long.shots,boundary:false,rawBefore:3000,keyAim:{x:16,y:-17}};
  await save(id,lease,0,randomUUID(),cp,true,true);
  const r=await send(id,prefix(long),true);assert.equal(r.status,200);result=await r.json();
 }else{
  const r=await send(id,short);assert.equal(r.status,200);const ack=await r.json();assert.equal(ack.state.next_round,2);assert.equal(ack.state.ticks,first.ticks+second.ticks);
  // Response loss: retry the EXACT browser proof after rate-limit wait. Its
  // digest matches the banked round even though its tick count differed.
  await db.query("update elf_arcade_private.attempts set last_verify_at=clock_timestamp()-interval '2 seconds' where id=$1",[id]);
  const again=await send(id,short);assert.equal(again.status,200);assert.deepEqual(await again.json(),ack);
  assert.equal(await one("select count(*)::int from elf_arcade_private.knockdown_rounds where attempt_id=$1",[id]),2);
  cp={version:1,seed,round:2,ticks:0,shots:[],boundary:true,rawBefore:3000,keyAim:{x:16,y:-17}};
  await save(id,lease,0,randomUUID(),cp,true,false);
  const reopened=await open(id,lease);assert.deepEqual(reopened.checkpoint,cp);
  await save(id,lease,reopened.revision,randomUUID(),cp,true,true);
  const r2=await send(id,prefix(cp),true);assert.equal(r2.status,200);result=await r2.json();
 }
 assert.equal(result.status,'finished');assert.equal(await one("select count(*)::int from elf_arcade_private.receipts where attempt_id=$1",[id]),1);
 const duplicate=await send(id,prefix(cp),true);assert.equal(duplicate.status,200);const dup=await duplicate.json();assert.equal(dup.score,result.score);assert.equal(dup.tickets_awarded,result.tickets_awarded);
 assert.equal(await wallet(a),before+result.tickets_awarded);
 console.log('PASS',cashoutAtPending?'parked round with longer browser ticks cashout':'round 2 shorter browser ticks; exact retry, save, resume, cashout',result.score,result.tickets_awarded);
}
await scenario(A,false);await scenario(B,true);
console.log('PASS authoritative elapsed, terminal, legal shots, ACL and exactly-once reward checks.');await db.close();
