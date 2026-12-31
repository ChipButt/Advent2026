import {db,one,A} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
try{
 for(const f of ['20261231011030_elfington_resolution_social_evidence_disabled.sql','20261231011040_elfington_resolution_specific_exercise_disabled.sql','20261231011050_elfington_hydration_resolution_disabled.sql','20261231011060_elfington_resolution_window_policy_disabled.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
 assert.equal(await one("select enabled from elf_resolution_private.config"),false);
 const selected=['visit-players','give-gift','gym-workout','sauna-relax','hydration-water'];
 await db.exec("update elf_resolution_private.config set starts_at='2027-01-01',ends_at='2027-02-01',enabled=true,tier_bps=array[10000,20000,30000,40000,50000,100000],streak_step_bps=0,streak_cap_bps=100000,window_seconds=3600");
 await db.query("update elf_resolution_private.catalog set eligible=true,ready=true,threshold=1 where key=any($1::text[])",[selected]);
 await db.query("insert into elf_resolution_private.selections values($1,'2027-01','2027-01-01',$2::text[])",[A,selected]);
 const base=Date.parse('2027-01-05T12:00:00Z');const ts=ms=>new Date(base+ms).toISOString();
 const mult=t=>one("select elf_resolution_private.multiplier($1,'2027-01',$2::timestamptz)",[A,ts(t)]);
 const record=(k,a,target,t)=>one("select elf_resolution_private.record_at($1,$2,$3,$4,$5,$6::timestamptz)",[A,k,randomUUID(),a,target,ts(t)]);
 const B='00000000-0000-0000-0000-000000000002';
 assert.equal(await mult(0),10000);
 for(const [i,[k,a,target]] of [['visit','visit',B],['gift','sent',B],['gym','run',null],['sauna','relax',null],['hydration','water',null]].entries()){
  await record(k,a,target,i*60000);
  assert.equal(await mult(i*60000),[20000,30000,40000,50000,100000][i]);
 }
 for(const [i,m] of [50000,40000,30000,20000,10000].entries())assert.equal(await mult(3600000+i*60000),m);
 assert.equal(await one("select count(*)::int from elf_resolution_private.completions where expires_at=completed_at+interval '1 hour'"),5);
 await record('visit','visit',B,3700000);assert.equal(await one("select count(*)::int from elf_resolution_private.completions where key='visit-players'"),1);
 await db.exec('update elf_resolution_private.config set window_seconds=7200');await record('visit','visit',B,86400000);
 assert.equal(await one("select count(*)::int from elf_resolution_private.completions where expires_at=completed_at+interval '2 hours'"),1);
 assert.equal(await one("select count(*)::int from elf_resolution_private.completions where expires_at=completed_at+interval '1 hour'"),5,'duration change never modifies historical windows');
 assert.equal(await mult(86400000),20000,'consecutive-day boost does not escalate under chosen zero streak policy');
 console.log('PASS ×1/2/3/4/5/10 tier ladder, each staggered window expires independently, 1h/2h configurable without historical mutation, no repeat completion and no streak escalation');
}finally{await db.close();}
