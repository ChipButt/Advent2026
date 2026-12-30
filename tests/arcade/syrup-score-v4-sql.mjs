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
const old=await start(B,'christmas-potion-sort'),oldRow=await row(old.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261229000330_elfington_syrup_sort_endurance.sql','utf8'));
assert.deepEqual(await row(old.attempt_id),oldRow);

await age(old.attempt_id,16);await actor(B);const legacy=await one('select public.elf_arcade_finish($1,$2::jsonb)',[old.attempt_id,JSON.stringify([[1,4],[2,4],[3,2],[3,4],[1,3],[0,1],[0,2],[0,3]])]);assert.equal(legacy.status,'finished');assert.equal(legacy.tickets_awarded,2);

const v2=await start(A,'christmas-potion-sort'),v2Row=await row(v2.attempt_id);assert.equal(v2.challenge.version,'potion-sort-endurance-v2');
await db.exec(fs.readFileSync('supabase/migrations/20261229000340_elfington_syrup_paid_undo.sql','utf8'));assert.deepEqual(await row(v2.attempt_id),v2Row);
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
const E=await import('../../supabase/functions/_shared/arcade-syrup-endurance-engine-v3.mjs');const {syrupBoardProof}=await import('./syrup-endurance-test-routes.mjs');
const E2=await import('../../supabase/functions/_shared/arcade-syrup-endurance-engine.mjs');
let currentActor=A;
const service=(a,args)=>one('select public.elf_arcade_commit_syrup_board($1,$2,$3,$4::jsonb,$5,$6,$7)',[args.p_attempt_id,a,'1'+a.slice(1),JSON.stringify(args.p_trace),args.p_points,args.p_moves,args.p_terminal]);
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const args=JSON.parse(opts.body);try{if(url.endsWith('elf_arcade_prepare_replay'))return new Response(JSON.stringify(await prepare(currentActor,args.p_attempt_id)));
 if(url.endsWith('elf_arcade_commit_syrup_board')){assert.equal(opts.headers.apikey,'service');return new Response(JSON.stringify(await service(currentActor,args)));}}
 catch(e){console.log('fixture rejected',e.message);return new Response(JSON.stringify({error:e.message}),{status:e.code==='42501'?403:409});}
 throw Error('Unexpected RPC');
}});
const send=async(id,trace)=>{const r=await handler(new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace})}));return {status:r.status,data:await r.json()}};
async function boardage(id,seconds){await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '1 hour'),last_verify_at=clock_timestamp()-interval '3 seconds',expires_at=greatest(expires_at,clock_timestamp()+interval '1 hour') where id=$1",[id]);await db.query("update elf_arcade_private.syrup_boards set accepted_at=clock_timestamp()-make_interval(secs=>$2) where attempt_id=$1",[id,seconds]);}
const seed=v2.challenge.seed,plain=syrupBoardProof(seed,1),paid=[plain[0],['undo'],...plain];
await boardage(v2.attempt_id,100);assert.notEqual((await send(v2.attempt_id,{board:1,pours:paid})).status,200);
await boardage(v2.attempt_id,100);const pre=await send(v2.attempt_id,{board:1,pours:plain});assert.equal(pre.status,200,JSON.stringify(pre));assert.equal(pre.data.state.score,E2.verifySyrupBoard(seed,1,{board:1,pours:plain}).points);
await actor(A);const oldEnd=await one('select public.elf_arcade_abandon($1)',[v2.attempt_id]);assert.equal(oldEnd.result.score,pre.data.state.score);assert.equal(oldEnd.result.reward_policy.rules,'board-ledger-v2');
const x=await start(A,'christmas-potion-sort');assert.equal(x.challenge.version,'potion-sort-endurance-v3');assert.equal(x.challenge.rules,'board-ledger-undo-v3');assert.equal(x.challenge.seed,seed);assert.equal(x.reward_policy.raw_score_step,10);
assert.equal((await board(A,'christmas-potion-sort')).personal_best,null);
const y=await start(B,'christmas-potion-sort');assert.deepEqual(x.challenge,y.challenge);await actor(B);await one('select public.elf_arcade_abandon($1)',[y.attempt_id]);
assert.throws(()=>E.verifySyrupBoard(seed,1,{board:1,pours:[['undo'],...plain]}));
assert.throws(()=>E.verifySyrupBoard(seed,1,{board:1,pours:[...plain,['undo']]}));
const good=E.verifySyrupBoard(seed,1,{board:1,pours:paid});assert.equal(good.moves,plain.length+2);assert.ok(good.points<E.verifySyrupBoard(seed,1,{board:1,pours:plain}).points);
const cash=await wallet(A);
await boardage(x.attempt_id,100);let ack=await send(x.attempt_id,{board:1,pours:paid});assert.equal(ack.status,200,JSON.stringify(ack));assert.equal(ack.data.state.score,good.points);assert.equal(await wallet(A),cash);
await boardage(x.attempt_id,100);assert.deepEqual((await send(x.attempt_id,{board:1,pours:paid})).data.state,ack.data.state);
await boardage(x.attempt_id,100);assert.notEqual((await send(x.attempt_id,{board:1,pours:plain})).status,200);
await boardage(x.attempt_id,100);const p2={board:2,pours:syrupBoardProof(seed,2)},b2=await send(x.attempt_id,p2);assert.equal(b2.status,200);assert.equal(b2.data.state.score,good.points+E.verifySyrupBoard(seed,2,p2).points);
let s3=E.makeSyrupBoard(seed,3),fail=[];while(!s3.terminal){if(E.syrupCanUndo(s3)){fail.push(['undo']);s3=E.syrupUndo(s3);}else{let chosen;for(let i=0;i<s3.bottles.length&&!chosen;i++)for(let j=0;j<s3.bottles.length&&!chosen;j++)if(E.syrupCanPour(s3.bottles,i,j))chosen=[i,j];assert.ok(chosen);fail.push(chosen);s3=E.syrupPour(s3,...chosen);}}
assert.equal(s3.terminal,'out-of-pours');assert.equal(fail.length,s3.allowance);assert.equal(E.syrupUndo(s3),null);
await boardage(x.attempt_id,100);const f=await send(x.attempt_id,{board:3,pours:fail});assert.equal(f.status,200,JSON.stringify(f));assert.equal(f.data.status,'finished');assert.equal(f.data.result.score,b2.data.state.score);assert.equal(f.data.result.tickets_awarded,Math.floor(b2.data.state.score/10));assert.equal(f.data.result.cleared_boards,2);assert.equal(await wallet(A),cash+f.data.result.tickets_awarded);
assert.deepEqual((await send(x.attempt_id,{board:3,pours:fail})).data.result,f.data.result);
console.log('PASS legacy v2 receipt, identical seed, paid undo costs moves and points, no first/postterminal undo, 2 legitimate boards then exhausted via paid undo, immutable duplicate',JSON.stringify({good,final:f.data.result}));

const historical=await row(x.attempt_id);
const oldActive=await start(B,'christmas-potion-sort');assert.equal(oldActive.challenge.version,'potion-sort-endurance-v3');const oldActiveRow=await row(oldActive.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261230000900_elfington_arcade_durable_runs.sql','utf8'));
await db.exec(fs.readFileSync('supabase/migrations/20261230001000_elfington_syrup_score_v4.sql','utf8'));
assert.deepEqual(await row(x.attempt_id),historical,'old final attempt unchanged');assert.deepEqual(await row(oldActive.attempt_id),oldActiveRow,'old active attempt unchanged');
const E4=await import('../../supabase/functions/_shared/arcade-syrup-endurance-engine-v4.mjs');
assert.equal(fs.readFileSync('games/arcade-ranked-syrup-sort/engine-v4.mjs','utf8'),fs.readFileSync('supabase/functions/_shared/arcade-syrup-endurance-engine-v4.mjs','utf8'));
currentActor=B;await boardage(oldActive.attempt_id,100);const oldTrace={board:1,pours:syrupBoardProof(oldActive.challenge.seed,1)},oldAck=await send(oldActive.attempt_id,oldTrace);
assert.equal(oldAck.status,200,JSON.stringify(oldAck));assert.equal(oldAck.data.state.score,E.verifySyrupBoard(oldActive.challenge.seed,1,oldTrace).points);await actor(B);const oldCashout=await one('select public.elf_arcade_abandon($1)',[oldActive.attempt_id]);assert.equal(oldCashout.result.reward_policy.rules,'board-ledger-undo-v3');
const v4=await start(A,'christmas-potion-sort');currentActor=A;assert.equal(v4.challenge.version,E4.VERSION);assert.equal(v4.challenge.rules,E4.RULES);assert.equal(v4.challenge.seed,seed);assert.equal(v4.reward_policy.raw_score_step,10);assert.equal((await board(A,'christmas-potion-sort')).personal_best,null);
const cash4=await wallet(A);let total=0,priorBase=0;
for(let i=1;i<=26;i++){const template=E4.makeSyrupBoard(seed,i),ref=template.reference,base=E4.syrupClearPoints(ref,ref,i);assert.ok(base>=priorBase);priorBase=base;for(let moves=1;moves<=template.allowance;moves++){const points=E4.syrupClearPoints(ref,moves,i);assert.ok(points>=10&&points<=63);}
 const trace={board:i,pours:syrupBoardProof(seed,i)},verified=E4.verifySyrupBoard(seed,i,trace);assert.ok(verified.points>=10);await boardage(v4.attempt_id,100);const ack4=await send(v4.attempt_id,trace);assert.equal(ack4.status,200,JSON.stringify(ack4));total+=verified.points;assert.equal(ack4.data.state.score,total);assert.equal(ack4.data.state.cleared_boards,i);assert.equal(await wallet(A),cash4);if(i===1){await boardage(v4.attempt_id,100);assert.deepEqual((await send(v4.attempt_id,trace)).data.state,ack4.data.state);}}
await actor(A);const end4=await one('select public.elf_arcade_abandon($1)',[v4.attempt_id]);assert.equal(end4.result.score,total);assert.equal(end4.result.tickets_awarded,Math.floor(total/10));assert.equal(end4.result.cleared_boards,26);assert.equal(await wallet(A),cash4+Math.floor(total/10));assert.equal(end4.result.reward_policy.rules,E4.RULES);
const repeat=await one('select public.elf_arcade_abandon($1)',[v4.attempt_id]);assert.equal(await wallet(A),cash4+Math.floor(total/10));
const worstRun=await start(A,'christmas-potion-sort'),worstPlain=syrupBoardProof(worstRun.challenge.seed,1);
const worstProof={board:1,pours:[worstPlain[0],['undo'],worstPlain[0],['undo'],worstPlain[0],['undo'],...worstPlain]};
const worst=E4.verifySyrupBoard(worstRun.challenge.seed,1,worstProof);assert.equal(worst.moves,12);assert.equal(worst.terminal,'cleared');assert.equal(worst.points,10);
await boardage(worstRun.attempt_id,100);const worstAck=await send(worstRun.attempt_id,worstProof);assert.equal(worstAck.status,200,JSON.stringify(worstAck));assert.equal(worstAck.data.state.score,10);
await db.query("update elf_arcade_private.attempts set expires_at=clock_timestamp()-interval '1 second' where id=$1",[worstRun.attempt_id]);await actor(A);const worstEnd=await one('select public.elf_arcade_resume($1)',[worstRun.attempt_id]);assert.equal(worstEnd.result.score,10);assert.equal(worstEnd.result.tickets_awarded,1);assert.equal(await wallet(A),cash4+Math.floor(total/10)+1);
console.log('PASS V4 worst 12-move board earns 1 ticket on expiry, zero duplicate payout');
console.log('PASS V4 immutable v3 active/finished; 26 real boards, >=10 pts each and monotonic effort baseline, duplicate safe, exact cash-out',JSON.stringify({total,tickets:end4.result.tickets_awarded,cleared:end4.result.cleared_boards}));

const run=await start(A,'christmas-potion-sort');currentActor=A;
const lease=randomUUID(),openRun=l=>one('select public.elf_arcade_run_open($1,$2)',[run.attempt_id,l]);
await openRun(lease);const balance=await wallet(A);const proof={board:1,pours:syrupBoardProof(run.challenge.seed,1)};const verified=E4.verifySyrupBoard(run.challenge.seed,1,proof);
await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '100 seconds',touched_at=clock_timestamp() where attempt_id=$1",[run.attempt_id]);await boardage(run.attempt_id,100);
const receipt1=await send(run.attempt_id,proof);assert.equal(receipt1.status,200,JSON.stringify(receipt1));assert.equal(receipt1.data.state.score,verified.points);assert.equal(receipt1.data.state.next_board,2);
const partial={version:1,seed:run.challenge.seed,board:2,pours:[syrupBoardProof(run.challenge.seed,2)[0]],selection:null,labels:true};
const saveRun=(lease,rev,cp,park,end)=>one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,$6,$7)',[run.attempt_id,lease,rev,randomUUID(),JSON.stringify(cp),park,end]);
let cp=await saveRun(lease,0,partial,true,false);assert.equal(cp.status,'active');assert.deepEqual(cp.checkpoint,partial);
const resumed=await one('select public.elf_arcade_resume($1)',[run.attempt_id]);assert.equal(resumed.status,'active');assert.equal(resumed.state.next_board,2);assert.equal(resumed.state.score,verified.points);
const newLease=randomUUID();cp=await openRun(newLease);assert.deepEqual(cp.checkpoint,partial);assert.equal(cp.revision,1);await saveRun(newLease,1,partial,true,true);
const end=await one('select public.elf_arcade_abandon($1)',[run.attempt_id]);assert.equal(end.result.score,verified.points);assert.equal(end.result.tickets_awarded,Math.floor(verified.points/10));assert.equal(end.result.cleared_boards,1);
const again=await one('select public.elf_arcade_abandon($1)',[run.attempt_id]);assert.equal((await one('select public.elf_arcade_saved_run()')).result.score,verified.points);assert.equal(await wallet(A),balance+Math.floor(verified.points/10));
console.log('PASS integrated V4 first cleared board, exact partial next board+symbols checkpoint, resume stays active, explicit cashout awards verified board exactly once',JSON.stringify({points:verified.points,tickets:end.result.tickets_awarded}));
await db.close();
