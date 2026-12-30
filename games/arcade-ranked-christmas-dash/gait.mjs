// Visual-only synchronization to the existing engine's actual world metres.
// Quaternius Run rig: planted-foot z range about 1.30 model units;
// imported bounds height=3.959, scaled to 2.75 world units => 0.90m.
// A stance is about one quarter of a full cycle, giving approx 3.6–3.8
// world metres per cycle. Grow the visual stride as pace rises (not game
// speed), limiting cadence to a readable arcade sprint at the 43m/s cap.
// Analytic integral of distance/stride ensures no time drift or resume jump.
export const BASE_STRIDE = 3.8;
export const STRIDE_PER_SPEED = .14;
export const MAX_PACE = 43;
const BASE_PACE = 14, PACE_DISTANCE=65;
const CAP_DISTANCE=(MAX_PACE-BASE_PACE)*PACE_DISTANCE;
const RATE=STRIDE_PER_SPEED/PACE_DISTANCE;
export function gaitCycles(distance){
 const d=Math.max(0,Number(distance)||0),linear=Math.min(d,CAP_DISTANCE);
 return Math.log1p(RATE*linear/BASE_STRIDE)/RATE+Math.max(0,d-CAP_DISTANCE)/(BASE_STRIDE+STRIDE_PER_SPEED*(MAX_PACE-BASE_PACE));
}
export function gaitIndex(distance,count=16){const phase=gaitCycles(distance);return Math.floor((phase-Math.floor(phase))*count)%count;}
export function visualStride(speed){return BASE_STRIDE+STRIDE_PER_SPEED*Math.max(0,Math.min(MAX_PACE,speed)-BASE_PACE);}

// V6: engine metres are score/obstacle simulation units, not literal physical
// distance at character scale. Map them consistently into visual longitudinal
// units, leaving collision plane, lanes and all replay inputs/timing intact.
export const VISUAL_METRES_PER_GAME_METRE=.44;
export const visualDistance=distance=>Math.max(0,Number(distance)||0)*VISUAL_METRES_PER_GAME_METRE;
export const visualPace=speed=>Math.max(0,Number(speed)||0)*VISUAL_METRES_PER_GAME_METRE;
export const visualObstacleZ=(engineZ,playerZ)=>playerZ+(engineZ-playerZ)*VISUAL_METRES_PER_GAME_METRE;
export function groundedGaitCycles(distance){return gaitCycles(distance)*VISUAL_METRES_PER_GAME_METRE;}
export function groundedGaitIndex(distance,count=16){
 const phase=groundedGaitCycles(distance);return Math.floor((phase-Math.floor(phase))*count)%count;
}
