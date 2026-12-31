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
for(const f of ['20261230001000_elfington_syrup_score_v4.sql','20261230003000_elfington_sweets_endurance.sql','20261230003100_elfington_knockdown_first_clear_reward.sql','20261230004000_elfington_ice_move_endurance.sql','20261230004100_elfington_ice_boundary_cashout.sql','20261230009112_elfington_crystal_burst_score_v3.sql','20261230009120_elfington_dash_course_v3.sql']){
 console.log('MIGRATION',f);await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
}
const open=(id,lease)=>one('select public.elf_arcade_run_open($1,$2)',[id,lease]);const save=(id,lease,rev,req,cp,park=false,end=false)=>one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,$6,$7)',[id,lease,rev,req,JSON.stringify(cp),park,end]);



for(const f of fs.readdirSync("supabase/migrations").filter(f=>f>="20261230009130"&&f<"20261230009341").sort()) await db.exec(fs.readFileSync("supabase/migrations/"+f,"utf8"));
const state=id=>one('select secret from elf_arcade_private.action_state where attempt_id=$1',[id]);
const openWord=async(a,d)=>{await actor(a);await prior(a);return one('select public.elf_arcade_start_level($1,$2,$3)',['word-tiles',randomUUID(),d])};
const act=async(id,a,key=randomUUID())=>one('select public.elf_arcade_action($1,$2,$3::jsonb)',[id,key,JSON.stringify(a)]);
const choose=async(s,d=3)=>{s={...s};delete s.cpu_rack;return one('select elf_arcade_private.word_ai_choose($1::jsonb,$2)',[JSON.stringify(s),d])};
const sleep=()=>new Promise(r=>setTimeout(r,220));
const F='00000000-0000-0000-0000-000000000101',G='00000000-0000-0000-0000-000000000102',H='00000000-0000-0000-0000-000000000103';for(const [id,name] of [[F,'Test C'],[G,'Test D'],[H,'Test E']]){await db.query('insert into auth.users(id) values($1)',[id]);await db.query("insert into auth.sessions values($1,$2,now()+interval '1 day')",['1'+id.slice(1),id]);await db.query('insert into public.profiles values($1,$2)',[id,name]);}

await actor(A);await one('select public.elf_arcade_catalog()');await db.query("update elf_arcade_private.weekly set game_id='star-battle' where week_start=elf_arcade_private.uk_week(now())");
const v=await openWord(A,3);assert.equal(v.challenge.version,3);assert.equal((await row(v.attempt_id)).expires_at,'infinity');await actor(A);const resume=await one('select public.elf_arcade_resume($1)',[v.attempt_id]);assert.equal(resume.state.match_rules,'word-full-match-v3');assert.equal(resume.state.turns_left,null);
const before=await wallet(A);let r;for(let n=0;n<120;n++){r=await act(v.attempt_id,{type:'pass'});if(r.status==='finished')break;await sleep()}assert.equal(r.status,'finished');assert.equal(r.result.tickets_awarded,0);assert.equal(r.result.snowballs_awarded,0);assert.equal(await wallet(A),before);assert.equal(await one('select count(*)::int from elf_arcade_private.fixed_level_results where attempt_id=$1',[v.attempt_id]),0);console.log('ACTUAL IDLE PASS-ONLY MATCH NO REWARD OR RANK',r.state.turns_taken,r.result.score,r.result.word_match.ending);
const h=await openWord(B,2);await actor(B);await db.query('update elf_arcade_private.action_state set seq=110 where attempt_id=$1',[h.attempt_id]);const m=await choose(await state(h.attempt_id),3),key=randomUUID();r=await act(h.attempt_id,m,key);assert.equal(r.seq,111);assert.equal(r.status,'active');assert.equal(await one('select count(*)::int from elf_arcade_private.word_full_receipts where attempt_id=$1 and seq=111',[h.attempt_id]),1);assert.deepEqual((await act(h.attempt_id,m,key)).state,r.state);console.log('ISOLATED LEGAL SERVER MOVE BEYOND LEGACY ACTION CAP; SEQ 111, IDEMPOTENT');
for(const outcome of ['win','draw','loss']){const values=[];for(let d=1;d<=3;d++){values.push(await one('select elf_arcade_private.word_ai_reward_raw($1::jsonb)',[JSON.stringify({score:160,difficulty:d,match_outcome:outcome,difficulty_score_policy:'word-difficulty-v1',match_rules:'word-full-match-v3'})]));}assert.ok(values[0]<values[1]&&values[1]<values[2]);console.log('WEIGHTED FULL MATCH',outcome,values);}
await db.close();
