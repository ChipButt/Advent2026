/* A native cabinet stage boundary. The game, not this view, owns timing,
 * the proof checkpoint and both decisions. Only verified score is banked. */
export function createStageChoice({onContinue,onCashout}) {
 const node=document.createElement('section');node.id='arcadeStageChoice';node.hidden=true;
 node.setAttribute('role','dialog');node.setAttribute('aria-modal','true');node.setAttribute('aria-labelledby','stageChoiceTitle');
 node.innerHTML='<div class="stage-choice-card"><h2 id="stageChoiceTitle">STAGE COMPLETE!</h2><strong id="stageChoiceAward">+0 POINTS</strong><div class="stage-choice-totals"><div><small>RUN SCORE</small><strong id="stageChoiceScore">0</strong></div><div><small id="stageChoiceCurrency">TICKETS IF CASHED OUT</small><strong id="stageChoiceTickets">0</strong></div></div><div class="stage-choice-actions"><button type="button" id="stageChoiceContinue">CONTINUE</button><button type="button" id="stageChoiceCashout">CASH OUT</button></div><p role="status" aria-live="polite" id="stageChoiceStatus"></p></div>';
 const css=document.createElement('style');css.textContent=`
 @font-face{font-family:StageChoicePixel;src:url("../../assets/elfington/arcade-pixel.woff") format("woff");font-display:swap}
 #arcadeStageChoice[hidden]{display:none!important}
 #arcadeStageChoice:not([hidden]){position:fixed!important;inset:0!important;display:grid!important;place-items:center!important;padding:12px!important;box-sizing:border-box!important;background:#040d17ee!important;z-index:2147483000!important;touch-action:manipulation!important;overflow:auto!important;color:#ffe7a0!important;font-family:StageChoicePixel,monospace!important}
 #arcadeStageChoice .stage-choice-card{width:min(100%,440px)!important;max-width:100%!important;min-height:300px!important;padding:clamp(20px,6vw,36px) clamp(14px,4vw,28px)!important;background:#102944!important;box-sizing:border-box!important;display:flex!important;flex-direction:column!important;justify-content:center!important;align-items:center!important;gap:18px!important;border:3px solid #d0b76d!important;box-shadow:0 0 0 3px #071524,0 0 0 5px #58728a!important;border-radius:0!important;text-align:center!important}
 #arcadeStageChoice h2{font:clamp(17px,5vw,24px)/1.4 StageChoicePixel,monospace!important;margin:0!important;color:#ffe7a0!important}
 #arcadeStageChoice #stageChoiceAward{color:#a4ebbc!important;font-size:clamp(14px,4vw,21px)!important;line-height:1.2!important}
 #arcadeStageChoice .stage-choice-totals{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important;width:100%!important;padding:7px 0!important;border-block:1px solid #456579!important}
 #arcadeStageChoice .stage-choice-totals>div{display:grid!important;align-content:center!important;justify-items:center!important;gap:7px!important}
 #arcadeStageChoice .stage-choice-totals small{font:10px/1.4 StageChoicePixel,monospace!important;color:#b1d3d7!important}
 #arcadeStageChoice .stage-choice-totals strong{font-size:clamp(18px,5vw,27px)!important;color:#ffe7a0!important}
 #arcadeStageChoice .stage-choice-actions{width:100%!important;display:grid!important;grid-template-columns:1fr 1fr!important;gap:9px!important}
 #arcadeStageChoice .stage-choice-actions button{height:clamp(46px,8vh,58px)!important;min-width:0!important;width:100%!important;margin:0!important;padding:6px 4px!important;font:clamp(11px,3.4vw,15px)/1.2 StageChoicePixel,monospace!important;border:2px solid #ffe4a0!important;background:#dfba61!important;color:#10253d!important;box-shadow:0 3px #06192b!important;border-radius:2px!important;cursor:pointer!important;white-space:normal!important}
 #arcadeStageChoice .stage-choice-actions button:disabled{opacity:.55!important;cursor:default!important}
 #arcadeStageChoice #stageChoiceStatus{min-height:16px!important;line-height:1.3!important;font-size:10px!important;margin:0!important;color:#b3d4de!important}
 @media(max-height:650px){#arcadeStageChoice .stage-choice-card{min-height:245px!important;padding:18px 14px!important;gap:13px!important}}
 `;document.head.append(css);document.body.append(node);
 const el=id=>node.querySelector('#'+id),cont=el('stageChoiceContinue'),cash=el('stageChoiceCashout');
 let blocked=false,oldFocus=null;
 function blockKeys(e){if(node.hidden)return;
  const buttons=[cont,cash].filter(b=>!b.disabled);
  if(e.key==='Tab'){e.preventDefault();if(buttons.length){const i=buttons.indexOf(document.activeElement);buttons[(i+(e.shiftKey?buttons.length-1:1))%buttons.length]?.focus();}}
  if(e.key==='Tab'||e.key==='Escape'||!node.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();return;}
  // Do not deliver a dialog button keyboard action to the world controls.
  e.stopPropagation();
 }
 window.addEventListener('keydown',blockKeys,true);window.addEventListener('keyup',blockKeys,true);
 cont.addEventListener('click',()=>{if(!node.hidden&&!blocked)onContinue()});
 cash.addEventListener('click',()=>{if(!node.hidden&&!cash.disabled)onCashout()});
 function show({title,score,award=0,pending=false,freePlay=false}){
  if(node.hidden)oldFocus=document.activeElement;node.hidden=false;blocked=pending;
  el('stageChoiceTitle').textContent=title;el('stageChoiceAward').textContent=freePlay?'SCORE SAVED · FREE PLAY':'+'+award+' POINTS';
  el('stageChoiceScore').textContent=score.toLocaleString('en-GB');const word=window.elfArcadeRewardWord?.(2,true)||'TICKETS',count=Math.floor(score/10);el('stageChoiceCurrency').textContent=word==='SNOWBALLS'?'SNOWBALLS (UP TO 10/DAY)':'TICKETS IF CASHED OUT';el('stageChoiceTickets').textContent=(window.elfArcadeRewardCount?.(count)??count).toLocaleString('en-GB');
  cont.disabled=pending;cash.disabled=false;cash.textContent=pending?'RETRY CASH OUT':'CASH OUT';el('stageChoiceStatus').textContent=pending?'Cash-out awaiting confirmation.':'';
 }
 return {show,visible:()=>!node.hidden,hide(){node.hidden=true;blocked=false;if(oldFocus?.isConnected&&oldFocus!==document.body)oldFocus.focus({preventScroll:true})},settling(){blocked=true;cont.disabled=cash.disabled=true;cash.textContent='CASHING OUT';el('stageChoiceStatus').textContent='Checking your score…';},retry(){blocked=true;cont.disabled=true;cash.disabled=false;cash.textContent='RETRY CASH OUT';el('stageChoiceStatus').textContent='Result not confirmed. Retry cash out.'}};
}
