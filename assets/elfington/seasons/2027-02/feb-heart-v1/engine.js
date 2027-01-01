/* Deterministic February review engine. No APIs, storage, wall-clock override,
   reward wallet or live authority. Values are provisional for playtesting. */
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;else root.FebruaryHeart=api;
})(typeof window==="undefined"?globalThis:window,function(){
 "use strict";
 const RULES=Object.freeze({goal:1000,dailyCap:20,stretch:1500,qualification:5,seconds:45,arrows:18,days:28});
 const MILESTONES=Object.freeze([
  Object.freeze({key:"glasses",at:250,percent:25,name:"Heart sunglasses",art:"reward-glasses.svg"}),
  Object.freeze({key:"balloon",at:500,percent:50,name:"Heart balloons",art:"reward-balloon.svg"}),
  Object.freeze({key:"roses",at:750,percent:75,name:"Rose planter",art:"reward-roses.svg"}),
  Object.freeze({key:"lantern",at:1000,percent:100,name:"Heartkeeper lantern",art:"reward-lantern.svg"})
 ]);
 const BONUS=Object.freeze({key:"golden",at:1500,percent:150,name:"Golden Heart statue",art:"reward-golden.svg"});
 const SYMBOLS=Object.freeze([
  Object.freeze({key:"star",label:"Star",color:"#9a6a26",light:"#fff0b4",path:"M12 2.5l2.75 5.6 6.2.9-4.5 4.4 1.05 6.2L12 16.7l-5.5 2.9 1.05-6.2-4.5-4.4 6.2-.9Z"}),
  Object.freeze({key:"flower",label:"Flower",color:"#b44f72",light:"#fce2ec",path:"M12 7.7C7-.2 2.1 5.2 7.1 10.1C-2.1 10.7.8 18.6 8.7 15.2C7.1 24 16.9 24 15.3 15.2C23.2 18.6 26.1 10.7 16.9 10.1C21.9 5.2 17-.2 12 7.7Z M12 10.1a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"}),
  Object.freeze({key:"moon",label:"Moon",color:"#456c9b",light:"#dce9ff",path:"M15.3 2.1C6.8.2 1.5 6.6 2.4 13.6C3.7 22.6 15 25 21.7 17.8C11.7 18.8 6.7 9.2 15.3 2.1Z"}),
  Object.freeze({key:"leaf",label:"Leaf",color:"#397253",light:"#e1f5cf",path:"M21 3Q20.9 15 13 19Q7.4 22.1 4.9 17.8Q.5 13 6 8.3Q12 3.4 21 3Z M4 21L16 8"}),
  Object.freeze({key:"bell",label:"Bell",color:"#8e619e",light:"#efddfb",path:"M11 3H13V5Q18 5.6 18 12L20 16H4L6 12Q6 5.6 11 5Z M9.5 19Q12 23 14.5 19Z"}),
  Object.freeze({key:"diamond",label:"Diamond",color:"#a95042",light:"#ffe0c6",path:"M12 2L22 9 12 22 2 9Z M2 9H22M7 9L12 22 17 9"})
 ]);
 const symbol=key=>SYMBOLS.find(s=>s.key===key);
 const FIXTURES=Object.freeze({
  opening:Object.freeze({label:"Opening day",day:1,total:0,monthPairs:0,today:0,bonusOpen:false}),
  quarter:Object.freeze({label:"One pair before 25%",day:7,total:249,monthPairs:4,today:0,bonusOpen:false}),
  half:Object.freeze({label:"One pair before 50%",day:13,total:499,monthPairs:8,today:0,bonusOpen:false}),
  threequarters:Object.freeze({label:"One pair before 75%",day:19,total:749,monthPairs:11,today:0,bonusOpen:false}),
  full:Object.freeze({label:"One pair before 100% (early)",day:24,total:999,monthPairs:17,today:0,bonusOpen:false}),
  early:Object.freeze({label:"Heart full early",day:24,total:1000,monthPairs:18,today:0,bonusOpen:true}),
  stretch:Object.freeze({label:"Stretch goal complete",day:27,total:1500,monthPairs:23,today:0,bonusOpen:true}),
  late:Object.freeze({label:"Late joiner at 50%",day:15,total:500,monthPairs:0,today:0,bonusOpen:false}),
  final:Object.freeze({label:"One pair before 100% (last day)",day:28,total:999,monthPairs:10,today:0,bonusOpen:false})
 });
 const integer=(n,min,max)=>Math.min(max,Math.max(min,Math.floor(Number(n)||0)));
 function rewardRows(state){
  const rows=MILESTONES.map(item=>({...item,reached:state.total>=item.at,earned:state.earned.includes(item.key)}));
  if(state.bonusOpen)rows.push({...BONUS,reached:state.total>=BONUS.at,earned:state.earned.includes(BONUS.key)});
  return rows;
 }
 function reconcile(state){
  const added=[];
  if(state.monthPairs<RULES.qualification)return added;
  for(const item of rewardRows(state))if(item.reached&&!state.earned.includes(item.key)){state.earned.push(item.key);added.push(item.key);}
  return added;
 }
 function community(fixture="opening"){
  const f=FIXTURES[fixture]||FIXTURES.opening,state={fixture:FIXTURES[fixture]?fixture:"opening",day:f.day,total:f.total,monthPairs:f.monthPairs,today:f.today,bonusOpen:f.bonusOpen,earned:[],runs:0};
  reconcile(state);return state;
 }
 function nextDay(state){
  if(state.day>=RULES.days)return false;
  state.day++;state.today=0;return true;
 }
 function rng(round){
  round.rng=(Math.imul(round.rng,1664525)+1013904223)>>>0;
  return round.rng/4294967296;
 }
 function shuffle(round,list){
  const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng(round)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
 }
 function newActor(round,slot,key,avoid=[]){
  const artChoices=Array.from({length:12},(_,i)=>i).filter(n=>!avoid.includes(n));
  return {id:round.nextId++,slot,key,art:artChoices[Math.floor(rng(round)*artChoices.length)],phase:rng(round)*Math.PI*2,matched:false};
 }
 function newRound(seed=1,aspect=1){
  aspect=Math.max(.25,Math.min(3,Number(aspect)||1));
  const round={aspect,seed:seed>>>0,rng:seed>>>0,nextId:1,elapsed:0,arrows:RULES.arrows,pairs:0,misses:0,streak:0,bestStreak:0,score:0,selected:null,actors:[],slots:6,pending:[],trace:[],finished:false,settled:false};
  const keys=shuffle(round,SYMBOLS.map(s=>s.key)).slice(0,3);
  const cards=shuffle(round,keys.flatMap(key=>[key,key]));
  cards.forEach((key,slot)=>round.actors.push(newActor(round,slot,key,round.actors.map(a=>a.art))));
  return round;
 }
 function chooseFreshSymbol(round){
  const occupied=new Set(round.actors.filter(a=>!a.matched).map(a=>a.key));
  const keys=SYMBOLS.filter(s=>!occupied.has(s.key));
  return keys[Math.floor(rng(round)*keys.length)].key;
 }
 function advance(round,elapsed){
  if(round.finished)return;
  round.elapsed=Math.max(round.elapsed,integer(elapsed,0,RULES.seconds*1000));
  for(const item of round.pending.filter(p=>p.at<=round.elapsed)){
   const gone=new Set(item.ids);round.actors=round.actors.filter(a=>!gone.has(a.id));
   const key=chooseFreshSymbol(round);
   for(const slot of item.slots)round.actors.push(newActor(round,slot,key,round.actors.map(a=>a.art)));
   if(round.pairs>=3&&round.slots===6){
    round.slots=8;const extra=chooseFreshSymbol(round);
    for(const slot of [6,7])round.actors.push(newActor(round,slot,extra,round.actors.map(a=>a.art)));
   }
  }
  round.pending=round.pending.filter(p=>p.at>round.elapsed);
 }
 // Stable normalized rectangles; renderer and hit tester use exactly these.
 // Formula depends only on seed, replayed pair count, lane and event time.
 function positions(round,elapsed=round.elapsed){
  const columns=round.slots===8?4:3,seconds=elapsed/1000,speed=1+Math.min(2.2,round.pairs*.19),amplitude=columns===4?.019:.034;
  const width=columns===4?.209:.25,height=Math.min(.335,width*round.aspect*2.05);
  return round.actors.map(actor=>{
   const row=Math.floor(actor.slot/columns),col=actor.slot%columns;
   return {actor,x:(col+.5)/columns+Math.sin(seconds*speed*2.1+actor.phase)*amplitude,y:(row===0?.205:.59)+Math.sin(seconds*speed*2.9+actor.phase)*.02,width,height};
  });
 }
 function hit(round,x,y,elapsed=round.elapsed){
  return positions(round,elapsed).filter(p=>!p.actor.matched&&Math.abs(x-p.x)<=p.width/2&&Math.abs(y-p.y)<=p.height/2)
   .sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))[0]?.actor||null;
 }
 function shoot(round,x,y,elapsed){
  if(round.finished||round.arrows===0||!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>1||y<0||y>1||!Number.isFinite(elapsed)||elapsed<round.elapsed||elapsed>=RULES.seconds*1000)return {type:"ignored"};
  advance(round,elapsed);
  const actor=hit(round,x,y,round.elapsed),selected=round.actors.find(a=>a.id===round.selected&&!a.matched);
  if(actor&&selected&&actor.id===selected.id)return {type:"ignored"};
  round.arrows--;
  let result;
  if(!actor){round.misses++;round.streak=0;round.selected=null;result={type:"miss",x,y};}
  else if(!selected){round.selected=actor.id;result={type:"mark",id:actor.id,key:actor.key,x,y};}
  else if(selected.key!==actor.key){round.misses++;round.streak=0;round.selected=null;result={type:"wrong",id:actor.id,previous:selected.id,key:actor.key,x,y};}
  else{
   round.pairs++;round.streak++;round.bestStreak=Math.max(round.bestStreak,round.streak);round.score+=100+Math.min(4,round.streak-1)*25;
   actor.matched=true;selected.matched=true;round.selected=null;
   round.pending.push({at:round.elapsed+510,ids:[selected.id,actor.id],slots:[selected.slot,actor.slot]});
   result={type:"pair",id:actor.id,previous:selected.id,key:actor.key,x,y,streak:round.streak};
  }
  round.trace.push({t:round.elapsed,x,y,target:actor?.id??null,type:result.type});
  return result;
 }
 function settle(state,round){
  if(round.settled)return null;
  round.finished=true;round.settled=true;state.runs++;
  const credit=Math.min(round.pairs,Math.max(0,RULES.dailyCap-state.today));
  const prior=state.total,wasBonus=state.bonusOpen;
  state.today+=credit;state.monthPairs+=credit;
  if(prior<RULES.goal&&prior+credit>=RULES.goal&&state.day<RULES.days)state.bonusOpen=true;
  state.total=Math.min(state.bonusOpen?RULES.stretch:RULES.goal,prior+credit);
  const unlocked=reconcile(state);
  return {credit,addedToHeart:state.total-prior,pairs:round.pairs,score:round.score,misses:round.misses,bestStreak:round.bestStreak,unlocked,bonusOpened:!wasBonus&&state.bonusOpen,qualified:state.monthPairs>=RULES.qualification,capReached:state.today>=RULES.dailyCap};
 }
 function replay(seed,trace,aspect=1){
  const round=newRound(seed,aspect);
  for(const event of trace){const result=shoot(round,event.x,event.y,event.t);if(result.type!==event.type||(round.trace.at(-1)?.target??null)!==event.target)return null;}
  return round;
 }
 return Object.freeze({RULES,MILESTONES,BONUS,SYMBOLS,FIXTURES,symbol,community,rewardRows,nextDay,newRound,advance,positions,hit,shoot,settle,replay});
});
