'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('assets/village-house/index.html','utf8'),start=source.indexOf('const GARDEN_IDLE_MS='),end=source.indexOf('function stopGardenCompanion()',start);
assert(start>=0&&end>start);
let originals=0,painted=0,captured=0;
function canvas(){return {width:384,height:384,getContext(){return {clearRect(){},drawImage(){painted++}}}};}
const document={createElement(){captured++;return canvas();}};
const draw=new Function('document',source.slice(start,end)+';return drawGardenIdlePose;')(document);
const rig={gardenDraw(){originals++;return true}},entry={canvas:canvas(),key:'owner-fox',asleep:false,idleSize:128};
for(let i=0;i<80;i++)assert(draw(rig,entry,(i+.5)*6700/80));
assert.equal(entry.idleCache.frames.size,80);assert.equal(originals,80);assert.equal(captured,80);
for(let k=1;k<=5;k++)for(let i=0;i<80;i++)assert(draw(rig,entry,k*6700+(i+.5)*6700/80));
assert.equal(originals,80,'same animation cycle reuses poses without new rig renders');assert.equal(captured,80);
entry.asleep=true;assert(draw(rig,entry,0));assert.equal(originals,81);assert.equal(entry.idleCache.frames.size,1,'new rest state has separate pose cache');
entry.wake=.2;assert(draw(rig,entry,0));assert.equal(originals,82,'transient wake draws actual fresh pose');assert.equal(entry.idleCache.frames.size,1);entry.wake=null;
entry.key='other-owner';assert(draw(rig,entry,0));assert.equal(originals,83);assert.equal(entry.idleCache.frames.size,1,'another pet identity cannot reuse old look');
entry.idleSize=224;assert(draw(rig,entry,0));assert.equal(originals,84);assert.equal(entry.idleCache.frames.size,1,'different artwork density invalidates old frames');
const map=source.slice(source.indexOf('function mapShop('),source.indexOf('function activateVillageDestination('));assert(!map.includes('<animateTransform'),'tiny map windows are not continuous SMIL animators');assert.match(map,/class="map-smoke"/);assert.match(source,/#garden \[data-zone="elf"\] \.elf-motion\{animation:cottage-idle/);assert.match(source,/\.smoke\{animation:smoke/,'full-size cottage retains smoke');
console.log('PASS: bounded 80-frame garden cache, stable replay, identity/sleep/density invalidation, fresh wake motion, static miniature map only.');
