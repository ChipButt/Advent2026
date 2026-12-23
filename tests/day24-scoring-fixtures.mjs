import fs from 'node:fs';
import assert from 'node:assert/strict';
const js=fs.readFileSync('games/christmas-village-hunt/game-v4.js','utf8');
function section(a,b){let i=js.indexOf(a),j=js.indexOf(b,i);assert(i>=0&&j>i);return js.slice(i,j)}
const code=section('const ELF_DIFFICULTY=','const goalZone=')+section('function deliver()','function flyGift(')+section('function collect(','function finishRun(')+section('function placeCottageGift()','function interact(');
const run=new Function('diff','scenario',`const $=()=>({}),window={},navigator={},hero={group:{position:{x:0,y:0,z:0}}},state={mode:'running',playMode:'challenge',difficulty:diff,baseScore:0,score:0,gifts:0,carried:[],sleighGifts:0,houseCount:0,elapsed:1,lastPickup:-50,lives:3,time:120},targetCount=12,deckHeight=.68,HOUSE_BONUS=100,ALL_BONUS=400,buildings=Array(7).fill(0),keys=new Set();let joyX=0,joyY=0,touchSprint=false;const atSleigh=()=>true,dockWorld=(a,b)=>[a,b],flyGift=()=>{},toast=()=>{},updateHud=()=>{},pickupSparkles=()=>{},housePoint=()=>({x:0,z:0}),TREE_Z=-1.55;${code}
const pick=(n)=>{for(let i=0;i<n;i++){let g={active:true,x:0,y:0,z:0,i,group:{visible:true}};collect(g);collect(g);}};
const cottage=()=>{state.house={delivered:false,ring:{material:{color:{set(){}}}},gift:{}};placeCottageGift();placeCottageGift();state.house=null};
if(scenario==='partial'){pick(3)}
if(scenario==='bank'){pick(3);deliver();deliver();}
if(scenario==='singleCottage'){pick(1);cottage()}
if(scenario==='full'){pick(12);deliver();deliver()}
if(scenario==='extra'){pick(19);deliver();deliver()}
if(scenario==='allCottages'){pick(7);for(let i=0;i<7;i++)cottage();pick(12);deliver();deliver()}
return {base:state.baseScore,score:state.score,gifts:state.gifts,sleigh:state.sleighGifts,trees:state.houseCount,done:state.delivered===true,carried:state.carried.length};`);
const expected={zero:0,partial:300,bank:900,singleCottage:200,full:5010,extra:5710,allCottages:6810};
for(let d of ['easy','medium','hard'])for(let [scenario,e] of Object.entries(expected)){const r=run(d,scenario);assert.equal(r.base,e,scenario);assert.equal(r.score,Math.round(e*({easy:.8,medium:1,hard:1.3}[d])));console.log(d,scenario,r.score)}
console.log('21 real score-function fixtures: duplicate pickup, deposit and cottage placement rejected; unchanged banked-gift and completion baseline.');
