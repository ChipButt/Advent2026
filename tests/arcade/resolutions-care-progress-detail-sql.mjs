import {db,one,A,B} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
try{
 for(const f of ['20261231011030_elfington_resolution_social_evidence_disabled.sql','20261231011040_elfington_resolution_specific_exercise_disabled.sql','20261231011050_elfington_hydration_resolution_disabled.sql','20261231011060_elfington_resolution_window_policy_disabled.sql','20261231011070_elfington_resolution_daily_policy_disabled.sql','20261231011080_elfington_january_approved_activation.sql','20261231011090_elfington_resolution_care_progress_detail.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
 await db.exec("begin; set local elfington.workshop_preview='isolated-no-real-wallets';"+fs.readFileSync('supabase/workshop-release/january-2027-isolated-preview.sql','utf8')+"commit;");
 const chosen=['own-companion-care','visit-players','give-gift','gym-workout','hydration-water'];await one("select public.elf_resolutions_choose($1::text[])",[chosen]);
 const state=()=>one("select public.elf_resolutions_state()");
 const task=async()=> (await state()).progress.find(x=>x.key==='own-companion-care');
 const care=k=>one("select public.elf_village_award_action('care',$1,$2,null)",[k,randomUUID()]);
 assert.deepEqual((await task()).actions_completed,[]);
 const resident=randomUUID();await db.query("insert into elf_village_private.companions(player_id,resident_id) values($1,$2) on conflict do nothing",[A,resident]);
 await care('play');assert.deepEqual((await task()).actions_completed,['play']);assert.equal((await task()).progress,1);
 await care('eat');await care('eat');assert.deepEqual((await task()).actions_completed,['eat','play']);assert.equal((await task()).progress,2);
 // Rehoming doesn't combine actions for different companions.
 const next=randomUUID();await db.query('update elf_village_private.companions set resident_id=$2 where player_id=$1',[A,next]);
 await care('pet');assert.deepEqual((await task()).actions_completed,['eat','play']);assert.equal((await task()).progress,2);
 await care('eat');await care('play');assert.deepEqual((await task()).actions_completed,['eat','pet','play']);assert.equal((await task()).completed_today,true);
 assert.equal((await state()).progress.find(x=>x.key==='visit-players').actions_completed,null);
 assert.equal(JSON.stringify(await task()).includes(resident),false,'resident identifier never returned');
 await db.exec('set role authenticated');await assert.rejects(one("select elf_resolution_private.care_actions($1,'2027-01',current_date,now()-interval '1 day',now())",[B]),/permission denied/);await db.exec('reset role');
 console.log('PASS exact named care actions from one resident, duplicate action and rehoming behavior, no resident identifiers or direct private read');
}finally{await db.close();}
