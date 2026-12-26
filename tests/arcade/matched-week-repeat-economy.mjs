import {PGlite} from '@electric-sql/pglite';import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
const db=new PGlite();await db.waitReady;
const files=['tests/sql/elfington-ammo-setup.sql', 'supabase/migrations/20261224090000_elfington_separate_snowballs.sql', 'supabase/migrations/20261224090500_elfington_refund_report.sql', 'supabase/migrations/20261225000500_elfington_arcade_ranked.sql', 'supabase/migrations/20261225000600_elfington_arcade_actions.sql', 'supabase/migrations/20261225000610_elfington_word_dictionary_part1.sql', 'supabase/migrations/20261225000611_elfington_word_dictionary_part2.sql', 'supabase/migrations/20261225000700_elfington_arcade_more_puzzles.sql', 'supabase/migrations/20261225000800_elfington_arcade_word_salad.sql', 'supabase/migrations/20261225000900_elfington_arcade_fourfold.sql', 'supabase/migrations/20261225001000_elfington_arcade_shift_maze.sql', 'supabase/migrations/20261225001100_elfington_arcade_festive_blocks.sql', 'supabase/migrations/20261225001200_elfington_arcade_weekly_bonus.sql', 'supabase/migrations/20261225001300_elfington_arcade_letter_sort.sql', 'supabase/migrations/20261225001400_elfington_arcade_jigsaw.sql', 'supabase/migrations/20261225001500_elfington_arcade_replay_gateway.sql', 'supabase/migrations/20261225001600_elfington_arcade_cookie_replay.sql', 'supabase/migrations/20261225001700_elfington_arcade_chimney_stack_replay.sql', 'supabase/migrations/20261225001800_elfington_arcade_sorting_replay.sql', 'supabase/migrations/20261225001900_elfington_arcade_knockdown_replay.sql', 'supabase/migrations/20261225002000_elfington_arcade_bubble_replay.sql', 'supabase/migrations/20261225002100_elfington_arcade_five_replays.sql', 'supabase/migrations/20261225002200_elfington_arcade_final_replays.sql', 'supabase/migrations/20261225002300_elfington_arcade_rotation.sql', 'supabase/migrations/20261225063240_elfington_uncapped_verified_ticket_rewards.sql'];
for(const f of files)await db.exec(fs.readFileSync(f,'utf8').replace(/^\\set.*$/gm,''));
await db.exec(fs.readFileSync('tests/sql/elfington-arcade-uncapped-policy.sql','utf8').replace(/^\\set.*$/gm,''));
for(const f of ['20261225234600_elfington_performance_ticket_policy_v2.sql','20261226010300_elfington_score_ticket_policy_v3.sql','20261226011500_elfington_arcade_common_score_v4.sql','20261226011510_elfington_arcade_pinned_score_resume.sql','20261226235959_elfington_arcade_ranked_pause.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
const one=async(sql,params=[])=>{const {rows}=await db.query(sql,params);assert.equal(rows.length,1,sql);return Object.values(rows[0])[0]};
const A='00000000-0000-0000-0000-000000000001',B='00000000-0000-0000-0000-000000000002',OLD='00000000-0000-0000-0000-000000000015';
async function actor(a){await one("select set_config('request.jwt.claim.sub',$1,false)",[a]);await one("select set_config('request.jwt.claim.session_id',$1,false)",['1'+a.slice(1)])}
async function prior(a){await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '3 hours') where player_id=$1 and status<>'active'",[a])}
async function start(a,g){await actor(a);await prior(a);return one('select public.elf_arcade_start($1,$2)',[g,randomUUID()])}
async function abort(a,id){await actor(a);return one('select public.elf_arcade_abandon($1)',[id])}
async function age(id,sec){await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-make_interval(secs=>$2),expires_at=clock_timestamp()+interval '1 hour' where id=$1",[id,sec])}
function optimal(b){const key=b=>b.map(x=>x.join(',')).sort().join('|'),q=[{b,path:[]}],seen=new Set([key(b)]);for(let j=0;j<q.length;j++){let {b,path}=q[j];if(b.every(v=>!v.length||v.length===4&&v.every(x=>x===v[0])))return path;for(let i=0;i<6;i++){const a=b[i];if(!a.length)continue;const c=a.at(-1);for(let z=0;z<6;z++){let d=b[z];if(z===i||d.length===4||(d.length&&d.at(-1)!==c))continue;let n=0;while(n<a.length&&a[a.length-1-n]===c&&d.length+n<4)n++;if(!n)continue;let next=b.map(v=>v.slice());next[z].push(...next[i].splice(-n));const k=key(next);if(!seen.has(k)){seen.add(k);q.push({b:next,path:[...path,[i,z]]})}}}}throw Error('unsolvable')}

import {createReplayHandler} from '../../supabase/functions/arcade-verify-replay/handler.mjs';
import {createSweets} from '../../supabase/functions/_shared/arcade-sweets-engine-v1.mjs';
await actor(OLD);await one('select public.elf_arcade_finish(attempt_id,trace) from public.test_arcade_uncapped');
await db.exec(fs.readFileSync('supabase/migrations/20261227000000_elfington_matched_week_fairness.sql','utf8'));
const table=[];
const min=g=>one('select min_ms from elf_arcade_private.games where id=$1',[g]);
const wallet=a=>one("select coalesce((select balance from elf_admin_private.snowball_wallets where player_id=$1),0)",[a]);
async function fresh(g,a=A){await actor(a);return one('select public.elf_arcade_start($1,$2)',[g,randomUUID()])}
async function backdateLast(a=A){await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '10.05 seconds') where player_id=$1 and status<>'active'",[a])}
async function quickQuit(){await prior(A);let first=await fresh('christmas-potion-sort'),before=await wallet(A);await abort(A,first.attempt_id);
 await assert.rejects(fresh('christmas-potion-sort'),/Please wait before starting another ranked game/);assert.equal(await wallet(A),before);
 for(let i=0;i<3;i++){await backdateLast();let t=await fresh('christmas-potion-sort');assert.deepEqual(t.challenge,first.challenge);await abort(A,t.attempt_id);assert.equal(await one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[t.attempt_id]),0)}
 console.log('Fast quit/start rejected; 3 paced quit/restarts same board, zero tickets.');}
await quickQuit();
function stars(c){const find=(r,used,regs,out)=>{if(r===c.n)return out;for(let j=0;j<c.n;j++){const i=r*c.n+j,k=c.a[i];if(used.has(j)||regs.has(k)||out.length&&Math.abs(out.at(-1)%c.n-j)<=1)continue;const v=find(r+1,new Set([...used,j]),new Set([...regs,k]),[...out,i]);if(v)return v}return null};return find(0,new Set(),new Set(),[])}
async function arrow(c){let paths=c.paths.slice(),trace=[];while(paths.length){let hit=false;for(const p of paths){if(await one('select elf_arcade_private.arrow_free($1::jsonb,$2::jsonb,$3::jsonb)',[JSON.stringify(c),JSON.stringify(paths),JSON.stringify(p)])){trace.push(p.id);paths=paths.filter(x=>x.id!==p.id);hit=true;break}}assert(hit)}return trace}
const clearSolvers={'christmas-potion-sort':c=>optimal(c.bottles),'mahjong':c=>one('select public.test_arcade_mahjong($1::jsonb)',[JSON.stringify(c)]),'star-battle':stars,'santas-arrow-escape':arrow,'jigsaw':c=>c.tokens.map((t,i)=>[t,Math.floor(i/6),i%6,0,0])};
for(const [g,solve] of Object.entries(clearSolvers)){await prior(A);const minms=await min(g),span=Math.max(minms,10000)+80;let paid=0,prevChallenge=null,points=[],measures=[];
 for(let k=0;k<4;k++){let r=await fresh(g),c=r.challenge,t=await solve(c),{tokens,...clean}=c;if(prevChallenge)assert.deepEqual(clean,prevChallenge);else prevChallenge=clean;
  await age(r.attempt_id,minms/1000+.05);let before=await wallet(A),out=await one('select public.elf_arcade_finish($1,$2::jsonb)',[r.attempt_id,JSON.stringify(t)]);assert.equal(out.status,'finished');assert.equal(out.tickets_awarded,Math.floor(out.score/10));assert.equal(await wallet(A),before+out.tickets_awarded);paid+=out.tickets_awarded;points.push(out.score);measures.push(t.length);
  let duplicate=await one('select public.elf_arcade_finish($1,$2::jsonb)',[r.attempt_id,JSON.stringify(t)]);assert.deepEqual(duplicate,out);assert.equal(await wallet(A),before+out.tickets_awarded);
  if(minms<10000)await assert.rejects(fresh(g),/Please wait/);
  await backdateLast();
 }
 table.push({game:g,attempts:4,actions:measures,points,tickets:paid,acceptedSeconds:4*span/1000,ticketsPerMinute:60*paid/(4*span/1000),interpretation:'fixture-paced minimum, known solution; not observed human time'});
}
async function aaction(id,act){await db.query("update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '250 milliseconds' where attempt_id=$1",[id]);return one('select public.elf_arcade_action($1,$2,$3::jsonb)',[id,randomUUID(),JSON.stringify(act)])}
for(const g of ['fourfold','word-salad','fleet-battle']){await prior(A);let total=0,points=[],actions=[],period=null,initial=null;
 const minms=await min(g);
 for(let k=0;k<4;k++){let r=await fresh(g);const state=await one('select secret from elf_arcade_private.action_state where attempt_id=$1',[r.attempt_id]);if(initial)assert.deepEqual(state,initial);else initial=state;
  let out,acts=[];
  if(g==='fourfold'){acts=[{type:'unlock',answer:state.tiles.find(x=>x.id===state.sealed_id).word},...state.groups.map(x=>({type:'group',tiles:x.tiles}))]}
  if(g==='word-salad')acts=state.answers.map(x=>({type:'word',path:x.paths[0]}));
  if(g==='fleet-battle')acts=[{type:'setup',ships:[[0,1,2,3,4],[10,11,12,13],[20,21,22],[30,31,32],[40,41]]},...state.enemy_fleet.flat().map(cell=>({type:'fire',cell}))];
  let span=Math.max(minms,10000,acts.length*200)+80;period=span;
  await age(r.attempt_id,Math.max(minms,acts.length*200)/1000+.05);let before=await wallet(A);
  for(const act of acts){out=await aaction(r.attempt_id,act);if(out.status!=='active')break}
  assert.equal(out.status,'finished',g);assert.equal(out.result.tickets_awarded,Math.floor(out.result.score/10));assert.equal(await wallet(A),before+out.result.tickets_awarded);total+=out.result.tickets_awarded;points.push(out.result.score);actions.push(acts.length);await backdateLast();
 }
 table.push({game:g,attempts:4,actions,points,tickets:total,acceptedSeconds:4*period/1000,ticketsPerMinute:60*total/(4*period/1000),interpretation:'fixture-paced minimum, known solution; not observed human time'});
}
// Replay the actual shared-week match-three seed with legal engine hints, then repeat the exact legal trace twice.
// Compare existing complete endurance goldens via the real Edge verifier and payout path with pinned fixture seed.
const env=k=>({SUPABASE_URL:'https://fixture.supabase.co',SUPABASE_ANON_KEY:'fixture-anon',SUPABASE_SERVICE_ROLE_KEY:'fixture-service',ARCADE_ALLOWED_ORIGINS:'https://fixture.test'}[k]);
const handler=createReplayHandler({env,fetchImpl:async(url,options)=>{const fn=url.split('/').pop(),a=JSON.parse(options.body);try{let row;if(fn==='elf_arcade_prepare_replay')row=await one('select public.elf_arcade_prepare_replay($1)',[a.p_attempt_id]);else if(fn==='elf_arcade_commit_replay')row=await one('select public.elf_arcade_commit_replay($1,$2,$3,$4::jsonb,$5,$6)',[a.p_attempt_id,a.p_actor,a.p_session,JSON.stringify(a.p_trace),a.p_score,a.p_ticks]);else throw Error('Unexpected RPC');return Response.json(row)}catch(e){return Response.json({error:e.message},{status:400})}}});
async function replay(id,trace){let r=await handler(new Request('https://fixture.test/replay',{method:'POST',headers:{Origin:'https://fixture.test',Authorization:'Bearer fixture-owner','content-type':'application/json'},body:JSON.stringify({attempt_id:id,trace})}));assert.equal(r.status,200,await r.clone().text());return r.json()}
await prior(A);let sweetSeed=null,sweetTrace=null,sweetTotal=0,sweetScores=[];
for(let k=0;k<4;k++){let r=await fresh('snowy-sweets');if(sweetSeed===null){sweetSeed=r.challenge.seed;const eng=createSweets(sweetSeed),moves=[];for(let i=0;i<24;i++){let m=eng.hint();assert(m&&m.length===2);moves.push(m);eng.turn(...m)}sweetTrace={moves}}else assert.equal(r.challenge.seed,sweetSeed);
 await age(r.attempt_id,6.1);const before=await wallet(A),out=await replay(r.attempt_id,sweetTrace);assert.equal(out.status,'finished');assert.equal(out.tickets_awarded,Math.floor(out.score/10));assert.equal(await wallet(A),before+out.tickets_awarded);sweetTotal+=out.tickets_awarded;sweetScores.push(out.score);await assert.rejects(fresh('snowy-sweets'),/Please wait/);await backdateLast();}
table.push({game:'snowy-sweets',attempts:4,actions:[24,24,24,24],points:sweetScores,tickets:sweetTotal,acceptedSeconds:40.2,ticketsPerMinute:60*sweetTotal/40.2,interpretation:'actual matched weekly legal hint trace repeated; fixture-paced server minimum not human time'});
const endurance=[],goldens=JSON.parse(fs.readFileSync('tests/arcade/replay-parent-goldens.json','utf8'));
for(const c of goldens.filter(x=>['christmas-dash-replay-v1','sorting-shift-replay-v1','block-breaker-replay-v1','cookie-co-replay-v1','chimney-replay-v1','ski-replay-v1','bubble-replay-v1','invaders-replay-v1','stack-replay-v1'].includes(x.verified.version))){
 const game=await one('select id from elf_arcade_private.games where validator=$1',[c.verified.version]);await prior(A);let r=await fresh(game);
 // Exact previously verified input is tied to its fixture seed; pin that seed only in the disposable test DB.
 await db.query("update elf_arcade_private.attempts set challenge=jsonb_set(challenge,'{seed}',to_jsonb($2::bigint)) where id=$1",[r.attempt_id,c.seed]);
 let seconds=c.verified.ticks/(c.verified.version==='cookie-co-replay-v1'?1000:60);await age(r.attempt_id,seconds+.2);
 const before=await wallet(A),out=await replay(r.attempt_id,c.trace);assert.equal(out.status,'finished');assert.equal(out.tickets_awarded,Math.floor(out.score/10));assert.equal(await wallet(A),before+out.tickets_awarded);
 endurance.push({game,seconds,points:out.score,tickets:out.tickets_awarded,ticketsPerMinute:60*out.tickets_awarded/Math.max(10,seconds),interpretation:'actual known golden replay; fixture seed; real verified game duration'});
}
console.log('REPEAT ECONOMY '+JSON.stringify(table));console.log('ENDURANCE ECONOMY '+JSON.stringify(endurance));
assert(table.every(r=>r.attempts===4&&r.points.length===4));fs.writeFileSync('matched-week-repeat-rates.json',JSON.stringify({table,endurance},null,2));
console.log('PASS actual same-week repeat payouts, idempotence, fast quit/no reroll, no new cap and long endurance comparison.');
