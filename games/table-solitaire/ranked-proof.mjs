import {deal,copy,validate,move,draw,won} from './engine.mjs';
import {SEEDS} from './deals.mjs';
export const TRACE_LIMIT=4096;
const kinds={w:'waste',t:'tableau',f:'foundation'};
export function validChallenge(c){const m=c?.suit_map;return c?.version===1&&SEEDS.includes(c.seed)&&Array.isArray(m)&&m.length===4&&m.every(x=>Number.isInteger(x)&&x>=0&&x<=3)&&new Set(m).size===4&&m[0]%2===m[2]%2&&m[1]%2===m[3]%2&&m[0]%2!==m[1]%2;}
export function encodeMove(from,to){return [from.kind[0],from.col??0,from.index??0,to.kind[0],to.col];}
export function validAction(a){
 if(!Array.isArray(a))return false;
 if(a.length===1)return a[0]==='d'||a[0]==='u';
 if(a.length!==5||!['w','t','f'].includes(a[0])||!['t','f'].includes(a[3]))return false;
 const [k,fc,fi,d,tc]=a;
 return Number.isInteger(fc)&&fc>=0&&fc<=6&&Number.isInteger(fi)&&fi>=0&&fi<=51&&Number.isInteger(tc)&&tc>=0&&tc<=6&&!(k==='w'&&(fc!==0||fi!==0))&&!(k==='f'&&(fc>3||fi!==0))&&!(d==='f'&&tc>3)&&!(k===d&&fc===tc);
}
export function replay(ch,trace){
 if(!validChallenge(ch)||!Array.isArray(trace)||trace.length>TRACE_LIMIT)return null;
 let state=deal(ch.seed,ch.suit_map),history=[];
 for(const a of trace){
  if(won(state)||!validAction(a))return null;
  if(a[0]==='u'){if(!history.length)return null;state=history.pop();continue;}
  const next=a[0]==='d'?draw(state):move(state,{kind:kinds[a[0]],col:a[1],index:a[2]},{kind:kinds[a[3]],col:a[4]});
  if(!next)return null;history.push(copy(state));if(history.length>120)history.shift();state=next.state;
 }
 return validate(state)?{state,history}:null;
}
