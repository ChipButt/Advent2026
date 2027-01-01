// Sandboxed Workshop previews cannot use origin storage directly. Only this
// fixed-key bridge is available; it can never request ranked game resources.
const nonce=new URLSearchParams(location.search).get("workshopPreview");
const embedded=window!==parent&&!!nonce;
const origin=location.origin;
function post(type,extra={}){parent.postMessage({type,nonce,...extra},origin)}
function accepts(e,type){return e.source===parent&&e.origin===origin&&e.data?.nonce===nonce&&e.data.type===type;}
export async function previewLoad(localRead){
 if(!embedded){try{return {value:localRead(),ok:true}}catch{return {value:null,ok:false}}}
 return new Promise(resolve=>{
  let done=false,timer;const finish=value=>{if(done)return;done=true;clearTimeout(timer);removeEventListener("message",onMessage);resolve(value)};
  const onMessage=e=>{if(accepts(e,"elf-preview-storage"))finish({value:e.data.value,ok:e.data.ok===true})};
  addEventListener("message",onMessage);timer=setTimeout(()=>finish({value:null,ok:false}),2000);post("elf-preview-load");
 });
}
export function previewSave(value,localWrite,onStatus=()=>{}){
 if(!embedded){try{localWrite(value);onStatus(true)}catch{onStatus(false)}return}
 post("elf-preview-save",{value});
 if(!onStatus)return;
 const listener=e=>{if(!accepts(e,"elf-preview-saved"))return;clearTimeout(timer);removeEventListener("message",listener);onStatus(e.data.ok===true)};
 const timer=setTimeout(()=>{removeEventListener("message",listener);onStatus(false)},2000);
 addEventListener("message",listener);
}
export function previewReady(){if(embedded)post("elf-preview-ready")}
