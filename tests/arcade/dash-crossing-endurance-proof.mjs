import assert from 'node:assert/strict';
import fs from 'node:fs';
import {verifyDashEnduranceReplay as dash,encodeDashControls,decodeDashControls,COMMANDS as DASH_COMMANDS} from '../../supabase/functions/_shared/arcade-dash-endurance-replay.mjs';
import {verifyCrossingEnduranceReplay as crossing} from '../../supabase/functions/_shared/arcade-crossing-endurance-replay.mjs';
import {verifyDashReplay} from '../../supabase/functions/_shared/arcade-dash-replay.mjs';
import {verifyCrossingReplay} from '../../supabase/functions/_shared/arcade-crossing-replay.mjs';
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const encodings=[encodeDashControls([])];
for(const a of DASH_COMMANDS){const one=[a];encodings.push(encodeDashControls(one));assert.deepEqual(decodeDashControls(encodeDashControls(one)),one);for(const b of DASH_COMMANDS)if(b!==a){const pair=[a,b];encodings.push(encodeDashControls(pair));assert.deepEqual(decodeDashControls(encodeDashControls(pair)),pair)}}
assert.equal(new Set(encodings).size,37);
assert.throws(()=>decodeDashControls('l'),/Invalid dash control/);
assert.throws(()=>decodeDashControls(''),/Invalid dash control/);
assert.throws(()=>encodeDashControls(['left','left']),/Invalid controls/);
for(const [name,verify,legacy,oldMax] of [['dash',dash,verifyDashReplay,7200],['crossing',crossing,verifyCrossingReplay,9600]]){
 const fixture=JSON.parse(fs.readFileSync('tests/arcade/'+name+'-endurance-long-golden.json','utf8'));
 const {seed,trace,elapsed,expected}=fixture;
 assert.deepEqual(verify(seed,trace,elapsed),expected);
 assert.ok(expected.eligible&&expected.rewardTicks>0&&expected.terminal==='crash'&&trace.ticks>oldMax);
 const prefix={ticks:oldMax,controls:trace.controls.slice(0,oldMax)};
 assert.throws(()=>verify(seed,prefix,oldMax/60*1000),/Incomplete/);
 const oldActions=[];
 for(let t=0;t<oldMax;t++){const c=prefix.controls[t];if(name==='dash'){for(const op of decodeDashControls(c))oldActions.push([t,op]);}else if(c!=='A')oldActions.push([t,[null,'left','right','up'][alphabet.indexOf(c)]]);}
 const historic=legacy(seed,{ticks:oldMax,actions:oldActions},oldMax/60*1000);
 assert.ok(historic.score>0);
 assert.throws(()=>verify(seed,{...trace,score:100},elapsed),/shape/);
 assert.throws(()=>verify(seed,{...trace,controls:trace.controls.slice(1)},elapsed),/timing|limits/);
 assert.throws(()=>verify(seed,{...trace,controls:'/'+trace.controls.slice(1)},elapsed),/Invalid/);
 assert.throws(()=>verify(seed,{...trace,ticks:trace.ticks+1,controls:trace.controls+'A'},elapsed+100),/continued after/);
 assert.throws(()=>verify(seed,trace,1),/timing|limits/);
 console.log(name+' native deterministic long golden',expected, 'legacy cap accepted',historic.score,'same prefix rejected by V2');
}
assert.throws(()=>dash(0,{ticks:2,controls:'BC'},1000),/rate exceeded/);
console.log('PASS: genuine long natural crashes, old prefix not accepted in V2, old v1 remains intact, invalid/extended inputs rejected.');
