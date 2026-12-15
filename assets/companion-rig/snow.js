/* Companion splats: same seeded scalloped clumps, gradient and flecks as the elf.
   New hit coordinates encode a local body-part position using the existing validated
   x/y/seed fields; no schema or snowball economy changes. */
(function(){
'use strict';
const VERSION=1000000000, STRIDE=1000000;
const names=['body','head','frontLUpper','frontLLower','frontRUpper','frontRLower','backLUpper','backLLower','backRUpper','backRLower','wingL','wingR','footL','footR','tail','neck','earL','earR'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function random(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function apply(m,x,y){return {x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f};}
function invert(m,x,y){const d=m.a*m.d-m.b*m.c;if(!d)return null;const dx=x-m.e,dy=y-m.f;return {x:(m.d*dx-m.c*dy)/d,y:(-m.b*dx+m.a*dy)/d};}
function nearest(anchors,x,y){let best=null;for(const a of anchors||[]){const p=invert(a.m,x,y);if(!p)continue;const d=Math.hypot((p.x-(a.cx||0))/a.rx,(p.y-(a.cy||0))/a.ry);const score=d+(a.bias||0);if(!best||score<best.score)best={a,p,score};}return best;}
function encode(anchors,x,y,seed){const hit=nearest(anchors,x,y);if(!hit)return null;const i=names.indexOf(hit.a.name);if(i<0)return null;return {part:'companion',x:clamp(160+hit.p.x*2,0,320),y:clamp(246+hit.p.y*2,0,492),seed:VERSION+i*STRIDE+(Math.abs(Math.floor(seed))%STRIDE)};}
function decode(hit){if(!hit||hit.part!=='companion'||!Number.isFinite(hit.seed)||!Number.isFinite(hit.x)||!Number.isFinite(hit.y)||hit.seed<VERSION||hit.seed>=VERSION+names.length*STRIDE)return null;const i=Math.floor((hit.seed-VERSION)/STRIDE);return {name:names[i],u:(hit.x-160)/2,v:(hit.y-246)/2,seed:hit.seed%STRIDE};}
function valid(hits){return Array.isArray(hits)?hits.filter(q=>q&&q.part==='companion'&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&Number.isFinite(q.seed)&&q.x>=0&&q.x<=320&&q.y>=0&&q.y<=492).slice(-60):[];}
function legacy(hit,anchors){const head=anchors.find(a=>a.name==='head'),body=anchors.find(a=>a.name==='body');if(!head||!body)return null;const a=hit.y<245?head:body;return {name:a.name,u:clamp((hit.x/320-.5)*a.rx*2,-a.rx,a.rx),v:clamp(((hit.y%245)/245-.5)*a.ry*2+(a.cy||0),-80,80),seed:hit.seed};}
function clump(ctx,x,y,rx,ry,seed){const rnd=random(seed),pts=[];for(let i=0;i<15;i++){const a=i/15*Math.PI*2,k=.75+rnd()*.35;pts.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k]);}const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];ctx.beginPath();ctx.moveTo(...mid(pts[14],pts[0]));for(let i=0;i<15;i++)ctx.quadraticCurveTo(...pts[i],...mid(pts[i],pts[(i+1)%15]));ctx.closePath();ctx.save();ctx.translate(0,.8);ctx.fillStyle='#3e6c84';const alpha=ctx.globalAlpha;ctx.globalAlpha=alpha*.32;ctx.fill();ctx.restore();const g=ctx.createLinearGradient(x,y-ry,x,y+ry);g.addColorStop(0,'#fff');g.addColorStop(.52,'#f5fcff');g.addColorStop(1,'#bbd8e5');ctx.fillStyle=g;ctx.fill();}
function drawUncached(ctx,x,y,seed){const rnd=random(seed),size=(26+rnd()*7)*.38;clump(ctx,x,y,size,size*.75,seed);for(let j=0;j<5;j++){const a=rnd()*Math.PI*2,d=size*(.35+rnd()*.42);clump(ctx,x+Math.cos(a)*d,y+Math.sin(a)*d,(6+rnd()*8)*.38,(4+rnd()*7)*.38,seed+j*77+17);}for(let j=0;j<9;j++){const a=rnd()*Math.PI*2,d=size*(.85+rnd()*.55);clump(ctx,x+Math.cos(a)*d,y+Math.sin(a)*d,(1.7+rnd()*2.7)*.38,(1.6+rnd()*2.4)*.38,seed+j*39+313);}}
// Render each unique seeded snowball once, then transform the same little RGBA
// sprite with the moving bone every frame. Keep a bounded cache.
const sprites=new Map();
function draw(ctx,x,y,seed){
 let img=sprites.get(seed);if(!img){img=document.createElement('canvas');img.width=img.height=96;const c=img.getContext('2d');c.scale(2,2);drawUncached(c,24,24,seed);sprites.set(seed,img);if(sprites.size>180)sprites.delete(sprites.keys().next().value);}
 ctx.drawImage(img,x-24,y-24,48,48);
}
globalThis.ElfCompanionSnow={names,encode,decode,valid,legacy,draw,apply,invert};
})();
