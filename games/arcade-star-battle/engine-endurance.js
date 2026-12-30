/* Original, deterministic move-limited Star Battle boards. Browser and verifier
   use byte-identical engine source. X annotations are not paid moves or proof. */
(function(global){
"use strict";
const VERSION="star-endurance-replay-v2",RULES="endurance-v2",MAX_MOVES=1200,ALPHABET="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
function mix(x){x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return(x^(x>>>15))>>>0;}
function rng(seed){let x=seed>>>0;return n=>{x=(x+0x9e3779b9)>>>0;return mix(x)%n;};}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){let j=r(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function settings(stage){return stage===0?{n:5,slack:8,label:"easy"}:stage===1?{n:6,slack:6,label:"medium"}:stage===2?{n:7,slack:5,label:"hard"}:{n:8,slack:Math.max(2,4-Math.floor((stage-3)/3)),label:"expert"};}
function seedPerm(n,r){const out=[];let used=0;function visit(row){if(row===n)return true;for(let c of shuffle(Array.from({length:n},(_,i)=>i),r)){if((used>>c)&1||row&&Math.abs(c-out[row-1])<=1)continue;out.push(c);used|=1<<c;if(visit(row+1))return true;used^=1<<c;out.pop()}return false}if(!visit(0))throw Error("No star permutation");return out;}
function solveUnique(n,a,limit=2){
 let count=0,steps=0,answer=null;
 function dfs(row,cols,regions,last,trace){if(row===n){count++;if(!answer)answer=trace.slice();return;}steps++;for(let c=0;c<n;c++){let i=row*n+c,bit=1<<a[i];if((cols>>c)&1||regions&bit||Math.abs(last-c)<=1)continue;trace.push(i);dfs(row+1,cols|1<<c,regions|bit,c,trace);trace.pop();if(count>=limit)return;}}
 dfs(0,0,0,-99,[]);return{count,answer,steps};
}
function neighbors(n){return Array.from({length:n*n},(_,i)=>{let row=i/n|0,c=i%n;return [row>0?i-n:-1,row<n-1?i+n:-1,c>0?i-1:-1,c<n-1?i+1:-1].filter(k=>k>=0)});}
function grow(n,r,neigh){
 let p=seedPerm(n,r),a=Array(n*n).fill(-1),sizes=Array(n).fill(1),target=p.map((c,row)=>row*n+c);
 for(let row=0;row<n;row++)a[target[row]]=row;
 for(let left=n*n-n;left>0;left--){let edge=[];for(let k=0;k<a.length;k++)if(a[k]>=0)for(let i of neigh[k])if(a[i]<0)edge.push([i,a[k]]);let [i,v]=edge[r(edge.length)];a[i]=v;sizes[v]++;}
 return {a,sizes,target};
}
function connected(a,origin,region,want,neigh,removed=-1){let q=[origin],seen=new Set(q);for(let i=0;i<q.length;i++)for(let k of neigh[q[i]])if(k!==removed&&a[k]===region&&!seen.has(k)){q.push(k);seen.add(k);}return q.length===want;}
function canonical(n,a){
 let best=null;for(let d=0;d<8;d++){let x=[],m=new Map;for(let row=0;row<n;row++)for(let c=0;c<n;c++){let R=row,C=c;if(d&1)[R,C]=[C,R];if(d&2)R=n-1-R;if(d&4)C=n-1-C;let v=a[R*n+C];if(!m.has(v))m.set(v,m.size);x.push(m.get(v));}let k=x.join('');if(best===null||k<best)best=k;}return n+":"+best;
}
function createBoard(seed,stage,seen=new Set()){
 let cfg=settings(stage),n=cfg.n,neigh=neighbors(n),r=rng(mix(seed^Math.imul(stage+1,0x85ebca6b)));
 // Start with a known valid non-touching star permutation. Grow connected
 // regions from these anchors, then prune alternate solutions by shifting valid
 // boundary cells while retaining connectivity and every anchor.
 for(let attempt=0;attempt<150;attempt++){
  let {a,sizes,target}=grow(n,r,neigh),anchors=new Set(target),current=solveUnique(n,a,100000).count;
  for(let step=0;current>1&&step<40;step++){
   let moves=[];for(let k=0;k<a.length;k++){if(anchors.has(k))continue;let from=a[k];if(sizes[from]<=1||!connected(a,target[from],from,sizes[from]-1,neigh,k))continue;for(let to of new Set(neigh[k].map(i=>a[i])))if(to!==from)moves.push([k,from,to]);}
   shuffle(moves,r);let best=null;
   for(let [k,from,to] of moves){a[k]=to;let c=solveUnique(n,a,current).count;a[k]=from;if(c<current&&(!best||c<best.count)){best={k,from,to,count:c};if(c===1)break;}}
   if(!best)break;a[best.k]=best.to;sizes[best.from]--;sizes[best.to]++;current=best.count;
  }
  if(current!==1)continue;let sig=canonical(n,a);if(seen.has(sig))continue;let sol=solveUnique(n,a);if(sol.count!==1)continue;
  return {n,a,signature:sig,solution:sol.answer,solverSteps:sol.steps,slack:cfg.slack,budget:n+cfg.slack,label:cfg.label};
 }
 throw Error("Could not generate a fresh star board");
}
function conflicts(n,a,stars){let bad=new Set,positions=stars.map((s,i)=>s?i:-1).filter(i=>i>=0);for(let i of positions)for(let j of positions)if(i!==j){let dr=Math.abs(Math.floor(i/n)-Math.floor(j/n)),dc=Math.abs(i%n-j%n);if(!dr||!dc||a[i]===a[j]||(dr<=1&&dc<=1))bad.add(i);}return bad;}
class StarRun {
 constructor(seed){if(!int(seed,0,0xffffffff))throw Error("Invalid Star Battle seed");this.seed=seed;this.stage=0;this.completed=0;this.score=0;this.moves=0;this.trace="";this.terminal=null;this.seen=new Set;this.open();}
 open(){this.board=createBoard(this.seed,this.stage,this.seen);this.seen.add(this.board.signature);this.stars=Array(this.board.n*this.board.n).fill(false);this.used=0;this.awaiting=false;}
 canMove(i){return !this.terminal&&!this.awaiting&&int(i,0,this.stars.length-1);}
 continue(){if(!this.awaiting||this.terminal)return false;this.open();return true;}
 cashout(){if(!this.awaiting||this.terminal)return false;this.terminal="cashout";this.awaiting=false;return true;}
 step(i){
  if(!this.canMove(i))return{accepted:false};
  this.stars[i]=!this.stars[i];this.used++;this.moves++;this.trace+=ALPHABET[i];
  let solved=this.stars.filter(Boolean).length===this.board.n&&!conflicts(this.board.n,this.board.a,this.stars).size;
  if(solved){
   let base=this.stage===0?10:this.stage===1?20:30,score=base+Math.floor(9*(this.board.budget-this.used)/this.board.slack);this.score+=score;this.completed++;this.stage++;
   if(this.moves>=MAX_MOVES){this.terminal="ranked-cap";return{accepted:true,cleared:true,score,terminal:this.terminal};}
   this.awaiting=true;return{accepted:true,cleared:true,score};
  }
  if(this.used>=this.board.budget)this.terminal="out-of-moves";else if(this.moves>=MAX_MOVES)this.terminal="ranked-cap";
  return{accepted:true,cleared:false,terminal:this.terminal};
 }
}
function verify(seed,trace,elapsed=Infinity,allowPartial=false){
 if(!trace||typeof trace!=="object"||Array.isArray(trace)||Object.keys(trace).sort().join(",")!=="controls,ticks"||!int(trace.ticks,1,MAX_MOVES)||typeof trace.controls!=="string"||trace.controls.length!==trace.ticks||!/^[A-Za-z0-9+/]+$/.test(trace.controls))throw Error("Invalid Star Battle replay");
 // No gameplay clock or time-based scoring. This is only a generous
 // anti-forgery guard against automated impossible star input rates.
 if(trace.ticks*150>elapsed+750)throw Error("Star inputs are ahead of active play");
 let run=new StarRun(seed);
 for(let c of trace.controls){if(run.terminal)throw Error("Moves after terminal");if(run.awaiting)run.continue();let i=ALPHABET.indexOf(c);if(!run.step(i).accepted)throw Error("Invalid star change");}
 if(!run.terminal&&!allowPartial){if(!run.cashout())throw Error("Incomplete Star Battle run");}
 return {version:VERSION,ticks:run.moves,score:run.score,objective:run.completed,rewardTicks:run.moves,eligible:run.completed>0,terminal:run.terminal,run};
}
global.StarBattleEndurance={VERSION,RULES,MAX_MOVES,ALPHABET,createBoard,solveUnique,canonical,settings,conflicts,StarRun,verify,connected,neighbors};
})(globalThis);
