// SnapMan original square maze, independently implemented deterministic chase engine.
export const SIZE=15, DIRS=[[0,-1],[-1,0],[0,1],[1,0]], UP=0,LEFT=1,DOWN=2,RIGHT=3;
const opp=d=>(d+2)%4, key=(x,y)=>y*SIZE+x, sq=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
export const MODES={easy:{speed:4.3,hunter:.70,scatter:9,chase:15,power:10},normal:{speed:4.8,hunter:.80,scatter:7,chase:19,power:8},hard:{speed:5.2,hunter:.88,scatter:5,chase:25,power:6}};
export const COLORS=['#ed544d','#aa69d9','#09acc7','#ec9125'];
const homes=[{x:SIZE,y:-1},{x:-1,y:-1},{x:SIZE,y:SIZE},{x:-1,y:SIZE}];
export const CENTER=7;
export const PEN={x:6,y:6,w:3,h:3,gate:{x:7,y:6},entrance:{x:7,y:5}};
const spawn=[{x:7,y:5,d:RIGHT},{x:6,y:7,d:UP},{x:7,y:7,d:UP},{x:8,y:7,d:UP}];
// Rectilinear loops, selectively join neighboring junctions. Layout intentionally
// unlike the original Pac-Man level; no ghost house or copyrighted board.
const H=[
 '111011','101110','111101','101111','110111','111011','111111'
], V=[
 '1101111','1010101','1110111','1011101','1111011','1101111'
];
export function maze(level=1){
 const cells=new Uint8Array(SIZE*SIZE);
 for(let y=0;y<7;y++)for(let x=0;x<7;x++){cells[key(1+2*x,1+2*y)]=1;
   if(x<6&&H[y][x]==='1')cells[key(2+2*x,1+2*y)]=1;
   if(y<6&&V[y][x]==='1')cells[key(1+2*x,2+2*y)]=1;
 }
 cells[key(0,CENTER)]=cells[key(SIZE-1,CENTER)]=1;cells[key(1,CENTER-1)]=cells[key(SIZE-2,CENTER-1)]=1;
 // Four-board orientation variations preserve connectivity, using new rotations.
 for(let q=0;q<level%4;q++){const a=cells.slice();for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)cells[key(x,y)]=a[key(y,SIZE-1-x)];}
 if(Math.floor((level-1)/4)%2){const a=cells.slice();for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)cells[key(x,y)]=a[key(SIZE-1-x,y)];}
 // Preserve a complete loop around a central fenced wrangler station.
 for(let n=5;n<=9;n++){cells[key(n,5)]=cells[key(n,9)]=cells[key(5,n)]=cells[key(9,n)]=1;}
 for(let y=6;y<=8;y++)for(let x=6;x<=8;x++)cells[key(x,y)]=0;
 return cells;
}
export function nextTile(board,x,y,d){const [dx,dy]=DIRS[d];let nx=x+dx,ny=y+dy;if(nx<0&&board[key(SIZE-1,y)])nx=SIZE-1;if(nx>=SIZE&&board[key(0,y)])nx=0;if(ny<0&&board[key(x,SIZE-1)])ny=SIZE-1;if(ny>=SIZE&&board[key(x,0)])ny=0;return nx>=0&&nx<SIZE&&ny>=0&&ny<SIZE&&board[key(nx,ny)]?{x:nx,y:ny}:null;}
export function hunterTarget(i,p,red,h,mode){
 if(mode==='scatter')return homes[i];
 if(i===0)return {x:p.x,y:p.y};
 const [dx,dy]=DIRS[p.d];
 if(i===1)return {x:p.x+4*dx,y:p.y+4*dy};
 if(i===2)return {x:2*(p.x+2*dx)-red.x,y:2*(p.y+2*dy)-red.y};
 return sq(h,p)>=64?{x:p.x,y:p.y}:homes[i];
}
export function legalDirections(board,a){return DIRS.map((_,d)=>d).filter(d=>nextTile(board,a.x,a.y,d));}
export function chooseHunterDirection(board,a,target,random,frightened=false){
 const all=legalDirections(board,a), eligible=all.filter(d=>d!==opp(a.d));const dirs=eligible.length?eligible:all;
 if(!dirs.length)return a.d;if(frightened)return dirs[Math.floor(random()*dirs.length)];
 return dirs.reduce((best,d)=>sq(nextTile(board,a.x,a.y,d),target)<sq(nextTile(board,a.x,a.y,best),target)?d:best,dirs[0]);
}
export function makeGame(difficulty='normal',seed=2341){
 const s={difficulty,seed:seed>>>0,level:1,score:0,eaten:0,lives:3,t:0,mode:'scatter',phase:'ready',power:0,powerEpoch:0,combo:0,elapsed:0,events:[],board:null,fish:null,barrels:null,p:null,hunters:null};
 initial(s);return s;
}
function random(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
const actor=(x,y,d)=>({x,y,d,progress:0,desired:d});
function resetActors(s){
 s.p=actor(1,SIZE-4,RIGHT);if(!nextTile(s.board,s.p.x,s.p.y,s.p.d)){s.p.d=s.p.desired=legalDirections(s.board,s.p)[0];}s.hunters=spawn.map((a,i)=>({...actor(a.x,a.y,a.d),i,release:i*1.7,stun:0,state:i===0?'roaming':'home',doorX:a.x,doorY:a.y,exitT:0,entryT:0,capturedEpoch:-1}));
 s.elapsed=0;s.mode='scatter';s.power=0;s.combo=0;
}
function initial(s){
 s.board=maze(s.level);s.barrels=new Set([key(1,1),key(SIZE-2,1),key(1,SIZE-2),key(SIZE-2,SIZE-2)]);s.fish=new Set();
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)if(s.board[key(x,y)]&&!s.barrels.has(key(x,y))&&!(x===1&&y===SIZE-4))s.fish.add(key(x,y));
 resetActors(s);
}
export function start(s){if(s.phase==='ready')s.phase='playing';}
export function turn(s,d){if(d>=0&&d<=3)s.p.desired=d;}
export function nextLevel(s){if(s.phase!=='level')return;s.level++;initial(s);s.phase='playing';}
function advance(s,a,amount,choose,onTile){
 let remaining=amount, guard=0;
 while(remaining>0&&guard++<12){
  if(a.progress===0){a.d=choose();if(!nextTile(s.board,a.x,a.y,a.d))return;}
  const delta=Math.min(1-a.progress,remaining);a.progress+=delta;remaining-=delta;
  if(a.progress>=1-1e-8){const n=nextTile(s.board,a.x,a.y,a.d);if(!n){a.progress=0;return;}a.x=n.x;a.y=n.y;a.progress=0;onTile?.();if(s.phase!=='playing'||a.state==='home'||a.state==='entering')return;}
 }
}
export function pos(a){if(a.state==='entering'){const t=a.entryT;if(t<.65)return{x:CENTER,y:PEN.entrance.y+(a.doorY-PEN.entrance.y)*t/.65};return{x:CENTER+(a.doorX-CENTER)*(t-.65)/.35,y:a.doorY};}if(a.state==='leaving'){const t=a.exitT;if(t<.5)return {x:a.doorX+(CENTER-a.doorX)*t*2,y:a.doorY};return {x:CENTER,y:a.doorY+(PEN.entrance.y-a.doorY)*(t-.5)*2};}const [dx,dy]=DIRS[a.d];return {x:a.x+dx*a.progress,y:a.y+dy*a.progress};}
function pathToDoor(board,a){const target=key(PEN.entrance.x,PEN.entrance.y);const q=[{x:a.x,y:a.y,dir:-1}], seen=new Set([key(a.x,a.y)]);for(let n=0;n<q.length;n++){const v=q[n];if(key(v.x,v.y)===target)return v.dir===-1?a.d:v.dir;for(let d=0;d<4;d++){const next=nextTile(board,v.x,v.y,d);if(next&&!seen.has(key(next.x,next.y))){seen.add(key(next.x,next.y));q.push({...next,dir:v.dir===-1?d:v.dir});}}}return a.d;}
function touch(a,b){const p=pos(a),q=pos(b);let dx=Math.abs(p.x-q.x),dy=Math.abs(p.y-q.y);if(a.y===CENTER&&b.y===CENTER)dx=Math.min(dx,SIZE-dx);if(a.x===CENTER&&b.x===CENTER)dy=Math.min(dy,SIZE-dy);return dx*dx+dy*dy<.48*.48;}
function bit(s){const k=key(s.p.x,s.p.y);if(s.fish.delete(k)){s.eaten++;s.score+=10;s.events.push('fish');}
 if(s.barrels.delete(k)){s.score+=40;s.power=Math.max(2,MODES[s.difficulty].power-(s.level-1)*.6);s.powerEpoch=(s.powerEpoch||0)+1;s.combo=0;s.events.push('power');}
 if(s.fish.size===0&&s.barrels.size===0){s.score+=200*s.level;s.phase='level';s.events.push('level');}
}
export function step(s,dt=1/60){
 if(s.phase!=='playing')return;s.events=[];const rule=MODES[s.difficulty];s.t+=dt;s.elapsed+=dt;
 s.power=Math.max(0,s.power-dt);
 const scatter=Math.max(2,rule.scatter-(s.level-1)*.55), chase=rule.chase+Math.min(s.level-1,9);
 s.mode=(s.elapsed%(scatter+chase))<scatter?'scatter':'chase';
 if(s.p.desired===opp(s.p.d)&&s.p.progress>0){const n=nextTile(s.board,s.p.x,s.p.y,s.p.d);if(n){s.p.x=n.x;s.p.y=n.y;s.p.progress=1-s.p.progress;s.p.d=s.p.desired;}}
 const pace=rule.speed*(1+Math.min(s.level-1,8)*.025);
 advance(s,s.p,dt*pace,()=>nextTile(s.board,s.p.x,s.p.y,s.p.desired)?s.p.desired:s.p.d,()=>bit(s));
 if(s.phase!=='playing')return;
 for(const h of s.hunters){
  if(h.state==='home'){h.release=Math.max(0,h.release-dt);if(h.release===0){h.state='leaving';h.exitT=0;h.d=h.doorX<CENTER?RIGHT:h.doorX>CENTER?LEFT:UP;}continue;}
  if(h.state==='leaving'){h.exitT=Math.min(1,h.exitT+dt*1.5);if(h.exitT>=.5)h.d=UP;if(h.exitT>=1){Object.assign(h,actor(PEN.entrance.x,PEN.entrance.y,UP),{state:'roaming',release:0});}continue;}
  if(h.state==='returning'){const arrive=()=>{if(h.x===PEN.entrance.x&&h.y===PEN.entrance.y&&h.progress===0){const spot=spawn[h.i];Object.assign(h,{state:'entering',entryT:0,doorX:h.i===0?CENTER:spot.x,doorY:h.i===0?CENTER+1:CENTER,d:DOWN});}};arrive();if(h.state==='returning')advance(s,h,dt*pace*1.45,()=>pathToDoor(s.board,h),arrive);continue;}
  if(h.state==='entering'){h.entryT=Math.min(1,h.entryT+dt*1.5);h.d=h.entryT<.65?DOWN:h.doorX<CENTER?LEFT:h.doorX>CENTER?RIGHT:DOWN;if(h.entryT>=1){Object.assign(h,actor(h.doorX,h.doorY,UP),{state:'home',release:.65,exitT:0});}continue;}
  if(h.stun>0){h.stun=Math.max(0,h.stun-dt);continue;}
  const vulnerable=s.power>0&&h.capturedEpoch!==s.powerEpoch;const ratio=Math.min(.99,rule.hunter+(s.level-1)*.025+(h.i===0&&s.fish.size<25?.08:0));
  advance(s,h,dt*pace*(vulnerable?.62:ratio),()=>chooseHunterDirection(s.board,h,hunterTarget(h.i,s.p,s.hunters[0],h,s.mode),()=>random(s),vulnerable),null);
  if(touch(s.p,h)){
   if(vulnerable){s.score+=100*Math.min(8,2**s.combo++);h.capturedEpoch=s.powerEpoch;h.state='returning';s.events.push('catch');}
   else{s.lives--;s.events.push('hit');if(!s.lives){s.phase='over';return;}resetActors(s);s.phase='ready';return;}
  }
 }
}
