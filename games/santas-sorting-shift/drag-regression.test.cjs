/* Actual Sorting Shift source, no production data. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"game.js"),"utf8");
const {activeBins}=require("./engine.js");
const layout=source.slice(source.indexOf("const legacyBins="),source.indexOf("const giftColors"));
const build=new Function("activeBins","game","eventMode",layout+"\nlayoutBins();return binList;");
const initial=build(activeBins,{level:1},true);
assert.equal(initial.length,6,"all six approved bays must be visible from the start");
assert.deepEqual(initial.map(b=>b.id),["gift","coal","express","fragile","oversize","returns"]);
for(let level=1;level<=12;level++)assert.deepEqual(build(activeBins,{level},true),initial,"all bay positions remain stable at stage "+level);
assert.equal(build(activeBins,{level:1},false).length,3,"classic mode retains its original bays");
const dropSource=source.slice(source.indexOf("function drop("),source.indexOf('canvas.addEventListener("pointerdown"'));
const runDrop=new Function("eventMode","binList","releaseX","releaseY","cancelled","dx","dy",`
 let drag={id:5,pointer:1,kind:"touch",pointerX:50,pointerY:380,x:50,y:380,dx,dy};
 let outcome=null;
 const binAt=(x,y)=>binList.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
 const worldPoint=()=>({x:releaseX,y:releaseY});
 const canvas={hasPointerCapture:()=>false};
 const game={sort:(id,bin)=>outcome=["sort",id,bin],release:id=>outcome=["release",id],consume:()=>[]};
 const handle=()=>{};
 `+dropSource+`
 drop({pointerId:1,preventDefault(){}},cancelled);return outcome;
 `);
assert.deepEqual(runDrop(true,initial,50,380,false,0,0),["sort",5,"gift"]);
assert.deepEqual(runDrop(true,initial,280,380,false,0,0),["sort",5,"express"]);
assert.deepEqual(runDrop(true,initial,50,210,false,0,0),["release",5],"stale move position cannot trigger a drop");
assert.deepEqual(runDrop(true,initial,50,380,true,0,0),["release",5],"cancelled drag must release");
console.log("PASS: six stable bays, real release positions, cancellation and classic mode");
