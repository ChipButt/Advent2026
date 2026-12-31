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



for(const f of fs.readdirSync("supabase/migrations").filter(f=>f>="20261230009130").sort()) await db.exec(fs.readFileSync("supabase/migrations/"+f,"utf8"));

const boardOverall=(g)=>one('select public.elf_arcade_overall_high_scores($1,25)',[g]);
const startL=async(a,g,l=null)=>{await actor(a);await prior(a);return one('select public.elf_arcade_start_level($1,$2,$3)',[g,randomUUID(),l]);};
console.log('CATALOG', (await db.query("select id,validator,elf_arcade_private.indexed_game(validator) AS selectable from elf_arcade_private.games where active order by id")).rows);
const snapshot=()=>one("select jsonb_build_object('attempts',(select count(*) from elf_arcade_private.attempts),'receipts',(select count(*) from elf_arcade_private.receipts),'wallet',(select sum(balance) from elf_admin_private.snowball_wallets))");
const jigsaw=async(a,grid,picture)=>{await actor(a);await prior(a);const x=await one('select public.elf_jigsaw_begin($1,$2,$3,$4)',[picture,grid,randomUUID(),false]); const trace=x.challenge.tokens.map((t,i)=>[t,Math.floor(i/grid),i%grid,0,0]);const y=await one('select public.elf_jigsaw_save($1,$2,$3,$4::jsonb,$5::jsonb)',[x.attempt_id,x.challenge.generation,0,JSON.stringify(trace),'{}']);assert.equal(y.status,'finished');assert.deepEqual(await one('select public.elf_jigsaw_save($1,$2,$3,$4::jsonb,$5::jsonb)',[x.attempt_id,x.challenge.generation,0,JSON.stringify(trace),'{}']),y);return y.result.score;};
assert.equal(await jigsaw(A,3,'puzzle-01'),20);assert.equal(await jigsaw(A,8,'puzzle-02'),160);assert.equal(await jigsaw(B,6,'puzzle-03'),90);await actor(A);let j=await boardOverall('jigsaw');assert.deepEqual(j.rows.map(r=>[r.player_id,r.score]),[[A,160],[B,90]]);assert.equal(j.personal_best,160);assert.equal(j.tie_break,null);assert.equal((await one("select public.elf_arcade_level_leaderboard('jigsaw',25,1)")).rows[0].score,20);console.log('JIGSAW actual three valid completions, duplicates, one per player, 160 >90, old level preserved');
const word=async(a,delay)=>{const x=await startL(a,'word-salad');const secret=await one('select secret from elf_arcade_private.action_state where attempt_id=$1',[x.attempt_id]);let y;for(const [i,w] of secret.answers.entries()){await age(x.attempt_id,1+delay*(i+1));await db.query("update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=$1",[x.attempt_id]);y=await one('select public.elf_arcade_action($1,$2,$3::jsonb)',[x.attempt_id,randomUUID(),JSON.stringify({type:'word',path:w.paths[0]})]);}assert.equal(y.status,'finished');return [x.challenge.ranked_level,y.result.score];};
const w1=await word(A,24),w2=await word(A,2),w3=await word(B,12);assert.equal(w2[0],w1[0]+1);assert(w2[1]>w1[1]);await actor(A);let s=await boardOverall('word-salad');assert.equal(s.rows.length,2);assert.equal(s.personal_best,w2[1]);assert.equal(s.rows[0].player_id,A);console.log('WORD SALAD real six-word solves and score ordering',w1,w2,w3);
// Fixture-only authoritative completion rows for read API tie/legacy/moderation checks.
// No writes to actual project, no payout path used or modified.
async function fixture(a,g,level,raw,points,wall,extra={}){const x=await startL(a,g,level);await db.query("update elf_arcade_private.attempts set status='finished',score=$2,reward_points=$3,trace='[]'::jsonb,completed_at=started_at+make_interval(secs=>$4),challenge=challenge||$5::jsonb where id=$1",[x.attempt_id,raw,points,wall,JSON.stringify(extra)]);await db.query('insert into elf_arcade_private.fixed_level_results values($1)',[x.attempt_id]);return x.attempt_id;}
for(const g of ['fleet-battle','shift-in-maze','mahjong']){await fixture(A,g,1,45,10,80);await fixture(A,g,2,30,13,70);await fixture(B,g,3,25,13,60);await actor(A);let b=await boardOverall(g);assert.equal(b.rows.length,2,g);// Fleet's approved overall board recalibrates historical raw verified shots for display only. The fixture's stored pre-calibration point values (10/13/13) remain untouched: 45 shots -> 67, 30 -> 72, 25 -> 75 under 30 + floor(4500/(75+shots)).
 if(g==='fleet-battle'){assert.equal(b.personal_best,72);assert.deepEqual(b.rows.map(r=>[r.player_id,r.score,r.rank]),[[B,75,1],[A,72,2]]);assert.equal(await one("select count(*)::int from elf_arcade_private.attempts where game_id='fleet-battle' and status='finished' and reward_points in (10,13)"),3);}
 else{assert.equal(b.personal_best,13);assert.equal(b.rows[0].player_id,B);assert.equal(b.rows[0].rank,1);assert.equal(b.rows[1].rank,2);}
 console.log(g,'aggregate SQL fixture, actual server start and pin, one best per player, historical stored points untouched',b.rows.map(r=>[r.name,r.score,r.rank]));}
// Word Tiles has its own version-scoped overall RPC; generic table scores continue to use their separate approved RPC. New full-match fixture rows are merged across difficulties; historical AI v2 is deliberately not comparable.
const wordFixtureA=await fixture(A,'word-tiles',1,84,21,80),wordFixtureB=await fixture(A,'word-tiles',3,124,31,70),wordFixtureC=await fixture(B,'word-tiles',2,96,24,60);await actor(A);
const wt=await one('select public.elf_arcade_word_tiles_high_scores(25)');assert.deepEqual(wt.rows.map(r=>[r.player_id,r.score,r.rank]),[[A,31,1],[B,24,2]]);assert.equal(wt.personal_best,31);
console.log('WORD TILES one overall v3 board across difficulty, fixture-only read',wt.rows.map(r=>[r.name,r.score,r.rank]));
const before=await snapshot();for(const g of ['fleet-battle','shift-in-maze','word-salad','mahjong','jigsaw'])await boardOverall(g);await one('select public.elf_arcade_word_tiles_high_scores(25)');assert.deepEqual(await snapshot(),before);await assert.rejects(boardOverall('fourfold'),/Overall scores unavailable/);assert.equal(await one("select has_function_privilege('anon','public.elf_arcade_overall_high_scores(text,int)','execute')"),false);assert.equal(await one("select has_function_privilege('authenticated','public.elf_arcade_overall_high_scores(text,int)','execute')"),true);await db.close();console.log('PASS read-only, authorization, untouched old round scores');
