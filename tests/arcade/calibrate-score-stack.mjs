import fs from 'node:fs';import {verifyTwoGames,STACK} from '../../supabase/functions/_shared/arcade-two-replay.mjs';
const Game=globalThis.PresentStackEngine.Game;
function gen(seed){let state=seed>>>0;const f=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);f.get=()=>state;return f}
function clone(g){const f=gen(g.random.get()),n=Object.create(Game.prototype);for(const k of Object.keys(g))if(k!=='random')n[k]=structuredClone(g[k]);n.random=f;return n}
const masks=[0,1,2,4,5,6],step=(g,m)=>g.step(1/60,{left:!!(m&1),right:!!(m&2),jump:!!(m&4)});
function evaluate(g,events,style){const p=g.player,b=g.board;const heights=Array.from({length:10},(_,c)=>{const r=b.findIndex(row=>row[c]);return r<0?0:11-r});
 const heightPenalty=Math.max(...heights)*20+heights.reduce((s,h)=>s+h*h,0)*.8;
 const danger=g.incoming.reduce((s,o)=>s+((o.col+1>p.x&&o.col<p.x+.68&&o.y+1<p.y&&p.y-o.y<4)?(4-Math.max(0,p.y-o.y))*150:0),0);
 const push=events.filter(e=>e.type==='push').length,smash=events.filter(e=>e.type==='smash').length;
 let fill=0;for(const row of b.slice(-3)){const n=row.filter(Boolean).length;fill+=n*n;}
 return g.score+g.lives*1500+(g.status==='over'?-6000:0)-heightPenalty-danger+fill*8+push*(style?55:30)+smash*12+(g.powers.shield>0?180:0)-Math.abs(p.x-4.7)*3-p.y*6;
}
const results=[],traces=[];
for(let runIndex=0;runIndex<24;runIndex++){const seed=runIndex%12,early=runIndex>=12;
 const g=new Game(gen(seed));let tick=0,mask=0,recorded=0,actions=[],pushes=0,firstLineTick=null;const horizon=seed<6?36:24,decision=seed<6?12:18;
 while(tick<7200&&g.status==='playing'){
  if(tick%decision===0){
   const choices=masks.map(m=>{const n=clone(g);let ev=[];for(let j=0;j<horizon&&n.status==='playing';j++){step(n,j===0?m:m&3);ev.push(...n.drainEvents())}return {m,s:evaluate(n,ev,seed<6)}}).sort((a,b)=>b.s-a.s);
   const target=early&&g.lines>0?g.incoming.filter(o=>o.y<g.player.y).sort((a,b)=>b.y-a.y)[0]:null;const next=target?(g.player.x+0.34<target.col+.25?2:g.player.x+.34>target.col+.75?1:0):choices[0].m;if(next!==recorded){actions.push([tick,next]);recorded=next;mask=next}
  }else if(mask!==recorded){actions.push([tick,mask]);recorded=mask}
  step(g,mask);if(mask&4)mask&=3;pushes+=g.drainEvents().filter(e=>e.type==='push').length;if(g.lines>0&&firstLineTick===null)firstLineTick=tick;tick++;
 }
 const trace={ticks:tick,actions};let verified=verifyTwoGames(STACK,seed,trace,tick*1000/60+1000);results.push({seed,strategy:early?'seek natural loss after first line':seed<6?'longer lookahead':'shorter lookahead',score:verified.score,ticks:verified.ticks,lines:verified.objective,eligible:verified.eligible,pushes,firstLineTick,scoreRate:Math.round(verified.score*60/Math.max(10,tick/60))});traces.push({seed,trace,verified});
}
console.log(JSON.stringify(results,null,2));fs.writeFileSync('stack-calibration.json',JSON.stringify(results,null,2));fs.writeFileSync('stack-calibration-traces.json',JSON.stringify(traces,null,2));
