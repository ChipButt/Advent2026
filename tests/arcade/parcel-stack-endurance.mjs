import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../../supabase/functions/_shared/arcade-stack-engine-v2.mjs';
import {ALPHABET,MAX_PROOF_TICKS,seeded,verifyStackEndurance} from '../../supabase/functions/_shared/arcade-stack-replay-v2.mjs';
import {verifyTwoGames,STACK} from '../../supabase/functions/_shared/arcade-two-replay.mjs';
import {createReplayHandler} from '../../supabase/functions/arcade-verify-replay/handler.mjs';
const {Game,COLS,ROWS,POWERS,pointsForLevel,dropSpeed,deliveryInterval}=globalThis.ParcelStackEngineV2;
assert.equal(fs.readFileSync('games/arcade-ranked-present-stack/engine-v2.js','utf8'),fs.readFileSync('supabase/functions/_shared/arcade-stack-engine-v2.mjs','utf8'));
assert.equal(fs.readFileSync('games/present-stack/engine.js','utf8'),fs.readFileSync('supabase/functions/_shared/arcade-stack-engine-v1.mjs','utf8'));
assert.deepEqual(Object.keys(POWERS),['shield','strength']);
const clean=()=>new Game(seeded(7)),fill=(g,n)=>{for(let i=0;i<n;i++)g.board[ROWS-1-i].fill(1);g.clearRows();};
const g=clean();g.board.forEach(row=>row.fill(0));fill(g,1);assert.deepEqual([g.lines,g.level,g.score],[1,1,10]);fill(g,1);assert.deepEqual([g.lines,g.level,g.score],[2,2,20]);fill(g,2);assert.deepEqual([g.lines,g.level,g.score],[4,3,50]);fill(g,1);assert.deepEqual([g.lines,g.level,g.score],[5,3,70]);
const batch=clean();batch.board.forEach(row=>row.fill(0));fill(batch,1);fill(batch,4);assert.equal(batch.score,g.score);assert.equal(batch.level,g.level);
for(let level=1;level<30;level++){assert.ok(dropSpeed(level+1)>dropSpeed(level));assert.ok(deliveryInterval(level+1)<deliveryInterval(level));assert.equal(pointsForLevel(level+1)-pointsForLevel(level),5);}
const powers=clean();for(let i=0;i<1000;i++){powers.pickups=[];powers.powerWait=0;powers.updatePowers(1/60);assert.ok(powers.pickups.every(x=>x.type==='shield'||x.type==='strength'));}
const recovery=clean();recovery.board.forEach(row=>row.fill(0));recovery.board[ROWS-1][5]=1;recovery.board[ROWS-1][6]=1;assert.equal(recovery.tryPush(5,ROWS-1,1),false);recovery.powers.strength=20;assert.equal(recovery.tryPush(5,ROWS-1,1),true);assert.deepEqual(recovery.board[ROWS-1].slice(5,8),[0,1,1]);assert.equal(recovery.score,0);assert.equal(typeof recovery.hitBox,'undefined');assert.equal(recovery.board[ROWS-1][6],1);assert.equal(recovery.score,0);
const shield=clean();shield.powers.shield=60;shield.loseLife();assert.equal(shield.lives,3);shield.powers.shield=0;for(let i=0;i<3;i++){shield.player.invulnerable=0;shield.loseLife();}assert.equal(shield.terminalReason,'out-of-hearts');
const ceiling=clean();ceiling.board.forEach(row=>row.fill(0));ceiling.board[1][0]=1;ceiling.incoming=[{col:0,y:-.02,kind:1}];ceiling.updateIncoming(.04);assert.equal(ceiling.terminalReason,'stack-overflow');assert.equal(ceiling.board[0][0],1);
function pack(masks){let str='';for(let i=0;i<masks.length;i+=2)str+=ALPHABET[(masks[i]<<3)|(masks[i+1]||0)];return str}
function play(seed,policy){const game=new Game(seeded(seed)),rng=seeded(policy*17+1337),masks=[];let direction=0,tick=0;while(game.status==='playing'&&tick<MAX_PROOF_TICKS){if(policy>=0&&tick%30===0){const x=rng();direction=x<.4?1:x<.8?2:0;}const jump=policy>=0&&tick%15===0&&rng()<.55,mask=direction|(jump?4:0);masks.push(mask);game.step(1/60,{left:!!(mask&1),right:!!(mask&2),jump:!!(mask&4)});game.drainEvents();tick++;if(policy===7&&seed===19&&tick===7200)assert.equal(game.status,'playing');}return {game,trace:{ticks:tick,controls:pack(masks)},masks}}
const long=play(19,7),elapsed=long.trace.ticks*1000/60+100,v=verifyStackEndurance(19,long.trace,elapsed);
assert.deepEqual([v.ticks,v.score,v.objective,v.level,v.terminal,v.eligible,v.pushes],[13596,200,10,6,'out-of-hearts',true,16]);assert.equal(v.score,long.game.score);assert.equal(v.objective,long.game.lines);assert.ok(v.rewardTicks>0);
const idle=play(0,-1),iv=verifyStackEndurance(0,idle.trace,idle.trace.ticks*1000/60+100);assert.equal(iv.rewardTicks,0);assert.equal(iv.pushes,0);assert.equal(iv.eligible,false);
assert.throws(()=>verifyStackEndurance(19,{ticks:7200,controls:pack(long.masks.slice(0,7200))},elapsed),/not complete/);
assert.throws(()=>verifyStackEndurance(19,{ticks:v.ticks+1,controls:pack([...long.masks,0])},elapsed+100),/continued after terminal/);
assert.throws(()=>verifyStackEndurance(19,{...long.trace,score:5000},elapsed),/shape/);
assert.throws(()=>verifyStackEndurance(19,long.trace,100),/timing/);
assert.throws(()=>verifyStackEndurance(19,{ticks:3,controls:'AB'},elapsed),/padding/);
assert.throws(()=>verifyStackEndurance(19,{ticks:MAX_PROOF_TICKS+1,controls:'A'},1e9),/limits/);
assert.throws(()=>verifyStackEndurance(19,{ticks:MAX_PROOF_TICKS,controls:'A'.repeat(MAX_PROOF_TICKS/2)},1e9),/continued after terminal/);
const legacy=JSON.parse(fs.readFileSync('tests/arcade/score-stack-traces.json','utf8'))[0];
const old=verifyTwoGames(STACK,legacy.seed,legacy.trace,legacy.trace.ticks*1000/60+100);assert.equal(old.version,STACK);assert.equal(old.ticks,legacy.trace.ticks);
const attempt='a0000000-0000-4000-8000-000000000001',actor='a0000000-0000-4000-8000-000000000002',session='a0000000-0000-4000-8000-000000000003';
let commit=null,challenge={version:STACK,rules:'endurance-v2',seed:19,max_ticks:MAX_PROOF_TICKS,tick_hz:60};
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 if(url.endsWith('elf_arcade_prepare_replay'))return new Response(JSON.stringify({attempt_id:attempt,actor_id:actor,session_id:session,status:'active',challenge,elapsed_ms:elapsed}));
 if(url.endsWith('elf_arcade_commit_replay')){assert.equal(opts.headers.apikey,'service');commit=JSON.parse(opts.body);return new Response(JSON.stringify({status:'finished',attempt_id:attempt,score:commit.p_score,tickets_awarded:Math.floor(commit.p_score/10)}));}
 throw Error('Unexpected RPC');
}});
const request=trace=>new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer test-token','content-type':'application/json'},body:JSON.stringify({attempt_id:attempt,trace})});
let res=await handler(request(long.trace));assert.equal(res.status,200);assert.equal((await res.json()).tickets_awarded,20);assert.equal(commit.p_score,200);assert.equal(commit.p_trace.objective,10);assert.equal(commit.p_trace.pushes,16);assert.equal(commit.p_trace.terminal,'out-of-hearts');assert.equal(commit.p_trace.reward_ticks,v.rewardTicks);
commit=null;res=await handler(request({...long.trace,score:999999}));assert.equal(res.status,422);assert.equal(commit,null);
challenge={version:STACK,seed:19,max_ticks:7200,tick_hz:60};res=await handler(request(long.trace));assert.equal(res.status,422);assert.equal(commit,null);
console.log('PASS endurance v2: shared engine, natural 226-second trace, 10 rows, level 6, 200 points = 20 tickets, 16 real grounded pushes; idle 0 eligible, legacy replay unchanged; tampered proofs rejected.');
