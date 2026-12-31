import {db,one,A} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';
try{
 for(const f of ['20261231011030_elfington_resolution_social_evidence_disabled.sql','20261231011040_elfington_resolution_specific_exercise_disabled.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
 assert.equal(await one("select count(*)::int from elf_resolution_private.catalog where eligible or threshold is not null"),0);
 await db.exec("update elf_resolution_private.config set starts_at='2027-01-01',ends_at='2027-02-01',enabled=true,tier_bps=array[10000,11000,12000,13000,14000,15000]");
 await db.exec("update elf_resolution_private.catalog set eligible=true,ready=true,threshold=1 where key in ('gym-workout','gym-stamina','gym-strength','sauna-relax','give-gift')");
 await db.query("insert into elf_resolution_private.selections values($1,'2027-01','2027-01-01',array['gym-workout','gym-stamina','gym-strength','sauna-relax','give-gift'])",[A]);
 const base=Date.parse('2027-01-05T12:00:00Z');let offset=0;
 const ts=ms=>new Date(base+offset+ms).toISOString();
 const begin=activity=>one("select elf_resolution_private.wellness_start_at($1,$2,$3::timestamptz)",[A,activity,ts(0)]);
 const step=(id,seq,events,ms,op='tick')=>one("select elf_resolution_private.wellness_step_at($1,$2,$3,$4::int[],$5,$6::timestamptz)",[A,id,seq,events,op,ts(ms)]);
 const run=Array.from({length:200},(_,i)=>150*i);
 const lifts=[];let t=0;for(let i=0;i<100;i++){lifts.push(t);t+=(i+1)%10===0?420:(i+1)%10===9?460:250;}
 const jumps=Array.from({length:22},(_,i)=>1400*(i+1));
 async function workout(kind,events){const s=await begin(kind);assert.equal(s.accepted,true);let seq=0,last=0;for(let k=2500;k<=Math.ceil((events.at(-1)+1)/2500)*2500;k+=2500){const q=await step(s.session_id,++seq,events.filter(x=>x<k&&x>=k-2500),k);assert.equal(q.accepted,true);last=k;assert.equal(q.complete,k>events.at(-1));}assert.equal((await step(s.session_id,seq,[],last+1)).complete,true);offset+=60000;return s.session_id;}
 const keys=async()=>JSON.parse(await one("select jsonb_agg(key order by key)::text from elf_resolution_private.completions"));
 const id=await workout('run',run);assert.deepEqual(await keys(),['gym-stamina']);
 await one("select elf_resolution_private.record_at($1,'gym',$2,'run',null,$3::timestamptz)",[A,id,ts(0)]);assert.deepEqual(await keys(),['gym-stamina'],'duplicate receipt cannot satisfy general');
 await workout('lift',lifts);assert.deepEqual(await keys(),['gym-stamina','gym-strength']);
 await workout('jump',jumps);assert.deepEqual(await keys(),['gym-stamina','gym-strength','gym-workout']);
 assert.equal((await begin('run')).accepted,false);assert.equal(await one("select count(*)::int from elf_resolution_private.evidence"),3);
 // Next day any separate workout can satisfy general after its specific goal.
 offset=86400000;await workout('run',run);await workout('run',run);
 assert.equal((await begin('run')).accepted,false,'stamina and general already complete, pending strength requires weights');
 await workout('lift',lifts);assert.equal(await one("select count(*)::int from elf_resolution_private.evidence"),6);
 console.log('PASS separate verified stamina + strength + any exercise sessions, specific first, duplicate proof rejected, independent days, incorrect station cannot start');
}finally{await db.close();}
