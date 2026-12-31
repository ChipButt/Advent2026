import fs from 'node:fs';import assert from 'node:assert/strict';
import {syrupBoardProof} from './syrup-endurance-test-routes.mjs';
import {verifySyrupBoard} from '../../supabase/functions/_shared/arcade-syrup-endurance-engine-v4.mjs';
import {createWorkshopRun,HZ} from '../../supabase/functions/_shared/arcade-workshop-endurance-engine.mjs';
assert.equal(HZ,20);
const fixtures=JSON.parse(fs.readFileSync('tests/arcade/workshop-endurance-goldens.json'));
for(const {seed,trace} of fixtures){
 const g=createWorkshopRun(seed);let pos=0,boundary=null;
 for(let t=0;t<trace.ticks;t++){while(trace.actions[pos]?.[0]===t)g.action(trace.actions[pos++].slice(1));let a=g.snapshot();g.step();let s=g.snapshot();if(!boundary&&s.tracks!==a.tracks)boundary={seconds:s.ticks/HZ,raw:s.score,T:Math.floor(s.score/200)};}
 const s=g.snapshot(),seconds=s.ticks/HZ,T=Math.floor(s.score/200);
 assert(boundary);console.log('GNOME',seed,{seconds,T,rate:T*60/seconds,firstTrack:boundary,firstTrackRate:boundary.T*60/boundary.seconds});
}
for(const seed of [0,1,2]){
 let cumul=0,moves=0;for(let b=1;b<=26;b++){const pours=syrupBoardProof(seed,b),r=verifySyrupBoard(seed,b,{board:b,pours});moves+=r.moves;cumul+=r.points;assert.equal(r.terminal,'cleared');
 if([1,2,5,10,20,26].includes(b)){
 const tOld=Math.floor(cumul/10),tNew=Math.floor(cumul/8);
 const rOld=[1.5,3,5].map((n,i)=>tOld*60/(moves*n+b*[2,7,10][i])),rNew=[1.5,3,5].map((n,i)=>tNew*60/(moves*n+b*[2,7,10][i]));
 console.log('SYRUP',seed,b,{moves,cumul,tOld,tNew,rOld,rNew});}
 }
}
