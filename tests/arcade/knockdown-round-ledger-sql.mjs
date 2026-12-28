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

for (const f of ["20261227000110_elfington_continuous_replays.sql","20261227000120_elfington_letter_sort_endurance.sql","20261227000130_elfington_endurance_prefix_v3.sql","20261227000135_elfington_bubble_sorting_endurance.sql"]) await db.exec(fs.readFileSync("supabase/migrations/"+f,"utf8"));
const xOld=await start(B,'snowball-knockdown');await age(xOld.attempt_id,30);const oldRow=await row(xOld.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261227000140_elfington_knockdown_round_ledger.sql','utf8'));
assert.deepEqual(await row(xOld.attempt_id),oldRow);
assert.equal((await prepare(B,xOld.attempt_id)).challenge.version,'knockdown-replay-v1');
const oldReceipt=await commit(B,xOld.attempt_id,{ticks:300,rounds:[{}],objective:3,reward_ticks:1},3000);
assert.equal(oldReceipt.tickets_awarded,1);assert.equal((await board(B,'snowball-knockdown')).personal_best,null);
assert.equal(await one("select has_function_privilege('authenticated','public.elf_arcade_commit_knockdown_round(uuid,uuid,uuid,jsonb,int,int,int)','execute')"),false);
const {verifyKnockdownRound}=await import('../../supabase/functions/_shared/arcade-knockdown-endurance-replay.mjs');
const E=globalThis.KnockdownEndurance;
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
let currentActor=A;
const roundcommit=(a,id,t,s,ticks,o)=>one('select public.elf_arcade_commit_knockdown_round($1,$2,$3,$4::jsonb,$5,$6,$7)',[id,a,'1'+a.slice(1),JSON.stringify(t),s,ticks,o]);
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const args=JSON.parse(opts.body);try{
 if(url.endsWith('elf_arcade_prepare_replay'))return new Response(JSON.stringify(await prepare(currentActor,args.p_attempt_id)));
 if(url.endsWith('elf_arcade_commit_knockdown_round')){assert.equal(opts.headers.apikey,'service');return new Response(JSON.stringify(await roundcommit(currentActor,args.p_attempt_id,args.p_trace,args.p_score,args.p_ticks,args.p_objective)));}
 }catch(e){return new Response(JSON.stringify({error:e.message}),{status:e.code==='42501'?403:409});}
 throw Error('Unexpected RPC');
}});
const send=async(id,trace)=>{const res=await handler(new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace})}));return {status:res.status,data:await res.json()}};
const seed=1,rounds=[[[17375,-8853]],[[21006,-8063]],[[15588,-9000]],[[18652,-15104],[15096,-9804]],[[18203,-13225],[20284,-5435]],[[19605,-7526],[8172,-16038]],[[17486,-14160],[15154,-12272],[17607,-3742]],[[16989,-12343],[17612,-11437]]];
function run(index,shots){let s=E.makeRound(index,seed),ticks=0;for(const [x,y] of shots){assert.ok(E.ready(s));assert.ok(E.launch(s,{x:x/1000,y:y/1000}));while(!s.finished&&!E.ready(s)){E.step(s);ticks++;assert.ok(ticks<=3600);}}assert.ok(s.finished);return {round:index,ticks,shots,terminal:s.cleared===s.cans.length?'cleared':'out-of-shots'};}
await db.query("update elf_arcade_private.ranked_week_challenges set challenge=jsonb_set(challenge,'{seed}',to_jsonb(1::bigint)) where game_id='snowball-knockdown' and validator='knockdown-endurance-replay-v2'");
const x=await start(A,'snowball-knockdown');assert.equal(x.challenge.rules,'round-ledger-v2');assert.equal(x.challenge.seed,1);assert.equal(x.reward_policy.raw_score_step,3000);
async function roundage(id,seconds){await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '1 hour'),last_verify_at=clock_timestamp()-interval '3 seconds',expires_at=clock_timestamp()+interval '1 hour' where id=$1",[id]);await db.query("update elf_arcade_private.knockdown_rounds set accepted_at=clock_timestamp()-make_interval(secs=>$2) where attempt_id=$1",[id,seconds]);}
let totals={score:0,objective:0,ticks:0};const balance=await wallet(A);
await roundage(x.attempt_id,100);assert.notEqual((await send(x.attempt_id,run(1,rounds[1]))).status,200);
for(const [i,shots] of rounds.entries()){
 const trace=run(i,shots),v=verifyKnockdownRound(seed,i,trace,100000);
 await roundage(x.attempt_id,100);let res=await send(x.attempt_id,trace);assert.equal(res.status,200,JSON.stringify(res));assert.equal(res.data.status,'active');assert.equal(res.data.ack_round,i);
 for(const k in totals)totals[k]+=v[k];assert.deepEqual(res.data.state,{next_round:i+1,cleared_rounds:i+1,...totals});
 assert.equal(await wallet(A),balance);
 await roundage(x.attempt_id,100);assert.deepEqual((await send(x.attempt_id,trace)).data,res.data);
 const bad={...trace,ticks:trace.ticks+1};await roundage(x.attempt_id,100);assert.notEqual((await send(x.attempt_id,bad)).status,200);
}
const fail=E.makeRound(8,seed),shots=[];while(!fail.finished){if(E.ready(fail)){shots.push([3000,-24000]);assert.ok(E.launch(fail,{x:3,y:-24}));}else E.step(fail);}
const loss=run(8,shots),v=verifyKnockdownRound(seed,8,loss,100000);for(const k in totals)totals[k]+=v[k];
await roundage(x.attempt_id,100);const final=await send(x.attempt_id,loss);assert.equal(final.status,200,JSON.stringify(final));assert.equal(final.data.status,'finished');assert.equal(final.data.result.interrupted,false);assert.equal(final.data.result.score,Math.floor(totals.score/300));assert.equal(final.data.result.tickets_awarded,Math.floor(totals.score/3000));assert.equal(await wallet(A),balance+final.data.result.tickets_awarded);assert.deepEqual((await send(x.attempt_id,loss)).data,final.data);
assert.equal((await board(A,'snowball-knockdown')).personal_best,final.data.result.score);
assert.notEqual((await send(x.attempt_id,{...loss,ticks:loss.ticks+1})).status,200);
currentActor=B;assert.equal((await send(x.attempt_id,loss)).status,403);currentActor=A;
const y=await start(A,'snowball-knockdown');await roundage(y.attempt_id,99);let r=await send(y.attempt_id,run(0,rounds[0]));assert.equal(r.status,200);const bank=r.data.state;await actor(A);let interruption=await one('select public.elf_arcade_resume($1)',[y.attempt_id]);assert.equal(interruption.status,'finished');assert.equal(interruption.result.interrupted,true);assert.equal(interruption.result.score,Math.floor(bank.score/300));
assert.deepEqual((await one('select public.elf_arcade_resume($1)',[y.attempt_id])).result,interruption.result);
const z=await start(A,'snowball-knockdown');await roundage(z.attempt_id,99);const zAck=await send(z.attempt_id,run(0,rounds[0]));assert.equal(zAck.status,200);
await db.query("update elf_arcade_private.attempts set expires_at=clock_timestamp()-interval '1 second',last_verify_at=clock_timestamp()-interval '3 sec' where id=$1",[z.attempt_id]);
const expired=await send(z.attempt_id,run(1,rounds[1]));assert.equal(expired.status,200);assert.equal(expired.data.result.interrupted,true);assert.equal(expired.data.state.next_round,1);
console.log('PASS actual eight legal rounds + natural loss:',totals,final.data.result.score,final.data.result.tickets_awarded,'tickets; interrupted and duplicate result safe, legacy isolated.');
await db.close();
