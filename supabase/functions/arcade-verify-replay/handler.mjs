import {VERSION as SNAPMON_V2,verifySnapMonReplay as verifySnapMonV2} from '../_shared/arcade-snapmon-replay-v2.mjs';
import {VERSION as SNAPMON_VERSION,verifySnapMonReplay} from '../_shared/arcade-snapmon-replay.mjs';
import {verifyArrowEndurance,VERSION as ARROW_ENDURANCE,MAX_MOVES as ARROW_PROOF_MAX} from "../_shared/arcade-arrow-endurance-replay.mjs";
import {verifyStarEndurance,VERSION as STAR_ENDURANCE,MAX_MOVES as STAR_MAX_MOVES} from "../_shared/arcade-star-endurance-replay.mjs";
import {verifyIceEndurance,VERSION as ICE_ENDURANCE,MAX_MOVES as ICE_MAX_MOVES} from "../_shared/arcade-ice-endurance-replay.mjs";
import {verifySyrupBoard as verifySyrupRewardBoard,VERSION as SYRUP_REWARD,RULES as SYRUP_REWARD_RULES,MAX_POURS as SYRUP_REWARD_MAX} from '../_shared/arcade-syrup-endurance-engine-v4.mjs';
import {verifySyrupBoard as verifySyrupUndoBoard,VERSION as SYRUP_UNDO,RULES as SYRUP_UNDO_RULES,MAX_POURS as SYRUP_UNDO_MAX} from '../_shared/arcade-syrup-endurance-engine-v3.mjs';
import {verifySyrupBoard,VERSION as SYRUP_ENDURANCE,MAX_POURS as SYRUP_MAX_POURS} from '../_shared/arcade-syrup-endurance-engine.mjs';
import {verifyKnockdownRoundPrefix,verifySnowDistrictPrefix} from '../_shared/arcade-ledger-prefix-verifiers.mjs';
import {rewardActiveTicks} from '../_shared/arcade-reward-activity.mjs';
// Trusted Edge handler, dependency-free and fixture-testable.
// Never accepts a client score or seed. Authenticated database prepare verifies the existing competitor session.
import {verifyWorkshopReplay,VERSION as WORKSHOP} from '../_shared/arcade-workshop-replay.mjs';
import {verifySweetsEndurance,VERSION as SWEETS_ENDURANCE,MAX_PROOF_MOVES as SWEETS_PROOF_MAX} from '../_shared/arcade-sweets-endurance-replay.mjs';
import {verifySweetsReplay,VERSION as SWEETS} from '../_shared/arcade-sweets-replay.mjs';
import {verifyVillageReplay,VERSION as VILLAGE} from '../_shared/arcade-village-replay.mjs';
import {verifySnowDistrict,VERSION as SNOW_CAMPAIGN,MAX_TICKS as SNOW_DISTRICT_MAX} from '../_shared/arcade-snow-campaign-replay.mjs';
import {verifySnowReplay,VERSION as SNOW} from '../_shared/arcade-snow-replay.mjs';
import {verifyCrossingReplay,VERSION as CROSSING} from '../_shared/arcade-crossing-replay.mjs';
import {verifySkiReplay,VERSION as SKI} from '../_shared/arcade-ski-replay.mjs';
import {verifySkiReplay as verifySkiEndurance,VERSION as SKI_ENDURANCE,MAX_TICKS as SKI_ENDURANCE_MAX} from '../_shared/arcade-ski-endurance-replay.mjs';
import {verifyDashCourseReplay,VERSION as DASH_COURSE} from '../_shared/arcade-dash-course-replay.mjs';
import {verifyDashEnduranceReplay,VERSION as DASH_ENDURANCE} from '../_shared/arcade-dash-endurance-replay.mjs';
import {verifyCrossingEnduranceReplay,VERSION as CROSSING_ENDURANCE} from '../_shared/arcade-crossing-endurance-replay.mjs';
import {verifyBlockReplay as verifyBlockEndurance,VERSION as BLOCK_ENDURANCE} from '../_shared/arcade-block-endurance-replay.mjs';
import {verifyInvadersReplay as verifyInvadersEndurance,VERSION as INVADERS_ENDURANCE} from '../_shared/arcade-invaders-endurance-replay.mjs';
import {verifyInvadersReplay as verifyInvadersFair,VERSION as INVADERS_FAIR} from '../_shared/arcade-invaders-fair-replay.mjs';
import {verifyInvadersReplay as verifyGardenGuard,VERSION as GARDEN_GUARD} from '../_shared/arcade-garden-guard-replay.mjs';
import {verifyChimneyEndurance,VERSION as CHIMNEY_ENDURANCE} from '../_shared/arcade-chimney-endurance-replay.mjs';
import {verifyBubbleReplay as verifyBubbleEndurance,VERSION as BUBBLE_ENDURANCE} from '../_shared/arcade-bubble-endurance-replay.mjs';
import {verifySortingReplay as verifySortingEndurance,VERSION as SORTING_ENDURANCE} from '../_shared/arcade-sorting-endurance-replay.mjs';
import {verifyVillageEnduranceReplay,VERSION as VILLAGE_ENDURANCE,MAX_TICKS as VILLAGE_ENDURANCE_MAX} from '../_shared/arcade-village-endurance-replay.mjs';
import {verifyWorkshopEnduranceReplay,VERSION as WORKSHOP_ENDURANCE,MAX_TICKS as WORKSHOP_ENDURANCE_MAX,MAX_ACTIONS as WORKSHOP_ACTIONS_MAX} from '../_shared/arcade-workshop-endurance-replay.mjs';
const CONTINUOUS_V2=new Map([[SNAPMON_V2,verifySnapMonV2],[SNAPMON_VERSION,verifySnapMonReplay],[ARROW_ENDURANCE,verifyArrowEndurance],[STAR_ENDURANCE,verifyStarEndurance],[ICE_ENDURANCE,verifyIceEndurance],[SWEETS_ENDURANCE,verifySweetsEndurance],[DASH_ENDURANCE,verifyDashEnduranceReplay],[DASH_COURSE,verifyDashCourseReplay],[CROSSING_ENDURANCE,verifyCrossingEnduranceReplay],[BLOCK_ENDURANCE,verifyBlockEndurance],[INVADERS_ENDURANCE,verifyInvadersEndurance],[INVADERS_FAIR,verifyInvadersFair],[GARDEN_GUARD,verifyGardenGuard],[CHIMNEY_ENDURANCE,verifyChimneyEndurance],[BUBBLE_ENDURANCE,verifyBubbleEndurance],["bubble-replay-v3",verifyBubbleEndurance],[SORTING_ENDURANCE,verifySortingEndurance],[VILLAGE_ENDURANCE,verifyVillageEnduranceReplay],[WORKSHOP_ENDURANCE,verifyWorkshopEnduranceReplay]]);

import {verifyBlockReplay as verifyLegacyBlockReplay} from '../_shared/arcade-block-replay-legacy.mjs';
import {verifyBlockReplay,VERSION as BLOCK} from '../_shared/arcade-block-replay.mjs';
import {verifyInvadersReplay,VERSION as INVADERS} from '../_shared/arcade-invaders-replay.mjs';
import {verifyBubbleReplay,VERSION as BUBBLE} from '../_shared/arcade-bubble-replay.mjs';
import {verifyKnockdownRound,VERSION as KNOCKDOWN_ENDURANCE} from '../_shared/arcade-knockdown-endurance-replay.mjs';
import {verifyKnockdownReplay,VERSION as KNOCKDOWN} from '../_shared/arcade-knockdown-replay.mjs';
import {verifySortingReplay,VERSION as SORTING} from '../_shared/arcade-sorting-replay.mjs';
import {verifyTwoGames,CHIMNEY,STACK} from '../_shared/arcade-two-replay.mjs';
import {verifyStackEndurance,RULES as STACK_RULES,PREFIX_RULES as STACK_PREFIX_RULES,MAX_PROOF_TICKS as STACK_PROOF_MAX} from '../_shared/arcade-stack-replay-v2.mjs';
import {verifyCookieEndurance,RULES as COOKIE_RULES,PREFIX_RULES as COOKIE_PREFIX_RULES,PREFIX_BYTES as COOKIE_PREFIX_BYTES,MAX_PROOF_MS as COOKIE_PROOF_MAX,MAX_PROOF_BYTES as COOKIE_PROOF_BYTES} from '../_shared/arcade-cookie-replay-v2.mjs';
import {verifyCookieReplay,VERSION as COOKIE_VERSION} from '../_shared/arcade-cookie-replay.mjs';
import {verifyDashReplay,VERSION} from '../_shared/arcade-dash-replay.mjs';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_BODY=COOKIE_PROOF_BYTES;
async function readBounded(req){
 const length=Number(req.headers.get('content-length')||0);if(length>MAX_BODY)throw Error('Request too large');
 if(!req.body)throw Error('Missing request');const reader=req.body.getReader();let total=0;const parts=[];
 try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BODY){await reader.cancel();throw Error('Request too large')}parts.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(total);let pos=0;for(const part of parts){bytes.set(part,pos);pos+=part.byteLength}
 return {body:JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)),bytes:total};
}
export function arcadeOriginForProject(base){try{const host=new URL(base).hostname;return host==='qkxjvcsnqgpgpdwvdron.supabase.co'?'https://elflympics-workshop-2026.pages.dev':host==='jdijlpxqxiuanyyfflkh.supabase.co'?'https://advent2026.chipinworks.co.uk':null}catch{return null}}
export function createReplayHandler({fetchImpl=fetch,env}){
 return async function(req){
  const origin=req.headers.get('origin'),allowed=(env('ARCADE_ALLOWED_ORIGINS')||'https://advent2026.chipinworks.co.uk,https://elflympics-workshop-2026.pages.dev').split(',').map(x=>x.trim()).filter(Boolean);
  const cors={'content-type':'application/json','cache-control':'no-store','vary':'Origin'};
  if(origin&&allowed.includes(origin)){cors['access-control-allow-origin']=origin;cors['access-control-allow-headers']='authorization, apikey, content-type';cors['access-control-allow-methods']='POST, OPTIONS'}
  const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:cors});
  if(origin&&!allowed.includes(origin))return reply(403,{error:'Origin unavailable'});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  if(req.method!=='POST')return reply(405,{error:'POST required'});
  const auth=req.headers.get('authorization');if(!auth||!/^Bearer [^\s]+$/.test(auth))return reply(401,{error:'Sign in to play'});
  let body,bytes;try{({body,bytes}=await readBounded(req))}catch{return reply(400,{error:'Invalid or oversized replay'})}
  if(!body||typeof body!=='object'||Array.isArray(body)||!(Object.keys(body).sort().join(',')==='attempt_id,trace'||Object.keys(body).sort().join(',')==='attempt_id,cashout,trace'&&body.cashout===true)||!UUID.test(body.attempt_id||''))return reply(400,{error:'Invalid replay request'});
  if(Array.isArray(body.trace?.actions)&&body.trace.actions.length>21600)return reply(400,{error:'Invalid or oversized replay'});
  const base=env('SUPABASE_URL'),anon=env('SUPABASE_ANON_KEY'),service=env('SUPABASE_SERVICE_ROLE_KEY');
  if(!base||!anon||!service)return reply(503,{error:'Ranked verifier unavailable'});
  async function rpc(name,args,key,bearer){
   const response=await fetchImpl(base.replace(/\/$/,'')+'/rest/v1/rpc/'+name,{method:'POST',headers:{'content-type':'application/json','apikey':key,'authorization':bearer},body:JSON.stringify(args)});
   if(!response.ok)return {ok:false,status:response.status};
   return {ok:true,data:await response.json()};
  }
  const cashout=body.cashout===true;
  let p;try{p=await rpc(cashout?'elf_arcade_prepare_cashout':'elf_arcade_prepare_replay',{p_attempt_id:body.attempt_id},anon,auth)}catch{return reply(503,{error:'Could not check your attempt. Try again.'})}
  if(!p.ok)return reply(p.status===401||p.status===403?403:409,{error:'Attempt unavailable. Try again.'});
  const prepared=p.data;
  if(prepared?.status==='finished'&&prepared.board_result)return reply(200,prepared.board_result);
  if(prepared?.status==='finished'&&prepared.district_result)return reply(200,prepared.district_result);
  if(prepared?.status==='finished'&&prepared.round_result)return reply(200,prepared.round_result);
  if(prepared?.status==='finished'&&prepared.result)return reply(200,prepared.result);
  if(prepared?.status!=='active'&&!(prepared?.status==='finished'&&[KNOCKDOWN_ENDURANCE,SNOW_CAMPAIGN,SYRUP_ENDURANCE,SYRUP_UNDO,SYRUP_REWARD].includes(prepared.challenge?.version)))return reply(409,{error:'This attempt is no longer active',status:prepared?.status||'unavailable'});
  if(prepared.attempt_id!==body.attempt_id||!UUID.test(prepared.actor_id||'')||!UUID.test(prepared.session_id||'')||![VERSION,COOKIE_VERSION,CHIMNEY,STACK,SORTING,KNOCKDOWN,KNOCKDOWN_ENDURANCE,SYRUP_ENDURANCE,SYRUP_UNDO,SYRUP_REWARD,BUBBLE,BLOCK,INVADERS,SNOW,SNOW_CAMPAIGN,CROSSING,SKI,SKI_ENDURANCE,VILLAGE,SWEETS,WORKSHOP,...CONTINUOUS_V2.keys()].includes(prepared.challenge?.version))return reply(409,{error:'Verifier version mismatch'});
  if([SYRUP_ENDURANCE,SYRUP_UNDO,SYRUP_REWARD].includes(prepared.challenge.version)){
   if(cashout)return reply(422,{error:'Use completed board cash-out'});
   const c=prepared.challenge,t=body.trace,next=prepared.state?.next_board??1,undo=c.version===SYRUP_UNDO,reward=c.version===SYRUP_REWARD;
   if(c.rules!==(reward?SYRUP_REWARD_RULES:undo?SYRUP_UNDO_RULES:'board-ledger-v2')||c.max_pours!==(reward?SYRUP_REWARD_MAX:undo?SYRUP_UNDO_MAX:SYRUP_MAX_POURS))return reply(409,{error:'Verifier version mismatch'});
   if(!t||typeof t!=='object'||Array.isArray(t)||Object.keys(t).sort().join(',')!=='board,pours'||!Number.isSafeInteger(t.board)||t.board<1||t.board>1000000||!Array.isArray(t.pours)||t.pours.length<1||t.pours.length>SYRUP_MAX_POURS||bytes>8192)return reply(422,{error:'Invalid board proof'});
   let r=null;if(t.board>=next){if(prepared.status!=='active'||t.board!==next)return reply(409,{error:'Board submitted out of sequence'});try{r=(reward?verifySyrupRewardBoard:undo?verifySyrupUndoBoard:verifySyrupBoard)(c.seed,t.board,t)}catch(err){return reply(422,{error:err instanceof Error?err.message:'Invalid board proof'})}}
   let result;try{result=await rpc('elf_arcade_commit_syrup_board',{p_attempt_id:prepared.attempt_id,p_actor:prepared.actor_id,p_session:prepared.session_id,p_trace:t,p_points:r?.points??null,p_moves:r?.moves??null,p_terminal:r?.terminal??null},service,'Bearer '+service)}catch{return reply(503,{error:'Board not confirmed. Retry the same proof.'})}
   if(!result.ok)return reply(result.status===401||result.status===403?403:409,{error:'Board not confirmed. Retry the same proof.'});
   return reply(200,result.data);
  }
  if(cashout&&[SNOW_CAMPAIGN,KNOCKDOWN_ENDURANCE].includes(prepared.challenge.version)){
   let v;try{v=prepared.challenge.version===SNOW_CAMPAIGN?verifySnowDistrictPrefix(prepared.challenge.seed,prepared.state,body.trace,prepared.elapsed_ms,prepared.challenge.rescue_rules??null):verifyKnockdownRoundPrefix(prepared.challenge.seed,prepared.state?.next_round??0,body.trace,prepared.elapsed_ms)}catch(e){return reply(422,{error:e.message})}
   let q;try{q=await rpc('elf_arcade_commit_cashout',{p_attempt_id:prepared.attempt_id,p_actor:prepared.actor_id,p_session:prepared.session_id,p_trace:{...body.trace,objective:v.objective,terminal:'cashout',reward_ticks:v.rewardTicks??v.ticks,eligible:v.eligible},p_score:v.score,p_ticks:v.ticks,p_eligible:v.eligible},service,'Bearer '+service)}catch{return reply(503,{error:'Cash-out not confirmed'})}if(!q.ok)return reply(409,{error:'Cash-out not confirmed'});return reply(200,q.data);
  }
  if(prepared.challenge.version===SNOW_CAMPAIGN){
   const c=prepared.challenge;
   if(c.rules!=='district-ledger-v2'||c.max_district_ticks!==SNOW_DISTRICT_MAX||c.tick_hz!==20||c.max_bytes!==1048576)return reply(409,{error:'Verifier version mismatch'});
   const t=body.trace,next=prepared.state?.districts??0;
   if(!t||typeof t!=='object'||Array.isArray(t)||Object.keys(t).sort().join(',')!=='controls,district,ticks'||!Number.isSafeInteger(t.district)||t.district<0||t.district>9||!Number.isSafeInteger(t.ticks)||t.ticks<1||t.ticks>SNOW_DISTRICT_MAX||typeof t.controls!=='string'||t.controls.length!==t.ticks*4)return reply(422,{error:'Invalid district proof'});
   let r=null;if(t.district>=next){if(prepared.status!=='active'||t.district!==next)return reply(409,{error:'District submitted out of sequence'});try{r=verifySnowDistrict(c.seed,prepared.state,t,prepared.elapsed_ms,c.rescue_rules??null)}catch(err){return reply(422,{error:err instanceof Error?err.message:'Invalid district proof'})}}
   let result;try{result=await rpc('elf_arcade_commit_snow_district',{p_attempt_id:prepared.attempt_id,p_actor:prepared.actor_id,p_session:prepared.session_id,p_trace:t,p_state:r?.state??null,p_score:r?.score??null,p_ticks:r?.ticks??null,p_objective:r?.objective??null,p_reward_ticks:r?.rewardTicks??null,p_terminal:r?.terminal??null,p_epoch:prepared.epoch??null},service,'Bearer '+service)}catch{return reply(503,{error:'District not confirmed. Retry the same proof.'})}
   if(!result.ok)return reply(result.status===401||result.status===403?403:409,{error:'District not confirmed. Retry the same proof.'});
   return reply(200,result.data);
  }
  if(prepared.challenge.version===KNOCKDOWN_ENDURANCE){

   const c=prepared.challenge;
   if(c.rules!=='round-ledger-v2'||c.max_round_ticks!==3600||c.max_round_bytes!==4096||c.tick_hz!==60)return reply(409,{error:'Verifier version mismatch'});
   if(bytes>8192)return reply(400,{error:'Oversized round proof'});
   let r;try{r=verifyKnockdownRound(c.seed,body.trace?.round,body.trace,prepared.elapsed_ms)}catch(err){return reply(422,{error:err instanceof Error?err.message:'Invalid round proof'})}
   let result;try{result=await rpc('elf_arcade_commit_knockdown_round',{p_attempt_id:prepared.attempt_id,p_actor:prepared.actor_id,p_session:prepared.session_id,p_trace:body.trace,p_score:r.score,p_ticks:r.ticks,p_objective:r.objective},service,'Bearer '+service)}catch{return reply(503,{error:'Round not confirmed. Retry the same proof.'})}
   if(!result.ok)return reply(result.status===401||result.status===403?403:409,{error:'Round not confirmed. Retry the same proof.'});
   return reply(200,result.data);
  }
  const extendedBlock=prepared.challenge.version===BLOCK&&prepared.challenge.max_ticks===21600;
  const enduranceStack=prepared.challenge.version===STACK&&[STACK_RULES,STACK_PREFIX_RULES].includes(prepared.challenge.rules)&&prepared.challenge.max_ticks===STACK_PROOF_MAX;
  if(prepared.challenge.version===STACK&&prepared.challenge.rules!==undefined&&!enduranceStack)return reply(409,{error:'Verifier version mismatch'});
  const enduranceCookie=prepared.challenge.version===COOKIE_VERSION&&[COOKIE_RULES,COOKIE_PREFIX_RULES].includes(prepared.challenge.rules)&&prepared.challenge.max_ms===COOKIE_PROOF_MAX&&prepared.challenge.max_bytes===COOKIE_PROOF_BYTES&&(prepared.challenge.rules!==COOKIE_PREFIX_RULES||(prepared.challenge.prefix_bytes===COOKIE_PREFIX_BYTES&&prepared.challenge.max_orders===1200));
  if(prepared.challenge.version===COOKIE_VERSION&&prepared.challenge.rules!==undefined&&!enduranceCookie)return reply(409,{error:'Verifier version mismatch'});
  const enduranceSki=prepared.challenge.version===SKI_ENDURANCE&&prepared.challenge.rules==='endurance-v2'&&prepared.challenge.max_ticks===SKI_ENDURANCE_MAX&&prepared.challenge.tick_hz===60&&prepared.challenge.max_bytes===1048576;
  if(prepared.challenge.version===SKI_ENDURANCE&&!enduranceSki)return reply(409,{error:'Verifier version mismatch'});
  const continuous=CONTINUOUS_V2.get(prepared.challenge.version);
  const continuousVersion=prepared.challenge.version,arrowV2=continuousVersion===ARROW_ENDURANCE,villageV2=continuousVersion===VILLAGE_ENDURANCE,workshopV2=continuousVersion===WORKSHOP_ENDURANCE,sweetsV2=continuousVersion===SWEETS_ENDURANCE,starV2=continuousVersion===STAR_ENDURANCE,iceV2=continuousVersion===ICE_ENDURANCE;
  if([SNAPMON_VERSION,SNAPMON_V2].includes(continuousVersion)&&![1,2,3].includes(prepared.challenge.ranked_level))return reply(409,{error:'Verifier version mismatch'});
  if(continuous&&(prepared.challenge.rules!=='endurance-v2'||prepared.challenge.max_ticks!==(villageV2?VILLAGE_ENDURANCE_MAX:workshopV2?WORKSHOP_ENDURANCE_MAX:starV2?STAR_MAX_MOVES:sweetsV2?SWEETS_PROOF_MAX:arrowV2?ARROW_PROOF_MAX:iceV2?ICE_MAX_MOVES:432000)||prepared.challenge.tick_hz!==(villageV2?25:workshopV2?20:60)||prepared.challenge.max_bytes!==1048576||(workshopV2&&prepared.challenge.max_actions!==WORKSHOP_ACTIONS_MAX)))return reply(409,{error:'Verifier version mismatch'});
  if(!enduranceCookie&&!enduranceSki&&!continuous&&bytes>524288)return reply(400,{error:'Invalid or oversized replay'});
  if(!extendedBlock&&!enduranceCookie&&!enduranceSki&&!continuous&&(bytes>262144||(Array.isArray(body.trace?.actions)&&body.trace.actions.length>9600)))return reply(400,{error:'Invalid or oversized replay'});
  if(cashout&&!continuous&&!enduranceSki&&!enduranceCookie&&!enduranceStack)return reply(422,{error:"Cash-out is unavailable for this game"});
  let verified;
  try{verified=continuous?continuous(prepared.challenge.seed,body.trace,prepared.elapsed_ms,cashout,[SNAPMON_VERSION,SNAPMON_V2].includes(continuousVersion)?prepared.challenge.ranked_level:undefined):enduranceSki?verifySkiEndurance(prepared.challenge.seed,body.trace,prepared.elapsed_ms,cashout):enduranceCookie?verifyCookieEndurance(prepared.challenge.seed,body.trace,prepared.elapsed_ms,prepared.challenge.rules,cashout):enduranceStack?verifyStackEndurance(prepared.challenge.seed,body.trace,prepared.elapsed_ms,prepared.challenge.rules,cashout):prepared.challenge.version===WORKSHOP?verifyWorkshopReplay(prepared.challenge.seed,body.trace,prepared.elapsed_ms):prepared.challenge.version===SWEETS?verifySweetsReplay(prepared.challenge.seed,body.trace,prepared.elapsed_ms):prepared.challenge.version===VILLAGE?verifyVillageReplay(prepared.challenge.seed,body.trace,prepared.elapsed_ms):prepared.challenge.version===SNOW?verifySnowReplay(prepared.challenge.seed,body.trace,prepared.elapsed_ms):prepared.challenge.version===CROSSING?verifyCrossingReplay(prepared.challenge.seed,body.trace,prepared.elapsed_ms):prepared.challenge.version===SKI?verifySkiReplay(prepared.challenge.seed,body.trace,prepared.elapsed_ms):prepared.challenge.version===BLOCK?(extendedBlock?verifyBlockReplay:verifyLegacyBlockReplay)(prepared.challenge.seed,body.trace,prepared.elapsed_ms):prepared.challenge.version===INVADERS?verifyInvadersReplay(prepared.challenge.seed,body.trace,prepared.elapsed_ms):prepared.challenge.version===BUBBLE?verifyBubbleReplay(prepared.challenge.seed,body.trace,prepared.elapsed_ms):prepared.challenge.version===KNOCKDOWN?verifyKnockdownReplay(prepared.challenge.seed,body.trace,prepared.elapsed_ms):prepared.challenge.version===SORTING?verifySortingReplay(prepared.challenge.seed,body.trace,prepared.elapsed_ms):[CHIMNEY,STACK].includes(prepared.challenge.version)?verifyTwoGames(prepared.challenge.version,prepared.challenge.seed,body.trace,prepared.elapsed_ms):(prepared.challenge.version===COOKIE_VERSION?verifyCookieReplay:verifyDashReplay)(prepared.challenge.seed,body.trace,prepared.elapsed_ms)}
  catch(err){return reply(422,{error:err instanceof Error?err.message:'Invalid replay'})}
  let rewardTicks;try{rewardTicks=(enduranceStack||enduranceCookie||enduranceSki||continuous)?verified.rewardTicks:rewardActiveTicks(prepared.challenge.version,body.trace,verified)}catch{return reply(422,{error:'Invalid verified activity'})}
  if(cashout){
   const t={...body.trace,objective:verified.objective??0,terminal:'cashout',reward_ticks:rewardTicks,eligible:!!verified.eligible,...(continuousVersion==='bubble-replay-v3'?{completed_levels:verified.completed_levels}:{}),...(enduranceStack?{pushes:verified.pushes}:{}),...(enduranceSki?{metres:verified.metres}:{}),...([DASH_ENDURANCE,DASH_COURSE].includes(prepared.challenge.version)?{gifts:verified.gifts}:prepared.challenge.version===CROSSING_ENDURANCE?{parcels:verified.parcels}:villageV2?{delivered:verified.delivered,houses:verified.houses,stages:verified.stages,gifts:verified.gifts,lives:verified.lives}:{} )};
   const eligible=!!verified.eligible&&rewardTicks>0;
   let receipt;try{receipt=await rpc('elf_arcade_commit_cashout',{p_attempt_id:prepared.attempt_id,p_actor:prepared.actor_id,p_session:prepared.session_id,p_trace:t,p_score:verified.score,p_ticks:verified.ticks,p_eligible:eligible},service,'Bearer '+service)}catch{return reply(503,{error:'Cash-out not confirmed. Retry the same proof.'})}
   if(!receipt.ok)return reply(receipt.status===403?403:409,{error:'Cash-out not confirmed. Retry the same proof.'});return reply(200,receipt.data);
  }
  let committed;try{committed=await rpc('elf_arcade_commit_replay',{p_attempt_id:prepared.attempt_id,p_actor:prepared.actor_id,p_session:prepared.session_id,p_trace:{...([CHIMNEY,STACK,SORTING,KNOCKDOWN,BUBBLE,BLOCK,INVADERS,SNOW,CROSSING,SKI,VILLAGE,SWEETS,WORKSHOP].includes(prepared.challenge.version)?{...body.trace,objective:verified.objective,...(enduranceStack||[SNOW,VILLAGE,WORKSHOP].includes(prepared.challenge.version)?{terminal:prepared.challenge.version===WORKSHOP&&verified.ticks===18000&&verified.terminal==='finished'?'time_limit':verified.terminal}: {})}:body.trace),...(enduranceStack?{pushes:verified.pushes}:{}),...(enduranceCookie?{objective:verified.objective,terminal:verified.terminal,...(prepared.challenge.rules===COOKIE_PREFIX_RULES?{prefix_reason:verified.prefixReason,last_order_ms:verified.lastOrderMs,proof_bytes:verified.proofBytes}:{})}:{}),...(enduranceSki?{objective:verified.objective,metres:verified.metres,terminal:verified.terminal}:{}),...(continuous?{objective:verified.objective,terminal:verified.terminal,eligible:verified.eligible,...([DASH_ENDURANCE,DASH_COURSE].includes(prepared.challenge.version)?{gifts:verified.gifts}:prepared.challenge.version===CROSSING_ENDURANCE?{parcels:verified.parcels}:villageV2?{delivered:verified.delivered,houses:verified.houses,stages:verified.stages,gifts:verified.gifts,lives:verified.lives}:workshopV2?{prefix_reason:verified.terminal==='ranked-cap'?(verified.ticks===WORKSHOP_ENDURANCE_MAX?'time':'actions'):null}:{})}:{}),reward_ticks:rewardTicks},p_score:verified.score,p_ticks:verified.ticks},service,'Bearer '+service)}catch{return reply(503,{error:'Result not confirmed. Retry to retrieve the same receipt.'})}
  if(!committed.ok)return reply(committed.status===401||committed.status===403?403:409,{error:'Result not confirmed. Retry verification.'});
  return reply(200,committed.data);
 };
}
