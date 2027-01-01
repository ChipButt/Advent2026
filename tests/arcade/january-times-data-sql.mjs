import {db,one,actor,A,B,start,wallet} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
const rows=async(q,a=[]) => (await db.query(q,a)).rows;
try{
 for(const f of fs.readdirSync('supabase/migrations').filter(f=>f>='20261231011030'&&f<'20261231194000').sort())await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
 // Other gameplay fixture imports finish at the real clock; keep those
 // unrelated historical synthetic matches before the newspaper reporting window.
 await db.exec("update elf_arcade_private.attempts set completed_at='2026-12-31 12:00:00+00',started_at=least(started_at,'2026-12-31 11:59:00+00') where status='finished' and completed_at>='2027-01-01 00:00:00+00'");
 const before=await one('select jsonb_agg(to_jsonb(r) order by id) from elf_arcade_private.attempts r');
 const oldReceipts=await one('select jsonb_agg(to_jsonb(r) order by attempt_id,kind) from elf_arcade_private.receipts r');
 await db.exec(fs.readFileSync('supabase/migrations/20261231194000_elfington_january_times_data.sql','utf8'));
 const call=t=>one('select elf_arcade_private.january_times_at($1::timestamptz)',[t]);
 await actor(A);await db.exec("update elf_arcade_private.gate set workshop_preview=false;update elf_admin_private.elfington_currency_gate set workshop_preview=false;");
 // january_times_at accepts a simulated issue time, while is_open() reads the
 // real database clock. Emulate only the pre-opening gate for historical
 // assertions so this regression also works after 1 January.
 const realGate=await one("select pg_get_functiondef('elf_arcade_private.is_open()'::regprocedure)");
 await db.exec("create or replace function elf_arcade_private.is_open() returns boolean language sql stable security definer set search_path='' as $$ select coalesce((select workshop_preview from elf_arcade_private.gate where singleton),false) and coalesce((select workshop_preview from elf_admin_private.elfington_currency_gate where singleton),false) $$");
 const off=await call('2026-12-31T23:59:59Z');assert.equal(off.enabled,false);assert.equal(off.issues.length,0);
 await db.exec("update elf_arcade_private.gate set workshop_preview=true;update elf_admin_private.elfington_currency_gate set workshop_preview=true;");
 const preview=await call('2026-12-31T23:59:59Z');assert.equal(preview.preview,true);assert.equal(preview.current_issue,'2027-01-01');assert.equal(preview.issues.length,1);assert.equal(preview.issues[0].arcade.completed_games,0);assert.equal(preview.issues[0].featured.game_id,'mahjong');
 await db.exec(realGate);
 const open=await call('2027-01-01T00:00:00Z');assert.equal(open.preview,false);assert.equal(open.current_issue,'2027-01-01');assert.equal(open.next_issue,'2027-01-04');
 const pinsBefore=await one('select jsonb_agg(to_jsonb(w) order by week_start) from elf_arcade_private.weekly w');
 const all=await call('2027-01-31T23:59:59Z');assert.equal(all.issues.length,9);assert.deepEqual(all.issues.filter(x=>x.kind!=='midweek').map(x=>x.featured.game_id),['mahjong','christmas-dash','word-tiles','snowball-knockdown','star-battle']);assert.equal(all.next_issue,null);
 assert.deepEqual(await one('select jsonb_agg(to_jsonb(w) order by week_start) from elf_arcade_private.weekly w'),pinsBefore,'news did not pin or alter rotation');
 assert.deepEqual(await one('select jsonb_agg(to_jsonb(r) order by id) from elf_arcade_private.attempts r'),before,'news did not rewrite scores');
 assert.deepEqual(await one('select jsonb_agg(to_jsonb(r) order by attempt_id,kind) from elf_arcade_private.receipts r'),oldReceipts);
 // Complete a genuine ranked Mahjong level through the current public verifier,
 // then place only the isolated fixture's timestamps into the Jan1–3 period.
 await actor(A);const game=await one("select public.elf_arcade_start_level('mahjong',$1,1)",[randomUUID()]);
 const original=await one("select challenge from elf_arcade_private.fixed_level_challenges where game_id='mahjong' and validator='mahjong-v1' and level=1");const proof=await one('select public.test_arcade_mahjong($1::jsonb)',[JSON.stringify(original)]);
 await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '45 seconds',expires_at=clock_timestamp()+interval '1 hour' where id=$1",[game.attempt_id]);
 const receipt=await one('select public.elf_arcade_finish($1,$2::jsonb)',[game.attempt_id,JSON.stringify(proof)]);assert.equal(receipt.status,'finished');
 const publicBoard=await one("select public.elf_arcade_level_leaderboard('mahjong',3,1)");const expected=publicBoard.rows.find(x=>x.player_id===A);assert.ok(expected);
 await db.query("update elf_arcade_private.attempts set started_at='2027-01-02 12:00:00+00',completed_at='2027-01-02 12:00:45+00',expires_at='2027-01-02 13:00:00+00' where id=$1",[game.attempt_id]);
 const gameHistory=await one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[game.attempt_id]);const actualNews=(await call('2027-01-04T00:00:00Z')).issues.at(-1);
 assert.equal(actualNews.arcade.completed_games,1);assert.equal(actualNews.arcade.featured_highlights.length,1);const headline=actualNews.arcade.featured_highlights[0];assert.equal(headline.name,expected.name);assert.equal(headline.score,expected.score);assert.equal(headline.game_label,'Mahjong Solitaire');assert.equal(headline.level,1);assert.ok(!('player_id' in headline));assert.deepEqual(await one('select to_jsonb(r) from elf_arcade_private.attempts r where id=$1',[game.attempt_id]),gameHistory);
 // Actual finished session fixture rows, three active actors; no identifying fields returned.
 const people=(await rows("select id from public.profiles where elf_admin_private.moderation_state(id)->>'status'='active' order by id limit 3")).map(x=>x.id);assert.equal(people.length,3);
 for(const a of people)await db.query("insert into elf_resolution_private.wellness_sessions(player_id,season,kind,activity,uk_day,started_at,checked_at,status) values($1,'2027-01','gym','run','2027-01-02','2027-01-02 12:00:00+00','2027-01-02 12:10:00+00','complete')",[a]);
 // Private low-count activity category is withheld, even by subtraction from total.
 await db.query("insert into elf_resolution_private.wellness_sessions(player_id,season,kind,activity,uk_day,started_at,checked_at,status) values($1,'2027-01','sauna','relax','2027-01-02','2027-01-02 13:00:00+00','2027-01-02 13:10:00+00','complete')",[A]);
 const m=await call('2027-01-04T00:00:00Z');const week=m.issues.at(-1);assert.equal(week.arcade.period_start,'2027-01-01T00:00:00+00:00');assert.equal(week.wellness.completed_sessions,4);assert.equal(week.wellness.participants,3);assert.equal(week.wellness.gym,null);assert.equal(week.wellness.sauna,null);assert.equal(week.wellness.suppressed,true);
 assert.deepEqual(week,(await call('2027-01-06T12:00:00Z')).issues.at(-1));
 let serialized=JSON.stringify(m);for(const a of people)assert.ok(!serialized.includes(a));
 await db.exec('set role anon');await assert.rejects(one('select public.elf_january_times()'),/permission denied/);await db.exec('reset role');
 await db.exec('set role authenticated');await assert.rejects(one("select elf_arcade_private.january_times_at('2027-01-31')"),/permission denied/);const publicResult=await one('select public.elf_january_times()');assert.equal(publicResult.enabled,true);await db.exec('reset role');
 console.log('PASS calendar, live/isolated preview gates, exact rotation and no pin writes, stable cutoff, actual verified Mahjong public name/score, privacy suppression, private access denied, score/receipt immutability');
}finally{await db.close()}
