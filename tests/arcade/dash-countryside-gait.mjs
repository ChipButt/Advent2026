import assert from 'node:assert/strict';
import {gaitCycles,gaitIndex,visualStride} from '../../games/arcade-ranked-christmas-dash/gait.mjs';
const examples=[];
for(const distance of [0,250,587,1885,4000,20000]){
 const speed=Math.min(43,14+distance/65),stride=visualStride(speed);
 const tickTravel=speed/60;
 const cyclesPerSecond=(gaitCycles(distance+tickTravel)-gaitCycles(distance))*60;
 assert.ok(Math.abs(cyclesPerSecond-speed/stride)<.002);
 assert.ok(cyclesPerSecond>=3.6&&cyclesPerSecond<=5.5,'visible sprint cadence');
 assert.ok(cyclesPerSecond*16/60<1.5,'native 60Hz step may advance at most two of the sixteen samples');
 for(let i=0;i<60;i++)assert.ok(gaitIndex(distance+i*tickTravel,16)>=0&&gaitIndex(distance+i*tickTravel,16)<16);
 examples.push({distance,speed:Number(speed.toFixed(2)),stride:Number(stride.toFixed(2)),cyclesPerSecond:Number(cyclesPerSecond.toFixed(2))});
}
assert.equal(gaitCycles(0),0);assert.equal(gaitIndex(0),0);
// Reload/restoring at a particular simulation distance uses the same phase.
// No elapsed-time accumulator or frame-rate dependent state.
assert.equal(gaitIndex(578.4),gaitIndex(578.4));
assert.ok(gaitCycles(1885+.001)>gaitCycles(1885));
console.log('PASS render-only distance-driven gait',examples);

// V6: visual ground displacement and obstacle approach use the same scale.
// Lane coordinates, player collision plane and engine distance remain intact.
const {groundedGaitCycles,groundedGaitIndex,visualDistance,visualPace,visualObstacleZ,VISUAL_METRES_PER_GAME_METRE}=await import('../../games/arcade-ranked-christmas-dash/gait.mjs');
const paced=[];
for(const distance of [0,250,587,1885,4000]){
 const speed=Math.min(43,14+distance/65), visual=visualPace(speed),stride=visualStride(speed),dt=speed/60;
 const cps=(groundedGaitCycles(distance+dt)-groundedGaitCycles(distance))*60;
 assert.ok(Math.abs(cps-visual/stride)<.002);
 assert.ok(cps>=1.5&&cps<=2.5);
 assert.ok(groundedGaitIndex(distance)>=0&&groundedGaitIndex(distance)<16);
 assert.ok(Math.abs((visualDistance(distance+dt)-visualDistance(distance))*60-visual)<1e-7);
 assert.ok(Math.abs((visualObstacleZ(-20+dt,5)-visualObstacleZ(-20,5))*60-visual)<1e-7);
 paced.push({distance,virtualSpeed:speed.toFixed(2),visualSpeed:visual.toFixed(2),stridesPerSecond:cps.toFixed(2)});
}
assert.equal(visualObstacleZ(5,5),5);assert.equal(VISUAL_METRES_PER_GAME_METRE,.44);
console.log('PASS V6 planted stride and world travel match',paced);
