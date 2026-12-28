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
for(const f of ['20261227000180_elfington_word_salad_speed_score.sql','20261227000190_elfington_word_salad_tap_probe.sql']) await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
assert.deepEqual(await row(old.attempt_id),oldRow);
const secret=id=>one('select secret from elf_arcade_private.action_state where attempt_id=$1',[id]);
async function send(a,id,path,probe=true,key=randomUUID()){await actor(a);await db.query("update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=$1",[id]);return one('select public.elf_arcade_action($1,$2,$3::jsonb)',[id,key,JSON.stringify({type:'word',path,...(probe?{probe:true}:{})})]);}
const oldSecret=await secret(old.attempt_id);await age(old.attempt_id,15);let oldAck;for(const w of oldSecret.answers)oldAck=await send(B,old.attempt_id,w.paths[0]);assert.equal(oldAck.result.tickets_awarded,1);
const proof=[];
for(let l=1;l<=3;l++){await actor(A);await prior(A);const x=await one('select public.elf_arcade_start_level($1,$2,$3)',['word-salad',randomUUID(),l]);const st=await secret(x.attempt_id);
 for(const w of st.answers)for(const v of st.answers)if(w!==v)assert.ok(!v.w.startsWith(w.w));
 assert.equal(x.challenge.scoring_version,'word-speed-v2');
 let ms=0,score=0,ack,paths=[];
 const longer=st.answers.find(w=>w.w.length>4);if(longer&&st.answers.some(w=>w.w.length===4)){
  await age(x.attempt_id,3);const p=longer.paths[0].slice(0,4);const key=randomUUID();let pre=await send(A,x.attempt_id,p,true,key);assert.equal(pre.state.score,0);assert.equal(pre.state.mistakes,0);assert.equal(pre.state.found.length,0);assert.equal((await secret(x.attempt_id)).last_correct_ms,0);
  const retry=await send(A,x.attempt_id,p,true,key);assert.deepEqual(retry.state,pre.state);assert.equal((await secret(x.attempt_id)).salad_probe_count,1);
  await age(x.attempt_id,4);ack=await send(A,x.attempt_id,longer.paths[0]);assert.equal(ack.state.score,9);score=9;ms=(await secret(x.attempt_id)).last_correct_ms;paths.push({path:longer.paths[0],receipt:ack});
 }
 const found=longer&&score?longer.w:null;
 for(const w of st.answers.filter(w=>w.w!==found)){await age(x.attempt_id,(ms+3000)/1000);ack=await send(A,x.attempt_id,w.paths[0]);score+=9;ms=(await secret(x.attempt_id)).last_correct_ms;assert.equal(ack.state.score,score);paths.push({path:w.paths[0],receipt:ack});}
 assert.equal(ack.result.score,54);assert.equal(ack.result.tickets_awarded,5);proof.push({challenge:x.challenge,paths});
}
await actor(A);await prior(A);const cap=await one('select public.elf_arcade_start_level($1,$2,$3)',['word-salad',randomUUID(),2]);const capst=await secret(cap.attempt_id);const pfx=capst.answers.find(w=>w.w.length>4).paths[0].slice(0,4);await age(cap.attempt_id,5);
for(let i=0;i<120;i++){const r=await send(A,cap.attempt_id,pfx);assert.equal(r.state.score,0);assert.equal(r.state.mistakes,0);}
assert.equal((await secret(cap.attempt_id)).salad_probe_count,120);
await assert.rejects(send(A,cap.attempt_id,pfx),/Tap check limit reached/);
await assert.rejects(send(A,cap.attempt_id,[0,1,2]),/outstanding word/);
let capAck;for(const w of capst.answers)capAck=await send(A,cap.attempt_id,w.paths[0],false);assert.equal(capAck.result.tickets_awarded,5);assert.equal(capAck.result.score,54);assert.equal(capAck.seq,126);
fs.writeFileSync('../word-salad-tap-probe-proof.json',JSON.stringify(proof,null,2));
console.log('PASS actual all three boards, legacy receipt, valid probe, harmless prefix continuation, duplicate retry, maximum 54/5, no target prefix ambiguity');
await db.close();
