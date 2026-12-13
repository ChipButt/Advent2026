/* Runs actual game.js against a DOM/canvas stub; does not touch player data. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"game.js"),"utf8");
const {activeBins}=require("./engine.js");
const layout=source.slice(source.indexOf("const legacyBins="),source.indexOf("const giftColors"));
const build=new Function("activeBins","game","eventMode",layout+"\nlayoutBins();return binList;");
const initial=build(activeBins,{level:1},true);
for(let level=1;level<=12;level++)assert.deepEqual(build(activeBins,{level},true).slice(0,3),initial,"The original bays must remain stable at stage "+level);
assert.equal(initial.length,3);assert.equal(build(activeBins,{level:3},true).length,4);assert.equal(build(activeBins,{level:7},true).length,6);
console.log("PASS: Sorting Shift bays remain stationary as new bays open");
