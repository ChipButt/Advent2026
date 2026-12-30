/* Arrow Escape: deterministic fresh solvable boards. Client and verifier load identical source. */
(function(global){"use strict";
const VERSION="arrow-endurance-replay-v2",RULES="endurance-v2",MAX_MOVES=12000,ALPHABET="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const DIR=[[1,0],[0,1],[-1,0],[0,-1]],int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
function mix(x){x>>>=0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return(x^(x>>>15))>>>0}
function rng(seed){let x=seed>>>0;return n=>{x=(x+0x9e3779b9)>>>0;return mix(x)%n}}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){let j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function settings(stage){const row=[[7,12,12,5],[8,13,16,6],[8,14,20,6],[9,15,24,7],[9,16,26,7],[10,16,28,8],[10,17,30,8]][Math.min(stage,6)];return{cols:row[0],rows:row[1],target:row[2],maxLength:row[3],base:Math.min(30,10+stage*5)}}
const key=(x,y,cols)=>y*cols+x;
function dir(path){const a=path.points.at(-2),b=path.points.at(-1);return[b[0]-a[0],b[1]-a[1]]}
function blockerIds(board,path,paths=board.paths){const [dx,dy]=dir(path),[hx,hy]=path.points.at(-1),cells=new Map;for(const a of paths)if(a.id!==path.id)for(const[x,y]of a.points)cells.set(key(x,y,board.cols),a.id);const out=new Set;for(let x=hx+dx,y=hy+dy;x>=0&&x<board.cols&&y>=0&&y<board.rows;x+=dx,y+=dy){const id=cells.get(key(x,y,board.cols));if(id!==undefined)out.add(id)}return [...out]}
function buildCandidate(seed,stage,salt){const cfg=settings(stage),{cols,rows,target}=cfg,r=rng(mix(seed^Math.imul(stage+1,0x85ebca6b)^Math.imul(salt+1,0x9e3779b9))),occupied=new Int16Array(cols*rows).fill(-1),paths=[];
 const tries=Math.max(2400,target*155);
 for(let attempt=0;attempt<tries&&paths.length<target;attempt++){
  const d=r(4),[dx,dy]=DIR[d],hx=r(cols),hy=r(rows),head=key(hx,hy,cols);if(occupied[head]>=0)continue;
  const exit=new Set;let clear=true;for(let x=hx+dx,y=hy+dy;x>=0&&x<cols&&y>=0&&y<rows;x+=dx,y+=dy){const k=key(x,y,cols);if(occupied[k]>=0){clear=false;break}exit.add(k)}if(!clear)continue;
  let x=hx,y=hy,heading=(d+2)%4;const nodes=[[x,y]],seen=new Set([head]);const crowded=paths.length>=Math.floor(target*.65)||attempt>=tries*.56;const length=crowded?2+r(3):3+r(Math.min(5,cfg.maxLength)-2);
  for(let j=1;j<length;j++){let found=false;const opts=j===1?[heading]:shuffle([heading,(heading+1)%4,(heading+3)%4],r);for(const h of opts){const [vx,vy]=DIR[h],xx=x+vx,yy=y+vy,k=key(xx,yy,cols);if(xx<0||xx>=cols||yy<0||yy>=rows||occupied[k]>=0||seen.has(k)||exit.has(k))continue;x=xx;y=yy;heading=h;nodes.push([x,y]);seen.add(k);found=true;break}if(!found)break}
  if(nodes.length<(crowded?2:3))continue;
  // Prefer genuine blocking dependencies while leaving a legal reverse construction order.
  let blocks=0;for(const old of paths){const [vx,vy]=dir(old),[ox,oy]=old.points.at(-1);let blocked=false,candidate=false;for(let xx=ox+vx,yy=oy+vy;xx>=0&&xx<cols&&yy>=0&&yy<rows;xx+=vx,yy+=vy){const k=key(xx,yy,cols);if(occupied[k]>=0&&occupied[k]!==old.id){blocked=true;break}if(seen.has(k))candidate=true}if(candidate&&!blocked)blocks++}
  if(paths.length>1&&blocks===0&&attempt<tries*.65&&r(100)<Math.min(94,68+stage*5))continue;
  nodes.reverse();const id=paths.length;paths.push({id,points:nodes,color:r(5)});for(const [xx,yy] of nodes)occupied[key(xx,yy,cols)]=id;
 }
 if(paths.length!==target)return null;
 // Shuffle IDs and palette to hide reverse construction order.
 shuffle(paths,r);paths.forEach((p,i)=>p.id=i);return {cols,rows,paths};
}
function depthOf(board){const memo=new Map,visiting=new Set;function d(p){if(memo.has(p.id))return memo.get(p.id);if(visiting.has(p.id))return 999;visiting.add(p.id);const deps=blockerIds(board,p).map(id=>d(board.paths.find(q=>q.id===id)));visiting.delete(p.id);const n=1+(deps.length?Math.max(...deps):0);memo.set(p.id,n);return n;}return Math.max(...board.paths.map(d))}
function signature(board){return board.cols+"x"+board.rows+":"+board.paths.map(a=>a.points.map(p=>p.join(",")).join(";")).sort().join("|")}
function createBoard(seed,stage,seen=new Set){let best=null,bestScore=-Infinity;for(let salt=0;salt<20;salt++){const b=buildCandidate(seed,stage,salt);if(!b)continue;const sig=signature(b);if(seen.has(sig))continue;const free=b.paths.filter(p=>!blockerIds(b,p).length).length,depth=depthOf(b),fill=b.paths.reduce((a,p)=>a+p.points.length,0)/(b.cols*b.rows);const score=depth*8+fill*30-free/b.paths.length*45;if(score>bestScore){best={...b,signature:sig,depth,initialFree:free};bestScore=score}if(salt>=4&&best)break}if(!best)throw Error("Could not generate a fresh solvable arrow board");return best}
class ArrowRun{
 constructor(seed){if(!int(seed,0,0xffffffff))throw Error("Invalid Arrow Escape seed");this.seed=seed;this.stage=0;this.completed=0;this.score=0;this.hearts=3;this.moves=0;this.trace="";this.terminal=null;this.seen=new Set;this.open()}
 open(){this.board=createBoard(this.seed,this.stage,this.seen);this.seen.add(this.board.signature);this.paths=this.board.paths.slice();this.startHearts=this.hearts;this.boardMoves=0}
 canMove(id){return !this.terminal&&int(id,0,63)&&this.paths.some(p=>p.id===id)}
 step(id){if(!this.canMove(id))return{accepted:false};const path=this.paths.find(p=>p.id===id),blocked=blockerIds(this.board,path,this.paths).length>0;this.moves++;this.boardMoves++;this.trace+=ALPHABET[id];if(blocked){this.hearts--;if(!this.hearts)this.terminal="out-of-lives"}else{this.paths=this.paths.filter(p=>p.id!==id);if(!this.paths.length){const points=settings(this.stage).base+Math.max(0,4-2*(this.startHearts-this.hearts));this.lastAward=points;this.score+=points;this.completed++;this.stage++;if(this.moves>=MAX_MOVES)this.terminal="ranked-cap";else this.open();return{accepted:true,blocked:false,cleared:true,points,terminal:this.terminal}}}if(!this.terminal&&this.moves>=MAX_MOVES)this.terminal="ranked-cap";return{accepted:true,blocked,cleared:false,terminal:this.terminal}}
}
function verify(seed,t,allowPartial=false){if(!t||typeof t!=="object"||Array.isArray(t)||Object.keys(t).sort().join(",")!=="controls,ticks"||!int(t.ticks,1,MAX_MOVES)||typeof t.controls!=="string"||t.controls.length!==t.ticks||!/^[A-Za-z0-9+/]+$/.test(t.controls))throw Error("Invalid Arrow Escape replay");const run=new ArrowRun(seed);for(const c of t.controls){if(run.terminal)throw Error("Moves after terminal");if(!run.step(ALPHABET.indexOf(c)).accepted)throw Error("Invalid arrow selection")}if(!run.terminal&&!allowPartial)throw Error("Incomplete Arrow Escape run");return {version:VERSION,ticks:run.moves,score:run.score,objective:run.completed,rewardTicks:run.moves,eligible:run.completed>0,terminal:run.terminal||(allowPartial?"cashout":null),run}}
global.ArrowEscapeEndurance={VERSION,RULES,MAX_MOVES,ALPHABET,settings,createBoard,blockerIds,dir,ArrowRun,verify};
})(globalThis);
