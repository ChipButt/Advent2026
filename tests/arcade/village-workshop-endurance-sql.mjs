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

await db.exec(fs.readFileSync('supabase/migrations/20261227000140_elfington_knockdown_round_ledger.sql','utf8'));
const olds=[await start(A,'christmas-village-hunt'),await start(B,'workshop-watch')];
const oldRows=await Promise.all(olds.map(x=>row(x.attempt_id)));
await db.exec(fs.readFileSync('supabase/migrations/20261227000150_elfington_village_workshop_endurance.sql','utf8'));
for(const [i,x] of olds.entries())assert.deepEqual(await row(x.attempt_id),oldRows[i]);
await age(olds[0].attempt_id,245);await prepare(A,olds[0].attempt_id);
const oldV=await commit(A,olds[0].attempt_id,{ticks:6000,actions:[[0,1]],objective:1,reward_ticks:120,terminal:'time'},1000);assert.equal(oldV.tickets_awarded,2);
await age(olds[1].attempt_id,901);await prepare(B,olds[1].attempt_id);
const oldW=await commit(B,olds[1].attempt_id,{ticks:18000,actions:[[0,1]],objective:3,reward_ticks:120,terminal:'time_limit'},1000);assert.equal(oldW.tickets_awarded,5);
assert.equal((await board(A,'christmas-village-hunt')).personal_best,null);assert.equal((await board(B,'workshop-watch')).personal_best,null);
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const args=JSON.parse(opts.body);try{
 if(url.endsWith('elf_arcade_prepare_replay'))return new Response(JSON.stringify(await prepare(A,args.p_attempt_id)));
 if(url.endsWith('elf_arcade_commit_replay')){assert.equal(opts.headers.apikey,'service');return new Response(JSON.stringify(await commit(A,args.p_attempt_id,args.p_trace,args.p_score,args.p_ticks)));}
 }catch(e){return new Response(JSON.stringify({error:e.message}),{status:e.code==='42501'?403:409});}
 throw Error('Unexpected RPC');
}});
const send=async(id,trace)=>{const res=await handler(new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace})}));return {status:res.status,data:await res.json()}};
const v=JSON.parse(fs.readFileSync('tests/arcade/village-endurance-stage-golden.json','utf8')),w=JSON.parse(fs.readFileSync('tests/arcade/workshop-endurance-goldens.json','utf8')).at(-1);
for(const [g,ver,step,hz,cap,golden,ex] of [
 ['christmas-village-hunt','village-endurance-replay-v2',500,25,45000,v,v.expected],
 ['workshop-watch','workshop-watch-endurance-v2',200,20,144000,w,w.result]
]){
 await db.query("update elf_arcade_private.ranked_week_challenges set challenge=jsonb_set(challenge,'{seed}',to_jsonb($1::bigint)) where game_id=$2 and validator=$3",[golden.seed,g,ver]);
 const x=await start(A,g);assert.equal(x.challenge.version,ver);assert.equal(x.challenge.max_ticks,cap);assert.equal(x.challenge.tick_hz,hz);assert.equal(x.reward_policy.raw_score_step,step);
 await age(x.attempt_id,Math.ceil(golden.trace.ticks/hz)+2);const b=await wallet(A);const res=await send(x.attempt_id,golden.trace);
 assert.equal(res.status,200,JSON.stringify(res));assert.equal(res.data.score,Math.floor(ex.score*10/step));assert.equal(res.data.tickets_awarded,Math.floor(ex.score/step));assert.equal(res.data.ranked_prefix,false);assert.equal(await wallet(A),b+res.data.tickets_awarded);
 assert.deepEqual((await send(x.attempt_id,golden.trace)).data,res.data);
 assert.equal((await row(x.attempt_id)).trace.digest.length,64);assert.equal((await row(x.attempt_id)).trace.actions,undefined);assert.equal((await row(x.attempt_id)).trace.controls,undefined);
 console.log('PASS actual Edge+SQL',ver,ex.score,res.data.score,res.data.tickets_awarded,'tickets');
 const p=await start(A,g);await age(p.attempt_id,Math.ceil(cap/hz)+2);await prepare(A,p.attempt_id);
 // Trusted service SQL boundary only; this is not a claimed actual engine cap.
 const trace=ver.startsWith('village')?{ticks:cap,controls:'A'.repeat(cap*5),objective:14,reward_ticks:cap,eligible:true,terminal:'ranked-cap',delivered:14,houses:0,stages:1,gifts:14,lives:2}:{ticks:cap,actions:[],objective:100,reward_ticks:cap,eligible:true,terminal:'ranked-cap',prefix_reason:'time'};
 const raw=ver.startsWith('village')?3816:10000;
 const bad={...trace,ticks:cap-1,reward_ticks:cap-1,...(trace.controls?{controls:trace.controls.slice(5)}:{})};
 await assert.rejects(commit(A,p.attempt_id,bad,raw),/Invalid verified continuous replay/);
 const r=await commit(A,p.attempt_id,trace,raw);assert.equal(r.ranked_prefix,true);assert.equal(r.verified_ticks,cap);assert.equal(r.ranked_prefix_reason,'time');if(ver.startsWith('village'))assert.equal(r.ranked_prefix_minutes,30);
 assert.deepEqual(await commit(A,p.attempt_id,trace,raw),r);
}
const p=await start(A,'workshop-watch');await age(p.attempt_id,2000);await prepare(A,p.attempt_id);
const actionCap={ticks:12000,actions:Array.from({length:12000},(_,i)=>[i,'wave']),objective:100,reward_ticks:12000,eligible:true,terminal:'ranked-cap',prefix_reason:'actions'};
await assert.rejects(commit(A,p.attempt_id,{...actionCap,actions:actionCap.actions.slice(0,-1)},10000),/Invalid verified continuous replay/);
const r=await commit(A,p.attempt_id,actionCap,10000);assert.equal(r.ranked_prefix_reason,'actions');
console.log('PASS scoped terminal/technical caps, normalized points, compact digest, immutable payout, old receipts/boards');
await db.close();
