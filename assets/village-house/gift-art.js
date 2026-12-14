/* Shared approved Santa’s Sorting Shift parcel artwork; separate lid for gift reveal. */
(()=>{
function giftCanvas(variant=0,part='whole'){
 const c=document.createElement("canvas");c.width=c.height=224;
 const g=c.getContext("2d");g.translate(112,112);g.scale(2,2);g.lineJoin="round";g.lineCap="round";
 const p=(d,f,s,w=1.5)=>{const a=new Path2D(d);if(f){g.fillStyle=f;g.fill(a);}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke(a);}};
 const r=(x,y,w,h,f,s,rad=1.5)=>{g.beginPath();g.roundRect(x,y,w,h,rad);g.fillStyle=f;g.fill();if(s){g.strokeStyle=s;g.lineWidth=1.4;g.stroke();}};
 const grad=(a,b,c,d,stops)=>{const q=g.createLinearGradient(a,b,c,d);stops.forEach(([n,col])=>q.addColorStop(n,col));return q;};
 const ribbon=grad(-9,-30,9,30,[[0,"#e5a637"],[.4,"#fff1b3"],[.65,"#ffdb75"],[1,"#c48a2e"]]);
 const star="M0 -12L5.3 -.4 18 1 8.6 9.5 11 22 0 16 -11 22 -8.6 9.5 -18 1 -5.3 -.4Z";
 {
  // Gold is reserved for Express. Six festive variations, same wrapping and silhouette.
  const palettes=[["#f8716c","#a71c36","#962239","#ffaba0","#ee6265","#b73242","#8a2535"],["#7cb9fc","#26559a","#234b85","#b1d7ff","#5595df","#3765a4","#254c83"],["#76dd9b","#14774e","#1c6846","#b0f3bd","#42bd78","#28895a","#205e43"],["#ff9876","#b84432","#a13b2e","#ffc4a1","#e87852","#b34b35","#8a3e30"],["#f78c9f","#a52d67","#872a56","#ffc3d1","#e16b96","#a84073","#80294d"],["#7ed7d4","#237c85","#286c75","#b7f0e6","#48b8ba","#318d96","#24656d"]];
  const [hi,lo,side,top,lid,lidside,edge]=palettes[((variant%6)+6)%6];
  // The opened box has a real rear wall, interior and side wall, behind the rising gift.
  if(part==="rear"){
   p("M-29 -18L-20 -31H38L29 -18Z",grad(-20,-31,29,-18,[[0,top],[1,lo]]),edge);
   p("M-20 -31H38V-15H-20Z",grad(-20,-31,-20,-15,[[0,hi],[1,lo]]),edge);
   p("M-29 -18L-20 -31V-15L-29 -5Z",side,edge);
   p("M38 -31L29 -18V-5L38 -15Z",side,edge);
   p("M-29 -18L-20 -15H38L29 -5H-29Z",grad(0,-18,0,-5,[[0,"#38202c"],[1,lo]]),edge);
   p("M-20 -31H38L29 -18H-29Z",null,top,2);
   return c;
  }
  if(part!=="lid"){
  p("M29 -18L38 -25V23L29 30Z",side,edge);
  r(-29,-18,58,48,grad(-28,-18,29,30,[[0,hi],[1,lo]]),edge);
  for(const [x,y] of [[-22,-4],[-18,22],[20,-2],[23,23]])p("M"+x+" "+(y-3)+"v6m-3 -3h6",null,top,1.2);
  p("M-29 7H29L38 0V9L29 16H-29Z",ribbon);
  r(-6,-18,12,48,ribbon,null,0);
  }
  if(part!=="body"){
  p("M-33 -26L-24 -33H42L33 -26Z",top,edge);
  p("M33 -26L42 -33V-19L33 -12Z",lidside,edge);
  r(-33,-26,66,14,lid,edge);
  p("M-30 -23H30",null,top,1.5);
  p("M-6 -26L3 -33H15L6 -26V-12H-6Z",ribbon);
  p("M4 -30C-6 -45 -21 -48 -23 -39C-26 -31 -9 -27 4 -30Z",ribbon,"#ac7526");
  p("M4 -30C14 -47 30 -47 30 -38C30 -30 13 -27 4 -30Z",ribbon,"#ac7526");
  p("M-16 -39Q-5 -39 1 -32M10 -32Q19 -40 24 -38",null,"#fff0b6",2);
  r(-1,-35,11,9,ribbon,"#c28e36",3);

 }
 }
 return c;
}

window.ElfGiftArt=giftCanvas;
})();
