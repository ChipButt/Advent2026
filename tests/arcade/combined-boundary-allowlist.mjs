import assert from 'node:assert/strict';
import fs from 'node:fs';
const s=fs.readFileSync('assets/elfington/arcade-hub.js','utf8');
const excerpt=s.slice(s.indexOf('const levelBoundaryVersions='),s.indexOf('async function requestLevelBoundaryCashout'));
const {levelBoundaryVersions,validLevelBoundary}=Function(excerpt+';return {levelBoundaryVersions,validLevelBoundary}')();
const versions={'snow-shoveller':['snow-campaign-replay-v2'],'santas-arrow-escape':['arrow-endurance-replay-v2'],'ice-links':['ice-endurance-replay-v2'],'block-breaker':['block-breaker-replay-v2'],'gift-bubble-shooter':['bubble-replay-v2','bubble-replay-v3'],'snowy-sweets':['sweets-endurance-replay-v2'],'snowball-knockdown':['knockdown-endurance-replay-v2'],'christmas-potion-sort':['potion-sort-endurance-v2','potion-sort-endurance-v3','potion-sort-endurance-v4'],'workshop-watch':['workshop-watch-endurance-v2'],'santa-invaders':['invaders-replay-v2','invaders-replay-v3','invaders-replay-v4'],'christmas-village-hunt':['village-endurance-replay-v2']};
assert.deepEqual(levelBoundaryVersions,versions);
for(const [game,allowed] of Object.entries(versions)){
 const base={version:1,seed:42,cashoutPending:true},trace={ticks:3,controls:'A'.repeat(3*(['ice-links','santas-arrow-escape'].includes(game)?1:game==='christmas-village-hunt'?5:2))};
 let cp={...base,trace,boundary:true,boundaryPending:true};const state={score:30,next_round:3,next_board:3,districts:3,banked:1500};
 if(game==='snow-shoveller')cp={...base,boundary:true,district:3,ticks:0,controls:'',rescue_rules:'beach-two-pass-v3'};
 if(game==='workshop-watch')cp={...base,boundary:true,trace:{ticks:3,actions:[]}};
 if(game==='snowball-knockdown')cp={...base,boundary:true,round:3,ticks:0,shots:[]};
 if(game==='christmas-potion-sort')cp={...base,boundary:true,board:2,pours:[[0,1]]};
 for(const version of allowed){
  const record={game,session:{challenge:{version,seed:42,...(game==='snow-shoveller'?{rescue_rules:'beach-two-pass-v3'}:{})},state},run:{checkpoint:cp}};
  const gate=r=>levelBoundaryVersions[r.game]?.includes(r.session.challenge.version)&&validLevelBoundary(r);
  assert.equal(gate(record),true,game);
  for(const invalid of [{...cp,cashoutPending:false},{...cp,seed:43},{...cp,boundary:false,boundaryPending:false}]){
   assert.equal(gate({...record,run:{checkpoint:invalid}}),false,game);
  }
  assert.equal(gate({...record,session:{...record.session,challenge:{version:'legacy',seed:42}}}),false,game);
  if(game==='snow-shoveller'){for(const invalid of [{...cp,district:4},{...cp,ticks:1,controls:'AAAA'},{...cp,rescue_rules:'beach-sweep-v2'}])assert.equal(gate({...record,run:{checkpoint:invalid}}),false,game);}
  if(cp.trace?.controls)assert.equal(gate({...record,run:{checkpoint:{...cp,trace:{...cp.trace,controls:cp.trace.controls+'A'}}}}),false,game);
 }
}
console.log('PASS eleven exact game/version boundary allowlists and malformed, stale, unintentional and false-boundary checkpoint rejection.');
