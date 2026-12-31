/* Private Kitchen evidence transport. No client-supplied hits or totals. */
(function(){
 const enabled=()=>window!==parent&&((parent.ElfWellnessPreviewAllowed?.()===true&&new URLSearchParams(parent.location.search).get('wellness-evidence')==='1')||window.elfResolutionMayQualify?.('kitchen-recipe')===true);
 let current=null;
 const send=(name,args)=>villageRequest(name,args);
 const signal=(kind,detail)=>window.dispatchEvent(new CustomEvent('elf-kitchen-proof',{detail:{kind,...detail}}));
 const geometry=(board,basket)=>[innerWidth,innerHeight,board.clientWidth,board.clientHeight,basket.offsetWidth,basket.offsetHeight,board.querySelector('.kitchen-fall-item')?.offsetWidth||Math.round(Math.max(46,Math.min(60,innerWidth*.15))),parseFloat(getComputedStyle(basket).bottom)];
 function cancel(reason='left'){
  const s=current;if(s?.finished&&!s.complete&&reason!=='interrupted')return;current=null;if(!s)return;s.cancelled=true;clearTimeout(s.timer);
  if(s.id&&!s.complete){void send('kitchenStep',{p_session_id:s.id,p_seq:s.seq+1,p_frames:[],p_op:'cancel'}).catch(()=>{});signal('cancelled',{reason});}
 }
 async function start(base,diet,variant,board,basket){
  if(!enabled())return false;
  if(current?.finished&&!current.complete){for(let i=0;i<25&&current?.finished&&!current.complete;i++)await new Promise(r=>setTimeout(r,100));if(current?.finished&&!current.complete)return false;}
  cancel();const geo=geometry(board,basket),s={geo,seq:0,frames:[],pending:true,finished:false,complete:false};current=s;
  try{
   const res=await send('kitchenStart',{p_base:base,p_diet:diet,p_variant:variant,p_geometry:geo,p_rules:"kitchen-exact-v2"});
   if(!res?.accepted||!res.session_id||res.seed!==137||!['kitchen-exact-v1','kitchen-exact-v2'].includes(res.rules)){if(current===s)current=null;return false;}
   s.id=res.session_id;
   if(current!==s||s.cancelled){void send('kitchenStep',{p_session_id:s.id,p_seq:1,p_frames:[],p_op:'cancel'}).catch(()=>{});return false;}
   s.pending=false;s.last=performance.now();schedule(s);signal('started',{geometry:geo,variant});return true;
  }catch{if(current===s)current=null;return false;}
 }
 function schedule(s,delay=2500){if(current===s&&!s.cancelled&&!s.complete){clearTimeout(s.timer);s.timer=setTimeout(()=>void tick(s),delay);}}
 function frame(t,x,board,basket){
  const s=current;if(!s?.id||s.pending||s.cancelled||s.complete||s.finished)return;
  if(!geometry(board,basket).every((v,i)=>v===s.geo[i])){cancel('geometry-changed');return;}
  // Full RAF input sample, including stationary pot position. Geometry is
  // fixed for the entire proof; collision logic stays in the original game.
  s.frames.push([t,x]);
 }
 async function tick(s){
  if(current!==s||s.cancelled||s.complete||s.sending)return;
  s.sending=true;clearTimeout(s.timer);
  const batch=s.frames.splice(0),final=s.finished,op=final?'finish':'tick';
  if(document.hidden&&!s.finished){cancel('hidden');return;}
  try{
   const res=await send('kitchenStep',{p_session_id:s.id,p_seq:++s.seq,p_frames:batch,p_op:op});
   if(current!==s||s.cancelled)return;
   if(res?.accepted!==true)throw Error(res?.reason||'proof rejected');
   s.last=performance.now();
   if(res.complete===true){s.complete=true;current=null;signal('complete',{proof:res.proof});return;}
   if(final)throw Error('proof incomplete');
  }catch(e){if(current===s){cancel('interrupted');signal('unavailable',{reason:e.message});}return;}
  finally{s.sending=false;}
  schedule(s,s.finished?150:2500);
 }
 function finish(){const s=current;if(!s?.id||s.cancelled||s.complete)return;s.finished=true;if(!s.sending)void tick(s);}
 window.KitchenEvidence=Object.freeze({get enabled(){return enabled()},start,frame,finish,cancel,geometry});
})();
