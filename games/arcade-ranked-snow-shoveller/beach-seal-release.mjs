// Visual-only wildlife release. The authoritative engine still determines
// exactly when a volunteer and seal arrive at the depot; no points or inputs
// originate here. The route's land cells must actually be clear.
const HZ=20;
const ids=['Pip','Noel','Holly','Merry','Jingle'];
export function sealRoute(F,h){
 const dir=Math.hypot(h.dx,h.dy)||1;
 const start={x:h.x+.43*h.dx/dir,y:h.y+.25*Math.abs(h.dy/dir)+.22};
 // The care entrance is just to the right of the depot. The clean walkway
 // runs outside the pen, not through a fence or pump.
 return [start,{x:F.x+1.22,y:F.y+.53},{x:F.x+1.22,y:3.08},{x:F.x+1.22,y:2.19}];
}
export function routeIsClear(points,tileClear){
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)*12);
  for(let j=0;j<=n;j++){const x=a.x+(b.x-a.x)*j/n,y=a.y+(b.y-a.y)*j/n;if(y>=3&&!tileClear(Math.floor(x),Math.floor(y)))return false;}
 }
 return true;
}
export function releasePose(id,tick,F,record){
 const i=Math.max(0,ids.indexOf(id));
 if(record&&record.launch==null){return {...record.points[0],state:'care',phase:0,flip:false};}
 const age=record?Math.max(0,tick-record.launch)/HZ:20+i;
 if(record&&age<.32)return {...record.points[0],state:'care',phase:0,flip:false};
 if(record){
  const dist=Math.max(0,(age-.32)*3.3);let remaining=dist;
  for(let j=1;j<record.points.length;j++){const a=record.points[j-1],b=record.points[j],len=Math.hypot(b.x-a.x,b.y-a.y);if(remaining<len){const f=remaining/len;return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,state:j===1?'shuffle':'crawl',phase:Math.floor(remaining*6)%4,flip:false};}remaining-=len;}
 }
 // Start from the exact point where the crawl ended. Distinct seal IDs fan
 // out in the calm shallows without ever leaving the sea tiles.
 const length=record?.points.reduce((s,p,j)=>j?s+Math.hypot(p.x-record.points[j-1].x,p.y-record.points[j-1].y):0,0)||0;
 const t=record?Math.max(0,age-.32-length/3.3):age;
 const x0=F.x+1.22,y0=2.19,fade=1-Math.exp(-t*.78);
 const center=x0+(i-1.5)*1.50*fade,omega=1.0+i*.12;
 return {x:center+Math.sin(t*omega)*.30*fade,y:y0-(.45+(i%2)*.22)*fade+Math.sin(t*1.5)*.14*fade,state:'swim',phase:Math.floor(t*7)%4,flip:Math.cos(t*omega)<0};
}
