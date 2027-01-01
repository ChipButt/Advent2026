// Entirely fresh original art direction: flooded mangrove channels, raised
// mossy banks, ranger skiffs, and a bright full-bodied crocodile.
// Layered vector paths drawn directly; visual details do not affect gameplay.
const turn=d=>((d+1)%4)*Math.PI/2; // right=0, down=90, left=180, up=270
const turnSide=d=>({0:-1,1:2,2:1,3:0}[d])*Math.PI/2;
const pathCache=new Map();const path=(c,d,fill,stroke=null,width=.65)=>{let p=pathCache.get(d);if(!p){p=new Path2D(d);if(pathCache.size<350)pathCache.set(d,p);}if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke(p)}};
const ellipse=(c,x,y,rx,ry,fill,stroke=null,width=.6)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}};
const line=(c,x,y,x2,y2,col,w=.5)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()};
const flat=(c,x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
export const PALETTE={water:'#164c54',shade:'#12383f',shore:'#b2aa6c',land:'#355c3f',landShade:'#223d31',grass:'#64875a',foam:'#83c5bc'};
const boatColors=['#f25a4d','#b678f1','#42d3f1','#ff9e3d'];
const boatShadow=['#a33035','#7046a4','#1685ac','#b85c23'];
function local(c,x,y,scale,angle,fn){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn();c.restore()}
export {drawRigCroc as drawCroc, crocReady, buildCrocFrames} from '../arcade-ranked-snapmon/croc-rig.mjs';
export function drawSwimmer(c,x,y,h,t,size=.9){
 const color=boatColors[h.i],stroke=Math.sin(t*12+h.i*.9),face='#f2c396',outline='#173c3d';
 local(c,x,y,size,turnSide(h.d),()=>{
  // Dorsal view of the wrangler swimming head-first, matching coloured cap,
  // alternating crawl strokes and two short kicking legs.
  path(c,'M-6.4 -1.4 Q-7.3 0 -6.5 1.3 M-6.8 -.5 L-7.7 -.8 M-6.8 .45 L-7.6 .85',null,'#b6ded2',.55);
  path(c,`M-2.4 -.55 Q-4.3 ${-1.45+stroke*.55} -5.6 ${-.3+stroke*.48} L-6.1 ${-.75+stroke*.48}`,null,face,.9);
  path(c,`M-2.4 .55 Q-4.3 ${1.45-stroke*.55} -5.6 ${.3-stroke*.48} L-6.1 ${.75-stroke*.48}`,null,face,.9);
  path(c,'M-3 -1.1 Q-1.8 -2.25 .7 -1.8 L2 -.95 L2 .95 Q.05 2.2 -2 1.55Z',color,outline,.6);
  path(c,`M.9 -1.3 Q${.5+stroke*1.2} -3.4 ${2.1+stroke*2.1} -3.15 L${3.3+stroke*1.2} -2.5`,null,face,1);
  path(c,`M.9 1.3 Q${.5-stroke*1.2} 3.4 ${2.1-stroke*2.1} 3.15 L${3.3-stroke*1.2} 2.5`,null,face,1);
  ellipse(c,2.9,0,1.4,1.7,face,outline,.5);
  ellipse(c,2.55,-.03,1.28,1.62,color,outline,.42);
  line(c,2.15,-.86,2.1,.82,'#f6e9c4',.28);
  ellipse(c,4.12,0,.18,.3,outline);
 });
}
export function drawSkiff(c,x,y,h,powered=false,size=1){
 const isReturning=h.state==='returning',scared=powered&&h.state==='roaming';
 const color=isReturning?'#96a69f':boatColors[h.i],shadow=isReturning?'#536b67':boatShadow[h.i];
 local(c,x,y,size,turnSide(h.d),()=>{
  // recognisable bow, wooden hull, colour-coded jacket / skiff hull.
  path(c,'M-7 0 Q-6.1 -4.4 -2 -4.2 L3.2 -3.8 L7.2 0 L3.2 3.8 L-2 4.2 Q-6.1 4.4 -7 0Z',shadow,'#122f2e',.92);
  path(c,'M-6.1 0 Q-5.3 -3.2 -2 -3.3 L3 -3 L6.2 0 L3 3 L-2 3.3 Q-5.3 3.2 -6.1 0Z',color);
  path(c,'M-4.5 -1.9 L2.5 -1.9 L4.5 0 L2.5 1.9 L-4.5 1.9Z','#d5b474','#704a37',.45);
  line(c,-4.8,-2.6,3,-2.6,'#fff0cc',.5);line(c,-4.8,2.6,3,2.6,shadow,.65);
  // Tiny person has strongly saturated shirt, peach face and wide brim hat.
  ellipse(c,-.8,0,2.6,3.05,color,'#342e2c',.55);
  ellipse(c,.75,0,1.65,1.6,scared?'#d2eff5':'#f6c99c','#4f3529',.45);
  ellipse(c,0,0,2.4,2.65,'#d9aa66','#65452c',.48);
  ellipse(c,-.22,-.15,1.45,1.67,'#b47a42','#f1c788',.48);
  // face protrudes in direction of travel; sunglasses are deliberately simple.
  if(scared){ellipse(c,2.2,-.6,.85,.7,'#eefefb');ellipse(c,2.2,.6,.85,.7,'#eefefb');ellipse(c,2.6,0,.38,.45,'#183e45')}
  else {line(c,2.15,-1.05,2.15,1.15,'#291f21',.7);}
  flat(c,-6.5,-.8,1.6,1.6,'#454e49');
  if(h.state==='roaming'||isReturning){line(c,-7.3,-1.2,-8,-2.4,'#9bd9d4',.55);line(c,-7.3,1.2,-8,2.4,'#9bd9d4',.55)}
 });
}
export function drawFish(c,x,y,sz=1){
 // Same approved fork-tail silhouette; cream/silver tint for the dark water.
 local(c,x,y,.76*sz,0,()=>{
  path(c,'M-6.4 -3.3 L-2.6 -1.2 L-.8 -2.6 L2.2 -2.6 L4.8 -1.3 L6.1 0 L4.8 1.3 L2.2 2.6 L-.8 2.6 L-2.6 1.2 L-6.4 3.3 L-5 0Z','#b7daD1','#12373e',.9);
  line(c,-.5,-1.5,2.6,-1.4,'#eff8d9',.85);ellipse(c,3.9,-.1,.62,.68,'#0b3e48');
 });
}
export function drawBarrel(c,x,y,size=1,t=0,phase=0){
 const drip=Math.round((.5+.5*Math.sin(t*2.5+phase))*4)/4;
 local(c,x,y,size,0,()=>{
  // A partly submerged yellow drum on its side. The raised circular end and
  // curved bands establish the horizontal cylinder, with a tiny leak behind it.
  ellipse(c,.2,2.95,6.6,2.4,'#123e43');
  path(c,'M-5.7 -3 Q-6.7 -2.4 -6.65 .25 Q-6.55 2.4 -5.4 2.9 L3.9 3.15 Q5.8 3.05 5.9 0 Q5.8 -3.05 3.9 -3.2Z','#e0b638','#173e35',.72);
  path(c,'M-5.5 -2.6 L3.7 -2.75 L3.9 -1.4 L-5.95 -1.2Z','#ffe36d');
  path(c,'M-5.4 1.5 L3.8 1.7 L3.9 3.05 L-5.4 2.65Z','#af8b2b');
  // brighter acid-green rim bands at either end.
  path(c,'M-5.45 -3 Q-6.6 -1.9 -6.5 .15 Q-6.35 2.1 -5.4 2.8 L-4.6 2.85 Q-5.3 .1 -4.7 -2.9Z','#a9e45a','#234f37',.38);
  ellipse(c,4.65,-.05,1.62,3.2,'#75ac45','#234f37',.62);
  ellipse(c,4.75,-.1,1.03,2.48,'#bee56d');
  ellipse(c,4.9,-.95,.34,.55,'#477147');
  // Strong black-on-yellow radiation badge, deliberately centered on side.
  ellipse(c,-.8,-.25,2.35,2.2,'#ffe983','#7e6b28',.34);
  c.fillStyle='#23392e';for(let k=0;k<3;k++){const a=-Math.PI/2+k*Math.PI*2/3;c.beginPath();c.arc(-.8,-.25,1.8,a-.48,a+.48);c.arc(-.8,-.25,.68,a+.48,a-.48,true);c.closePath();c.fill()}ellipse(c,-.8,-.25,.42,.42,'#23392e');
  // Small vivid leak escapes the lower plug into the water; no giant cloud.
  ellipse(c,5.4,1.15,.44,.43,'#415c3e');
  path(c,`M5.45 1.3 Q6.35 1.8 6.3 2.65 Q${7.5+drip*.35} 3.2 7.05 ${3.7+drip*.5} Q5.95 4.1 5.6 3.05 Q5.85 2.35 5.15 1.85Z`,'#c8fa67','#82bd4c',.32);
  line(c,-5.5,3.8,-3,3.8,'#75b3ae',.38);line(c,-.8,4,1.5,4,'#75b3ae',.38);
 });
}
export function drawSwamp(c,board,S,T,pen){
 const at=(x,y)=>x>=0&&x<S&&y>=0&&y<S?board[y*S+x]:0;
 const w=S*T;
 flat(c,0,0,w,w,PALETTE.water);
 // Isolated shadows separate raised, lush islands from the water.
 for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(!at(x,y))flat(c,x*T,y*T,T,T,PALETTE.land);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(!at(x,y)){
  // Only restrained bank texture, no objects in playable channels.
  const n=(x*11+y*17+x*y*3)%8,xx=x*T+3+(n%3),yy=y*T+6+(n%4);
  if(n===0||n===3||n===6){path(c,`M${xx} ${yy}l1 -3 1 2 2 -4 1 4 2 -2`,null,'#72915f',.65);line(c,xx,yy+1,xx+6,yy+1,'#274a35',.8)}
  else if(n===1){flat(c,xx,yy,3,1,'#51744d');flat(c,xx+4,yy+3,1.3,1.3,'#6f8d56')}
  else if(n===4){ellipse(c,xx+3,yy,2.4,1.6,'#506c4a');line(c,xx+2,yy-.8,xx+4,yy-.8,'#789160',.55)}
 }
 // Continuous perimeter shoreline, darker offset wet edge then pale inner lip.
 c.lineJoin='round';c.lineCap='square';
 c.beginPath();for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(at(x,y)){
  if(y>0&&!at(x,y-1)){c.moveTo(x*T,y*T);c.lineTo((x+1)*T,y*T)}
  if(y<S-1&&!at(x,y+1)){c.moveTo(x*T,(y+1)*T);c.lineTo((x+1)*T,(y+1)*T)}
  if(x>0&&!at(x-1,y)){c.moveTo(x*T,y*T);c.lineTo(x*T,(y+1)*T)}
  if(x<S-1&&!at(x+1,y)){c.moveTo((x+1)*T,y*T);c.lineTo((x+1)*T,(y+1)*T)}
 }c.strokeStyle='#0e3638';c.lineWidth=2.4;c.stroke();c.strokeStyle=PALETTE.shore;c.lineWidth=1.2;c.stroke();
 // Small ripples in corners only, muted enough not to compete with fish.
 for(let y=1;y<S-1;y++)for(let x=1;x<S-1;x++)if(at(x,y)&&(x*19+y*13)%11===0){
  line(c,x*T+2,y*T+3,x*T+5,y*T+3,'#3e7d78',.45);line(c,x*T+9,y*T+13,x*T+13,y*T+13,'#39746f',.45)
 }
 // Home is a real fenced, wet ranger harbour with a single visible north gate.
 const px=pen.x*T,py=pen.y*T,pw=pen.w*T,ph=pen.h*T;
 flat(c,px+1.4,py+1.4,pw-2.8,ph-2.8,'#a48256');flat(c,px+5,py+5,pw-10,ph-10,'#28616a');
 for(let i=5;i<pw-3;i+=6){line(c,px+i,py+1.8,px+i,py+5,'#6d4e36',.45);line(c,px+i,py+ph-5,px+i,py+ph-1.8,'#6d4e36',.45)}
 for(let i=5;i<ph-3;i+=6){line(c,px+1.8,py+i,px+5,py+i,'#6d4e36',.45);line(c,px+pw-5,py+i,px+pw-1.8,py+i,'#6d4e36',.45)}
 for(const [xx,yy] of [[px+2,py+2],[px+pw-2,py+2],[px+2,py+ph-2],[px+pw-2,py+ph-2]]){ellipse(c,xx,yy,1.45,1.45,'#d6b475','#644832',.5)}
 const gate=pen.gate?.x??pen.x+1;
 flat(c,gate*T+1,py-2,T-2,7,PALETTE.water);
 line(c,gate*T+1,py+1,(gate+1)*T-1,py+1,'#d7b975',1.65);
 for(let i=2;i<15;i+=4)line(c,gate*T+i,py-1,gate*T+i,py+3,'#d7b975',.75);
 // Wooden mooring cleats distinguish the home from the normal path.
 for(let n=0;n<3;n++){const xx=px+8+n*16;line(c,xx-2,py+ph-6,xx+2,py+ph-6,'#d3b075',.7)}
}
