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
await db.exec(fs.readFileSync('supabase/migrations/20261227000110_elfington_continuous_replays.sql','utf8'));
const game='santa-letter-sort',row=id=>one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[id]);
const secret=id=>one('select secret from elf_arcade_private.action_state where attempt_id=$1',[id]);
const balance=a=>one("select coalesce((select balance from elf_admin_private.snowball_wallets where player_id=$1),0)",[a]);
const action=async(a,id,p,key=randomUUID())=>{await actor(a);return one('select public.elf_arcade_action($1,$2,$3::jsonb)',[id,key,JSON.stringify(p)])};
async function clock(id,ms=350){
 await db.query("update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second',secret=jsonb_set(secret,'{issued_ms}',to_jsonb(floor(extract(epoch from clock_timestamp())*1000)::bigint-$2::bigint)) where attempt_id=$1",[id,ms]);
}
const old=await start(A,game);assert.equal(old.challenge.max_letters,30);const oldRow=await row(old.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261227000120_elfington_letter_sort_endurance.sql','utf8'));
assert.deepEqual(await row(old.attempt_id),oldRow);
const oldStart=await action(A,old.attempt_id,{type:'begin'});
assert.equal(oldStart.state.max_letters,30);
for(let i=0;i<30;i++){await clock(old.attempt_id);const st=await secret(old.attempt_id);await action(A,old.attempt_id,{type:'sort',zone:st.letter.zone});}
assert.equal((await row(old.attempt_id)).status,'finished');
let x=await start(A,game),y=await start(B,game);assert.equal(x.challenge.rules,'letter-endurance-v2');assert.equal(x.challenge.max_letters,undefined);assert.equal(x.challenge.ranked_level,undefined);assert.equal(x.challenge.ranked_policy,'matched-week-v1');assert.deepEqual(x.challenge,y.challenge);
assert.equal((await secret(x.attempt_id)).fair_draw_seed,(await secret(y.attempt_id)).fair_draw_seed);
let s=await action(A,x.attempt_id,{type:'begin'}),t=await action(B,y.attempt_id,{type:'begin'});assert.deepEqual(s.state.letter,t.state.letter);
assert.equal(s.state.fair_draw_seed,undefined);assert.equal(s.state.duration_ms,5200);
const initialBalance=await balance(A);
const past=Date.now()-3*60*60*1000;
await db.query("update elf_arcade_private.attempts set started_at=to_timestamp($2::double precision/1000),expires_at=clock_timestamp()+interval '1 second' where id=$1",[x.attempt_id,past]);
let last=5200,progress=[];
for(let i=0;i<270;i++){
 await clock(x.attempt_id,300);const st=await secret(x.attempt_id);const z=st.letter.zone;
 if(i<12){await clock(y.attempt_id,300);const sy=await secret(y.attempt_id);assert.deepEqual(st.letter,sy.letter);await action(B,y.attempt_id,{type:'sort',zone:sy.letter.zone});}
 const key=randomUUID();s=await action(A,x.attempt_id,{type:'sort',zone:z},key);assert.equal(s.status,'active');assert.equal(s.state.correct,i+1);assert.equal(s.state.stamps,3);assert.equal(s.result,null);assert.ok(s.state.duration_ms<=last);last=s.state.duration_ms;
 if(i===29||i===109||i===255){progress.push({after:s.state.correct,seq:s.seq,level:s.state.level,duration:s.state.duration_ms});const repeat=await action(A,x.attempt_id,{type:'sort',zone:z},key);assert.deepEqual(repeat.state,s.state,'receipt duplicate state');assert.equal(repeat.seq,s.seq);assert.equal(repeat.ack_seq,s.ack_seq);}
 if(i%6===5)assert.equal(s.state.progress,0);
}
assert.equal(last,1400);assert.equal(await balance(A),initialBalance);assert.ok(Date.parse((await row(x.attempt_id)).expires_at)>Date.now()+7100000);assert.equal((await row(x.attempt_id)).status,'active');
// No premature timeout; now miss three actual issued-letter deadlines.
await clock(x.attempt_id,100);await assert.rejects(action(A,x.attempt_id,{type:'timeout'}),/Letter is still active/);
for(let i=0;i<3;i++){await clock(x.attempt_id,last+351);const key=randomUUID();s=await action(A,x.attempt_id,{type:'timeout'},key);assert.equal(s.state.stamps,2-i);if(i===2){assert.equal(s.status,'finished');assert.equal(s.result.score,Math.floor(s.state.score/350));assert.equal(s.result.tickets_awarded,Math.floor(s.result.score/10));assert.deepEqual((await action(A,x.attempt_id,{type:'timeout'},key)).result,s.result);}}
assert.equal(await balance(A),initialBalance+s.result.tickets_awarded);
await actor(A);const board=await one("select public.elf_arcade_level_leaderboard('santa-letter-sort',25,null)");assert.equal(board.ranking_policy,'matched-week-v1');assert.equal(board.personal_best,s.result.score);
console.log('PASS Letter Sort authoritative checks: 270 correct (crossed 30 /110 /256), natural three expired letter deadlines settle exactly once, fair weekly sequence, no earned tickets until natural terminal, active lease renewed, legacy run preserved.',JSON.stringify({progress,score:s.result.score,tickets:s.result.tickets_awarded}));
await db.close();
