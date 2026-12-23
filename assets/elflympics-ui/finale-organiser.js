/* Special Grand Finale organiser announcement. Ordinary messages remain plain text.
   Matching both fields avoids interpreting any other message as markup. */
(()=>{"use strict";
 const title="Elflympics 2026 – The Grand Finale",body="Christmas Eve – The Grand Finale\n\nAfter 24 days of competition and festive fun, the first-ever Elflympics is coming to an end.\n\nEVENT 24 · THE FINAL DAY\nChristmas Village Hunt\nThe final event unlocks on Christmas Eve. You’ll also have one last chance to start any remaining official events.\n\nTHE OFFICIAL CUT-OFF\nMidnight UK · Christmas Eve\nNo new official attempts can be started.\n\n12:30am UK · Christmas Day\nAttempts already underway must be completed and their scores submitted by then. The final standings will be locked.\n\nClosing Ceremony\nFROM 12:30AM UK · CHRISTMAS DAY\n\n• The gold, silver and bronze medallists\n• Special awards for achievements throughout the competition\n• Your personalised Elflympics 2026 wrap-up\n• A celebratory fireworks display\n\nThere’s no need to stay awake. You can enjoy the ceremony at your leisure on Christmas Day.\n\nThank you for making our first Elflympics so special. Good luck in your final events, and may the best elf win!\n\nThe Elflympics Organising Committee";
 const states=new WeakMap();
 const get=(dialog,id)=>dialog.querySelector("#"+id);
 function reset(dialog){
  if(!dialog)return;states.delete(dialog);dialog.classList.remove("finale-organiser");
  const view=get(dialog,"competitorFinaleAnnouncement"),head=get(dialog,"competitorMessageTitle"),message=get(dialog,"competitorMessageBody"),ack=get(dialog,"competitorMessageAck"),back=get(dialog,"competitorFinaleBack");
  if(view)view.hidden=true;if(head)head.hidden=false;if(message)message.hidden=false;if(back){back.hidden=true;back.onclick=null;}if(ack)ack.textContent="Got it";
  dialog.setAttribute("aria-labelledby","competitorMessageTitle");dialog.setAttribute("aria-describedby","competitorMessageBody");
 }
 function show(dialog,page,focus=false){
  const state=states.get(dialog);if(!state)return;
  state.page=page;
  for(let i=1;i<=2;i++){const section=get(dialog,"competitorFinalePage"+i);section.hidden=i!==page;section.inert=i!==page;}
  const heading=get(dialog,"competitorFinaleHeading"+page);dialog.setAttribute("aria-labelledby",heading.id);
  get(dialog,"competitorFinaleSteps").textContent="PAGE "+page+" OF 2";
  get(dialog,"competitorFinaleBack").hidden=page===1;
  get(dialog,"competitorMessageAck").textContent=page===1?"Next ›":"Got it";
  if(focus){dialog.querySelector(".modal").scrollTop=0;heading.focus({preventScroll:true});}
 }
 function open(dialog,message){
  reset(dialog);
  if(message?.title!==title||message?.body!==body)return false;
  const view=get(dialog,"competitorFinaleAnnouncement"),back=get(dialog,"competitorFinaleBack");
  if(!view||!back)return false;
  states.set(dialog,{page:1});dialog.classList.add("finale-organiser");view.hidden=false;
  get(dialog,"competitorMessageTitle").hidden=true;get(dialog,"competitorMessageBody").hidden=true;
  dialog.removeAttribute("aria-describedby");
  back.onclick=()=>{if(states.get(dialog)?.page===2&&!get(dialog,"competitorMessageAck").disabled)show(dialog,1,true);};
  show(dialog,1);return true;
 }
 // true consumes the click exclusively for page navigation. Only page two acknowledges.
 function advance(dialog){const state=states.get(dialog);if(!state||state.page!==1)return false;if(!get(dialog,"competitorMessageAck").disabled)show(dialog,2,true);return true;}
 window.ElfFinaleAnnouncement=Object.freeze({open,advance,reset,message:()=>({title,body})});
})();