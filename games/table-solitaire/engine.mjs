// Original Klondike rules engine. All cards are numeric 0–51, suit order C,D,S,H.
export const SUITS=['Clubs','Diamonds','Spades','Hearts'];
export const rank=c=>1+c%13, suit=c=>Math.floor(c/13), red=c=>suit(c)%2===1;
export const RANK_NAMES=['','Ace','2','3','4','5','6','7','8','9','10','Jack','Queen','King'];
export const cardName=c=>RANK_NAMES[rank(c)]+' of '+SUITS[suit(c)];
export const copy=s=>({stock:[...s.stock],waste:[...s.waste],foundations:s.foundations.map(p=>[...p]),tableau:s.tableau.map(p=>p.map(x=>({...x}))),moves:s.moves,seed:s.seed});
function rng(seed){let x=seed>>>0;return()=>{x=(x+0x6d2b79f5)|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
export function deal(seed,suitMap=null){
 const random=rng(seed),d=Array.from({length:52},(_,i)=>i);
 for(let i=51;i;i--){const j=Math.floor(random()*(i+1));[d[i],d[j]]=[d[j],d[i]];}
 if(suitMap)d.splice(0,d.length,...d.map(c=>suitMap[suit(c)]*13+c%13));
 return {seed:seed>>>0,moves:0,stock:d.slice(28),waste:[],foundations:[[],[],[],[]],tableau:Array.from({length:7},(_,i)=>d.slice(i*(i+1)/2,(i+1)*(i+2)/2).map((c,k)=>({c,up:k===i})))};
}
export const won=s=>s.foundations.every(p=>p.length===13);
export const progress=s=>s.foundations.reduce((n,p)=>n+p.length,0);
export const canStack=(a,b)=>rank(a)+1===rank(b)&&red(a)!==red(b);
export function getRun(s,source){
 if(!source)return [];
 if(source.kind==='waste')return s.waste.slice(-1);
 if(source.kind==='foundation')return s.foundations[source.col]?.slice(-1)||[];
 if(source.kind==='tableau'){
  const p=s.tableau[source.col];if(!p||!Number.isInteger(source.index)||source.index<0||source.index>=p.length)return [];
  const run=p.slice(source.index);if(run.some((x,i)=>!x.up||(i&&!canStack(x.c,run[i-1].c))))return [];
  return run.map(x=>x.c);
 }
 return [];
}
export function canMove(s,source,target){
 const run=getRun(s,source);if(!run.length||!target||source.kind===target.kind&&source.col===target.col)return false;
 if(target.kind==='foundation'){
  const p=s.foundations[target.col];return !!p&&run.length===1&&suit(run[0])===target.col&&rank(run[0])===p.length+1;
 }
 if(target.kind==='tableau'){
  const p=s.tableau[target.col];if(!p)return false;return p.length===0?rank(run[0])===13:p.at(-1).up&&canStack(run[0],p.at(-1).c);
 }
 return false;
}
export function move(s,source,target){
 if(!canMove(s,source,target))return null;
 const n=copy(s),run=getRun(s,source),flipped=[];
 if(source.kind==='waste')n.waste.pop();
 if(source.kind==='foundation')n.foundations[source.col].pop();
 if(source.kind==='tableau'){
  const p=n.tableau[source.col];p.splice(source.index);if(p.length&&!p.at(-1).up){p.at(-1).up=true;flipped.push(p.at(-1).c);}
 }
 if(target.kind==='tableau')n.tableau[target.col].push(...run.map(c=>({c,up:true})));
 else n.foundations[target.col].push(run[0]);
 n.moves++;return {state:n,flipped,run};
}
export function draw(s){
 if(!s.stock.length&&!s.waste.length)return null;
 const n=copy(s);let flipped=[],recycled=false;
 if(n.stock.length){const c=n.stock.pop();n.waste.push(c);flipped=[c];}
 else {n.stock=n.waste.reverse();n.waste=[];recycled=true;}
 n.moves++;return {state:n,flipped,recycled};
}
export function validate(s){
 if(!s||!Number.isInteger(s.seed)||s.seed<0||s.seed>0xffffffff||!Number.isInteger(s.moves)||s.moves<0||!Array.isArray(s.stock)||!Array.isArray(s.waste)||!Array.isArray(s.tableau)||s.tableau.length!==7||!Array.isArray(s.foundations)||s.foundations.length!==4)return false;
 if(s.foundations.some((p,i)=>!Array.isArray(p)||p.length>13||p.some((c,j)=>suit(c)!==i||rank(c)!==j+1)))return false;
 if(s.tableau.some(p=>!Array.isArray(p)||p.some((x,i)=>!x||typeof x.up!=='boolean'||(i&&p[i-1].up&&!x.up)||(i&&x.up&&p[i-1].up&&!canStack(x.c,p[i-1].c)))||(p.length&&!p.at(-1).up)))return false;
 const ids=[...s.stock,...s.waste,...s.foundations.flat(),...s.tableau.flat().map(x=>x.c)];
 return ids.length===52&&ids.every(c=>Number.isInteger(c)&&c>=0&&c<52)&&new Set(ids).size===52;
}
export function moves(s,includeFoundationBack=true){
 const out=[],sources=[];
 if(s.waste.length)sources.push({kind:'waste'});
 s.tableau.forEach((p,col)=>p.forEach((x,index)=>{if(x.up)sources.push({kind:'tableau',col,index});}));
 if(includeFoundationBack)s.foundations.forEach((p,col)=>{if(p.length)sources.push({kind:'foundation',col});});
 for(const from of sources){
  const run=getRun(s,from);if(!run.length)continue;
  if(run.length===1&&from.kind!=='foundation'){const to={kind:'foundation',col:suit(run[0])};if(canMove(s,from,to))out.push({from,to,score:70+(rank(run[0])<=2?35:0)+(from.kind==='tableau'&&from.index>0&&!s.tableau[from.col][from.index-1].up?35:0)});}
  for(let col=0;col<7;col++){
   const to={kind:'tableau',col};if(!canMove(s,from,to))continue;
   // Moving an entire King column to an identical empty column is unproductive.
   if(from.kind==='tableau'&&!from.index&&!s.tableau[col].length)continue;
   let score=from.kind==='waste'?54:from.kind==='foundation'?5:15;
   if(from.kind==='tableau'&&from.index>0&&!s.tableau[from.col][from.index-1].up)score+=70;
   if(from.kind==='tableau'&&from.index===0)score+=15;
   if(!s.tableau[col].length)score+=5;
   out.push({from,to,score});
  }
 }
 if(s.stock.length||s.waste.length)out.push({draw:true,score:10});
 return out.sort((a,b)=>b.score-a.score);
}
export function hint(s){return moves(s,false)[0]||null;}
export function allExposed(s){return !s.tableau.some(p=>p.some(x=>!x.up))&&!s.stock.length&&!s.waste.length;}
export const key=s=>s.foundations.map(p=>p.length).join(',')+'|'+s.stock.join(',')+'|'+s.waste.join(',')+'|'+s.tableau.map(p=>p.map(x=>x.c+(x.up?'u':'d')).join(',')).join('|');

// Auto-collect is only safe after all tableau cards have been revealed and
// a complete route using foundations and ordinary draw/recycle exists.
// Simulating before moving anything prevents a partial or trapped auto-run.
export function autoFinishPlan(s,limit=4096){
 if(!validate(s)||won(s)||s.tableau.some(p=>p.some(x=>!x.up)))return null;
 let n=copy(s),plan=[],seen=new Set();
 while(!won(n)&&plan.length<limit){
  const k=key(n);if(seen.has(k))return null;seen.add(k);
  let action=null;
  for(let col=0;col<7&&!action;col++){const p=n.tableau[col];if(!p.length)continue;const from={kind:'tableau',col,index:p.length-1},to={kind:'foundation',col:suit(p.at(-1).c)};if(canMove(n,from,to))action={from,to};}
  if(!action&&n.waste.length){const from={kind:'waste'},to={kind:'foundation',col:suit(n.waste.at(-1))};if(canMove(n,from,to))action={from,to};}
  if(!action&&(n.stock.length||n.waste.length))action={draw:true};
  if(!action)return null;
  const result=action.draw?draw(n):move(n,action.from,action.to);if(!result)return null;
  plan.push(action);n=result.state;
 }
 return won(n)?plan:null;
}
