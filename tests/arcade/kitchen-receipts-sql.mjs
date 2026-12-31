import {catalog,solve} from '../../proofs/kitchen-receipts/reference-replay.mjs';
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

await db.exec(fs.readFileSync('supabase/migrations/20261231011020_elfington_kitchen_receipts_disabled.sql','utf8'));const geo=[390,844,390,520,112,82,59,7],compact=[320,425,320,202,94,69,48,6];
await actor(A);
const variant=catalog.variants.find(v=>v.base==='chicken-leek-pie'&&v.diet==='vegan');
const variantRow=await one("select jsonb_build_object('id',variant_id,'targets',targets) from elf_resolution_private.kitchen_catalog where base_id=$1 and diet=$2",[variant.base,variant.diet]);assert.deepEqual(variantRow,{id:variant.id,targets:variant.targets});
assert.equal(await one("select count(*)::int from elf_resolution_private.kitchen_catalog"),77);
assert.equal(await one("select count(distinct variant_id)::int from elf_resolution_private.kitchen_catalog"),73);
assert.equal(await one("select count(*)::int from elf_resolution_private.catalog where key='kitchen-recipe' and not eligible and not ready and threshold is null"),1);
const pubStart=()=>one("select public.elf_kitchen_start($1,$2,$3,$4::int[])",[variant.base,variant.diet,variant.id,geo]);
assert.equal((await pubStart()).accepted,false);
const replay=(t,g,f)=>one("select elf_resolution_private.kitchen_replay($1::text[],$2::int[],$3::jsonb)",[t,g,JSON.stringify(f)]);
for(const v of catalog.variants){
 const model=solve(v.targets,geo,{miss:true});assert.equal(model.result.complete,true,v.id);
 const q=await one("select targets from elf_resolution_private.kitchen_catalog where base_id=$1 and diet=$2",[v.base,v.diet]);assert.deepEqual(q,v.targets);assert.deepEqual(await replay(v.targets,geo,model.frames),model.result,v.id+' '+v.diet);
}
const good=solve(variant.targets,geo,{miss:true});assert.ok(good.result.misses>0&&good.result.wrong>0);assert.deepEqual(await replay(variant.targets,geo,good.frames),good.result);
const small=solve(variant.targets,compact,{miss:true});assert.deepEqual(await replay(variant.targets,compact,small.frames),small.result);
const bad=solve(variant.targets,geo,{constant:true});assert.equal(bad.result.complete,false);assert.deepEqual(await replay(variant.targets,geo,bad.frames),bad.result);
console.log('PASS all 77 exact diet mappings / 73 unique variants, deterministic reference replay 390 and 320, deliberate miss + wrong catches, fixed-pot timeout',good.result,small.result,bad.result);
await db.exec("update elf_resolution_private.config set starts_at='2027-01-01',ends_at='2027-02-01',enabled=true,tier_bps=array[10000,11000,12500,15000,17500,20000]");
await db.exec("update elf_resolution_private.catalog set eligible=true,ready=true,threshold=1 where key in ('gym-workout','sauna-relax','kitchen-recipe','visit-players','give-gift')");
await db.query("insert into elf_resolution_private.selections values($1,'2027-01','2027-01-01',array['gym-workout','sauna-relax','kitchen-recipe','visit-players','give-gift'])",[A]);
const base=Date.parse('2027-01-05T12:00:00Z');let offset=0;const ts=ms=>new Date(base+offset+ms).toISOString();
const startK=(v=variant,g=geo,actor=A)=>one("select elf_resolution_private.kitchen_start_at($1,$2,$3,$4,$5::int[],$6::timestamptz)",[actor,v.base,v.diet,v.id,g,ts(0)]);
const step=(id,seq,frames,ms,op='tick',actor=A)=>one("select elf_resolution_private.kitchen_step_at($1,$2,$3,$4::jsonb,$5,$6::timestamptz)",[actor,id,seq,JSON.stringify(frames),op,ts(ms)]);
assert.equal((await startK({...variant,id:'fake'})).accepted,false);
assert.equal((await startK(variant,[390,844,390,520,300,82,59,7])).accepted,false);
assert.equal((await startK(variant,geo,B)).accepted,false);
for(const role of ['public','anon','authenticated','service_role']){
 assert.equal(await one("select has_function_privilege($1,'elf_resolution_private.kitchen_step_at(uuid,uuid,int,jsonb,text,timestamptz)','EXECUTE')",[role]),false);
 assert.equal(await one("select has_function_privilege($1,'elf_resolution_private.kitchen_replay(text[],int[],jsonb)','EXECUTE')",[role]),false);
}
let s=await startK();assert.equal(s.seed,137);assert.equal((await step(s.session_id,1,[[0,.5]],500,'tick',B)).accepted,false);
assert.equal((await step(s.session_id,1,[[0,.5]],500,'finish')).accepted,false,'early finish fails replay');
s=await startK();assert.equal((await step(s.session_id,1,[[400,.5]],500)).accepted,false,'jumped simulated time rejected');
s=await startK();assert.equal((await step(s.session_id,1,[[0,5]],500)).accepted,false,'impossible pot input rejected');
s=await startK();assert.equal((await step(s.session_id,1,[[0,.5,'ingredient']],500)).accepted,false,'claimed hit shape rejected');
s=await startK();assert.equal((await step(s.session_id,1,[[0,.5]],7000)).accepted,false,'heartbeat timeout rejected');
s=await startK();assert.equal((await step(s.session_id,2,[[0,.5]],500)).accepted,false,'skipped sequence rejected');
s=await startK();assert.equal((await step(s.session_id,1,[[0,.5]],500,'cancel')).accepted,true);assert.equal((await step(s.session_id,2,[],800,'finish')).accepted,false);
async function submit(frames){const s=await startK();let seq=0;const end=frames.at(-1)[0];let result;
 for(let t=2500;t<=Math.ceil(end/2500)*2500;t+=2500){const batch=frames.filter(f=>f[0]>=t-2500&&(t>=end?f[0]<=t:f[0]<t));result=await step(s.session_id,++seq,batch,t,t>=end?'finish':'tick');if(t<end)assert.equal(result.accepted,true,JSON.stringify(result));}
 return [s,result];
}
let [bs,br]=await submit(bad.frames);assert.equal(br.accepted,false);assert.equal(br.proof.complete,false);assert.equal(await one("select count(*)::int from elf_resolution_private.completions"),0);
let [gs,gr]=await submit(good.frames);assert.equal(gr.accepted,true);assert.equal(gr.complete,true);assert.deepEqual(gr.proof,good.result);assert.equal((await step(gs.session_id,999,[],60000,'finish')).complete,true);
assert.equal(await one("select count(*)::int from elf_resolution_private.completions where key='kitchen-recipe' and expires_at=completed_at+interval '2 hours'"),1);
assert.equal((await startK(catalog.variants.find(v=>v.base!==variant.base))).accepted,false,'same day other recipe cannot grant again');
offset=86400000;assert.equal((await startK()).accepted,false,'same base cannot be earned again on another day');
const nextRecipe=catalog.variants.find(v=>v.base!==variant.base),nextK=await startK(nextRecipe);assert.equal(nextK.accepted,true);
const g=await one("select elf_resolution_private.wellness_start_at($1,'run',$2::timestamptz)",[A,ts(1000)]);assert.equal(g.accepted,true);
assert.equal((await step(nextK.session_id,1,[[0,.5]],2500)).accepted,false,'Gym start closes prior Kitchen');
const nextK2=await startK(nextRecipe);assert.equal(nextK2.accepted,true);
assert.equal(await one("select status from elf_resolution_private.wellness_sessions where id=$1",[g.session_id]),'closed','Kitchen closes prior Gym');

await db.exec("update elf_resolution_private.config set enabled=false");assert.equal((await startK(catalog.variants.find(v=>v.base!==variant.base))).accepted,false);
console.log('PASS actor/session/recipe/geometry/trace constraints; early finish, forged hits, missed heartbeat, skipped sequence, cancel, failed round, exactly one daily Kitchen completion, base recipe uniqueness, disabled gate');
await db.close();
