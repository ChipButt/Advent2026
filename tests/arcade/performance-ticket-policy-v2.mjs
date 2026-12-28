import {PGlite} from '@electric-sql/pglite';import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';import {rewardActivity,rewardActiveTicks} from '../../supabase/functions/_shared/arcade-reward-activity.mjs';import {createReplayHandler} from '../../supabase/functions/arcade-verify-replay/handler.mjs';
// Long idle gaps never unlock elapsed-time reward; one marker covers only its bounded window.
let activity=rewardActivity(7200,60);activity.mark(0);activity.mark(20);assert.equal(activity.ticks,320);
activity=rewardActivity(7200,60);activity.mark(0);activity.mark(20);activity.mark(7100);assert.equal(activity.ticks,720);
assert.equal(rewardActiveTicks('christmas-dash-replay-v1',{actions:[]},{ticks:7200}),0);
const db=new PGlite();await db.waitReady;
const files=['tests/sql/elfington-ammo-setup.sql', 'supabase/migrations/20261224090000_elfington_separate_snowballs.sql', 'supabase/migrations/20261224090500_elfington_refund_report.sql', 'supabase/migrations/20261225000500_elfington_arcade_ranked.sql', 'supabase/migrations/20261225000600_elfington_arcade_actions.sql', 'supabase/migrations/20261225000610_elfington_word_dictionary_part1.sql', 'supabase/migrations/20261225000611_elfington_word_dictionary_part2.sql', 'supabase/migrations/20261225000700_elfington_arcade_more_puzzles.sql', 'supabase/migrations/20261225000800_elfington_arcade_word_salad.sql', 'supabase/migrations/20261225000900_elfington_arcade_fourfold.sql', 'supabase/migrations/20261225001000_elfington_arcade_shift_maze.sql', 'supabase/migrations/20261225001100_elfington_arcade_festive_blocks.sql', 'supabase/migrations/20261225001200_elfington_arcade_weekly_bonus.sql', 'supabase/migrations/20261225001300_elfington_arcade_letter_sort.sql', 'supabase/migrations/20261225001400_elfington_arcade_jigsaw.sql', 'supabase/migrations/20261225001500_elfington_arcade_replay_gateway.sql', 'supabase/migrations/20261225001600_elfington_arcade_cookie_replay.sql', 'supabase/migrations/20261225001700_elfington_arcade_chimney_stack_replay.sql', 'supabase/migrations/20261225001800_elfington_arcade_sorting_replay.sql', 'supabase/migrations/20261225001900_elfington_arcade_knockdown_replay.sql', 'supabase/migrations/20261225002000_elfington_arcade_bubble_replay.sql', 'supabase/migrations/20261225002100_elfington_arcade_five_replays.sql', 'supabase/migrations/20261225002200_elfington_arcade_final_replays.sql', 'supabase/migrations/20261225002300_elfington_arcade_rotation.sql', 'supabase/migrations/20261225063240_elfington_uncapped_verified_ticket_rewards.sql'];
for(const f of files)await db.exec(fs.readFileSync(f,'utf8').replace(/^\\set.*$/gm,''));
await db.exec(fs.readFileSync('tests/sql/elfington-arcade-uncapped-policy.sql','utf8').replace(/^\\set.*$/gm,''));
const actor='00000000-0000-0000-0000-000000000015',session='10000000-0000-0000-0000-000000000015';
const one=async(sql,params=[])=>{const {rows}=await db.query(sql,params);assert(rows.length===1,sql);return Object.values(rows[0])[0]};
const before=await one("select balance from elf_admin_private.snowball_wallets where player_id=$1", [actor]);assert.equal(before,24);
await db.exec(fs.readFileSync('supabase/migrations/20261225234600_elfington_performance_ticket_policy_v2.sql','utf8'));await db.exec(fs.readFileSync('supabase/migrations/20261226000300_elfington_arcade_jigsaw_year_round.sql','utf8'));
const artIds=new Set(["arcade-01","arcade-02","arcade-03","arcade-04","arcade-05","arcade-06","arcade-07","arcade-08","arcade-09","arcade-10","arcade-11","arcade-12","arcade-13","arcade-14","arcade-15","arcade-16","arcade-17","arcade-18","arcade-19","arcade-20","arcade-21","arcade-22","arcade-23","arcade-24"]);for(let i=0;i<100;i++){const c=await one('select elf_arcade_private.jigsaw_challenge()');assert.equal(c.version,2);assert(artIds.has(c.picture));assert.equal(c.art_version,'arcade-year-round-v1');assert.equal(c.tokens.length,36);/* Historical v2 challenge IDs stay valid for stored receipts; their retired images are intentionally no longer shipped in v3. */assert(!fs.existsSync('games/arcade-ranked-jigsaw/assets/year-round/'+c.picture+'.webp'));const trace=c.tokens.map((token,i)=>[token,Math.floor(i/6),i%6,0,0]);assert.equal(await one('select elf_arcade_private.jigsaw_validate($1::jsonb,$2::jsonb)',[JSON.stringify(c),JSON.stringify(trace)]),true);assert.equal(await one('select elf_arcade_private.jigsaw_validate($1::jsonb,$2::jsonb)',[JSON.stringify({...c,picture:'medium-market'}),JSON.stringify(trace)]),false);assert.equal(await one('select elf_arcade_private.jigsaw_validate($1::jsonb,$2::jsonb)',[JSON.stringify(c),JSON.stringify(trace.slice(1))]),false)}console.log('100 historical v2 picture identities and exact 36-piece traces retained; obsolete ranked images removed; invalid ID and partial trace rejected.');
assert.equal(await one("select balance from elf_admin_private.snowball_wallets where player_id=$1",[actor]),before);
const old=await one("select public.elf_arcade_finish(attempt_id,trace) from public.test_arcade_uncapped");assert.equal(old.tickets_awarded,2);assert.equal(old.reward_policy.version,'flat-v1');
const catalog=await one('select public.elf_arcade_catalog()');assert.equal(catalog.games.length,28);assert(catalog.games.every(g=>g.ranked&&g.reward_policy?.version==='performance-v2'));assert.equal(catalog.daily_caps.tickets,null);assert.equal(catalog.daily_caps.snowballs,10);fs.writeFileSync('catalog-policy-fixture.json',JSON.stringify(catalog.games.map(g=>({id:g.id,label:g.label,reward_policy:g.reward_policy})),null,2));
assert.equal(await one("select has_function_privilege('authenticated','public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)','EXECUTE')"),false);
assert.equal(await one("select has_function_privilege('anon','elf_arcade_private.performance_units(jsonb,int,int,int,boolean)','EXECUTE')"),false);
assert.equal(await one("select has_function_privilege('authenticated','elf_arcade_private.earned_performance(elf_arcade_private.attempts,int,jsonb,boolean)','EXECUTE')"),false);
const cases=JSON.parse(fs.readFileSync('tests/arcade/replay-parent-goldens.json','utf8'));
const env=k=>({SUPABASE_URL:'https://fixture.supabase.co',SUPABASE_ANON_KEY:'fixture-anon',SUPABASE_SERVICE_ROLE_KEY:'fixture-service',ARCADE_ALLOWED_ORIGINS:'https://fixture.test'}[k]);
const calls=[];
const handler=createReplayHandler({env,fetchImpl:async(url,options)=>{
 const fn=url.split('/').pop(),a=JSON.parse(options.body);calls.push(fn);
 try{
  let row;if(fn==='elf_arcade_prepare_replay'){assert.equal(options.headers.apikey,'fixture-anon');row=await one('select public.elf_arcade_prepare_replay($1)',[a.p_attempt_id]);}
  else if(fn==='elf_arcade_commit_replay'){assert.equal(options.headers.apikey,'fixture-service');row=await one('select public.elf_arcade_commit_replay($1,$2,$3,$4::jsonb,$5,$6)',[a.p_attempt_id,a.p_actor,a.p_session,JSON.stringify(a.p_trace),a.p_score,a.p_ticks]);}
  else throw Error('Unexpected RPC '+fn);
  return Response.json(row)
 }catch(e){console.error('RPC ERROR',fn,e.message);return Response.json({error:e.message},{status:400})}
}});
const request=(attempt_id,trace)=>new Request('https://fixture.test/replay',{method:'POST',headers:{Origin:'https://fixture.test',Authorization:'Bearer fixture-owner','content-type':'application/json'},body:JSON.stringify({attempt_id,trace})});
const table=[];
async function start(g,seed,seconds){
 // Backdate fixture attempts to emulate actual elapsed native replay; never a live write.
 await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '3 hours') where player_id=$1 and status<>'active'",[actor]);
 const v=await one("select public.elf_arcade_start($1,$2)",[g,randomUUID()]);
 assert.equal(v.reward_policy.version,'performance-v2');
 const id=v.attempt_id;
 await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::bigint)),started_at=clock_timestamp()-make_interval(secs=>$3),expires_at=clock_timestamp()+interval '1 hour' where id=$1",[id,seed,seconds+2]);
 return {id,policy:v.reward_policy};
}
for(const {seed,trace,verified} of cases){
 const g=await one("select id from elf_arcade_private.games where validator=$1",[verified.version]);
 const scale=verified.version==='cookie-co-replay-v1'?1000:verified.version==='snow-shoveller-replay-v1'||verified.version==='workshop-watch-replay-v1'?20:verified.version==='village-hunt-replay-v1'?25:verified.version==='sweets-replay-v1'?4:60;
 const seconds=verified.ticks/scale;const {id,policy}=await start(g,seed,seconds);const walletBefore=await one('select balance from elf_admin_private.snowball_wallets where player_id=$1',[actor]);
 if(g==='christmas-dash'){const forged=await handler(request(id,{...trace,reward_ticks:7200}));assert.equal(forged.status,422);await db.query("update elf_arcade_private.attempts set last_verify_at=clock_timestamp()-interval '2 seconds' where id=$1",[id])}
 let res=await handler(request(id,trace));assert.equal(res.status,200,g+' '+await res.clone().text());const result=await res.json();
 const abort=['snow-shoveller-replay-v1','village-hunt-replay-v1','workshop-watch-replay-v1'].includes(verified.version)&&verified.terminal==='finished';
 if(abort){assert.equal(result.status,'abandoned');assert.equal(result.tickets_awarded,0);assert.equal(await one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[id]),0);assert.equal(await one('select balance from elf_admin_private.snowball_wallets where player_id=$1',[actor]),walletBefore);}
 else{
  assert.equal(result.status,'finished');assert.equal(result.score,verified.score);const expected=await one('select elf_arcade_private.performance_units($1::jsonb,$2,$3,$4,true)',[JSON.stringify(policy),verified.score,verified.ticks,verified.objective??null]);assert.equal(result.tickets_awarded,expected,g);assert.equal(await one('select balance from elf_admin_private.snowball_wallets where player_id=$1',[actor]),walletBefore+expected);
  const retry=await handler(request(id,trace));assert.equal(retry.status,200);assert.equal((await retry.json()).tickets_awarded,expected);assert.equal(await one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[id]),1);
 }
 table.push({g,score:verified.score,seconds:Number(seconds.toFixed(2)),tickets:result.tickets_awarded,status:result.status,ticketsPerMinute:Number((result.tickets_awarded*60/seconds).toFixed(2))});
 console.log('REPLAY',JSON.stringify(table.at(-1)));
}
assert.equal(await one("select count(*)::int from elf_arcade_private.receipts where amount<0 or amount>90"),0);
// Same aggregate verified points and ticks: splitting cannot increase payout.
const curves=catalog.games.filter(g=>g.reward_policy.mode==='score_time');
for(const {id,reward_policy:p} of curves){
 const q=p.score_step,t=p.ticks_step;
 for(const parts of [[1,1],[1,2,3],[9,1],[3,3,3]]){const sum=parts.reduce((a,b)=>a+b,0),params=JSON.stringify(p);
  const continuous=await one('select elf_arcade_private.performance_units($1::jsonb,$2,$3,null,true)',[params,sum*q,sum*t]);
  let split=0;for(const n of parts)split+=await one('select elf_arcade_private.performance_units($1::jsonb,$2,$3,null,true)',[params,n*q,n*t]);
  // Restrict comparison to the duration of a legal continuous run.
  if(sum<=p.max_tickets)assert(continuous>=split,id+' segmentation');
 }
}
console.log('SEGMENTATION all score/time games pass');
const village=catalog.games.find(g=>g.id==='christmas-village-hunt').reward_policy;assert.equal(await one('select elf_arcade_private.performance_units($1::jsonb,10000,1000,2,true)',[JSON.stringify(village)]),2);assert.equal(await one('select elf_arcade_private.performance_units($1::jsonb,40,1000,2,true)',[JSON.stringify(village)]),2);
// Repeated fragmented score/time, including nonmultiples and asymmetric performance.
for(const {id,reward_policy:p} of curves){
 const cases=await one(`select count(*)::int from generate_series(1,250) i
 where (elf_arcade_private.performance_units($1::jsonb,(i*39)%($2*6+1),(i*17)%($3*4+1),null,true)
 + elf_arcade_private.performance_units($1::jsonb,(i*81)%($2*6+1),(i*31)%($3*4+1),null,true))
 > elf_arcade_private.performance_units($1::jsonb,(i*39)%($2*6+1)+(i*81)%($2*6+1),(i*17)%($3*4+1)+(i*31)%($3*4+1),null,true)
 and (i*17)%($3*4+1)+(i*31)%($3*4+1)<=$3*$4`,[JSON.stringify(p),p.score_step,p.ticks_step,p.max_tickets]);assert.equal(cases,0,id)
}
// Server-owned puzzle full clear pays exactly one; earlier receipt remains unchanged.
let fresh=await start('mahjong',123,30);let board=await one('select challenge from elf_arcade_private.attempts where id=$1',[fresh.id]);let clearTrace=await one('select public.test_arcade_mahjong($1::jsonb)',[JSON.stringify(board)]);let clear=await one('select public.elf_arcade_finish($1,$2::jsonb)',[fresh.id,JSON.stringify(clearTrace)]);assert.equal(clear.tickets_awarded,1);assert.equal(clear.reward_policy.mode,'clear');
// Real authoritative action reducer: 4 valid dictionary plays, then pass (no active-time earning).
let word=await start('word-tiles',0,15);await db.query('update elf_arcade_private.action_state set secret=secret||$2::jsonb where attempt_id=$1',[word.id,JSON.stringify({rack:['C','A','T','D','O','G','S'],bag:['L','O','G','A','A','E','R','T','P','I','S','N','E','G','O','T','E','A']})]);
const plays=[
[{cell:111,slot:0,letter:'C'},{cell:112,slot:1,letter:'A'},{cell:113,slot:2,letter:'T'}],
[{cell:114,slot:3,letter:'S'}],
[{cell:126,slot:1,letter:'O'},{cell:141,slot:3,letter:'L'},{cell:156,slot:0,letter:'D'}],
[{cell:157,slot:1,letter:'O'},{cell:158,slot:0,letter:'G'}]];
let out,activeBefore=0;
async function action(id,body,wait=3,key=randomUUID()){
 await db.query('update elf_arcade_private.action_state set last_action_at=clock_timestamp()-make_interval(secs=>$2) where attempt_id=$1',[id,wait]);
 return one('select public.elf_arcade_action($1,$2,$3::jsonb)',[id,key,JSON.stringify(body)])
}
for(const tiles of plays)out=await action(word.id,{type:'play',tiles},3);
activeBefore=await one('select reward_active_ms from elf_arcade_private.action_state where attempt_id=$1',[word.id]);assert(activeBefore>=12000&&activeBefore<=13000);
for(let i=0;i<6;i++)out=await action(word.id,{type:'pass'},120);
assert.equal(out.status,'finished');assert.equal(out.result.tickets_awarded,1);assert.equal(await one('select reward_active_ms from elf_arcade_private.action_state where attempt_id=$1',[word.id]),activeBefore);
console.log('WORD real 4 scored plays / 6 passes, long idle passes paid no extra',out.result.score,out.result.tickets_awarded,activeBefore);
// Real Letter Sort authoritative correct routes and timeout penalties.
let letter=await start('santa-letter-sort',0,15);out=await action(letter.id,{type:'begin'},100);
for(let i=0;i<6;i++){let k=randomUUID(),act={type:'sort',zone:out.state.letter.zone};out=await action(letter.id,act,2,k);const t=await one('select reward_active_ms from elf_arcade_private.action_state where attempt_id=$1',[letter.id]);assert.equal((await one('select public.elf_arcade_action($1,$2,$3::jsonb)',[letter.id,k,JSON.stringify(act)])).seq,out.seq);assert.equal(await one('select reward_active_ms from elf_arcade_private.action_state where attempt_id=$1',[letter.id]),t)}
activeBefore=await one('select reward_active_ms from elf_arcade_private.action_state where attempt_id=$1',[letter.id]);assert(activeBefore>=12000&&activeBefore<13000);
for(let i=0;i<3;i++){await db.query("update elf_arcade_private.action_state set secret=jsonb_set(secret,'{issued_ms}',to_jsonb((floor(extract(epoch from clock_timestamp())*1000)-10000)::bigint)) where attempt_id=$1",[letter.id]);out=await action(letter.id,{type:'timeout'},100)}
assert.equal(out.status,'finished');assert.equal(out.result.tickets_awarded,1);assert.equal(await one('select reward_active_ms from elf_arcade_private.action_state where attempt_id=$1',[letter.id]),activeBefore);
console.log('LETTER actual 6 correct / 3 timeout, idempotence and no idle payout',out.result.score,out.result.tickets_awarded,activeBefore);
// Actual final legal block placement on a deterministic fixture; prior observed state is synthetic.
let blocks=await start('festive-blocks',0,60);let state=await one('select elf_arcade_private.blocks_new()');
for(let i=1;i<10;i++){state.board[0][i]='green';state.board[i][0]='blue'}
state={...state,tray:[{cells:[[0,0]],color:'red',used:false},{cells:[[0,0],[1,0]],color:'green',used:false},{cells:[[0,0],[0,1]],color:'yellow',used:false}],placements:59,score:500};
await db.query('update elf_arcade_private.action_state set secret=$2::jsonb,reward_active_ms=20000 where attempt_id=$1',[blocks.id,JSON.stringify(state)]);
out=await action(blocks.id,{type:'place',slot:0,row:0,col:0},100);
assert.equal(out.status,'finished');assert.equal(out.result.score,830);assert.equal(out.result.tickets_awarded,1);assert.equal(await one('select reward_active_ms from elf_arcade_private.action_state where attempt_id=$1',[blocks.id]),25000);
console.log('BLOCKS final authoritative legal placement / idle cap',out.result.score,out.result.tickets_awarded);
// Explicit abandonment never creates a receipt or credit.
let abandoned=await start('christmas-dash',1,1);await one('select public.elf_arcade_abandon($1)',[abandoned.id]);assert.equal(await one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[abandoned.id]),0);
console.log('PASS all extra real action and clear paths, exact repeated requests, capped idle and abandon.');
fs.writeFileSync('replay-performance-results.json',JSON.stringify(table,null,2));
await db.close();console.log('PASS full baseline, legacy preservation, 28 catalogs, verified Edge to SQL replay receipts, no live access.');
