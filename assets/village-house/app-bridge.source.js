
function installVillage(){
 if(!conf.isolated)return;
 const host=document.querySelector("#homeView .clubhouse-content");if(!host)return;
 const button=document.createElement("button");button.type="button";button.className="primary full";button.textContent="Elflympics Village";button.style.cssText="margin-bottom:10px;width:100%";host.prepend(button);
 const dlg=document.createElement("dialog");dlg.id="elfVillageDialog";dlg.style.cssText="padding:0;width:min(100vw,1000px);height:100dvh;max-width:100vw;max-height:100dvh;border:0;background:#183f3e;color:white;overflow:hidden";
 const header=document.createElement("div");header.style.cssText="display:flex;justify-content:flex-end;padding:7px;background:#183f3e";const exit=document.createElement("button");exit.type="button";exit.className="secondary";exit.textContent="Exit Village";header.append(exit);dlg.append(header);document.body.append(dlg);
 let frame=null,owner=null;function close(){if(dlg.open)dlg.close();}
 exit.onclick=close;dlg.addEventListener("close",()=>{frame?.remove();frame=null;const old=owner;owner=null;if(winterCurrent(old))void winterRefresh(true);});
 button.onclick=()=>{const id=state.session?.user?.id;if(!id){openAuth("login");return;}if(!winterCurrent(id)){toast("Your competitor profile is still loading. Try again.");return;}if(dlg.open)return;owner=id;frame=document.createElement("iframe");frame.title="Elflympics Village";frame.style.cssText="display:block;border:0;width:100%;height:calc(100% - 54px);background:#183f3e";frame.referrerPolicy="same-origin";frame.src="./assets/village-house/index.html?connected=1";dlg.append(frame);dlg.showModal();};
 window.addEventListener("message",async e=>{
  const target=frame,d=e.data,id=owner;if(!target||e.source!==target.contentWindow||e.origin!==location.origin||!dlg.open||!winterCurrent(id)||d?.type!=="elf-village-request")return;
  if(d.method==="edit-elf"){close();openAvatarEditor();return;}if(d.method==="exit"){close();return;}
  if(typeof d.id!=="string"||d.id.length>100)return;
  const reply=(ok,data)=>{if(frame===target&&owner===id&&dlg.open)target.contentWindow.postMessage({type:"elf-village-reply",id:d.id,ok,...data},location.origin);};
  const methods={directory:"elf_village_directory",store:"elf_village_store",purchase:"elf_village_purchase",look:"elf_village_save_look",cottage:"elf_village_save_cottage"};
  if(!Object.hasOwn(methods,d.method)){reply(false,{error:"Unknown village operation"});return;}
  try{const body=d.args&&typeof d.args==="object"?d.args:{};const result=await api("rpc/"+methods[d.method],{method:"POST",body,expectedOwner:id});if(!winterCurrent(id))return;
   if(d.method==="directory")result.standings=await api("overall_standings?select=*&order=position.asc",{expectedOwner:id});
   if(d.method==="purchase"){const n=Number(result?.balance),w=winterSnapshot(id);if(w&&Number.isSafeInteger(n)&&n>=0){w.balance=n;snowPreviewPaint();}}
   reply(true,{data:result});
  }catch(err){reply(false,{error:err?.message||"Village unavailable"});}
 });
}
installVillage();
