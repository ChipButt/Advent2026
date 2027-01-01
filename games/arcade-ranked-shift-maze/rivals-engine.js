/* Deterministic shared-board opponents. Keep integer scoring and ordering in
 * sync with elf_arcade_private.maze_v2_ai in the additive migration. */
(function(global){
"use strict";
const dirs=[[-1,0],[0,1],[1,0],[0,-1]],sides=["left","right","top","bottom"],indices=[1,3,5],opposite={left:"right",right:"left",top:"bottom",bottom:"top"};
const openings=t=>t.type==="I"?(t.rot%2===0?[0,2]:[1,3]):t.type==="L"?[[0,1],[1,2],[2,3],[3,0]][t.rot%4]:[[0,1,3],[0,1,2],[1,2,3],[0,2,3]][t.rot%4];
const blocked=(last,side,index)=>!!last&&last.index===index&&opposite[last.side]===side;
const key=p=>p.r*7+p.c,point=k=>({r:Math.floor(k/7),c:k%7});
function shift(board,spare,positions,rot,side,index){
 const b=board.map(r=>r.slice()),p=positions.map(x=>({...x})),incoming={...spare,rot};let e;
 if(side==="left"){e=b[index].pop();b[index].unshift(incoming);for(const v of p)if(v.r===index)v.c=(v.c+1)%7;}
 else if(side==="right"){e=b[index].shift();b[index].push(incoming);for(const v of p)if(v.r===index)v.c=(v.c+6)%7;}
 else if(side==="top"){e=b[6][index];for(let i=6;i>0;i--)b[i][index]=b[i-1][index];b[0][index]=incoming;for(const v of p)if(v.c===index)v.r=(v.r+1)%7;}
 else{e=b[0][index];for(let i=0;i<6;i++)b[i][index]=b[i+1][index];b[6][index]=incoming;for(const v of p)if(v.c===index)v.r=(v.r+6)%7;}
 return {board:b,spare:e,positions:p};
}
function map(board,pos){
 const start=key(pos),queue=[start],prev=new Map([[start,null]]),distance=new Map([[start,0]]);
 for(let i=0;i<queue.length;i++){const k=queue[i],{r,c}=point(k);for(const d of openings(board[r][c])){
  const nr=r+dirs[d][0],nc=c+dirs[d][1],j=nr*7+nc;if(nr<0||nr>6||nc<0||nc>6||prev.has(j)||!openings(board[nr][nc]).includes((d+2)%4))continue;
  queue.push(j);prev.set(j,k);distance.set(j,distance.get(k)+1);
 }}
 return {prev,distance};
}
function path(board,pos,dest){const reach=map(board,pos).prev;let k=key(dest);if(!reach.has(k))return null;const out=[];while(k!==null){out.push(point(k));k=reach.get(k)}return out.reverse();}
function find(board,relic){if(!relic)return null;for(let r=0;r<7;r++)for(let c=0;c<7;c++)if(board[r][c].relic===relic)return {r,c};return null;}
function choose(board,spare,pos,target,home,last,rivalIndex,round,playerSkill=false){
 let candidates=[];
 for(let rot=0;rot<4;rot++)for(const side of sides)for(const index of indices){
  if(blocked(last,side,index))continue;
  const sim=shift(board,spare,[pos],rot,side,index),goal=target?find(sim.board,target):home;
  const reachable=map(sim.board,sim.positions[0]),size=reachable.prev.size;let best=null;
  // Ascending index is the deterministic final tie-breaker. No secret human
  // target is consulted and no client RNG is involved.
  for(const k of [...reachable.prev.keys()].sort((a,b)=>a-b)){
   const dest=point(k),distance=reachable.distance.get(k),md=goal?Math.abs(dest.r-goal.r)+Math.abs(dest.c-goal.c):20;
   const score=(goal&&md===0?10000:0)-130*md-3*distance+size-(goal?0:2600);
   if(!best||score>best.score)best={row:dest.r,col:dest.c,score};
  }
  candidates.push({rot,side,index,...best,order:candidates.length});
 }
 candidates.sort((a,b)=>b.score-a.score||a.order-b.order);
 // Medium rival policy: choose one of the top three legal lines based on
 // turn and slot. Player's own target is never part of the rival ranking.
 const choice=candidates[playerSkill?0:(round+rivalIndex)%Math.min(3,candidates.length)];
 return {rot:choice.rot,side:choice.side,index:choice.index,row:choice.row,col:choice.col};
}
function initial(ch){return {board:structuredClone(ch.board),spare:{...ch.spare},players:[{position:{...ch.position},home:{...ch.home},targets:[...ch.targets],targetIndex:0},...ch.rivals.map(r=>({home:{...r.home},position:{...r.home},targets:[...r.targets],targetIndex:0}))],last:null,winner:null,round:0};}
function applyShift(s,t){const next=shift(s.board,s.spare,s.players.map(p=>p.position),t.rot,t.side,t.index);s.board=next.board;s.spare=next.spare;s.players.forEach((p,i)=>p.position=next.positions[i]);s.last={side:t.side,index:t.index};}
function applyMove(s,idx,t){const p=s.players[idx],dest={r:t.row,c:t.col};if(!path(s.board,p.position,dest))return false;p.position=dest;if(p.targets[p.targetIndex]&&s.board[dest.r][dest.c].relic===p.targets[p.targetIndex])p.targetIndex++;if(p.targetIndex===3&&key(dest)===key(p.home))s.winner=idx;return true;}
function replay(ch,trace){const s=initial(ch);for(const t of trace){if(s.winner!==null||blocked(s.last,t.side,t.index))return null;applyShift(s,t);if(!applyMove(s,0,t))return null;s.round++;if(s.winner!==null)continue;for(let i=1;i<s.players.length;i++){const p=s.players[i],m=choose(s.board,s.spare,p.position,p.targets[p.targetIndex],p.home,s.last,i,s.round);applyShift(s,m);if(!applyMove(s,i,m))return null;if(s.winner!==null)break;}}return s;}
global.ElfMazeRivals=Object.freeze({shift,map,path,choose,blocked,initial,applyShift,applyMove,replay});
})(globalThis);
