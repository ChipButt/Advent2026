/* Native paid purchase acknowledgement, rendered only after a confirmed server response. */
(()=>{"use strict";
const css=`
dialog.elf-purchase-receipt{position:fixed;inset:0;margin:auto;width:min(340px,calc(100vw - 28px));max-width:none;max-height:min(86dvh,600px);padding:0!important;border:2px solid #c9ae6f!important;border-radius:18px!important;background:#fffaf1!important;color:#234939!important;box-shadow:0 12px 40px #102e36aa;box-sizing:border-box;overflow:auto;font-family:Fredoka,system-ui,sans-serif;text-align:center}
dialog.elf-purchase-receipt::backdrop{background:#183b38a3}
.elf-purchase-receipt .purchase-receipt-body{padding:18px 18px 15px;display:grid;gap:12px;justify-items:stretch}
.elf-purchase-receipt .purchase-receipt-check{width:43px;height:43px;border-radius:50%;background:#276b47;border:2px solid #bdd5ad;box-shadow:0 2px 0 #17472f;display:grid;place-items:center;margin:auto}
.elf-purchase-receipt .purchase-receipt-check svg{width:24px;height:24px;display:block}
.elf-purchase-receipt h2{font:750 23px/1.15 Fredoka,system-ui,sans-serif!important;color:#234d39!important;margin:0!important;padding:0!important;text-align:center!important}
.elf-purchase-receipt .purchase-receipt-items{display:grid;gap:6px;max-height:min(28dvh,180px);overflow:auto;padding:2px 0}
.elf-purchase-receipt .purchase-receipt-line{display:grid;grid-template-columns:58px 1fr auto;align-items:center;text-align:left;gap:9px;padding:6px 8px;background:#f7f1e3;border:1px solid #d7c9ac;border-radius:10px}
.elf-purchase-receipt .purchase-receipt-art{width:58px;height:58px;display:grid;place-items:center;overflow:hidden}
.elf-purchase-receipt .purchase-receipt-art>img,.elf-purchase-receipt .purchase-receipt-art>svg,.elf-purchase-receipt .purchase-receipt-art>canvas{width:100%;height:100%;object-fit:contain;display:block}
.elf-purchase-receipt .purchase-receipt-art>div{width:100%;height:100%;display:grid;place-items:center}
.elf-purchase-receipt .purchase-receipt-art img,.elf-purchase-receipt .purchase-receipt-art svg{max-width:100%;max-height:100%;object-fit:contain}
.elf-purchase-receipt .purchase-receipt-line strong{font-size:15px;color:#294838;line-height:1.12;overflow-wrap:anywhere}
.elf-purchase-receipt .purchase-receipt-quantity{font-size:16px;color:#264b39;font-weight:700}
.elf-purchase-receipt .purchase-receipt-totals{margin:0;border-top:1px dashed #b3a58a;padding-top:9px;display:grid;gap:7px;text-align:left;font-size:14px}
.elf-purchase-receipt .purchase-receipt-totals>div{display:flex;justify-content:space-between;align-items:center;gap:8px}
.elf-purchase-receipt .purchase-receipt-totals dt,.elf-purchase-receipt .purchase-receipt-totals dd{margin:0}
.elf-purchase-receipt .purchase-receipt-totals dd{display:flex;align-items:center;gap:5px;color:#563780;font-weight:750;font-variant-numeric:tabular-nums}
.elf-purchase-receipt .purchase-receipt-totals img{width:29px;height:22px;object-fit:contain}
.elf-purchase-receipt button.purchase-receipt-done{display:block!important;min-height:48px!important;width:100%!important;margin:0!important;padding:8px!important;border:2px solid #174a33!important;border-radius:10px!important;background:#286c49!important;color:#fffef7!important;box-shadow:0 2px 0 #153d2c!important;font:750 17px Fredoka,system-ui,sans-serif!important;text-shadow:none!important}
.elf-purchase-receipt button.purchase-receipt-done:before,.elf-purchase-receipt button.purchase-receipt-done:after{display:none!important;content:none!important}
.elf-purchase-receipt button.purchase-receipt-done:focus-visible{outline:3px solid #b78b40;outline-offset:2px}
`;
let active=null;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n};
function show({title="Purchase complete",items=[],cost,balance,ammo,ticketIcon,snowIcon,currency="Tickets",recipient,onDone}={}){
 if(active?.open)return active;
 if(!document.getElementById("elfPurchaseReceiptCss")){const style=el("style");style.id="elfPurchaseReceiptCss";style.textContent=css;document.head.append(style)}
 const d=el("dialog","elf-purchase-receipt");d.setAttribute("aria-labelledby","elfPurchaseReceiptTitle");d.setAttribute("aria-modal","true");
 const body=el("div","purchase-receipt-body"),check=el("div","purchase-receipt-check");check.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17l9-10" fill="none" stroke="#fffdf2" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';check.setAttribute("aria-hidden","true");body.append(check);
 const h=el("h2","",title);h.id="elfPurchaseReceiptTitle";body.append(h);
 const list=el("div","purchase-receipt-items");for(const item of items){const row=el("div","purchase-receipt-line"),art=el("div","purchase-receipt-art");try{if(item.art instanceof Node)art.append(item.art);else if(typeof item.art==="string"&&item.art){const img=el("img");img.src=item.art;img.alt="";art.append(img)}}catch{}row.append(art,el("strong","",item.name),el("span","purchase-receipt-quantity","×"+(item.qty??1)));list.append(row)}body.append(list);
 const totals=el("dl","purchase-receipt-totals");function line(label,value,icon){if(value===undefined||value===null||!Number.isSafeInteger(Number(value)))return;const row=el("div"),dd=el("dd");if(icon){const img=el("img");img.src=icon;img.alt="";dd.append(img)}dd.append(document.createTextNode(String(value)));row.append(el("dt","",label),dd);totals.append(row)}
 const icon=currency==="Tickets"?ticketIcon:snowIcon;line("Order total · "+currency,cost,icon);line(currency+" remaining",balance,icon);line("Snowballs now",ammo,snowIcon);if(recipient){const row=el("div");row.append(el("dt","","Sent to"),el("dd","",recipient));totals.append(row)}body.append(totals);
 const done=el("button","purchase-receipt-done","Done");done.type="button";done.id="elfPurchaseReceiptDone";done.disabled=true;body.append(done);d.append(body);document.body.append(d);active=d;
 let ready=false,finished=false;const finish=()=>{if(!ready||finished)return;finished=true;d.close()};done.onclick=finish;d.addEventListener("cancel",e=>{e.preventDefault();finish()});
 d.addEventListener("close",()=>{if(active===d)active=null;d.remove();if(finished)onDone?.();},{once:true});
 d.showModal();setTimeout(()=>{if(d.open){ready=true;done.disabled=false;done.focus({preventScroll:true})}},400);return d;
}
window.ElfPurchaseReceipt=Object.freeze({show});})();
