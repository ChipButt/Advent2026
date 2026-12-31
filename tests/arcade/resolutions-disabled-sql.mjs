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
const open=(id,lease)=>one('select public.elf_arcade_run_open($1,$2)',[id,lease]);const save=(id,lease,rev,req,cp,park=false,end=false)=>one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,$6,$7)',[id,lease,rev,req,JSON.stringify(cp),park,end]);
await db.exec(fs.readFileSync('supabase/migrations/20261230001000_elfington_syrup_score_v4.sql','utf8'));
const old=await start(B,'snowy-sweets'),oldRow=await row(old.attempt_id);assert.equal(old.challenge.version,'sweets-replay-v1');
await db.exec(fs.readFileSync('supabase/migrations/20261230003000_elfington_sweets_endurance.sql','utf8'));assert.deepEqual(await row(old.attempt_id),oldRow);

// Load every later Arcade migration in exact chronological order.
for(const f of fs.readdirSync('supabase/migrations').filter(f=>f>'20261230003000_elfington_sweets_endurance.sql'&&f<'20261231011000').sort())await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const village=fs.readFileSync('supabase/workshop-release/dec15-v7-awards.sql','utf8');
const extract=(start,end)=>village.slice(village.indexOf(start),village.indexOf(end));
await db.exec(extract('create table elf_village_private.award_activity','create function elf_village_private.award_first'));
await db.exec(extract('create function elf_village_private.award_first','create function elf_village_private.award_spend'));
await db.exec(`create function elf_village_private.award_snapshot(a uuid,k text) returns jsonb language sql stable as $$select '{}'::jsonb$$;
create table elf_village_private.player_gifts(id uuid primary key,sender uuid not null references public.profiles,recipient uuid not null references public.profiles,item text,contents jsonb,cost int,created_at timestamptz default now());
create function elf_village_private.gift_quote(p_recipient uuid,p_item text,p_qty int) returns jsonb language sql as $$select '{"price":1,"contents":[]}'::jsonb$$;
create function elf_village_private.shop_state(a uuid) returns jsonb language sql as $$select '{}'::jsonb$$;
create function elf_village_private.award_spend(a uuid,n integer,retail boolean) returns void language sql as $$select null::void$$;`);
await db.exec(extract('create function elf_village_private.award_action','revoke all on function elf_village_private.award_first'));
await db.exec(extract('CREATE OR REPLACE FUNCTION public.elf_village_gift_send','CREATE OR REPLACE FUNCTION public.elf_village_purchase'));
const priorReceipt=await one(`select elf_arcade_private.finish_receipt(r) from elf_arcade_private.attempts r where player_id=$1 and status='finished' order by completed_at limit 1`,[OLD]);
await db.exec(fs.readFileSync('supabase/migrations/20261231011000_elfington_resolutions_disabled.sql','utf8'));
const state=()=>one('select public.elf_resolutions_state()');
const choose=keys=>one('select public.elf_resolutions_choose($1::text[])',[keys]);
const keys=['visit-players','own-companion-care','give-gift','snowball-throw','snowball-hit'];
const C='00000000-0000-0000-0000-000000000003',resident=randomUUID();
await actor(A);assert.equal((await state()).enabled,false);await assert.rejects(choose(keys),/not available/);
assert.equal(await one("select public.elf_village_award_action('visit','record',$1,$2)",[randomUUID(),B]),true);assert.equal(await one('select count(*)::int from elf_resolution_private.evidence'),0);
const baselineRun=await start(A,'workshop-watch');
await one(`select to_jsonb(elf_arcade_private.complete_ranked(r,1000,'{"reward_ticks":100,"terminal":"lost"}'::jsonb,clock_timestamp(),true)) from elf_arcade_private.attempts r where id=$1`,[baselineRun.attempt_id]);
const baselineReceipt=await one('select elf_arcade_private.finish_receipt(r) from elf_arcade_private.attempts r where id=$1',[baselineRun.attempt_id]);assert.equal(baselineReceipt.tickets_awarded,5);assert.equal(baselineReceipt.reward_points,50);assert.equal(baselineReceipt.resolution_bonus,undefined);

assert.deepEqual(await one(`select elf_arcade_private.finish_receipt(r) from elf_arcade_private.attempts r where player_id=$1 and status='finished' order by completed_at limit 1`,[OLD]),priorReceipt);
await assert.rejects(db.exec('update elf_resolution_private.config set enabled=true'),/check constraint/);
await db.exec("update elf_resolution_private.config set starts_at=now()-interval '3 days',ends_at=now()+interval '3 days',enabled=true,tier_bps=array[10000,11000,12500,15000,17500,20000]");
assert.equal((await state()).enabled,false,'insufficient eligible pool must fail closed');
await db.exec("update elf_resolution_private.catalog set eligible=true,threshold=case when key='visit-players' then 2 when key='own-companion-care' then 3 else 1 end where ready");
assert.equal((await state()).enabled,true);await assert.rejects(choose(keys.slice(0,4)),/exactly five/);await assert.rejects(choose([keys[0],...keys.slice(0,4)]),/different available/);
await assert.rejects(choose([...keys.slice(0,4),'wellness']),/different available/);
let st=await choose(keys);assert.equal(st.selection.length,5);assert.deepEqual((await choose([...keys].reverse())).selection,st.selection);
await actor(B);assert.deepEqual((await state()).selection,[]);await actor(C);await assert.rejects(state(),/PIN first/);await actor(A);
await db.exec("insert into elf_resolution_private.catalog(key,title,evidence_kind,metric,threshold,eligible,ready) values('fixture-extra','Fixture only','visit','count',1,true,true)");
await assert.rejects(choose([...keys.slice(0,4),'fixture-extra']),/already been chosen/);await db.exec("delete from elf_resolution_private.catalog where key='fixture-extra'");

await db.exec("set role authenticated");
assert.equal((await state()).enabled,true);
await assert.rejects(one('select count(*) from elf_resolution_private.evidence'),/permission denied/);
await assert.rejects(one("select elf_resolution_private.record_at($1,'visit','fake','visit',$2,now())",[A,B]),/permission denied/);
await db.exec('reset role');
const visit=p=>one("select public.elf_village_award_action('visit','record',$1,$2)",[randomUUID(),p]);
const care=(k,id=randomUUID())=>one("select public.elf_village_award_action('care',$1,$2,null)",[k,id]);
assert.equal(await visit(A),false);await visit(B);await visit(B);
assert.equal((await state()).active_count,0);await visit(C);
st=await state();assert.equal(st.active_count,1);assert.equal(st.multiplier_bps,11000);
const activeUntil=st.progress.find(x=>x.key==='visit-players').active_until;await visit(C);assert.equal((await state()).progress.find(x=>x.key==='visit-players').active_until,activeUntil);
assert.equal(await care('pet'),false);await db.query('insert into elf_village_private.companions values($1,$2)',[A,resident]);
const reused=randomUUID();await care('pet',reused);await care('eat',reused);await care('play');assert.equal((await state()).active_count,1);
await care('eat');st=await state();assert.equal(st.active_count,2);
assert.equal(st.progress.find(x=>x.key==='own-companion-care').progress,3);
const gid=randomUUID();await one("select public.elf_village_gift_send($1,'demo',1,$2)",[B,gid]);await one("select public.elf_village_gift_send($1,'demo',1,$2)",[B,gid]);assert.equal((await state()).active_count,3);
await db.query('insert into elf_admin_private.snowball_ammo(player_id,balance) values($1,10) on conflict(player_id) do update set balance=10',[A]);
const shot=randomUUID();await one('select public.elf_snowball_reserve($1,$2)',[shot,B]);assert.equal((await state()).active_count,3);
await one('select public.elf_winter_resolve($1,null)',[shot]);assert.equal((await state()).active_count,4);
const hit=randomUUID();await one('select public.elf_snowball_reserve($1,$2)',[hit,B]);await one(`select public.elf_winter_resolve($1,'{"x":10,"y":10,"seed":1,"part":"body"}'::jsonb)`,[hit]);st=await state();assert.equal(st.active_count,5);assert.equal(st.multiplier_bps,20000);
await one(`select public.elf_winter_resolve($1,'{"x":10,"y":10,"seed":1,"part":"body"}'::jsonb)`,[hit]);assert.equal(await one("select count(*)::int from elf_resolution_private.evidence where source_kind='shot'"),2);
const exp=randomUUID();await one('select public.elf_snowball_reserve($1,$2)',[exp,B]);await db.query("update elf_admin_private.winter_shots set created_at=now()-interval '3 minutes' where id=$1",[exp]);await one('select elf_admin_private.winter_refund_expired($1)',[A]);assert.equal(await one("select count(*)::int from elf_resolution_private.evidence where source_kind='shot'"),2,'refund not action');
console.log('PASS exact selection, no spoof/private access, distinct visits, own-care receipt idempotency, actual gift, spent shot/miss/hit, refund ignored');
// Test actual central settlement with synthetic validated authoritative input (not client score).
// Score-v4 Gnome/Workshop raw scale 200 per ticket; a base 10-ticket finish becomes 20.
const run=await start(A,'workshop-watch'),id=run.attempt_id;
const before=await wallet(A),ammoBefore=await one('select elf_admin_private.ammo_balance($1)',[A]);
await db.query("update elf_arcade_private.attempts set reward_kind='snowball' where id=$1",[id]);
const settled=await one(`select to_jsonb(elf_arcade_private.complete_ranked(r,2000,'{"reward_ticks":100,"terminal":"lost"}'::jsonb,clock_timestamp(),true)) from elf_arcade_private.attempts r where id=$1`,[id]);
const receipt=await one('select elf_arcade_private.finish_receipt(r) from elf_arcade_private.attempts r where id=$1',[id]);
assert.equal(receipt.reward_points,100);assert.equal(receipt.tickets_awarded,20);assert.equal(receipt.resolution_bonus.base_tickets,10);assert.equal(receipt.resolution_bonus.bonus_tickets,10);
assert.equal(await wallet(A),before+20);assert.equal(receipt.snowballs_awarded,10);assert.equal(await one('select elf_admin_private.ammo_balance($1)',[A]),ammoBefore+10);
assert.deepEqual(await one('select elf_arcade_private.finish_receipt(r) from elf_arcade_private.attempts r where id=$1',[id]),receipt);
assert.equal(await one('select count(*)::int from elf_resolution_private.ticket_receipts where attempt_id=$1',[id]),1);
const exclusive=await start(A,'workshop-watch');
await db.query("update elf_arcade_private.attempts set reward_kind='snowball',weekly_exclusive=true,weekly_uncapped=true where id=$1",[exclusive.attempt_id]);
const wex=await wallet(A);
await one(`select to_jsonb(elf_arcade_private.complete_ranked(r,2000,'{"reward_ticks":100,"terminal":"lost"}'::jsonb,clock_timestamp(),true)) from elf_arcade_private.attempts r where id=$1`,[exclusive.attempt_id]);
const exReceipt=await one('select elf_arcade_private.finish_receipt(r) from elf_arcade_private.attempts r where id=$1',[exclusive.attempt_id]);
assert.equal(exReceipt.tickets_awarded,0);assert.equal(exReceipt.snowballs_awarded,10);assert.equal(exReceipt.resolution_bonus,undefined);assert.equal(await wallet(A),wex);
console.log('PASS current exclusive featured snowballs unchanged; no resolution ticket receipt');
console.log('PASS actual central wallet/receipt integration; 10→20 tickets, unchanged public score 100 and weekly bonus 10',JSON.stringify(receipt.resolution_bonus));
// Individual windows expire independently; existing payout and scores are frozen.
await db.exec("update elf_resolution_private.completions set completed_at=now()-interval '121 minutes',expires_at=now()-interval '1 minute' where key='visit-players'");
assert.equal((await state()).active_count,4);assert.equal((await state()).multiplier_bps,17500);
const noReward=await start(A,'workshop-watch');await one(`select to_jsonb(elf_arcade_private.complete_ranked(r,0,'{"reward_ticks":0,"terminal":"lost"}'::jsonb,clock_timestamp(),false)) from elf_arcade_private.attempts r where id=$1`,[noReward.attempt_id]);
const noRewardReceipt=await one('select elf_arcade_private.finish_receipt(r) from elf_arcade_private.attempts r where id=$1',[noReward.attempt_id]);assert.equal(noRewardReceipt.tickets_awarded,0);assert.equal(noRewardReceipt.resolution_bonus,undefined);
await db.query('update elf_admin_private.snowball_wallets set balance=999995 where player_id=$1',[A]);
const cap=await start(A,'workshop-watch');await one(`select to_jsonb(elf_arcade_private.complete_ranked(r,2000,'{"reward_ticks":100,"terminal":"lost"}'::jsonb,clock_timestamp(),true)) from elf_arcade_private.attempts r where id=$1`,[cap.attempt_id]);
const capped=await one('select elf_arcade_private.finish_receipt(r) from elf_arcade_private.attempts r where id=$1',[cap.attempt_id]);assert.equal(capped.tickets_awarded,5);assert.equal(await wallet(A),1000000);assert.equal(capped.reward_points,100);assert.equal(capped.resolution_bonus.bonus_tickets,0);
console.log('PASS disabled settlement unchanged; family session; immutable selection; independent expiry; zero reward and absolute wallet cap');
// Boundary tests use privileged synthetic times, not client timestamps.
await db.exec("update elf_resolution_private.completions set completed_at=now()-interval '121 minutes',expires_at=now()-interval '1 minute'");
assert.equal((await state()).active_count,0);
const beforeRefresh=await one("select count(*)::int from elf_resolution_private.completions");await visit(B);await care('pet');assert.equal(await one("select count(*)::int from elf_resolution_private.completions"),beforeRefresh);assert.equal((await state()).active_count,0,'same-day activity cannot refresh window');
await db.exec("update elf_resolution_private.config set starts_at='2027-01-01 00:00 Europe/London',ends_at='2027-02-01 00:00 Europe/London'");
await db.query("update elf_resolution_private.selections set chosen_at='2027-01-01 00:00 Europe/London' where player_id=$1",[A]);
for(const [t,tag] of [['2027-01-12 23:58 Europe/London','old'],['2027-01-13 00:01 Europe/London','new']]){
 for(const target of [B,C])await one("select elf_resolution_private.record_at($1,'visit',$2,'visit',$3,$4::timestamptz)",[A,tag+target,target,t]);
}
assert.equal(await one("select count(*)::int from elf_resolution_private.completions where key='visit-players' and uk_day in ('2027-01-12','2027-01-13')"),2);
assert.equal(await one("select elf_resolution_private.active_count($1,'2027-01','2027-01-13 00:15 Europe/London')",[A]),1,'same key across midnight counts once');
assert.equal(await one("select elf_resolution_private.active_count($1,'2027-01','2027-01-13 02:01 Europe/London')",[A]),0);
assert.equal(await one("select elf_resolution_private.streak($1,'2027-01','visit-players','2027-01-13')",[A]),2);
await db.exec("update elf_resolution_private.config set streak_step_bps=1000,streak_cap_bps=15000");
assert.equal(await one("select elf_resolution_private.multiplier($1,'2027-01','2027-01-13 00:15 Europe/London')",[A]),12000);
await db.exec("update elf_resolution_private.config set streak_step_bps=5000,streak_cap_bps=15000");
assert.equal(await one("select elf_resolution_private.multiplier($1,'2027-01','2027-01-13 00:15 Europe/London')",[A]),15000);
assert.equal(await one("select elf_resolution_private.streak($1,'2027-01','visit-players','2027-01-15')",[A]),0);
console.log('PASS consecutive days, reset on missed day, config-only multiplier and ceiling');
const afterExpiryReceipt=await one('select elf_arcade_private.finish_receipt(r) from elf_arcade_private.attempts r where id=$1',[id]);for(const k of ['resolution_bonus','reward_points','tickets_awarded','snowballs_awarded'])assert.deepEqual(afterExpiryReceipt[k],receipt[k],'later expiry does not alter settled '+k);
await db.exec("update elf_resolution_private.config set enabled=false");assert.equal((await state()).enabled,false);
console.log('PASS independent immutable windows, UK midnight, no refresh, stable historical receipts, gate off');
await db.close();
