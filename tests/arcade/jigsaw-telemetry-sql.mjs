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

await db.exec(fs.readFileSync('supabase/migrations/20261227000080_elfington_jigsaw_table_progress.sql','utf8'));
const begin=(picture,grid,restart=false,id=randomUUID())=>one('select public.elf_jigsaw_begin($1,$2,$3,$4)',[picture,grid,id,restart]);
const save=(a,rev,pl,lo={})=>one('select public.elf_jigsaw_save($1,$2,$3,$4::jsonb,$5::jsonb)',[a.attempt_id,a.challenge.generation,rev,JSON.stringify(pl),JSON.stringify(lo)]);
const timed=(a,rev,pl,delta,id=randomUUID(),lo={})=>one('select public.elf_jigsaw_save_timed($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7)',[a.attempt_id,a.challenge.generation,rev,JSON.stringify(pl),JSON.stringify(lo),delta,id]);
const pieces=a=>a.challenge.tokens.map((t,i)=>[t,Math.floor(i/a.challenge.grid),i%a.challenge.grid,0,0]);
const wallet=a=>one("select coalesce((select balance from elf_admin_private.snowball_wallets where player_id=$1),0)",[a]);
const samples=()=>one('select count(*) from elf_arcade_private.jigsaw_telemetry_samples');
const acks=()=>one('select count(*) from elf_arcade_private.jigsaw_telemetry_acks');
const progress=g=>one('select to_jsonb(p) from elf_arcade_private.jigsaw_table_progress p where generation=$1',[g]);
await actor(A);
const existing=await begin('puzzle-01',3),existingPartial=await save(existing,0,pieces(existing).slice(0,1));
assert.equal(existingPartial.revision,1);
await db.exec(fs.readFileSync('supabase/migrations/20261227000090_elfington_jigsaw_telemetry.sql','utf8'));
assert.equal(await one("select elf_arcade_private.jigsaw_telemetry_enabled('2026-12-31T23:59:59Z')"),false);assert.equal(await one("select elf_arcade_private.jigsaw_telemetry_enabled('2027-01-01T00:00:00Z')"),true);
assert.equal(await one("select has_function_privilege('authenticated','public.elf_jigsaw_save_timed(uuid,uuid,int,jsonb,jsonb,int,uuid)','execute')"),true);
assert.equal(await one("select has_function_privilege('anon','public.elf_jigsaw_save_timed(uuid,uuid,int,jsonb,jsonb,int,uuid)','execute')"),false);
assert.equal(await one("select has_function_privilege('authenticated','elf_arcade_private.jigsaw_duration_summary()','execute')"),false);
assert.equal(await one("select has_table_privilege('authenticated','elf_arcade_private.jigsaw_telemetry_samples','select')"),false);
// Existing generations never give partial timing samples, even if finished after upgrade.
let balance=await wallet(A),r=await timed(existing,1,pieces(existing),5000);
assert.equal(r.status,'finished');assert.equal(r.telemetry_enabled,false);assert.equal(r.active_ms_accepted,0);assert.equal(r.result.tickets_awarded,2);assert.equal(await wallet(A),balance+2);assert.equal(Number(await samples()),0);
const before=await begin('puzzle-02',3);await age(before.attempt_id,40);r=await timed(before,0,pieces(before),20000);
assert.equal(r.telemetry_enabled,false);assert.equal(r.result.score,20);assert.equal(Number(await samples()),0);
// Simulate first post-launch generation only inside local fixture. Production
// activation function remains the exact UTC date asserted above.
await db.exec("create or replace function elf_arcade_private.jigsaw_telemetry_enabled(ts timestamptz) returns boolean language sql immutable set search_path='' as $$ select true $$");
let x=await begin('puzzle-03',3),t=pieces(x);await age(x.attempt_id,40);
const id1=randomUUID(),id2=randomUUID(),id3=randomUUID(),finalId=randomUUID();
r=await timed(x,0,t.slice(0,1),10000,id1);assert.equal(r.revision,1);assert.equal(r.active_ms,10000);assert.equal(r.active_ms_accepted,10000);assert.equal(r.save_id_acknowledged,true);assert.equal(r.telemetry_enabled,true);assert.equal(Number(await samples()),0);
let same=await timed(x,0,t.slice(0,1),10000,id1);assert.deepEqual(same,r);
r=await timed(x,1,t.slice(0,1),5000,id2);assert.equal(r.revision,2);assert.equal(r.active_ms,15000);assert.equal(r.placed_count,1);
r=await timed(x,0,t.slice(0,1),10000,id1);assert.equal(r.active_ms_accepted,10000);assert.equal(r.active_ms,15000);
r=await timed(x,1,t.slice(0,2),3000,id3);assert.equal(r.status,'conflict');assert.equal(r.active_ms_accepted,0);assert.equal(r.save_id_acknowledged,false);assert.equal(r.active_ms,15000);
r=await timed(x,2,t.slice(0,2),3000,id3);assert.equal(r.revision,3);assert.equal(r.active_ms,18000);assert.equal(r.active_ms_accepted,3000);
assert.equal(Number(await acks()),3);
await actor(B);await assert.rejects(timed(x,3,t,1000),/Attempt unavailable/);await actor(A);
await assert.rejects(timed(x,3,t,-1),/Invalid Jigsaw telemetry/);
await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '9 days',expires_at=clock_timestamp()-interval '1 day' where id=$1",[x.attempt_id]);
const renewed=await begin('puzzle-03',3);assert.notEqual(renewed.attempt_id,x.attempt_id);assert.equal(renewed.challenge.generation,x.challenge.generation);
await age(renewed.attempt_id,10);r=await timed(renewed,2,t.slice(0,2),3000,id3);assert.equal(r.active_ms,18000);assert.equal(r.active_ms_accepted,3000);assert.equal(r.save_id_acknowledged,true);assert.equal(r.revision,3);
balance=await wallet(A);r=await timed(renewed,3,t,2000,finalId);assert.equal(r.status,'finished');assert.equal(r.active_ms,20000);assert.equal(r.active_ms_accepted,2000);assert.equal(r.result.tickets_awarded,2);assert.equal(await wallet(A),balance+2);assert.equal(Number(await samples()),1);assert.equal(Number(await acks()),0);
assert.deepEqual(await timed(renewed,3,t,2000,finalId),r);assert.equal(Number(await samples()),1);assert.equal(await wallet(A),balance+2);
// Invalid duration must disable only the sample, not payout.
x=await begin('puzzle-04',3);await age(x.attempt_id,1);balance=await wallet(A);
r=await timed(x,0,pieces(x),2147483647);assert.equal(r.status,'finished');assert.equal(r.telemetry_enabled,false);assert.equal(r.active_ms,0);assert.equal(r.active_ms_accepted,0);assert.equal(r.result.tickets_awarded,2);assert.equal(await wallet(A),balance+2);assert.equal(Number(await samples()),1);
// Closed pause time cannot appear in a sample; active help pause prevents saves.
x=await begin('puzzle-05',3);await age(x.attempt_id,30);let pauseId=randomUUID();
await one('select public.elf_arcade_pause($1,$2)',[x.attempt_id,pauseId]);
await assert.rejects(timed(x,0,pieces(x),1000),/Resume before saving/);
await db.query("update elf_arcade_private.attempt_pauses set started_at=clock_timestamp()-interval '25 seconds' where attempt_id=$1",[x.attempt_id]);
await one('select public.elf_arcade_unpause($1,$2)',[x.attempt_id,pauseId]);
r=await timed(x,0,pieces(x),15000);assert.equal(r.telemetry_enabled,false);assert.equal(r.result.tickets_awarded,2);assert.equal(Number(await samples()),1);
// Untimed fallback keeps rewards, but invalidates the generation's full sample.
x=await begin('puzzle-06',3);await age(x.attempt_id,40);t=pieces(x);r=await timed(x,0,t.slice(0,1),10000);assert.equal(r.active_ms,10000);
r=await save(x,1,t.slice(0,2));assert.equal(r.revision,2);assert.equal(r.active_ms,undefined);
r=await timed(x,2,t,10000);assert.equal(r.telemetry_enabled,false);assert.equal(r.result.tickets_awarded,2);assert.equal(Number(await samples()),1);
// Scrapped unfinished save drops ACKs and never becomes a sample.
x=await begin('puzzle-07',3);await age(x.attempt_id,40);r=await timed(x,0,pieces(x).slice(0,1),10000);assert.equal(Number(await acks()),1);
let replacement=await begin('puzzle-08',3,true);assert.equal(Number(await acks()),0);await age(replacement.attempt_id,60);
r=await timed(replacement,0,pieces(replacement),40000);assert.equal(r.active_ms,40000);assert.equal(Number(await samples()),2);
// Summary excludes prelaunch completion timestamps; move the isolated sample
// records to the simulated post-launch date to test aggregate calculation.
assert.equal((await db.query('select * from elf_arcade_private.jigsaw_duration_summary()')).rows.length,0);
await db.exec("update elf_arcade_private.jigsaw_telemetry_samples set completed_at='2027-01-02T00:00:00Z'");
const aggregate=(await db.query('select * from elf_arcade_private.jigsaw_duration_summary()')).rows;
assert.deepEqual(aggregate.map(x=>({piece_count:x.piece_count,completed_samples:Number(x.completed_samples),median_active_ms:Number(x.median_active_ms)})),[{piece_count:9,completed_samples:2,median_active_ms:30000}]);
console.log('PASS Jigsaw telemetry: approved UTC activation, old/untimed/prelaunch exclusion, save IDs and conflicts idempotent, cumulative active time across renewals, pause and impossible delta excluded without reward loss, no partial/scrap samples, aggregate median/count only, no player access.');
await db.close();
