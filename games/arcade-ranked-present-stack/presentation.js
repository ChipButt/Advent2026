/* Visual-only motion; never changes grid, collisions, controls or score. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.ParcelLinePresentation=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const SLIDE_SECONDS=.135,SQUAT_SECONDS=.26,RED_SECONDS=.96;
const key=(col,row)=>row+':'+col,ease=t=>t*t*(3-2*t);
class Motion{
 constructor(){this.reset();}
 reset(){this.slides=new Map();this.pushTime=0;this.pushDir=0;this.crushTime=0;this.damageTime=RED_SECONDS;}
 slideX(s){return s.from+(s.to-s.from)*ease(Math.min(1,s.age/SLIDE_SECONDS));}
 position(col,row,kind){const s=this.slides.get(key(col,row));return s&&s.kind===kind?this.slideX(s):col;}
 event(ev){
  if(ev.type==='push'&&Array.isArray(ev.moves)){
   const next=ev.moves.map(m=>{const prior=this.slides.get(key(m.from,m.row));return {...m,from:prior&&prior.kind===m.kind?this.slideX(prior):m.from,age:0};});
   for(const m of ev.moves){this.slides.delete(key(m.from,m.row));this.slides.delete(key(m.to,m.row));}
   for(const m of next)this.slides.set(key(m.to,m.row),m);
   this.pushTime=SLIDE_SECONDS;this.pushDir=ev.dir;
  }else if(ev.type==='crate-settle'){
   const old=key(ev.col,ev.fromRow),dest=key(ev.col,ev.toRow),s=this.slides.get(old);this.slides.delete(old);this.slides.delete(dest);
   if(s&&s.kind===ev.kind)this.slides.set(dest,{...s,row:ev.toRow});
  }else if(ev.type==='crate-row-clear'){
   const next=new Map();for(const s of this.slides.values())if(s.row!==ev.row){const row=s.row<ev.row?s.row+1:s.row;next.set(key(s.to,row),{...s,row});}this.slides=next;
  }else if(ev.type==='jump'){this.pushTime=0;this.slides.clear();}
  else if(ev.type==='crush'){this.crushTime=SQUAT_SECONDS;if(ev.damaged)this.damageTime=0;}
 }
 advance(dt){
  for(const [k,s] of this.slides){s.age+=dt;if(s.age>=SLIDE_SECONDS)this.slides.delete(k);}
  this.pushTime=Math.max(0,this.pushTime-dt);this.crushTime=Math.max(0,this.crushTime-dt);this.damageTime=Math.min(RED_SECONDS,this.damageTime+dt);
 }
 prune(board){for(const [k,s] of this.slides)if(board[s.row]?.[s.to]!==s.kind)this.slides.delete(k);}
 pose(p,t,blockedDir=0){
  const crush=this.crushTime>0,red=this.damageTime<RED_SECONDS&&Math.floor(this.damageTime/.16)%2===0;
  if(crush)return {frame:12,red,face:p.face};
  if(!p.grounded)return {frame:p.vy<0?6:7,red,face:p.face};
  if(this.pushTime>0||blockedDir){const phase=this.pushTime>0?(SLIDE_SECONDS-this.pushTime)/SLIDE_SECONDS:0;return {frame:8+Math.min(3,Math.floor(phase*4)),red,face:this.pushTime>0?this.pushDir:blockedDir};}
  return {frame:p.moving?2+Math.floor(p.walk*4)%4:Math.floor(t*2)%2,red,face:p.face};
 }
}
return {Motion,SLIDE_SECONDS,SQUAT_SECONDS,RED_SECONDS};
});
