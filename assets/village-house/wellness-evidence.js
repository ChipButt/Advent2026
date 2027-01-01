/* Opt-in private proof transport; existing practice visuals and local stats
   are never authoritative rewards. No requests without private preview flag. */
(function(){
 const preview=()=>window!==parent&&parent.ElfWellnessPreviewAllowed?.()===true&&new URLSearchParams(parent.location.search).get('wellness-evidence')==='1';
 const enabled=activity=>preview()||window.elfResolutionMayQualify?.(activity==='relax'?'sauna-relax':'gym-workout')===true||(activity==='run'&&window.elfResolutionMayQualify?.('gym-stamina')===true)||(activity==='lift'&&window.elfResolutionMayQualify?.('gym-strength')===true);
 let current=null,lastStartReason=null;
 const send=(name,args)=>villageRequest(name,args);
 const signal=(kind,detail)=>window.dispatchEvent(new CustomEvent('elf-wellness-proof',{detail:{kind,...detail}}));
 function cancel(reason='left'){
  const s=current;if(s?.finished&&!s.complete&&reason!=='interrupted')return;current=null;if(!s)return;clearTimeout(s.timer);s.cancelled=true;
  if(s.id&&!s.complete)void send('wellnessStep',{p_session_id:s.id,p_seq:s.seq+1,p_events:[],p_op:'cancel'}).catch(()=>{});
  if(s.id&&!s.complete)signal('cancelled',{activity:s.activity,reason});
 }
 async function start(activity,required=false){
  lastStartReason=null;if(!required&&!enabled(activity)){lastStartReason="not-selected";return false;}
  if(current?.finished&&!current.complete){for(let i=0;i<25&&current?.finished&&!current.complete;i++)await new Promise(r=>setTimeout(r,100));if(current?.finished&&!current.complete){lastStartReason="pending";return false;}}
  cancel();const s={activity,seq:0,events:[],pending:true,cancelled:false,complete:false,finished:false};current=s;
  try{
   const result=await send('wellnessStart',{p_activity:activity});
   if(result?.accepted!==true||!result.session_id){lastStartReason=result?.reason||"unavailable";if(current===s)current=null;return false;}
   s.id=result.session_id;
   if(current!==s||s.cancelled){void send('wellnessStep',{p_session_id:s.id,p_seq:1,p_events:[],p_op:'cancel'}).catch(()=>{});return false;}
   s.start=performance.now();s.pending=false;s.last=s.start;
   schedule(s);signal('started',{activity});return true;
  }catch{lastStartReason="connection";if(current===s)current=null;return false;}
 }
 function schedule(s,delay=2500){if(current===s&&!s.cancelled&&!s.complete){clearTimeout(s.timer);s.timer=setTimeout(()=>void tick(s),delay);}}
 async function tick(s){
  if(current!==s||s.cancelled||s.complete||s.sending)return;
  s.sending=true;clearTimeout(s.timer);
  if(!s.id||(document.hidden&&!s.finished)){cancel('hidden');return;}
  const batch=s.events.splice(0),op=s.activity==='relax'&&s.finished?'finish':'tick';
  const p={p_session_id:s.id,p_seq:++s.seq,p_events:batch,p_op:op};
  try{
   let result;try{result=await send('wellnessStep',p);}catch(error){
    // A lost response might already have committed this exact batch. Retry
    // its same sequence and offsets once; SQL is idempotent for that sequence.
    await new Promise(r=>setTimeout(r,300));if(current!==s||s.cancelled)return;result=await send('wellnessStep',p);
   }
   if(current!==s||s.cancelled)return;
   if(result?.accepted!==true)throw Error(result?.reason||'proof rejected');
   s.last=performance.now();
   if(result.complete){s.complete=true;signal('complete',{activity:s.activity,result});current=null;return;}
   if(s.finished&&s.activity!=='relax'&&s.events.length===0)throw Error('proof incomplete');
  }catch(e){if(current===s){cancel('interrupted');signal('unavailable',{activity:s.activity});}return;}
  finally{s.sending=false;}
  schedule(s,s.finished?350:2500);
 }
 function event(activity,at=performance.now()){
  const s=current;if(s?.activity!==activity||!s.id||s.cancelled||s.complete||s.finished)return;
  s.events.push(Math.floor(at-s.start));
 }
 function finish(activity){
  const s=current;if(s?.activity!==activity||!s.id||s.cancelled||s.complete)return;
  s.finished=true;if(!s.sending)schedule(s,Math.max(150,150-(performance.now()-s.last)));
 }
 window.WellnessEvidence=Object.freeze({get enabled(){return ["run","lift","jump","relax"].some(enabled)},eligible:enabled,startReason:()=>lastStartReason,start,event,finish,cancel,pending:()=>!!current?.pending,
  activity:()=>current?.activity||null,interruptibleActivity:()=>current&&!current.finished&&!current.complete?current.activity:null});
})();
