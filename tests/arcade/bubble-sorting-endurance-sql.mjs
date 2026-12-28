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
for(const f of ['20261227000110_elfington_continuous_replays.sql','20261227000120_elfington_letter_sort_endurance.sql','20261227000130_elfington_endurance_prefix_v3.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const oldGoldens=JSON.parse(fs.readFileSync('tests/arcade/replay-parent-goldens.json','utf8'));
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
let activeActor=A;
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const args=JSON.parse(opts.body);
 if(url.endsWith('elf_arcade_prepare_replay'))return new Response(JSON.stringify(await prepare(activeActor,args.p_attempt_id)));
 if(url.endsWith('elf_arcade_commit_replay')){assert.equal(opts.headers.apikey,'service');return new Response(JSON.stringify(await commit(activeActor,args.p_attempt_id,args.p_trace,args.p_score,args.p_ticks)));}
 throw Error('Unexpected RPC');
}});
const request=(id,trace)=>new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace})});
async function send(a,x,trace){activeActor=a;const res=await handler(request(x.attempt_id,trace)),receipt=await res.json();assert.equal(res.status,200,JSON.stringify(receipt));return receipt;}
async function pin(x,seed){await db.query("update elf_arcade_private.ranked_week_challenges set challenge=jsonb_set(challenge,'{seed}',to_jsonb($1::bigint)) where validator=$2",[seed,x.challenge.version]);await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($1::bigint)) where id=$2",[seed,x.attempt_id]);}
const oldBubble=await start(A,'gift-bubble-shooter'), oldSorting=await start(B,'santas-sorting-shift');
await pin(oldBubble,oldGoldens[6].seed);await pin(oldSorting,oldGoldens[4].seed);await age(oldBubble.attempt_id,15);
const oldReceipt=await send(A,oldBubble,oldGoldens[6].trace);assert.equal(oldReceipt.score,Math.floor(oldGoldens[6].verified.score*10/10000));
const beforeBubble=await row(oldBubble.attempt_id),beforeSorting=await row(oldSorting.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261227000135_elfington_bubble_sorting_endurance.sql','utf8'));
assert.deepEqual(await row(oldBubble.attempt_id),beforeBubble);assert.deepEqual(await row(oldSorting.attempt_id),beforeSorting);
assert.equal((await board(A,'gift-bubble-shooter')).personal_best,null);
assert.deepEqual(await send(A,oldBubble,oldGoldens[6].trace),oldReceipt);
await age(oldSorting.attempt_id,121);const sortOldReceipt=await send(B,oldSorting,oldGoldens[4].trace);assert.equal(sortOldReceipt.score,Math.floor(oldGoldens[4].verified.score*10/12000));
console.log('PASS finished Bubble v1 immutable and in-flight Sorting v1 still settles; old result excluded from new leaderboard');
for(const [g,v,step,file,legacy] of [
 ['gift-bubble-shooter','bubble-replay-v2',10000,'bubble-endurance-golden.json',oldGoldens[6]],
 ['santas-sorting-shift','sorting-shift-replay-v2',12000,'sorting-endurance-golden.json',oldGoldens[4]]
]){
 const {trace,result,seed}=JSON.parse(fs.readFileSync('tests/arcade/'+file,'utf8'));
 const x=await start(A,g);assert.equal(x.challenge.version,v);assert.equal(x.challenge.rules,'endurance-v2');assert.equal(x.challenge.max_ticks,432000);assert.equal(x.challenge.max_bytes,1048576);assert.equal(x.reward_policy.raw_score_step,step);assert.equal(x.challenge.seed,legacy.seed);assert.equal(new Date(x.expires_at).getTime()-new Date(x.started_at).getTime(),8100000);
 await pin(x,seed);await age(x.attempt_id,Math.ceil(trace.ticks/60)+1);
 const balance=await wallet(A),receipt=await send(A,x,trace);assert.equal(receipt.score,Math.floor(result.score*10/step));assert.equal(receipt.tickets_awarded,Math.floor(result.score/step));assert.equal(receipt.ranked_prefix,false);assert.equal(receipt.verified_ticks,trace.ticks);assert.equal(await wallet(A),balance+receipt.tickets_awarded);assert.deepEqual(await send(A,x,trace),receipt);assert.equal(await wallet(A),balance+receipt.tickets_awarded);const saved=await row(x.attempt_id);assert.equal(saved.trace.controls,undefined);assert.equal(saved.trace.digest.length,64);assert.equal((await board(A,g)).personal_best,receipt.score);console.log('PASS actual '+v+' Edge/SQL natural post-old-cap terminal',receipt.score,'points',receipt.tickets_awarded,'tickets');
}
const {SortingShift,BINS,verifySortingReplay,CONTROL_ALPHABET:alphabet,MAX_TICKS}=await import('../../supabase/functions/_shared/arcade-sorting-endurance-replay.mjs');
const seed=7,g=new SortingShift(Math.random,{event:true,seed});g.start();let controls='',held=null,releaseAt=0;
for(let t=0;t<MAX_TICKS;t++){let op=0;if(held!==null&&t>=releaseAt){const item=g.items.find(x=>x.id===held);op=2+BINS.indexOf(item.type);g.sort(held,item.type);g.consume();held=null;}else if(held===null){const i=g.items.findIndex(x=>x.x>=55);if(i>=0){op=8+i;held=g.items[i].id;g.hold(held);releaseAt=t+18;}}controls+=alphabet[op]+'A';g.step(1/60);assert.equal(g.status,'playing');}
const trace={ticks:MAX_TICKS,controls},verified=verifySortingReplay(seed,trace,7200000);assert.equal(verified.terminal,'ranked-cap');assert.equal(verified.score,g.score);assert(verified.eligible);assert(verified.score>1000000);
const x=await start(A,'santas-sorting-shift');await pin(x,seed);await age(x.attempt_id,7201);activeActor=A;
const short={ticks:MAX_TICKS-1,controls:controls.slice(0,-2)};let res=await handler(request(x.attempt_id,short));assert.equal(res.status,422);assert.equal((await row(x.attempt_id)).status,'active');
// Trusted-service-only bounded schema rejects fabricated early prefix and bad length.
const serviceTrace={...trace,objective:verified.objective,terminal:'ranked-cap',reward_ticks:verified.rewardTicks,eligible:true};await new Promise(r=>setTimeout(r,1100));await prepare(A,x.attempt_id);
await assert.rejects(commit(A,x.attempt_id,{...serviceTrace,ticks:MAX_TICKS-1,controls:controls.slice(2)},verified.score),/Invalid verified continuous replay/);
await assert.rejects(commit(A,x.attempt_id,{...serviceTrace,controls:controls.slice(2)},verified.score),/Invalid verified continuous replay/);
await assert.rejects(commit(A,x.attempt_id,{...serviceTrace,objective:11615},verified.score),/Invalid verified continuous replay/);
await new Promise(r=>setTimeout(r,1100));let balance=await wallet(A),receipt=await send(A,x,trace);assert.equal(receipt.ranked_prefix,true);assert.equal(receipt.verified_ticks,MAX_TICKS);assert.equal(receipt.score,Math.floor(verified.score*10/12000));assert.equal(receipt.tickets_awarded,Math.floor(verified.score/12000));assert.equal(await wallet(A),balance+receipt.tickets_awarded);assert.deepEqual(await send(A,x,trace),receipt);assert.equal(await wallet(A),balance+receipt.tickets_awarded);const saved=await row(x.attempt_id);assert.equal(saved.trace.controls,undefined);assert.equal(saved.trace.digest.length,64);console.log('PASS actual Sorting full two-hour Edge/SQL prefix',verified.objective,'parcels',verified.score,'raw',receipt.score,'points',receipt.tickets_awarded,'tickets');
await db.close();
