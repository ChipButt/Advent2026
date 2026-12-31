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
await db.exec(fs.readFileSync('supabase/migrations/20261231011010_elfington_wellness_receipts_disabled.sql','utf8'));
await actor(A);
assert.equal((await one("select public.elf_wellness_start('run')")).accepted,false);
assert.equal((await one("select public.elf_resolutions_state()")).enabled,false);
assert.equal(await one("select count(*)::int from elf_resolution_private.catalog where evidence_kind in ('gym','sauna','kitchen') and (eligible or ready or threshold is not null)"),0);
for(const role of ['public','anon','authenticated','service_role']){
 assert.equal(await one("select has_function_privilege($1,'elf_resolution_private.wellness_start_at(uuid,text,timestamptz)','EXECUTE')",[role]),false);
 assert.equal(await one("select has_function_privilege($1,'elf_resolution_private.wellness_step_at(uuid,uuid,int,int[],text,timestamptz)','EXECUTE')",[role]),false);
}
await db.exec("update elf_resolution_private.config set starts_at='2027-01-01',ends_at='2027-02-01',enabled=true,tier_bps=array[10000,11000,12500,15000,17500,20000]");
await db.exec("update elf_resolution_private.catalog set eligible=true,ready=true,threshold=1 where key in ('gym-workout','sauna-relax','visit-players','give-gift','snowball-hit')");
await db.query("insert into elf_resolution_private.selections values($1,'2027-01','2027-01-01',array['gym-workout','sauna-relax','visit-players','give-gift','snowball-hit'])",[A]);
const base=Date.parse('2027-01-05T12:00:00Z');let offset=0;
const ts=ms=>new Date(base+offset+ms).toISOString();
const begin=async(activity,actor=A)=>one("select elf_resolution_private.wellness_start_at($1,$2,$3::timestamptz)",[actor,activity,ts(0)]);
const step=(id,seq,events,ms,op='tick',actor=A)=>one("select elf_resolution_private.wellness_step_at($1,$2,$3,$4::int[],$5,$6::timestamptz)",[actor,id,seq,events,op,ts(ms)]);
let r=await begin('run');assert.equal(r.accepted,true);let id=r.session_id;
assert.equal((await step(id,1,[0,150],500,'tick',B)).accepted,false);
assert.equal((await step(id,1,[0,1,2],500)).accepted,false,'impossible cadence rejected');
r=await begin('run');id=r.session_id;
assert.equal((await step(id,1,[],7000)).accepted,false,'missed heartbeat rejected');
r=await begin('run');id=r.session_id;
assert.equal((await step(id,1,[],500,'complete')).accepted,false,'arbitrary client finish rejected');
r=await begin('run');id=r.session_id;
const run=Array.from({length:200},(_,i)=>150*i);
let seq=0;
for(let t=2500;t<=30000;t+=2500){
 const batch=run.filter(x=>x<t&&x>=t-2500);
 const q=await step(id,++seq,batch,t);assert.equal(q.accepted,true);assert.equal(q.complete,t===30000);
}
assert.equal((await step(id,seq,[],30001)).complete,true,'idempotent duplicate terminal');
assert.equal((await begin('lift')).accepted,false,'same-day other station cannot grant again');
r=await begin('relax');id=r.session_id;
for(let t=5000;t<=60000;t+=5000){const q=await step(id,t/5000,[],t,t===60000?'finish':'tick');assert.equal(q.accepted,true);assert.equal(q.complete,t===60000);}
assert.equal(await one("select count(*)::int from elf_resolution_private.completions"),2);
assert.equal(await one("select count(*)::int from elf_resolution_private.completions where expires_at=completed_at+interval '2 hours'"),2);
assert.equal(await one("select count(*)::int from elf_resolution_private.evidence"),2);
for(const [ms,n] of [[60000,2],[7245000,1],[7260000,0]])assert.equal(await one("select elf_resolution_private.active_count($1,'2027-01',$2::timestamptz)",[A,ts(ms)]),n,'Gym/Sauna windows expire independently');

offset=86400000; r=await begin('lift');id=r.session_id;
const lifts=[];let t=0;for(let i=0;i<100;i++){lifts.push(t);t+=(i+1)%10===0?420:(i+1)%10===9?460:250;}
seq=0;for(let k=2500;k<=Math.ceil(lifts.at(-1)/2500)*2500;k+=2500){const q=await step(id,++seq,lifts.filter(x=>x<k&&x>=k-2500),k);assert.equal(q.accepted,true);assert.equal(q.complete,k>=lifts.at(-1));}
offset=172800000;r=await begin('jump');id=r.session_id;
const jumps=Array.from({length:22},(_,i)=>1400*(i+1));seq=0;
for(let k=2500;k<=Math.ceil(jumps.at(-1)/2500)*2500;k+=2500){const q=await step(id,++seq,jumps.filter(x=>x<k&&x>=k-2500),k);assert.equal(q.accepted,true);assert.equal(q.complete,k>=jumps.at(-1));}
assert.equal(await one("select count(*)::int from elf_resolution_private.completions where key='gym-workout'"),3);
assert.equal((await begin('kitchen')).accepted,false);
offset=3*86400000;
r=await begin('relax');id=r.session_id;
let q=await step(id,1,[],5000,'finish');assert.equal(q.complete,false,'early sauna finish cannot grant');
assert.equal((await step(id,1,[],5001,'finish')).active_ms,5000,'retry cannot add elapsed time');
assert.equal((await step(id,2,[],6000,'cancel')).complete,false);
assert.equal((await step(id,3,[],9000,'finish')).accepted,false,'cancel/hidden session cannot resume');
r=await begin('run');id=r.session_id;const next=await begin('relax');
assert.equal((await step(id,1,[0],2500)).accepted,false,'new active session closes prior one');
assert.equal((await step(next.session_id,2,[],2500)).accepted,false,'skipped sequence closes proof');
r=await begin('run');id=r.session_id;
assert.equal((await step(id,1,[10000],2500)).accepted,false,'future event rejected');
assert.equal((await begin('run',B)).accepted,false,'unselected authenticated player cannot start');
offset=3*86400000+12*3600000-1000;
r=await begin('relax');id=r.session_id;
assert.equal((await step(id,1,[],2500)).accepted,false,'UK day change closes proof');

await db.exec("update elf_resolution_private.config set enabled=false");
assert.equal((await begin('relax')).accepted,false);
console.log('PASS disabled defaults, private grants, server-time checkpoints, forged completion rejected, owner, cadence, three gym stations, 60s sauna, single daily grant, independent expiries, unsupported Kitchen, kill switch');
await db.close();
