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
 if(url.endsWith('elf_arcade_prepare_cashout')){await actor(activeActor);return Response.json(await one('select public.elf_arcade_prepare_cashout($1)',[args.p_attempt_id]));}
 if(url.endsWith('elf_arcade_commit_cashout')){assert.equal(opts.headers.apikey,'service');return Response.json(await one('select public.elf_arcade_commit_cashout($1,$2,$3,$4::jsonb,$5,$6,$7)',[args.p_attempt_id,args.p_actor,args.p_session,JSON.stringify(args.p_trace),args.p_score,args.p_ticks,args.p_eligible]));}
 throw Error('Unexpected RPC');
}});
const request=(id,trace,cashout=false)=>new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace,...(cashout?{cashout:true}:{})})});
async function send(a,x,trace,cashout=false){activeActor=a;const res=await handler(request(x.attempt_id,trace,cashout)),receipt=await res.json();assert.equal(res.status,200,JSON.stringify(receipt));return receipt;}
async function pin(x,seed){await db.query("update elf_arcade_private.ranked_week_challenges set challenge=jsonb_set(challenge,'{seed}',to_jsonb($1::bigint)) where validator=$2",[seed,x.challenge.version]);await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($1::bigint)) where id=$2",[seed,x.attempt_id]);}

const game='gift-bubble-shooter',legacy=oldGoldens[6],gold=JSON.parse(fs.readFileSync('tests/arcade/bubble-endurance-golden.json','utf8'));
const v1=await start(A,game), pendingV1=await start(B,game);assert.equal(v1.challenge.version,'bubble-replay-v1');await pin(v1,legacy.seed);await pin(pendingV1,legacy.seed);await age(v1.attempt_id,20);await age(pendingV1.attempt_id,20);
const v1Receipt=await send(A,v1,legacy.trace),v1Row=await row(v1.attempt_id),v1PendingRow=await row(pendingV1.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261227000135_elfington_bubble_sorting_endurance.sql','utf8'));
for(const f of ['20261227000140_elfington_knockdown_round_ledger.sql','20261227000150_elfington_village_workshop_endurance.sql']) await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));

await db.exec(fs.readFileSync('supabase/migrations/20261227000160_elfington_snow_district_ledger.sql','utf8'));



await db.exec(fs.readFileSync('supabase/migrations/20261227000170_elfington_word_salad_year_round.sql','utf8'));

for(const f of fs.readdirSync('supabase/migrations').filter(f=>f>='20261227000180'&&f<'20261229000330').sort()) await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));

for(const f of ['20261229000330_elfington_syrup_sort_endurance.sql','20261229000340_elfington_syrup_paid_undo.sql','20261230000900_elfington_arcade_durable_runs.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
for(const f of ['20261230001000_elfington_syrup_score_v4.sql','20261230003000_elfington_sweets_endurance.sql',...(fs.existsSync('supabase/migrations/20261230003100_elfington_knockdown_first_clear_reward.sql')?['20261230003100_elfington_knockdown_first_clear_reward.sql']:[])])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const open=(id,lease)=>one('select public.elf_arcade_run_open($1,$2)',[id,lease]);const save=(id,lease,rev,req,cp,park=false,end=false)=>one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,$6,$7)',[id,lease,rev,req,JSON.stringify(cp),park,end]);
const v2=await start(A,game);assert.equal(v2.challenge.version,'bubble-replay-v2');assert.equal(v2.reward_policy.raw_score_step,10000);await pin(v2,gold.seed);await age(v2.attempt_id,Math.ceil(gold.trace.ticks/60)+1);
const v2Receipt=await send(A,v2,gold.trace),v2Row=await row(v2.attempt_id);
const C=OLD;const pendingV2=await start(C,game);assert.equal(pendingV2.challenge.version,'bubble-replay-v2');await pin(pendingV2,gold.seed);await age(pendingV2.attempt_id,Math.ceil(gold.trace.ticks/60)+1);const v2PendingRow=await row(pendingV2.attempt_id);
const v1PreMigration=await row(v1.attempt_id);for(const f of fs.readdirSync('supabase/migrations').filter(f=>f>='20261230004000').sort())await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
assert.deepEqual(await row(v1.attempt_id),v1PreMigration);assert.deepEqual(await row(pendingV1.attempt_id),v1PendingRow);assert.deepEqual(await row(v2.attempt_id),v2Row);assert.deepEqual(await row(pendingV2.attempt_id),v2PendingRow);
assert.equal(await one("select label from elf_arcade_private.games where id=$1",[game]),'Crystal Burst');await actor(A);const catalog=(await one('select public.elf_arcade_catalog()')).games.find(g=>g.id===game);assert.equal(catalog.label,'Crystal Burst');assert.equal(catalog.reward_policy.raw_score_step,5000);
const core=({tickets,snowballs,personal_best,cashout,...r})=>r;const priorWallet=await wallet(A);assert.deepEqual(core(await send(A,v1,legacy.trace)),core(v1Receipt));assert.deepEqual(core(await send(A,v2,gold.trace)),core(v2Receipt));assert.equal(await wallet(A),priorWallet);
let r=await send(B,pendingV1,legacy.trace);assert.equal(r.tickets_awarded,v1Receipt.tickets_awarded);
r=await send(C,pendingV2,gold.trace);assert.equal(r.tickets_awarded,v2Receipt.tickets_awarded);assert.equal(r.reward_policy.raw_score_step,10000);
assert.equal((await board(A,game)).personal_best,null);
console.log('PASS old completed v1/v2 rows + receipts unchanged; old active v1/v2 settled pinned; new ladder excludes prior scale');
const x=await start(A,game);assert.equal(x.challenge.version,'bubble-replay-v3');assert.equal(x.challenge.seed,gold.seed);assert.equal(x.reward_policy.raw_score_step,5000);assert.equal(x.reward_policy.score_step,10);await age(x.attempt_id,Math.ceil(gold.trace.ticks/60)+1);
let before=await wallet(A);r=await send(A,x,gold.trace);assert.equal(r.score,Math.floor(gold.result.score/500));assert.equal(r.tickets_awarded,Math.floor(gold.result.score/5000));assert.equal(r.score,40);assert.equal(r.tickets_awarded,4);assert.equal(await wallet(A),before+4);assert.deepEqual(await send(A,x,gold.trace),r);assert.equal(await wallet(A),before+4);assert.equal((await board(A,game)).personal_best,r.score);console.log('PASS new terminal and repeated receipt',JSON.stringify({score:r.score,tickets:r.tickets_awarded,version:r.reward_policy,oldScore:v2Receipt.score,oldTickets:v2Receipt.tickets_awarded}));
const {createBubble,verifyBubbleReplay,CONTROL_ALPHABET}=await import('../../supabase/functions/_shared/arcade-bubble-endurance-replay.mjs');
const {choose}=await import('../../proofs/bubble-burst/aim-solver.mjs');
function pacedTrace(seed,delay,limit=20000){const g=createBubble(seed);let controls='',next=0;const windows=[];for(let t=0;t<limit&&g.state.mode==='playing';t++){let n=0;if(!g.state.shot&&t>=next){n=choose(g.state);if(n>=1453)g.swap();g.fire((-3020+2*(n>=1453?n-1453:n-2))/1000);next=t+delay;}const flight=!!g.state.shot;g.step(1/60);if(flight&&!g.state.shot)next=t+delay;controls+=CONTROL_ALPHABET[n>>6]+CONTROL_ALPHABET[n&63];if([1800,3600,7200].includes(t+1))windows.push({ticks:t+1,controls});}return {windows,terminal:{ticks:controls.length/2,controls}}}
const run=pacedTrace(gold.seed,30);
async function cashout(trace,expected){
 const x=await start(A,game);assert.equal(x.challenge.version,'bubble-replay-v3');assert.equal(x.challenge.seed,gold.seed);const lease=randomUUID();await open(x.attempt_id,lease);
 // Disposable server-clock fixture: represents real active elapsed time only.
 await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-make_interval(secs=>$2),touched_at=clock_timestamp() where attempt_id=$1",[x.attempt_id,Math.ceil(trace.ticks/60)+1]);
 await age(x.attempt_id,Math.ceil(trace.ticks/60)+1);await save(x.attempt_id,lease,0,randomUUID(),{version:1,seed:gold.seed,trace},true,true);const before=await wallet(A),r=await send(A,x,trace,true);
 assert.equal(r.tickets_awarded,expected);assert.equal(await wallet(A),before+expected);assert.deepEqual(core(await send(A,x,trace,true)),core(r));assert.equal(await wallet(A),before+expected);await actor(A);assert.equal(await one('select public.elf_arcade_run_ack($1)',[x.attempt_id]),true);return r;
}
for(const trace of run.windows){const v=verifyBubbleReplay(gold.seed,trace,trace.ticks*1000/60+1000,true);const r=await cashout(trace,v.eligible?Math.floor(v.score/5000):0);console.log('PASS real Edge/SQL timed-prefix cashout and receipt',JSON.stringify({seconds:trace.ticks/60,raw:v.score,crystals:v.objective,points:r.score,tickets:r.tickets_awarded}));}
const idle={ticks:3600,controls:'AA'.repeat(3600)};assert.equal(verifyBubbleReplay(gold.seed,idle,61000,true).eligible,false);assert.equal((await cashout(idle,0)).tickets_awarded,0);
console.log('PASS idle cashout no payout');
for(const delay of [15,30,60]){const p=pacedTrace(gold.seed,delay);const v=verifyBubbleReplay(gold.seed,p.terminal,p.terminal.ticks*1000/60+1000,false);const tickets=Math.floor(v.score/5000);console.log('CALIBRATION',JSON.stringify({reactionMs:delay*1000/60,seconds:v.ticks/60,raw:v.score,crystals:v.objective,tickets,perMinute:tickets*3600/v.ticks}));}

// These are authentic prefixes ending at the instant a level clears (no UI wait in physics ticks).
const block=JSON.parse(fs.readFileSync('tests/arcade/block-endurance-golden.json','utf8'));
const {verifyBlockReplay}=await import('../../supabase/functions/_shared/arcade-block-endurance-replay.mjs');
const exactBlock=[583,1359,23304].map(ticks=>({ticks,controls:block.trace.controls.slice(0,ticks*2)}));
const exactCrystal=[10758,11480,13182].map(ticks=>({ticks,controls:gold.trace.controls.slice(0,ticks*2)}));
async function settleStage(gameID,version,g,trace,verifier,rawStep){
 const x=await start(A,gameID);assert.equal(x.challenge.version,version);await pin(x,g.seed);
 const lease=randomUUID(),opened=await open(x.attempt_id,lease);
 const seconds=Math.ceil(trace.ticks/60)+2;
 await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-make_interval(secs=>$2),touched_at=clock_timestamp() where attempt_id=$1",[x.attempt_id,seconds]);await age(x.attempt_id,seconds);
 const cp={version:1,seed:g.seed,trace,boundaryPending:true,cashoutPending:true,continuedLevel:0};
 const parked=await save(x.attempt_id,lease,opened.revision,randomUUID(),cp,true,true);
 assert.deepEqual(parked.checkpoint,cp);assert.equal(parked.end_requested,true);
 const v=verifier(g.seed,trace,seconds*1000,true);const before=await wallet(A);
 const settled=await send(A,x,trace,true);assert.equal(settled.tickets_awarded,v.eligible?Math.floor(v.score/rawStep):0);assert.equal(settled.reward_points,v.eligible?Math.floor(v.score*10/rawStep):0);
 assert.equal(await wallet(A),before+settled.tickets_awarded);
 assert.deepEqual(core(await send(A,x,trace,true)),core(settled));assert.equal(await wallet(A),before+settled.tickets_awarded);await actor(A);assert.equal(await one('select public.elf_arcade_run_ack($1)',[x.attempt_id]),true);
 console.log('PASS exact level-boundary Edge/SQL cashout once',JSON.stringify({gameID,ticks:trace.ticks,raw:v.score,points:settled.score,tickets:settled.tickets_awarded}));
}
for(const t of exactBlock.slice(0,2))await settleStage('block-breaker','block-breaker-replay-v2',block,t,verifyBlockReplay,600);
for(const t of exactCrystal)await settleStage('gift-bubble-shooter','bubble-replay-v3',gold,t,verifyBubbleReplay,5000);
const full=await start(A,'block-breaker');await pin(full,block.seed);await age(full.attempt_id,Math.ceil(block.trace.ticks/60)+2);const beforeBlock=await wallet(A), blockResult=await send(A,full,block.trace);assert.equal(blockResult.score,Math.floor(block.verified.score/60));assert.equal(blockResult.tickets_awarded,Math.floor(block.verified.score/600));assert.equal(await wallet(A),beforeBlock+blockResult.tickets_awarded);assert.deepEqual(await send(A,full,block.trace),blockResult);assert.equal(await wallet(A),beforeBlock+blockResult.tickets_awarded);console.log('PASS all twelve stages final exact Block replay + duplicate',blockResult.score,blockResult.tickets_awarded);
await db.close();
