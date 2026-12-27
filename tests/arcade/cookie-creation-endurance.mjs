import assert from 'node:assert/strict';
import {createOrderStream,newCookie,brush,place,bakeTarget,validateOutcome,patienceMs,levelForSuccess,colors,sweetKinds,COORD_SCALE,MAX_ORDERS} from '../../supabase/functions/_shared/arcade-cookie-engine-v2.mjs';
import {verifyCookieEndurance,MAX_PROOF_BYTES,MAX_PROOF_MS} from '../../supabase/functions/_shared/arcade-cookie-replay-v2.mjs';
import {createReplayHandler} from '../../supabase/functions/arcade-verify-replay/handler.mjs';
const coords=x=>Math.round(x*COORD_SCALE);
function pack(marks,kinds=null){const bytes=[];for(const mark of marks){const [x,y]=mark.slice(-2);if(kinds)bytes.push(kinds.indexOf(mark[0]));bytes.push(x>>8,x&255,y>>8,y&255);}return Buffer.from(bytes).toString('base64')}
export function makeTrace(seed,successes=6){
 const next=createOrderStream(seed);let opened=0,orders=[],successful=0;
 for(;successful<successes;successful++){
  const order=next(successful),cookie=newCookie();cookie.shape=order.shape;cookie.bake=bakeTarget(order,successful);
  const frost=[],sprinkles=[],sweets=[];
  for(let y=.10;y<=.90;y+=.052)for(let x=.10;x<=.90;x+=.052){const px=coords(x),py=coords(y);if(brush(cookie,order.frost,px/COORD_SCALE,py/COORD_SCALE))frost.push([order.frost,px,py]);}
  if(order.sprinkles)for(let y=.10;y<=.90;y+=.065)for(let x=.10;x<=.90;x+=.065){const px=coords(x),py=coords(y);if(brush(cookie,'sprinkles',px/COORD_SCALE,py/COORD_SCALE))sprinkles.push([px,py]);}
  for(const [kind,count] of Object.entries(order.toppings)){
   let placed=0;for(let y=.17;y<=.83&&placed<count;y+=.070)for(let x=.17;x<=.83&&placed<count;x+=.070){const px=coords(x),py=coords(y);if(place(cookie,kind,px/COORD_SCALE,py/COORD_SCALE)){sweets.push([kind,px,py]);placed++;}}assert.equal(placed,count);
  }
  const oven=opened+1000,bake=cookie.bake,serve=oven+bake+3000;
  const outcome={shape:order.shape,oven,bake,serve,frost,sprinkles,sweets};const result=validateOutcome(order,outcome,successful,opened);
  assert.equal(result.accepted,true,JSON.stringify(result));
  orders.push({...outcome,frost:pack(frost,Object.keys(colors)),sprinkles:pack(sprinkles),sweets:pack(sweets,sweetKinds)});opened=serve;
 }
 orders.push({shape:null,oven:null,bake:null,serve:opened+100,frost:'',sprinkles:'',sweets:''});opened+=100;
 for(let i=0;i<2;i++){opened+=patienceMs(levelForSuccess(successful));orders.push({expired:opened});}
 return {ticks:opened,orders};
}
const seed=19,trace=makeTrace(seed),elapsed=trace.ticks+100,valid=verifyCookieEndurance(seed,trace,elapsed);
assert.deepEqual([valid.score,valid.successful,valid.level,valid.terminal,valid.eligible],[62,6,2,'out-of-hearts',true]);
const idle=makeTrace(seed,0),zero=verifyCookieEndurance(seed,idle,idle.ticks+100);assert.equal(zero.score,0);assert.equal(zero.rewardTicks,0);assert.equal(zero.eligible,false);
for(const [t,e] of [
 [{ticks:MAX_PROOF_MS+1,orders:trace.orders},1e9],[{...trace,ticks:trace.ticks-1},elapsed],[trace,elapsed-1000],[{...trace,score:99999},elapsed],
 [{...trace,orders:trace.orders.slice(0,-1)},elapsed],[{...trace,orders:[...trace.orders,{expired:trace.ticks+1}]},elapsed],
 ...['AA==','A'.repeat(5000),[]].map(frost=>[{...trace,orders:[{...trace.orders[0],frost},...trace.orders.slice(1)]},elapsed]),
 [{...trace,orders:Array(MAX_ORDERS+1).fill({expired:1})},elapsed]])assert.throws(()=>verifyCookieEndurance(seed,t,e));
const attempt='a0000000-0000-4000-8000-000000000001',actor='a0000000-0000-4000-8000-000000000002',session='a0000000-0000-4000-8000-000000000003';let committed;
let challenge={version:'cookie-co-replay-v1',rules:'endurance-v2',seed,max_ms:MAX_PROOF_MS,max_bytes:MAX_PROOF_BYTES};
const handler=createReplayHandler({env:k=>({SUPABASE_URL:'https://fixture.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',ARCADE_ALLOWED_ORIGINS:'https://fixture.invalid'})[k],fetchImpl:async(url,opts)=>{
 if(url.endsWith('elf_arcade_prepare_replay'))return new Response(JSON.stringify({attempt_id:attempt,actor_id:actor,session_id:session,status:'active',challenge,elapsed_ms:elapsed}));
 if(url.endsWith('elf_arcade_commit_replay')){assert.equal(opts.headers.apikey,'service');committed=JSON.parse(opts.body);return new Response(JSON.stringify({status:'finished',attempt_id:attempt,score:committed.p_score}));}throw Error('Unexpected RPC');
}});
const request=t=>new Request('https://fixture.invalid/replay',{method:'POST',headers:{origin:'https://fixture.invalid',authorization:'Bearer test-token','content-type':'application/json'},body:JSON.stringify({attempt_id:attempt,trace:t})});
let res=await handler(request(trace));assert.equal(res.status,200);assert.equal(committed.p_score,62);assert.equal(committed.p_trace.objective,6);assert.equal(committed.p_trace.terminal,'out-of-hearts');
committed=null;res=await handler(request({...trace,score:1000000}));assert.equal(res.status,422);assert.equal(committed,null);
challenge={...challenge,max_bytes:1};res=await handler(request(trace));assert.equal(res.status,409);assert.equal(committed,null);
console.log('PASS Cookie Creation packed endurance: correct recipes, level 2, 62 points; failed and expired orders cause terminal, idle zero, malformed/oversized/time-ahead proof rejected; Edge metadata computed.');
