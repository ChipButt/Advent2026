import {db,one,A,B,start,wallet} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
const migration=f=>fs.readFileSync('supabase/migrations/'+f,'utf8');
try{
 for(const f of ['20261231011030_elfington_resolution_social_evidence_disabled.sql','20261231011040_elfington_resolution_specific_exercise_disabled.sql','20261231011050_elfington_hydration_resolution_disabled.sql','20261231011060_elfington_resolution_window_policy_disabled.sql','20261231011070_elfington_resolution_daily_policy_disabled.sql'])await db.exec(migration(f));
 const activation=migration('20261231011080_elfington_january_approved_activation.sql');
 const oldWallets=await one("select jsonb_agg(to_jsonb(w) order by player_id) from elf_admin_private.snowball_wallets w");
 const oldReceipts=await one("select jsonb_agg(to_jsonb(r) order by attempt_id,kind) from elf_arcade_private.receipts r");
 await db.exec(activation);await db.exec(activation); // safe idempotency
 const cfg=await one("select to_jsonb(c) from elf_resolution_private.config c");
 assert.equal(cfg.enabled,true);assert.equal(cfg.window_mode,'uk-midnight');assert.deepEqual(cfg.tier_bps,[10000,20000,30000,40000,50000,100000]);assert.equal(cfg.streak_step_bps,0);assert.equal(cfg.streak_cap_bps,100000);
 const approved=await one("select jsonb_object_agg(key,jsonb_build_array(title,threshold)) from elf_resolution_private.catalog where eligible and ready");
 assert.deepEqual(approved,{'visit-players':['Stay in touch',3],'meet-new-people':['Meet new people',1],'own-companion-care':['Be a better companion owner',3],'guest-companion-care':['Be kinder to animals',2],'give-gift':['Be more generous',1],'snowball-throw':['Have more fun with friends',1],'gym-workout':['Get a little fitter',1],'gym-stamina':['Improve my stamina',1],'gym-strength':['Improve my strength',1],'sauna-relax':['Make some time for myself',1],'kitchen-recipe':['Eat healthier',1],'hydration-water':['Drink more water',1]});
 assert.deepEqual(await one("select jsonb_agg(to_jsonb(w) order by player_id) from elf_admin_private.snowball_wallets w"),oldWallets);
 assert.deepEqual(await one("select jsonb_agg(to_jsonb(r) order by attempt_id,kind) from elf_arcade_private.receipts r"),oldReceipts);
 for(const [t,e] of [['2026-12-31T23:59:59.999Z',false],['2027-01-01T00:00:00Z',true],['2027-01-31T23:59:59.999Z',true],['2027-02-01T00:00:00Z',false]])assert.equal(await one('select elf_resolution_private.running($1::timestamptz)',[t]),e);
 const preview=fs.readFileSync('supabase/workshop-release/january-2027-isolated-preview.sql','utf8');
 await assert.rejects(db.exec(preview),/Explicit isolated Workshop preview guard required/);
 await db.exec("begin; set local elfington.workshop_preview='isolated-no-real-wallets';"+preview+"commit;");
 assert.equal((await one("select public.elf_resolutions_state()")).enabled,true);
 const keys=['give-gift','gym-workout','gym-stamina','sauna-relax','hydration-water'];await one("select public.elf_resolutions_choose($1::text[])",[keys]);
 const selected=await one("select public.elf_resolutions_state()");assert.equal(selected.catalog.length,12);assert.equal(selected.choose_exactly,5);assert.equal(selected.window_mode,'uk-midnight');
 // Prove all-day payout through exact central Arcade settlement, at
 // independent server-time simulation instants spanning 23h with no cooldown.
 const base=Date.parse('2027-01-05T00:00:00Z');const ts=ms=>new Date(base+ms).toISOString();
 const evidence=[['gift','sent',B],['gym','run',null],['gym','jump',null],['sauna','relax',null],['hydration','water',null]];
 for(const [i,[k,a,target]] of evidence.entries()){
  await one("select elf_resolution_private.record_at($1,$2,$3,$4,$5,$6::timestamptz)",[A,k,randomUUID(),a,target,ts(i*3600000)]);
  const settleAt=ts(i*3600000+3599000),expect=[20,30,40,50,100][i];
  const g=await start(A,'workshop-watch'),id=g.attempt_id,before=await wallet(A);await db.query("update elf_arcade_private.attempts set reward_kind='ticket',weekly_exclusive=false where id=$1",[id]);
  await one(`select to_jsonb(elf_arcade_private.complete_ranked(r,2000,'{"reward_ticks":100,"terminal":"lost"}'::jsonb,$2::timestamptz,true)) from elf_arcade_private.attempts r where id=$1`,[id,settleAt]);
  const receipt=await one("select elf_arcade_private.finish_receipt(r) from elf_arcade_private.attempts r where id=$1",[id]);
  assert.equal(receipt.tickets_awarded,expect);assert.equal(await wallet(A),before+expect);assert.equal(receipt.reward_points,100);assert.equal(receipt.resolution_bonus.base_tickets,10);
 }
 assert.equal(await one("select elf_resolution_private.multiplier($1,'2027-01','2027-01-05T23:59:59.999Z')",[A]),100000);
 assert.equal(await one("select elf_resolution_private.multiplier($1,'2027-01','2027-01-06T00:00:00Z')",[A]),10000);
 assert.equal(await one("select count(*)::int from elf_resolution_private.completions where uk_day='2027-01-05' and expires_at='2027-01-06T00:00:00Z'"),5);
 const featured=await start(A,'workshop-watch'),before=await wallet(A);await db.query("update elf_arcade_private.attempts set reward_kind='snowball',weekly_exclusive=true,weekly_uncapped=true where id=$1",[featured.attempt_id]);
 await one(`select to_jsonb(elf_arcade_private.complete_ranked(r,2000,'{"reward_ticks":100,"terminal":"lost"}'::jsonb,'2027-01-05T23:59:00Z',true)) from elf_arcade_private.attempts r where id=$1`,[featured.attempt_id]);const r=await one("select elf_arcade_private.finish_receipt(x) from elf_arcade_private.attempts x where id=$1",[featured.attempt_id]);
 assert.equal(r.snowballs_awarded,10);assert.equal(r.tickets_awarded,0);assert.equal(r.resolution_bonus,undefined);assert.equal(await wallet(A),before);
 console.log('PASS exact approved 12/5 policy and names, Jan1–Feb1 UK gate, idempotent activation with wallets/receipts untouched, guarded Workshop preview, all-day central ×2/3/4/5/10 payout, strict midnight, featured snowballs unboosted');
}finally{await db.close();}
