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



for(const f of fs.readdirSync("supabase/migrations").filter(f=>f>="20261230009130"&&f<"20261230009340").sort()) await db.exec(fs.readFileSync("supabase/migrations/"+f,"utf8"));
const state=id=>one('select secret from elf_arcade_private.action_state where attempt_id=$1',[id]);
const openWord=async(a,d)=>{await actor(a);await prior(a);return one('select public.elf_arcade_start_level($1,$2,$3)',['word-tiles',randomUUID(),d])};
const act=async(id,a,key=randomUUID())=>one('select public.elf_arcade_action($1,$2,$3::jsonb)',[id,key,JSON.stringify(a)]);
const choose=async(s,d=3)=>{s={...s};delete s.cpu_rack;return one('select elf_arcade_private.word_ai_choose($1::jsonb,$2)',[JSON.stringify(s),d])};
const sleep=()=>new Promise(r=>setTimeout(r,220));
const F='00000000-0000-0000-0000-000000000101',G='00000000-0000-0000-0000-000000000102',H='00000000-0000-0000-0000-000000000103';for(const [id,name] of [[F,'Test C'],[G,'Test D'],[H,'Test E']]){await db.query('insert into auth.users(id) values($1)',[id]);await db.query("insert into auth.sessions values($1,$2,now()+interval '1 day')",['1'+id.slice(1),id]);await db.query('insert into public.profiles values($1,$2)',[id,name]);}
let legacy=await openWord(A,2),old=await state(legacy.attempt_id);assert.equal(legacy.challenge.version,2);await act(legacy.attempt_id,await choose(old));let oldActive=await row(legacy.attempt_id),oldState=await state(legacy.attempt_id);
let historical=await openWord(B,1),r;for(let i=0;i<10;i++){r=await act(historical.attempt_id,await choose(await state(historical.attempt_id)));if(r.status==='finished')break;await sleep()}assert.equal(r.status,'finished');const oldFinished=await row(historical.attempt_id),oldResult=r.result,oldBalance=await wallet(B);
await db.exec(fs.readFileSync('supabase/migrations/20261230009340_elfington_word_tiles_full_match_v3.sql','utf8'));
for(const f of fs.readdirSync('supabase/migrations').filter(f=>f>'20261230009340_elfington_word_tiles_full_match_v3.sql').sort())await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
{const current=await row(legacy.attempt_id);assert.equal(current.fleet_win_v2,false);delete current.fleet_win_v2;assert.deepEqual(current,oldActive);}assert.deepEqual(await state(legacy.attempt_id),oldState);{const current=await row(historical.attempt_id);assert.equal(current.fleet_win_v2,false);delete current.fleet_win_v2;assert.deepEqual(current,oldFinished);}assert.equal(await wallet(B),oldBalance);
await actor(A);for(let i=1;i<10;i++){await sleep();r=await act(legacy.attempt_id,await choose(await state(legacy.attempt_id)));if(r.status==='finished')break;}assert.equal(r.status,'finished');assert.equal(r.result.word_match.match_rules,undefined);
await actor(B);{const current=await row(historical.attempt_id);assert.equal(current.fleet_win_v2,false);delete current.fleet_win_v2;assert.deepEqual(current,oldFinished);}
assert.equal((await one('select public.elf_arcade_word_tiles_high_scores(25)')).rows.length,0);console.log('HISTORIC AI V2 FINISHED/ACTIVE EXACT, excluded from V3 overall',oldResult.score,r.result.score);
const end=(s,why,side)=>one('select elf_arcade_private.word_full_end($1::jsonb,$2,$3)',[JSON.stringify(s),why,side]);
const direct=(s,m)=>one('select elf_arcade_private.word_full_step($1::jsonb,$2::jsonb)',[JSON.stringify(s),JSON.stringify(m)]);
const base=await one('select elf_arcade_private.word_ai_new(2)');delete base.turns_left;
Object.assign(base,{match_rules:'word-full-match-v3',difficulty_score_policy:'word-difficulty-v1',scoreless_turns:0,turns_taken:11,whose_turn:'player',score:100,cpu_score:80,plays:5,cpu_plays:4});
const boardFixture={'112':{l:'A',raw:'A'}};
let x=await direct({...base,board:boardFixture,rack:['T'],cpu_rack:['Q','E'],bag:[]},{type:'play',tiles:[{cell:113,slot:0,letter:'T'}]});
assert.equal(x.phase,'done');assert.equal(x.went_out,'player');assert.equal(x.cpu_last_type,null);assert.equal(x.score,113);assert.equal(x.cpu_score,69);assert.equal(x.turns_taken,12);
x=await direct({...base,board:boardFixture,rack:['Q','E'],cpu_rack:['T'],bag:[]},{type:'pass'});assert.equal(x.phase,'done');assert.equal(x.went_out,'computer');assert.equal(x.score,89);assert.equal(x.cpu_score,93);
x=await direct({...base,board:boardFixture,rack:['Q','E'],cpu_rack:['Z'],bag:[],scoreless_turns:5},{type:'pass'});assert.equal(x.phase,'done');assert.equal(x.ending,'scoreless');assert.equal(x.cpu_last_type,null);assert.equal(x.score,89);assert.equal(x.cpu_score,70);
x=await direct({...base,board:boardFixture,rack:['?','Q'],cpu_rack:['Z'],bag:[],scoreless_turns:5},{type:'play',tiles:[{cell:113,slot:0,letter:'T'}]});assert.equal(x.scoreless_turns<6,true);console.log('NATURAL END player/computer out immediately, six scoreless, rack adjustments, positive move resets');
async function full(a,d,featured=false,park=false){await actor(a);await one('select public.elf_arcade_catalog()');await db.query("update elf_arcade_private.weekly set game_id=$1 where week_start=elf_arcade_private.uk_week(now())",[featured?'word-tiles':'star-battle']);
 const v=await openWord(a,d);assert.equal(v.challenge.version,3);assert.equal(v.challenge.match_rules,'word-full-match-v3');assert.equal(v.challenge.turns,undefined);assert.equal(v.challenge.turns_left,null);const id=v.attempt_id,lease=randomUUID();assert.equal(v.reward_policy.weekly_uncapped===true,featured);let o=await open(id,lease);assert.equal(o.conflict!==true,true);let result,n=0;
 while(n<120){const secret=await state(id),m=await choose(secret,3),key=randomUUID();result=await act(id,m,key);const dup=await act(id,m,key);assert.deepEqual(dup.state,result.state);n++;if(result.status==='finished')break;assert.equal(result.state.turns_left,null);assert.equal(result.state.turns_taken,n);assert.ok(!('cpu_rack' in result.state)&&!('bag' in result.state));if(n===11&&park){const before=await state(id);const revision=(await one('select public.elf_arcade_saved_run()')).revision;await save(id,lease,revision,randomUUID(),{version:1,seq:n},true,false);await db.query("update elf_arcade_private.run_segments set started_at=started_at-interval '14 hours', touched_at=touched_at-interval '14 hours', ended_at=case when ended_at is null then null else ended_at-interval '14 hours' end where attempt_id=$1",[id]);await db.query("update elf_arcade_private.attempts set started_at=started_at-interval '14 hours' where id=$1",[id]);let resumed=await open(id,randomUUID());assert.equal(resumed.attempt_id,id);assert.deepEqual(await state(id),before);assert.deepEqual((await one('select public.elf_arcade_resume($1)',[id])).state,result.state);console.log('OVER 10 TURNS; 14 HOURS PARKED, EXACT BAG/RACK/BOARD/TURN/DIFFICULTY',n);}await sleep();}
 assert.equal(result.status,'finished');const m=result.result.word_match;assert.equal(m.match_rules,'word-full-match-v3');const raw=Math.max(0,m.player_score+Math.trunc(m.player_score*[0,20,40][d-1]/100)+m.win_bonus);assert.equal(result.result.score,Math.floor(raw/4));assert.equal(result.result.snowballs_awarded,featured?Math.floor(result.result.score/10):0);assert.equal(result.result.tickets_awarded,featured?0:Math.floor(result.result.score/10));assert.equal(await one('select count(*)::int from elf_arcade_private.word_full_receipts where attempt_id=$1',[id]),n);assert.equal(await one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[id]),1);console.log('VERIFIED FULL MATCH',d,n,JSON.stringify(m),result.result.score,result.result.tickets_awarded,result.result.snowballs_awarded);return result;
}
await full(F,2,false,true);
if(process.env.EXTENDED){await full(G,1);await full(H,3,true);}
const ranks=await one('select public.elf_arcade_word_tiles_high_scores(25)');assert.ok(ranks.rows.length>=1);assert.ok(!ranks.rows.some(q=>q.player_id===A||q.player_id===B));
console.log('V3 OVERALL',JSON.stringify(ranks.rows));
await db.close();
