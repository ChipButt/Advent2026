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

for(const f of ['20261227000180_elfington_word_salad_speed_score.sql','20261227000190_elfington_word_salad_tap_probe.sql']) await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const id='santa-invaders';const older=await start(OLD,id);assert.equal(older.challenge.version,'invaders-replay-v2');
await db.query("update elf_arcade_private.ranked_week_challenges set challenge=jsonb_set(challenge,'{seed}','0'::jsonb) where game_id=$1 and validator='invaders-replay-v2'",[id]);
await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}','0'::jsonb) where id=$1",[older.attempt_id]);
const olderBefore=await row(older.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261229000310_elfington_invaders_fair_v3.sql','utf8'));
const old=await start(B,id);assert.equal(old.challenge.version,'invaders-replay-v3');assert.equal(old.challenge.seed,0);const oldBefore=await row(old.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261229000320_elfington_garden_guard_v4.sql','utf8'));
for(const f of fs.readdirSync('supabase/migrations').filter(f=>f>='20261229000330').sort())await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
assert.deepEqual(await row(older.attempt_id),olderBefore);assert.deepEqual(await row(old.attempt_id),oldBefore);
const x=await start(A,id);assert.equal(x.challenge.version,'invaders-replay-v4');assert.equal(x.challenge.seed,0);assert.equal(x.challenge.max_ticks,432000);assert.equal(x.reward_policy.raw_score_step,350);assert.equal(x.challenge.ranked_policy,'matched-week-v1');
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
let who=A;const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const a=JSON.parse(opts.body);
 if(url.endsWith('elf_arcade_prepare_replay'))return new Response(JSON.stringify(await prepare(who,a.p_attempt_id)));
 if(url.endsWith('elf_arcade_commit_replay')){assert.equal(opts.headers.apikey,'service');return new Response(JSON.stringify(await commit(who,a.p_attempt_id,a.p_trace,a.p_score,a.p_ticks)));}
 if(url.endsWith('elf_arcade_prepare_cashout')){await actor(who);return Response.json(await one('select public.elf_arcade_prepare_cashout($1)',[a.p_attempt_id]));}
 if(url.endsWith('elf_arcade_commit_cashout')){assert.equal(opts.headers.apikey,'service');return Response.json(await one('select public.elf_arcade_commit_cashout($1,$2,$3,$4::jsonb,$5,$6,$7)',[a.p_attempt_id,a.p_actor,a.p_session,JSON.stringify(a.p_trace),a.p_score,a.p_ticks,a.p_eligible]));}
 throw Error('Unexpected RPC');
}});
const request=(attempt,trace,cashout=false)=>new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:attempt,trace,...(cashout?{cashout:true}:{})})});
for(const [player,attempt,file] of [[OLD,older,'invaders-endurance-golden.json'],[B,old,'invaders-fair-golden.json'],[A,x,'garden-guard-v4-golden.json']]){
 who=player;const g=JSON.parse(fs.readFileSync('tests/arcade/'+file,'utf8'));await age(attempt.attempt_id,Math.ceil(g.trace.ticks/60)+1);
 const b=await wallet(player);const res=await handler(request(attempt.attempt_id,g.trace)),r=await res.json();assert.equal(res.status,200,JSON.stringify(r));assert.equal(r.score,Math.floor(g.verified.score/35));assert.equal(r.tickets_awarded,Math.floor(g.verified.score/350));assert.equal(await wallet(player),b+r.tickets_awarded);assert.deepEqual(await (await handler(request(attempt.attempt_id,g.trace))).json(),r);assert.equal(await wallet(player),b+r.tickets_awarded);
 if(player!==A)assert.equal((await board(B,id)).personal_best,null);
 else assert.equal((await board(A,id)).personal_best,r.score);
 console.log('PASS',file,r.score,r.tickets_awarded,'same-seed authoritative receipt, retry and namespace');
}

const {verifyInvadersReplay}=await import('../../supabase/functions/_shared/arcade-garden-guard-replay.mjs');
const golden=JSON.parse(fs.readFileSync('tests/arcade/garden-guard-v4-golden.json','utf8'));
await db.query("update elf_arcade_private.ranked_week_challenges set challenge=jsonb_set(challenge,'{seed}','0'::jsonb) where game_id=$1 and validator='invaders-replay-v4'",[id]);
const open=(id,lease)=>one('select public.elf_arcade_run_open($1,$2)',[id,lease]);const save=(id,lease,rev,req,cp,park=false,end=false)=>one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,$6,$7)',[id,lease,rev,req,JSON.stringify(cp),park,end]);
const core=({tickets,snowballs,personal_best,cashout,...r})=>r;
const proofs=[265,988,4033].map(ticks=>({ticks,controls:golden.trace.controls.slice(0,ticks*2)}));proofs.push({ticks:180,controls:'AA'.repeat(180)});
for(const trace of proofs){
 who=A;const x=await start(A,id);assert.equal(x.challenge.version,'invaders-replay-v4');assert.equal(x.challenge.seed,golden.seed);
 const lease=randomUUID(),opened=await open(x.attempt_id,lease),sec=Math.ceil(trace.ticks/60)+2;
 await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-make_interval(secs=>$2),touched_at=clock_timestamp() where attempt_id=$1",[x.attempt_id,sec]);await age(x.attempt_id,sec);
 const cp={version:1,seed:golden.seed,trace,boundaryPending:true,cashoutPending:true};
 const parked=await save(x.attempt_id,lease,opened.revision,randomUUID(),cp,true,true);
 assert.deepEqual(parked.checkpoint,cp);assert.equal(parked.end_requested,true);
 const v=verifyInvadersReplay(golden.seed,trace,sec*1000,true),b=await wallet(A),res=await handler(request(x.attempt_id,trace,true)),r=await res.json();assert.equal(res.status,200,JSON.stringify(r));assert.equal(r.score,v.eligible?Math.floor(v.score/35):0);assert.equal(r.tickets_awarded,v.eligible?Math.floor(v.score/350):0);assert.equal(await wallet(A),b+r.tickets_awarded);
 const again=await handler(request(x.attempt_id,trace,true));assert.equal(again.status,200);assert.deepEqual(core(await again.json()),core(r));assert.equal(await wallet(A),b+r.tickets_awarded);await actor(A);assert.equal(await one('select public.elf_arcade_run_ack($1)',[x.attempt_id]),true);
 console.log('PASS exact wave/idle Edge+SQL cashout once',JSON.stringify({ticks:trace.ticks,raw:v.score,points:r.score,tickets:r.tickets_awarded}));
}
await db.close();
