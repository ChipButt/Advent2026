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

for(const f of ['20261230001000_elfington_syrup_score_v4.sql','20261230003000_elfington_sweets_endurance.sql']) await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));


for(const f of ['20261230003100_elfington_knockdown_first_clear_reward.sql','20261230009112_elfington_crystal_burst_score_v3.sql']) await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
process.env.BLOCK_FIT_IMPORT_ONLY='1';
const {choices,tray}=await import(process.cwd()+'/tests/arcade/block-fit-v2-balance.mjs');
await actor(A); const legacy=await one('select public.elf_arcade_start_level($1,$2,$3)',['festive-blocks',randomUUID(),1]);
await db.exec(fs.readFileSync('supabase/migrations/20261230009205_elfington_block_fit_endurance.sql','utf8'));
assert.equal(legacy.challenge.version,1);assert.equal(legacy.reward_policy.raw_score_step,2500);
const flatten=b=>b.flat().map(Boolean).map(Number);
function best(board,t){const opts=choices(flatten(board),t,'strong');let best=null,merit=-Infinity;for(const o of opts.slice(0,12)){const tt=t.map((p,i)=>i===o.slot?{...p,used:true}:p);const rem=tt.every(p=>p.used);const v=o.val+(rem?0:choices(o.next,tt,'strong')[0]?.val*.6||-1e6);if(v>merit){merit=v;best=o;}}return best;}
async function action(actorId,attempt,state,choice){await actor(actorId);await db.query("update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=$1",[attempt.attempt_id]);await age(attempt.attempt_id,Math.max(20,(state.placements+1)*3));const req=randomUUID(),act={type:'place',slot:choice.slot,row:choice.r,col:choice.c};const receipt=await one('select public.elf_arcade_action($1,$2,$3::jsonb)',[attempt.attempt_id,req,JSON.stringify(act)]);const expected=state.score+choice.gain+(state.rules!=='block-fit-endurance-v2'?-choice.lines*180:(choice.lines>0&&(state.lines||0)===0?600:0));assert.equal(receipt.state.score,expected);if(state.version===2&&(state.lines||0)===0&&choice.lines>0){assert.ok(receipt.state.score>=1000,'first clear must guarantee 1 ticket');console.log('FIRST CLEAR GUARANTEED',receipt.state.placements,receipt.state.score)}assert.deepEqual(flatten(receipt.state.board),choice.next);assert.equal(receipt.state.placements,state.placements+1);return {receipt,req,act};}
let o=best(legacy.challenge.board,legacy.challenge.tray),legacyState=legacy.challenge;for(let i=0;i<60&&legacyState.phase==='battle';i++){const {receipt}=await action(A,legacy,legacyState,o);legacyState=receipt.state;if(receipt.status==='finished'){assert.equal(receipt.result.reward_policy.raw_score_step,2500);console.log('LEGACY AFTER UPGRADE',legacyState.placements,receipt.result.tickets_awarded);break;}o=best(legacyState.board,legacyState.tray);}
assert.equal(legacyState.phase,'done');
await actor(B);let fresh=await start(B,'festive-blocks');assert.equal(fresh.challenge.version,2);assert.equal(fresh.reward_policy.raw_score_step,1000);assert.ok(!fresh.challenge.fair_draw_seed);assert.equal(fresh.challenge.max_placements,undefined);
// Use a deterministic audited seed only in this disposable fixture; all tray draws, actions and score are from actual server functions.
let chosen='audit:0',max=0;
for(let i=0;i<20;i++){let seed='audit:'+i,board=Array(100).fill(0),t=tray(seed,0),m=0;for(;m<250;){let opts=choices(board,t,'strong');if(!opts.length)break;let ch=opts[0],merit=-Infinity;for(const o of opts.slice(0,12)){let tt=t.map((p,i)=>i===o.slot?{...p,used:true}:p),rem=tt.every(p=>p.used),v=o.val+(rem?0:choices(o.next,tt,'strong')[0]?.val*.6||-1e6);if(v>merit){merit=v;ch=o;}}board=ch.next;t[ch.slot].used=true;m++;if(t.every(p=>p.used))t=tray(seed,m/3)}if(m>max){max=m;chosen=seed}if(m>=240)break;}
assert.ok(max>110);console.log('STRONG AUDIT SEED',chosen,max);
const secret=await one('select elf_arcade_private.blocks_v2_new($1)',[chosen]);await db.query("update elf_arcade_private.action_state set secret=$2::jsonb where attempt_id=$1",[fresh.attempt_id,JSON.stringify(secret)]);
let state=secret,terminal=null;
for(let i=0;i<300&&state.phase==='battle';i++){
 const o=i>=240?choices(flatten(state.board),state.tray,'strong').at(-1):best(state.board,state.tray);assert.ok(o);
 const {receipt,req,act}=await action(B,fresh,state,o);state=receipt.state;if(state.placements%3===0)assert.deepEqual(state.tray,tray(chosen,state.placements/3));
 if([60,111,231].includes(state.placements)){assert.equal(receipt.status,'active');const resumed=await one('select public.elf_arcade_resume($1)',[fresh.attempt_id]);assert.deepEqual(resumed.state,state);assert.equal(resumed.seq,state.placements);const dup=await one('select public.elf_arcade_action($1,$2,$3::jsonb)',[fresh.attempt_id,req,JSON.stringify(act)]);assert.equal(dup.seq,receipt.seq);console.log('CONTINUOUS SERVER RESUME/RETRY',state.placements,state.stage,state.score)}
 if(receipt.status==='finished'){terminal=receipt;const dup=await one('select public.elf_arcade_action($1,$2,$3::jsonb)',[fresh.attempt_id,req,JSON.stringify(act)]);assert.deepEqual(dup.result,receipt.result);break;}
}
assert.equal(state.phase,'done');assert.ok(state.placements>110);assert.equal(await one('select elf_arcade_private.blocks_any_fit($1::jsonb,$2::jsonb)',[JSON.stringify(state.board),JSON.stringify(state.tray)]),false);assert.equal(terminal.result.reward_policy.raw_score_step,1000);assert.equal(terminal.result.tickets_awarded,Math.floor(state.score/1000));
console.log('V2 AUTHORITATIVE TERMINAL',state.placements,state.stage,state.score,terminal.result.score,terminal.result.tickets_awarded);
await db.close();
