import {db,one,A,B,actor,start,wallet} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
import {deal,copy,move,draw,won,key,suit,autoFinishPlan} from '../../games/table-solitaire/engine.mjs';
import {SEEDS} from '../../games/table-solitaire/deals.mjs';
const migration=f=>fs.readFileSync('supabase/migrations/'+f,'utf8');
const bank=JSON.parse(fs.readFileSync(new URL('./deal-proofs.json',import.meta.url)));
const kind={w:'waste',t:'tableau',f:'foundation'};
const mapTrace=(ch)=>{
 let s=deal(ch.seed,ch.suit_map),prefix=[];
 for(const a of bank[ch.seed].map(a=>a.length===1?a:[a[0],a[0]==='f'?ch.suit_map[a[1]]:a[1],a[2],a[3],a[3]==='f'?ch.suit_map[a[4]]:a[4]])){
  const result=a[0]==='d'?draw(s):move(s,{kind:kind[a[0]],col:a[1],index:a[2]},{kind:kind[a[3]],col:a[4]});s=result.state;prefix.push(a);const plan=autoFinishPlan(s);
  if(plan)return [...prefix,...plan.map(v=>v.draw?['d']:[v.from.kind[0],v.from.col??0,v.from.index??0,v.to.kind[0],v.to.col])];
 }
 return prefix;
};
const jsReplay=(ch,t)=>{let s=deal(ch.seed),h=[];const map=c=>ch.suit_map[suit(c)]*13+c%13;s.stock=s.stock.map(map);s.tableau=s.tableau.map(p=>p.map(v=>({...v,c:map(v.c)})));for(const q of t){if(q[0]==='u'){s=h.pop();continue;}h.push(copy(s));if(h.length>120)h.shift();const r=q[0]==='d'?draw(s):move(s,{kind:kind[q[0]],col:q[1],index:q[2]},{kind:kind[q[3]],col:q[4]});assert.ok(r);s=r.state;}return s;};
const query=(name,...args)=>one('select '+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+')',args);
const open=(id,lease)=>query('public.elf_arcade_run_open',id,lease);
const checkpoint=(id,lease,rev,token,t,park=false)=>query('public.elf_arcade_run_save',id,lease,rev,token,JSON.stringify({version:1,trace:t,elapsed_ms:0}),park,false);
const finish=(id,t)=>query('public.elf_arcade_finish',id,JSON.stringify(t));
try{
 for(const f of ['20261231011030_elfington_resolution_social_evidence_disabled.sql','20261231011040_elfington_resolution_specific_exercise_disabled.sql','20261231011050_elfington_hydration_resolution_disabled.sql','20261231011060_elfington_resolution_window_policy_disabled.sql','20261231011070_elfington_resolution_daily_policy_disabled.sql','20261231011080_elfington_january_approved_activation.sql','20261231011090_elfington_resolution_care_progress_detail.sql','20261231011100_elfington_kitchen_owned_recipe_book.sql','20261231182100_elfington_arcade_final_catalog_labels.sql','20261231190100_elfington_economy_pilot_v1.sql','20261231191000_elfington_economy_pilot_v1_extension.sql','20261231192000_elfington_qualified_completion_floor.sql','20261231193000_elfington_fleet_participation.sql','20270101004500_elfington_independent_arcade_saves.sql','20270101013100_elfington_competitive_shifting_maze.sql'])await db.exec(migration(f));
 if(process.env.CONNECT_FOUR_MIGRATION)await db.exec(fs.readFileSync(process.env.CONNECT_FOUR_MIGRATION,'utf8'));
 await db.exec(migration('20270101023300_elfington_solitaire_ranked.sql'));console.log('SOLITAIRE MIGRATION READY');
 await db.exec('update elf_resolution_private.config set enabled=false');await actor(A);await one('select public.elf_arcade_catalog()');
 assert.equal(await one("select active from elf_arcade_private.games where id='solitaire'"),false);
 await assert.rejects(()=>start(A,'solitaire'),/unavailable|not yet available/i);
 await db.exec("update elf_arcade_private.games set active=true,ranked_enabled=true where id='solitaire'");
 const policy=(await one('select public.elf_arcade_catalog()')).games.find(g=>g.id==='solitaire');assert.ok(policy?.ranked);assert.equal(policy.reward_policy.raw_score_step,10);
 await db.query("update elf_arcade_private.weekly set game_id='star-battle' where week_start=elf_arcade_private.uk_week(now())");
 // All 80 exact decks and transformed proofs are independently compared.
 for(const seed of SEEDS){
  const ch={version:1,seed,suit_map:[1,2,3,0]},t=mapTrace(ch);
  assert.deepEqual(await query('elf_arcade_private.solitaire_initial',JSON.stringify(ch)),jsReplay(ch,[]));
  assert.deepEqual(await query('elf_arcade_private.solitaire_replay',JSON.stringify(ch),JSON.stringify(t)),jsReplay(ch,t));
  assert.ok(await query('elf_arcade_private.validate','solitaire-v1',JSON.stringify(ch),JSON.stringify(t)));
 }
 console.log('80 AUTHORITATIVE SOLVABLE HANDS MATCH JAVASCRIPT');
 const begin=async actorId=>{await actor(actorId);return start(actorId,'solitaire');};
 const r=await begin(A),id=r.attempt_id,ch=r.challenge,t=mapTrace(ch),lease=randomUUID(),req=randomUUID();
 assert.ok(ch.version===1&&SEEDS.includes(ch.seed));assert.equal(await wallet(A),await wallet(A));
 const before=await wallet(A);let v=await open(id,lease);assert.equal(v.status,'active');
 const seq=t.slice(0,20);let a=await checkpoint(id,lease,0,req,seq,true);assert.equal(a.revision,1);assert.deepEqual(a.checkpoint.trace,seq);assert.equal(a.parked,true);
 const retrySave=await checkpoint(id,lease,0,req,seq,true);assert.equal(retrySave.revision,a.revision);assert.deepEqual(retrySave.checkpoint,a.checkpoint);
 await actor(B);await assert.rejects(()=>open(id,randomUUID()),/unavailable|not yet available/i);await assert.rejects(()=>finish(id,t),/unavailable|not yet available/i);
 await actor(A);assert.equal((await query('public.elf_arcade_saved_run','solitaire')).attempt_id,id);const lease2=randomUUID();v=await open(id,lease2);assert.equal(v.revision,1);assert.deepEqual(v.checkpoint.trace,seq);assert.equal(v.parked,false);
 await assert.rejects(()=>checkpoint(id,lease2,1,randomUUID(),seq.slice(0,-1)),/backwards/i);
 await assert.rejects(()=>checkpoint(id,lease2,1,randomUUID(),[...seq,['w',0,0,'f',7]]),/backwards/i);
 const nextSeq=t.slice(0,30);v=await checkpoint(id,lease2,1,randomUUID(),nextSeq);assert.equal(v.revision,2);assert.deepEqual(v.checkpoint.trace,nextSeq);
 const incomplete=await finish(id,nextSeq);assert.equal(incomplete.status,'invalid_trace');assert.equal(await wallet(A),before);
 const early=await finish(id,t);assert.equal(early.status,'too_early');assert.ok(early.retry_after_ms>0);assert.equal(await wallet(A),before);
 const invalid=await finish(id,[...t,['d']]);assert.equal(invalid.status,'invalid_trace');assert.equal(await wallet(A),before);
 // Advance trusted fixture server time, not the submitted client clock.
 await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '100 seconds' where id=$1",[id]);await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '90 seconds',touched_at=clock_timestamp() where attempt_id=$1",[id]);
 const out=await finish(id,t);assert.equal(out.status,'finished');assert.equal(out.score,100);assert.equal(out.tickets_awarded,10);assert.equal(out.solitaire_win,true);assert.equal(out.snowballs_awarded,0);assert.equal(await wallet(A),before+10);assert.equal(out.game_stat.unit,'moves');assert.equal(out.game_stat.value,t.length);assert.deepEqual(await finish(id,t),out);assert.equal((await query('public.elf_arcade_resume',id)).result.solitaire_win,true);assert.deepEqual(await finish(id,[]),out);assert.equal(await wallet(A),before+10);const leaderboard=await query('public.elf_arcade_leaderboard','solitaire',25);assert.ok(leaderboard.rows.some(x=>x.player_id===A&&x.score===100));console.log('WIN, IDEMPOTENT RETRY, EARLY AND INVALID REJECTION, SAVE/RESUME, LEADERBOARD PASS',out.tickets_awarded);
 // New deal cannot reuse most recent seed; abandoned play never pays.
 const next=await begin(A);assert.notEqual(next.challenge.seed,ch.seed);await query('public.elf_arcade_abandon',next.attempt_id);assert.equal(await wallet(A),before+10);
 // Test undo and transformed foundation labels through the exact SQL replay.
 const prefix=t.slice(0,5),undo=[...prefix,['u'],prefix.at(-1)];assert.deepEqual(await query('elf_arcade_private.solitaire_replay',JSON.stringify(ch),JSON.stringify(undo)),jsReplay(ch,undo));assert.equal(await query('elf_arcade_private.solitaire_replay',JSON.stringify(ch),'[["u"]]'),null);assert.equal(await query('elf_arcade_private.solitaire_replay',JSON.stringify(ch),'{}'),null);assert.equal(await query('elf_arcade_private.solitaire_replay',JSON.stringify(ch),'[{}]'),null);
 assert.equal(await query('elf_arcade_private.solitaire_replay',JSON.stringify(ch),'[["t",6,0,"t",0]]'),null);
 assert.equal(await query('elf_arcade_private.solitaire_replay',JSON.stringify(ch),JSON.stringify(Array.from({length:4097},()=>['d']))),null);
 // Standard daily-resolution multiplier and featured-only currency, never duplicate.
 await db.exec("update elf_resolution_private.config set starts_at=clock_timestamp()-interval '1 day',ends_at=clock_timestamp()+interval '1 month',enabled=true");
 await one("select public.elf_resolutions_choose($1::text[])",[['give-gift','gym-workout','gym-stamina','sauna-relax','hydration-water']]);await one("select elf_resolution_private.record_at($1,'gift',$2,'sent',$3,clock_timestamp())",[A,randomUUID(),B]);
 const boost=await begin(A),bl=randomUUID();await open(boost.attempt_id,bl);
 await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '100 seconds' where id=$1",[boost.attempt_id]);await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '90 seconds',touched_at=clock_timestamp() where attempt_id=$1",[boost.attempt_id]);
 const bout=await finish(boost.attempt_id,mapTrace(boost.challenge));assert.equal(bout.tickets_awarded,20);assert.equal(bout.resolution_bonus.base_tickets,10);assert.equal(bout.resolution_bonus.bonus_tickets,10);assert.equal(await wallet(A),before+30);console.log('RESOLUTION BOOST PASS');
 await db.query("update elf_arcade_private.weekly set game_id='solitaire' where week_start=elf_arcade_private.uk_week(now())");
 const featured=await begin(A);await open(featured.attempt_id,randomUUID());
 await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '100 seconds' where id=$1",[featured.attempt_id]);await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '90 seconds',touched_at=clock_timestamp() where attempt_id=$1",[featured.attempt_id]);
 const f=await finish(featured.attempt_id,mapTrace(featured.challenge));assert.equal(f.tickets_awarded,0);assert.equal(f.snowballs_awarded,10);assert.equal(await wallet(A),before+30);assert.deepEqual(await finish(featured.attempt_id,mapTrace(featured.challenge)),f);console.log('FEATURED EXCLUSIVE PASS');
 if(process.env.CONNECT_FOUR_MIGRATION){
  await db.exec("update elf_arcade_private.games set active=true,ranked_enabled=true where id='connect-four'");
  const cat=await one('select public.elf_arcade_catalog()'),c4=cat.games.find(g=>g.id==='connect-four'),sol=cat.games.find(g=>g.id==='solitaire');
  assert.ok(c4.ranked&&sol.ranked);assert.equal(c4.ranked_level_type,'difficulty');assert.equal(sol.ranked_level_policy,null);assert.equal(c4.reward_policy.raw_score_step,10);
  const c=await start(A,'connect-four'),lease=randomUUID();assert.equal(c.challenge.version,'connect-four-1');const v=await open(c.attempt_id,lease);assert.equal(v.seq,0);
  const step=await query('public.elf_arcade_action',c.attempt_id,randomUUID(),JSON.stringify({type:'drop',column:3,seq:0,lease}));assert.equal(step.seq,1);assert.equal(step.state.moves.length,2);await query('public.elf_arcade_abandon',c.attempt_id);
  console.log('COMBINED CONNECT FOUR AND SOLITAIRE CATALOG, START, LEASE AND ACTION PASS');
 }
}finally{await db.close();}
