import {PGlite} from '@electric-sql/pglite';import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
const db=new PGlite();await db.waitReady;
const files=['tests/sql/elfington-ammo-setup.sql', 'supabase/migrations/20261224090000_elfington_separate_snowballs.sql', 'supabase/migrations/20261224090500_elfington_refund_report.sql', 'supabase/migrations/20261225000500_elfington_arcade_ranked.sql', 'supabase/migrations/20261225000600_elfington_arcade_actions.sql', 'supabase/migrations/20261225000610_elfington_word_dictionary_part1.sql', 'supabase/migrations/20261225000611_elfington_word_dictionary_part2.sql', 'supabase/migrations/20261225000700_elfington_arcade_more_puzzles.sql', 'supabase/migrations/20261225000800_elfington_arcade_word_salad.sql', 'supabase/migrations/20261225000900_elfington_arcade_fourfold.sql', 'supabase/migrations/20261225001000_elfington_arcade_shift_maze.sql', 'supabase/migrations/20261225001100_elfington_arcade_festive_blocks.sql', 'supabase/migrations/20261225001200_elfington_arcade_weekly_bonus.sql', 'supabase/migrations/20261225001300_elfington_arcade_letter_sort.sql', 'supabase/migrations/20261225001400_elfington_arcade_jigsaw.sql', 'supabase/migrations/20261225001500_elfington_arcade_replay_gateway.sql', 'supabase/migrations/20261225001600_elfington_arcade_cookie_replay.sql', 'supabase/migrations/20261225001700_elfington_arcade_chimney_stack_replay.sql', 'supabase/migrations/20261225001800_elfington_arcade_sorting_replay.sql', 'supabase/migrations/20261225001900_elfington_arcade_knockdown_replay.sql', 'supabase/migrations/20261225002000_elfington_arcade_bubble_replay.sql', 'supabase/migrations/20261225002100_elfington_arcade_five_replays.sql', 'supabase/migrations/20261225002200_elfington_arcade_final_replays.sql', 'supabase/migrations/20261225002300_elfington_arcade_rotation.sql', 'supabase/migrations/20261225063240_elfington_uncapped_verified_ticket_rewards.sql'];
for(const f of files)await db.exec(fs.readFileSync(f,'utf8').replace(/^\\set.*$/gm,''));
await db.exec(fs.readFileSync('tests/sql/elfington-arcade-uncapped-policy.sql','utf8').replace(/^\\set.*$/gm,''));
for(const f of ['20261225234600_elfington_performance_ticket_policy_v2.sql','20261226010300_elfington_score_ticket_policy_v3.sql','20261226011500_elfington_arcade_common_score_v4.sql','20261226011510_elfington_arcade_pinned_score_resume.sql','20261226235959_elfington_arcade_ranked_pause.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const one=async(sql,params=[])=>{const {rows}=await db.query(sql,params);assert.equal(rows.length,1,sql);return Object.values(rows[0])[0]};
const A='00000000-0000-0000-0000-000000000001',B='00000000-0000-0000-0000-000000000002',OLD='00000000-0000-0000-0000-000000000015';
async function actor(a){await one("select set_config('request.jwt.claim.sub',$1,false)",[a]);await one("select set_config('request.jwt.claim.session_id',$1,false)",['1'+a.slice(1)])}
async function prior(a){await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '3 hours') where player_id=$1 and status<>'active'",[a])}
async function start(a,g){await actor(a);await prior(a);return one('select public.elf_arcade_start($1,$2)',[g,randomUUID()])}
async function abort(a,id){await actor(a);return one('select public.elf_arcade_abandon($1)',[id])}
async function age(id,sec){await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-make_interval(secs=>$2),expires_at=clock_timestamp()+interval '1 hour' where id=$1",[id,sec])}

import {createReplayHandler} from '../../supabase/functions/arcade-verify-replay/handler.mjs';
await actor(OLD);await one('select public.elf_arcade_finish(attempt_id,trace) from public.test_arcade_uncapped');
for(const f of ['20261227000000_elfington_matched_week_fairness.sql','20261227000010_elfington_indexed_week_fairness.sql','20261227000020_elfington_fixed_levels.sql','20261227000030_elfington_retryable_native_receipts.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const env=k=>({SUPABASE_URL:'https://fixture.supabase.co',SUPABASE_ANON_KEY:'fixture-anon',SUPABASE_SERVICE_ROLE_KEY:'fixture-service',ARCADE_ALLOWED_ORIGINS:'https://fixture.test'}[k]);
const handler=createReplayHandler({env,fetchImpl:async(url,options)=>{const fn=url.split('/').pop(),a=JSON.parse(options.body);try{let row;if(fn==='elf_arcade_prepare_replay')row=await one('select public.elf_arcade_prepare_replay($1)',[a.p_attempt_id]);else if(fn==='elf_arcade_commit_replay')row=await one('select public.elf_arcade_commit_replay($1,$2,$3,$4::jsonb,$5,$6)',[a.p_attempt_id,a.p_actor,a.p_session,JSON.stringify(a.p_trace),a.p_score,a.p_ticks]);else throw Error('Unexpected RPC');return Response.json(row)}catch(e){console.error(fn,e.message);return Response.json({error:e.message},{status:400})}}});
async function replay(id,trace){let r=await handler(new Request('https://fixture.test/replay',{method:'POST',headers:{Origin:'https://fixture.test',Authorization:'Bearer fixture-owner','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace})}));assert.equal(r.status,200,await r.clone().text());return r.json()}

const old=JSON.parse(fs.readFileSync('tests/arcade/replay-parent-goldens.json','utf8')).find(x=>x.verified.version==='block-breaker-replay-v1');
const next=JSON.parse(fs.readFileSync('tests/arcade/block-breaker-12-golden.json','utf8'));
assert.equal(old.seed,next.seed);
const wallet=a=>one("select coalesce((select balance from elf_admin_private.snowball_wallets where player_id=$1),0)",[a]);
await actor(A);
const legacy=await start(A,'block-breaker');assert.equal(legacy.challenge.max_ticks,9600);
// Pin the fixture seed in the test-only weekly template and active attempt; no real player state.
await db.query("update elf_arcade_private.ranked_week_challenges set challenge=jsonb_set(challenge,'{seed}',to_jsonb($1::bigint)) where game_id='block-breaker'",[old.seed]);
await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::bigint)) where id=$1",[legacy.attempt_id,old.seed]);
await age(legacy.attempt_id,old.trace.ticks/60+1);
let before=await wallet(A),legacyReceipt=await replay(legacy.attempt_id,old.trace);
assert.equal(await wallet(A),before+legacyReceipt.tickets_awarded);
let oldCopy=await one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[legacy.attempt_id]);
await db.exec(fs.readFileSync('supabase/migrations/20261227000040_elfington_block_breaker_12_stages.sql','utf8'));
assert.deepEqual(await one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[legacy.attempt_id]),oldCopy);
assert.deepEqual(await replay(legacy.attempt_id,old.trace),legacyReceipt);
assert.equal((await one("select public.elf_arcade_leaderboard('block-breaker',25)")).rows.length,0);
before=await wallet(A);
let receipts=[];
for(let k=0;k<2;k++){
 const r=await start(A,'block-breaker');
 assert.equal(r.challenge.max_ticks,21600);assert.equal(r.challenge.seed,next.seed);
 await age(r.attempt_id,next.trace.ticks/60+1);
 const out=await replay(r.attempt_id,next.trace);
 assert.equal(out.status,'finished');assert.equal(out.score,Math.floor(next.verified.score*10/600));assert.equal(out.tickets_awarded,Math.floor(out.score/10));before+=out.tickets_awarded;
 assert.equal(await wallet(A),before);
 assert.deepEqual(await replay(r.attempt_id,next.trace),out);assert.equal(await wallet(A),before);receipts.push(out);
}
const leaderboard=await one("select public.elf_arcade_leaderboard('block-breaker',25)");
assert.equal(leaderboard.rows.length,1);assert.equal(leaderboard.rows[0].score,receipts[0].score);
console.log('12-stage real Edge+DB fixture; legacy preserved, current board excludes historic campaign, matched replay pays twice, duplicate receipts idempotent',receipts.map(x=>({score:x.score,tickets:x.tickets_awarded})));
await db.close();
