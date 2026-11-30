/* Snowball Knockdown V3 – fixed-timestep rigid-body physics, no hit counters. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./matter.min.js"));else root.Knockdown=factory(root.Matter);})(typeof globalThis!=="undefined"?globalThis:this,function(M){
"use strict";
const {Engine,Bodies,Body,Composite,Events}=M, W=420,H=600, DT=1000/60, START={x:138,y:463}, FLOOR=570, R=14;
const rounds=[
 {name:"Opening toss",balls:5,stacks:[{x:305,y:405,rows:3,w:35,h:43}]},
 {name:"The high tower",balls:7,stacks:[{x:302,y:423,rows:4,w:32,h:39}]},
 {name:"Double trouble",balls:8,stacks:[{x:248,y:423,rows:2,w:34,h:42},{x:354,y:344,rows:3,w:29,h:36}]},
 {name:"The balancing act",balls:9,stacks:[{x:295,y:400,rows:4,w:32,h:38,heavy:true},{x:382,y:295,rows:1,w:33,h:42}]},
 {name:"Grand finale",balls:10,stacks:[{x:240,y:426,rows:3,w:29,h:36},{x:355,y:374,rows:4,w:26,h:34,heavy:true}]}
];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function vector(dx,dy){const length=Math.hypot(dx,dy);if(length<15||dx<8||dy>-5)return null;const speed=Math.min(25,length*.24);return {x:dx/length*speed,y:dy/length*speed};}
function trajectory(v){let x=START.x,y=START.y,vx=v.x,vy=v.y,pts=[];for(let i=1;i<=100;i++){vx*=.998;vy=vy*.998+DT*DT*.001;x+=vx;y+=vy;if(x>W+20||y>FLOOR)break;if(i%4===0)pts.push({x,y});}return pts;}
function makeRound(index){
 const spec=rounds[index],engine=Engine.create({positionIterations:10,velocityIterations:9,constraintIterations:3,enableSleeping:true});
 engine.gravity.y=1;engine.gravity.x=0;
 const floor=Bodies.rectangle(210,FLOOR+13,1000,26,{isStatic:true,friction:.8,label:"ground"});
 const shelves=[],cans=[],events=[];
 for(const st of spec.stacks){
  const width=st.rows*st.w+5;
  const body=Bodies.rectangle(st.x,st.y+7,width,14,{isStatic:true,friction:.5,restitution:.08,label:"shelf"});
  shelves.push({body,x:st.x,y:st.y,w:width});
  for(let row=0;row<st.rows;row++){
   const n=st.rows-row;
   for(let i=0;i<n;i++){
    const x=st.x+(i-(n-1)/2)*(st.w+.6),y=st.y-st.h/2-row*st.h-.3;
    const heavy=!!st.heavy&&row===0&&i%2===0;
    const b=Bodies.rectangle(x,y,st.w,st.h,{density:heavy?.0035:.0022,friction:.38,frictionStatic:.5,frictionAir:.009,restitution:.08,slop:.025,chamfer:{radius:1.6},label:"can"});
    cans.push({body:b,w:st.w,h:st.h,colour:heavy?3:(row+i)%3,home:st.y,offTicks:0,cleared:false}); 
   }
  }
 }
 Composite.add(engine.world,[floor,...shelves.map(s=>s.body),...cans.map(c=>c.body)]);
 const s={index,spec,engine,shelves,cans,events,floor,allOffTicks:0,balls:spec.balls,used:0,ball:null,shotTicks:0,settleTicks:0,quiet:0,finished:false,cleared:0,ticks:0};
 Events.on(engine,"collisionStart",({pairs})=>{for(const {bodyA:a,bodyB:b} of pairs){if(a.label==="snowball"||b.label==="snowball"){const ball=a.label==="snowball"?a:b,other=ball===a?b:a;if(other.label==="can"||other.label==="shelf"){if(Math.hypot(ball.velocity.x,ball.velocity.y)>2)events.push({kind:"impact",x:ball.position.x,y:ball.position.y});}}}});
 // Settle the balanced towers before enabling input, without spending any shots.
 for(let i=0;i<110;i++)Engine.update(engine,DT);
 return s;
}
function launch(s,v){
 if(s.finished||s.cleared===s.cans.length||s.ball||!s.balls||!v||!Number.isFinite(v.x)||!Number.isFinite(v.y)||v.x<=0||v.y>=0||Math.hypot(v.x,v.y)>25.01)return false;
 const b=Bodies.circle(START.x,START.y,R,{density:.014,friction:.30,frictionAir:.002,restitution:.25,label:"snowball",sleepThreshold:20});
 Composite.add(s.engine.world,b);Body.setVelocity(b,v);s.ball=b;s.balls--;s.used++;s.shotTicks=0;s.settleTicks=0;s.quiet=0;return true;
}
function points(s){return s.cleared*100+(s.cleared===s.cans.length?1000+s.balls*100:0);}
function step(s){
 s.events.length=0;if(s.finished)return;
 Engine.update(s.engine,DT);s.ticks++;
 // Track support through contact chains, not an arbitrary floor-height threshold.
 const deck=new Set(s.shelves.map(sh=>sh.body)),ground=new Set([s.floor]),supports=[];
 for(const pair of s.engine.pairs.list){if(!pair.isActive)continue;const a=pair.bodyA,b=pair.bodyB;if(a.label==="snowball"||b.label==="snowball")continue;
 const upper=a.position.y<b.position.y?a:b,lower=upper===a?b:a;
 if(upper.label==="can"&&Math.abs(pair.collision.normal.y)>.25)supports.push([lower,upper]);
 }
 for(let i=0;i<s.cans.length;i++){let change=false;for(const [lower,upper] of supports){if(deck.has(lower)&&!deck.has(upper)){deck.add(upper);change=true;}if(ground.has(lower)&&!ground.has(upper)){ground.add(upper);change=true;}}if(!change)break;}
 for(const c of s.cans){if(c.cleared||!s.used)continue;const b=c.body,p=b.position;
 const possibleDeck=s.shelves.some(sh=>b.bounds.max.x>sh.x-sh.w/2+1&&b.bounds.min.x<sh.x+sh.w/2-1&&b.bounds.min.y<=sh.y+3);
 const off=(!deck.has(b)&&ground.has(b))||(!possibleDeck&&p.y>=c.home-c.h*.5&&b.velocity.y>=-.5)||p.x<-35||p.x>W+35;
 c.offTicks=off?c.offTicks+1:0;
 if(c.offTicks>=8){c.cleared=true;s.cleared++;s.events.push({kind:"clear",x:clamp(p.x,0,W),y:clamp(p.y,0,H)});}
 }
 if(s.cleared===s.cans.length){s.allOffTicks++;if(s.allOffTicks>=14){s.finished=true;s.events.push({kind:"finish"});return;}}
 if(s.ball){
  const b=s.ball,p=b.position;s.shotTicks++;
  if(p.y>FLOOR-R-4||p.x>W+60||p.x<-60||p.y>H+50||b.speed<.45&&s.shotTicks>35||s.shotTicks>230){
   Composite.remove(s.engine.world,b);s.ball=null;
   // Preserve a short settling period: no second shot until the cans have stopped moving.
   s.quiet=-25;s.settleTicks=0;
  }
 }else{
  s.settleTicks++;
  const active=s.cans.some(c=>!c.cleared&&(c.body.speed>.45||Math.abs(c.body.angularSpeed)>.03));
  if(s.quiet<0)s.quiet++;else if(active)s.quiet=0;else s.quiet++;
  if(s.cleared===s.cans.length&&(s.quiet>=8||s.settleTicks>=300)||s.balls===0&&(s.quiet>=18||s.settleTicks>=300)){s.finished=true;s.events.push({kind:"finish"});}
 }
}
function animate(s){Engine.update(s.engine,DT);}
function ready(s){return !s.finished&&s.cleared<s.cans.length&&!s.ball&&s.balls>0&&(s.used===0||s.quiet>=5||s.settleTicks>=300);}
return {W,H,DT,START,FLOOR,R,rounds,vector,trajectory,makeRound,launch,step,animate,ready,points};
});