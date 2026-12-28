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
const old=await start(B,'word-salad'),oldRow=await row(old.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261227000180_elfington_word_salad_speed_score.sql','utf8'));
assert.deepEqual(await row(old.attempt_id),oldRow);
for(const [ms,pts] of [[0,9],[7999,9],[8000,8],[15999,8],[16000,7],[23999,7],[24000,6],[31999,6],[32000,5],[39999,5],[40000,4],[60000,4]])assert.equal(await one('select elf_arcade_private.salad_word_points($1)',[ms]),pts);
const sendWord=async(a,id,path,key=randomUUID())=>{await actor(a);await db.query("update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=$1",[id]);return one('select public.elf_arcade_action($1,$2,$3::jsonb)',[id,key,JSON.stringify({type:'word',path})])};
const secret=id=>one('select secret from elf_arcade_private.action_state where attempt_id=$1',[id]);
const oldSecret=await secret(old.attempt_id);await age(old.attempt_id,15);let receipt;for(const w of oldSecret.answers)receipt=await sendWord(B,old.attempt_id,w.paths[0]);assert.equal(receipt.result.tickets_awarded,1);
const x=await start(A,'word-salad');assert.equal(x.challenge.scoring_version,'word-speed-v2');assert.equal(x.reward_policy.raw_score_step,10);
const init=await secret(x.attempt_id),proof=[{challenge:x.challenge}];const balance=await wallet(A);
let priorMs=0,total=0,last;for(const [i,interval] of [3000,10000,18000,26000,33000,5000].entries()){
 await age(x.attempt_id,(priorMs+interval)/1000);
 const key=randomUUID();last=await sendWord(A,x.attempt_id,init.answers[i].paths[0],key);const st=await secret(x.attempt_id);priorMs=st.last_correct_ms;total+=[9,8,7,6,5,9][i];assert.equal(st.score,total);assert.equal(last.state.score,total);assert.equal(last.state.found[i].points,[9,8,7,6,5,9][i]);proof.push({path:init.answers[i].paths[0],receipt:last});
 assert.equal(Object.keys(st.word_times).length,i+1);if(i<5){assert.equal(await wallet(A),balance);await assert.rejects(sendWord(A,x.attempt_id,[0,15,1,2]),/adjacent path/);assert.equal((await secret(x.attempt_id)).last_correct_ms,priorMs);const duplicate=await sendWord(A,x.attempt_id,init.answers[i].paths[0],key);assert.equal(duplicate.state.score,total);assert.equal((await secret(x.attempt_id)).last_correct_ms,priorMs);const repeated=await sendWord(A,x.attempt_id,init.answers[i].paths[0]);assert.equal(repeated.state.score,total);assert.equal((await secret(x.attempt_id)).last_correct_ms,priorMs);await actor(A);assert.equal((await one('select public.elf_arcade_resume($1)',[x.attempt_id])).state.score,total);}
}
assert.equal(last.status,'finished');assert.equal(last.result.score,44);assert.equal(last.result.tickets_awarded,4);assert.equal(await wallet(A),balance+4);
const board1=async a=>{await actor(a);return one('select public.elf_arcade_level_leaderboard($1,25,1)',['word-salad'])};
const beforeBoard=await board1(A);assert.equal(beforeBoard.personal_best,44);assert.ok(beforeBoard.rows[0].tie_time_ms>44);assert.equal((await board1(B)).personal_best,null);
async function start1(a){await actor(a);await prior(a);return one('select public.elf_arcade_start_level($1,$2,1)',['word-salad',randomUUID()]);}
const y=await start1(B),ys=await secret(y.attempt_id),yb=await wallet(B);let yPrev=0;
for(const [i,interval] of [4000,11000,19000,27000,35000,6000].entries()){
 await age(y.attempt_id,(yPrev+interval)/1000);
 const ack=await sendWord(B,y.attempt_id,ys.answers[i].paths[0]);yPrev=(await secret(y.attempt_id)).last_correct_ms;
 if(i===5){assert.equal(ack.result.score,44);assert.equal(ack.result.tickets_awarded,4);}
}
assert.equal(await wallet(B),yb+4);const equalBoard=await board1(A);assert.equal(equalBoard.rows[0].player_id,A);assert.equal(equalBoard.rows[1].player_id,B);assert.ok(equalBoard.rows[0].tie_time_ms<equalBoard.rows[1].tie_time_ms);
const z=await start1(A),zs=await secret(z.attempt_id),zb=await wallet(A);await age(z.attempt_id,1);await actor(A);const pauseId=randomUUID();
await one('select public.elf_arcade_pause($1,$2)',[z.attempt_id,pauseId]);
await db.query("update elf_arcade_private.attempt_pauses set started_at=clock_timestamp()-interval '15 seconds' where attempt_id=$1",[z.attempt_id]);
await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '19 seconds' where id=$1",[z.attempt_id]);
await one('select public.elf_arcade_unpause($1,$2)',[z.attempt_id,pauseId]);
const goodProof=[{challenge:z.challenge}];let za=await sendWord(A,z.attempt_id,zs.answers[0].paths[0]);goodProof.push({path:zs.answers[0].paths[0],receipt:za});assert.equal(za.state.score,9);let zPrev=(await secret(z.attempt_id)).last_correct_ms;
for(let i=1;i<6;i++){await age(z.attempt_id,(zPrev+15000+3000)/1000);za=await sendWord(A,z.attempt_id,zs.answers[i].paths[0]);goodProof.push({path:zs.answers[i].paths[0],receipt:za});zPrev=(await secret(z.attempt_id)).last_correct_ms;}
assert.equal(za.result.score,54);assert.equal(za.result.tickets_awarded,5);assert.equal(await wallet(A),zb+5);
const abandoned=await start1(A),abSecret=await secret(abandoned.attempt_id),abWallet=await wallet(A);await age(abandoned.attempt_id,3);await sendWord(A,abandoned.attempt_id,abSecret.answers[0].paths[0]);await actor(A);assert.equal((await one('select public.elf_arcade_abandon($1)',[abandoned.attempt_id])).status,'abandoned');assert.equal(await wallet(A),abWallet);
fs.writeFileSync('../word-salad-speed-action-proof.json',JSON.stringify(proof,null,2));fs.writeFileSync('../word-salad-speed-good-run-proof.json',JSON.stringify(goodProof,null,2));console.log('PASS six legal words: score 44, 4 Tickets; max 54, 5 Tickets, exact boundary helper, duplicates and old receipt isolation');
await db.close();
