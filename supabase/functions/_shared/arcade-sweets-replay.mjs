import {VERSION,MAX_MOVES,createSweets} from './arcade-sweets-engine-v1.mjs';
export {VERSION};
export function verifySweetsReplay(seed,trace,serverElapsedMs){
 if(!trace||typeof trace!=='object'||Object.keys(trace).length!==1||!Array.isArray(trace.moves)||trace.moves.length!==MAX_MOVES)throw Error('Expected 24 legal moves');
 if(!Number.isFinite(serverElapsedMs)||serverElapsedMs<MAX_MOVES*250)throw Error('Impossible elapsed time');
 const game=createSweets(seed);for(const m of trace.moves){if(!Array.isArray(m)||m.length!==2)throw Error('Malformed move');game.turn(...m);}
 const {score,progress,goal,objective,mission}=game.snapshot();return {version:VERSION,ticks:24,score,objective,eligible:objective===24,terminal:'finished',progress,goal,mission};
}
