import './arcade-star-endurance-engine-v2.mjs';
export const {VERSION,RULES,MAX_MOVES,ALPHABET,StarRun}=globalThis.StarBattleEndurance;
export function verifyStarEndurance(seed,trace,elapsed,allowPartial=false){const {run,...result}=globalThis.StarBattleEndurance.verify(seed,trace,elapsed,allowPartial);if(allowPartial&&!run.awaiting)throw Error("Cash-out requires a completed puzzle");return {...result,terminal:allowPartial?"cashout":result.terminal};}
