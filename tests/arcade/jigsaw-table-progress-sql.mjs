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
const legacy=await start(A,'jigsaw');assert.equal(legacy.challenge.version,2);
await age(legacy.attempt_id,100);
const legacyTrace=legacy.challenge.tokens.map((t,i)=>[t,Math.floor(i/6),i%6,0,0]);
const legacyReceipt=await one('select public.elf_arcade_finish($1,$2::jsonb)',[legacy.attempt_id,JSON.stringify(legacyTrace)]);assert.equal(legacyReceipt.status,'finished');
const row=id=>one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[id]);
const legacyBefore=await row(legacy.attempt_id);
await db.exec(fs.readFileSync('supabase/migrations/20261227000080_elfington_jigsaw_table_progress.sql','utf8'));
assert.deepEqual(await row(legacy.attempt_id),legacyBefore);
const legacyAfter=await one('select public.elf_arcade_finish($1,$2::jsonb)',[legacy.attempt_id,JSON.stringify(legacyTrace)]);assert.deepEqual(legacyAfter,legacyReceipt);
const begin=(picture,grid,restart=false,id=randomUUID())=>one('select public.elf_jigsaw_begin($1,$2,$3,$4)',[picture,grid,id,restart]);
const list=()=>one('select public.elf_jigsaw_list()');
const save=(a,revision,placed,loose={})=>one('select public.elf_jigsaw_save($1,$2,$3,$4::jsonb,$5::jsonb)',[a.attempt_id,a.challenge.generation,revision,JSON.stringify(placed),JSON.stringify(loose)]);
const board=level=>one("select public.elf_arcade_level_leaderboard('jigsaw',25,$1)",[level]);
const wallet=a=>one("select coalesce((select balance from elf_admin_private.snowball_wallets where player_id=$1),0)",[a]);
const pieces=a=>a.challenge.tokens.map((token,i)=>[token,Math.floor(i/a.challenge.grid),i%a.challenge.grid,0,0]);
assert.equal(await one("select has_function_privilege('authenticated','public.elf_jigsaw_save(uuid,uuid,int,jsonb,jsonb)','execute')"),true);assert.equal(await one("select has_function_privilege('anon','public.elf_jigsaw_save(uuid,uuid,int,jsonb,jsonb)','execute')"),false);
assert.equal((await board(1)).rows.length,0);assert.equal((await board(1)).tie_break,null);assert.equal((await board(1)).level_count,6);
await assert.rejects(one('select public.elf_arcade_start_level($1,$2,$3)',['jigsaw',randomUUID(),1]),/Choose a Jigsaw/);
await assert.rejects(begin('puzzle-19',3),/Invalid Jigsaw/);await assert.rejects(begin('puzzle-01',9),/Invalid Jigsaw/);
const request=randomUUID(),first=await begin('puzzle-01',3,false,request);assert.equal(first.challenge.tokens.length,9);assert.equal(first.challenge.revision,0);assert.equal(first.reward_policy.perfect_points,20);assert.equal(first.reward_policy.points_basis,'native');
const tokens=pieces(first),loose={[first.challenge.tokens[8]]:[10000,0]};let balance=await wallet(A);
const p=await save(first,0,tokens.slice(0,2),loose);assert.equal(p.status,'active');assert.equal(p.revision,1);assert.equal(p.placed_count,2);assert.equal(await wallet(A),balance);
assert.deepEqual(await save(first,0,tokens.slice(0,2),loose),p);
const beforeMonthly=await list();await db.exec("insert into elf_arcade_private.jigsaw_picture_catalog(id,title) values('puzzle-19','Monthly addition')");assert.deepEqual(await list(),beforeMonthly);await assert.rejects(begin('puzzle-19',3),/Scrap/);
assert.equal((await save(first,0,tokens.slice(0,3),loose)).status,'conflict');
await assert.rejects(save(first,1,tokens.slice(0,1),loose),/cannot be removed/);
await assert.rejects(save(first,1,[...tokens.slice(0,2),tokens[0]],loose),/Invalid Jigsaw/);
await assert.rejects(save(first,1,[...tokens.slice(0,2),[tokens[2][0],2,2,0,0]],loose),/Invalid Jigsaw/);
await assert.rejects(save(first,1,tokens.slice(0,2),{[tokens[0][0]]:[1,1]}),/Invalid Jigsaw/);
await assert.rejects(save(first,1,tokens.slice(0,2),{[tokens[8][0]]:[10001,0]}),/Invalid Jigsaw/);
await assert.rejects(save(first,1,tokens.slice(0,2),{[tokens[8][0]]:[1.5,0]}),/Invalid Jigsaw/);
await assert.rejects(one('select public.elf_arcade_finish($1,$2::jsonb)',[first.attempt_id,JSON.stringify(tokens)]),/Use the Jigsaw save/);
assert.equal((await list()).saves.length,1);
await assert.rejects(begin('puzzle-02',3),/Scrap/);
const same=await begin('puzzle-01',3);assert.equal(same.attempt_id,first.attempt_id);assert.equal(same.challenge.revision,1);
await actor(B);assert.equal((await list()).saves.length,0);await assert.rejects(save(first,1,tokens,{}),/Attempt unavailable/);
await actor(A);
const secondDevice=randomUUID();await db.query("insert into auth.sessions(id,user_id,not_after) values($1,$2,now()+interval '1 day')",[secondDevice,A]);
await one("select set_config('request.jwt.claim.session_id',$1,false)",[secondDevice]);
const deviceResume=await begin('puzzle-01',3);assert.equal(deviceResume.challenge.generation,first.challenge.generation);assert.equal(deviceResume.challenge.revision,1);
// Expire reservation across calendar days; persisted token identity and progress must survive.
await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '9 days',expires_at=clock_timestamp()-interval '1 day' where id=$1",[first.attempt_id]);
const resumed=await begin('puzzle-01',3);assert.notEqual(resumed.attempt_id,first.attempt_id);assert.deepEqual(resumed.challenge.tokens,first.challenge.tokens);assert.equal(resumed.challenge.revision,1);assert.equal(resumed.challenge.generation,first.challenge.generation);assert.deepEqual(resumed.challenge.loose,loose);
const done=await save(resumed,1,tokens,{});assert.equal(done.status,'finished');assert.equal(done.result.score,20);assert.equal(done.result.tickets_awarded,2);assert.equal(done.result.game_stat,undefined);assert.equal(done.result.personal_best,20);assert.equal(await wallet(A),balance+2);assert.equal((await list()).saves.length,0);
assert.deepEqual((await save(resumed,1,tokens,{})).result,done.result);assert.equal(await wallet(A),balance+2);
assert.deepEqual(await row(legacy.attempt_id),legacyBefore);assert.equal((await board(1)).personal_best,20);assert.equal((await board(1)).tie_break,null);
const next=await begin('puzzle-02',3),partial=await save(next,0,pieces(next).slice(0,1));assert.equal(partial.placed_count,1);
await assert.rejects(begin('puzzle-03',4),/Scrap/);
const replacement=await begin('puzzle-03',4,true);assert.notEqual(replacement.challenge.generation,next.challenge.generation);assert.equal(replacement.challenge.revision,0);assert.equal((await list()).saves.length,1);await assert.rejects(save(next,1,pieces(next)),/replaced/);
await save(replacement,0,pieces(replacement));assert.equal((await list()).saves.length,0);
for(const grid of [3,4,5,6,7,8]){
 const x=await begin('puzzle-18',grid);const before=await wallet(A);const result=await save(x,0,pieces(x));
 assert.equal(result.result.score,10*Math.floor(grid*grid/4));assert.equal(result.result.tickets_awarded,Math.floor(grid*grid/4));assert.equal(await wallet(A),before+Math.floor(grid*grid/4));
}
const monthly=await begin('puzzle-19',3);const monthlyBalance=await wallet(A);assert.equal((await save(monthly,0,pieces(monthly))).result.tickets_awarded,2);assert.equal(await wallet(A),monthlyBalance+2);
assert.equal((await board(4)).rows.length,1);assert.equal((await board(4)).rows[0].score,90);
console.log('PASS Jigsaw table v3: one unfinished puzzle, owner-only durable generation, bounded snap/loose proof, revisions, restart, cross-day expiry/resume, full completion only, 3x3..8x8 fixed tickets, idempotent receipt, no time tie, historical receipt unchanged.');
await db.close();
