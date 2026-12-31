import {db,one,A,B} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
try{
 for(const f of ['20261231011030_elfington_resolution_social_evidence_disabled.sql','20261231011040_elfington_resolution_specific_exercise_disabled.sql','20261231011050_elfington_hydration_resolution_disabled.sql','20261231011060_elfington_resolution_window_policy_disabled.sql','20261231011070_elfington_resolution_daily_policy_disabled.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
 assert.equal(await one("select enabled from elf_resolution_private.config"),false);
 assert.equal(await one("select count(*)::int from elf_resolution_private.catalog where eligible or threshold is not null"),0);
 const selected=['visit-players','give-gift','gym-workout','sauna-relax','hydration-water'];
 await db.exec("update elf_resolution_private.config set starts_at='2027-01-01',ends_at='2027-12-01',enabled=true,tier_bps=array[10000,20000,30000,40000,50000,100000],streak_step_bps=0,streak_cap_bps=100000,window_seconds=3600");
 await db.query("update elf_resolution_private.catalog set eligible=true,ready=true,threshold=1 where key=any($1::text[])",[selected]);
 await db.query("insert into elf_resolution_private.selections values($1,'2027-01','2027-01-01',$2::text[])",[A,selected]);
 const record=(k,a,target,t)=>one("select elf_resolution_private.record_at($1,$2,$3,$4,$5,$6::timestamptz)",[A,k,randomUUID(),a,target,t]);
 const mult=t=>one("select elf_resolution_private.multiplier($1,'2027-01',$2::timestamptz)",[A,t]);
 const expiry=async(key,date)=>one("select expires_at::text from elf_resolution_private.completions where player_id=$1 and key=$2 and uk_day=$3::date",[A,key,date]);
 const state=t=>one("select elf_resolution_private.state_for($1,$2::timestamptz)",[A,t]);
 await record('visit','visit',B,'2027-01-04T22:30:00Z');const fixed=await expiry('visit-players','2027-01-04');
 await db.exec("update elf_resolution_private.config set window_mode='uk-midnight'");
 assert.equal(await expiry('visit-players','2027-01-04'),fixed,'prior fixed receipt unchanged');
 for(const [n,[k,a,target]] of [['visit','visit',B],['gift','sent',B],['gym','run',null],['sauna','relax',null],['hydration','water',null]].entries()){
  const t='2027-01-05T23:59:5'+n+'Z';await record(k,a,target,t);assert.equal(await mult(t),[20000,30000,40000,50000,100000][n]);
 }
 assert.equal(await mult('2027-01-05T23:59:59.999Z'),100000);
 assert.equal(await mult('2027-01-06T00:00:00Z'),10000,'every boost expires at UK midnight');
 assert.equal(await one("select count(*)::int from elf_resolution_private.completions where uk_day='2027-01-05' and expires_at='2027-01-06T00:00:00Z'"),5);
 const before=await expiry('visit-players','2027-01-05');await record('visit','visit',B,'2027-01-05T23:59:59Z');assert.equal(await expiry('visit-players','2027-01-05'),before,'same-day repeated task cannot extend window');
 await record('visit','visit',B,'2027-01-06T00:00:00Z');assert.equal(await mult('2027-01-06T00:00:00Z'),20000,'next-day qualification immediate, no streak escalation');assert.equal((await state('2027-01-06T00:00:00Z')).window_mode,'uk-midnight');
 // Spring forward is 23 hours, autumn back is 25: expiry must be UK midnight,
 // not UTC date or a fixed 24-hour duration.
 await record('visit','visit',B,'2027-03-28T00:00:00Z');
 assert.equal(await one("select extract(epoch from expires_at-completed_at)::int from elf_resolution_private.completions where key='visit-players' and uk_day='2027-03-28'"),82800);
 assert.equal(await mult('2027-03-28T22:59:59Z'),20000);assert.equal(await mult('2027-03-28T23:00:00Z'),10000);
 await record('visit','visit',B,'2027-10-30T23:00:00Z');
 assert.equal(await one("select extract(epoch from expires_at-completed_at)::int from elf_resolution_private.completions where key='visit-players' and uk_day='2027-10-31'"),90000);
 assert.equal(await mult('2027-10-31T23:59:59Z'),20000);assert.equal(await mult('2027-11-01T00:00:00Z'),10000);
 await db.exec("update elf_resolution_private.config set window_mode='fixed',window_seconds=7200");
 assert.equal(await expiry('visit-players','2027-01-05'),before);
 await record('visit','visit',B,'2027-11-02T12:00:00Z');assert.equal(await mult('2027-11-02T13:59:59Z'),20000);assert.equal(await mult('2027-11-02T14:00:00Z'),10000);
 console.log('PASS fixed-to-daily configurable expiry, approved tiers and daily midnight reset, last-second completion, no same-day repeat or streak boost, next-day immediate eligibility, 23h/25h UK DST, immutable previous receipts');
}finally{await db.close();}
