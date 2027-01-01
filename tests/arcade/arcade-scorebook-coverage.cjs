// Every machine has a distinct, complete authored eight-bar score grid.
// This is source coverage; native WebAudio playback is separately verified
// via MATRIX_MUSIC=1 in final-lifecycle-matrix-native.mjs.
const fs=require('node:fs'),assert=require('node:assert/strict');
const hub=fs.readFileSync('assets/elfington/arcade-hub.js','utf8'),engine=fs.readFileSync('games/shared/arcade-music-engine.js','utf8');
const catalog=JSON.parse(hub.match(/const LOCAL=Object.freeze\((\{.*?\})\);/)[1]);
const tables=new Set(JSON.parse(hub.match(/const ROOM_BOARD_IDS=new Set\((\[.*?\])\);/)[1]));
const settings=new Set(JSON.parse(hub.match(/const AUDIO_MACHINE_IDS=new Set\((\[.*?\])\);/)[1]));
const tracks=JSON.parse(engine.match(/const tracks=(\{.*?\});/)[1]),patterns=JSON.parse(engine.match(/const patterns=(\{.*?\});/)[1]);
const machines=Object.keys(catalog).filter(id=>!tables.has(id));assert.equal(machines.length,22);assert.equal(settings.size,22);
assert.deepEqual([...settings].sort(),machines.sort());
const signatures=new Set(),families=new Set();for(const id of machines){const [family,bpm,shift,ramp]=tracks[id];const bars=patterns[family];assert(bpm>0&&ramp>=0);assert.equal(bars.length,128);assert(!families.has(family),'shared arrangement: '+id);families.add(family);let melody=[];for(let i=0;i<128;i++){assert(Array.isArray(bars[i]));for(const [offset,kind,n,length,velocity,pan] of bars[i]){assert(offset>=0&&offset<.25&&length>=0&&velocity>0&&pan>=-1&&pan<=1);if(kind==='lead')melody.push([i,offset,n+shift,length]);}}assert(melody.length>=24,id+' absent melody');const sig=JSON.stringify(melody.map(([i,s,n,l])=>[i,s,n-melody[0][2],l]));assert(!signatures.has(sig),id+' duplicated/transposed melody');signatures.add(sig);console.log('PASS',id,'independent eight-bar melody',melody.length,'notes');}
assert.equal(signatures.size,22);
