import './arcade-ice-endurance-engine-v2.mjs';
export const {VERSION,RULES,MAX_MOVES,ALPHABET,IceRun}=globalThis.IceLinksEndurance;
export function verifyIceEndurance(seed,trace,elapsed,allowPartial=false){const {run,...result}=globalThis.IceLinksEndurance.verify(seed,trace,allowPartial);if(allowPartial&&(run.completed<1||run.used!==0||run.terminal))throw Error("Cash out is only available immediately after completing a puzzle");return result;}
