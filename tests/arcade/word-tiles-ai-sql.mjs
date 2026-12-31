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
const commit=(a,id,t,score,ticks=t.ticks)=>one('select public.elf_arcade_commit_replay($1,$2,$3,$4::jsonb,$5,$6)',[id,a,'1'+a.slice(1),JSON.stringify(t),score,ticks]);
const prepare=async(a,id)=>{await actor(a);return one('select public.elf_arcade_prepare_replay($1)',[id])};
const row=id=>one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[id]);
const board=async(a,g)=>{await actor(a);return one('select public.elf_arcade_leaderboard($1,25)',[g])};
const wallet=a=>one("select coalesce((select balance from elf_admin_private.snowball_wallets where player_id=$1),0)",[a]);
for(const f of ['20261227000110_elfington_continuous_replays.sql','20261227000120_elfington_letter_sort_endurance.sql','20261227000130_elfington_endurance_prefix_v3.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
await db.exec(fs.readFileSync('supabase/migrations/20261227000135_elfington_bubble_sorting_endurance.sql','utf8'));
for(const f of ['20261227000140_elfington_knockdown_round_ledger.sql','20261227000150_elfington_village_workshop_endurance.sql']) await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));

await db.exec(fs.readFileSync('supabase/migrations/20261227000160_elfington_snow_district_ledger.sql','utf8'));



await db.exec(fs.readFileSync('supabase/migrations/20261227000170_elfington_word_salad_year_round.sql','utf8'));

for(const f of fs.readdirSync('supabase/migrations').filter(f=>f>='20261227000180'&&f<'20261229000330').sort()) await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));

for(const f of ['20261229000330_elfington_syrup_sort_endurance.sql','20261229000340_elfington_syrup_paid_undo.sql','20261230000900_elfington_arcade_durable_runs.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
for(const f of ['20261230001000_elfington_syrup_score_v4.sql','20261230003000_elfington_sweets_endurance.sql',...(fs.existsSync('supabase/migrations/20261230003100_elfington_knockdown_first_clear_reward.sql')?['20261230003100_elfington_knockdown_first_clear_reward.sql']:[])])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));

await db.exec(fs.readFileSync('supabase/migrations/20261230009112_elfington_crystal_burst_score_v3.sql','utf8'));

const MIG='supabase/migrations/20261230009200_elfington_word_tiles_computer_v2.sql';
await actor(A);const old=await start(A,'word-tiles');assert.equal(old.challenge.version,1);
const oldState=await row(old.attempt_id);
await db.exec(fs.readFileSync(MIG,'utf8'));console.log('Migration applied');
assert.deepEqual(await row(old.attempt_id),oldState);
const legacy=await one('select public.elf_arcade_action($1,$2,$3::jsonb)',[old.attempt_id,randomUUID(),JSON.stringify({type:'pass'})]);assert.equal(legacy.state.turns_left,9);assert.equal(legacy.state.cpu_score,undefined);await abort(A,old.attempt_id);
const state=id=>one('select secret from elf_arcade_private.action_state where attempt_id=$1',[id]);
const act=(id,a,key=randomUUID())=>one('select public.elf_arcade_action($1,$2,$3::jsonb)',[id,key,JSON.stringify(a)]);
const choose=(s,d)=>one('select elf_arcade_private.word_ai_choose($1::jsonb,$2)',[JSON.stringify(s),d]);
const asPlayer=(s)=>({phase:'battle',rack:s.rack,bag:s.bag,board:s.board,score:s.score,plays:s.plays,turns_left:s.turns_left,last_words:[],fair_draw_seed:s.fair_draw_seed});
const bags=[];
for(let d=1;d<=3;d++){
 await actor(A);await prior(A);const startKey=randomUUID();
 const x=await one('select public.elf_arcade_start_level($1,$2,$3)',['word-tiles',startKey,d]);
 assert.equal(x.challenge.version,2);assert.equal(x.challenge.difficulty,d);assert.equal(x.challenge.bag_count,86);assert.ok(!('cpu_rack' in x.challenge));
 assert.deepEqual((await one('select public.elf_arcade_start_level($1,$2,$3)',['word-tiles',startKey,d])).attempt_id,x.attempt_id);
 let r=null,playerMoves=0,cpuMoves=0,ms=0,initial=await state(x.attempt_id);bags.push(initial.bag.join(''));
 const first=await choose(asPlayer(initial),3);assert.equal(first.type,'play');
 for(let n=0;n<10;n++){
  const s=await state(x.attempt_id);const move=await choose(asPlayer(s),3);
  const t=Date.now(),key=randomUUID();r=await act(x.attempt_id,move,key);ms+=Date.now()-t;
  assert.ok(r.state);assert.equal(r.state.turns_left,9-n);assert.ok(!('cpu_rack' in r.state));
  const replay=await act(x.attempt_id,move,key);assert.deepEqual(replay.state,r.state);
  if(move.type==='play')playerMoves++;if(r.state.cpu_last_type==='play')cpuMoves++;
  const privateState=await state(x.attempt_id);
  assert.equal(Object.keys(privateState.board).length+privateState.rack.length+privateState.cpu_rack.length+privateState.bag.length,100);
  console.log('turn',d,n+1,r.state.score,r.state.cpu_score,r.state.cpu_last_words);
  if(r.status==='finished')break;
  await new Promise(z=>setTimeout(z,220));
 }
 assert.equal(r.status,'finished');
 assert.equal(r.result.tickets_awarded,Math.floor(r.result.score/10));
 const rr=await row(x.attempt_id);assert.equal(rr.validator,'word-tiles-ai-v2');assert.equal(rr.trace.word_match.computer_score,r.state.cpu_score);
 const ledger=await one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[x.attempt_id]);assert.equal(ledger,1);
 console.log('MATCH',d,JSON.stringify({outcome:r.state.match_outcome,player:r.state.score,cpu:r.state.cpu_score,points:r.result.score,tickets:r.result.tickets_awarded,playerMoves,cpuMoves,ms}));
}
assert.equal(new Set(bags).size,3);
await actor(A);for(let d=1;d<=3;d++){const lb=await one('select public.elf_arcade_level_leaderboard($1,$2,$3)',['word-tiles',25,d]);assert.equal(lb.level,d);assert.equal(lb.level_type,'difficulty');console.log('BOARD',d,lb.rows.length)}

// Comparable simulation across the same four deterministic bag seeds. The
// mid-strength solver plays the player's side, does not know the CPU rack.
const sim=[];
for(let sample=1;sample<=4;sample++){
 await one('select setseed($1)',[-0.8+sample*.3]);
 const fresh=await one('select elf_arcade_private.word_ai_new(2)');fresh.fair_draw_seed='word-ai-calibration-'+sample;
 for(let d=1;d<=3;d++){
  let s={...fresh,difficulty:d};
  for(let n=0;n<10&&s.phase==='battle';n++){
   const a=await choose(asPlayer(s),2);
   s=await one('select elf_arcade_private.word_ai_step($1::jsonb,$2::jsonb)',[JSON.stringify(s),JSON.stringify(a)]);
  }
  const row={sample,d,player:s.score,cpu:s.cpu_score,outcome:s.match_outcome,plays:s.plays,cpuPlays:s.cpu_plays};
  sim.push(row);console.log('SIM',JSON.stringify(row));
 }
}
for(let d=1;d<=3;d++){
 const ss=sim.filter(x=>x.d===d);
 console.log('SIM SUMMARY',d,JSON.stringify({wins:ss.filter(x=>x.outcome==='win').length,draws:ss.filter(x=>x.outcome==='draw').length,losses:ss.filter(x=>x.outcome==='loss').length,cpuAverage:ss.reduce((a,x)=>a+x.cpu,0)/ss.length,playerAverage:ss.reduce((a,x)=>a+x.player,0)/ss.length}));
}
// Actual no-input session receives zero even if the computer completes its own turns.
await actor(A);await prior(A);const idle=await one('select public.elf_arcade_start_level($1,$2,$3)',['word-tiles',randomUUID(),1]);let end;
for(let n=0;n<10;n++){end=await act(idle.attempt_id,{type:'pass'});if(end.status==='finished')break;await new Promise(z=>setTimeout(z,220));}
assert.equal(end.status,'finished');assert.equal(end.result.score,0);assert.equal(end.result.tickets_awarded,0);console.log('IDLE zero points and tickets');
// Expiration prevents any further turns or reward; another actor cannot act.
await prior(A);const exp=await one('select public.elf_arcade_start_level($1,$2,$3)',['word-tiles',randomUUID(),3]);
await actor(B);await assert.rejects(act(exp.attempt_id,{type:'pass'}),/Attempt unavailable/);
await actor(A);await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '3 hours',expires_at=clock_timestamp()-interval '1 second' where id=$1",[exp.attempt_id]);
const expired=await act(exp.attempt_id,{type:'pass'});assert.equal(expired.status,'expired');assert.equal(expired.seq,0);assert.equal(expired.result,null);console.log('EXPIRED owner/auth protected no receipt');
await db.close();
