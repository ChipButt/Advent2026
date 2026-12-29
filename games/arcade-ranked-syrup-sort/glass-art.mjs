// Each syrup colour has a permanent non-letter silhouette; all are original
// native-pixel marks, distinguishable even when the layer colours look alike.
export const COLOUR_GLYPHS=Object.freeze({
 heart:['01010','11111','11111','01110','00100'],
 triangle:['00100','01110','01110','11111','11111'],
 star:['00100','10101','01110','11111','01010'],
 square:['00000','01110','01110','01110','00000'],
 diamond:['00100','01010','10001','01010','00100'],
 crescent:['00111','01100','11000','01100','00111'],
 circle:['01110','10001','10001','10001','01110'],
 plus:['00100','00100','11111','00100','00100'],
 bars:['00000','11111','00000','11111','00000'],
 cross:['10001','01010','00100','01010','10001']
});
export const COLOUR_SYMBOLS=Object.freeze({ruby:'heart',pine:'triangle',gold:'star',frost:'square',berry:'diamond',plum:'crescent',orange:'circle',mint:'plus',cocoa:'bars',lime:'cross'});
// Original classic pixel arcade glass. One discrete 32×52 sprite per draw;
// no glossy gradients, blurred artwork, external assets or alpha reuse.
const {paintCanvas,animatedPour}=(()=>{
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const W=32,H=52,CX=15.5,CY=25.5;
const body=[];for(let y=14;y<=45;y++)for(let x=6;x<=25;x++)body.push({x,y});
const silhouette=y=>y===3?[9,22]:y===4||y===5?[8,23]:y>=6&&y<=9?[11,20]:y===10?[10,21]:y===11?[8,23]:y===12?[6,25]:y>=13&&y<=46?[4,27]:y===47?[5,26]:y===48?[7,24]:null;
function px(c,x,y,color,w=1,h=1){c.fillStyle=color;c.fillRect(x,y,w,h);}
function glyph(c,key,x,y){
 const g=COLOUR_GLYPHS[key];if(!g)return;
 // A single-pixel keyline, not a filled black letter box; the syrup remains visible through open shapes.
 for(let j=0;j<5;j++)for(let i=0;i<5;i++)if(g[j][i]==='1'){
   for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])px(c,x+i+dx,y+j+dy,'#263950');
 }
 for(let j=0;j<5;j++)for(let i=0;i<5;i++)if(g[j][i]==='1')px(c,x+i,y+j,'#eaf4e9');
}
function sprite(c,layers,{amount=layers.length,colors=[],labels=false,completed=false,tilt=0}={}){
 const ink='#071326',glass='#122e4e',lit=completed?'#fff3a3':'#b8e8ff',side=completed?'#c6a442':'#40799d',edge='#6cb2d3';
 for(let y=3;y<=48;y++){const p=silhouette(y);if(!p)continue;const [l,r]=p;px(c,l,y,ink,r-l+1);if(r-l>2){px(c,l+1,y,glass,r-l-1);px(c,l+1,y,lit);px(c,r-1,y,side);}}
 // Flat stepped rim, mouth opening and dark solid body with a thin glass lip.
 px(c,9,3,lit,14);px(c,9,4,side,14);px(c,11,4,ink,10);px(c,9,5,lit,14);
 px(c,12,6,glass,8,4);px(c,12,6,edge,1,4);px(c,19,6,side,1,4);
 px(c,7,13,edge,18);px(c,6,14,glass,20,32);px(c,6,46,side,20);
 px(c,7,47,lit,18);px(c,8,48,edge,16);
 // Order pixels by gravity in the moving sprite. At rest every fill band
 // has exactly eight pixel rows. At tilt its world surface remains level.
 const a=Number(tilt)||0,co=Math.cos(a),si=Math.sin(a),cells=Math.abs(a)<.01?[...body].sort((p,q)=>q.y-p.y||p.x-q.x):[...body].sort((p,q)=>((q.x-CX)*si+(q.y-CY)*co)-((p.x-CX)*si+(p.y-CY)*co));
 const unit=cells.length/4,total=Math.min(cells.length,Math.round(clamp(amount,0,layers.length)*unit));
 for(let i=0;i<total;i++){
   const {x,y}=cells[i],layer=Math.floor(i/unit),pal=colors[layers[layer]]||{color:'#33b7ff',light:'#8be3ff',dark:'#185e9a'};
   let color=x===6||x===7?pal.light:x>=24?pal.dark:pal.color;
   if(Math.abs(a)<.01&&y===45-layer*8-7&&layer+1<Math.ceil(amount)&&layers[layer]!==layers[layer+1])color=pal.dark;
   if(Math.abs(a)<.01&&i>=total-20)color=x>=24?pal.dark:pal.light;
   px(c,x,y,color);
 }
 // Restrained pixel highlights preserve the layer colours and open glass.
 px(c,7,16,edge,1,3);px(c,7,20,lit,1,3);px(c,25,38,side,1,5);
 if(labels&&Math.abs(a)<.01)for(let layer=0;layer<layers.length&&amount-layer>.55;layer++){
   glyph(c,colors[layers[layer]]?.symbol,13,39-layer*8);
 }
 if(completed){px(c,23,10,'#fff3a3',1,5);px(c,21,12,'#fff3a3',5,1);}
}
function paintArcadeGlass(ctx,w,h,layers,options={}){
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 sprite(canvas.getContext('2d'),layers,options);
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(canvas,0,0,w,h);ctx.restore();
}
function paintCanvas(canvas,layers,options={}){
 const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height;
 if(w<2||h<2)return;const dpi=Math.min(2.5,window.devicePixelRatio||1);
 const pxW=Math.round(w*dpi),pxH=Math.round(h*dpi);if(canvas.width!==pxW||canvas.height!==pxH){canvas.width=pxW;canvas.height=pxH;}
 const ctx=canvas.getContext('2d');ctx.setTransform(dpi,0,0,dpi,0,0);ctx.clearRect(0,0,w,h);paintArcadeGlass(ctx,w,h,layers,options);
}
const smoother=t=>t*t*(3-2*t);
function curve(ctx,p0,p1, bend=0){
 ctx.beginPath();ctx.moveTo(p0.x,p0.y);
 ctx.bezierCurveTo(p0.x+(p1.x-p0.x)*.15,p0.y+5+bend,p1.x,p1.y-5,p1.x,p1.y);
}
function animatedPour({scene,overlay,source,target,fromLayers,toLayers,moved,color,colors,labels=false,onFlow=()=>{},onFinish}){
 const sourceCanvas=source.querySelector("canvas"),targetCanvas=target.querySelector("canvas");
 if(!sourceCanvas||!targetCanvas){onFinish();return;}
 overlay.hidden=false;const sceneBox=overlay.getBoundingClientRect(),s=source.getBoundingClientRect(),d=target.getBoundingClientRect();
 const w=s.width,h=s.height,sw=sceneBox.width,sh=sceneBox.height;
 const start={x:s.left-sceneBox.left,y:s.top-sceneBox.top},dest={x:d.left-sceneBox.left,y:d.top-sceneBox.top};
 // Pick the side with enough space for the tilted bottle, especially at edge columns.
 const targetX=dest.x+d.width*.5;
 const preferred=targetX-(start.x+w*.5)>=0?1:-1;
 const direction=preferred===1&&targetX<h*.89?-1:preferred===-1&&sw-targetX<h*.89?1:preferred;
 // Bring the source directly above and just to the side of the receiving neck.
 const finalAngle=direction*1.76, neck={x:0,y:-h*.423};
 const receivingMouth={x:dest.x+d.width*.5,y:dest.y+d.height*.075};
 const pourMouth={x:receivingMouth.x,y:receivingMouth.y-18};
 const end={x:pourMouth.x-(neck.x*Math.cos(finalAngle)-neck.y*Math.sin(finalAngle))-w*.5,
            y:pourMouth.y-(neck.x*Math.sin(finalAngle)+neck.y*Math.cos(finalAngle))-h*.5};
 const dpi=Math.min(2.5,window.devicePixelRatio||1);
 overlay.width=Math.round(sw*dpi);overlay.height=Math.round(sh*dpi);
 const ctx=overlay.getContext("2d");
 overlay.hidden=false;source.classList.add("in-flight");
 const initial=performance.now(),duration=1150;let flowStarted=false;
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(reduce){source.classList.remove("in-flight");overlay.hidden=true;onFlow();setTimeout(onFinish,duration);return;}
 function tick(now){
  const t=clamp((now-initial)/duration,0,1);
  const approach=smoother(clamp(t/.25,0,1)),retreat=smoother(clamp((t-.82)/.18,0,1));
  const travel=approach*(1-retreat);
  const progress=clamp((t-.26)/.54,0,1),flow=smoother(progress);if(progress>0&&!flowStarted){flowStarted=true;onFlow();}
  const moveX=start.x+(end.x-start.x)*travel;
  const moveY=start.y+(end.y-start.y)*travel-Math.sin(Math.PI*travel)*7;
  const angle=finalAngle*travel;
  const sourceAmount=fromLayers.length-moved*flow;
  const receiving=toLayers.concat(Array(moved).fill(color));
  ctx.setTransform(dpi,0,0,dpi,0,0);ctx.clearRect(0,0,sw,sh);
  paintCanvas(targetCanvas,receiving,{amount:toLayers.length+moved*flow,colors,labels,time:now});
  // Position mouth after rotating about bottle centre.
  const pivot={x:moveX+w*.5,y:moveY+h*.5};
  const v={x:0,y:-h*.423};
  const mouth={x:pivot.x+v.x*Math.cos(angle)-v.y*Math.sin(angle),
               y:pivot.y+v.x*Math.sin(angle)+v.y*Math.cos(angle)};
  const targetMouth=receivingMouth;
  if(t>.26&&t<.82){
    const a=clamp((t-.26)/.04,0,1)*clamp((.82-t)/.05,0,1);
    ctx.save();ctx.globalAlpha=a;
    const p=colors[color]||{dark:"#236b9b",color:"#49bafe",light:"#dff"};
    const dx=targetMouth.x-mouth.x,dy=targetMouth.y-mouth.y;
    const streamWidth=Math.max(3,w*.065)*(.55+.45*Math.sin(Math.PI*clamp(progress,.05,.95)));
    const point=f=>{const u=1-f;return {x:mouth.x*u*u*u+3*(mouth.x+dx*.15)*u*u*f+3*targetMouth.x*u*f*f+targetMouth.x*f*f*f,y:mouth.y*u*u*u+3*(mouth.y+5)*u*u*f+3*(targetMouth.y-5)*u*f*f+targetMouth.y*f*f*f};};
    const edge=(f,side)=>{const q=point(f),q1=point(Math.min(1,f+.015)),q0=point(Math.max(0,f-.015)),vx=q1.x-q0.x,vy=q1.y-q0.y,n=Math.hypot(vx,vy)||1;
      const r=streamWidth*(.65+.35*Math.sin(Math.PI*f))*(1+.12*Math.sin(f*17-now*.025));return {x:q.x+side*vy/n*r*.5,y:q.y-side*vx/n*r*.5};};
    ctx.beginPath();for(let i=0;i<=24;i++){const q=edge(i/24,1);if(!i)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);}for(let i=24;i>=0;i--){const q=edge(i/24,-1);ctx.lineTo(q.x,q.y);}ctx.closePath();
    const g=ctx.createLinearGradient(targetMouth.x-streamWidth,0,targetMouth.x+streamWidth,0);g.addColorStop(0,p.dark);g.addColorStop(.30,p.color);g.addColorStop(.48,p.light);g.addColorStop(.68,p.color);g.addColorStop(1,p.dark);ctx.fillStyle=g;ctx.fill();
    ctx.save();ctx.clip();ctx.globalAlpha=a*.45;ctx.strokeStyle=p.light;ctx.lineWidth=Math.max(.65,w*.012);ctx.beginPath();for(let i=0;i<=24;i++){const q=point(i/24);if(!i)ctx.moveTo(q.x-.5,q.y);else ctx.lineTo(q.x-.5,q.y);}ctx.stroke();ctx.restore();
    // The impact sits within the neck, not as a painted line across the glass.
    ctx.globalAlpha=a*.65;ctx.fillStyle=p.light;ctx.beginPath();ctx.ellipse(targetMouth.x,targetMouth.y+1,Math.max(1.5,streamWidth*.48),Math.max(.8,streamWidth*.19),0,0,TAU);ctx.fill();
    for(let i=0;i<3;i++){const f=(progress*2+i*.31)%1,q=point(f);ctx.globalAlpha=a*.4*(1-f);ctx.fillStyle=p.light;ctx.beginPath();ctx.ellipse(q.x+Math.sin(i*2+now*.01)*streamWidth*.26,q.y,Math.max(.6,w*.009),Math.max(1,w*.021),0,0,TAU);ctx.fill();}
    ctx.restore();
  }
  ctx.save();ctx.translate(pivot.x,pivot.y);ctx.rotate(angle);ctx.translate(-w*.5,-h*.5);
  paintArcadeGlass(ctx,w,h,fromLayers,{amount:sourceAmount,colors,labels,time:now,tilt:angle});
  ctx.restore();
  if(t<1){requestAnimationFrame(tick);}
  else{source.classList.remove("in-flight");overlay.hidden=true;onFinish();}
 }
 requestAnimationFrame(tick);
}

return {paintCanvas,animatedPour};})();;
export {paintCanvas,animatedPour};
