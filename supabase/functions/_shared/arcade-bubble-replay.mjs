// Exact native bubble-board rules and fixed-step projectile collisions, no UI or random decoration.
export const VERSION='bubble-replay-v1',MAX_TICKS=9600;
const integer=(v,l,h)=>Number.isSafeInteger(v)&&v>=l&&v<=h;
export function createBubble(seed){
const W=480,H=760, LEFT=42, TOP=106, STEP=44, RISE=38, RADIUS=20, SHOOT_X=240, SHOOT_Y=684, DANGER=607,WALL_MIN=40,WALL_MAX=440;
let seedState=1,elapsed=0,completed=0,runScore=0,objective=0;
function randomGame(){seedState=(Math.imul(seedState,1664525)+1013904223)>>>0;return seedState/4294967296;}
const rand=n=>Math.floor(randomGame()*n);
let level=1,board=[],phase=0,score=0,misses=0,shots=0,combo=0,active=4,current=0,next=1,shot=null,mode='ready';
const card = (r,c)=>board[r]?.[c]||null;
const widthAt=r=>10-((r+phase)&1);
const cell=(r,c)=>({x:LEFT+c*STEP+((r+phase)&1)*STEP/2,y:TOP+r*RISE});
const valid=(r,c)=>r>=0&&r<16&&c>=0&&c<widthAt(r);
function each(fn){for(let r=0;r<board.length;r++)for(let c=0;c<widthAt(r);c++)if(card(r,c))fn(board[r][c],r,c);}
function neighbours(r,c){
 const arr=[];
 for(let rr=r-1;rr<=r+1;rr++){
  if(rr<0||rr>=16)continue;
  for(let cc=Math.max(0,c-2);cc<=Math.min(9,c+2);cc++){
   if(!valid(rr,cc)||(rr===r&&cc===c))continue;
   const a=cell(r,c),b=cell(rr,cc);
   const d=Math.hypot(a.x-b.x,a.y-b.y);
   if(d<STEP+2)arr.push([rr,cc]);
  }
 }
 return arr;
}
function colourChoices(){
 const seen=new Set();
 each(b=>seen.add(b.k));
 return [...seen];
}
function pickColour(){
 const choices=colourChoices();
 return choices.length?choices[rand(choices.length)]:rand(active);
}
function countGifts(){let n=0;each(b=>{if(b.gift)n++});return n;}
function cluster(r,c,k,onlyMatching=true){
 const found=[],seen=new Set(),queue=[[r,c]];
 while(queue.length){
  const [a,b]=queue.pop(),key=a+':'+b;
  if(seen.has(key)||!card(a,b))continue;
  if(onlyMatching&&card(a,b).k!==k)continue;
  seen.add(key);found.push([a,b]);
  for(const nb of neighbours(a,b))queue.push(nb);
 }
 return found;
}
function supported(){
 const visited=new Set(),stack=[];
 for(let c=0;c<widthAt(0);c++)if(card(0,c))stack.push([0,c]);
 while(stack.length){
  const [r,c]=stack.pop(),key=r+':'+c;
  if(visited.has(key)||!card(r,c))continue;
  visited.add(key);
  neighbours(r,c).forEach(([a,b])=>{if(card(a,b))stack.push([a,b])});
 }
 return visited;
}
function nearestSlot(x,y,contacts=null){
 let nearest=null,dist=Infinity;
 for(let r=0;r<=Math.min(15,board.length+1);r++){
  for(let c=0;c<widthAt(r);c++){
   if(card(r,c))continue;
   if(contacts?.length){if(!neighbours(r,c).some(([a,b])=>contacts.some(([u,v])=>a===u&&b===v)))continue;}
   else if(r!==0&&!neighbours(r,c).some(([a,b])=>card(a,b)))continue;
   const p=cell(r,c),d=(p.x-x)**2+(p.y-y)**2;
   if(d<dist){dist=d;nearest=[r,c]}
  }
 }
 return nearest;
}
function makeBoard(n){
 if(n===1){runScore=0;completed=0;objective=0;} seedState=(seed+n*9973)>>>0; elapsed=0;
 level=n;active=Math.min(6,3+Math.ceil(n/3));phase=0;score=0;misses=0;shots=0;combo=0;
 board=[];shot=null;
 const rows=Math.min(10,4+Math.ceil(n/2));
 const patternSeed=rand(active);
 for(let r=0;r<rows;r++){
  board[r]=[];
  for(let c=0;c<widthAt(r);c++){
   // Pairs are intentionally grouped so first shots can form matches.
   let k=(Math.floor((c+((r&1)?1:0))/2)+Math.floor(r/2)+patternSeed)%active;
   if(r>3&&randomGame()<.12)k=rand(active);
   board[r][c]={k,gift:false};
  }
 }
 const candidates=[];
 for(let r=1;r<rows;r++)for(let c=0;c<widthAt(r);c++)candidates.push([r,c]);
 const count=Math.min(13,3+Math.ceil(n*.7));
 for(let i=0;i<count&&candidates.length;i++){
  const at=rand(candidates.length),[r,c]=candidates.splice(at,1)[0];
  board[r][c].gift=true;
 }
 current=pickColour();next=pickColour();
 mode='playing';
}
function addScore(n){score+=n;}
function detach(cells){let presents=0;for(const [r,c] of cells){const b=card(r,c);if(!b)continue;board[r][c]=null;if(b.gift)presents++;}return presents;}
function arrive(){
 const p=shot;if(!p)return;
 shot=null;
 const slot=nearestSlot(p.x,p.y,p.contacts);
 if(!slot){finish(false);return}
 const [r,c]=slot;
 while(board.length<=r)board.push([]);
 board[r][c]={k:p.k,gift:false};
 shots++;
 const matched=cluster(r,c,p.k);
 let removed=0,presents=0,dropped=0;
 if(matched.length>=3){
  presents+=detach(matched,false);removed+=matched.length;
  const roots=supported(),loose=[];
  each((b,rr,cc)=>{if(!roots.has(rr+':'+cc))loose.push([rr,cc])});
  dropped=loose.length;
  presents+=detach(loose,true);
  combo++;
  addScore(removed*20+dropped*35+presents*300+Math.max(0,combo-1)*40);
  misses=0;objective+=presents;
 }else{
  combo=0;misses++;
  
 }
 if(countGifts()===0){finish(true);return}
 if(misses>=1){
  misses=0;pushRow();
 }
 const over=board.some((row,rr)=>row.some((b,c)=>b&&cell(rr,c).y>=DANGER-26));
 if(over||shots>=45){finish(false);return;}
 current=colourChoices().includes(next)?next:pickColour();next=pickColour();
}
function pushRow(){
 phase^=1;
 board.unshift(Array.from({length:widthAt(0)},(_,c)=>({k:(Math.floor(c/2)+rand(2)+shots)%active,gift:false})));
 
}
function finish(won){if(mode==='win'||mode==='lose')return;shot=null;mode=won?'win':'lose';if(won){addScore(1000+Math.max(0,45-shots)*15+Math.max(0,900-Math.floor(elapsed*10)));completed++;if(level<3){runScore+=score;makeBoard(level+1);}}}
function fire(a){if(mode!=='playing'||shot)throw Error('Cannon busy');shot={x:SHOOT_X,y:SHOOT_Y,vx:Math.cos(a)*750,vy:Math.sin(a)*750,k:current};}
function swap(){if(mode!=='playing'||shot)throw Error('Cannon busy');[current,next]=[next,current];}
function step(dt){
 if(mode==='playing')elapsed+=dt;
 if(mode==='playing'&&shot){
  // Small physics steps avoid tunnelling through the cluster at low frame rates.
  let remaining=Math.min(dt,.06);
  while(remaining>0&&shot){
   const t=Math.min(remaining,.007);remaining-=t;
   shot.x+=shot.vx*t;shot.y+=shot.vy*t;
   if(shot.x<WALL_MIN){shot.x=2*WALL_MIN-shot.x;shot.vx=Math.abs(shot.vx)}
   if(shot.x>WALL_MAX){shot.x=2*WALL_MAX-shot.x;shot.vx=-Math.abs(shot.vx)}
   const contacts=[];
   each((b,r,c)=>{const p=cell(r,c);if((p.x-shot.x)**2+(p.y-shot.y)**2<(STEP-2)**2)contacts.push([r,c]);});
   if(contacts.length||shot.y<=TOP){shot.contacts=contacts;arrive();}
  }
 }

}
makeBoard(1);
return {fire,swap,step,finish,get state(){return{mode,score:score+runScore,objective,level,board,phase,current,next,shot,completed,elapsed};}};
}
export function verifyBubbleReplay(seed,trace,elapsed){
 if(!integer(seed,0,0xffffffff)||!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='actions,ticks')throw Error('Invalid replay shape');
 const {ticks,actions}=trace;if(!integer(ticks,1,MAX_TICKS)||!Array.isArray(actions)||actions.length>400||!Number.isFinite(elapsed)||ticks*1000/60>elapsed+250)throw Error('Invalid replay timing');
 let prev=-1,count=0;for(const a of actions){if(!Array.isArray(a)||!integer(a[0],0,ticks-1)||a[0]<prev||!['fire','swap'].includes(a[1])||a.length!==(a[1]==='fire'?3:2)||a[1]==='fire'&&!integer(a[2],-302160,-12000))throw Error('Invalid cannon action');if(a[0]!==prev){count=0;prev=a[0]}if(++count>2)throw Error('Too many cannon actions');}
 const g=createBubble(seed);let j=0;for(let t=0;t<ticks;t++){if(g.state.mode!=='playing')throw Error('Replay continued after terminal');while(j<actions.length&&actions[j][0]===t){const a=actions[j++];if(a[1]==='swap')g.swap();else g.fire(a[2]/100000);}g.step(1/60);}
 if(g.state.mode==='playing'&&ticks===MAX_TICKS)g.finish(false);
 const s=g.state;if(!['win','lose'].includes(s.mode)||j!==actions.length||!integer(s.score,0,1000000))throw Error('Incomplete bubble replay');
 return {version:VERSION,ticks,score:s.score,objective:s.objective,eligible:s.objective>=1&&s.score>=300,terminal:s.mode};
}
