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

// Apply the exact later pinned Knockdown reward patch; historical validators remain unchanged.
for(const f of ['20261230001000_elfington_syrup_score_v4.sql','20261230003000_elfington_sweets_endurance.sql','20261230003100_elfington_knockdown_first_clear_reward.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const {verifyKnockdownRound}=await import('../../supabase/functions/_shared/arcade-knockdown-endurance-replay.mjs');
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
const E=globalThis.KnockdownEndurance;
const kd=await start(A,'snowball-knockdown'),id=kd.attempt_id,lease=randomUUID();assert.equal(kd.challenge.first_clear_min_raw,3000);
await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}','1') where id=$1",[id]);await open(id,lease);
await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '10 minutes',touched_at=clock_timestamp() where attempt_id=$1",[id]);await age(id,600);
let commits=0;
const handler=createReplayHandler({env:key=>({SUPABASE_URL:'https://test.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service'}[key]),fetchImpl:async(url,req)=>{
 const a=JSON.parse(req.body),n=url.split('/').at(-1);try{
 if(n==='elf_arcade_prepare_cashout'||n==='elf_arcade_prepare_replay'){await actor(A);return Response.json(await one('select public.'+n+'($1)',[a.p_attempt_id]));}
 if(n==='elf_arcade_commit_knockdown_round')return Response.json(await one('select public.elf_arcade_commit_knockdown_round($1,$2,$3,$4::jsonb,$5,$6,$7)',[a.p_attempt_id,a.p_actor,a.p_session,JSON.stringify(a.p_trace),a.p_score,a.p_ticks,a.p_objective]));
 if(n==='elf_arcade_commit_cashout'){commits++;assert.equal(req.headers.authorization,'Bearer service');assert.equal(a.p_ticks,0);assert.equal(a.p_score,0);return Response.json(await one('select public.elf_arcade_commit_cashout($1,$2,$3,$4::jsonb,$5,$6,$7)',[a.p_attempt_id,a.p_actor,a.p_session,JSON.stringify(a.p_trace),a.p_score,a.p_ticks,a.p_eligible]));}
 }catch(e){console.error(e.message);return new Response('',{status:400});}throw Error('Unexpected '+n);
}});
const send=(trace,cashout=false)=>handler(new Request('https://test.invalid',{method:'POST',headers:{authorization:'Bearer test'},body:JSON.stringify({attempt_id:id,trace,...(cashout?{cashout:true}:{})})}));
let sim=E.makeRound(0,1),ticks=0,shots=[[17375,-8853]];assert.ok(E.launch(sim,{x:17.375,y:-8.853}));while(!sim.finished){E.step(sim);ticks++;assert.ok(ticks<=3600)}
const trace={round:0,ticks,shots,terminal:'cleared'},proof=verifyKnockdownRound(1,0,trace,600000);
const first=await send(trace);assert.equal(first.status,200);const ack=await first.json();
assert.equal(ack.state.score,Math.max(3000,proof.score));assert.equal(ack.state.next_round,1);
const cp={version:1,seed:1,round:1,ticks:0,shots:[],boundary:true,rawBefore:0,keyAim:{x:16,y:-17}};
const pre=await wallet(A),saved=await save(id,lease,0,randomUUID(),cp,true,false);assert.deepEqual(saved.checkpoint,cp);
const resume=await open(id,lease);assert.deepEqual(resume.checkpoint,cp);assert.deepEqual((await one("select public.elf_arcade_resume($1)",[id])).state,ack.state);assert.equal(await wallet(A),pre);
await save(id,lease,resume.revision,randomUUID(),cp,true,true);
const paid=await send({round:1,ticks:0,shots:[]},true);assert.equal(paid.status,200);const result=await paid.json();assert.equal(result.status,'finished');assert.equal(result.score,Math.floor(ack.state.score/300));assert.equal(result.tickets_awarded,Math.floor(ack.state.score/3000));
const again=await send({round:1,ticks:0,shots:[]},true);assert.equal(again.status,200);const duplicate=await again.json();assert.deepEqual({...duplicate,cashout:true},result);assert.equal(commits,1);assert.equal(await wallet(A),pre+result.tickets_awarded);
console.log('PASS exact Edge/SQL durable Knockdown boundary save, resume, zero-tick cashout, first-clear floor preserved, duplicate proof one wallet award',result.score,result.tickets_awarded);
await db.close();
