/* Deterministic original Hashi puzzles. Same engine in browser and trusted verifier. */
(function(global){
"use strict";
const VERSION="ice-endurance-replay-v2",RULES="endurance-v2",MAX_MOVES=12000,ALPHABET="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
function mix(x){x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return (x^(x>>>15))>>>0;}
function rng(seed){let x=seed>>>0;return n=>{x=(x+0x9e3779b9)>>>0;return mix(x)%n;};}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){let j=r(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function settings(stage){if(stage===0)return{size:5,n:9,extra:2,doubles:25,slack:8,label:"easy"};if(stage===1)return{size:7,n:15,extra:4,doubles:33,slack:6,label:"medium"};return{size:7,n:Math.min(23,19+Math.floor((stage-2)/3)),extra:Math.min(9,5+Math.floor((stage-2)/3)),doubles:38,slack:Math.max(2,5-Math.floor((stage-2)/3)),label:"hard"};}
function makeEdges(nodes){let E=[];for(let a=0;a<nodes.length;a++){let p=nodes[a],right=-1,down=-1;for(let b=0;b<nodes.length;b++){let q=nodes[b];if(q.y===p.y&&q.x>p.x&&(right<0||q.x<nodes[right].x))right=b;if(q.x===p.x&&q.y>p.y&&(down<0||q.y<nodes[down].y))down=b;}if(right>=0)E.push({a,b:right,cross:[]});if(down>=0)E.push({a,b:down,cross:[]});}
 for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){let a=nodes[E[i].a],b=nodes[E[i].b],c=nodes[E[j].a],d=nodes[E[j].b];if(a.x===b.x&&c.y===d.y){[a,c]=[c,a];[b,d]=[d,b];}if(a.y===b.y&&c.x===d.x&&c.x>Math.min(a.x,b.x)&&c.x<Math.max(a.x,b.x)&&a.y>Math.min(c.y,d.y)&&a.y<Math.max(c.y,d.y)){E[i].cross.push(j);E[j].cross.push(i);}}
 return E;}
function connected(n,edges,values){let seen=new Set([0]),stack=[0];while(stack.length){let k=stack.pop();edges.forEach((e,i)=>{if(values[i]>0){let q=e.a===k?e.b:e.b===k?e.a:-1;if(q>=0&&!seen.has(q)){seen.add(q);stack.push(q);}}});}return seen.size===n;}
function solved(g,v){let sums=g.nodes.map(()=>0);g.edges.forEach((e,i)=>{sums[e.a]+=v[i];sums[e.b]+=v[i];});return sums.every((x,i)=>x===g.nodes[i].n)&&connected(sums.length,g.edges,v);}
function solveUnique(g,cap=18000){let n=g.nodes.length,e=g.edges,m=e.length,values=Array(m).fill(-1),sums=Array(n).fill(0),inc=Array.from({length:n},()=>[]);e.forEach((a,i)=>{inc[a.a].push(i);inc[a.b].push(i);});let count=0,answer=null,steps=0,aborted=false;
 function valid(i,v){let a=e[i];if(v&&a.cross.some(j=>values[j]>0))return false;for(let k of [a.a,a.b]){let s=sums[k]+v,r=inc[k].filter(j=>j!==i&&values[j]<0).length;if(s>g.nodes[k].n||s+r*2<g.nodes[k].n)return false;}return true;}
 function dfs(){if(count>=2||aborted)return;if(++steps>cap){aborted=true;return;}let ix=-1,opts=null;for(let i=0;i<m;i++)if(values[i]<0){let o=[0,1,2].filter(v=>valid(i,v));if(!o.length)return;if(opts===null||o.length<opts.length){ix=i;opts=o;if(o.length===1)break;}}
 if(ix===-1){if(sums.every((x,i)=>x===g.nodes[i].n)&&connected(n,e,values)){count++;if(!answer)answer=values.slice();}return;}
 let p=e[ix];for(let v of opts){values[ix]=v;sums[p.a]+=v;sums[p.b]+=v;dfs();values[ix]=-1;sums[p.a]-=v;sums[p.b]-=v;if(count>=2||aborted)return;}}
 dfs();return{count,answer,steps,aborted};}
function canonical(g){let S=g.size-1,best=null;for(let t=0;t<8;t++){let k=g.nodes.map(n=>{let x=n.x,y=n.y;if(t&1)[x,y]=[y,x];if(t&2)x=S-x;if(t&4)y=S-y;return x+','+y+','+n.n;}).sort().join(';');if(best===null||k<best)best=k;}return g.size+':'+best;}
function createBoard(seed,stage,seen=new Set()){
 let cfg=settings(stage),r=rng(mix(seed^Math.imul(stage+1,0x85ebca6b)));
 for(let attempt=0;attempt<2500;attempt++){
  // Grow aligned, spatially connected islands, then retain nearest orthogonal edges.
  let pts=[],taken=new Set();let x=r(cfg.size),y=r(cfg.size);pts.push({x,y,n:0});taken.add(y*cfg.size+x);
  while(pts.length<cfg.n){let p=pts[r(pts.length)],x=p.x,y=p.y;if(r(2))x=r(cfg.size);else y=r(cfg.size);if(taken.has(y*cfg.size+x))continue;pts.push({x,y,n:0});taken.add(y*cfg.size+x);}
  pts.sort((a,b)=>a.y-b.y||a.x-b.x);let edges=makeEdges(pts);if(edges.length<cfg.n-1||edges.length>=ALPHABET.length)continue;
  let d=pts.map((_,i)=>i),root=i=>{while(d[i]!==i)i=d[i];return i;},v=Array(edges.length).fill(0),order=shuffle(edges.map((_,i)=>i),r),tree=0;
  for(let i of order){let e=edges[i],a=root(e.a),b=root(e.b);if(a===b||e.cross.some(j=>v[j]))continue;d[a]=b;v[i]=1;tree++;}
  if(tree!==cfg.n-1)continue;let added=0;for(let i of order)if(!v[i]&&added<cfg.extra&&!edges[i].cross.some(j=>v[j])){v[i]=1;added++;}
  for(let i=0;i<v.length;i++)if(v[i]&&r(100)<cfg.doubles)v[i]=2;
  for(let i=0;i<v.length;i++){pts[edges[i].a].n+=v[i];pts[edges[i].b].n+=v[i];}
  let g={size:cfg.size,level:cfg.label,nodes:pts,edges};let sig=canonical(g);
  if(seen.has(sig))continue;let sol=solveUnique(g);if(sol.aborted||sol.count!==1)continue;let optimum=sol.answer.reduce((a,b)=>a+b,0);
  return {...g,signature:sig,optimum,budget:optimum+cfg.slack,slack:cfg.slack,solution:sol.answer,solverSteps:sol.steps};
 }
 throw Error("Could not generate a fresh uniquely solvable board");
}
class IceRun {
 constructor(seed){if(!int(seed,0,0xffffffff))throw Error("Invalid Ice Links seed");this.seed=seed;this.stage=0;this.completed=0;this.score=0;this.lastAward=0;this.moves=0;this.trace="";this.terminal=null;this.seen=new Set();this.open();}
 open(){this.board=createBoard(this.seed,this.stage,this.seen);this.seen.add(this.board.signature);this.values=this.board.edges.map(()=>0);this.used=0;}
 canMove(i){return !this.terminal&&int(i,0,this.values.length-1)&&((this.values[i]+1)%3===0||!this.board.edges[i].cross.some(k=>this.values[k]>0));}
 step(i){if(!this.canMove(i))return {accepted:false};let v=(this.values[i]+1)%3;this.values[i]=v;this.used++;this.moves++;this.trace+=ALPHABET[i];let cleared=solved(this.board,this.values);if(cleared){const base=this.stage===0?10:this.stage===1?20:30;const score=base+Math.floor(9*(this.board.budget-this.used)/this.board.slack);this.score+=score;this.lastAward=score;this.completed++;this.stage++;if(this.moves>=MAX_MOVES){this.terminal="ranked-cap";return{accepted:true,cleared:true,score,terminal:this.terminal};}this.open();return{accepted:true,cleared:true,score};}
 if(this.used>=this.board.budget)this.terminal="out-of-moves";else if(this.moves>=MAX_MOVES)this.terminal="ranked-cap";
 return {accepted:true,cleared:false,terminal:this.terminal};}
}
function verify(seed,trace,allowPartial=false){
 if(!trace||typeof trace!=="object"||Array.isArray(trace)||Object.keys(trace).sort().join(",")!=="controls,ticks"||!int(trace.ticks,1,MAX_MOVES)||typeof trace.controls!=="string"||trace.controls.length!==trace.ticks||!/^[A-Za-z0-9+/]+$/.test(trace.controls))throw Error("Invalid Ice Links replay");
 let run=new IceRun(seed);for(let c of trace.controls){if(run.terminal)throw Error("Moves after terminal");let i=ALPHABET.indexOf(c);if(!run.step(i).accepted)throw Error("Illegal bridge change");}
 if(!run.terminal&&!allowPartial)throw Error("Incomplete Ice Links run");return{version:VERSION,ticks:run.moves,score:run.score,objective:run.completed,rewardTicks:run.moves,eligible:run.completed>0,terminal:run.terminal||(allowPartial?"cashout":null),run};
}
global.IceLinksEndurance={VERSION,RULES,MAX_MOVES,ALPHABET,createBoard,solveUnique,canonical,settings,IceRun,verify};
})(globalThis);
