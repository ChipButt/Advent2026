import {db,one,A,B,actor,start,wallet} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {makeTrace} from './cookie-creation-endurance.mjs';
import {verifyCookieEndurance,PREFIX_RULES} from '../../supabase/functions/_shared/arcade-cookie-replay-v2.mjs';
import {verifyDashCourseReplay} from '../../supabase/functions/_shared/arcade-dash-course-replay.mjs';
import {createReplayHandler} from '../../supabase/functions/arcade-verify-replay/handler.mjs';
const migration=f=>fs.readFileSync('supabase/migrations/'+f,'utf8');
try{
 for(const f of ['20261231011030_elfington_resolution_social_evidence_disabled.sql','20261231011040_elfington_resolution_specific_exercise_disabled.sql','20261231011050_elfington_hydration_resolution_disabled.sql','20261231011060_elfington_resolution_window_policy_disabled.sql','20261231011070_elfington_resolution_daily_policy_disabled.sql','20261231011080_elfington_january_approved_activation.sql','20261231011090_elfington_resolution_care_progress_detail.sql','20261231011100_elfington_kitchen_owned_recipe_book.sql','20261231182100_elfington_arcade_final_catalog_labels.sql'])await db.exec(migration(f));
 await db.exec("update elf_resolution_private.config set enabled=false");
 await actor(B);const oldB=await one("select id from elf_arcade_private.attempts where player_id=$1 and status='active'",[B]);await one('select public.elf_arcade_abandon($1)',[oldB]);
 await one('select public.elf_arcade_catalog()');await db.query("update elf_arcade_private.weekly set game_id='star-battle' where week_start=elf_arcade_private.uk_week(now())");
 const oldJigsaw=await one('select public.elf_jigsaw_begin($1,$2,$3,$4)',['puzzle-01',8,randomUUID(),false]);
 const old=await start(A,'north-pole-pizzeria');
 const oldDesc=old.reward_policy;
 const historical=await one("select jsonb_agg(to_jsonb(r) order by attempt_id,kind) from elf_arcade_private.receipts r");
 const beforeWallets=await one("select jsonb_agg(to_jsonb(w) order by player_id) from elf_admin_private.snowball_wallets w");
 await db.exec(migration('20261231190100_elfington_economy_pilot_v1.sql'));
 assert.deepEqual(await one("select elf_arcade_private.reward_descriptor(r) from elf_arcade_private.attempts r where id=$1",[old.attempt_id]),oldDesc);
 assert.deepEqual(await one("select jsonb_agg(to_jsonb(r) order by attempt_id,kind) from elf_arcade_private.receipts r"),historical);
 assert.deepEqual(await one("select jsonb_agg(to_jsonb(w) order by player_id) from elf_admin_private.snowball_wallets w"),beforeWallets);
 assert.equal(await one("select economy_pilot_v1 from elf_arcade_private.attempts where id=$1",[old.attempt_id]),false);
 const cat=await one('select public.elf_arcade_catalog()');assert.equal(cat.games.filter(x=>x.reward_policy?.economy_scoring==='economy-pilot-v1').length,7);
 const prepare=async(id)=>{await actor(A);return one('select public.elf_arcade_prepare_replay($1)',[id])};
 const commit=(args)=>one('select public.elf_arcade_commit_replay($1,$2,$3,$4::jsonb,$5,$6)',[args.p_attempt_id,args.p_actor,args.p_session,JSON.stringify(args.p_trace),args.p_score,args.p_ticks]);
 const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 const args=JSON.parse(opts.body); if(url.endsWith('elf_arcade_prepare_replay'))return Response.json(await prepare(args.p_attempt_id));
 if(url.endsWith('elf_arcade_commit_replay')){assert.equal(opts.headers.apikey,'service');return Response.json(await commit(args));}throw Error('Unexpected RPC '+url);
 }});
 async function send(id,trace){const res=await handler(new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace})}));const r=await res.json();assert.equal(res.status,200,JSON.stringify(r));return r;}
 async function age(id,s){await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-make_interval(secs=>$2),expires_at=greatest(expires_at,clock_timestamp()+interval '1 hour') where id=$1",[id,s]);}
 await db.query("update elf_arcade_private.weekly set game_id='star-battle' where week_start=elf_arcade_private.uk_week(now())");
 async function cookie(g,successes,expected){
  const seed=g.challenge.seed,t=makeTrace(seed,successes),v=verifyCookieEndurance(seed,t,t.ticks+100,PREFIX_RULES);
  await age(g.attempt_id,Math.ceil(t.ticks/1000)+3);
  const oldBalance=await wallet(A),r=await send(g.attempt_id,t);
  assert.equal(r.reward_points,expected);assert.equal(r.tickets_awarded,Math.floor(expected/10));assert.equal(await wallet(A),oldBalance+r.tickets_awarded);
  assert.deepEqual(await send(g.attempt_id,t),r);assert.equal(await wallet(A),oldBalance+r.tickets_awarded);
  console.log('COOKIE',successes,t.ticks,v.score,r.reward_points,r.tickets_awarded);
 }
 // Existing pin must remain original even after calibration, then same fresh
 // start yields the recalibrated published amount. Exact native solver, Edge
 // and SQL rather than a fabricated score.
 // force ordinary currency on isolation-only old fixture if it was featured.
 await db.query("update elf_arcade_private.attempts set reward_kind='ticket',weekly_exclusive=false where id=$1",[old.attempt_id]);
 await cookie(old,6,62);
 const fresh=await start(A,'north-pole-pizzeria');assert.equal(fresh.reward_policy.cookie_points_version,'orders-steady-v1');await cookie(fresh,6,49);
 await cookie(await start(A,'north-pole-pizzeria'),101,904);
 await cookie(await start(A,'north-pole-pizzeria'),0,0);
 const dash=await start(A,'christmas-dash');assert.equal(dash.reward_policy.raw_score_step,1400);
 const plan=JSON.parse(fs.readFileSync('tests/arcade/dash-course-v3-golden.json','utf8')),trace={ticks:plan.ticks,controls:plan.controls},v=verifyDashCourseReplay(plan.seed,trace,180000);
 await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::int)) where id=$1",[dash.attempt_id,plan.seed]);await age(dash.attempt_id,180);
 const r=await send(dash.attempt_id,trace);assert.equal(r.reward_points,Math.floor(v.score*10/1400));assert.deepEqual(await send(dash.attempt_id,trace),r);console.log('DASH',trace.ticks,v.score,r.reward_points,r.tickets_awarded);
 await actor(B);
 const oldId=oldJigsaw.attempt_id;
 await db.query("update elf_arcade_private.attempts set expires_at=clock_timestamp()-interval '1 second' where id=$1",[oldId]);
 const resumed=await one('select public.elf_jigsaw_begin($1,$2,$3,$4)',['puzzle-01',8,randomUUID(),false]);
 assert.equal(resumed.challenge.generation,oldJigsaw.challenge.generation);assert.notEqual(resumed.attempt_id,oldId);
 assert.equal(resumed.reward_policy.jigsaw_reward_units,undefined);
 async function finishJigsaw(x,expected){const g=x.challenge.grid,trace=x.challenge.tokens.map((t,i)=>[t,Math.floor(i/g),i%g,0,0]),args=[x.attempt_id,x.challenge.generation,0,JSON.stringify(trace),'{}'],q='select public.elf_jigsaw_save($1,$2,$3,$4::jsonb,$5::jsonb)',before=await wallet(B),r=await one(q,args);assert.equal(r.result.reward_points,expected);assert.equal(r.result.tickets_awarded,expected/10);assert.deepEqual(await one(q,args),r);assert.equal(await wallet(B),before+expected/10);console.log('JIGSAW',g,r.result.reward_points);}
 await finishJigsaw(resumed,160);
 const newPuzzle=await one('select public.elf_jigsaw_begin($1,$2,$3,$4)',['puzzle-02',8,randomUUID(),false]);assert.deepEqual(newPuzzle.reward_policy.jigsaw_reward_units,[4,8,16,24,40,60]);assert.equal(newPuzzle.reward_policy.perfect_points,600);await finishJigsaw(newPuzzle,600);
 await actor(A);
 const s0=fs.readFileSync('tests/sql/elfington-arcade-shift-maze-regression.sql','utf8');await db.exec(s0.slice(s0.indexOf('create function public.test_arcade_maze_shape'),s0.indexOf('do $$declare')));
 const maze=await start(A,'shift-in-maze'),mazeTrace=await one('select public.test_arcade_maze_proof($1::jsonb)',[JSON.stringify(maze.challenge)]);
 assert(mazeTrace?.length);await age(maze.attempt_id,150);
 const mz=await one('select public.elf_arcade_finish($1,$2::jsonb)',[maze.attempt_id,JSON.stringify(mazeTrace)]);
 assert.equal(mz.reward_points,60+Math.floor(1440/(24+mazeTrace.length)));assert.deepEqual(await one('select public.elf_arcade_finish($1,$2::jsonb)',[maze.attempt_id,JSON.stringify(mazeTrace)]),mz);console.log('MAZE',mazeTrace.length,mz.reward_points,mz.tickets_awarded);
 const act=async(id,a,key=randomUUID())=>{await db.query("update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '1 second' where attempt_id=$1",[id]);return one('select public.elf_arcade_action($1,$2,$3::jsonb)',[id,key,JSON.stringify(a)]);};
 const secret=id=>one('select secret from elf_arcade_private.action_state where attempt_id=$1',[id]);
 const fleet=await start(A,'fleet-battle');const f=await secret(fleet.attempt_id);
 await act(fleet.attempt_id,{type:'setup',ships:[[0,1,2,3,4],[10,11,12,13],[20,21,22],[30,31,32],[40,41]]});let fr;
 for(const cell of f.enemy_fleet.flat()){fr=await act(fleet.attempt_id,{type:'fire',cell});if(fr.status==='finished')break;}
 assert.equal(fr.status,'finished');assert.equal(fr.result.reward_points,312);assert.equal(fr.result.tickets_awarded,31);console.log('FLEET',fr.result.reward_points,fr.result.tickets_awarded);
 const letter=await start(A,'santa-letter-sort');await act(letter.attempt_id,{type:'begin'});let lr;
 for(let i=0;i<30;i++){const q=await secret(letter.attempt_id);await db.query("update elf_arcade_private.action_state set secret=jsonb_set(secret,'{issued_ms}',to_jsonb(floor(extract(epoch from clock_timestamp())*1000)::bigint-300)) where attempt_id=$1",[letter.attempt_id]);lr=await act(letter.attempt_id,{type:'sort',zone:q.letter.zone});}
 for(let i=0;i<3;i++){const q=await secret(letter.attempt_id);await db.query("update elf_arcade_private.action_state set secret=jsonb_set(secret,'{issued_ms}',to_jsonb(floor(extract(epoch from clock_timestamp())*1000)::bigint-$2::bigint)) where attempt_id=$1",[letter.attempt_id,q.duration_ms+600]);lr=await act(letter.attempt_id,{type:'timeout'});}
 assert.equal(lr.status,'finished');assert.equal(lr.result.reward_points,Math.floor(lr.state.score/100));console.log('LETTER',lr.state.score,lr.result.reward_points,lr.result.tickets_awarded);
 await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '3 hours') where player_id=$1 and status<>'active'",[A]);
 await db.query("update elf_arcade_private.weekly set game_id='word-tiles' where week_start=elf_arcade_private.uk_week(now())");
 const word=await one('select public.elf_arcade_start_level($1,$2,$3)',['word-tiles',randomUUID(),3]);
 const lease=randomUUID();await one('select public.elf_arcade_run_open($1,$2)',[word.attempt_id,lease]);let wr,n=0;
 while(n<120){const q={...await secret(word.attempt_id)};delete q.cpu_rack;const m=await one('select elf_arcade_private.word_ai_choose($1::jsonb,$2)',[JSON.stringify(q),3]);wr=await act(word.attempt_id,m);n++;if(wr.status==='finished')break;}
 assert.equal(wr.status,'finished');const wm=wr.result.word_match,raw=Math.max(0,wm.player_score+Math.trunc(wm.player_score*.4)+wm.win_bonus);
 assert.equal(wr.result.reward_points,Math.floor(raw/2));assert.equal(wr.result.snowballs_awarded,Math.floor(wr.result.reward_points/10));assert.equal(wr.result.tickets_awarded,0);console.log('WORD',n,raw,wr.result.reward_points,wr.result.snowballs_awarded);
 for(const [game,raw,old,expected] of [['santa-letter-sort',35000,100,350],['fleet-battle',18,78,312],['shift-in-maze',6,16,108],['word-tiles',516,129,258]]){
  assert.equal(await one("select elf_arcade_private.economy_pilot_points($1,$2,'{}'::jsonb,$3)",[game,raw,old]),expected);
  assert.equal(await one("select elf_arcade_private.economy_pilot_points($1,$2,'{}'::jsonb,0)",[game,raw]),0);
 }
 await actor(A);await db.exec("update elf_resolution_private.config set enabled=true");
 // Run resolution accrual and central settlement at fixed synthetic Jan time.
 // This is a SQL settlement isolation check, not an additional legal replay.
 const ts0=Date.parse('2027-01-05T00:00:00Z'),ts=n=>new Date(ts0+n).toISOString();
 // Official preview adjustment is confined to the disposable fixture.
 await db.exec("update elf_resolution_private.config set starts_at=now()-interval '1 day',ends_at=now()+interval '2 days'");
 const chooseKeys=['give-gift','gym-workout','gym-stamina','sauna-relax','hydration-water'];await one("select public.elf_resolutions_choose($1::text[])",[chooseKeys]);
 await db.exec("update elf_resolution_private.config set starts_at='2027-01-01T00:00:00Z',ends_at='2027-02-01T00:00:00Z'");
 const evidence=[['gift','sent',B],['gym','run',null],['gym','jump',null],['sauna','relax',null],['hydration','water',null]];
 for(let n=0;n<=5;n++){
  if(n){const [k,a,target]=evidence[n-1];await one("select elf_resolution_private.record_at($1,$2,$3,$4,$5,$6::timestamptz)",[A,k,randomUUID(),a,target,ts(n*3600000)]);}
  const g=await start(A,'christmas-dash');await db.query("update elf_arcade_private.attempts set reward_kind='ticket',weekly_exclusive=false where id=$1",[g.attempt_id]);
  await one(`select to_jsonb(elf_arcade_private.complete_ranked(r,5600,'{"reward_ticks":1000,"terminal":"crash"}'::jsonb,$2::timestamptz,true)) from elf_arcade_private.attempts r where id=$1`,[g.attempt_id,ts(n*3600000+1000)]);
  const rec=await one("select elf_arcade_private.finish_receipt(r) from elf_arcade_private.attempts r where id=$1",[g.attempt_id]);
  assert.equal(rec.reward_points,40);assert.equal(rec.tickets_awarded,[4,8,12,16,20,40][n]);assert.equal(rec.snowballs_awarded,0);
 }
 const f2=await start(A,'christmas-dash');await db.query("update elf_arcade_private.attempts set reward_kind='snowball',weekly_exclusive=true,weekly_uncapped=true where id=$1",[f2.attempt_id]);await one(`select to_jsonb(elf_arcade_private.complete_ranked(r,5600,'{"reward_ticks":1000,"terminal":"crash"}'::jsonb,'2027-01-05T23:59:00Z',true)) from elf_arcade_private.attempts r where id=$1`,[f2.attempt_id]);const receipt=await one("select elf_arcade_private.finish_receipt(r) from elf_arcade_private.attempts r where id=$1",[f2.attempt_id]);assert.equal(receipt.snowballs_awarded,4);assert.equal(receipt.tickets_awarded,0);assert.equal(receipt.resolution_bonus,undefined);
 console.log('PASS all six approved resolution tiers on calibrated base and featured exclusive without bonus');
 console.log('PASS old pin and historical wallets/receipts untouched, seven catalogue descriptors and Jigsaw generation resume, legal Cookie short/master/idle and Dash Edge/SQL receipt retries, four normalization and zero-point cases');
}finally{await db.close();}
