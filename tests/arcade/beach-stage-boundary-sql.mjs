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
for(const f of fs.readdirSync('supabase/migrations').filter(f=>f>'20261230000900_elfington_arcade_durable_runs.sql').sort())await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
let currentActor=A;
const districtcommit=(a,args)=>one('select public.elf_arcade_commit_snow_district($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7,$8,$9,$10,$11)',[args.p_attempt_id,a,'1'+a.slice(1),JSON.stringify(args.p_trace),args.p_state===null?null:JSON.stringify(args.p_state),args.p_score,args.p_ticks,args.p_objective,args.p_reward_ticks,args.p_terminal,args.p_epoch]);
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const args=JSON.parse(opts.body);try{
 if(url.endsWith('elf_arcade_prepare_cashout'))return new Response(JSON.stringify(await one('select public.elf_arcade_prepare_cashout($1)',[args.p_attempt_id])));
 if(url.endsWith('elf_arcade_commit_cashout'))return new Response(JSON.stringify(await one('select public.elf_arcade_commit_cashout($1,$2,$3,$4::jsonb,$5,$6,$7)',[args.p_attempt_id,args.p_actor,args.p_session,JSON.stringify(args.p_trace),args.p_score,args.p_ticks,args.p_eligible])));
 if(url.endsWith('elf_arcade_prepare_replay'))return new Response(JSON.stringify(await prepare(currentActor,args.p_attempt_id)));
 if(url.endsWith('elf_arcade_commit_snow_district')){assert.equal(opts.headers.apikey,'service');return new Response(JSON.stringify(await districtcommit(currentActor,args)));}
 }catch(e){console.log('fixture RPC rejection:',e.message);return new Response(JSON.stringify({error:e.message}),{status:e.code==='42501'?403:409});}
 throw Error('Unexpected RPC');
}});
const send=async(id,trace)=>{const res=await handler(new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace})}));return {status:res.status,data:await res.json()}};
const golden=JSON.parse(fs.readFileSync('tests/arcade/beach-two-pass-golden.json','utf8'));
await db.query("update elf_arcade_private.ranked_week_challenges set challenge=jsonb_set(challenge,'{seed}',to_jsonb($1::bigint)) where game_id='snow-shoveller'",[golden.seed]);
async function districtage(id,seconds){await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '1 hour'),last_verify_at=clock_timestamp()-interval '3 seconds',expires_at=greatest(expires_at,clock_timestamp()+interval '1 hour') where id=$1",[id]);await db.query("update elf_arcade_private.snow_district_flags set started_at=clock_timestamp()-make_interval(secs=>$2) where attempt_id=$1",[id,seconds]);}
const c=await start(A,'snow-shoveller'),cid=c.attempt_id,lease=randomUUID();
console.log("CHALLENGE",c.challenge,c.reward_policy);assert.equal(c.challenge.rescue_rules,"beach-two-pass-v3");await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::bigint)) where id=$1",[cid,golden.seed]);

await one('select public.elf_arcade_run_open($1,$2)',[cid,lease]);
await districtage(cid,999);await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '10 minutes',touched_at=clock_timestamp() where attempt_id=$1",[cid]);
const bankReceipt=await send(cid,golden.districts[0].trace);assert.equal(bankReceipt.status,200,JSON.stringify(bankReceipt));
const bank=bankReceipt.data.state.banked;assert.equal(bank,golden.districts[0].result.state.banked);const cp={version:1,seed:golden.seed,rescue_rules:'beach-two-pass-v3',district:1,ticks:0,controls:'',boundary:true,cashoutPending:false};
let saved=await one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,$6,$7)',[cid,lease,0,randomUUID(),JSON.stringify(cp),true,false]);assert.equal(saved.status,'active');
let resumedState=await one('select public.elf_arcade_run_open($1,$2)',[cid,lease]);assert.equal(resumedState.status,'active');assert.deepEqual(resumedState.checkpoint,cp);
await one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,$6,$7)',[cid,lease,resumedState.revision,randomUUID(),JSON.stringify({...cp,cashoutPending:true}),true,true]);
const before=await wallet(A);
const pay=()=>handler(new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:cid,trace:{district:1,ticks:0,controls:''},cashout:true})}));
let firstPay=await pay(),r=await firstPay.json();assert.equal(firstPay.status,200,JSON.stringify(r));assert.equal(r.status,'finished');assert.equal(r.score,Math.floor(bank/150));assert.equal(r.tickets_awarded,Math.floor(bank/1500));assert.equal(await wallet(A),before+r.tickets_awarded);let again=await pay();assert.equal(again.status,200);assert.equal(await wallet(A),before+r.tickets_awarded);assert.equal((await again.json()).tickets_awarded,r.tickets_awarded);console.log('PASS actual Edge / SQL exact district bank; no new active simulation or duplicate payout',bank,r.score,r.tickets_awarded);

// Repeat the full campaign after every approved-21 policy migration is active.
const full=await start(A,'snow-shoveller');const fullId=full.attempt_id,fullLease=randomUUID();
await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::bigint)) where id=$1",[fullId,golden.seed]);
await open(fullId,fullLease);const beforeFull=await wallet(A);let finishedFull;
for(const [i,{trace,result}] of golden.districts.entries()){
 await districtage(fullId,999);await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '20 minutes',touched_at=clock_timestamp() where attempt_id=$1",[fullId]);
 const response=await send(fullId,trace);assert.equal(response.status,200,JSON.stringify(response));assert.deepEqual(response.data.state,result.state);
 assert.equal(response.data.status,i===9?'finished':'active');if(i<9){assert.equal(await wallet(A),beforeFull);await districtage(fullId,999);assert.deepEqual((await send(fullId,trace)).data,response.data);}
 finishedFull=response.data;console.log('FULL CHRONOLOGICAL DISTRICT',i+1,result.score);
}
assert.equal(finishedFull.result.score,986);assert.equal(finishedFull.result.tickets_awarded,98);assert.equal(await wallet(A),beforeFull+98);
console.log('PASS full ten-district campaign with all subsequent arcade/weekly/overall policies',finishedFull.result.score,finishedFull.result.tickets_awarded);
// Isolated fixture: make Beach the featured game and exercise real weekly-only
// payout after an exact two-stage bank. No production schedules are modified.
await db.exec("create or replace function elf_arcade_private.weekly_game(t timestamptz) returns text language sql stable security definer set search_path='' as $$ select 'snow-shoveller'::text $$");
const featured=await start(A,'snow-shoveller'),featuredId=featured.attempt_id,featuredLease=randomUUID();assert.equal(featured.reward_policy.weekly_exclusive,true);
await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::bigint)) where id=$1",[featuredId,golden.seed]);
await open(featuredId,featuredLease);const featuredWallet=await wallet(A);
for(let i=0;i<2;i++){
 await districtage(featuredId,999);await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '20 minutes',touched_at=clock_timestamp() where attempt_id=$1",[featuredId]);
 const response=await send(featuredId,golden.districts[i].trace);assert.equal(response.status,200,JSON.stringify(response));assert.equal(response.data.status,'active');
}
const featuredCP={version:1,seed:golden.seed,rescue_rules:'beach-two-pass-v3',district:2,ticks:0,controls:'',boundary:true,cashoutPending:true};
await save(featuredId,featuredLease,0,randomUUID(),featuredCP,true,true);
const response=await handler(new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:featuredId,trace:{district:2,ticks:0,controls:''},cashout:true})}));
const featReceipt=await response.json();assert.equal(response.status,200,JSON.stringify(featReceipt));assert.equal(featReceipt.status,'finished');assert.equal(featReceipt.tickets_awarded,0);assert.equal(featReceipt.snowballs_awarded,Math.floor(featReceipt.score/10));assert.ok(featReceipt.snowballs_awarded>10,'featured reward must no longer cap at ten');assert.equal(await wallet(A),featuredWallet);console.log('PASS featured exclusive Beach cashout uncapped, no tickets',featReceipt.score,featReceipt.snowballs_awarded);
await db.close();
