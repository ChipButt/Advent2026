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
function optimal(b){const key=b=>b.map(x=>x.join(',')).sort().join('|'),q=[{b,path:[]}],seen=new Set([key(b)]);for(let j=0;j<q.length;j++){let {b,path}=q[j];if(b.every(v=>!v.length||v.length===4&&v.every(x=>x===v[0])))return path;for(let i=0;i<6;i++){const a=b[i];if(!a.length)continue;const c=a.at(-1);for(let z=0;z<6;z++){let d=b[z];if(z===i||d.length===4||(d.length&&d.at(-1)!==c))continue;let n=0;while(n<a.length&&a[a.length-1-n]===c&&d.length+n<4)n++;if(!n)continue;let next=b.map(v=>v.slice());next[z].push(...next[i].splice(-n));const k=key(next);if(!seen.has(k)){seen.add(k);q.push({b:next,path:[...path,[i,z]]})}}}}throw Error('unsolvable')}

import {createReplayHandler} from '../../supabase/functions/arcade-verify-replay/handler.mjs';
import {createSweets} from '../../supabase/functions/_shared/arcade-sweets-engine-v1.mjs';
await actor(OLD);await one('select public.elf_arcade_finish(attempt_id,trace) from public.test_arcade_uncapped');
await db.exec(fs.readFileSync('supabase/migrations/20261227000000_elfington_matched_week_fairness.sql','utf8'));
const table=[];
const min=g=>one('select min_ms from elf_arcade_private.games where id=$1',[g]);
const wallet=a=>one("select coalesce((select balance from elf_admin_private.snowball_wallets where player_id=$1),0)",[a]);
async function fresh(g,a=A){await actor(a);return one('select public.elf_arcade_start($1,$2)',[g,randomUUID()])}
async function backdateLast(a=A){await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '10.05 seconds') where player_id=$1 and status<>'active'",[a])}

await db.exec(fs.readFileSync('supabase/migrations/20261227000010_elfington_indexed_week_fairness.sql','utf8'));
async function solvePotion(r,a,seconds=20){await actor(a);await age(r.attempt_id,seconds);const trace=optimal(r.challenge.bottles),receipt=await one('select public.elf_arcade_finish($1,$2::jsonb)',[r.attempt_id,JSON.stringify(trace)]);return {receipt,trace}}

await db.exec(fs.readFileSync('supabase/migrations/20261227000020_elfington_fixed_levels.sql','utf8'));
await db.exec(fs.readFileSync('supabase/migrations/20261227000030_elfington_retryable_native_receipts.sql','utf8'));
await actor(A);
const startFixed=async(g,l)=>{await prior(A);return one('select public.elf_arcade_start_level($1,$2,$3)',[g,randomUUID(),l])};
const finish=(r,t)=>one('select public.elf_arcade_finish($1,$2::jsonb)',[r.attempt_id,JSON.stringify(t)]);
const st=r=>one("select jsonb_build_object('status',status,'failures',failures) from elf_arcade_private.attempts where id=$1",[r.attempt_id]);
const beforeWallet=await wallet(A),p=await startFixed('christmas-potion-sort',5);
let bad=await finish(p,[[0,0]]);assert.equal(bad.status,'invalid_trace');assert.equal(bad.retryable,true);
const path=optimal(p.challenge.bottles);
let fast=await finish(p,path);assert.equal(fast.status,'too_early');assert(fast.retry_after_ms>0);assert.deepEqual(await st(p),{status:'active',failures:1});assert.equal(await wallet(A),beforeWallet);
console.log('TRACE invalid counted once; valid early result distinct and no failure increments, no payout.');
let abandoned=await one('select public.elf_arcade_abandon($1)',[p.attempt_id]);assert.equal(abandoned.status,'abandoned');assert.equal((await finish(p,path)).status,'abandoned');
const q=await startFixed('christmas-potion-sort',5);await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '2 hours',expires_at=clock_timestamp()-interval '1 second' where id=$1",[q.attempt_id]);assert.equal((await finish(q,optimal(q.challenge.bottles))).status,'expired');console.log('Abandon/expiry terminal, fresh game allowed, no rewards.');
const f=await startFixed('fourfold',5);let secret=await one('select secret from elf_arcade_private.action_state where attempt_id=$1',[f.attempt_id]);const actions=[{type:'unlock',answer:secret.tiles.find(x=>x.id===secret.sealed_id).word},...secret.groups.map(g=>({type:'group',tiles:g.tiles}))];
const action=(req,a)=>one('select public.elf_arcade_action($1,$2,$3::jsonb)',[f.attempt_id,req,JSON.stringify(a)]);
for(const a of actions.slice(0,-1)){await action(randomUUID(),a);await new Promise(r=>setTimeout(r,250))}
const finalId=randomUUID();await assert.rejects(action(finalId,actions.at(-1)),/Wait a few seconds/);assert.equal((await st(f)).status,'active');const seq=await one('select seq from elf_arcade_private.action_state where attempt_id=$1',[f.attempt_id]);assert.equal(seq,4);await new Promise(r=>setTimeout(r,12500));
const r=await action(finalId,actions.at(-1));assert.equal(r.status,'finished');assert.equal(r.result.score,35);assert.equal(r.result.tickets_awarded,3);assert.equal(await wallet(A),beforeWallet+3);const duplicate=await action(finalId,actions.at(-1));assert.equal(duplicate.result.score,35);assert.equal(await wallet(A),beforeWallet+3);console.log('FOURFOLD actual final group early rejected, no mutation, same exact request retry after 12s settles 35/3 and duplicate idempotent.');
await db.close();
