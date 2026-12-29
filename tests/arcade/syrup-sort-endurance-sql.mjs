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
const {createReplayHandler}=await import('../../supabase/functions/arcade-verify-replay/handler.mjs');
const E=await import('../../supabase/functions/_shared/arcade-syrup-endurance-engine.mjs');const {syrupBoardProof}=await import('./syrup-endurance-test-routes.mjs');
let currentActor=A;
const service=(a,args)=>one('select public.elf_arcade_commit_syrup_board($1,$2,$3,$4::jsonb,$5,$6,$7)',[args.p_attempt_id,a,'1'+a.slice(1),JSON.stringify(args.p_trace),args.p_points,args.p_moves,args.p_terminal]);
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const args=JSON.parse(opts.body);try{if(url.endsWith('elf_arcade_prepare_replay'))return new Response(JSON.stringify(await prepare(currentActor,args.p_attempt_id)));
 if(url.endsWith('elf_arcade_commit_syrup_board')){assert.equal(opts.headers.apikey,'service');return new Response(JSON.stringify(await service(currentActor,args)));}}
 catch(e){console.log('fixture rejected',e.message);return new Response(JSON.stringify({error:e.message}),{status:e.code==='42501'?403:409});}
 throw Error('Unexpected RPC');
}});
const send=async(id,trace)=>{const r=await handler(new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace})}));return {status:r.status,data:await r.json()}};
const x=await start(A,'christmas-potion-sort'),seed=x.challenge.seed;assert.equal(x.challenge.rules,'board-ledger-v2');assert.equal(x.reward_policy.raw_score_step,10);assert.equal(x.challenge.ranked_policy,'matched-week-v1');
const same=await start(B,'christmas-potion-sort');assert.deepEqual(x.challenge,same.challenge);await actor(B);await one('select public.elf_arcade_abandon($1)',[same.attempt_id]);
async function boardage(id,seconds){await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '1 hour'),last_verify_at=clock_timestamp()-interval '3 seconds',expires_at=greatest(expires_at,clock_timestamp()+interval '1 hour') where id=$1",[id]);await db.query("update elf_arcade_private.syrup_boards set accepted_at=clock_timestamp()-make_interval(secs=>$2) where attempt_id=$1",[id,seconds]);}
let total=0,proof=[],last;const cash=await wallet(A);
const trace1={board:1,pours:syrupBoardProof(seed,1)};
await age(x.attempt_id,1);let early=await send(x.attempt_id,trace1);assert.equal(early.data.status,'too_early');assert.equal(early.data.retryable,true);
for(let i=1;i<=20;i++){const trace={board:i,pours:syrupBoardProof(seed,i)},v=E.verifySyrupBoard(seed,i,trace);total+=v.points;
 await boardage(x.attempt_id,100);const r=await send(x.attempt_id,trace);assert.equal(r.status,200,JSON.stringify(r));assert.equal(r.data.state.score,total);assert.equal(r.data.state.next_board,i+1);assert.equal(r.data.ack_board,i);assert.equal(await wallet(A),cash);proof.push({trace,result:v,ack:r.data});last=r.data;
 if(i===1){await boardage(x.attempt_id,100);assert.deepEqual((await send(x.attempt_id,trace)).data.state,r.data.state);await boardage(x.attempt_id,100);assert.notEqual((await send(x.attempt_id,{...trace,pours:trace.pours.slice(0,-1)})).status,200);await boardage(x.attempt_id,100);assert.notEqual((await send(x.attempt_id,{board:3,pours:syrupBoardProof(seed,3)})).status,200);}
}
let st=E.makeSyrupBoard(seed,21),pours=[];
while(!st.terminal){let choices=[];for(let i=0;i<st.bottles.length;i++)for(let j=0;j<st.bottles.length;j++)if(E.syrupCanPour(st.bottles,i,j)){const next=E.syrupPour(st,i,j);if(next.terminal!=='cleared')choices.push([i,j,next]);}
 assert.ok(choices.length);const [i,j,n]=choices[0];pours.push([i,j]);st=n;}
const lose={board:21,pours},verified=E.verifySyrupBoard(seed,21,lose);assert.equal(verified.points,0);
await boardage(x.attempt_id,100);const final=await send(x.attempt_id,lose);assert.equal(final.status,200,JSON.stringify(final));assert.equal(final.data.status,'finished');assert.equal(final.data.result.score,total);assert.equal(final.data.result.tickets_awarded,Math.floor(total/10));assert.equal(await wallet(A),cash+Math.floor(total/10));assert.equal(final.data.result.interrupted,false);assert.equal(final.data.result.cleared_boards,20);assert.deepEqual((await send(x.attempt_id,lose)).data.result,final.data.result);
currentActor=B;assert.equal((await send(x.attempt_id,lose)).status,403);currentActor=A;
assert.equal((await board(A,'christmas-potion-sort')).personal_best,total);assert.equal((await board(B,'christmas-potion-sort')).personal_best,0); // B's new zero-score abandonment, not old 20 points.
await actor(A);const catalog=await one('select public.elf_arcade_catalog()');const cfg=catalog.games.find(g=>g.id==='christmas-potion-sort');assert.deepEqual(cfg.ranked_level_options,[]);assert.equal(cfg.ranked_level_policy,null);
const y=await start(A,'christmas-potion-sort');await boardage(y.attempt_id,50);const yTrace={board:1,pours:syrupBoardProof(y.challenge.seed,1)};const ack=await send(y.attempt_id,yTrace);assert.equal(ack.status,200);await actor(A);const end=await one('select public.elf_arcade_abandon($1)',[y.attempt_id]);assert.equal(end.result.score,ack.data.state.score);assert.equal(end.result.interrupted,true);
const z=await start(A,'christmas-potion-sort'),z1={board:1,pours:syrupBoardProof(z.challenge.seed,1)};await boardage(z.attempt_id,50);await db.query("update elf_arcade_private.attempts set expires_at=clock_timestamp()-interval '1 second' where id=$1",[z.attempt_id]);const zAck=await send(z.attempt_id,z1);assert.equal(zAck.status,200);await actor(A);const resumed=await one('select public.elf_arcade_resume($1)',[z.attempt_id]);assert.equal(resumed.status,'finished');assert.equal(resumed.result.interrupted,true);assert.equal(resumed.result.score,zAck.data.state.score);assert.equal((await one('select public.elf_arcade_resume($1)',[z.attempt_id])).result.score,zAck.data.state.score);
assert.equal(await one("select has_function_privilege('authenticated','public.elf_arcade_commit_syrup_board(uuid,uuid,uuid,jsonb,int,int,text)','execute')"),false);
fs.writeFileSync('../syrup-board-ledger-proof.json',JSON.stringify({challenge:x.challenge,proof,final:final.data,lose},null,2));console.log('PASS 20 genuine board clears then natural failure',total,final.data.result.tickets_awarded,'tickets; retry-safe early proof, duplicate, tamper, actor, same seed, legacy and interrupted bank');
await db.close();
