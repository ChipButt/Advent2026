import {db,one,A,B,actor,start,wallet} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
import {syrupBoardProof} from './syrup-endurance-test-routes.mjs';
import {verifySyrupBoard} from '../../supabase/functions/_shared/arcade-syrup-endurance-engine-v4.mjs';
import {verifyInvadersReplay} from '../../supabase/functions/_shared/arcade-garden-guard-replay.mjs';
import {verifySortingReplay} from '../../supabase/functions/_shared/arcade-sorting-endurance-replay.mjs';
import {createReplayHandler} from '../../supabase/functions/arcade-verify-replay/handler.mjs';
const migration=f=>fs.readFileSync('supabase/migrations/'+f,'utf8');
try{
 for(const f of ['20261231011030_elfington_resolution_social_evidence_disabled.sql','20261231011040_elfington_resolution_specific_exercise_disabled.sql','20261231011050_elfington_hydration_resolution_disabled.sql','20261231011060_elfington_resolution_window_policy_disabled.sql','20261231011070_elfington_resolution_daily_policy_disabled.sql','20261231011080_elfington_january_approved_activation.sql','20261231011090_elfington_resolution_care_progress_detail.sql','20261231011100_elfington_kitchen_owned_recipe_book.sql','20261231182100_elfington_arcade_final_catalog_labels.sql','20261231190100_elfington_economy_pilot_v1.sql'])await db.exec(migration(f));
 await db.exec("update elf_resolution_private.config set enabled=false");
 await actor(A);await one('select public.elf_arcade_catalog()');await db.query("update elf_arcade_private.weekly set game_id='star-battle' where week_start=elf_arcade_private.uk_week(now())");
 // Start earlier, then verify the exact old attempt pin survives migration and
 // actual completion. Other existing seven pilots are not changed.
 const old=await start(A,'mahjong'),oldDesc=old.reward_policy;
 const history=await one("select jsonb_agg(to_jsonb(r) order by attempt_id,kind) from elf_arcade_private.receipts r");
 const balances=await one("select jsonb_agg(to_jsonb(w) order by player_id) from elf_admin_private.snowball_wallets w");
 await db.exec(migration('20261231191000_elfington_economy_pilot_v1_extension.sql'));
 assert.equal(await one("select economy_pilot_v1 from elf_arcade_private.attempts where id=$1",[old.attempt_id]),false);
 assert.deepEqual(await one("select elf_arcade_private.reward_descriptor(r) from elf_arcade_private.attempts r where id=$1",[old.attempt_id]),oldDesc);
 assert.deepEqual(await one("select jsonb_agg(to_jsonb(r) order by attempt_id,kind) from elf_arcade_private.receipts r"),history);
 assert.deepEqual(await one("select jsonb_agg(to_jsonb(w) order by player_id) from elf_admin_private.snowball_wallets w"),balances);
 const cat=await one('select public.elf_arcade_catalog()');assert.equal(cat.games.filter(x=>x.reward_policy?.economy_scoring==='economy-pilot-v1').length,13);
 const age=(id,s)=>db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-make_interval(secs=>$2),expires_at=greatest(expires_at,clock_timestamp()+interval '1 hour') where id=$1",[id,s]);
 const finish=(id,t)=>one('select public.elf_arcade_finish($1,$2::jsonb)',[id,JSON.stringify(t)]);
 async function mahjong(x,secs,expected){const original=await one("select challenge from elf_arcade_private.fixed_level_challenges where game_id='mahjong' and validator='mahjong-v1' and level=$1",[x.challenge.ranked_level]),t=await one('select public.test_arcade_mahjong($1::jsonb)',[JSON.stringify(original)]);await age(x.attempt_id,secs);let r=await finish(x.attempt_id,t);assert.equal(r.status,'finished');assert.equal(r.reward_points,expected);assert.equal(r.tickets_awarded,expected/10);assert.deepEqual(await finish(x.attempt_id,t),r);console.log('MAHJONG',secs,r.reward_points,r.tickets_awarded);}
 await mahjong(old,245,50);const fresh=await start(A,'mahjong');assert.equal(fresh.reward_policy.completion_floor_points,80);await mahjong(fresh,245,80);
 const fast=await start(A,'mahjong');await mahjong(fast,25,100);
 // Real current Block Fit board and rule-matched placements.
 process.env.BLOCK_FIT_IMPORT_ONLY='1';const {choices}=await import('./block-fit-v2-balance.mjs');
 const b=await start(A,'festive-blocks');assert.equal(b.reward_policy.raw_score_step,700);
 const seed='audit:0';let state=await one('select elf_arcade_private.blocks_v2_new($1)',[seed]);await db.query("update elf_arcade_private.action_state set secret=$2::jsonb where attempt_id=$1",[b.attempt_id,JSON.stringify(state)]);
 let receipt;
 for(let i=0;i<360&&state.phase==='battle';i++){
  const p=choices(state.board.flat().map(Boolean).map(Number),state.tray,'steady')[0];assert(p);
  await db.query("update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=$1",[b.attempt_id]);await age(b.attempt_id,(i+1)*3+10);
  receipt=await one('select public.elf_arcade_action($1,$2,$3::jsonb)',[b.attempt_id,randomUUID(),JSON.stringify({type:'place',slot:p.slot,row:p.r,col:p.c})]);state=receipt.state;
 }
 assert.equal(receipt.status,'finished');assert.equal(receipt.result.reward_points,Math.floor(state.score*10/700));console.log('BLOCK FIT',state.placements,state.score,receipt.result.reward_points,receipt.result.tickets_awarded);
 const prepare=id=>one('select public.elf_arcade_prepare_replay($1)',[id]);
 const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const x=JSON.parse(opts.body);
 if(url.endsWith('elf_arcade_prepare_replay'))return Response.json(await prepare(x.p_attempt_id));
 if(url.endsWith('elf_arcade_commit_replay'))return Response.json(await one('select public.elf_arcade_commit_replay($1,$2,$3,$4::jsonb,$5,$6)',[x.p_attempt_id,x.p_actor,x.p_session,JSON.stringify(x.p_trace),x.p_score,x.p_ticks]));
 if(url.endsWith('elf_arcade_commit_syrup_board'))return Response.json(await one('select public.elf_arcade_commit_syrup_board($1,$2,$3,$4::jsonb,$5,$6,$7)',[x.p_attempt_id,x.p_actor,x.p_session,JSON.stringify(x.p_trace),x.p_points,x.p_moves,x.p_terminal]));
 if(url.endsWith('elf_arcade_commit_snow_district'))return Response.json(await one('select public.elf_arcade_commit_snow_district($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7,$8,$9,$10,$11)',[x.p_attempt_id,x.p_actor,x.p_session,JSON.stringify(x.p_trace),JSON.stringify(x.p_state),x.p_score,x.p_ticks,x.p_objective,x.p_reward_ticks,x.p_terminal,x.p_epoch]));
 if(url.endsWith('elf_arcade_prepare_cashout'))return Response.json(await one('select public.elf_arcade_prepare_cashout($1)',[x.p_attempt_id]));
 if(url.endsWith('elf_arcade_commit_cashout'))return Response.json(await one('select public.elf_arcade_commit_cashout($1,$2,$3,$4::jsonb,$5,$6,$7)',[x.p_attempt_id,x.p_actor,x.p_session,JSON.stringify(x.p_trace),x.p_score,x.p_ticks,x.p_eligible]));
 throw Error('Unexpected RPC '+url);
 }});
 async function send(id,trace,cashout=false){const r=await handler(new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace,...(cashout?{cashout:true}:{})})}));const body=await r.json();assert.equal(r.status,200,JSON.stringify(body));return body;}
 const sorting=await start(A,'santas-sorting-shift');assert.equal(sorting.reward_policy.raw_score_step,9000);let golden=JSON.parse(fs.readFileSync('tests/arcade/sorting-endurance-golden.json','utf8'));
 await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::int)) where id=$1",[sorting.attempt_id,golden.seed]);await age(sorting.attempt_id,180);
 const v=verifySortingReplay(golden.seed,golden.trace,180000),sr=await send(sorting.attempt_id,golden.trace);assert.equal(sr.reward_points,Math.floor(v.score/900));assert.deepEqual(await send(sorting.attempt_id,golden.trace),sr);console.log('SORTING',v.ticks,v.score,sr.reward_points,sr.tickets_awarded);
 const garden=await start(A,'santa-invaders');assert.equal(garden.reward_policy.raw_score_step,450);assert.equal(garden.reward_policy.score_first_step,350);
 const gardenProof=JSON.parse(fs.readFileSync('tests/arcade/garden-guard-v4-golden.json','utf8'));
 await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::int)) where id=$1",[garden.attempt_id,gardenProof.seed]);await age(garden.attempt_id,Math.ceil(gardenProof.trace.ticks/60)+2);
 const gv=verifyInvadersReplay(gardenProof.seed,gardenProof.trace,gardenProof.trace.ticks*1000/60+100),gr=await send(garden.attempt_id,gardenProof.trace);
 assert.equal(gr.reward_points,10+Math.floor((gv.score-350)*10/450));assert.equal(await one("select elf_arcade_private.economy_pilot_points('santa-invaders',360,'{}'::jsonb,10)"),10);console.log('GARDEN',gv.ticks,gv.score,gr.reward_points,gr.tickets_awarded);
 const syrup=await start(A,'christmas-potion-sort');assert.equal(syrup.reward_policy.raw_score_step,8);let total=0,ack;
 for(let n=1;n<=5;n++){
  await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '1 hour'),last_verify_at=clock_timestamp()-interval '3 seconds',expires_at=greatest(expires_at,clock_timestamp()+interval '1 hour') where id=$1",[syrup.attempt_id]);await db.query("update elf_arcade_private.syrup_boards set accepted_at=clock_timestamp()-interval '100 seconds' where attempt_id=$1",[syrup.attempt_id]);
  const trace={board:n,pours:syrupBoardProof(syrup.challenge.seed,n)},vv=verifySyrupBoard(syrup.challenge.seed,n,trace);total+=vv.points;ack=await send(syrup.attempt_id,trace);assert.equal(ack.state.score,total);
 }
 const sy=await one('select public.elf_arcade_abandon($1)',[syrup.attempt_id]);assert.equal(sy.result.reward_points,Math.floor(total*10/8));console.log('SYRUP',total,sy.result.reward_points,sy.result.tickets_awarded);
 const beach=await start(A,'snow-shoveller'),id=beach.attempt_id,lease=randomUUID();assert.equal(beach.reward_policy.raw_score_step,1200);golden=JSON.parse(fs.readFileSync('tests/arcade/beach-two-pass-golden.json','utf8'));
 await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::bigint)) where id=$1",[id,golden.seed]);await one('select public.elf_arcade_run_open($1,$2)',[id,lease]);
 let br;for(const [i,{trace,result}] of golden.districts.entries()){
 await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '1 hour'),last_verify_at=clock_timestamp()-interval '3 seconds',expires_at=greatest(expires_at,clock_timestamp()+interval '1 hour') where id=$1",[id]);await db.query("update elf_arcade_private.snow_district_flags set started_at=clock_timestamp()-interval '999 seconds' where attempt_id=$1",[id]);await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '20 minutes',touched_at=clock_timestamp() where attempt_id=$1",[id]);
 br=await send(id,trace);assert.deepEqual(br.state,result.state);assert.equal(br.status,i===9?'finished':'active');
 }
 assert.equal(br.result.reward_points,Math.floor(golden.districts.at(-1).result.score/120));assert.equal(br.result.tickets_awarded,Math.floor(golden.districts.at(-1).result.score/1200));console.log('BEACH',golden.districts.reduce((a,x)=>a+x.trace.ticks,0),br.result.reward_points,br.result.tickets_awarded);
 for(const g of ['festive-blocks','snow-shoveller','santas-sorting-shift','mahjong','christmas-potion-sort','santa-invaders'])assert.equal(await one("select elf_arcade_private.economy_pilot_points($1,1,'{}'::jsonb,0)",[g]),0);
 console.log('PASS extension six actual gameplay settlements + old pin, immutable prior wallets/receipts, zero unchanged, 13 catalog policies');
}finally{await db.close();}
