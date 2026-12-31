import {db,one,A,B,actor,start,wallet} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
import {makeTrace} from './cookie-creation-endurance.mjs';
import {verifyBubbleReplay} from '../../supabase/functions/_shared/arcade-bubble-endurance-replay.mjs';
import {createReplayHandler} from '../../supabase/functions/arcade-verify-replay/handler.mjs';
const migration=f=>fs.readFileSync('supabase/migrations/'+f,'utf8');
try{
 for(const f of ['20261231011030_elfington_resolution_social_evidence_disabled.sql','20261231011040_elfington_resolution_specific_exercise_disabled.sql','20261231011050_elfington_hydration_resolution_disabled.sql','20261231011060_elfington_resolution_window_policy_disabled.sql','20261231011070_elfington_resolution_daily_policy_disabled.sql','20261231011080_elfington_january_approved_activation.sql','20261231011090_elfington_resolution_care_progress_detail.sql','20261231011100_elfington_kitchen_owned_recipe_book.sql','20261231182100_elfington_arcade_final_catalog_labels.sql','20261231190100_elfington_economy_pilot_v1.sql','20261231191000_elfington_economy_pilot_v1_extension.sql'])await db.exec(migration(f));
 await db.exec("update elf_resolution_private.config set enabled=false");
 await actor(A);await one('select public.elf_arcade_catalog()');await db.query("update elf_arcade_private.weekly set game_id='star-battle' where week_start=elf_arcade_private.uk_week(now())");
 const old=await start(A,'gift-bubble-shooter'),history=await one("select jsonb_agg(to_jsonb(r) order by attempt_id,kind) from elf_arcade_private.receipts r"),balances=await one("select jsonb_agg(to_jsonb(w) order by player_id) from elf_admin_private.snowball_wallets w");
 await db.exec(migration('20261231192000_elfington_qualified_completion_floor.sql'));
 assert.equal(await one("select qualified_completion_floor_v1 from elf_arcade_private.attempts where id=$1",[old.attempt_id]),false);
 assert.deepEqual(await one("select elf_arcade_private.reward_descriptor(r) from elf_arcade_private.attempts r where id=$1",[old.attempt_id]),old.reward_policy);
 assert.deepEqual(await one("select jsonb_agg(to_jsonb(r) order by attempt_id,kind) from elf_arcade_private.receipts r"),history);
 assert.deepEqual(await one("select jsonb_agg(to_jsonb(w) order by player_id) from elf_admin_private.snowball_wallets w"),balances);
 const catalog=await one('select public.elf_arcade_catalog()'),ranked=catalog.games.filter(g=>g.ranked);assert.equal(ranked.length,28);assert(ranked.every(g=>g.reward_policy.qualified_completion_floor_points===10));
 for(const {id} of ranked){
  const q="select elf_arcade_private.qualified_completion_points($1,$2,$3::jsonb,$4,$5)";
  assert.equal(await one(q,[id,100,'{"terminal":"finished"}',1,true]),10);
  assert.equal(await one(q,[id,100,'{"terminal":"finished"}',25,true]),25);
  assert.equal(await one(q,[id,0,'{"terminal":"finished"}',0,false]),0);
  assert.equal(await one(q,[id,100,'{"terminal":"cashout","interrupted":true}',1,true]),1);
  assert.equal(await one(q,[id,100,'{"terminal":"finished"}',0,false]),0);
 }
 for(const game of ['fleet-battle','mahjong','shift-in-maze'])assert.equal(await one("select elf_arcade_private.qualified_completion_points($1,100,$2::jsonb,0,true)",[game,JSON.stringify({terminal:'failed'})]),0);
 // Actual first Crystal board (raw 4380) and an under-10-point incomplete
 // cashout; terminal no-input proof stays zero. The same exact first clear
 // before migration remains old 8 points/0 tickets on its original pin.
 const gold=JSON.parse(fs.readFileSync('tests/arcade/bubble-endurance-golden.json','utf8'));
 const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const x=JSON.parse(opts.body);
 if(url.endsWith('elf_arcade_prepare_replay'))return Response.json(await one('select public.elf_arcade_prepare_replay($1)',[x.p_attempt_id]));
 if(url.endsWith('elf_arcade_commit_replay'))return Response.json(await one('select public.elf_arcade_commit_replay($1,$2,$3,$4::jsonb,$5,$6)',[x.p_attempt_id,x.p_actor,x.p_session,JSON.stringify(x.p_trace),x.p_score,x.p_ticks]));
 if(url.endsWith('elf_arcade_prepare_cashout'))return Response.json(await one('select public.elf_arcade_prepare_cashout($1)',[x.p_attempt_id]));
 if(url.endsWith('elf_arcade_commit_cashout'))return Response.json(await one('select public.elf_arcade_commit_cashout($1,$2,$3,$4::jsonb,$5,$6,$7)',[x.p_attempt_id,x.p_actor,x.p_session,JSON.stringify(x.p_trace),x.p_score,x.p_ticks,x.p_eligible]));
 throw Error('Unexpected RPC '+url);
 }});
 const trace=ticks=>({ticks,controls:gold.trace.controls.slice(0,ticks*2)});
 async function cash(x,t,expected,snow=false){const id=x.attempt_id,lease=randomUUID(),sec=Math.ceil(t.ticks/60)+2;await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::int)),started_at=clock_timestamp()-make_interval(secs=>$3) where id=$1",[id,gold.seed,sec]);
  const opened=await one('select public.elf_arcade_run_open($1,$2)',[id,lease]);await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-make_interval(secs=>$2),touched_at=clock_timestamp() where attempt_id=$1",[id,sec]);
  await one('select public.elf_arcade_run_save($1,$2,$3,$4,$5::jsonb,$6,$7)',[id,lease,opened.revision,randomUUID(),JSON.stringify({version:1,seed:gold.seed,trace:t,boundaryPending:true,cashoutPending:true}),true,true]);const before=await wallet(A);
  const send=()=>handler(new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace:t,cashout:true})}));const res=await send(),r=await res.json();assert.equal(res.status,200,JSON.stringify(r));assert.equal(r.reward_points,expected);
  assert.equal(r.tickets_awarded,snow?0:Math.floor(expected/10));assert.equal(r.snowballs_awarded,snow?Math.floor(expected/10):0);assert.equal(await wallet(A),before+(snow?0:Math.floor(expected/10)));
  const retry=await send();assert.equal(retry.status,200);const {cashout:_,...first}=r,{cashout:__,...again}=await retry.json();assert.deepEqual(again,first);assert.equal(await wallet(A),before+(snow?0:Math.floor(expected/10)));await one('select public.elf_arcade_run_ack($1)',[id]);console.log('CRYSTAL',t.ticks,expected,r.tickets_awarded,r.snowballs_awarded);}
 const exact=trace(10758),v=verifyBubbleReplay(gold.seed,exact,180000,true);assert.equal(v.completed_levels,1);assert.equal(v.score,4380);
 await cash(old,exact,8);
 const fresh=await start(A,'gift-bubble-shooter');assert.equal(fresh.reward_policy.qualified_completion_floor_points,10);await cash(fresh,exact,10);
 const idle=await start(A,'gift-bubble-shooter');await cash(idle,{ticks:3600,controls:'AA'.repeat(3600)},0);
 let partial=null;for(let t=120;t<10758;t+=120){const q=trace(t),got=verifyBubbleReplay(gold.seed,q,t*1000/60+100,true);if(got.eligible&&got.completed_levels===0&&got.score>=500&&got.score<5000){partial=q;break;}}
 assert(partial);const partialScore=verifyBubbleReplay(gold.seed,partial,partial.ticks*1000/60+100,true).score;
 await cash(await start(A,'gift-bubble-shooter'),partial,Math.floor(partialScore/500));
 await db.query("update elf_arcade_private.weekly set game_id='gift-bubble-shooter' where week_start=elf_arcade_private.uk_week(now())");
 await cash(await start(A,'gift-bubble-shooter'),exact,10,true);
 for(const n of [1,0]){
  const c=await start(A,'north-pole-pizzeria'),t=makeTrace(c.challenge.seed,n);await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-make_interval(secs=>$2) where id=$1",[c.attempt_id,Math.ceil(t.ticks/1000)+2]);const before=await wallet(A);
  const send=()=>handler(new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:c.attempt_id,trace:t})})),res=await send(),r=await res.json();assert.equal(res.status,200,JSON.stringify(r));assert.equal(r.reward_points,n*10);assert.equal(r.tickets_awarded,n);assert.equal(await wallet(A),before+n);assert.deepEqual(await(await send()).json(),r);console.log('COOKIE NATURAL TERMINAL',n,r.reward_points,r.tickets_awarded);
 }
 console.log('PASS all 28 catalogue and floor matrix; actual Crystal old pin, first-stage floor, idle and incomplete cashout, featured exclusive, exact retry.');
}finally{await db.close();}
