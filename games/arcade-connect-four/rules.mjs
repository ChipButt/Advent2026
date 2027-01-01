export const ROWS=6,COLS=7,EMPTY=0,HUMAN=1,COMPUTER=2;
const ORDER=[3,2,4,1,5,0,6];
const DIRS=[[0,1],[1,0],[1,1],[1,-1]];
export const newBoard=()=>Array.from({length:ROWS},()=>Array(COLS).fill(EMPTY));
export const legalColumns=b=>ORDER.filter(c=>b[0][c]===EMPTY);
export function drop(b,c,p){
  if(!Number.isInteger(c)||c<0||c>=COLS||![HUMAN,COMPUTER].includes(p)||b[0][c]!==EMPTY)return null;
  const next=b.map(r=>r.slice());let row=ROWS-1;while(next[row][c]!==EMPTY)row--;
  next[row][c]=p;return {board:next,row,col:c};
}
export function result(b){
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
    const p=b[r][c];if(!p)continue;
    for(const [dr,dc] of DIRS){
      const rr=r+3*dr,cc=c+3*dc;
      if(rr<0||rr>=ROWS||cc<0||cc>=COLS)continue;
      const cells=Array.from({length:4},(_,i)=>[r+i*dr,c+i*dc]);
      if(cells.every(([y,x])=>b[y][x]===p))return {winner:p,cells};
    }
  }
  return legalColumns(b).length?null:{winner:EMPTY,cells:[]};
}
function evaluate(b){
  let n=0;
  for(let r=0;r<ROWS;r++){n+=(b[r][3]===COMPUTER?5:b[r][3]===HUMAN?-5:0);
    for(let c=0;c<COLS;c++)for(const [dr,dc] of DIRS){
      const rr=r+3*dr,cc=c+3*dc;if(rr<0||rr>=ROWS||cc<0||cc>=COLS)continue;
      let a=0,v=0;for(let i=0;i<4;i++){const p=b[r+i*dr][c+i*dc];if(p===COMPUTER)a++;if(p===HUMAN)v++;}
      if(!v)n+=[0,1,8,50,10000][a];if(!a)n-=[0,1,8,55,10000][v];
    }
  }
  return n;
}
function search(b,depth,alpha,beta,p){
  const end=result(b);if(end)return end.winner===COMPUTER?100000+depth:end.winner===HUMAN?-100000-depth:0;
  if(!depth)return evaluate(b);
  const max=p===COMPUTER;let value=max?-Infinity:Infinity;
  for(const c of legalColumns(b)){
    const next=drop(b,c,p).board,s=search(next,depth-1,alpha,beta,max?HUMAN:COMPUTER);
    if(max){value=Math.max(value,s);alpha=Math.max(alpha,value);}else{value=Math.min(value,s);beta=Math.min(beta,value);}
    if(beta<=alpha)break;
  }return value;
}
// The original Easy opponent blocked every immediate threat. New Easy is a
// genuine beginner: it sees its own winning move but only catches some threats,
// and chooses a legal move without minimax. Hashing the board makes the choices
// reproducible across SQL/browser while remaining varied by player moves.
export const FORGIVING_EASY='forgiving-easy-v2';
function beginnerColumn(b,cols){
  let hash=17;
  for(const row of b)for(const value of row)hash=(hash*31+value+1)%2147483647;
  const threats=cols.filter(c=>result(drop(b,c,HUMAN).board)?.winner===HUMAN);
  if(threats.length&&hash%100<35)return threats[0];
  const alternatives=cols.filter(c=>!threats.includes(c));
  const options=threats.length&&alternatives.length?alternatives:cols;
  return options[Math.floor(hash/100)%options.length];
}
// Pure deterministic opponent, versioned for authoritative replay. No clock or browser randomness.
export function opponentColumn(b,level='normal',aiRules=null){
  if(result(b))return null;
  const cols=legalColumns(b);
  for(const c of cols)if(result(drop(b,c,COMPUTER).board)?.winner===COMPUTER)return c;
  if(level==='easy'&&aiRules===FORGIVING_EASY)return beginnerColumn(b,cols);
  for(const c of cols)if(result(drop(b,c,HUMAN).board)?.winner===HUMAN)return c;
  let best=cols[0],score=-Infinity;
  const depth=level==='easy'?1:level==='hard'?4:3;
  for(const c of cols){const v=search(drop(b,c,COMPUTER).board,depth,-Infinity,Infinity,HUMAN);if(v>score){best=c;score=v;}}
  return best;
}
export const RULE_VERSION='connect-four-1';
export function replay(proof){
  if(!proof||proof.ai_rules!==undefined&&proof.ai_rules!==null&&proof.ai_rules!==FORGIVING_EASY||proof.version!==RULE_VERSION||!['easy','normal','hard'].includes(proof.level)||!Array.isArray(proof.columns)||proof.columns.length>21)throw Error('Invalid proof');
  let board=newBoard(),moves=[],end=null;
  for(const col of proof.columns){
    if(end)throw Error('Play after match ended');
    const turn=drop(board,col,HUMAN);if(!turn)throw Error('Illegal column');board=turn.board;moves.push({row:turn.row,col,player:HUMAN});
    end=result(board);if(end)continue;
    const ai=opponentColumn(board,proof.level,proof.ai_rules),response=drop(board,ai,COMPUTER);if(!response)throw Error('Invalid opponent move');board=response.board;moves.push({row:response.row,col:ai,player:COMPUTER});end=result(board);
  }
  return {board,moves,result:end,completed:!!end};
}
