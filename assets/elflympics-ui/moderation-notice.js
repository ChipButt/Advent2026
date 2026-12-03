(()=>{"use strict";
 const logo=new URL("../elflympics-logo-approved.png",document.currentScript.src).href;
 const contact="jamesbutt.chipin@gmail.com";
 const states={
 suspended:{title:"Account suspended",message:"Your participation in the Elflympics has been temporarily suspended.",tag:"TEMPORARY RESTRICTION",color:"#b66b1e"},
 banned:{title:"Account banned",message:"Your account has been banned from the Elflympics. You can no longer take part.",tag:"ACCOUNT RESTRICTED",color:"#a32b35"},
 disqualified:{title:"You have been disqualified",message:"You have been disqualified from the Elflympics. Your results have been removed from the competition standings.",tag:"COMPETITION DISQUALIFICATION",color:"#a32b35"},
 removed:{title:"Account removed",message:"Your account has been removed from the Elflympics and your results are no longer included in the standings.",tag:"ACCOUNT REMOVED",color:"#a32b35"}
 };
 let dialog,active=null,closing=false;
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 function make(){
  const css=el("style");css.textContent=`
  body.elf-moderation-locked{overflow:hidden!important}
  body.elf-moderation-locked *{animation-play-state:paused!important;transition-duration:0s!important}
  #elfModerationNotice{box-sizing:border-box;width:min(460px,calc(100vw - 28px));max-height:calc(100dvh - 28px);padding:0;margin:auto;border:2px solid #d7ad64;border-radius:20px;background:#122e46;color:#fff;box-shadow:0 18px 70px #071a32a6;font-family:Fredoka,ui-rounded,system-ui,sans-serif;overflow:auto;z-index:2147483647;outline:none}
  #elfModerationNotice::backdrop{background:rgba(5,20,36,.78);backdrop-filter:blur(2px)}
  #elfModerationNotice .elf-moderation-content{padding:25px 24px 24px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:13px}
  #elfModerationNotice .elf-moderation-logo{width:min(190px,70%);height:auto;object-fit:contain;margin:0 auto 0}
  #elfModerationNotice .elf-moderation-icon{display:grid;place-items:center;width:58px;height:58px;border:2px solid #f1ce91;border-radius:50%;background:var(--notice-color);font-size:33px;font-weight:700;color:#fff}
  #elfModerationNotice .elf-moderation-kicker{font-size:11px;letter-spacing:.14em;font-weight:650;color:#f5d393}
  #elfModerationNotice h2{font-family:inherit;font-size:clamp(25px,6vw,31px);line-height:1.12;margin:0;font-weight:650;color:#fff}
  #elfModerationNotice .elf-moderation-message{font-family:inherit;font-size:16px;line-height:1.55;margin:0;white-space:pre-wrap;overflow-wrap:anywhere;color:#f7fafc;max-width:100%}
  #elfModerationNotice .elf-moderation-until{font-size:13px;color:#ffe2aa;background:#28465c;border:1px solid #65768a;border-radius:9px;padding:9px 12px;line-height:1.4}
  #elfModerationNotice .elf-moderation-appeal{box-sizing:border-box;margin-top:3px;padding:14px 12px 0;border-top:1px solid #5c7184;width:100%;font-family:inherit;color:#dce8f2;font-size:13px;line-height:1.55}
  #elfModerationNotice a{display:block;margin-top:6px;color:#ffe0a3;font-size:14px;overflow-wrap:anywhere;text-decoration:underline;font-weight:600}
  #elfModerationNotice .elf-moderation-foot{font-size:11px;color:#adbfcc;margin:0}
  @media(max-width:360px){#elfModerationNotice .elf-moderation-content{padding:18px 14px;gap:10px}#elfModerationNotice .elf-moderation-logo{width:150px}#elfModerationNotice .elf-moderation-message{font-size:14px}}
  `;document.head.append(css);
  dialog=el("dialog");dialog.id="elfModerationNotice";dialog.setAttribute("aria-labelledby","elfModerationTitle");dialog.setAttribute("aria-describedby","elfModerationMessage");dialog.setAttribute("aria-modal","true");dialog.tabIndex=-1;
  dialog.addEventListener("cancel",e=>e.preventDefault());
  dialog.addEventListener("close",()=>{if(active&&!closing&&!dialog.open){try{dialog.showModal();}catch{}}});
  document.body.append(dialog);return dialog;
 }
 function show(data){
  const info=states[data?.status];if(!info)return;
  active=data;const d=dialog||make();d.style.setProperty("--notice-color",info.color);
  const content=el("div","elf-moderation-content");
  const img=el("img","elf-moderation-logo");img.src=logo;img.alt="Elflympics 2026";content.append(img);
  const mark=el("div","elf-moderation-icon","!");mark.setAttribute("aria-hidden","true");content.append(mark,el("div","elf-moderation-kicker",info.tag));
  const title=el("h2","",info.title);title.id="elfModerationTitle";content.append(title);
  const message=el("p","elf-moderation-message",String(data.message||info.message));message.id="elfModerationMessage";content.append(message);
  if(data.status==="suspended"&&data.until){const until=new Date(data.until);if(Number.isFinite(until.getTime()))content.append(el("div","elf-moderation-until","Suspended until "+new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/London",dateStyle:"long",timeStyle:"short"}).format(until)+" (UK time)"));}
  const appeal=el("div","elf-moderation-appeal","If you believe this decision has been made unfairly, please contact the Elflympics organiser.");const email=el("a","",contact);email.href="mailto:"+contact+"?subject="+encodeURIComponent("Elflympics account appeal");appeal.append(email);content.append(appeal,el("p","elf-moderation-foot","This notice will remain until your restriction is lifted."));
  d.replaceChildren(content);document.body.classList.add("elf-moderation-locked");
  if(!d.open)d.showModal();d.focus({preventScroll:true});
 }
 function clear(){active=null;closing=true;document.body.classList.remove("elf-moderation-locked");if(dialog?.open)dialog.close();closing=false;}
 window.ElfModerationNotice={show,clear,states,contact,isOpen:()=>!!active};
})();