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
await db.exec(fs.readFileSync('supabase/migrations/20261225234600_elfington_performance_ticket_policy_v2.sql','utf8'));
assert.equal(await one("select balance from elf_admin_private.snowball_wallets where player_id=$1",[actor]),before);
const old=await one("select public.elf_arcade_finish(attempt_id,trace) from public.test_arcade_uncapped");assert.equal(old.tickets_awarded,2);assert.equal(old.reward_policy.version,'flat-v1');

// Pin an old V2 attempt before migration. Its receipt still uses the old policy.
let legacyV2=await one("select public.elf_arcade_start('mahjong',$1)",[randomUUID()]);
await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where id=$1",[legacyV2.attempt_id]);
const baselineWallet=await one("select balance from elf_admin_private.snowball_wallets where player_id=$1",[actor]);
await db.exec(fs.readFileSync('supabase/migrations/20261226010300_elfington_score_ticket_policy_v3.sql','utf8'));
assert.equal(await one("select balance from elf_admin_private.snowball_wallets where player_id=$1",[actor]),baselineWallet);
const oldV2Trace=await one("select public.test_arcade_mahjong($1::jsonb)",[JSON.stringify(legacyV2.challenge)]);
const oldV2=await one('select public.elf_arcade_finish($1,$2::jsonb)',[legacyV2.attempt_id,JSON.stringify(oldV2Trace)]);
assert.equal(oldV2.reward_policy.version,'performance-v2');assert.equal(oldV2.tickets_awarded,1);assert.equal(oldV2.reward_points,null);
// Pin and complete V3 rows either side of migration. Keep ledger/receipt bytes stable.
const legacyV3=await one("select public.elf_arcade_start('mahjong',$1)",[randomUUID()]);
await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where id=$1",[legacyV3.attempt_id]);
const v3Trace=await one("select public.test_arcade_mahjong($1::jsonb)",[JSON.stringify(legacyV3.challenge)]);
const oldV3=await one('select public.elf_arcade_finish($1,$2::jsonb)',[legacyV3.attempt_id,JSON.stringify(v3Trace)]);
assert.equal(oldV3.reward_policy.version,'score-v3');assert.equal(oldV3.tickets_awarded,1);assert.equal(oldV3.reward_points,Math.floor(200*180000/(180000+oldV3.score)));
await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '3 hours' where player_id=$1 and status<>'active'",[actor]);
const pinnedV3=await one("select public.elf_arcade_start('mahjong',$1)",[randomUUID()]);
await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '35 seconds' where id=$1",[pinnedV3.attempt_id]);
const walletV3=await one("select balance from elf_admin_private.snowball_wallets where player_id=$1",[actor]);
await db.exec(fs.readFileSync('supabase/migrations/20261226011500_elfington_arcade_common_score_v4.sql','utf8'));
assert.equal(await one("select balance from elf_admin_private.snowball_wallets where player_id=$1",[actor]),walletV3);
await db.exec(fs.readFileSync('supabase/migrations/20261226011510_elfington_arcade_pinned_score_resume.sql','utf8'));
assert.deepEqual((await one('select public.elf_arcade_resume($1)',[pinnedV3.attempt_id])).reward_policy,pinnedV3.reward_policy);
if(process.env.ARCADE_PAUSE_TEST==='1')await db.exec(fs.readFileSync('supabase/migrations/20261226235959_elfington_arcade_ranked_pause.sql','utf8'));
const replayOldV3=await one('select public.elf_arcade_finish($1,$2::jsonb)',[legacyV3.attempt_id,JSON.stringify(v3Trace)]);
assert.deepEqual(replayOldV3,oldV3);
const pinnedTrace=await one("select public.test_arcade_mahjong($1::jsonb)",[JSON.stringify(pinnedV3.challenge)]);
const pinnedResult=await one('select public.elf_arcade_finish($1,$2::jsonb)',[pinnedV3.attempt_id,JSON.stringify(pinnedTrace)]);
assert.equal(pinnedResult.reward_policy.version,'score-v3');assert.equal(pinnedResult.tickets_awarded,1);
const normalizedPoints=(policy,raw)=>Math.floor((policy.points_basis==='native'?raw:Math.floor(policy.points_scale*policy.benchmark/(policy.benchmark+raw)))*10/policy.raw_score_step);
const catalog=await one('select public.elf_arcade_catalog()');
assert.equal(catalog.games.length,28);assert(catalog.games.every(g=>g.ranked&&g.reward_policy?.version==='score-v4'&&g.reward_policy.score_step===10&&g.reward_policy.summary==='1 Ticket per 10 points.'&&g.score_unit==='points'&&g.ranking==='desc'&&g.reward_per_clear===null));
assert.equal(catalog.daily_caps.tickets,null);assert.equal(catalog.daily_caps.snowballs,10);
fs.writeFileSync('common-score-catalog-fixture.json',JSON.stringify(catalog.games.map(g=>({id:g.id,label:g.label,score_unit:g.score_unit,reward_policy:g.reward_policy})),null,2));
for(const role of ['anon','authenticated','service_role']){for(const fn of ['elf_arcade_private.score_policy(text,text)','elf_arcade_private.score_reward_points(jsonb,int,boolean)','elf_arcade_private.common_score_policy(text,text)','elf_arcade_private.common_points(jsonb,int)','elf_arcade_private.public_arcade_score(elf_arcade_private.attempts)','elf_arcade_private.arcade_game_stat(elf_arcade_private.attempts)'])assert.equal(await one("select has_function_privilege($1,$2,'EXECUTE')",[role,fn]),false);}
assert.equal(await one("select has_function_privilege('authenticated','public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)','EXECUTE')"),false);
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
 assert.equal(v.reward_policy.version,'score-v4');
 assert.deepEqual((await one('select public.elf_arcade_resume($1)',[v.attempt_id])).reward_policy,v.reward_policy);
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
  assert.equal(result.status,'finished');assert.equal(await one('select score from elf_arcade_private.attempts where id=$1',[id]),verified.score);const expected=Math.floor(verified.score/policy.raw_score_step);assert.equal(result.reward_points,normalizedPoints(policy,verified.score),g+' normalized points');assert.equal(result.score,result.reward_points);assert.equal(result.tickets_awarded,expected,g);assert.equal(await one('select balance from elf_admin_private.snowball_wallets where player_id=$1',[actor]),walletBefore+expected);
  const retry=await handler(request(id,trace));assert.equal(retry.status,200);assert.equal((await retry.json()).tickets_awarded,expected);assert.equal(await one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[id]),1);
 }
 table.push({g,rawScore:verified.score,score:result.score??null,seconds:Number(seconds.toFixed(2)),tickets:result.tickets_awarded,status:result.status,ticketsPerMinute:Number((result.tickets_awarded*60/Math.max(10,seconds)).toFixed(2))});
 console.log('REPLAY',JSON.stringify(table.at(-1)));
}
assert.equal(await one("select count(*)::int from elf_arcade_private.receipts where amount<0 or amount>1000000"),0);

// Score conversion has no reward-timing input. For equal aggregate raw points,
// floor((a+b)/q) >= floor(a/q)+floor(b/q), exactly and without a payout cap.
const scored=catalog.games.filter(g=>g.reward_policy.points_basis==='native');
for(const {id,reward_policy:p} of scored){
 const q=p.raw_score_step;
 const mismatches=await one('select count(*)::int from generate_series(1,1000) i where (((i*39)%($1*6+1))/$1+((i*81)%($1*6+1))/$1)>(((i*39)%($1*6+1))+((i*81)%($1*6+1)))/$1',[q]);assert.equal(mismatches,0,id);
 assert.equal(await one('select elf_arcade_private.score_reward_points($1::jsonb,$2,true)',[JSON.stringify(p),q*3+1]),q*3+1);
 assert.equal(await one('select elf_arcade_private.score_reward_points($1::jsonb,$2,false)',[JSON.stringify(p),q*3+1]),0);
}
const normalized=catalog.games.filter(g=>g.reward_policy.points_basis!=='native');
for(const {id,reward_policy:p} of normalized){
 assert.equal(p.score_step,10);assert.equal(p.raw_score_step,100);assert(p.benchmark>0);
 const points=async score=>one('select elf_arcade_private.score_reward_points($1::jsonb,$2,true)',[JSON.stringify(p),score]);
 assert(await points(Math.floor(p.benchmark/2))>await points(p.benchmark));
 assert(await points(p.benchmark)>await points(p.benchmark*2));
 assert(await points(p.benchmark)>=100);
 assert.equal(await points(0),0);
 assert.equal(await one('select elf_arcade_private.score_reward_points($1::jsonb,$2,false)',[JSON.stringify(p),1]),0);
}
for(const {id,reward_policy:p} of catalog.games){
 const q=p.raw_score_step;
 const bad=await one('select count(*)::int from generate_series(0,10000) i where elf_arcade_private.common_points(jsonb_build_object(\'score_step\',$1::int),i*97)/10<>(i*97)/$1::int',[q]);assert.equal(bad,0,id);
 if(p.points_basis==='native'){
 const bad2=await one('select count(*)::int from generate_series(1,1000) i where elf_arcade_private.common_points(jsonb_build_object(\'score_step\',$1::int),(i*39)%($1*6+1))/10+elf_arcade_private.common_points(jsonb_build_object(\'score_step\',$1::int),(i*81)%($1*6+1))/10 > elf_arcade_private.common_points(jsonb_build_object(\'score_step\',$1::int),((i*39)%($1*6+1))+((i*81)%($1*6+1)))/10',[q]);assert.equal(bad2,0,id);
 }
}
for(const [raw,arcade,tickets] of [[33500,134,13],[2250,9,0],[2500,10,1]]){
 const points=await one("select elf_arcade_private.common_points(jsonb_build_object('score_step',2500),$1)",[raw]);assert.equal(points,arcade);assert.equal(Math.floor(points/10),tickets);
}
console.log('All 28 common score descriptors, 280,028 payout equivalence cases, 19,000 segmentation cases, and 134→13/9→0/10→1 passed');
let fresh=await start('mahjong',123,30);let board=await one('select challenge from elf_arcade_private.attempts where id=$1',[fresh.id]);let clearTrace=await one('select public.test_arcade_mahjong($1::jsonb)',[JSON.stringify(board)]);let clear=await one('select public.elf_arcade_finish($1,$2::jsonb)',[fresh.id,JSON.stringify(clearTrace)]);assert.equal(clear.tickets_awarded,1);assert.equal(clear.reward_policy.points_basis,'verified_ms');assert.equal(clear.reward_points,normalizedPoints(fresh.policy,clear.game_stat.value));assert.equal(clear.score,clear.reward_points);
assert(clear.game_stat.value>15000,'Verified clear time remains separately available');assert.equal(clear.game_stat.unit,'ms');assert.equal((await one('select public.elf_arcade_finish($1,$2::jsonb)',[fresh.id,JSON.stringify(clearTrace)])).reward_points,clear.reward_points);
let jig=await start('jigsaw',10,30),jboard=await one('select challenge from elf_arcade_private.attempts where id=$1',[jig.id]);
let jtrace=jboard.tokens.map((token,id)=>[token,Math.floor(id/6),id%6,0,0]);
let jres=await one('select public.elf_arcade_finish($1,$2::jsonb)',[jig.id,JSON.stringify(jtrace)]);
assert.equal(jres.status,'finished');assert.equal(jres.tickets_awarded,2);assert.equal(jres.reward_points,normalizedPoints(jig.policy,jres.game_stat.value));assert.equal(jres.score,jres.reward_points);
console.log('Normalized actual Mahjong/Jigsaw scores',clear.score,clear.reward_points,clear.tickets_awarded,jres.score,jres.reward_points,jres.tickets_awarded);

// Exact additional puzzle completion paths. Fixture-only source templates/secret
// inspection supply legal test inputs; no answer-bearing data is exposed in app APIs.
async function puzzle(game,seconds,traceFor){
 const {id,policy}=await start(game,0,seconds),c=await one('select challenge from elf_arcade_private.attempts where id=$1',[id]);
 const trace=await traceFor(c,id);
 const r=await one('select public.elf_arcade_finish($1,$2::jsonb)',[id,JSON.stringify(trace)]);
 assert.equal(r.status,'finished',game);assert.equal(r.reward_points,normalizedPoints(policy,r.game_stat.value),game);assert.equal(r.score,r.reward_points);
 assert.equal(r.tickets_awarded,Math.floor(r.reward_points/policy.score_step),game);assert.equal((await one('select public.elf_arcade_finish($1,$2::jsonb)',[id,JSON.stringify(trace)])).reward_points,r.reward_points);
 console.log('PUZZLE',game,r.score,r.reward_points,r.tickets_awarded);return r;
}
function stars(c){const find=(row,used,regions,out)=>{if(row===c.n)return out;for(let col=0;col<c.n;col++){const i=row*c.n+col,region=c.a[i];if(used.has(col)||regions.has(region)||out.length&&Math.abs(out.at(-1)%c.n-col)<=1)continue;const x=find(row+1,new Set([...used,col]),new Set([...regions,region]),[...out,i]);if(x)return x}return null};return find(0,new Set(),new Set(),[])}
await puzzle('star-battle',60,c=>{const t=stars(c);assert(t);return t});
function potion(c){const stack=[{b:c.bottles,path:[]}],seen=new Set();while(stack.length){const {b,path}=stack.pop(),key=JSON.stringify(b);if(seen.has(key)||path.length>100)continue;seen.add(key);if(b.every(v=>!v.length||v.length===4&&v.every(x=>x===v[0])))return path;
 for(let i=0;i<b.length;i++)for(let j=0;j<b.length;j++){if(i===j||!b[i].length||b[j].length>=4||b[j].length&&b[j].at(-1)!==b[i].at(-1))continue;const x=b.map(v=>v.slice()),color=x[i].at(-1);while(x[i].length&&x[i].at(-1)===color&&x[j].length<4)x[j].push(x[i].pop());stack.push({b:x,path:[...path,[i,j]]})}
 }throw Error('Fixture potion solve failed')}
await puzzle('christmas-potion-sort',90,c=>potion(c));
await puzzle('ice-links',120,async(c,id)=>{const template=await one('select board from elf_arcade_private.ice_templates order by id limit 1');const fixture={version:1,level:'medium',nodes:template[0].map(([x,y,n])=>({x,y,n})),edges:template[1].map(([a,b,_,cross])=>({a,b,cross}))};await db.query('update elf_arcade_private.attempts set challenge=$2::jsonb where id=$1',[id,JSON.stringify(fixture)]);return template[1].map(x=>x[2])});
await puzzle('santas-arrow-escape',60,async(c)=>{let paths=c.paths.slice(),trace=[];while(paths.length){let found=false;for(const p of paths){if(await one('select elf_arcade_private.arrow_free($1::jsonb,$2::jsonb,$3::jsonb)',[JSON.stringify(c),JSON.stringify(paths),JSON.stringify(p)])){trace.push(p.id);paths=paths.filter(x=>x.id!==p.id);found=true;break}}assert(found,'Arrow challenge has a legal next escape')}return trace});
await puzzle('shift-in-maze',90,async(c,id)=>{const {rows}=await db.query('select board,proof from elf_arcade_private.maze_templates order by id limit 1');await db.query('update elf_arcade_private.attempts set challenge=$2::jsonb where id=$1',[id,JSON.stringify(rows[0].board)]);return rows[0].proof});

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
activeBefore=await one('select reward_active_ms from elf_arcade_private.action_state where attempt_id=$1',[word.id]);assert.equal(activeBefore,0);
for(let i=0;i<6;i++)out=await action(word.id,{type:'pass'},120);
assert.equal(out.status,'finished');assert.equal(out.result.tickets_awarded,0);assert.equal(out.result.reward_points,out.result.score);assert.equal(await one('select reward_active_ms from elf_arcade_private.action_state where attempt_id=$1',[word.id]),activeBefore);
console.log('WORD real 4 scored plays / 6 passes, long idle passes paid no extra',out.result.score,out.result.tickets_awarded,activeBefore);

async function expectActionResult(game,result,policy){assert.equal(result.status,'finished',game);const d=result.result;assert.deepEqual(result.reward_policy,policy);const raw=await one('select score from elf_arcade_private.attempts where id=$1',[d.attempt_id]);assert.equal(d.reward_points,normalizedPoints(policy,raw),game);assert.equal(d.score,d.reward_points);if(policy.points_basis!=='native')assert.equal(d.game_stat.value,raw);else assert.equal(d.game_stat,undefined);assert.equal(d.tickets_awarded,Math.floor(d.reward_points/policy.score_step),game);console.log('ACTION',game,d.score,d.reward_points,d.tickets_awarded)}
let salad=await start('word-salad',1,60),secret=await one('select secret from elf_arcade_private.action_state where attempt_id=$1',[salad.id]);for(const answer of secret.answers)out=await action(salad.id,{type:'word',path:answer.paths[0]});await expectActionResult('word-salad',out,salad.policy);
let ff=await start('fourfold',2,60);secret=await one('select secret from elf_arcade_private.action_state where attempt_id=$1',[ff.id]);out=await action(ff.id,{type:'unlock',answer:secret.tiles.find(t=>t.id===secret.sealed_id).word});for(const group of secret.groups)out=await action(ff.id,{type:'group',tiles:group.tiles});await expectActionResult('fourfold',out,ff.policy);
let fleet=await start('fleet-battle',3,60);secret=await one('select secret from elf_arcade_private.action_state where attempt_id=$1',[fleet.id]);out=await action(fleet.id,{type:'setup',ships:[[0,1,2,3,4],[10,11,12,13],[20,21,22],[30,31,32],[40,41]]});
for(const cell of secret.enemy_fleet.flat())out=await action(fleet.id,{type:'fire',cell});await expectActionResult('fleet-battle',out,fleet.policy);

// Replay all six calibrated Word Tiles trials via public authoritative action
// reducer. Initial racks/bags are synthetic fixtures, not live player secrets.
const wordProofs=JSON.parse(fs.readFileSync('tests/arcade/score-word-traces.json','utf8')),wordTable=[];
for(const proof of wordProofs){const trial=await start('word-tiles',0,120);await db.query('update elf_arcade_private.action_state set secret=$2::jsonb where attempt_id=$1',[trial.id,JSON.stringify(proof.initial)]);for(const act of proof.actions)out=await action(trial.id,act,3);
 assert.equal(out.result.score,normalizedPoints(trial.policy,proof.score));await expectActionResult('word-tiles',out,trial.policy);wordTable.push({score:proof.score,tickets:out.result.tickets_awarded});
}
fs.writeFileSync('common-score-word-results.json',JSON.stringify(wordTable,null,2));

// Real Letter Sort authoritative correct routes and timeout penalties.
let letter=await start('santa-letter-sort',0,15);out=await action(letter.id,{type:'begin'},100);
for(let i=0;i<6;i++){let k=randomUUID(),act={type:'sort',zone:out.state.letter.zone};out=await action(letter.id,act,2,k);const t=await one('select reward_active_ms from elf_arcade_private.action_state where attempt_id=$1',[letter.id]);assert.equal((await one('select public.elf_arcade_action($1,$2,$3::jsonb)',[letter.id,k,JSON.stringify(act)])).seq,out.seq);assert.equal(await one('select reward_active_ms from elf_arcade_private.action_state where attempt_id=$1',[letter.id]),t)}
activeBefore=await one('select reward_active_ms from elf_arcade_private.action_state where attempt_id=$1',[letter.id]);assert.equal(activeBefore,0);
for(let i=0;i<3;i++){await db.query("update elf_arcade_private.action_state set secret=jsonb_set(secret,'{issued_ms}',to_jsonb((floor(extract(epoch from clock_timestamp())*1000)-10000)::bigint)) where attempt_id=$1",[letter.id]);out=await action(letter.id,{type:'timeout'},100)}
assert.equal(out.status,'finished');assert.equal(out.result.tickets_awarded,0);assert.equal(out.result.reward_points,out.result.score);assert.equal(await one('select reward_active_ms from elf_arcade_private.action_state where attempt_id=$1',[letter.id]),activeBefore);
console.log('LETTER actual 6 correct / 3 timeout, idempotence and no idle payout',out.result.score,out.result.tickets_awarded,activeBefore);
// A strong 30-letter complete shift unlocks score-scaled reward. The same
// exact event acknowledgements cannot double-credit.
let fullLetter=await start('santa-letter-sort',0,60);out=await action(fullLetter.id,{type:'begin'},1);
for(let i=0;i<30;i++)out=await action(fullLetter.id,{type:'sort',zone:out.state.letter.zone},1);
await expectActionResult('santa-letter-sort',out,fullLetter.policy);assert(out.result.tickets_awarded>=1);
// Actual final legal block placement on a deterministic fixture; prior observed state is synthetic.
let blocks=await start('festive-blocks',0,60);let state=await one('select elf_arcade_private.blocks_new()');
for(let i=1;i<10;i++){state.board[0][i]='green';state.board[i][0]='blue'}
state={...state,tray:[{cells:[[0,0]],color:'red',used:false},{cells:[[0,0],[1,0]],color:'green',used:false},{cells:[[0,0],[0,1]],color:'yellow',used:false}],placements:59,score:500};
await db.query('update elf_arcade_private.action_state set secret=$2::jsonb,reward_active_ms=20000 where attempt_id=$1',[blocks.id,JSON.stringify(state)]);
out=await action(blocks.id,{type:'place',slot:0,row:0,col:0},100);
assert.equal(out.status,'finished');assert.equal(out.result.score,normalizedPoints(blocks.policy,830));assert.equal(out.result.tickets_awarded,0);assert.equal(out.result.reward_points,out.result.score);assert.equal(await one('select reward_active_ms from elf_arcade_private.action_state where attempt_id=$1',[blocks.id]),20000);
console.log('BLOCKS final authoritative legal placement / idle cap',out.result.score,out.result.tickets_awarded);

const neutral=JSON.parse(fs.readFileSync('tests/arcade/score-neutral-probes.json','utf8'));
for(const [name,values] of Object.entries(neutral)){
 const probe=values.reduce((m,v)=>v.score>m.score?v:m,values[0]);const game=name==='dash'?'christmas-dash':name==='ski'?'tiny-ski-run':name==='chimney-replay-v1'?'chimney-drop-in':'present-stack';
 const {id}=await start(game,probe.seed,probe.ticks/60);
 const res=await handler(request(id,{ticks:probe.ticks,actions:[]}));assert.equal(res.status,200,game+' '+await res.clone().text());const out=await res.json();assert.equal(out.tickets_awarded,0,game);assert.equal(out.reward_points,0,game);
 console.log('IDLE',game,probe.score,out.tickets_awarded);
}
const idleCases=JSON.parse(fs.readFileSync('tests/arcade/score-idle-cases.json','utf8'));
for(const {seed,trace,verified} of idleCases){
 const game=await one("select id from elf_arcade_private.games where validator=$1",[verified.version]);const sec=verified.ticks/(verified.version==='village-hunt-replay-v1'?25:20),{id,policy}=await start(game,seed,sec);
 const res=await handler(request(id,trace));assert.equal(res.status,200,game+' '+await res.clone().text());const got=await res.json();assert.equal(got.status,'finished');
 assert.equal(got.tickets_awarded,Math.floor(verified.score/policy.raw_score_step));
 console.log('EARNED PROGRESS',game,verified.score,got.tickets_awarded);
}

const stackTraces=JSON.parse(fs.readFileSync('tests/arcade/score-stack-traces.json','utf8')),stackTable=[];
for(const [i,entry] of stackTraces.entries()){
 const {seed,trace,verified}=entry,seconds=verified.ticks/60,{id,policy}=await start('present-stack',seed,seconds);
 const r=await handler(request(id,trace));assert.equal(r.status,200,'Stack '+i+' '+await r.clone().text());const got=await r.json();
 assert.equal(got.status,'finished');assert.equal(got.score,normalizedPoints(policy,verified.score));assert.equal(got.reward_points,got.score);
 assert.equal(got.tickets_awarded,Math.floor(verified.score/policy.raw_score_step));
 stackTable.push({seed,strategy:i<12?'continuous':'early natural loss',seconds:Number(seconds.toFixed(2)),score:got.score,rawScore:verified.score,tickets:got.tickets_awarded,pace:got.tickets_awarded*60/Math.max(10,seconds)});
}
for(let i=0;i<12;i++)assert(stackTable[i].pace+1e-9>=stackTable[i+12].pace,'Stack early-natural-loss rate inversion '+i);
fs.writeFileSync('common-score-stack-results.json',JSON.stringify(stackTable,null,2));console.log('24 actual Stack sustained-vs-early terminal receipts passed');
// Explicit abandonment never creates a receipt or credit.
let abandoned=await start('christmas-dash',1,1);await one('select public.elf_arcade_abandon($1)',[abandoned.id]);assert.equal(await one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[abandoned.id]),0);
console.log('PASS all extra real action and clear paths, exact repeated requests, capped idle and abandon.');
fs.writeFileSync('common-score-replay-results.json',JSON.stringify(table,null,2));
for(const game of catalog.games){
 const lb=await one('select public.elf_arcade_leaderboard($1,25)',[game.id]);assert.equal(lb.score_unit,'points');
 for(const row of lb.rows){assert.equal(row.score_unit,'points');assert(Number.isInteger(row.score));assert.equal(row.raw_score,undefined);if(game.reward_policy.points_basis!=='native')assert(row.game_stat?.value>0);}
 const best=await one("select max(elf_arcade_private.public_arcade_score(t)) from elf_arcade_private.attempts t where game_id=$1 and player_id=$2 and status='finished'",[game.id,actor]);assert.equal(lb.personal_best,best);
}
// Rank same visible whole points by original exact performance; ties remain ties.
const a1='00000000-0000-0000-0000-000000000001',a2='00000000-0000-0000-0000-000000000002';
async function fixtureRank(player,game,raw,points){
 await db.query(`insert into elf_arcade_private.attempts(player_id,request_id,game_id,validator,challenge,started_at,expires_at,uk_day,reward_kind,reward_amount,reward_policy,status,completed_at,score,trace,reward_points)
 select $1,$2,id,validator,'{}'::jsonb,now()-interval '1 hour',now()+interval '1 hour',current_date,'ticket',reward,'score-v4','finished',now(),$4,'{}'::jsonb,$5 from elf_arcade_private.games where id=$3`,[player,randomUUID(),game,raw,points]);
}
await fixtureRank(a1,'christmas-dash',33500,134);await fixtureRank(a2,'christmas-dash',33600,134);
let ranking=await one("select public.elf_arcade_leaderboard('christmas-dash',25)");
let r1=ranking.rows.find(r=>r.player_id===a1),r2=ranking.rows.find(r=>r.player_id===a2);
assert.equal(r1.score,134);assert.equal(r2.score,134);assert(r2.rank<r1.rank);assert(!('raw_score'in r1));
await fixtureRank(a1,'christmas-dash',33600,134);ranking=await one("select public.elf_arcade_leaderboard('christmas-dash',25)");
assert.equal(ranking.rows.find(r=>r.player_id===a1).rank,ranking.rows.find(r=>r.player_id===a2).rank);
await fixtureRank(a1,'mahjong',30000,17);await fixtureRank(a2,'mahjong',31000,17);
ranking=await one("select public.elf_arcade_leaderboard('mahjong',25)");
r1=ranking.rows.find(r=>r.player_id===a1);r2=ranking.rows.find(r=>r.player_id===a2);assert.equal(r1.score,17);assert.equal(r2.score,17);assert(r1.rank<r2.rank);assert.deepEqual(r1.game_stat,{unit:'ms',value:30000});
console.log('Native higher-is-better and timed lower-is-better raw tie-break and exact ties verified');
await db.close();console.log('PASS full baseline, legacy preservation, 28 common-score catalogs/leaderboards, verified Edge to SQL replay receipts, no live access.');
