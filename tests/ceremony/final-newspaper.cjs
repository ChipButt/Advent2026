'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('app.js','utf8');
const start=source.indexOf('let finalNewspaperOwner='),end=source.indexOf('function renderClubhouseEvent(){',start);
assert(start>=0&&end>start,'newspaper helpers present');
let timestamp=Date.parse('2026-12-25T00:29:59Z'),calls=[],renderCount=0,respond;
const context=vm.createContext({
 Date:class extends Date{static now(){return timestamp}},Intl,workshop:false,conf:{isolated:false},isolatedFinalPreview:false,finalStandingsPreview:false,finalPreviewMedalsOwner:null,finalPreviewMedals:[],finalEventCutoff:Date.parse('2026-12-25T00:30:00Z'),state:{session:{user:{id:'a'}}},homeVisible:()=>true,renderClubhouseEvent:()=>++renderCount,api:(path,options)=>{calls.push({path,options});return new Promise(resolve=>respond=resolve)}
});
context.finalPreviewActive=()=>context.finalStandingsPreview;vm.runInContext(source.slice(start,end),context);
const run=s=>vm.runInContext(s,context);
const rows=[{player_id:'c',display_name:'Holly',position:3,events_finished:24},{player_id:'b',display_name:'Frost',position:2,events_finished:24},{player_id:'a',display_name:'Aurora',position:1,events_finished:24},{player_id:'d',display_name:'Star',position:1,events_finished:24},{player_id:'e',display_name:'Unranked',position:1,events_finished:0}];
(async()=>{
assert.equal(run('finalNewspaperActive()'),false);run('ensureFinalNewspaper()');assert.equal(calls.length,0,'no pre-cutoff requests');
timestamp=Date.parse('2026-12-25T00:30:00Z');assert.equal(run('finalNewspaperActive()'),true);assert.equal(run('finalNewspaperWinners()'),null);assert.match(run('finalNewspaperCopy(null).lead'),/as soon as they are confirmed/);
run('ensureFinalNewspaper();ensureFinalNewspaper()');assert.equal(calls.length,1);assert.equal(calls[0].options.expectedOwner,'a');
respond({owner:'a',medals:rows});await new Promise(resolve=>setImmediate(resolve));assert.equal(renderCount,1);assert.match(run('finalNewspaperCopy(finalNewspaperWinners()).lead'),/Aurora and Star share the championship crown; Frost claims silver; Holly secures bronze/);assert.doesNotMatch(run('finalNewspaperCopy(finalNewspaperWinners()).lead'),/Unranked/);
run("state.session.user.id='b'");assert.equal(run('finalNewspaperWinners()'),null,'results scoped to current account');
run('workshop=true;conf.isolated=true;isolatedFinalPreview=true;finalStandingsPreview=false');assert.equal(run('finalNewspaperActive()'),false);run('ensureFinalNewspaper()');assert.equal(calls.length,1);
context.finalPreviewMedals=rows;run("finalPreviewMedalsOwner='b';finalStandingsPreview=true");assert.equal(run('finalNewspaperActive()'),true);assert.match(run('finalNewspaperCopy(finalNewspaperWinners()).lead'),/Frost claims silver/);run('ensureFinalNewspaper()');assert.equal(calls.length,1,'Workshop preview uses only shared in-memory winners');
run('finalStandingsPreview=false');assert.equal(run('finalNewspaperActive()'),false);
assert.match(source,/games may not be packed away for long/);assert.doesNotMatch(source,/button\.textContent="Return to Workshop"/);
assert.match(run('finalNewspaperCopy([]).lead'),/No official podium places/);
console.log('PASS: before/after cutoff, no invented winners, actual names/ties, owner scoping, Workshop preview/reset, empty results and village hint');
})().catch(e=>{console.error(e);process.exitCode=1});
