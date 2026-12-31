import {db,one,actor,enable,A,B} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const C='00000000-0000-0000-0000-000000000003', D='00000000-0000-0000-0000-000000000009';
const state=()=>one('select public.elf_resolutions_state()');
const visit=t=>one("select public.elf_village_award_action('visit','record',$1,$2)",[randomUUID(),t]);
const care=(t,k='pet',id=randomUUID())=>one("select public.elf_village_award_action('guest-care',$1,$2,$3)",[k,id,t]);
const progress=async key=>(await state()).progress.find(x=>x.key===key);
try{
 await db.exec(fs.readFileSync('supabase/migrations/20261231011030_elfington_resolution_social_evidence_disabled.sql','utf8'));
 await actor(A);
 assert.equal((await state()).enabled,false);
 assert.equal(await one("select count(*)::int from elf_resolution_private.catalog where eligible or threshold is not null"),0);
 assert.equal(await one("select count(*)::int from elf_resolution_private.catalog where ready and key in ('meet-new-people','guest-companion-care')"),2);
 await db.query("insert into elf_village_private.award_activity(player_id,kind,activity_key,target,created_at,day) values($1,'visit','old-recent',$2,now()-interval '3 days',(now()-interval '3 days')::date),($1,'visit','old-remote',$3,now()-interval '8 days',(now()-interval '8 days')::date)",[A,B,C]);
 for(const t of [B,C])await db.query('insert into elf_village_private.companions(player_id,resident_id) values($1,$2) on conflict do nothing',[t,randomUUID()]);
 await enable();await db.exec("update elf_resolution_private.catalog set eligible=true,threshold=case when key='guest-companion-care' then 2 else 1 end where key in ('meet-new-people','guest-companion-care')");
 const chosen=['meet-new-people','guest-companion-care','visit-players','give-gift','gym-workout'];await one('select public.elf_resolutions_choose($1::text[])',[chosen]);
 assert.equal(await care(C),false,'guest without authenticated visit');
 await visit(B);assert.equal((await progress('meet-new-people')).progress,0,'recent neighbour does not qualify');
  assert.equal(await visit(C),true);assert.equal((await progress('meet-new-people')).completed_today,true,'8-day-old neighbour qualifies');
 await visit(C);const id=randomUUID();assert.equal(await care(C,'pet',id),true);await care(C,'pet',id);await care(C,'play');
 assert.equal((await progress('guest-companion-care')).progress,1,'same player deduplicated');
 assert.equal(await care(A),false,'self rejected');await care(B,'eat');assert.equal((await progress('guest-companion-care')).completed_today,true);
 await db.exec('set role authenticated');await assert.rejects(one("select elf_resolution_private.guest_care($1,'pet',$2,$3)",[A,randomUUID(),B]),/permission denied/);await db.exec('reset role');
 await db.exec("update elf_resolution_private.config set enabled=false");assert.equal((await state()).enabled,false);
 console.log('PASS social: historic seven-day lookback, guest visit and resident requirement, no self, duplicate target, disabled gate and private grants');
}finally{await db.close();}
