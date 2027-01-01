const assert=require("node:assert/strict");
const calendar=require("../../assets/elfington/seasons/calendar.js");
const is=(date,key)=>assert.equal(calendar.londonMonthKey(date),key,date);
is("2026-12-31T23:59:59.999Z","2026-12");
is("2027-01-01T00:00:00.000Z","2027-01");
is("2027-01-31T23:59:59.999Z","2027-01");
is("2027-02-01T00:00:00.000Z","2027-02");
is("2027-02-28T23:59:59.999Z","2027-02");
is("2027-03-01T00:00:00.000Z","2027-03");
// UK clocks change 28 March and 31 October in 2027. Month boundaries
// are 23:00 UTC in summer, 00:00 UTC during GMT.
is("2027-03-31T22:59:59.999Z","2027-03");
is("2027-03-31T23:00:00.000Z","2027-04");
is("2027-09-30T23:00:00.000Z","2027-10");
is("2027-10-31T23:59:59.999Z","2027-10");
is("2027-11-01T00:00:00.000Z","2027-11");
is("2028-01-01T00:00:00.000Z","2028-01");
assert.equal(calendar.londonMonthKey(NaN),null);
for(const [start,expected] of [
 ["2027-01-10T10:15:00Z","2027-02-01T00:00:00.000Z"],
 ["2027-03-27T23:00:00Z","2027-03-31T23:00:00.000Z"],
 ["2027-10-30T10:00:00Z","2027-11-01T00:00:00.000Z"],
 ["2027-12-31T23:50:00Z","2028-01-01T00:00:00.000Z"]
])assert.equal(new Date(calendar.nextBoundary(start)).toISOString(),expected);
assert.equal(calendar.list().length,12);
assert.equal(calendar.list().filter(m=>m.preview).length,2);
assert.equal(calendar.list().filter(m=>m.live).length,1);
assert.equal(calendar.liveAt("2027-01-31T23:59:59.999Z").key,"2027-01");
for(const date of ["2026-12-31T23:59:59.999Z","2027-02-01T00:00:00Z","2027-03-01T00:00:00Z","2027-12-31T23:59:59.999Z","2028-01-01T00:00:00Z"])assert.equal(calendar.liveAt(date),null);
assert.equal(calendar.recordFor("2027-13"),null);
assert.equal(calendar.recordFor("2027-02").preview.entry,"./assets/elfington/seasons/2027-02/feb-heart-v1/preview.html");
assert.equal(calendar.recordFor("2027-02").live,null);
assert.ok(Object.isFrozen(calendar.list()));
assert.ok(Object.isFrozen(calendar.recordFor("2027-01").live));
// Future months can be reviewed and approved in either order with separate
// immutable versions. A preview never counts as a Live release.
const hypothetical=calendar.withManifest(Object.freeze({
 "2027-02":Object.freeze({preview:{kind:"bundle",version:"feb-v3"},live:{kind:"bundle",version:"feb-v2",approved:false}}),
 "2027-03":Object.freeze({preview:{kind:"bundle",version:"mar-v4"},live:{kind:"bundle",version:"mar-v2",approved:true}}),
 "2027-04":Object.freeze({preview:{kind:"bundle",version:"../untrusted"},live:{kind:"bundle",version:"https://invalid.test",approved:true}})
}));
assert.equal(hypothetical.recordFor("2027-02").preview.entry,"./assets/elfington/seasons/2027-02/feb-v3/preview.html");
assert.equal(hypothetical.liveAt("2027-02-14T12:00:00Z"),null);
assert.equal(hypothetical.liveAt("2027-03-01T00:00:00Z").live.entry,"./assets/elfington/seasons/2027-03/mar-v2/live.mjs");
assert.equal(hypothetical.liveAt("2027-03-31T23:00:00Z"),null);
assert.equal(hypothetical.recordFor("2027-04").preview,null);
assert.equal(hypothetical.recordFor("2027-04").live,null);
const owner="f19ae133-3e32-4da0-ac5b-78f0bba0ecff",workshop={origin:"https://elflympics-workshop-2026.pages.dev",config:{isolated:true,environment:"staging",supabaseUrl:"https://qkxjvcsnqgpgpdwvdron.supabase.co"},owner,profileId:owner,current:true};
assert.equal(calendar.canPreview(workshop),true);
for(const bad of [
 {...workshop,owner:"different-player",profileId:"different-player"},
 {...workshop,profileId:"different-player"},
 {...workshop,current:false},
 {...workshop,origin:"https://advent2026.chipinworks.co.uk"},
 {...workshop,config:{...workshop.config,isolated:false}},
 {...workshop,config:{...workshop.config,supabaseUrl:"https://jdijlpxqxiuanyyfflkh.supabase.co"}},
 {...workshop,config:{...workshop.config,environment:"workshop"}}
])assert.equal(calendar.canPreview(bad),false);
assert.equal(calendar.isLiveContext("https://advent2026.chipinworks.co.uk",{supabaseUrl:"https://jdijlpxqxiuanyyfflkh.supabase.co"}),true);
assert.equal(calendar.isLiveContext(workshop.origin,workshop.config),false);
assert.equal(calendar.startLive(),false); // Node is not the production browser
console.log("PASS: London GMT/BST boundaries, 12 independent manifest entries, explicit approval, fail-closed modules, verified tester and origin/database isolation");
