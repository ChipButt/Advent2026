import {db,one,A,B,actor} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
try{
 for(const f of ['20261231011030_elfington_resolution_social_evidence_disabled.sql','20261231011040_elfington_resolution_specific_exercise_disabled.sql','20261231011050_elfington_hydration_resolution_disabled.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
 await actor(A);assert.equal((await one('select public.elf_hydration_start()')).accepted,false);
 assert.equal(await one("select count(*)::int from elf_resolution_private.catalog where eligible or threshold is not null"),0);
 for(const role of ['public','anon','authenticated','service_role']){
  assert.equal(await one("select has_function_privilege($1,'elf_resolution_private.hydration_start_at(uuid,timestamptz)','EXECUTE')",[role]),false);
  assert.equal(await one("select has_function_privilege($1,'elf_resolution_private.hydration_finish_at(uuid,uuid,text,timestamptz)','EXECUTE')",[role]),false);
 }
 await db.exec("update elf_resolution_private.config set starts_at='2027-01-01',ends_at='2027-02-01',enabled=true,tier_bps=array[10000,11000,12000,13000,14000,15000]");
 await db.exec("update elf_resolution_private.catalog set eligible=true,ready=true,threshold=1 where key in ('hydration-water','gym-workout','kitchen-recipe','sauna-relax','give-gift')");
 await db.query("insert into elf_resolution_private.selections values($1,'2027-01','2027-01-01',array['hydration-water','gym-workout','kitchen-recipe','sauna-relax','give-gift'])",[A]);
 const base=Date.parse('2027-01-05T12:00:00Z');let offset=0;
 const ts=ms=>new Date(base+offset+ms).toISOString();
 const start=(who=A)=>one("select elf_resolution_private.hydration_start_at($1,$2::timestamptz)",[who,ts(0)]);
 const finish=(id,ms,op='finish',who=A)=>one("select elf_resolution_private.hydration_finish_at($1,$2,$3,$4::timestamptz)",[who,id,op,ts(ms)]);
 const qty=()=>one("select count(*)::int from elf_resolution_private.completions where key='hydration-water'");
 let z=await start();let id=z.session_id;assert.equal(z.accepted,true);
 assert.equal((await finish(randomUUID(),9000)).accepted,false);assert.equal((await finish(id,9000,'finish',B)).accepted,false);
 assert.equal((await finish(id,7999)).accepted,false);assert.equal(await qty(),0);
 offset+=15000;z=await start();id=z.session_id;assert.equal((await finish(id,2000,'cancel')).complete,false);assert.equal((await finish(id,9000)).accepted,false);
 offset+=15000;z=await start();id=z.session_id;assert.equal((await finish(id,120001)).accepted,false);assert.equal(await qty(),0);
 offset+=130000;z=await start();id=z.session_id;assert.equal((await start(B)).accepted,false);
 const newSession=await start();assert.equal((await finish(id,9000)).accepted,false);id=newSession.session_id;
 const fresh=await finish(id,8000);assert.equal(fresh.complete&&fresh.newly_complete,true);const retry=await finish(id,8001);assert.equal(retry.complete,true);assert.equal(retry.newly_complete,false);assert.equal(await qty(),1);
 assert.equal((await start()).accepted,false,'already complete today');
 assert.equal(await one("select count(*)::int from elf_resolution_private.evidence where source_kind='hydration'"),1);
 assert.equal(await one("select count(*)::int from elf_resolution_private.completions where key='hydration-water' and expires_at=completed_at+interval '2 hours'"),1);
 offset=86400000;z=await start();assert.equal(z.accepted,true);id=z.session_id;
 // Another gym activity closes the water proof. Beginning a hydration proof
 // in turn closes any prior Gym/Kitchen session.
 const gym=await one("select elf_resolution_private.wellness_start_at($1,'run',$2::timestamptz)",[A,ts(1000)]);assert.equal(gym.accepted,true);
 assert.equal((await finish(id,10000)).accepted,false);
 offset+=20000;z=await start();id=z.session_id;assert.equal(z.accepted,true);
 assert.equal(await one("select status from elf_resolution_private.wellness_sessions where id=$1",[gym.session_id]),'closed');
 const rec=await one("select jsonb_build_object('base',base_id,'diet',diet,'variant',variant_id) from elf_resolution_private.kitchen_catalog order by base_id,diet limit 1");
 const kitchen=await one("select elf_resolution_private.kitchen_start_at($1,$2,$3,$4,$5::int[],$6::timestamptz)",[A,rec.base,rec.diet,rec.variant,[390,844,390,520,112,82,59,7],ts(1000)]);assert.equal(kitchen.accepted,true);
 assert.equal((await finish(id,10000)).accepted,false);
 offset+=20000;z=await start();id=z.session_id;assert.equal(z.accepted,true);
 assert.equal(await one("select status from elf_resolution_private.kitchen_sessions where id=$1",[kitchen.session_id]),'closed');
 assert.equal((await finish(id,9000)).complete,true);assert.equal(await qty(),2,'next eligible day may complete once');
 offset=3*86400000+12*3600000-1000;z=await start();id=z.session_id;assert.equal(z.accepted,true);assert.equal((await finish(id,8000)).accepted,false,'crossing London day must restart');
 offset=4*86400000;z=await start();id=z.session_id;assert.equal(z.accepted,true);await db.exec('update elf_resolution_private.config set enabled=false');assert.equal((await finish(id,9000)).accepted,false);
 console.log('PASS hydration disabled gate, authenticated ownership, start/finish elapsed bounds, cancellation, replay, cutoff, cross-room session exclusion, midnight and single daily 2h receipt');
}finally{await db.close();}
