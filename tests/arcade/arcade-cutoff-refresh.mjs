// Exact installed hub and app cutoff functions with controllable London clock.
// Catalogue authority is supplied by the same dates asserted in SQL; no
// production connection, timers, browser polling or real account.
import fs from 'node:fs';import assert from 'node:assert/strict';
const a=fs.readFileSync('app.js','utf8'),h=fs.readFileSync('assets/elfington/arcade-hub.js','utf8'),extract=(s,lo,hi)=>s.slice(s.indexOf(lo),s.indexOf(hi,s.indexOf(lo)));
const sources=[extract(a,'const UK_FORMATTER=','let eventScheduleStatus='),extract(a,'const today=','let earlyAccessOwner='),extract(a,'function finalCalendarPhase()','function finalEventGuard('),extract(a,'let lastFinalClockPhase=','window.addEventListener("focus",refreshFinalCalendarClock)'),extract(h,'function tick(force=false)','function setStatus(')].join('\n');
let time=globalThis.Date.parse('2026-12-31T23:59:55Z'),calls=[],active=null,fetching=null,ctx={world:true,selected:true},owner='fixture',document={hidden:false},cutoffRefreshPending=false,homeBoardLast=0,fullBoardLast=0,state={},raceHelp=false,window={ElfArcadeHub:{tick:force=>tick(force)}},rendered=0,podium=0;
const D=globalThis.Date;class Date extends D{constructor(...args){super(...(args.length?args:[time]))}static now(){return time}}; // actual ukParts uses this clock
const elfingtonWorldActive=()=>true,finalEventsLocked=()=>true,newOfficialClosed=()=>true,finalBoardReady=()=>true,$=()=>({open:false}),renderChampionshipPodium=()=>podium++,refresh=force=>{assert(force);assert(!active);assert(!document.hidden);calls.push({at:time,featured:time<Date.parse('2027-01-01T00:00:00Z')?null:time<Date.parse('2027-01-04T00:00:00Z')?'mahjong':'christmas-dash'});return Promise.resolve()};
const run=eval(`(()=>{${sources}\nfunction renderCalendar(){rendered++;calendarRevision=finalCalendarPhase()+"|ready"}\nreturn {tick,clock:refreshFinalCalendarClock}})()`);function tick(force=false){return run.tick(force)}
run.clock();for(let i=0;i<10;i++)tick();assert.equal(calls.length,0,'ordinary ticks never poll');
time=D.parse('2027-01-01T00:00:06Z');run.clock();assert.equal(calls.length,1);assert.equal(calls[0].featured,'mahjong');for(let i=0;i<20;i++){tick();run.clock()}assert.equal(calls.length,1);
time=D.parse('2027-01-03T23:59:55Z');run.clock();assert.equal(calls.length,2);assert.equal(calls[1].featured,'mahjong');
active={attempt:'private-fixture',reward_policy:{weekly_exclusive:true},reward_kind:'snowball'};const old=JSON.stringify(active);time=D.parse('2027-01-04T00:00:06Z');run.clock();assert.equal(calls.length,2);for(let i=0;i<10;i++)tick();assert.equal(calls.length,2);assert.equal(JSON.stringify(active),old);active=null;fetching=Promise.resolve();tick();assert.equal(calls.length,2);fetching=null;tick();assert.equal(calls.length,3);assert.equal(calls[2].featured,'christmas-dash');
// Hidden or off-tab cutoff queues a single update when the Arcade is available.
document.hidden=true;time=D.parse('2027-01-05T00:00:06Z');run.clock();assert.equal(calls.length,3);document.hidden=false;ctx.selected=false;tick();assert.equal(calls.length,3);ctx.selected=true;tick();assert.equal(calls.length,4);for(let i=0;i<20;i++)tick();assert.equal(calls.length,4);
console.log('PASS actual UK date cutoff and app→hub handoff, Jan1 opening and Monday feature switch; active pinned game unchanged; hidden/inflight deferral; no periodic network requests.');
