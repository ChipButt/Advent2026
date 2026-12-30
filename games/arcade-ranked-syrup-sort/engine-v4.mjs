// Deterministic Syrup Sort Arcade cabinet. Pure native/server shared rules.
// Board templates are authored and machine-verified. For complex boards the
// reference is a proven solution length, not a claim of a mathematical minimum.
export const VERSION='potion-sort-endurance-v4',RULES='board-ledger-reward-v4',CAPACITY=4,MAX_POURS=50;
const EARLY=[["ACCAAABCBBBC",6],["CDBBBBCADDAACCAD",8],["DCCAABBCADDDBABC",9],["ADDBCCBDAABADCBC",10],["AADBCCBCADDBACDB",11],["CBDDBBACADCABDAC",12],["AEECBADCBCCADADEBEBD",18],["CECEABAABAEDCDDBCDEB",19],["FACCAFCEBCEBEBDDEDADBFFA",20],["BFCFBAEEECCADAAFBECFDDBD",22],["GBEDDCEBEACFCBFGGGDABCDFAEAF",22],["BFGDEGDCACAFBEGFCACEGFDAEDBB",23],["ACBHAGBDHGBGDAEFFHEGBECHCCEFAFDD",24],["HDBFHGFEBAEHFBGDFCAGDCAEGABECCDH",26],["IAEBGIDAHFIGHGEFCEDAHBECABDDGHFIFCCB",28],["FBHHFIDBCEICEAIGABDHGCGEIEABCFADFGDH",29]];
const MASTER=[["BEIAJJIGECEAFJICIFFDEGGDHBDCFHGBBHACADJH",30],["IHEFEHEBCCJAJIEGBCFHCHADAAIJDIGBBDDGFGFJ",30],["AEJCDGGIGJCHGAHDJBEIHAIHBAFEFDBEFCFDIJCB",31],["DBIJCHFAJHHCFDGDGAEBICBIEJJGBCFEIAFEHGAD",31],["BDFCCJIDAFEGJIEEJECICFHAJFGDGBHAHHIBBGDA",32],["DCHIJJBJHFDGGAECDHAJAGEFCIFIABBEDFBCEIHG",32],["GIGFBJACDCEICBABCDFDJIEJFIAEAHGGDJHHHFBE",32],["DEFHEBCGHICBFIGDAHJEGIFHBJFDCAJAIEJBCAGD",33],["BJCEBHGHHDGEAJGCFIDJHGDAIECBDAFBCFIFEIJA",33],["DJFEDJECCHGHDGHADIBGBHIGFJACEAABJFICEIBF",33]];
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
function rng(seed){let x=seed>>>0;return ()=>((x+=0x6d2b79f5,x=Math.imul(x^x>>>15,x|1),x^=x+Math.imul(x^x>>>7,x|61),((x^x>>>14)>>>0)/4294967296));}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function template(seed,board){
 if(!int(seed,0,0xffffffff)||!int(board,1,Number.MAX_SAFE_INTEGER))throw Error('Invalid Syrup board identity');
 const i=board-1;
 if(i<EARLY.length)return EARLY[i];
 const h=i-EARLY.length;
 return h<MASTER.length?MASTER[h]:MASTER[MASTER.length-3+((h-MASTER.length+(seed%3))%3)];
}
function allowanceFor(board,reference){
 // Progression unlocks greater complexity and requires a more efficient solution.
 // The demonstrated reference always fits, even at master tier.
 const ratio=board===1?1:board<=3?.8:board<=6?.65:board<=10?.5:board<=14?.4:board<=16?.33:Math.max(.15,.26-(board-17)*.006);
 return reference+Math.max(4,Math.ceil(reference*ratio));
}
function material(seed,board){
 const [pattern,reference]=template(seed,board),colours=pattern.length/4;
 const r=rng((seed^Math.imul(board,2246822519)^0x9e3779b9)>>>0);
 const order=shuffle(Array.from({length:colours+2},(_,i)=>i),r),palette=shuffle(Array.from({length:colours},(_,i)=>i),r);
 const bottles=Array.from({length:colours+2},()=>[]);
 for(let i=0;i<colours;i++)bottles[order[i]]=Array.from(pattern.slice(i*4,i*4+4),c=>palette[c.charCodeAt(0)-65]);
 return {board,colours,reference,allowance:allowanceFor(board,reference),bottles};
}
export function makeSyrupBoard(seed,board=1){return {...material(seed,board),moves:0,terminal:null,points:0,history:[]};}
export function syrupCanPour(bottles,from,to){
 if(!Array.isArray(bottles)||!int(from,0,bottles.length-1)||!int(to,0,bottles.length-1)||from===to)return false;
 const a=bottles[from],b=bottles[to];return a.length>0&&b.length<CAPACITY&&(!b.length||a.at(-1)===b.at(-1));
}
export function isSyrupSolved(bottles){return bottles.every(a=>!a.length||a.length===CAPACITY&&a.every(c=>c===a[0]));}
export function syrupHasPour(bottles){return bottles.some((_,i)=>bottles.some((_,j)=>syrupCanPour(bottles,i,j)));}
// Every valid completed board earns at least one whole ticket. Reference effort
// is nondecreasing for all 26 authored layouts, then plateaus at mastery.
export function syrupClearPoints(reference,moves,board){
 if(!int(reference,1,MAX_POURS)||!int(moves,1,MAX_POURS)||!int(board,1,Number.MAX_SAFE_INTEGER))throw Error('Invalid Syrup pour count');
 const base=Math.round(10*reference/6)+Math.floor((Math.min(board,26)-1)/6),excess=Math.max(0,moves-reference),efficient=Math.max(0,reference-moves);
 return Math.max(10,base-excess+Math.min(4,efficient));
}
// Undo is a real paid move, never a reset. Every history entry is an immutable
// pre-pour board; after an undo, only earlier accepted pours remain undoable.
export function syrupCanUndo(state){return Boolean(state&&!state.terminal&&state.moves<state.allowance&&state.history?.length);}
function boardTerminal(bottles,moves,allowance,history){
 if(isSyrupSolved(bottles))return 'cleared';
 if(moves>=allowance)return 'out-of-pours';
 if(!syrupHasPour(bottles)&&!history.length)return 'deadlock';
 return null;
}
// Immutable result; native may animate old/new bottles before applying state.
export function syrupPour(state,from,to){
 if(!state||state.terminal||state.moves>=state.allowance||!syrupCanPour(state.bottles,from,to))return null;
 const bottles=state.bottles.map(a=>a.slice()),a=bottles[from],b=bottles[to],color=a.at(-1);
 let moved=0;while(a.at(-1)===color&&b.length<CAPACITY){b.push(a.pop());moved++;}
 const history=[...state.history,{bottles:state.bottles,from,to,moved,color}],moves=state.moves+1,terminal=boardTerminal(bottles,moves,state.allowance,history);
 return {...state,bottles,history,moves,terminal,points:terminal==='cleared'?syrupClearPoints(state.reference,moves,state.board):0,from,to,moved,color};
}
export function syrupUndo(state){
 if(!syrupCanUndo(state))return null;
 const entry=state.history.at(-1),history=state.history.slice(0,-1),bottles=entry.bottles.map(a=>a.slice()),moves=state.moves+1,terminal=boardTerminal(bottles,moves,state.allowance,history);
 return {...state,bottles,history,moves,terminal,points:terminal==='cleared'?syrupClearPoints(state.reference,moves,state.board):0,from:entry.to,to:entry.from,moved:entry.moved,color:entry.color};
}
export function verifySyrupBoard(seed,board,trace){
 const state0=makeSyrupBoard(seed,board);
 if(!trace||typeof trace!=='object'||Array.isArray(trace)||Object.keys(trace).sort().join(',')!=='board,pours'||trace.board!==board||!Array.isArray(trace.pours)||trace.pours.length<1||trace.pours.length>state0.allowance||trace.pours.length>MAX_POURS)throw Error('Invalid Syrup board trace');
 let state=state0;
 for(const p of trace.pours){if(!Array.isArray(p))throw Error('Invalid Syrup action');if(p.length===1&&p[0]==='undo')state=syrupUndo(state);else if(p.length===2)state=syrupPour(state,p[0],p[1]);else throw Error('Invalid Syrup action');if(!state)throw Error('Illegal or post-terminal Syrup action');}
 if(!state.terminal)throw Error('Incomplete Syrup board trace');
 const {colours,reference,allowance,moves,points,terminal}=state;
 return {board,colours,reference,allowance,moves,points,terminal,cleared:terminal==='cleared'};
}

