import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import {chromium,webkit} from 'playwright';
import {verifyDashReplay,makeDash,HZ,MAX_TICKS,VERSION} from '../../supabase/functions/_shared/arcade-dash-replay.mjs';
import {advance} from '../../supabase/functions/_shared/arcade-dash-engine-v1.mjs';
import {createReplayHandler} from '../../supabase/functions/arcade-verify-replay/handler.mjs';
const golden={ticks:7200,actions:[[116,"left"],[368,"right"],[372,"right"],[596,"left"],[804,"right"],[1168,"left"],[1172,"left"],[1388,"right"],[1424,"left"],[1632,"right"],[1760,"right"],[2000,"left"],[2004,"left"],[2162,"jump"],[2208,"right"],[2212,"right"],[2396,"left"],[2400,"left"],[2532,"jump"],[2568,"right"],[2684,"right"],[2712,"left"],[2724,"left"],[2841,"duckDown"],[2851,"duckUp"],[2864,"right"],[3104,"left"],[3142,"jump"],[3204,"duckDown"],[3213,"duckUp"],[3228,"right"],[3257,"jump"],[3276,"left"],[3376,"duckDown"],[3385,"duckUp"],[3425,"jump"],[3476,"right"],[3556,"right"],[3592,"duckDown"],[3601,"duckUp"],[3644,"jump"],[3668,"left"],[3672,"left"],[3703,"duckDown"],[3724,"right"],[3724,"duckUp"],[3728,"right"],[3752,"left"],[3824,"left"],[3828,"right"],[3832,"right"],[3856,"left"],[3872,"right"],[3910,"duckDown"],[3932,"left"],[3932,"duckUp"],[3936,"left"],[3955,"jump"],[3976,"right"],[4007,"duckDown"],[4017,"duckUp"],[4052,"left"],[4068,"right"],[4076,"right"],[4100,"left"],[4103,"duckDown"],[4104,"left"],[4116,"right"],[4116,"duckUp"],[4120,"right"],[4168,"left"],[4172,"left"],[4198,"duckDown"],[4208,"duckUp"],[4220,"right"],[4224,"right"],[4243,"jump"],[4288,"left"],[4304,"right"],[4312,"left"],[4316,"left"],[4336,"jump"],[4360,"right"],[4388,"duckDown"],[4398,"duckUp"],[4430,"jump"],[4452,"left"],[4496,"right"],[4500,"right"],[4523,"duckDown"],[4533,"duckUp"],[4564,"jump"],[4584,"left"],[4588,"left"],[4612,"duckDown"],[4622,"duckUp"],[4632,"right"],[4636,"right"],[4653,"jump"],[4700,"duckDown"],[4710,"duckUp"],[4720,"left"],[4743,"jump"],[4768,"left"],[4808,"right"],[4812,"right"],[4836,"left"],[4836,"jump"],[4840,"left"],[4852,"right"],[4856,"right"],[4878,"jump"],[4880,"left"],[4896,"right"],[4926,"duckDown"],[4948,"left"],[4948,"duckUp"],[4971,"jump"],[5016,"right"],[5032,"left"],[5040,"right"],[5064,"jump"],[5132,"left"],[5157,"jump"],[5180,"left"],[5205,"duckDown"],[5215,"duckUp"],[5250,"jump"],[5252,"right"],[5256,"right"],[5296,"left"],[5296,"jump"],[5300,"left"],[5312,"right"],[5316,"right"],[5320,"left"],[5324,"left"],[5342,"jump"],[5364,"right"],[5390,"duckDown"],[5400,"duckUp"],[5408,"left"],[5412,"right"],[5416,"right"],[5456,"left"],[5460,"left"],[5481,"jump"],[5504,"right"],[5531,"duckDown"],[5552,"right"],[5552,"duckUp"],[5576,"jump"],[5600,"left"],[5604,"left"],[5625,"duckDown"],[5644,"right"],[5648,"right"],[5648,"duckUp"],[5667,"jump"],[5718,"duckDown"],[5728,"duckUp"],[5736,"left"],[5740,"left"],[5784,"right"],[5812,"left"],[5828,"right"],[5880,"left"],[5884,"right"],[5888,"right"],[5908,"left"],[5924,"right"],[5932,"left"],[5936,"left"],[5958,"duckDown"],[5980,"right"],[5984,"right"],[5984,"duckUp"],[6002,"jump"],[6050,"duckDown"],[6060,"duckUp"],[6095,"jump"],[6116,"left"],[6144,"duckDown"],[6154,"duckUp"],[6236,"right"],[6252,"left"],[6256,"left"],[6281,"jump"],[6304,"right"],[6308,"right"],[6328,"left"],[6344,"right"],[6352,"left"],[6356,"left"],[6375,"jump"],[6420,"right"],[6436,"left"],[6444,"right"],[6466,"jump"],[6488,"left"],[6492,"right"],[6496,"right"],[6540,"left"],[6562,"jump"],[6564,"left"],[6580,"right"],[6584,"right"],[6611,"duckDown"],[6621,"duckUp"],[6632,"left"],[6654,"jump"],[6672,"right"],[6700,"left"],[6716,"right"],[6748,"left"],[6764,"right"],[6768,"left"],[6796,"duckDown"],[6806,"duckUp"],[6882,"jump"],[6900,"right"],[6928,"left"],[6944,"right"],[6948,"left"],[6975,"jump"],[6976,"right"],[6992,"left"],[7024,"right"],[7040,"left"],[7048,"left"],[7069,"jump"],[7112,"right"],[7116,"right"],[7128,"left"],[7132,"left"],[7184,"right"]]};
const expected={version:VERSION,ticks:7200,score:18774,gifts:282,distance:3908,terminal:'time_limit'};
const native=await readFile('games/christmas-dash/engine.mjs','utf8'),server=await readFile('supabase/functions/_shared/arcade-dash-engine-v1.mjs','utf8'),verifier=await readFile('supabase/functions/_shared/arcade-dash-replay.mjs','utf8');
assert.equal(server,native,'Verifier engine must be byte-identical to native engine');
const started=performance.now();assert.deepEqual(verifyDashReplay(12345,golden,120000),expected);const cost=performance.now()-started;assert(cost<1500,'120-second replay exceeds practical CPU budget: '+cost);console.log('Native full 7200-tick run verified in',cost.toFixed(1),'ms');
let early=makeDash(1),ticks=0;while(early.status==='running'&&ticks<MAX_TICKS){advance(early,1/HZ);ticks++}
assert(early.status==='over');assert.equal(verifyDashReplay(1,{ticks,actions:[]},ticks/HZ*1000).score,early.score);
assert.throws(()=>verifyDashReplay(12345,golden,1000),/ahead of server time/);
assert.throws(()=>verifyDashReplay(12345,{ticks:7200,actions:golden.actions,score:99999},120000),/shape/);
assert.throws(()=>verifyDashReplay(12345,{ticks:7200,actions:[[0,'right'],[1,'left']]},120000),/rate/);
assert.throws(()=>verifyDashReplay(12345,{ticks:7200,actions:[[10,'jump'],[9,'left']]},120000),/input/);
assert.throws(()=>verifyDashReplay(12345,{ticks:7200,actions:[[0,'teleport']]},120000),/input/);
assert.throws(()=>verifyDashReplay(12345,{ticks:1,actions:[]},1000),/not complete/);
assert.throws(()=>verifyDashReplay(1,{ticks:ticks+1,actions:[]},120000),/continued after crash/);
assert.throws(()=>verifyDashReplay(12345,{ticks:7201,actions:[]},120000),/limits/);
// The actual native engine and verifier produce identical scores in both target browser engines.
const code=native.replace(/\bexport\s+/g,'')+'\n'+verifier.replace(/^import[^\n]+\n/m,'').replace(/\bexport\s+/g,'')+'\nreturn verifyDashReplay(seed,trace,elapsed);';
for(const [n,engine] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch({headless:true});try{const p=await browser.newPage();
 const actual=await p.evaluate(({code,golden})=>new Function('seed','trace','elapsed',code)(12345,golden,120000),{code,golden});
 assert.deepEqual(actual,expected);console.log(n,'exact fixed-step replay golden result',actual.score);
 }finally{await browser.close()}
}
// Trusted edge handler fixture: browser cannot submit actor, seed or score; mocked DB authorizes the
// existing authenticated attempt and service role is used only to commit locally verified score.
const attempt='e0000000-0000-0000-0000-000000000001',actor='00000000-0000-0000-0000-000000000004',session='10000000-0000-0000-0000-000000000004';
let calls=[],prepared={status:'active',attempt_id:attempt,actor_id:actor,session_id:session,challenge:{version:VERSION,seed:12345},elapsed_ms:121000};
let mockFetch=async(url,opts)=>{calls.push({url,opts});if(url.endsWith('elf_arcade_prepare_replay'))return new Response(JSON.stringify(prepared),{status:200});return new Response(JSON.stringify({attempt_id:attempt,status:'finished',score:18774,tickets_awarded:2,reward_kind:'ticket'}),{status:200})};
const env=k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'public-fixture',SUPABASE_SERVICE_ROLE_KEY:'private-fixture',ARCADE_ALLOWED_ORIGINS:'https://arcade.fixture'}[k]);
const handler=createReplayHandler({fetchImpl:mockFetch,env});
const req=(body,headers={})=>new Request('https://fixture.invalid/functions/v1/arcade-verify-replay',{method:'POST',headers:{origin:'https://arcade.fixture',authorization:'Bearer player-jwt','content-type':'application/json',...headers},body:JSON.stringify(body)});
let res=await handler(req({attempt_id:attempt,trace:golden}));assert.equal(res.status,200);assert.equal((await res.json()).score,18774);assert.equal(calls.length,2);
assert.equal(calls[0].opts.headers.authorization,'Bearer player-jwt');assert.equal(calls[1].opts.headers.authorization,'Bearer private-fixture');
const commit=JSON.parse(calls[1].opts.body);assert.equal(commit.p_actor,actor);assert.equal(commit.p_session,session);assert.equal(commit.p_score,18774);assert.equal(commit.p_ticks,7200);
calls=[];res=await handler(req({attempt_id:attempt,trace:golden,score:99999}));assert.equal(res.status,400);assert.equal(calls.length,0);
calls=[];prepared.elapsed_ms=1000;res=await handler(req({attempt_id:attempt,trace:golden}));assert.equal(res.status,422);assert.equal(calls.length,1);
calls=[];res=await handler(req({attempt_id:attempt,trace:golden},{origin:'https://evil.fixture'}));assert.equal(res.status,403);assert.equal(calls.length,0);
calls=[];res=await handler(req({attempt_id:attempt,trace:golden},{authorization:''}));assert.equal(res.status,401);assert.equal(calls.length,0);
calls=[];res=await handler(req({attempt_id:attempt,trace:{ticks:7200,actions:Array(10000).fill([1,'jump'])}}));assert.equal(res.status,400);assert.equal(calls.length,0);
calls=[];prepared={status:'finished',result:{status:'finished',score:18774,tickets_awarded:2}};res=await handler(req({attempt_id:attempt,trace:golden}));assert.equal(res.status,200);assert.equal(calls.length,1);
console.log('Trusted replay handler: player authentication, versioned verification, service-only commit, bounded input, retry receipt');
