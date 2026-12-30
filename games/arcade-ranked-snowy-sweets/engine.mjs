// Deterministic original Snowy Sweets matching, powers, missions and gravity.
export const VERSION='sweets-replay-v1';
export const MAX_MOVES=24;
const N=8,ART={length:6};
  const LEVELS = [
    {kind:"collect",target:0,goal:8,moves:24},
    {kind:"collect",target:1,goal:12,moves:23},
    {kind:"score",goal:3050,moves:22},
    {kind:"ice",moves:26,pattern:0},
    {kind:"collect",target:2,goal:16,moves:24},
    {kind:"score",goal:4700,moves:22},
    {kind:"ice",moves:30,pattern:1},
    {kind:"collect",target:3,goal:17,moves:22},
    {kind:"score",goal:6600,moves:21},
    {kind:"ice",moves:36,pattern:2},
    {kind:"collect",target:5,goal:20,moves:23},
    {kind:"score",goal:8600,moves:20}
  ];
  const ICE_PATTERNS = [
    [18,19,20,21,34,35],
    [9,14,18,21,27,28,35,36,42,45],
    [9,10,13,14,17,22,25,30,33,38,41,46,49,50,53,54]
  ];

export function createSweets(challengeSeed){
 if(!Number.isInteger(challengeSeed)||challengeSeed<0||challengeSeed>0xffffffff)throw Error('Bad seed');
 let seed=challengeSeed>>>0,board=[],ice=Array(64).fill(0),score=0,progress=0,moves=24;
 const config=LEVELS[seed%LEVELS.length];
  const rand = (n) => {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};
  let candyIdentity=0;
  const makeSweet = () => ({id:++candyIdentity,t:rand(ART.length),s:null});
  const neighbours = (i) => {
    const x=i%N,y=Math.floor(i/N),out=[];
    if(x>0)out.push(i-1);if(x<N-1)out.push(i+1);
    if(y>0)out.push(i-N);if(y<N-1)out.push(i+N);
    return out;
  };
  const adjacent = (a,b) => a>=0 && b>=0 && neighbours(a).includes(b);
  const swap = (a,b) => {const t=board[a];board[a]=board[b];board[b]=t;};
  function matches(cells) {
    const groups=[];
    const type=p=>p?.s==="ultimate"?undefined:p?.t;
    for(let y=0;y<N;y++){
      let x=0;
      while(x<N){
        const start=x,kind=type(cells[y*N+x]);
        if(kind===undefined){x++;continue;}
        while(x<N && type(cells[y*N+x])===kind)x++;
        if(x-start>=3)groups.push({axis:"row",indexes:Array.from({length:x-start},(_,k)=>y*N+start+k)});
      }
    }
    for(let x=0;x<N;x++){
      let y=0;
      while(y<N){
        const start=y,kind=type(cells[y*N+x]);
        if(kind===undefined){y++;continue;}
        while(y<N && type(cells[y*N+x])===kind)y++;
        if(y-start>=3)groups.push({axis:"col",indexes:Array.from({length:y-start},(_,k)=>(start+k)*N+x)});
      }
    }
    return groups;
  }
  function findMove(cells) {
    for(let i=0;i<N*N;i++){
      if(cells[i]?.s){const ns=neighbours(i);if(ns.length)return [i,ns[0]];}
      for(const j of [i+1,i+N]){
        if(j>=N*N || !adjacent(i,j))continue;
        const temp=cells[i];cells[i]=cells[j];cells[j]=temp;
        const good=matches(cells).length>0;
        cells[j]=cells[i];cells[i]=temp;
        if(good)return [i,j];
      }
    }
    return null;
  }
  function newBoard() {
    let test=[];
    for(let attempt=0;attempt<100;attempt++){
      test=[];
      for(let i=0;i<N*N;i++){
        const invalid=[];
        if(i%N>=2 && test[i-1].t===test[i-2].t)invalid.push(test[i-1].t);
        if(i>=2*N && test[i-N].t===test[i-2*N].t)invalid.push(test[i-N].t);
        const choices=Array.from({length:ART.length},(_,t)=>t).filter(t=>!invalid.includes(t));
        test.push({id:++candyIdentity,t:choices[rand(choices.length)],s:null});
      }
      if(findMove(test))return test;
    }
    return test;
  }
  function goalAmount(config) {
    if(config.kind!=="ice")return config.goal;
    return ice.reduce((sum,n)=>sum+n,0);
  }

  function planSpecials(groups,cells,a=-1,b=-1){
    const components=[];
    for(const group of groups){
      const overlaps=components.filter(c=>group.indexes.some(i=>c.indices.has(i)));
      const merged={groups:[group],indices:new Set(group.indexes)};
      for(const c of overlaps){for(const g of c.groups)merged.groups.push(g);for(const i of c.indices)merged.indices.add(i);components.splice(components.indexOf(c),1);}
      components.push(merged);
    }
    const spawns=new Map(),sources=new Map();
    for(const c of components){
      const long=c.groups.filter(g=>g.indexes.length>=5).sort((x,y)=>y.indexes.length-x.indexes.length);
      const intersections=[...c.indices].filter(i=>c.groups.some(g=>g.axis==="row"&&g.indexes.includes(i))&&c.groups.some(g=>g.axis==="col"&&g.indexes.includes(i)));
      const four=c.groups.filter(g=>g.indexes.length>=4);
      let power,candidates;
      if(long.length){power="ultimate";candidates=long[0].indexes;}
      else if(intersections.length){power="burst";candidates=intersections;}
      else if(four.length){power=four[0].axis;candidates=four[0].indexes;}
      else continue;
      const available=candidates.filter(i=>cells[i]&&!cells[i].s);
      if(!available.length)continue;
      const preferred=[b,a,candidates[Math.floor(candidates.length/2)]].find(i=>available.includes(i));
      const anchor=preferred??available[0];
      spawns.set(anchor,power);sources.set(anchor,c.indices);
    }
    return {spawns,sources};
  }

  function applyGravity() {
    const fall=new Map(),spawn=new Set();
    for(let x=0;x<N;x++){
      const kept=[];
      for(let y=N-1;y>=0;y--){
        const piece=board[y*N+x];
        if(piece)kept.push({piece,row:y});
      }
      for(let y=N-1;y>=0;y--){
        const index=y*N+x;
        const old=kept[N-1-y];
        if(old){
          board[index]=old.piece;
          if(old.row!==y)fall.set(index,old.row);
        }else{
          board[index]=makeSweet();
          spawn.add(index);
          fall.set(index,y-(N-kept.length)-1);
        }
      }
    }
    return {fall,spawn};
  }

  function collectPower(index,cells,queue,activated,targets){
    const piece=cells[index];
    if(!piece?.s||activated.has(index))return;
    activated.add(index);
    const x=index%N,y=Math.floor(index/N),kind=piece.s;
    const enqueue=i=>{
      if(cells[i]?.s==="ultimate"&&!targets.has(i)&&kind!=="ultimate")targets.set(i,piece.t);
      queue.push(i);
    };
    if(kind==="row")for(let col=0;col<N;col++)enqueue(y*N+col);
    else if(kind==="col")for(let row=0;row<N;row++)enqueue(row*N+x);
    else if(kind==="burst"){
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if(x+dx>=0&&x+dx<N&&y+dy>=0&&y+dy<N)enqueue((y+dy)*N+x+dx);
      }
    }else if(kind==="ultimate"){
      let type=targets.get(index);
      // Direct ultimate + ultimate is a full-board clear. A triggered ultimate
      // inherits the triggering sweet's type; otherwise use most numerous type.
      if(type===undefined){
        const counts=Array(6).fill(0);
        for(const p of cells)if(p&&p.s!=="ultimate")counts[p.t]++;
        type=counts.indexOf(Math.max(...counts));targets.set(index,type);
      }
      for(let i=0;i<cells.length;i++)if(cells[i]&&(type==="all"||(cells[i].s!=="ultimate"&&cells[i].t===type)))enqueue(i);
    }
  }
  function powerHits(from,to,cells,targets){
    const p=cells[from],x=from%N,y=Math.floor(from/N),tx=to%N,ty=Math.floor(to/N);
    if(p.s==="row")return y===ty;if(p.s==="col")return x===tx;
    if(p.s==="burst")return Math.abs(x-tx)<=1&&Math.abs(y-ty)<=1;
    if(p.s==="ultimate"){const t=targets.get(from);return t==="all"||cells[to]?.t===t;}
    return false;
  }
  function expandPowers(cells,initial,forced,targets){
    const clear=new Set(initial),queue=[...clear,...forced],activated=new Set();
    for(let q=0;q<queue.length;q++){
      const i=queue[q];if(i<0||i>=cells.length||!cells[i])continue;
      clear.add(i);collectPower(i,cells,queue,activated,targets);
    }
    return {clear,activated,targets};
  }

 board=newBoard();if(config.kind==="ice")for(const cell of ICE_PATTERNS[config.pattern])ice[cell]=config.pattern===2&&cell%3===0?2:1;
 const goal=goalAmount(config);
 function turn(a,b){
 if(!moves||!Number.isInteger(a)||!Number.isInteger(b)||a<0||a>=64||b<0||b>=64||!adjacent(a,b))throw Error('Illegal move');
 swap(a,b);let groups=matches(board);const forced=[a,b].filter(i=>board[i]?.s),swapTargets=new Map();
 for(const i of forced)if(board[i].s==="ultimate"){const other=board[i===a?b:a];swapTargets.set(i,other.s==="ultimate"?"all":other.t);}
 if(!groups.length&&!forced.length){swap(a,b);throw Error('Invalid match');}
 moves--;let chain=0;
 do{
 chain++;const {spawns}=planSpecials(groups,board,chain===1?a:-1,chain===1?b:-1),initial=new Set(groups.flatMap(g=>g.indexes));
 const {clear,activated,targets}=expandPowers(board,initial,chain===1?forced:[],chain===1?new Map(swapTargets):new Map());
 for(const index of [...spawns.keys()]){if(activated.has(index)||[...activated].some(i=>powerHits(i,index,board,targets)))spawns.delete(index);else clear.delete(index);}
 if(!clear.size)break;
 for(const index of clear){if(ice[index]>0){ice[index]--;if(config.kind==="ice")progress++;}if(config.kind==="collect"&&board[index]?.t===config.target)progress++;score+=60+Math.min(chain,6)*20;}
 score+=Math.max(0,clear.size-3)*15+spawns.size*100+activated.size*150;if(config.kind==="score")progress=score;
 for(const index of clear)board[index]=null;
 for(const [index,power] of spawns)if(!clear.has(index)&&board[index])board[index].s=power;
 applyGravity();groups=matches(board);
 }while(groups.length>0&&chain<40);
 if(!moves){if(progress>=goal)score+=1000;}else if(!findMove(board))board=newBoard();
 return snapshot();
 }
 function snapshot(){return {score,progress,goal,moves,board:board.map(p=>[p.t,p.s]),ice:[...ice],mission:config.kind,objective:24-moves};}
 return {turn,snapshot,hint:()=>findMove(board),resumeState:()=>({seed,candyIdentity,board:board.map(p=>({...p})),ice:[...ice],goal,progress,moves,score})};
}
