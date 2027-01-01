/* Tester-only UI. Selected month is a transient preview choice, not a clock
   override and never an account, wallet, score, or production entitlement. */
(()=>{
 "use strict";
 let currentOwner=null,selected=null,activeDialog=null,allowed=null,nativeMonth=null,synthetic=null;
 const calendar=()=>window.ElfSeasonCalendar;
 function clear(){
  currentOwner=null;selected=null;allowed=null;nativeMonth=null;synthetic=null;
  if(activeDialog){const d=activeDialog;activeDialog=null;d.remove();}
 }
 function isAllowed(){try{return allowed?.()===true;}catch{return false;}}
 function open(owner,check,openJanuary,openNative){
  if(typeof check!=="function"||check()!==true||!calendar()?.canPreview({
   origin:location.origin,config:window.ELFLYMPICS_CONFIG,owner,profileId:owner,current:true
  }))return false;
  if(currentOwner!==owner){clear();currentOwner=owner;}
  allowed=check;
  if(activeDialog?.open)return false;
  const d=document.createElement("dialog");d.id="seasonPreviewDialog";d.className="dialog season-preview";
  d.setAttribute("aria-labelledby","seasonPreviewHeading");
  d.innerHTML='<div class="modal"><div class="season-preview-head"><span class="kicker dark">WORKSHOP · CHIP TESTER</span><h2 id="seasonPreviewHeading">2027 month previews</h2><p>Choose a month to review it independently. Live follows the UK calendar.</p></div><label for="seasonPreviewMonth">Preview month</label><select id="seasonPreviewMonth"></select><section class="season-preview-status" aria-live="polite"><strong id="seasonPreviewState"></strong><p id="seasonPreviewCopy"></p></section><div class="season-preview-stage" hidden></div><div class="season-preview-actions"><button type="button" class="primary" id="seasonPreviewOpen" hidden>Open preview</button><button type="button" class="secondary" id="seasonPreviewBack" hidden>Back to months</button><button type="button" class="secondary" id="seasonPreviewClose">Close</button></div></div>';
  const $=sel=>d.querySelector(sel),choose=$("#seasonPreviewMonth"),openButton=$("#seasonPreviewOpen"),stage=$(".season-preview-stage");
  for(const month of calendar().list()){
   const option=document.createElement("option");option.value=month.key;
   option.textContent=month.name+" — "+(month.preview?(month.preview.kind==="existing-january"?"existing Workshop":"ready for review"):"not ready");
   choose.append(option);
  }
  choose.value=calendar().recordFor(selected)?.key||calendar().recordFor(calendar().londonMonthKey())?.key||"2027-01";
  function close(){if(d.open)d.close();if(activeDialog===d)activeDialog=null;d.remove();}
  function paint(){
   if(!isAllowed()){clear();return;}
   selected=choose.value;stage.replaceChildren();stage.hidden=true;delete d.dataset.view;$("#seasonPreviewBack").hidden=true;
   const month=calendar().recordFor(selected),preview=month?.preview;
   if(!month||!preview){
    $("#seasonPreviewState").textContent=(month?.name||"Month")+" · not ready";
    $("#seasonPreviewCopy").textContent="This month has not been built yet. There is nothing playable to preview. The existing Workshop and its player records are unchanged.";
    openButton.hidden=true;return;
   }
   if(preview.kind==="existing-january"){
    $("#seasonPreviewState").textContent="January · existing Workshop";
    $("#seasonPreviewCopy").textContent="January is already available in the ordinary Workshop. Replay the January welcome without recording an acknowledgement.";
    openButton.textContent=nativeMonth?"Return to January":"Preview January Welcome";
   }else{
    $("#seasonPreviewState").textContent=month.name+" · ready for review";
    $("#seasonPreviewCopy").textContent="Preview "+preview.version+". This isolated preview cannot access your player account, tickets or scores.";
    openButton.textContent="Open "+month.name+" preview";
   }
   openButton.hidden=false;
  }
  choose.onchange=paint;
  openButton.onclick=()=>{
   if(!isAllowed()){clear();return;}
   const month=calendar().recordFor(selected),preview=month?.preview;
   if(!preview)return;
   if(preview.kind==="existing-january"){const wasNative=!!nativeMonth;nativeMonth=null;close();if(wasNative)openNative?.();else openJanuary?.();return;}
   if(month.key==="2027-02"&&preview.version==="feb-heart-v1"){nativeMonth=month.key;close();openNative?.();return;}
   if(preview.kind!=="bundle")return;
   // Opaque-origin frame: no cookies/storage of the account, no parent access,
   // no forms, no navigation privileges; no message listener/real API bridge.
   // A future preview must also pass the versioned preview response CSP.
   const frame=document.createElement("iframe");
   frame.title=month.name+" "+preview.version+" isolated preview";
   frame.setAttribute("sandbox","allow-scripts");
   frame.setAttribute("referrerpolicy","no-referrer");
   const url=new URL(preview.entry,document.baseURI);
   url.searchParams.set("month",month.key);url.searchParams.set("version",preview.version);url.searchParams.set("mode","workshop-preview");
   frame.src=url.href;stage.replaceChildren(frame);stage.hidden=false;d.dataset.view="bundle";$("#seasonPreviewBack").hidden=false;
   openButton.hidden=true;
  };
  $("#seasonPreviewBack").onclick=paint;
  $("#seasonPreviewClose").onclick=close;
  d.addEventListener("close",close,{once:true});
  activeDialog=d;document.body.append(d);paint();
  if(activeDialog!==d||!isAllowed())return false;
  d.showModal();return true;
 }
 function nativeSnapshot(){return isAllowed()&&nativeMonth==="2027-02"?{month:nativeMonth,state:synthetic?{...synthetic,earned:[...synthetic.earned]}:null}:null;}
 function saveSynthetic(data){if(!nativeSnapshot()||!data||!["opening","quarter","half","threequarters","full","late","early","stretch","final"].includes(data.fixture))return false;const ints=["day","total","monthPairs","today","runs"];if(!ints.every(k=>Number.isSafeInteger(data[k])&&data[k]>=0)||data.day<1||data.day>28||data.total>1500||data.today>20||data.monthPairs>560||data.runs>10000||typeof data.bonusOpen!=="boolean"||!Array.isArray(data.earned)||!data.earned.every(k=>["glasses","balloon","roses","lantern","golden"].includes(k)))return false;synthetic={fixture:data.fixture,day:data.day,total:data.total,monthPairs:data.monthPairs,today:data.today,runs:data.runs,bonusOpen:data.bonusOpen,earned:[...new Set(data.earned)]};return true;}
 window.ElfSeasonPreview=Object.freeze({open,clear,nativeSnapshot,saveSynthetic});
})();
