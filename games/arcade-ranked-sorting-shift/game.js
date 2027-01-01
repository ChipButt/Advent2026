/* Santa's Sorting Shift — original pixel-art workshop, drag-and-drop arcade. */
(() => {
"use strict";
const {SortingShift,MAX_SHIFT,EVENT_SECONDS,activeBins}=window.SortingShiftEngine||{};
if(!SortingShift)throw Error("Sorting Shift engine missing");
const $=id=>document.getElementById(id);
const canvas=$("world"),ctx=canvas.getContext("2d",{alpha:false});
ctx.imageSmoothingEnabled=true;
const launch=new URLSearchParams(location.search);
const eventMode=true;
const W=360,H=540;let game=new SortingShift(Math.random,{event:eventMode,seed:launch.get("elfMode")==="practice"&&launch.get("elfDemo")!=="1"?Math.floor(Math.random()*4294967296):0x53414e54});
canvas.width=W*2;canvas.height=H*2;ctx.setTransform(2,0,0,2,0,0);ctx.imageSmoothingEnabled=true;
let runStarted=false,finishSent=false,lastMistake="",warningUntil=0,challenge=null,tick=0,accumulator=0,actions=[],heldAt=-1,controls="",pending=[],rankedScore=null;
const MAX_RANKED_TICKS=432000,CONTROL_ALPHABET="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",ENDURANCE_BINS=["gift","coal","express","fragile","oversize","returns"];
const endurance=()=>challenge?.version==="sorting-shift-replay-v2";
function record(op,id,bin){if(!endurance()){actions.push([tick,op,id,...(op==="sort"?[bin]:[])]);return;}const code=op==="hold"?8+game.items.findIndex(x=>x.id===id):op==="release"?1:2+ENDURANCE_BINS.indexOf(bin);if(code<1||code>63||pending.length>=2)throw Error("Conveyor input overflow");pending.push(code);}
function flush(){if(tick<MAX_RANKED_TICKS)controls+=CONTROL_ALPHABET[pending[0]||0]+CONTROL_ALPHABET[pending[1]||0];pending=[];tick++;}
const trace=()=>endurance()?{ticks:Math.min(tick,MAX_RANKED_TICKS),controls}:{ticks:tick,actions};
window.addEventListener("message",e=>{const c=e.data?.challenge;if(e.source!==parent||e.data?.type!=="elf-arcade-init"||e.data.game!=="santas-sorting-shift"||!["sorting-shift-replay-v1","sorting-shift-replay-v2"].includes(c?.version)||!Number.isSafeInteger(c.seed)||c.seed<0||c.seed>0xffffffff)return;challenge=c;if(endurance())menu("home");document.getElementById("primaryButton").disabled=false;if(endurance())checkpoint.init(e.data.checkpoint);});
function finishEvent(){
 if(!eventMode||finishSent||launch.get("elfDemo")==="1"||window.parent===window)return;
 finishSent=true;
 parent.postMessage({type:'elf-arcade-replay',trace:trace()},'*');
}
// Local-only, read-only test telemetry keeps drag tests accurate as belt speed changes.
if(location.hostname==="127.0.0.1"||location.hostname==="localhost"){
 window.__sortingShiftTest=()=>({status:game.status,level:game.level,speed:game.rule?.speed,items:game.items.map(i=>({id:i.id,x:i.x,y:i.y,type:i.type,held:i.held}))});
}
const C={ink:"#102936",wood:"#79503a",woodDark:"#4a302c",woodLight:"#b98253",gold:"#ffd983",cream:"#ffefd0",light:"#c7ebdf",green:"#329978",red:"#d2534a",steel:"#829a9b",dark:"#071c2b"};
const legacyBins=[
 {id:"gift",x:13,w:106,color:"#54ba8c",dark:"#1a5d51",text:"PARCELS"},
 {id:"coal",x:127,w:106,color:"#e27862",dark:"#843d40",text:"COAL"},
 {id:"express",x:241,w:106,color:"#f3c56a",dark:"#966532",text:"EXPRESS"}
];
const catalogue=[...legacyBins,{id:"fragile",color:"#82d8ef",dark:"#164a70",text:"FRAGILE"},{id:"oversize",color:"#d6a0f0",dark:"#603680",text:"LARGE"},{id:"returns",color:"#ff9d62",dark:"#783e29",text:"RETURNS"}];
let binList=legacyBins;
function layoutBins(){
 if(!eventMode)return;
 const ids=catalogue.map(b=>b.id);
 const order=ids.map(id=>catalogue.find(b=>b.id===id));
 // All six bays are visible in fixed positions from the first frame; engine still stages parcel types.
 binList=order.map((b,i)=>({...b,x:10+(i%3)*116,w:108,y:342+Math.floor(i/3)*85,h:77}));
}
const giftColors=["red","blue","green","orange","yellow","lightBlue"];
const giftImages=giftColors.map(name=>{const im=new Image();im.src="../assets/gamebox/kenney/2d/Platformer%20Assets%20Holiday/present_small_"+name+".png";return im;});
const ui={score:$("score"),shift:$("shift"),streak:$("streak"),lives:$("lives"),timer:$("timer"),mission:$("mission"),progressLabel:$("progressLabel"),progressTrack:$("progressTrack"),progressFill:$("progressFill"),toast:$("toast"),overlay:$("overlay"),kicker:$("menuKicker"),title:$("overlayTitle"),text:$("menuText"),stats:$("menuStats"),bestMenu:$("bestMenu"),primary:$("primaryButton"),secondary:$("secondaryButton"),sound:$("soundButton"),pause:$("pauseButton"),announce:$("announce")};
const STORAGE="gamebox.santasSortingShift.v1";
let save={best:0,unlocked:1,sound:true};
try{const loaded=JSON.parse(localStorage.getItem(STORAGE)||"null");if(loaded&&typeof loaded==="object"){save.best=Math.max(0,Number(loaded.best)||0);save.unlocked=Math.min(MAX_SHIFT,Math.max(1,Number(loaded.unlocked)||1));save.sound=loaded.sound!==false;}}catch(_){}
function persist(){try{localStorage.setItem(STORAGE,JSON.stringify(save));}catch(_){}}
let screen="home",helpFrom="home",drag=null,particles=[],floaters=[],glow=0,impact=0,last=0,phase=0,feedbackTimer=null,audio=null,scene;
function rect(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));}
function line(g,x,y,xx,yy,col,width=1){g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(Math.round(x)+.5,Math.round(y)+.5);g.lineTo(Math.round(xx)+.5,Math.round(yy)+.5);g.stroke();}
function text(g,s,x,y,sz=13,col=C.cream,align="center",weight=900){g.fillStyle=col;g.textAlign=align;g.textBaseline="middle";g.font=weight+" "+sz+"px 'Barlow Condensed', 'Arial Narrow', sans-serif";g.fillText(s,x,y);}
function hash(x,y){let n=(Math.imul(x+13,374761393)+Math.imul(y+7,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296;}
function circle(g,x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
function createCoal(){
 const c=document.createElement("canvas");c.width=46;c.height=46;
 const g=c.getContext("2d");g.imageSmoothingEnabled=false;
 const poly=(points,color)=>{g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
 poly([[4,26],[10,15],[19,10],[25,6],[34,12],[41,20],[39,33],[28,40],[13,37],[6,32]],"#101c2b");
 poly([[8,27],[13,18],[21,14],[25,10],[33,15],[38,21],[36,31],[27,36],[15,34]],"#303747");
 poly([[10,24],[16,18],[23,13],[30,16],[27,23],[16,27]],"#4f5865");
 poly([[15,29],[24,26],[34,21],[36,29],[28,34],[18,32]],"#242e3d");
 poly([[21,13],[25,10],[31,15],[28,18]],"#828b91");
 poly([[9,27],[12,20],[17,19],[15,26]],"#6b7781");
 rect(g,27,24,3,2,"#b5b7ae");rect(g,17,31,4,2,"#455363");rect(g,11,31,3,2,"#1c2532");
 return c;
}
const coal=createCoal();
function tree(g,x,y,s=1){
 const p=(xx,yy,w,h,col)=>rect(g,x+xx*s,y+yy*s,w*s,h*s,col);
 p(13,34,8,9,"#593c33");
 [[11,2,14,12],[7,12,22,13],[3,22,30,14]].forEach(([a,b,w,h],idx)=>{
   p(a,b,w,h,"#143e38");p(a+3,b+3,w-5,h-4,idx%2?"#2c7959":"#245f4d");
   p(a+6,b+5,4,3,"#449c73");p(a+w-9,b+8,3,3,"#0e302f");
 });
 p(15,-2,4,5,"#efcc77");p(13,0,8,2,"#ffe5a0");
 p(7,28,3,3,"#d55055");p(23,18,3,3,"#eac56c");p(15,8,3,3,"#e7ece3");
}
function makeBackdrop(){
 const c=document.createElement("canvas");c.width=W;c.height=H;
 const g=c.getContext("2d");g.imageSmoothingEnabled=false;
 rect(g,0,0,W,H,"#193942");
 // Fir-green workshop wall; hand-timbered beams and fine grain.
 for(let y=0;y<230;y+=20){
   rect(g,0,y,W,19,(Math.floor(y/20)%2)?"#3a5c57":"#31534e");
   rect(g,0,y+18,W,2,"#183c3c");
   for(let i=0;i<28;i++){
     const x=(i*83+Math.floor(y*1.9))%359;
     rect(g,x,y+4,13+(i%3)*6,1,"#628579");
     if(i%4===0)rect(g,x+10,y+12,9,1,"#244844");
   }
 }
 for(let x of [0,117,257,350]){
   rect(g,x,0,10,231,"#77513d");rect(g,x+2,0,3,231,"#bd895c");
   for(let y=11;y<231;y+=29)rect(g,x+3,y,3,3,"#d5b27b");
 }
 // Snowfall beyond the workshop windows.
 for(const [wx,wy,ww,hh] of [[22,56,94,101],[275,58,65,91]]){
   rect(g,wx-6,wy-7,ww+12,hh+14,"#624737");
   rect(g,wx-3,wy-4,ww+6,hh+8,"#dfbd80");
   rect(g,wx,wy,ww,hh,"#37778b");
   rect(g,wx,wy+hh*.56,ww,hh*.44,"#a5ccd4");
   for(let i=0;i<16;i++){
     const sx=wx+4+hash(i,wx)*Math.max(1,ww-8),sy=wy+5+hash(i,wy)*Math.max(1,hh-13);
     rect(g,sx,sy,2+(i%2),2,i%3?"#e5f4ed":"#a4dee9");
   }
   for(let i=0;i<7;i++){
     const px=wx+(i*23)%ww,peak=wy+hh*.63-(i%3)*7;
     rect(g,px,peak,15,wy+hh-peak,"#bfd6cf");
     rect(g,px+2,peak-4,6,5,"#e8f4e7");
   }
   rect(g,wx+Math.floor(ww/2)-3,wy,6,hh,"#ad8058");rect(g,wx,wy+Math.floor(hh/2)-2,ww,5,"#a5764c");
   rect(g,wx-7,wy+hh-2,ww+14,9,"#b47c54");rect(g,wx-8,wy+hh+6,ww+16,3,"#493333");
 }
 // Workshop shelf with parcel stacks and hanging tools.
 rect(g,137,67,115,7,"#c29660");rect(g,135,74,119,5,"#392c29");
 for(let i=0;i<5;i++){const x=142+i*21;rect(g,x,49-(i%2)*8,16,19+(i%2)*8,["#c75c52","#c79750","#4a9e83"][i%3]);rect(g,x+6,49-(i%2)*8,4,19+(i%2)*8,"#f4d89f");rect(g,x,58-(i%2)*7,16,3,"#f4d89f");}
 rect(g,149,110,113,8,"#aa7b54");rect(g,149,118,113,4,"#4d3330");
 for(let i=0;i<4;i++){const x=154+i*27;rect(g,x,94,20,16,"#8a5a47");rect(g,x+3,97,14,9,["#b95b4c","#d6a960","#559e86"][i%3]);rect(g,x+9,97,3,10,"#f2e0ae");}
 // Mechanical pipes, braced press and flywheel.
 rect(g,284,160,42,61,"#365b5d");rect(g,291,163,28,48,"#638b83");rect(g,286,169,4,45,"#203c40");
 rect(g,304,157,16,9,"#c39c60");rect(g,316,127,9,40,"#658e8e");rect(g,318,129,4,30,"#b2c7b8");
 circle(g,305,189,21,"#1d3e44");circle(g,305,189,17,"#b5aaa0");circle(g,305,189,13,"#47666b");
 for(let a=0;a<6;a++){const ang=a*Math.PI/3;line(g,305+Math.cos(ang)*4,189+Math.sin(ang)*4,305+Math.cos(ang)*12,189+Math.sin(ang)*12,"#ced0b6",3);}
 circle(g,305,189,5,"#dfc584");
 rect(g,126,133,137,73,"#253f43");rect(g,130,136,129,66,"#8c6147");rect(g,134,139,121,57,"#d8b57e");rect(g,139,143,111,48,"#254c49");
 text(g,"VILLAGE",195,158,14,"#ffdf9c");text(g,"PACKING LINE",195,178,15,"#f6e5c4");
 rect(g,142,186,104,2,"#569380");
 // Hanging festive bunting, garland and light sockets.
 line(g,8,25,351,24,"#174c41",3);
 for(let x=12;x<356;x+=13){
   const y=27+Math.round(Math.sin(x*.018)*8);
   rect(g,x,y,7,5,x%3?"#206b4b":"#3c8d61");
   rect(g,x+2,y+3,3,5,x%4?"#51ab71":"#bd484c");
 }
 // Wooden factory floor behind bins.
 rect(g,0,318,W,H-318,"#6c4936");
 for(let y=318;y<H;y+=24){
   rect(g,0,y,W,2,"#442f2b");
   rect(g,0,y+3,W,1,"#9e6a4b");
   for(let i=0;i<6;i++){
     const x=((i*91+(y%48)*8)%378);
     rect(g,x,y+8,23,1,"#80553c");
     rect(g,x+21,y+14,12,1,"#b07a54");
   }
 }
 // Side trusses and details, to frame the play surface.
 rect(g,0,206,11,318,"#583b32");rect(g,3,207,4,318,"#bd8959");
 rect(g,349,206,11,318,"#583b32");rect(g,351,207,4,318,"#bd8959");
 for(let y=210;y<534;y+=31){rect(g,3,y,4,4,"#d4bc84");rect(g,351,y,4,4,"#d4bc84");}
 // Scene props and workshop's side sacks.
 tree(g,9,454,.82);tree(g,319,463,.72);
 rect(g,117,500,127,10,"#55372e");rect(g,115,495,131,6,"#d4a56e");text(g,"ELFINGTON DISPATCH",180,518,11,"#e1c89f");
 return c;
}
scene=eventMode?makeModernBackdrop():makeBackdrop();
function gradient(g,x,y,x2,y2,stops){const q=g.createLinearGradient(x,y,x2,y2);stops.forEach(([p,v])=>q.addColorStop(p,v));return q;}
function rounded(g,x,y,w,h,r,fill,stroke){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1.3;g.stroke();}}
function makeModernBackdrop(){
 const c=document.createElement("canvas");c.width=W*2;c.height=H*2;const g=c.getContext("2d");g.scale(2,2);
 g.fillStyle=gradient(g,0,0,0,340,[[0,"#102f38"],[.6,"#27594f"],[1,"#102e36"]]);g.fillRect(0,0,W,H);
 for(let x=0;x<W;x+=45){g.fillStyle="#071e2855";g.fillRect(x,0,3,335);g.fillStyle="#a0d8bb15";g.fillRect(x+3,0,1,335);}
 for(const x of [19,244]){
  rounded(g,x,48,97,135,46,gradient(g,x,48,x+97,183,[[0,"#b47c3c"],[.45,"#ffe0a1"],[1,"#754a2c"]]));
  rounded(g,x+5,53,87,125,41,gradient(g,x,53,x,178,[[0,"#173d72"],[.65,"#77b9ce"],[1,"#e4f5f3"]]));
  g.save();g.beginPath();g.roundRect(x+5,53,87,125,41);g.clip();
  for(let i=0;i<7;i++){let a=x+i*15;g.fillStyle=i%2?"#315c70":"#416d80";g.beginPath();g.moveTo(a-12,162);g.lineTo(a+5,98+(i%3)*14);g.lineTo(a+22,162);g.fill();}
  for(let i=0;i<55;i++)circle(g,x+hash(i,x)*97,56+hash(i,71)*120,i%3===0?1.5:.65,"#ffffffb0");
  g.restore();g.fillStyle="#c29b63";g.fillRect(x+46,55,4,122);g.fillRect(x+6,117,85,4);
 }
 rounded(g,118,65,124,110,12,gradient(g,118,65,242,175,[[0,"#e0b373"],[.2,"#8f5834"],[.8,"#593622"],[1,"#d6a56a"]]));
 rounded(g,125,72,110,96,8,"#123c39","#e7bd79");text(g,"ELFINGTON",180,94,15,"#ffe4aa");text(g,"DISPATCH",180,119,25,"#fff6d8");text(g,"WORKSHOP",180,144,12,"#a6e5ce");
 rounded(g,0,21,360,9,4,'#3d4850','#a58c63');for(let i=0;i<6;i++)rounded(g,16+i*64,32,26,4,2,'#ffe4bc');
 g.fillStyle=gradient(g,0,325,0,540,[[0,"#835738"],[1,"#35281f"]]);g.fillRect(0,325,W,215);
 for(let i=0;i<10;i++){let y=325+i*i*2.5;line(g,0,y,W,y,"#271c1c88",2);line(g,0,y+2,W,y+2,"#d1a47044");}
 for(let i=-4;i<7;i++)line(g,180+i*22,325,180+i*90,540,"#2d201e88",1);
 return c;
}
// V4 approved parcel artwork. Draw once per type/colour, reuse on belt and bay.
// All geometry is code-drawn, with shallow matching top/right faces.
const modernParcelCache=new Map();
function makeModernParcel(type,variant){
 const c=document.createElement("canvas");c.width=c.height=224;
 const g=c.getContext("2d");g.translate(112,112);g.scale(2,2);g.lineJoin="round";g.lineCap="round";
 const p=(d,f,s,w=1.5)=>{const a=new Path2D(d);if(f){g.fillStyle=f;g.fill(a);}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke(a);}};
 const r=(x,y,w,h,f,s,rad=1.5)=>{g.beginPath();g.roundRect(x,y,w,h,rad);g.fillStyle=f;g.fill();if(s){g.strokeStyle=s;g.lineWidth=1.4;g.stroke();}};
 const grad=(a,b,c,d,stops)=>{const q=g.createLinearGradient(a,b,c,d);stops.forEach(([n,col])=>q.addColorStop(n,col));return q;};
 const ribbon=grad(-9,-30,9,30,[[0,"#e5a637"],[.4,"#fff1b3"],[.65,"#ffdb75"],[1,"#c48a2e"]]);
 const star="M0 -12L5.3 -.4 18 1 8.6 9.5 11 22 0 16 -11 22 -8.6 9.5 -18 1 -5.3 -.4Z";
 if(type==="gift"){
  // Closed shipping cartons: a single uninterrupted flat top and two solid
  // side faces. Packing tape is adhered across the entire folded seam and
  // wraps around the front edge, with absolutely no dark slit or open flap.
  const palette=[
   ["#d7b47a","#b9824f","#cea164","#916039"],["#cda36d","#ad7546","#c99559","#80512f"],
   ["#e1bc87","#c18e58","#d9aa6b","#95653c"],["#c5a171","#9b6b42","#b98a57","#795036"],
   ["#d9af81","#be8757","#d0a36c","#94663c"],["#d0ac77","#b48a55","#c59a63","#86643e"]
  ];
  const [top,front,light,side]=palette[((variant%6)+6)%6],ink="#523927";
  const px=document.createElement("canvas");px.width=px.height=36;const q=px.getContext("2d");
  const tile=(x,y,w,h,col)=>{q.fillStyle=col;q.fillRect(x,y,w,h)};
  const poly=(points,col)=>{for(let y=0;y<36;y++)for(let x=0;x<36;x++){let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j];if((a[1]>y+.5)!==(b[1]>y+.5)&&(x+.5)<(b[0]-a[0])*(y+.5-a[1])/(b[1]-a[1])+a[0])inside=!inside;}if(inside)tile(x,y,1,1,col);}};
  // Shallow three-quarter camera: one continuous flat top, broad front,
  // narrow side. Their outer stepped silhouette reads as a solid cube.
  poly([[2,12],[11,2],[34,2],[34,24],[25,34],[2,34]],ink);
  poly([[4,12],[12,4],[32,4],[24,12]],top);
  poly([[4,13],[24,13],[24,32],[4,32]],front);
  poly([[25,12],[32,5],[32,23],[25,31]],side);
  // Slightly different surface shading, not a black lid outline.
  poly([[4,12],[12,4],[32,4],[31,5],[12,5],[5,12]],light);
  tile(4,12,21,1,light);tile(4,14,2,17,light);
  tile(6,30,18,2,side);poly([[25,29],[32,21],[32,23],[25,31]],"#765032");
  // Broad matte kraft tape forms one continuous adhered strip from the
  // back edge of the closed top to the front and down its face.
  poly([[12,12],[20,4],[26,4],[18,12]],"#ecd7a7");
  poly([[12,12],[20,4],[22,4],[14,12]],"#f4e2bb");
  tile(12,12,6,1,"#ecd7a7");tile(12,13,6,6,"#e3c594");tile(12,13,2,6,"#f0d8ad");
  tile(12,19,6,1,"#d5b37d");
  // Flat shipping label on the lower front reinforces a packed delivery.
  tile(6,22,13,7,"#fff3d8");tile(7,23,10,1,"#8e7961");
  tile(7,25,1,3,ink);tile(9,25,2,3,ink);tile(12,25,1,3,ink);tile(14,25,2,3,ink);tile(17,25,1,3,ink);
  tile(20,27,2,1,side);tile(21,26,1,2,side);
  g.save();g.imageSmoothingEnabled=false;g.drawImage(px,-48,-48,96,96);g.restore();
 }else if(type==="coal"){
  p("M-37 14L-34 -7 -18 -27 0 -32 22 -24 37 -4 38 17 17 30 -13 30Z",grad(-30,-30,35,30,[[0,"#84909d"],[.45,"#414d5a"],[1,"#111c29"]]),"#101924",2);
  p("M-34 -7L-18 -27 0 -32 10 -11 -13 1Z","#8b96a1");
  p("M0 -32L22 -24 37 -4 10 -11Z","#606c7b");
  p("M10 -11L37 -4 38 17 19 10Z","#424d5e");
  p("M-13 1L10 -11 19 10 5 29 -13 30 -37 14Z","#303b49");
  p("M19 10L38 17 17 30 5 29Z","#1a2431");
  p("M-26 -12L-16 -23 -4 -26",null,"#adb7c0",2.4);
  p("M-11 3L-3 9 -7 19M21 -19L24 -11",null,"#202b37",1.6);
  p("M-29 11L-22 5M9 18L6 23",null,"#596573",1.6);
 }else if(type==="express"){
  const gold=grad(-26,-27,26,30,[[0,"#fff2a4"],[.35,"#ffcf49"],[1,"#d68b16"]]);
  p("M26 -27L35 -34V23L26 30Z",grad(26,-30,35,30,[[0,"#d69424"],[1,"#9a5218"]]),"#90501b");
  r(-26,-27,52,57,gold,"#90501b");
  r(-21,-19,42,43,"#9b5a22","#fff1ac",4);
  r(-17,-14,34,33,"#b77526",null,0);
  p(star,ribbon,"#75421c",1.8);
  p("M0 -8L4 2 12 3",null,"#fff9db",2);
  p("M-30 -30L-21 -37H39L30 -30Z","#fff1a1","#a76a20");
  p("M30 -30L39 -37V-23L30 -16Z","#cb8e23","#a76a20");
  r(-30,-30,60,14,gold,"#a76a20");
  p("M-5 -30L4 -37H14L5 -30V-16H-5Z","#fff7d9");
  r(-10,-28,20,8,'#fff7d9','#987132',2);
  p("M-39 -16L-36 -9 -29 -6 -36 -3 -39 4 -42 -3 -49 -6 -42 -9Z","#ffe999");
  p("M43 -24L45 -18 51 -16 45 -14 43 -8 41 -14 35 -16 41 -18Z","#fff3bc");
 }else if(type==="fragile"){
  p("M-24 -34L-15 -41H33L24 -34Z","#d8f7fb","#3e7896");
  p("M24 -34L33 -41V23L24 30Z","#397c9e","#255774");
  r(-24,-34,48,64,grad(-24,-34,24,30,[[0,"#c4f4fc"],[.6,"#85cede"],[1,"#4e99bf"]]),"#3e7896");
  p("M-20 -30H20V26H-20Z",null,"#d6f4fc",2);
  for(const x of [-24,16])for(const y of [-34,22]){r(x,y,8,8,"#3d7692","#2b5a75",1);g.beginPath();g.arc(x+4,y+4,1.4,0,Math.PI*2);g.fillStyle="#c6eaf5";g.fill();}
  r(-18,-23,36,44,"#174866","#e5f9ff",3);
  p("M-10 -16H10L8 -3Q6 4 0 4Q-6 4 -8 -3ZM0 4V14M-7 14H7",null,"#fff",2.8);
  p("M2 -16L-3 -9 3 -5 0 1",null,"#fff",2);
  p("M26 -23L31 -27M26 22L31 18",null,"#abd9eb",2);
 }else if(type==="oversize"){
  p("M-43 -19L-34 -26H52L43 -19Z","#ceafe8","#513772");
  p("M43 -19L52 -26V23L43 30Z","#523375","#422957");
  r(-43,-19,86,49,grad(-43,-19,43,30,[[0,"#a17bcc"],[1,"#69418f"]]),"#513772");
  p("M-40 -15H40M-40 25H40",null,"#c8a9e5",2);
  for(const x of [-35,26]){
   p("M"+x+" -19l9 -7h9l-9 7v49h-9Z","#dcb88a","#805a3e",1);
   p("M"+x+" -19l9 -7h9l-9 7Z","#f4d7ae");
   r(x+1,1,7,10,"#e9d1ac","#73563d",1);r(x+3,3,3,6,"#96714b",null,0);
  }
  r(-21,-8,42,29,"#402c5e","#b995df",4);
  p("M-14 6H14M-7 -1L-14 6 -7 13M7 -1L14 6 7 13",null,"#fff5dd",3.4);
 }else if(type==="returns"){
  p("M-30 -22L-21 -29H39L30 -22Z","#f4d8ae","#8a623d");
  p("M30 -22L39 -29V23L30 30Z","#997047","#795237");
  r(-30,-22,60,52,grad(-30,-22,30,30,[[0,"#f3d4a5"],[.5,"#d9ae78"],[1,"#b58450"]]),"#8a623d");
  p("M-7 -22L2 -29H16L7 -22V-11L3 -13 -1 -11 -7 -12Z","#e89c48");
  p("M-7 -22L2 -29H16L7 -22Z","#ffc077");
  p("M-26 -17H-12M12 -17H26",null,"#fce3be",1.5);
  r(-25,-6,50,29,"#fff4de","#b99567",3);
  p("M-14 3H8Q19 3 19 11Q19 18 8 18H0",null,"#c34822",5);
  p("M-7 -5L-20 3 -7 11Z","#c34822");
  p("M-25 27h11M19 27h7",null,"#946b47",1.4);
  p("M32 20L37 16M32 24L37 20",null,"#dbb283",1);
 }
 return c;
}
function drawModernParcel(g,type,x,y,size,variant=0){
 const v=type==="gift"?((variant%6)+6)%6:0,key=type+":"+v;
 if(!modernParcelCache.has(key))modernParcelCache.set(key,makeModernParcel(type,v));
 // Match the approved gameplay preview; the artwork fills roughly 80–100% of size.
 const d=size*1.15;
 g.drawImage(modernParcelCache.get(key),x-d/2,y-d/2,d,d);
}
function drawModernBins(g,time){
 const hovered=drag&&(binAt(drag.pointerX,drag.pointerY)||binAt(drag.x,drag.y));
 for(const b of binList){const {x,y,w,h}=b;const selected=hovered?.id===b.id;
  rounded(g,x+2,y+5,w,h,12,"#1b171db0");
  rounded(g,x,y,w,h,11,gradient(g,x,y,x+w,y+h,[[0,"#cfac75"],[.25,"#966139"],[1,"#4a3025"]]),selected?"#fff4b9":"#d8a66a");
  rounded(g,x+5,y+4,w-10,20,7,"#101e24",b.color);
  rounded(g,x+6,y+25,w-12,h-30,6,gradient(g,x,y+25,x,y+h,[[0,b.dark],[1,"#132b35"]]),b.color);
  drawModernParcel(g,b.id,x+24,y+43,36,0);text(g,b.text,x+68,y+43,b.text.length>7?11:13,"#fff8df");
  if(selected){g.strokeStyle="#fff4c6";g.lineWidth=3;g.beginPath();g.roundRect(x,y,w,h,11);g.stroke();}
 }
}
function showToast(s,colour="#fff4cf",warning=false){
 if(eventMode&&!warning&&performance.now()<warningUntil)return;
 const duration=eventMode&&warning?1450:720;
 if(eventMode&&warning)warningUntil=performance.now()+duration;
 ui.toast.textContent=s;ui.toast.style.color=colour;ui.toast.classList.add("visible");
 if(eventMode&&warning)ui.announce.textContent=s;
 clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>ui.toast.classList.remove("visible"),duration);
}
function sound(kind){
 if(!(window.ElfArcadeSound?.enabled('sfx')??save.sound))return;
 try{
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)return;
   if(!audio)audio=new AC();
   if(audio.state==="suspended")audio.resume();
   const now=audio.currentTime;
   const notes=kind==="good"?[[620,.065],[830,.075]]:kind==="gold"?[[650,.07],[870,.08],[1060,.1]]:kind==="bad"?[[170,.13],[125,.18]]:kind==="clear"?[[520,.1],[660,.1],[820,.13],[1040,.21]]:[[240,.16]];
   notes.forEach(([freq,dur],i)=>{
     const o=audio.createOscillator(),v=audio.createGain(),start=now+i*.062;
     o.type=kind==="bad"?"sawtooth":"triangle";o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(Math.max(70,freq*.82),start+dur);
     v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(kind==="bad"?.032:.052,start+.012);v.gain.exponentialRampToValueAtTime(.0001,start+dur);
     o.connect(v);v.connect(audio.destination);o.start(start);o.stop(start+dur+.005);
   });
 }catch(_){}
}
function uiUpdate(){
 ui.score.textContent=String((window.elfArcadeDisplayPoints?.(game.score)??(game.score))).padStart(6,"0");
 ui.shift.textContent=String(game.level).padStart(2,"0")+(endurance()?"":" / 12");
 ui.streak.textContent="×"+(game.streak||0);
 const hearts=Math.max(0,Math.min(3,game.lives??3));
 ui.lives.textContent=eventMode?("♥ ".repeat(hearts)+"♡ ".repeat(3-hearts)).trim():("♥ ".repeat(hearts).trim()||"—");
 if(eventMode)ui.lives.setAttribute("aria-label",hearts+" of 3 hearts remaining");
 const sec=endurance()?Math.floor(game.elapsed||0):Math.ceil(game.timeLeft||0);$("timeLabel").textContent=endurance()?"ELAPSED":"TIME LEFT";ui.timer.textContent=Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");
 ui.timer.style.color=!endurance()&&sec<10?"#ff847c":"#ffdf9b";
 if(eventMode){
   const elapsed=endurance()?(game.level>=MAX_SHIFT?10:(game.elapsed%10)):Math.min(EVENT_SECONDS,Math.floor(game.elapsed||0));const duration=endurance()?10:EVENT_SECONDS;
   ui.progressLabel.textContent=(game.sorted||0)+" SORTED";
   ui.progressFill.style.width=(elapsed/duration*100)+"%";
   ui.progressTrack.setAttribute("aria-label",endurance()?"Next difficulty":"Shift time elapsed");
   ui.progressTrack.setAttribute("aria-valuemax",duration);
   ui.progressTrack.setAttribute("aria-valuenow",elapsed);
   ui.mission.textContent=endurance()?(game.level>=MAX_SHIFT?"MASTER STAGE":"NEXT STAGE"):"STAGE "+String(game.level).padStart(2,"0")+" · "+binList.length+" SORTING BAYS";
   return;
 }
 const required=game.rule?.quota||11;
 ui.progressLabel.textContent=(game.sorted||0)+" / "+required;
 ui.progressFill.style.width=Math.min(100,(game.sorted/required)*100)+"%";
 ui.progressTrack.setAttribute("aria-valuemax",required);
 ui.progressTrack.setAttribute("aria-valuenow",game.sorted||0);
 ui.mission.textContent="SHIFT "+String(game.level).padStart(2,"0")+" · "+("PARCELS · COAL · EXPRESS");
}
function menu(kind){
 screen=kind;ui.overlay.hidden=false;drag=null;
 ui.bestMenu.textContent=(window.elfArcadeDisplayPoints?.(save.best)??(save.best)).toLocaleString("en-GB");
 ui.primary.hidden=false;ui.stats.hidden=false;ui.secondary.hidden=false;ui.sound.hidden=false;
 ui.kicker.textContent="NORTH POLE WORKSHOP";
 const set=(title,desc,primary,secondary)=>{ui.title.innerHTML=title;ui.text.innerHTML=desc;ui.primary.innerHTML=primary+' <span>➜</span>';ui.secondary.textContent=secondary};
 if(kind==="home"&&eventMode){
   ui.kicker.textContent="ELFINGTON · ARCADE";
   set("DISPATCH <em>RUSH!</em>","Sort every parcel by type, not colour. All six bays are ready. The belt speeds up every 10 seconds. "+(endurance()?"Three mistakes end the game.":"You have two minutes and three hearts."),"START SHIFT","HOW TO PLAY");
   ui.stats.hidden=true;
 }else if(kind==="home"){
   ui.kicker.textContent="A NORTH POLE ORIGINAL";
   set("THE <em>PACKING</em><br>RUSH IS ON!","The belt starts fast! Sort parcels, coal and glowing Express parcels into the matching crates before they escape.",(save.unlocked>1?"CONTINUE SHIFT "+String(save.unlocked).padStart(2,"0"):"START SHIFT 01"),save.unlocked>1?"START FROM SHIFT 01":"HOW TO PLAY");
 }else if(kind==="pause"){
   ui.kicker.textContent="WORKSHOP BREAK";
   set("SHIFT <em>PAUSED</em>","Take a moment. The conveyor is stopped until you're ready to return.","RESUME SHIFT","HOW TO PLAY");
 }else if(eventMode&&(kind==="cleared"||kind==="failed")){
   ui.kicker.textContent=endurance()?"GAME COMPLETE":"EVENT COMPLETE";
   set("SHIFT <em>FINISHED!</em>",(kind==="cleared"?(endurance()?"Shift complete.":"Time is up!"):lastMistake==="miss"?"All hearts lost. A parcel escaped the belt.":"All hearts lost. A parcel went into the wrong bay.")+"<br>Sorted <b>"+game.sorted+"</b> parcels · stage <b>"+game.level+"</b> · best streak <b>×"+game.bestStreak+"</b><br>Score <b>"+(window.elfArcadeDisplayPoints?.(rankedScore??game.score)??(rankedScore??game.score)).toLocaleString("en-GB")+"</b>","EVENT COMPLETE","");
   ui.primary.hidden=true;ui.secondary.hidden=true;ui.sound.hidden=true;ui.stats.hidden=true;
 }else if(kind==="cleared"){
   ui.kicker.textContent=game.level===MAX_SHIFT?"ALL TWELVE SHIFTS COMPLETE":"SHIFT COMPLETE";
   set(game.level===MAX_SHIFT?"DISPATCH <em>COMPLETE!</em>":"VERY <em>ELF-ICIENT!</em>","Sorted <b>"+game.sorted+"</b> parcels · best streak <b>×"+game.bestStreak+"</b><br>Shift score <b>"+game.score.toLocaleString("en-GB")+"</b>",game.level===MAX_SHIFT?"PLAY FROM SHIFT 01":"NEXT SHIFT "+String(game.level+1).padStart(2,"0"),"REPLAY THIS SHIFT");
 }else if(kind==="failed"){
   ui.kicker.textContent="WORKSHOP EMERGENCY";
   set("THE BELT <em>WON!</em>","You sorted <b>"+game.sorted+" / "+game.rule.quota+"</b> parcels this shift.<br>Don't let the workshop fall behind!","RETRY SHIFT "+String(game.level).padStart(2,"0"),"BACK TO TITLE");
 }else if(kind==="help"){
   ui.kicker.textContent="HOW TO PLAY";
   ui.stats.hidden=true;ui.sound.hidden=true;ui.secondary.hidden=true;
   set("SORT <em>FAST!</em>",eventMode?"Drag each parcel into its matching bin.<br><b>Match the TYPE, not the colour.</b><br>Ordinary parcels go in PARCELS, except golden priority parcels (EXPRESS).<br>Coal → COAL · glass → FRAGILE · wide purple box → LARGE · return arrow → RETURNS.<br><br>All six bins are ready. The belt speeds up every 10 seconds. New types appear as you progress.<br>"+(endurance()?"Three missed/wrong parcels end the game.":"Two minutes or three missed/wrong parcels ends the event."):"Drag each parcel into the correct bin. Ordinary gifts of any colour go in PRESENTS, coal in COAL and glowing gold gifts in EXPRESS. Three mistakes end your shift.","GOT IT","");
 }
 ui.sound.textContent=save.sound?"♪ SOUND ON":"♪ SOUND OFF";ui.sound.setAttribute("aria-pressed",String(save.sound));
 ui.pause.textContent="Ⅱ";uiUpdate();
}
function start(level){
 if(!challenge||finishSent||checkpoint.busy||checkpoint.failed)return;runStarted=true;tick=0;accumulator=0;actions=[];controls="";pending=[];rankedScore=null;heldAt=-1;lastMistake="";warningUntil=0;if(endurance())game=new window.SortingShiftEnduranceEngine.SortingShift(Math.random,{event:true,seed:challenge.seed});game.seed=challenge.seed;game.start(1);layoutBins();particles=[];floaters=[];glow=0;impact=0;drag=null;
 screen="game";ui.overlay.hidden=true;ui.pause.textContent="Ⅱ";last=performance.now();uiUpdate();showToast("SHIFT "+String(game.level).padStart(2,"0")+" · GO!","#fff2c1");
 sound("clear");checkpoint.publish(true);
}
function stop(){
 if(drag){record("release",drag.id);game.release(drag.id);}drag=null;game.pause();menu("pause");checkpoint.publish(true);
}
function addParticles(x,y,col,n=12){
 for(let i=0;i<n;i++){
   const a=Math.random()*Math.PI*2,vel=35+Math.random()*95;
   particles.push({x,y,vx:Math.cos(a)*vel,vy:Math.sin(a)*vel-35,age:0,life:.4+Math.random()*.4,s:2+Math.random()*3,col});
 }
}
function floatText(s,x,y,col){floaters.push({s,x,y,col,age:0,life:1});}
function handle(events){
 for(const ev of events){
   if(ev.type==="correct"){
     const b=binList.find(x=>x.id===ev.itemType);
     const cx=b.x+b.w/2;
     addParticles(cx,eventMode?b.y+43:390,b.color,14);floatText(window.elfArcadePointsActive?.()?"SORTED":"+"+ev.points,cx,eventMode?b.y+5:344,b.color);
     sound(ev.itemType==="express"?"gold":"good");
     if(ev.streak>2&&ev.streak%5===0)showToast(ev.streak+"× COMBO!","#ffe28a");
     glow=.4;
   }else if(ev.type==="stage"){
     layoutBins();showToast([3,5,7].includes(ev.level)?"NEW PARCEL TYPE!":"BELT FASTER!","#ffe28a");sound("gold");
   }else if(ev.type==="wrong"||ev.type==="miss"){
     impact=.6;addParticles(ev.type==="miss"?329:180,285,"#ff7868",16);
     lastMistake=ev.type;
      showToast(eventMode?(ev.type==="wrong"?"WRONG BAY":"PARCEL MISSED"):(ev.type==="wrong"?"WRONG BIN! −1 CHANCE":"MISSED! −1 CHANCE"),"#ffa397",eventMode);
     sound("bad");
   }else if(ev.type==="cleared"){
     if(!eventMode){save.best=Math.max(save.best,game.score);save.unlocked=Math.max(save.unlocked,Math.min(MAX_SHIFT,game.level+1));persist();}
     sound("clear");warningUntil=0;showToast("SHIFT COMPLETE!","#ffe59a");menu("cleared");
     finishEvent();

   }else if(ev.type==="failed"){
     if(!eventMode){save.best=Math.max(save.best,game.score);persist();}sound("bad");menu("failed");
     finishEvent();

   }
 }
 uiUpdate();
}
ui.primary.addEventListener("click",()=>{
 if(screen==="home")start(eventMode?1:save.unlocked);
 else if(screen==="pause"){game.resume();screen="game";ui.overlay.hidden=true;last=performance.now();}
 else if(screen==="cleared")start(game.level===MAX_SHIFT?1:game.level+1);
 else if(screen==="failed")start(game.level);
 else if(screen==="help")menu(helpFrom);
});
ui.secondary.addEventListener("click",()=>{
 if(!eventMode&&screen==="home"&&save.unlocked>1)start(1);
 else if(screen==="home"||screen==="pause"){helpFrom=screen;menu("help");}
 else if(screen==="cleared")start(game.level);
 else if(screen==="failed")menu("home");
});
ui.sound.addEventListener("click",()=>{save.sound=!(window.ElfArcadeSound?.enabled('sfx')??save.sound);window.ElfArcadeSound?.set('sfx',save.sound);persist();ui.sound.textContent=save.sound?"♪ SOUND ON":"♪ SOUND OFF";ui.sound.setAttribute("aria-pressed",String(save.sound));if(save.sound)sound("good");});
ui.pause.addEventListener("click",()=>{
 if(screen==="game")stop();
 else if(screen==="pause"){game.resume();screen="game";ui.overlay.hidden=true;last=performance.now();}
});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"||e.key.toLowerCase()==="p"){
   if(screen==="game")stop();
   else if(screen==="pause"){game.resume();screen="game";ui.overlay.hidden=true;last=performance.now();}
 }
});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&screen==="game")stop();});
function worldPoint(e){
 const b=canvas.getBoundingClientRect();
 return {x:(e.clientX-b.left)*(W/b.width),y:(e.clientY-b.top)*(H/b.height)};
}
// Match the visible crates, not only the centre of a parcel grabbed off-centre.
function binAt(x,y){
 // The clickable area follows the complete visible crate, including its opening
 // and base. Accept releases on the down arrow just above the rim as well.
 if(eventMode)return binList.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y-4&&y<=b.y+b.h)||null;
 if(y<339||y>481)return null;
 return binList.find(b=>x>=b.x-2&&x<=b.x+b.w+2)||null;
}
function beginDrag(e,kind="pointer"){
 if(checkpoint.busy||checkpoint.failed||screen!=="game")return false;
 if(drag?.kind==="restored"){
  const p=worldPoint(e);if(Math.hypot(p.x-drag.x,p.y-drag.y)>44)return false;
  drag.kind=kind==="mouse"||e.pointerType==="mouse"?"mouse":"touch";drag.pointer=kind==="pointer"?e.pointerId:null;drag.dx=p.x-drag.x;drag.dy=p.y-drag.y;
  if(kind==="pointer")try{canvas.setPointerCapture?.(e.pointerId);}catch(_){}return true;
 }
 if(drag||endurance()&&pending.length)return false;
 if(e.pointerType==="mouse"&&e.button!==0)return false;
 if(kind==="mouse"&&e.button!==0)return false;
 const p=worldPoint(e);
 let best=null,distance=44;
 for(const item of game.items){
  const d=Math.hypot(p.x-item.x,p.y-item.y);
  if(d<distance){distance=d;best=item;}
 }
 if(!best||!game.hold(best.id))return false;record("hold",best.id);heldAt=tick;
 drag={
  id:best.id,pointer:kind==="pointer"?e.pointerId:null,
  kind:kind==="mouse"||e.pointerType==="mouse"?"mouse":"touch",
  x:eventMode?best.x:p.x,y:eventMode?best.y:p.y,pointerX:p.x,pointerY:p.y,
  dx:p.x-best.x,dy:p.y-best.y
 };
 // A desktop browser can abandon pointer capture during a mouse drag.
 // Keep the drag state until mouseup/pointerup instead of resetting it.
 if(kind==="pointer"){
  try{canvas.setPointerCapture?.(e.pointerId);}catch(_){}
 }
 // On desktop, allow native mouse compatibility events to fire; the
 // mouseup fallback cannot help if pointerdown suppresses those events.
 if(kind!=="pointer"||e.pointerType!=="mouse")e.preventDefault();
 checkpoint.publish(true);return true;
}
function moveDrag(e,mouseFallback=false){
 if(!drag)return;
 if(mouseFallback){if(drag.kind!=="mouse")return;}
 else if(drag.pointer!==e.pointerId)return;
 const p=worldPoint(e);
 drag.pointerX=p.x;drag.pointerY=p.y;
 drag.x=Math.max(8,Math.min(W-8,p.x-drag.dx));
 drag.y=Math.max(10,Math.min(H-8,p.y-drag.dy));
 if(drag.kind!=="mouse")e.preventDefault();checkpoint.publish();
}
function drop(e,cancelled=false,mouseFallback=false){
 if(!drag)return;
 if(mouseFallback){if(drag.kind!=="mouse")return;}
 else if(drag.pointer!==e.pointerId)return;
 const d=drag;drag=null;
 const p=worldPoint(e);
 // Desktop release position takes precedence over the off-centre item.
 // Retain the item's centre as a fallback for touch and mouse grabs.
 // In managed events only the actual release can determine the drop; a stale
 // move event must never sort into a crate the player has moved away from.
 const b=!cancelled&&(binAt(p.x,p.y)||binAt(p.x-d.dx,p.y-d.dy)
   ||(!eventMode&&(binAt(d.pointerX,d.pointerY)||binAt(d.x,d.y))));
 if(d.pointer!==null){
  try{if(canvas.hasPointerCapture?.(d.pointer))canvas.releasePointerCapture(d.pointer);}catch(_){}
 }
 if(b&&tick>heldAt){record("sort",d.id,b.id);game.sort(d.id,b.id);if(endurance()&&game.status!=="playing")flush();handle(game.consume());}
 else {record("release",d.id);game.release(d.id);}
 e.preventDefault();checkpoint.publish(true);
}
canvas.addEventListener("pointerdown",e=>beginDrag(e));
window.addEventListener("pointermove",e=>moveDrag(e));
window.addEventListener("pointerup",e=>drop(e));
window.addEventListener("pointercancel",e=>{if(drag?.kind!=="mouse")drop(e,true);});
// Mouse compatibility events cover desktop browsers that cancel or fail to
// deliver their pointerup when capture changes between canvas and window.
canvas.addEventListener("mousedown",e=>{if(!drag)beginDrag(e,"mouse");});
window.addEventListener("mousemove",e=>moveDrag(e,true));
window.addEventListener("mouseup",e=>{if(e.button===0)drop(e,false,true);});
// Losing pointer capture does not mean a mouse was released over no bin.
canvas.addEventListener("lostpointercapture",e=>{if(drag?.kind==="touch"&&drag.pointer===e.pointerId)drop(e,true);});
window.addEventListener("blur",()=>{
 if(!drag)return;
 record("release",drag.id);game.release(drag.id);drag=null;checkpoint.publish(true);
});
function drawWheel(g,x,y,r,angle){
 circle(g,x,y,r+4,"#243741");circle(g,x,y,r,"#acb5a9");circle(g,x,y,r-4,"#586d73");
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5+angle;line(g,x+Math.cos(a)*4,y+Math.sin(a)*4,x+Math.cos(a)*(r-4),y+Math.sin(a)*(r-4),"#d3c8a9",3);}
 circle(g,x,y,5,"#344752");circle(g,x,y,2,"#ffd48b");
}
function drawBelt(g,time){
 // Stand legs and shadows sit behind the sorting belt.
 rect(g,21,303,25,61,"#273b44");rect(g,25,309,7,51,"#7c9490");rect(g,318,303,23,61,"#273b44");rect(g,322,309,7,51,"#7c9490");
 rect(g,8,223,344,82,"#0e2733");rect(g,12,228,336,73,"#536975");
 rect(g,16,236,328,54,"#142f3a");
 const shift=(time*game.rule?.speed||time*70)%24;
 for(let x=-25+shift;x<370;x+=24){
   rect(g,x,241,13,47,"#4b6268");rect(g,x+3,243,3,44,"#607c80");rect(g,x+17,243,2,44,"#1e3e46");
 }
 rect(g,17,238,326,3,"#a8aaa0");rect(g,17,288,326,5,"#263e49");
 rect(g,10,224,340,9,"#203d45");rect(g,12,225,336,3,"#a9b9a5");
 for(let x=17;x<344;x+=31){rect(g,x,228,4,3,"#edce87");rect(g,x+1,229,1,1,"#253942");}
 // Repeating roller detail below the moving fabric.
 rect(g,15,294,328,23,"#273c49");
 for(let x=24;x<340;x+=29)drawWheel(g,x,306,9,time*2);
 rect(g,8,316,344,7,"#b48354");rect(g,8,322,344,4,"#493a35");
 rect(g,14,326,330,4,"#bda472");
 // Conveyor at right exits into a red warning chute.
 rect(g,335,231,14,69,"#8b4b43");rect(g,339,237,7,49,"#e28765");
 for(let j=0;j<5;j++)rect(g,337,242+j*10,11,4,j%2?"#e6c268":"#402e34");
 rect(g,336,286,14,9,"#30464b");
 // Direction emblem
 rect(g,46,217,75,15,"#3e706d");rect(g,50,219,68,10,"#183c41");
 text(g,"CONVEYOR →",84,224,11,"#ffd68f");
}
function gift(g,x,y,idx,size=49){
 const image=giftImages[((idx%6)+6)%6];
 if(image.complete&&image.naturalWidth){g.drawImage(image,Math.round(x-size/2),Math.round(y-size/2),size,size);return;}
 const c=["#d2524e","#3c8dbb","#43a37c","#dc9e48","#e7c86a","#5aafce"][idx%6];
 rect(g,x-size*.42,y-size*.33,size*.84,size*.77,"#102c38");
 rect(g,x-size*.37,y-size*.28,size*.74,size*.68,c);
 rect(g,x-size*.06,y-size*.28,size*.12,size*.68,"#fff1bc");
 rect(g,x-size*.37,y-size*.03,size*.74,size*.1,"#fff1bc");
 rect(g,x-size*.13,y-size*.43,size*.11,size*.17,"#ffe8a7");
 rect(g,x+size*.06,y-size*.43,size*.11,size*.17,"#ffe8a7");
}
// Express is recognised by its warm moving radiance, not an added label or badge.
function drawExpressPresent(g,x,y,size,clock){
 const pulse=(Math.sin(clock*5.3)+1)*.5;
 const radius=size*.77+pulse*size*.10;
 g.save();g.translate(Math.round(x),Math.round(y));
 const halo=g.createRadialGradient(0,0,size*.12,0,0,radius);
 halo.addColorStop(0,"rgba(255,253,218,0.55)");
 halo.addColorStop(.48,"rgba(255,215,102,0.30)");
 halo.addColorStop(1,"rgba(255,188,56,0)");
 g.fillStyle=halo;g.fillRect(-radius,-radius,radius*2,radius*2);
 g.shadowColor="#ffd45c";g.shadowBlur=9+pulse*10;
 gift(g,0,0,4,size);
 g.shadowBlur=0;
 // A handful of detached pinprick highlights accent the glow without a star sticker.
 for(let i=0;i<4;i++){
   const a=clock*.85+i*Math.PI/2;
   const d=size*(.60+.055*Math.sin(clock*3+i));
   const sx=Math.cos(a)*d,sy=Math.sin(a)*d;
   const r=i%2?2:3;
   rect(g,sx-r/2,sy-r/2,r,r,i%2?"#ffe096":"#fffbe3");
 }
 g.restore();
}
function drawItem(g,item,x,y,lift=false){
 if(eventMode){g.save();g.fillStyle="#071a276e";g.beginPath();g.ellipse(x,y+20,20,5,0,0,Math.PI*2);g.fill();drawModernParcel(g,item.type,x,y,lift?61:52,item.variant||0);g.restore();return;}
 const scale=lift?1.18:1;
 if(!lift){rect(g,x-18,y+19,37,5,"#071a276e");}
 else{circle(g,x+2,y+36,20,"#061a2455");}
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);
 if(item.type==="coal")g.drawImage(coal,-25,-25,50,50);
 else if(item.type==="express")drawExpressPresent(g,0,0,49,phase);
 else gift(g,0,0,item.variant,49);
 g.restore();
}
function drawBins(g,time){
 if(eventMode){drawModernBins(g,time);return;}
 const active=true;
 const hovered=drag&&(binAt(drag.pointerX,drag.pointerY)||binAt(drag.x,drag.y));
 for(const b of binList){
   const locked=b.id==="express"&&!active,selected=hovered?.id===b.id;
   const x=b.x,w=b.w;
   // Feet/shadow and reinforced wooden side pieces.
   rect(g,x+8,465,w-10,10,"#2e292d");rect(g,x+16,474,12,5,"#302d30");rect(g,x+w-28,474,12,5,"#302d30");
   rect(g,x+2,361,w-4,106,"#392f2f");
   rect(g,x+6,369,w-12,91,"#865942");
   rect(g,x+10,373,w-20,82,locked?"#745e52":"#b27b51");
   for(let k=0;k<3;k++){rect(g,x+12,382+k*24,w-24,2,"#81543f");rect(g,x+13,386+k*24,w-26,1,"#ca956b");}
   // Opening has real depth; a travelling item can disappear into it.
   rect(g,x+8,358,w-16,32,"#171e2c");rect(g,x+11,363,w-22,22,"#302f31");
   rect(g,x+4,354,w-8,10,locked?"#85817b":b.color);
   rect(g,x+6,355,w-12,3,"#ffe9bbaa");
   rect(g,x+3,359,9,100,"#593f36");rect(g,x+w-12,359,9,100,"#5a4037");
   rect(g,x+5,362,3,93,"#dba676");rect(g,x+w-10,362,3,93,"#be8760");
   // Painted identity plaque.
   rect(g,x+15,392,w-30,53,locked?"#53504d":b.dark);
   rect(g,x+18,395,w-36,46,locked?"#797b70":b.color);
   rect(g,x+21,398,w-42,41,locked?"#555d5c":b.dark);
   if(!locked){
     if(b.id==="gift")gift(g,x+w/2,412,0,34);
     if(b.id==="coal")g.drawImage(coal,x+w/2-21,391,42,39);
     if(b.id==="express")drawExpressPresent(g,x+w/2,412,34,time);
   }else{text(g,"III",x+w/2,408,25,"#d5c19c");}
   rect(g,x+14,442,w-28,20,locked?"#5f5c52":b.color);
   text(g,locked?"EXPRESS":b.text,x+w/2,452,b.id==="express"?15:16,locked?"#d6c5a5":"#132f36");
   for(const bx of [x+12,x+w-16])for(const by of [373,454])rect(g,bx,by,3,3,"#e9c588");
   if(selected&&!locked){
     g.strokeStyle="#fff0ab";g.lineWidth=4;g.strokeRect(x+3,354,w-6,111);
     rect(g,x+9,355,w-18,5,"#fff5cb");
   }
   if(locked){g.fillStyle="#081b2688";g.fillRect(x+4,362,w-8,101);}
 }
 // Item destination arrow guidance in normal gameplay, one per bin.
 for(const b of binList){
   if(!drag)continue;
   text(g,"↓",b.x+b.w/2,345,19,hovered?.id===b.id?"#ffe795":"#b8d9ca");
 }
}
let demoGuideParcels=null;
function drawScene(time){
 ctx.drawImage(scene,0,0,W,H);
 // Workshop lamps are glass with a moving amber halo.
 for(const x of [134,269]){
   circle(ctx,x,35,15,"#ffe4a00f");rect(ctx,x-3,18,7,9,"#293940");rect(ctx,x-9,28,18,9,"#c69f66");
   rect(ctx,x-6,37,12,3,"#fff2b4");rect(ctx,x-4,40,8,2,"#ffcf75");
 }
 // Utility strip lights stay fixed on the factory wall.
 // Steam from left-side pipes.
 for(let i=0;i<4;i++){
   const t=(time*.23+i*.27)%1;
   circle(ctx,318+Math.sin(i*4+t*4)*7,130-t*25,3+t*2,"#c9dbce"+(t>.65?"33":"66"));
 }
 if(eventMode){rounded(ctx,5,218,350,110,13,gradient(ctx,0,218,0,328,[[0,"#d5b37c"],[.15,"#596f75"],[.65,"#263a45"],[1,"#c39961"]]),"#f3cd8e");rounded(ctx,12,235,336,59,8,"#102b36");ctx.save();ctx.beginPath();ctx.roundRect(12,235,336,59,8);ctx.clip();for(let x=-24+(time*(game.rule?.speed||128))%24;x<370;x+=24){rounded(ctx,x,238,19,52,3,gradient(ctx,x,238,x,290,[[0,"#89a4a9"],[.45,"#4b6670"],[1,"#263e49"]]));}ctx.restore();for(let x=22;x<350;x+=31)circle(ctx,x,309,7,"#a6b9b4");rounded(ctx,337,232,13,65,4,"#bc4c46");}else drawBelt(ctx,time);
 let items=demoGuideParcels||game.items;
 if(screen==="home"){
   items=[{x:48+(time*50)%415-40,y:261,type:"gift",variant:0,phase:0},{x:130+(time*50)%415-40,y:261,type:"coal",variant:0,phase:2},{x:240+(time*50)%415-40,y:261,type:"express",variant:2,phase:3}];
 }
 for(const item of items){
   if(item.held)continue;
   drawItem(ctx,item,item.x,item.y+Math.sin(time*5+item.phase)*1.2,false);
 }
 // The front lip draws after parcels, making objects appear to sit on the belt.
 if(drag&&!game.items.some(i=>i.id===drag.id))drag=null;
 if(!eventMode){rect(ctx,13,285,320,4,"#233c48");rect(ctx,14,289,319,3,"#a3b7ae");
 for(let x=30;x<330;x+=37){rect(ctx,x,290,5,2,"#d2c69c");}}
 drawBins(ctx,time);
 if(drag){
   drawItem(ctx,{type:game.items.find(i=>i.id===drag.id)?.type||"gift",variant:game.items.find(i=>i.id===drag.id)?.variant||0},drag.x,drag.y,true);
 }
 // Ambient shining gear gauge / warning on the hopper.
 rect(ctx,309,213,34,12,"#2d4b4b");
 rect(ctx,311,215,30,8,game.status==="playing"&&game.timeLeft<10?"#d06253":"#437c66");
 text(ctx,"ON",326,220,9,"#fff1d2");
 if(glow>0){ctx.fillStyle="#f5d777"+Math.round(Math.min(1,glow)*20).toString(16).padStart(2,"0");ctx.fillRect(0,210,W,130);}
 if(impact>0){ctx.fillStyle="#df4e48"+Math.round(Math.min(1,impact)*50).toString(16).padStart(2,"0");ctx.fillRect(0,0,W,H);}
 for(const p of particles){ctx.globalAlpha=Math.min(1,Math.max(0,1-p.age/p.life));rect(ctx,p.x,p.y,p.s,p.s,p.col);}
 ctx.globalAlpha=1;
 for(const f of floaters){
   ctx.globalAlpha=Math.min(1,Math.max(0,1-f.age/f.life));
   ctx.save();ctx.fillStyle=f.col;ctx.textAlign="center";ctx.textBaseline="middle";ctx.font='400 13px "Elfington Pixel",monospace';ctx.fillText(f.s,f.x,f.y-f.age*30);ctx.restore();ctx.globalAlpha=1;
 }
}
function stepRankedTick(){if(endurance())flush();else tick++;const events=game.step(1/60);if(events.length)handle(events);if(endurance()&&tick===MAX_RANKED_TICKS&&game.status==="playing"){rankedScore=game.score;parent.postMessage({type:"elf-arcade-ranked-prefix",game:"santas-sorting-shift",trace:trace()},"*");}}
const checkpoint=ElfArcadeReplayCheckpoint.create('santas-sorting-shift',()=>{
 if(!runStarted||!endurance()||!['game','pause','help'].includes(screen)||game.status==='ready'||game.status==='failed'||rankedScore!==null||tick>MAX_RANKED_TICKS)return null;
 return {version:1,seed:challenge.seed,trace:trace(),pending:[...pending],drag:drag?{x:drag.x,y:drag.y}:null};
},async cp=>{
 ui.primary.disabled=true;
 if(!ElfArcadeReplayCheckpoint.valid(cp,challenge.seed,MAX_RANKED_TICKS,n=>n*2)||!Array.isArray(cp.pending)||cp.pending.length>2||cp.pending.some(n=>!Number.isInteger(n)||n<1||n>63))throw Error('Invalid Sorting Shift checkpoint');
 runStarted=true;game=new window.SortingShiftEnduranceEngine.SortingShift(Math.random,{event:true,seed:challenge.seed});game.start(1);
 let held=null;heldAt=-1;
 function applyOp(op,t){
  if(!op)return;if(game.status!=='playing')throw Error('Action after terminal shift');
  if(op>=8){const item=game.items[op-8];if(held!==null||!item||item.x<-44||item.x>378||!game.hold(item.id))throw Error('Invalid held parcel');held=item.id;heldAt=t;}
  else{if(held===null)throw Error('Parcel not held');if(op===1)game.release(held);else{if(t-heldAt<1)throw Error('Parcel must be carried');const r=game.sort(held,ENDURANCE_BINS[op-2]);if(r.type==='ignored')throw Error('Invalid bin');game.consume();}held=null;}
 }
 const {ticks,controls:packed}=cp.trace;
 for(let t=0;t<ticks;t++){
  if(game.status!=='playing')throw Error('Trace continues after finish');
  const a=CONTROL_ALPHABET.indexOf(packed[t*2]),b=CONTROL_ALPHABET.indexOf(packed[t*2+1]);if(!a&&b)throw Error('Invalid controls');
  applyOp(a,t);applyOp(b,t);if(game.status==='playing')game.step(1/60);
  if(t%1000===999)await ElfArcadeReplayCheckpoint.yieldFrame();
 }
 tick=ticks;controls=packed;pending=[...cp.pending];
 for(const op of pending)applyOp(op,tick);
 drag=null;
 if(held!==null){const item=game.items.find(i=>i.id===held);const x=Number.isFinite(cp.drag?.x)?Math.max(8,Math.min(W-8,cp.drag.x)):item.x,y=Number.isFinite(cp.drag?.y)?Math.max(10,Math.min(H-8,cp.drag.y)):item.y;drag={id:held,x,y,pointerX:x,pointerY:y,dx:0,dy:0,kind:'restored',pointer:null};}
 layoutBins();particles=[];floaters=[];glow=impact=0;accumulator=0;last=performance.now();
 if(game.status==='playing'){game.pause();menu('pause');ui.primary.disabled=false;if(tick===MAX_RANKED_TICKS){rankedScore=game.score;parent.postMessage({type:'elf-arcade-ranked-prefix',game:'santas-sorting-shift',trace:trace()},'*');}}
 else{if(pending.length)throw Error('Unflushed terminal input');menu('failed');finishEvent();}
});
function animate(now){
 if(checkpoint.busy||checkpoint.failed){last=now;requestAnimationFrame(animate);return;}

 window.ElfArcadeSound?.musicUpdate({active:screen==='game'&&game.status==='playing',threat:Math.min(1,Math.max(0,((game.level||1)-1)/14+(3-(game.lives??3))*.18))});
 const dt=Math.min(.05,Math.max(0,(now-(last||now))/1000));last=now;phase+=dt;
 if(screen==="game"){
   accumulator+=dt;while(accumulator+1e-9>=1/60&&game.status==='playing'&&(endurance()||tick<7200)){accumulator-=1/60;stepRankedTick();}
 }
 for(const p of particles){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=175*dt;}
 particles=particles.filter(p=>p.age<p.life);
 for(const f of floaters)f.age+=dt;floaters=floaters.filter(f=>f.age<f.life);
 glow=Math.max(0,glow-dt*2.2);impact=Math.max(0,impact-dt*2.4);
 if(screen==="game"){uiUpdate();checkpoint.publish();}
 drawScene(phase);
 requestAnimationFrame(animate);
}
game.start(1);layoutBins();menu("home");document.getElementById("primaryButton").disabled=true;requestAnimationFrame(animate);
window.ElfArcadeSound?.subscribe(prefs=>{save.sound=prefs.sfx;ui.sound.textContent=save.sound?"♪ SOUND ON":"♪ SOUND OFF";ui.sound.setAttribute("aria-pressed",String(save.sound));});
(window.ElfArcadeReady?.signal({type:'elf-arcade-ready'})||parent.postMessage({type:'elf-arcade-ready'},'*'));

/* Parent-owned controls guide: freeze active simulation without resetting run. */
let eaHelpOwned=false;window.elfArcadeActionAudioEnabled=()=>!!((window.ElfArcadeSound?.enabled('sfx')??save.sound)&&screen==='game');
window.elfArcadeHelpPause=(on)=>{if(on){if(eaHelpOwned)return true;eaHelpOwned=(screen==="game");if(eaHelpOwned){stop();accumulator=0;}return true;}if(eaHelpOwned){eaHelpOwned=false;game.resume();screen='game';ui.overlay.hidden=true;last=performance.now();accumulator=0;}return true;};
})();