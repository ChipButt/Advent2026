// Snowy Crossing: exact existing physics, compact controls, no gameplay timeout.
import {createCrossing} from './arcade-crossing-replay.mjs';
import {rewardActivity} from './arcade-reward-activity.mjs';
export const VERSION='crossing-endurance-replay-v2',HZ=60,MAX_TICKS=432000;
export const CONTROL_ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
export const COMMANDS=[null,'left','right','up'];
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
export function verifyCrossingEnduranceReplay(seed,trace,elapsed,allowPartial=false){
 if(!int(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='controls,ticks')throw Error('Invalid replay shape');
 const {ticks,controls}=trace;
 if(!int(ticks,1,MAX_TICKS)||typeof controls!=='string'||controls.length!==ticks||!Number.isFinite(elapsed)||elapsed<0||ticks*1000/HZ>elapsed+250)throw Error('Invalid replay timing or limits');
 const game=createCrossing(seed),activity=rewardActivity(ticks,HZ);let meaningful=0;
 for(let t=0;t<ticks;t++){
  const before=game.state;
  if(before.mode==='over')throw Error('Replay continued after terminal');
  const n=CONTROL_ALPHABET.indexOf(controls[t]);if(n<0||n>3||n&&before.mode!=='playing')throw Error('Invalid crossing control');
  const hop=before.player.hop;
  game.step(t,COMMANDS[n]);
  if(game.state.player.hop>hop+1e-8){meaningful++;activity.mark(t);}
 }
 const s=game.state,rows=Math.max(0,s.maxRow-2);
 if(!allowPartial&&s.mode!=='over'&&ticks!==MAX_TICKS)throw Error('Incomplete crossing replay');
 if(!int(s.score,0,1000000)||!int(rows,0,43201)||!int(s.collect,0,43201))throw Error('Invalid computed crossing score');
 return {version:VERSION,ticks,score:s.score,rows,parcels:s.collect,objective:rows,rewardTicks:activity.ticks,eligible:meaningful>0&&rows>=8&&s.score>=10,terminal:s.mode==='over'?'crash':allowPartial?'cashout':'ranked-cap'};
}
