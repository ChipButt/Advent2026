import './arcade-arrow-endurance-engine-v2.mjs';
export const {VERSION,RULES,MAX_MOVES,ALPHABET,ArrowRun}=globalThis.ArrowEscapeEndurance;
// A move is a selection, not a 60Hz simulation tick. The actual cabinet locks
// every release for 300ms; tolerate delivery jitter and the first selection.
export const MIN_MOVE_MS=275,MOVE_GRACE_MS=750;
export function verifyArrowEndurance(seed,trace,elapsed,allowPartial=false){if(!Number.isFinite(elapsed)||elapsed<0||Number.isSafeInteger(trace?.ticks)&&Math.max(0,trace.ticks-1)*MIN_MOVE_MS>elapsed+MOVE_GRACE_MS)throw Error("Move proof ahead of active play");const {run,...result}=globalThis.ArrowEscapeEndurance.verify(seed,trace,allowPartial);if(allowPartial&&(!run.completed||run.boardMoves!==0||run.terminal))throw Error("Cash-out requires a completed puzzle boundary");return result;}
