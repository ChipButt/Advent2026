import fs from 'node:fs';import assert from 'node:assert/strict';
import {verifyDashReplay} from '../../supabase/functions/_shared/arcade-dash-replay.mjs';
import {verifyCookieReplay} from '../../supabase/functions/_shared/arcade-cookie-replay.mjs';
import {verifyTwoGames} from '../../supabase/functions/_shared/arcade-two-replay.mjs';
import {verifySortingReplay} from '../../supabase/functions/_shared/arcade-sorting-replay.mjs';
import {verifyKnockdownReplay} from '../../supabase/functions/_shared/arcade-knockdown-replay.mjs';
import {verifyBubbleReplay} from '../../supabase/functions/_shared/arcade-bubble-replay.mjs';
import {verifyBlockReplay} from '../../supabase/functions/_shared/arcade-block-replay-legacy.mjs';
import {verifyInvadersReplay} from '../../supabase/functions/_shared/arcade-invaders-replay.mjs';
import {verifySnowReplay} from '../../supabase/functions/_shared/arcade-snow-replay.mjs';
import {verifyCrossingReplay} from '../../supabase/functions/_shared/arcade-crossing-replay.mjs';
import {verifySkiReplay} from '../../supabase/functions/_shared/arcade-ski-replay.mjs';
import {verifyVillageReplay} from '../../supabase/functions/_shared/arcade-village-replay.mjs';
import {verifySweetsReplay} from '../../supabase/functions/_shared/arcade-sweets-replay.mjs';
import {verifyWorkshopReplay} from '../../supabase/functions/_shared/arcade-workshop-replay.mjs';
const mapping={'christmas-dash-replay-v1':verifyDashReplay,'cookie-co-replay-v1':verifyCookieReplay,'chimney-replay-v1':(seed,t,e)=>verifyTwoGames('chimney-replay-v1',seed,t,e),'stack-replay-v1':(seed,t,e)=>verifyTwoGames('stack-replay-v1',seed,t,e),'sorting-shift-replay-v1':verifySortingReplay,'knockdown-replay-v1':verifyKnockdownReplay,'bubble-replay-v1':verifyBubbleReplay,'block-breaker-replay-v1':verifyBlockReplay,'invaders-replay-v1':verifyInvadersReplay,'snow-shoveller-replay-v1':verifySnowReplay,'crossing-replay-v1':verifyCrossingReplay,'ski-replay-v1':verifySkiReplay,'village-hunt-replay-v1':verifyVillageReplay,'sweets-replay-v1':verifySweetsReplay,'workshop-watch-replay-v1':verifyWorkshopReplay};
const cases=JSON.parse(fs.readFileSync('tests/arcade/replay-parent-goldens.json','utf8'));assert.equal(cases.length,15);
const report=[];
for(const c of cases){const v=c.verified.version,f=mapping[v];assert(f);assert.equal(f(c.seed,c.trace,1e7).score,c.verified.score,v);let outcomes=[];for(const seed of new Set([c.seed,0,1,2,3,4,5,6,7,8,9,42,12345,4294967295])){try{const r=f(seed,c.trace,1e7);outcomes.push({seed,score:r.score,terminal:r.terminal,eligible:r.eligible})}catch(e){outcomes.push({seed,rejected:e.message})}}
 assert(outcomes.some(o=>o.rejected||o.score!==c.verified.score),v+' source-identical trace did not reveal opportunity variation');
 report.push({validator:v,baselineScore:c.verified.score,outcomes});console.log(v,JSON.stringify(outcomes))}
fs.writeFileSync('matched-week-replay-seed-evidence.json',JSON.stringify(report,null,2));console.log('All 15 actual replay engines show seed-dependent outcomes. Identical actions are not identical optimal strategy; fair comparison requires matched opportunity.');
