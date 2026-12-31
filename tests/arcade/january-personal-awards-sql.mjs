import {db,one,A,B,start,actor} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const migration=f=>fs.readFileSync('supabase/migrations/'+f,'utf8');
try {
 for(const f of ['20261231011030_elfington_resolution_social_evidence_disabled.sql','20261231011040_elfington_resolution_specific_exercise_disabled.sql','20261231011050_elfington_hydration_resolution_disabled.sql','20261231011060_elfington_resolution_window_policy_disabled.sql','20261231011070_elfington_resolution_daily_policy_disabled.sql','20261231011080_elfington_january_approved_activation.sql'])await db.exec(migration(f));
 // Existing public sync and actual V7 award function, with the legacy metrics
 // stubbed (the independent historic awards regression covers their producers).
 await db.exec(`create table public.event_standings(player_id uuid,day integer,position integer);
 create table elf_admin_private.winter_placements(player_id uuid,day int,best_position int,primary key(player_id,day));
 create table elf_admin_private.winter_earned(player_id uuid,collection text,milestone int,earned_at timestamptz default now(),shown_at timestamptz,primary key(player_id,collection,milestone));
 create function elf_admin_private.winter_metrics(a uuid) returns jsonb language sql as $$select '{}'::jsonb$$;
 create or replace function elf_village_private.award_metrics(a uuid) returns jsonb language sql as $$select '{"firsts":[]}'::jsonb$$;`);
 const original=fs.readFileSync('supabase/workshop-release/dec15-v7-awards.sql','utf8');
 // Change mock signature prior to installing the exact production-style code.
 await db.exec(original.slice(original.indexOf('CREATE OR REPLACE FUNCTION elf_admin_private.winter_awards(a uuid)')));
 await db.query("insert into elf_admin_private.winter_earned values($1,'events',5,'2026-12-20','2026-12-21')",[A]);
 await db.query("insert into elf_admin_private.winter_featured values($1,'events',5)",[A]);
 const old=await one("select to_jsonb(e) from elf_admin_private.winter_earned e where player_id=$1",[A]);
 await db.exec(migration('20261231195000_elfington_january_personal_awards.sql'));
 assert.deepEqual(await one("select to_jsonb(e) from elf_admin_private.winter_earned e where player_id=$1",[A]),old);
 assert.equal(await one("select has_function_privilege('authenticated','elf_admin_private.elfington_award_metrics(uuid)','EXECUTE')"),false);
 const at='2027-01-05T00:00:00Z';
 await db.exec("update elf_resolution_private.config set starts_at='2026-12-30',ends_at='2027-02-01'");
 await actor(A);
 await one("select public.elf_resolutions_choose($1::text[])",[['give-gift','gym-workout','gym-stamina','sauna-relax','hydration-water']]);
 for(const [k,a,target] of [['gift','sent',B],['gym','run',null],['gym','jump',null],['sauna','relax',null]])await one("select elf_resolution_private.record_at($1,$2,$3,$4,$5,$6::timestamptz)",[A,k,randomUUID(),a,target,at]);
 let m=await one("select elf_admin_private.elfington_award_metrics($1)",[A]);assert.equal(m.resolutions,0);
 await one("select elf_resolution_private.record_at($1,'hydration',$2,'water',null,$3::timestamptz)",[A,randomUUID(),at]);
 m=await one("select elf_admin_private.elfington_award_metrics($1)",[A]);assert.equal(m.resolutions,1);
 // Completed-session evidence vs active/closed non-achievements.
 await db.query("insert into elf_resolution_private.wellness_sessions(player_id,season,kind,activity,uk_day,started_at,checked_at,status) values($1,'2027-01','sauna','relax','2027-01-05',$2,$2,'closed')",[A,at]);
 assert.equal((await one("select elf_admin_private.elfington_award_metrics($1)",[A])).wellness,0);
 const session=await one("select elf_resolution_private.wellness_start_at($1,'relax','2027-01-06T00:00:00Z')",[A]);
 assert.ok(session.session_id,JSON.stringify(session));
 for(let t=5000;t<=60000;t+=5000){const done=await one("select elf_resolution_private.wellness_step_at($1,$2,$3,array[]::int[],$4,$5::timestamptz)",[A,session.session_id,t/5000,t===60000?"finish":"tick",new Date(Date.parse("2027-01-06T00:00:00Z")+t).toISOString()]);assert.equal(done.accepted,true,JSON.stringify(done));assert.equal(done.complete,t===60000,JSON.stringify(done));}
 let g=await start(A,'workshop-watch');
 await one("select to_jsonb(elf_arcade_private.complete_ranked(r,2000,'{\"reward_ticks\":100,\"terminal\":\"lost\"}'::jsonb,$2::timestamptz,true)) from elf_arcade_private.attempts r where id=$1",[g.attempt_id,at]);
 const fresh=await one("select public.elf_winter_sync()");
 for(const c of ['resolutions','wellness','arcade'])assert.equal(fresh.earned.filter(e=>e.collection===c&&e.milestone===1).length,1,c);
 assert.equal(fresh.earned.filter(e=>['resolutions','wellness','arcade'].includes(e.collection)).length,3);
 assert.deepEqual(await one("select to_jsonb(e) from elf_admin_private.winter_earned e where player_id=$1 and collection='events'",[A]),old);
 assert.deepEqual(fresh.featured,{collection:'events',milestone:5});
 const repeat=await one("select public.elf_winter_sync()");assert.deepEqual(repeat.earned,fresh.earned);
 await actor(B);const other=await one("select public.elf_winter_sync()");assert.equal(other.earned.filter(e=>['resolutions','wellness','arcade'].includes(e.collection)).length,0);
 console.log('PASS: public winter sync awards real server-proven daily resolutions, completed wellness and ranked arcade, preserves old earned/shown and featured, idempotent, private and owner scoped.');
}finally{await db.close()}
