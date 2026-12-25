// Native deterministic fixed-step replay for Chimney Drop-In and Present Stack.
import './arcade-chimney-engine-v1.mjs';
import './arcade-stack-engine-v1.mjs';
const {ChimneyDrop}=globalThis.ChimneyEngine,{Game}=globalThis.PresentStackEngine;
export const CHIMNEY='chimney-replay-v1',STACK='stack-replay-v1',HZ=60,MAX_TICKS=7200;
const integer=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
function seeded(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;}}
export function verifyTwoGames(version,seed,trace,elapsed){
 if(![CHIMNEY,STACK].includes(version)||!integer(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='actions,ticks')throw Error('Invalid replay shape');
 const chimney=version===CHIMNEY,{ticks,actions}=trace;
 if(!integer(ticks,1,MAX_TICKS)||!Array.isArray(actions)||actions.length>ticks||!Number.isFinite(elapsed)||ticks*1000/HZ>elapsed+250)throw Error('Invalid replay timing or limits');
 let previous=-1,mask=0,target=-1;
 for(const a of actions){
  if(!Array.isArray(a)||a.length!==(chimney?3:2)||!integer(a[0],0,ticks-1)||a[0]<=previous||!integer(a[1],0,chimney?3:7))throw Error('Invalid control change');
  if(chimney&&!integer(a[2],-1,3600))throw Error('Invalid steering target');
  if(a[1]===mask&&(!chimney||a[2]===target))throw Error('Redundant control change');
  previous=a[0];mask=a[1];if(chimney)target=a[2];
 }
 const game=chimney?new ChimneyDrop(seed):new Game(seeded(seed));
 if(chimney){game.start();game.lookAhead=960;}
 let cursor=0;mask=0;target=-1;
 for(let t=0;t<ticks;t++){
  if(game.status!=='playing')throw Error('Replay continued after terminal state');
  if(cursor<actions.length&&actions[cursor][0]===t){mask=actions[cursor][1];if(chimney)target=actions[cursor][2];cursor++;}
  if(chimney){game.input.left=Boolean(mask&1);game.input.right=Boolean(mask&2);game.setTarget(target===-1?null:target/10);game.advance(1/HZ);}
  else{game.step(1/HZ,{left:Boolean(mask&1),right:Boolean(mask&2),jump:Boolean(mask&4)});game.drainEvents();if(mask&4)mask&=3;}
 }
 if(cursor!==actions.length||game.status!=='over'&&ticks!==MAX_TICKS)throw Error('Run was not complete');
 if(!integer(game.score,0,1000000))throw Error('Invalid verified score');
 const count=chimney?Object.values(game.collected).reduce((a,b)=>a+b,0):game.lines;
 return {version,ticks,score:game.score,objective:count,eligible:actions.length>=4&&(chimney?count>=2&&game.score>=500:count>=1&&game.score>=1500),terminal:game.status==='over'?'over':'time_limit'};
}
