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


// Legacy attempt issued before migration; settle after all new sorted validators.
await actor(A);await prior(A);const fixed=await one("select public.elf_arcade_start_level($1,$2,$3)",['fourfold',randomUUID(),1]);const fixedID=fixed.attempt_id;
const fixedSecret=await one('select secret from elf_arcade_private.action_state where attempt_id=$1',[fixedID]);const fixedBefore=await row(fixedID);
const fixedSolution={groups:fixedSecret.groups.map(g=>g.tiles),answer:fixedSecret.tiles.find(t=>t.id===fixedSecret.sealed_id).word};
const sleep=()=>new Promise(r=>setTimeout(r,260));
await db.exec(fs.readFileSync('supabase/migrations/20261230009130_elfington_fourfold_endurance.sql','utf8'));
for(const f of ['supabase/migrations/20261230009205_elfington_block_fit_endurance.sql',process.env.FOURFOLD_GARDEN_MIGRATION||'supabase/migrations/20261230009213_elfington_star_move_endurance.sql',process.env.FOURFOLD_ARROW_MIGRATION||'supabase/migrations/20261230009230_elfington_arrow_endurance.sql']){
 await db.exec(fs.readFileSync(f,'utf8'));console.log('CHAIN',f);
}
assert.deepEqual(await row(fixedID),fixedBefore);
let fixedReceipt;
for(const action of [{type:'unlock',answer:fixedSolution.answer},...fixedSolution.groups.map(tiles=>({type:'group',tiles}))]){
 await sleep();const req=randomUUID();if(action.tiles===fixedSolution.groups.at(-1))await age(fixedID,25);
 fixedReceipt=await one('select public.elf_arcade_action($1,$2,$3::jsonb)',[fixedID,req,JSON.stringify(action)]);
 if(fixedReceipt.status==='finished'){
  const balance=await wallet(A);const duplicate=await one('select public.elf_arcade_action($1,$2,$3::jsonb)',[fixedID,req,JSON.stringify(action)]);
  assert.deepEqual(duplicate.result,fixedReceipt.result);assert.equal(await wallet(A),balance);
 }
}
assert.equal(fixedReceipt.status,'finished');assert.equal(fixedReceipt.result.score,17);assert.equal(fixedReceipt.result.tickets_awarded,1);
console.log('PASS legacy fixed V1 17/1, duplicate, exact row pinned');
const openRun=()=>start(A,'fourfold');
const solution=async id=>{const s=await one('select secret from elf_arcade_private.action_state where attempt_id=$1',[id]);return {groups:s.groups.map(g=>g.tiles),answer:s.tiles.find(t=>t.id===s.sealed_id).word,state:s}};
const action=async(id,a,req=randomUUID())=>{await actor(A);return one('select public.elf_arcade_action($1,$2,$3::jsonb)',[id,req,JSON.stringify(a)])};
const boardAge=id=>db.query("update elf_arcade_private.action_state set secret=secret||jsonb_build_object('board_started_at',clock_timestamp()-interval '13 seconds') where attempt_id=$1",[id]);
const v2=await openRun(),old=await solution(v2.attempt_id);assert.equal(old.state.mini_rules,undefined);
await db.exec(fs.readFileSync('supabase/migrations/20261230009310_elfington_fourfold_mixed_mini.sql','utf8'));
const collided=await one("select pg_get_constraintdef(oid) from pg_constraint where conrelid='elf_arcade_private.action_state'::regclass and conname='action_state_seq_check'");
assert.ok(collided.includes('block-fit-endurance-v2')&&!collided.includes('fourfold-endurance-v2'));
await db.exec(fs.readFileSync('supabase/migrations/20261230009311_elfington_fourfold_block_fit_seq_compat.sql','utf8'));
const repaired=await one("select pg_get_constraintdef(oid) from pg_constraint where conrelid='elf_arcade_private.action_state'::regclass and conname='action_state_seq_check'");
assert.ok(['block-fit-endurance-v2','fourfold-endurance-v2','letter-endurance-v2','salad_probe_count'].every(k=>repaired.includes(k)));
console.log('PASS sorted constraint collision repaired',repaired);
assert.deepEqual(await solution(v2.attempt_id),old);
await sleep();await action(v2.attempt_id,{type:'unlock',answer:old.answer});
for(let i=0;i<4;i++){await sleep();if(i===3)await boardAge(v2.attempt_id);await action(v2.attempt_id,{type:'group',tiles:old.groups[i]});}
await sleep();await action(v2.attempt_id,{type:'continue'});assert.equal((await solution(v2.attempt_id)).state.mini_rules,undefined);await sleep();await abort(A,v2.attempt_id);
console.log('PASS pinned V2 cipher-only after mixed migration');
// Test only the CHECK constraint on rollback-only fixture rows, not actual player gameplay.
for(const [secret,seq,allowed] of [[{},110,true],[{},111,false],[{},-1,false],[{salad_probe_count:1},230,true],[{salad_probe_count:1},231,false],[{rules:'letter-endurance-v2'},10000,true],[{rules:'block-fit-endurance-v2'},10000,true],[{rules:'fourfold-endurance-v2'},10000,true],[{rules:'unknown'},111,false]]){
 await db.exec('begin');
 try{
  const q=db.query('update elf_arcade_private.action_state set secret=$2::jsonb,seq=$3 where attempt_id=$1',[fixedID,JSON.stringify(secret),seq]);
  if(allowed)await q;else await assert.rejects(q,e=>e.code==='23514'&&e.constraint==='action_state_seq_check');
 }finally{await db.exec('rollback')}
}
console.log('PASS exact legacy 110, probe 230, negative and unknown rejection; all three continuous exceptions');
const fresh=await openRun(),id=fresh.attempt_id,before=await wallet(A),kinds=new Set();let total=0;
for(let stage=1;stage<=21;stage++){
 const {state:st,groups,answer:word}=await solution(id);assert.equal(st.mini_rules,'mixed-v1');kinds.add(st.mini_kind);let answer=word;
 const pub=await one('select elf_arcade_private.fourfold_endurance_public($1::jsonb)',[JSON.stringify(st)]);assert.equal(pub.seal.kind,st.mini_kind);
 if(st.mini_kind==='cross'){assert.ok(pub.seal.layout.rows.every(r=>/^[#_]+$/.test(r)));assert.ok(pub.seal.layout.entries.every(x=>!x.answer&&x.length));answer=st.cross_layout.rows.map(r=>r.replaceAll('#','')).join('');await sleep();const wrong=answer.replace(/^./,x=>x==='A'?'B':'A');const reply=await action(id,{type:'unlock',answer:wrong});assert.equal(reply.state.seal_errors,1);}
 if(st.mini_kind==='wordle'){assert.equal(answer.length,5);const guess=answer==='APPLE'?'SLATE':'APPLE';await sleep();const reply=await action(id,{type:'unlock',answer:guess});assert.equal(reply.state.seal.guesses[0].marks,await one('select elf_arcade_private.fourfold_wordle_marks($1,$2)',[answer,guess]));assert.ok(!reply.state.seal.code);}
 await sleep();let receipt=await action(id,{type:'unlock',answer});assert.equal(receipt.state.seal,null);
 for(let i=0;i<4;i++){await sleep();if(i===3)await boardAge(id);receipt=await action(id,{type:'group',tiles:groups[i]});}
 assert.equal(receipt.state.phase,'boundary');assert.equal(receipt.state.banked,total+receipt.state.board_points);total=receipt.state.banked;assert.equal(await wallet(A),before);
 if(stage<21){await sleep();await action(id,{type:'continue'});}
 console.log('MIXED BOARD',stage,st.mini_kind,receipt.state.board_points,total);
}
assert.equal(kinds.size,3);const seq=await one('select seq from elf_arcade_private.action_state where attempt_id=$1',[id]);assert.ok(seq>110);
await sleep();const req=randomUUID(),cash=await action(id,{type:'cashout'},req);assert.equal(cash.result.score,total);assert.equal(cash.result.tickets_awarded,Math.floor(total/10));assert.deepEqual((await action(id,{type:'cashout'},req)).result,cash.result);assert.equal(await wallet(A),before+cash.result.tickets_awarded);
assert.equal(Number(await one('select count(*) from elf_arcade_private.fourfold_endurance_receipts where attempt_id=$1',[id])),seq+1);
console.log('PASS 21 mixed FourFold boards, actions',seq+1,'score',total,'tickets',cash.result.tickets_awarded,'exact single settlement');
for(const [game,rules,version] of [['festive-blocks','block-fit-endurance-v2',2],['star-battle','endurance-v2','star-endurance-replay-v2'],['santas-arrow-escape','endurance-v2','arrow-endurance-replay-v2']]){
 const a=await start(A,game);assert.equal(a.challenge.rules,rules);assert.equal(a.challenge.version,version);await age(a.attempt_id,30);await abort(A,a.attempt_id);console.log('PASS approved pinned challenge',game,version);
}
await db.close();
