import {db,one,A,B,actor,start} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
const migration=f=>fs.readFileSync('supabase/migrations/'+f,'utf8');
try{
 for(const f of ['20261231011030_elfington_resolution_social_evidence_disabled.sql','20261231011040_elfington_resolution_specific_exercise_disabled.sql','20261231011050_elfington_hydration_resolution_disabled.sql','20261231011060_elfington_resolution_window_policy_disabled.sql','20261231011070_elfington_resolution_daily_policy_disabled.sql','20261231011080_elfington_january_approved_activation.sql','20261231011090_elfington_resolution_care_progress_detail.sql'])await db.exec(migration(f));
 // Same strict production gate with synthetic auth/session tables.
 await db.exec(`alter table auth.users add banned_until timestamptz,add email_confirmed_at timestamptz;
 update auth.users set email_confirmed_at=now();
 create table elf_admin_private.administrators(player_id uuid primary key);
 create function elf_admin_private.require_admin() returns uuid language plpgsql stable security definer set search_path='' as $$
 declare v_user uuid:=auth.uid(); v_session text:=auth.jwt()->>'session_id';
 begin if v_user is null or v_session is null or not exists(select 1 from elf_admin_private.administrators a join auth.users u on u.id=a.player_id join auth.sessions s on s.user_id=a.player_id where a.player_id=v_user and s.id::text=v_session and (s.not_after is null or s.not_after>now()) and (u.banned_until is null or u.banned_until<=now()) and u.email_confirmed_at is not null) then raise exception 'Administrator access required' using errcode='42501';end if;return v_user;end $$;
 revoke all on function elf_admin_private.require_admin() from public,anon,authenticated,service_role;`);
 await db.query('insert into elf_admin_private.administrators values($1)',[A]);
 await db.exec(migration('20270101090430_elfington_admin_january_resolutions.sql'));
 const methods=['elf_admin_private.hq_january_resolutions(uuid)','public.elf_admin_hq_january_resolutions(uuid)'];for(const f of methods){for(const role of ['anon','service_role'])assert.equal(await one('select has_function_privilege($1,$2,\'EXECUTE\')',[role,f]),false);assert.equal(await one('select has_function_privilege(\'authenticated\',$1,\'EXECUTE\')',[f]),true);}
 const call=id=>one('select public.elf_admin_hq_january_resolutions($1)',[id]);
 await actor(B);await db.exec('set role authenticated');await assert.rejects(call(A),/Administrator access required/);await assert.rejects(call(B),/Administrator access required/);await db.exec('reset role');
 await actor(A);await db.exec('set role authenticated');const empty=await call(B);assert.equal(empty.chosen_at,null);assert.deepEqual(empty.choices,[]);assert.deepEqual(empty.history,[]);assert.equal(empty.multiplier_bps,10000);await db.exec('reset role');
 // The test intentionally uses January's current day while the feature is active.
 const now=new Date(),today=now.toISOString().slice(0,10);assert.equal(today.slice(0,7),'2027-01','Run with a January fixture calendar');
 await actor(B);await one('select public.elf_resolutions_choose($1::text[])',[['give-gift','visit-players','gym-workout','sauna-relax','own-companion-care']]);
 const target='00000000-0000-0000-0000-000000000003';
 for(const [i,[k,a,t]] of [['gift','sent',A],['visit','visit',A],['own-care','pet',target],['gym','run',null]].entries())await one('select elf_resolution_private.record_at($1,$2,$3,$4,$5,clock_timestamp())',[B,k,randomUUID(),a,t]);
 // Actual settlement applies multiplier receipt; no fabricated total.
 for(const {id} of (await db.query("select id from elf_arcade_private.attempts where player_id=$1 and status='active'",[B])).rows)await one('select public.elf_arcade_abandon($1)',[id]);let g=await start(B,'workshop-watch');await db.query("update elf_arcade_private.attempts set reward_kind='ticket',weekly_exclusive=false where id=$1",[g.attempt_id]);await one("select to_jsonb(elf_arcade_private.complete_ranked(r,2000,'{\"reward_ticks\":100,\"terminal\":\"lost\"}'::jsonb,clock_timestamp(),true)) from elf_arcade_private.attempts r where id=$1",[g.attempt_id]);
 let server=await one('select public.elf_resolutions_state()');const snapshots=await one('select jsonb_build_array((select count(*) from elf_resolution_private.evidence),(select count(*) from elf_resolution_private.completions),(select count(*) from elf_resolution_private.ticket_receipts))');
 await actor(A);await db.exec('set role authenticated');const actual=await call(B);assert.equal(actual.choices.length,5);assert.deepEqual(actual.progress,server.progress);assert.equal(actual.active_count,server.active_count);assert.equal(actual.multiplier_bps,server.multiplier_bps);assert.equal(actual.progress.find(x=>x.key==='own-companion-care').actions_completed[0],'pet');assert.equal(actual.progress.find(x=>x.key==='visit-players').progress,1);assert.equal(actual.history[0].date,today);assert.equal(actual.history[0].completed_count,2);assert.equal(actual.totals.completions,2);assert.equal(actual.totals.bonus_tickets,20);assert.equal(actual.history[0].bonus_tickets,20);assert.equal(JSON.stringify(actual).includes(target),false);assert.deepEqual((await call(A)).choices,[]);if(process.env.ADMIN_FIXTURE_OUT)fs.writeFileSync(process.env.ADMIN_FIXTURE_OUT,JSON.stringify({actual,empty}));await db.exec('reset role');
 assert.deepEqual(await one('select jsonb_build_array((select count(*) from elf_resolution_private.evidence),(select count(*) from elf_resolution_private.completions),(select count(*) from elf_resolution_private.ticket_receipts))'),snapshots);
 await db.query("update auth.sessions set not_after=now()-interval '1 second' where user_id=$1",[A]);await db.exec('set role authenticated');await assert.rejects(call(B),/Administrator access required/);await db.exec('reset role');
 console.log('PASS: real January state, selected-only progress, verified completions and bonus receipts, no private evidence IDs, read-only, no selection, cross-player and expired-session denials, grant scope.');
}finally{await db.close()}
