const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/index.html','utf8');
const body=src.slice(src.indexOf('const ZONE_LENGTH=18;'),src.indexOf('function expressState('));
const game=new Function('const T=32,COLS=7,W=COLS*T,MID=3,WRAP=W+144;let rng=Math.random;'+body+';return {makeLane,riverSettings,difficultyFor,laneCode,CROSSING_PATTERNS,seed:n=>{rng=(()=>{let v=n>>>0;return()=>{v=(1664525*v+1013904223)>>>0;return v/4294967296}})()}}')();
let previous=1,previousHazards=0;
for(let stage=0;stage<=10;stage++){let coverage=0,count=0,hazards=0;for(let slot=0;slot<18;slot++){const row=2+stage*18+slot;if(game.laneCode(row)!=='S')hazards++;for(let seed=1;seed<=60;seed++){game.seed(seed*127+row*777);const lane=game.makeLane(row);if(lane.type!=='river')continue;assert.equal(lane.objects.length,3);for(const o of lane.objects)assert(o.width<368/3);coverage+=lane.objects.reduce((a,o)=>a+o.width,0)/368;count++;}}assert(hazards>=previousHazards);assert(coverage/count<=previous+.003);previous=coverage/count;previousHazards=hazards;}
assert(src.includes('platformAt(lane,(player.x+(player.floater||0)+.5)*T)'));console.log('Snowy Crossing difficulty regression passed');
