import assert from 'node:assert/strict';
import fs from 'node:fs';
import {db,one,A,actor,wallet,start as startC4,action,randomUUID} from './connect-four-ranked-db.mjs';
const migration='20270101023600_elfington_featured_friday_rotation.sql';
try{
 for(const f of fs.readdirSync('supabase/migrations').filter(f=>f>'20270101023200_elfington_connect_four_ranked.sql'&&f<migration).sort())await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
 await actor(A);await db.exec("update elf_resolution_private.config set enabled=false;update elf_arcade_private.attempts set completed_at='2026-12-31 12:00:00+00',started_at=least(started_at,'2026-12-31 11:59:00+00') where status='finished' and completed_at>='2027-01-01 00:00:00+00'");
 // Approved Dec28 Mahjong preview pin, as found in Workshop. Keep it forever.
 await db.exec("insert into elf_arcade_private.weekly(week_start,game_id) values('2026-12-28','mahjong') on conflict(week_start) do update set game_id=excluded.game_id");
 const old=await one("select public.elf_arcade_start_level('mahjong',$1,1)",[randomUUID()]);assert.equal(old.reward_policy.weekly_exclusive,true);
 const oldAttempt=await one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[old.attempt_id]);
 const oldReceipts=await one('select jsonb_agg(to_jsonb(r) order by attempt_id,kind) from elf_arcade_private.receipts r');
 const scoreFunctions=await one("select array_agg(pg_get_functiondef(p.oid) order by p.proname) from pg_proc p where p.oid in ('elf_arcade_private.uk_week(timestamptz)'::regprocedure,'elf_arcade_private.complete_ranked(elf_arcade_private.attempts,integer,jsonb,timestamptz,boolean)'::regprocedure,'public.elf_arcade_level_leaderboard(text,integer,bigint)'::regprocedure)");
 await db.exec(fs.readFileSync('supabase/migrations/'+migration,'utf8'));
 assert.deepEqual(await one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[old.attempt_id]),oldAttempt);
 assert.deepEqual(await one('select jsonb_agg(to_jsonb(r) order by attempt_id,kind) from elf_arcade_private.receipts r'),oldReceipts);
 assert.deepEqual(await one("select array_agg(pg_get_functiondef(p.oid) order by p.proname) from pg_proc p where p.oid in ('elf_arcade_private.uk_week(timestamptz)'::regprocedure,'elf_arcade_private.complete_ranked(elf_arcade_private.attempts,integer,jsonb,timestamptz,boolean)'::regprocedure,'public.elf_arcade_level_leaderboard(text,integer,bigint)'::regprocedure)"),scoreFunctions);
 const week=t=>one('select elf_arcade_private.featured_week($1::timestamptz)::text',[t]);
 const game=t=>one('select elf_arcade_private.weekly_game($1::timestamptz)',[t]);
 const times=t=>one('select elf_arcade_private.january_times_at($1::timestamptz)',[t]);
 for(const [t,w,g] of [['2026-12-31T23:59:59Z','2026-12-28','mahjong'],['2027-01-01T00:00:00Z','2027-01-01','mahjong'],['2027-01-04T00:00:00Z','2027-01-01','mahjong'],['2027-01-07T23:59:59Z','2027-01-01','mahjong'],['2027-01-08T00:00:00Z','2027-01-08','christmas-dash'],['2027-01-14T23:59:59Z','2027-01-08','christmas-dash'],['2027-01-15T00:00:00Z','2027-01-15','word-tiles']]){
  assert.equal(await week(t),w);assert.equal(await game(t),g);console.log('BOUNDARY',t,w,g);
 }
 assert.equal(await week('2027-07-01T22:59:59Z'),'2027-06-25');assert.equal(await week('2027-07-01T23:00:00Z'),'2027-07-02');
 assert.equal(await one("select elf_arcade_private.uk_week('2027-01-04 00:00:00+00')::text"),'2027-01-04');
 assert.equal(await one("select game_id from elf_arcade_private.weekly where week_start='2026-12-28'"),'mahjong');
 assert.equal(await one("select game_id from elf_arcade_private.weekly where week_start='2027-01-01'"),'mahjong');
 assert.equal(await one("select count(*)::int from elf_arcade_private.weekly where week_start in ('2027-01-08','2027-01-15')"),0);
 const cat=await one('select public.elf_arcade_catalog()');assert.equal(cat.weekly.game_id,'mahjong');assert.equal(cat.weekly.week_start,'2027-01-01');assert.equal(cat.weekly.next_rotation,'2027-01-08');assert.equal(cat.weekly.ends_at,'2027-01-08T00:00:00+00:00');assert.equal(cat.weekly.exclusive,true);
 const opening=await times('2027-01-01T00:00:00Z');assert.equal(opening.current_issue,'2027-01-01');assert.equal(opening.next_issue,'2027-01-04');assert.equal(opening.next_rotation,'2027-01-08');assert.equal(opening.issues[0].arcade.completed_games,0);
 const all=await times('2027-01-31T23:59:59Z');assert.deepEqual(all.issues.map(x=>x.date),['2027-01-01','2027-01-04','2027-01-08','2027-01-11','2027-01-15','2027-01-18','2027-01-22','2027-01-25','2027-01-29']);
 assert.deepEqual(all.issues.filter(x=>x.kind!=='midweek').map(x=>x.featured.game_id),['mahjong','christmas-dash','word-tiles','snowball-knockdown','star-battle']);
 assert.equal(all.issues[2].arcade.period_start,'2027-01-01T00:00:00+00:00');assert.equal(all.issues[2].arcade.highlights_period_start,'2027-01-04T00:00:00+00:00');assert.equal(all.issues[2].arcade.period_end,'2027-01-08T00:00:00+00:00');
 // Real verified Mahjong completion from an attempt created before migration,
 // artificially aged in this disposable database for the normal minimum.
 const original=await one("select challenge from elf_arcade_private.fixed_level_challenges where game_id='mahjong' and validator='mahjong-v1' and level=1");
 const proof=await one('select public.test_arcade_mahjong($1::jsonb)',[JSON.stringify(original)]);
 const before=await wallet(A);await db.query("update elf_arcade_private.attempts set started_at='2026-12-31 23:50:00+00',expires_at=clock_timestamp()+interval '1 hour' where id=$1",[old.attempt_id]);
 const oldReceipt=await one('select public.elf_arcade_finish($1,$2::jsonb)',[old.attempt_id,JSON.stringify(proof)]);assert.equal(oldReceipt.status,'finished');assert(oldReceipt.snowballs_awarded>0);assert.equal(oldReceipt.tickets_awarded,0);assert.equal(await wallet(A),before);
 assert.deepEqual(await one('select public.elf_arcade_finish($1,$2::jsonb)',[old.attempt_id,JSON.stringify(proof)]),oldReceipt);
 // New Friday-pin attempt also pays snowballs only.
 await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '3 hours') where player_id=$1 and status<>'active'",[A]);
 const fresh=await one("select public.elf_arcade_start_level('mahjong',$1,1)",[randomUUID()]);assert.equal(fresh.reward_policy.weekly_exclusive,true);
 await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '45 seconds',expires_at=clock_timestamp()+interval '1 hour' where id=$1",[fresh.attempt_id]);
 const freshReceipt=await one('select public.elf_arcade_finish($1,$2::jsonb)',[fresh.attempt_id,JSON.stringify(proof)]);assert.equal(freshReceipt.status,'finished');assert(freshReceipt.snowballs_awarded>0);assert.equal(freshReceipt.tickets_awarded,0);assert.equal(await wallet(A),before);
 // Put only disposable verified matches into two distinct ranked buckets, for
 // exact newspaper dates. The Friday total spans both; highlights do not.
 await db.query("update elf_arcade_private.attempts set started_at='2027-01-02 12:00:00+00',completed_at='2027-01-02 12:00:45+00',expires_at='2027-01-02 13:00:00+00' where id=$1",[old.attempt_id]);
 await db.query("update elf_arcade_private.attempts set started_at='2027-01-05 12:00:00+00',completed_at='2027-01-05 12:00:45+00',expires_at='2027-01-05 13:00:00+00' where id=$1",[fresh.attempt_id]);
 const monday=(await times('2027-01-04T00:00:00Z')).issues.at(-1);assert.equal(monday.arcade.featured_completed_games,1);assert.equal(monday.arcade.featured_highlights.length,1);
 const friday=(await times('2027-01-08T00:00:00Z')).issues.at(-1);assert.equal(friday.arcade.featured_completed_games,2);assert.equal(friday.arcade.featured_highlights.length,1);assert.equal(friday.arcade.featured_highlights[0].week_start,'2027-01-04');
 // Ordinary game remains tickets-only and cannot become featured at Monday.
 const c4=await startC4(A,1);assert.notEqual(c4.session.reward_policy.weekly_exclusive,true);let res;for(const [seq,col] of [1,2,6,4,4,1,4,4].entries())res=await action(c4,col,seq,randomUUID(),true);assert.equal(res.status,'finished');assert.equal(res.result.tickets_awarded,3);assert.equal(res.result.snowballs_awarded,0);
 assert.equal(await one("select count(*)::int from elf_arcade_private.weekly where week_start in ('2027-01-08','2027-01-15')"),0);
 console.log('PASS Friday and UK DST boundaries, no future pins, Monday ranked buckets untouched, opening Mahjong, old and new snowball-only verified receipts, ordinary tickets, Times schedule and scoped highlights, immutable historical rows');
}finally{await db.close();}
