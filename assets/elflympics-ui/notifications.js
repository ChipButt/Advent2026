/* Device-based opt-in, never prompt automatically. No app-cache changes. */
(()=>{
 "use strict";
 const API="https://elflympics-push.goldplushighdefinition.workers.dev";
 const TOKEN="elflympics-push-device-v1",workshop=location.hostname==="elflympics-workshop-2026.pages.dev";
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
 const installed=()=>navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;
 const support=()=>window.isSecureContext&&"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
 const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),c=>c.charCodeAt(0));
 let enabled=false,busy=false,loaded=false,registration=null,publicKey=null,token=null,error="",loading=null,unsupported="";
 const tokenForDevice=()=>{let t=localStorage.getItem(TOKEN);if(!t||!/^[A-Za-z0-9_-]{43}$/.test(t)){t=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");localStorage.setItem(TOKEN,t);}return t};
 let accountProvider=null,accountRevision=0,linkChain=Promise.resolve(),lastLink=null;
 function deviceKind(){
  const ua=navigator.userAgent||"",platform=navigator.platform||"";
  if(/iPad/.test(ua)||(platform==="MacIntel"&&navigator.maxTouchPoints>1))return "iPad";
  if(/iPhone|iPod/.test(ua))return "iPhone";
  if(/Android/.test(ua))return "Android";
  if(/Windows/.test(ua))return "Windows";
  if(/Mac/.test(ua)||/Mac/.test(platform))return "Mac";
  if(/Linux/.test(ua))return "Linux";
  return "Other";
 }
 function syncLink(){
  const revision=accountRevision,provider=accountProvider;
  if(workshop||!provider||!enabled||!token||!registration)return Promise.resolve();
  linkChain=linkChain.catch(()=>{}).then(async()=>{
   if(revision!==accountRevision||!enabled||Notification.permission!=="granted")return;
   const sub=await registration.pushManager.getSubscription();
   if(!sub)return;
   const mode=installed()?"Installed app":"Browser",signature=revision+"|"+sub.endpoint+"|"+mode;
   if(lastLink?.signature===signature&&Date.now()-lastLink.at<300000)return;
   const access=await provider();
   if(!access||revision!==accountRevision||!enabled)return;
   const response=await fetch(API+"/link",{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json",Authorization:"Bearer "+access},body:JSON.stringify({token,endpoint:sub.endpoint,device_kind:deviceKind(),device_mode:mode})});
   if(response.ok&&revision===accountRevision)lastLink={signature,at:Date.now()};
  }).catch(()=>{});
  return linkChain;
 }
 function setAccount(provider){
  accountProvider=typeof provider==="function"?provider:null;accountRevision++;lastLink=null;
  if(workshop||!accountProvider)return;
  try{if(support()&&Notification.permission==="granted"&&localStorage.getItem(TOKEN)){void init(true).then(syncLink).catch(()=>{});}}catch{}
 }
 async function call(path,data){const response=await fetch(API+path,data?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...data,token}),cache:"no-store"}:{cache:"no-store"});const result=await response.json();if(!response.ok)throw Error(result.error||"Notifications unavailable");return result}
 function paint(){
  for(const panel of document.querySelectorAll("[data-elf-notifications]")){
   const btn=panel.querySelector("[data-push-toggle]"),status=panel.querySelector("[data-push-status]"),test=panel.querySelector("[data-push-test]");
   btn.setAttribute("aria-checked",String(enabled));btn.dataset.enabled=String(enabled);btn.querySelector(".push-state").textContent=enabled?"On":"Off";
   btn.disabled=busy||(!loaded&&!unsupported);status.textContent=error||unsupported||(busy?"Updating…":"");status.hidden=!status.textContent;
   if(test){test.hidden=!workshop||!enabled;test.disabled=busy}
  }
 }
 async function init(force=false){
  if(loading)return loading;if(loaded&&!force){paint();return}
  loading=(async()=>{
   unsupported="";error="";
   if(ios&&!installed()){unsupported="Install "+(document.documentElement.classList.contains("elfington-world")?"Elfington":"Elflympics")+" on your Home Screen to enable notifications.";loaded=true;enabled=false;paint();return}
   if(!support()){unsupported="Notifications are not supported on this device or browser.";loaded=true;enabled=false;paint();return}
   try{
    token=tokenForDevice();
    await navigator.serviceWorker.register("./elf-push-sw.js",{scope:"./",updateViaCache:"none"});
    registration=await navigator.serviceWorker.ready;
    publicKey=(await call("/key")).key;
    const sub=await registration.pushManager.getSubscription();
    const state=await call("/status",{endpoint:sub?.endpoint||""});
    enabled=Notification.permission==="granted"&&!!sub&&state.enabled&&state.endpointMatches;
    if(!enabled&&state.enabled&&(!sub||Notification.permission!=="granted"))await call("/unsubscribe",{});
    if(enabled)void syncLink();
    if(Notification.permission==="denied")unsupported="Notifications are blocked. Allow them in your device settings.";
   }catch(e){error="Could not check notifications. Tap to retry."}
   loaded=true;paint();
  })().finally(()=>loading=null);return loading
 }
 async function toggle(){
  if(busy)return;
  if(unsupported){if(ios&&!installed()){document.getElementById("profileInstall")?.click()}else paint();return}
  if(!loaded||!registration||!publicKey){await init(true);return}
  busy=true;error="";paint();
  try{
   if(enabled){
    // Disable at the server first. If offline, unsubscribe locally anyway.
    let serverOff=false,localOff=false;
    try{await call("/unsubscribe",{});serverOff=true}catch{}
    try{const sub=await registration.pushManager.getSubscription();localOff=!sub||await sub.unsubscribe()}catch{}
    if(!serverOff&&!localOff)throw Error("Could not turn notifications off. Try again.");
    enabled=false;lastLink=null;if(!serverOff)error="Disabled on this device. Server cleanup will retry when online.";
   }else{
    const permission=Notification.permission==="granted"?"granted":await Notification.requestPermission();
    if(permission!=="granted"){enabled=false;unsupported=permission==="denied"?"Notifications are blocked. Allow them in your device settings.":"";error=permission==="default"?"Permission was not granted.":"";return}
    let sub=await registration.pushManager.getSubscription();
    if(!sub)sub=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(publicKey)});
    try{const state=await call("/subscribe",{subscription:sub.toJSON()});enabled=state.enabled===true;if(enabled){lastLink=null;void syncLink();}}
    catch(e){await sub.unsubscribe().catch(()=>{});throw e}
   }
  }catch(e){error=e.message||"Could not update notifications. Please try again."}
  finally{busy=false;paint()}
 }
 async function test(){if(!enabled||busy||!workshop)return;busy=true;error="";paint();try{await call("/test",{});error="Test notification accepted by push provider."}catch(e){error=e.message}finally{busy=false;paint()}}
 function buildPanel(preview=false){
  const panel=document.createElement("div");panel.dataset.elfNotifications="";
  panel.innerHTML='<button type="button" class="secondary profile-action notification-toggle" role="switch" aria-checked="false" data-push-toggle><span>Notifications</span><span class="push-state">Off</span></button><p class="push-status" role="status" data-push-status hidden></p>'+(workshop&&!preview?'<button type="button" class="secondary profile-action" data-push-test hidden>Send Test Notification</button>':"");
  return panel;
 }
 function mount(host){
  if(!host||host.querySelector("[data-elf-notifications]"))return;
  const panel=buildPanel();host.append(panel);panel.querySelector("[data-push-toggle]").addEventListener("click",toggle);panel.querySelector("[data-push-test]")?.addEventListener("click",test);paint();void init();
 }
 window.addEventListener("pageshow",()=>{if(loaded&&!busy)void init(true)});
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&loaded&&!busy)void init(true)});
 window.ElfNotifications=Object.freeze({mount,setAccount,preview:()=>buildPanel(true)});
})();
