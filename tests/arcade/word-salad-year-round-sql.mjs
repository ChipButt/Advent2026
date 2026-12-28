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
const old=await start(A,'word-salad'),oldRow=await row(old.attempt_id);
const oldCache=await one("select to_jsonb(q) from elf_arcade_private.fixed_level_challenges q where game_id='word-salad' and level=1");
await db.exec(fs.readFileSync('supabase/migrations/20261227000170_elfington_word_salad_year_round.sql','utf8'));
assert.deepEqual(await row(old.attempt_id),oldRow);
assert.deepEqual(await one("select to_jsonb(q) from elf_arcade_private.fixed_level_challenges q where game_id='word-salad' and level=1 and version='fixed-level-v1'"),oldCache);
const sendWord=async(a,id,path)=>{await actor(a);await db.query("update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=$1",[id]);return one('select public.elf_arcade_action($1,$2,$3::jsonb)',[id,randomUUID(),JSON.stringify({type:'word',path})])};
async function finish(a,x){const secret=await one('select secret from elf_arcade_private.action_state where attempt_id=$1',[x.attempt_id]);await age(x.attempt_id,15);let res;for(const w of secret.answers)res=await sendWord(a,x.attempt_id,w.paths[0]);assert.equal(res.status,'finished');return {secret,res};}
const past=await finish(A,old);assert.equal((await board(A,'word-salad')).personal_best,null);
const themes=['Cricket terms','At the airport','In a bakery'],proof=[];
for(let l=1;l<=3;l++){
 await actor(A);await prior(A);const x=await one('select public.elf_arcade_start_level($1,$2,$3)',['word-salad',randomUUID(),l]);
 await actor(B);await prior(B);const y=await one('select public.elf_arcade_start_level($1,$2,$3)',['word-salad',randomUUID(),l]);
 assert.deepEqual(x.challenge,y.challenge);assert.equal(x.challenge.theme,themes[l-1]);assert.equal(x.challenge.board_version,'salad-year-round-v2');assert.equal(x.challenge.ranked_policy,'fixed-level-v1');
 assert.equal(x.challenge.answers,undefined);assert.equal(x.challenge.lengths.length,6);
 assert.ok(x.effective_elapsed_ms>=0);
 await age(x.attempt_id,15);await actor(A);const resumed=await one('select public.elf_arcade_resume($1)',[x.attempt_id]);assert.ok(resumed.effective_elapsed_ms>=15000);
 const {secret,res}=await finish(A,x);assert.ok(res.effective_elapsed_ms>=15000);assert.equal(res.result.status,'finished');assert.equal(res.result.tickets_awarded,Math.floor(res.result.score/10));
 const b=await finish(B,y);assert.deepEqual(b.secret,secret);
 await actor(A);const boardNow=await one('select public.elf_arcade_level_leaderboard($1,25,$2)',['word-salad',l]);assert.equal(boardNow.personal_best,res.result.score);assert.equal(boardNow.rows.length,2);
 proof.push({round:l,challenge:x.challenge,answers:secret.answers,receipt:res.result});
 console.log('PASS year-round round',l,x.challenge.theme,x.challenge.grid,res.result.score,res.result.tickets_awarded);
}
fs.writeFileSync('../word-salad-proof.json',JSON.stringify(proof,null,2));
console.log('PASS old challenge/receipt preserved, identical all-player boards, six legal words each, round-specific leaderboard/rewards');
await db.close();
