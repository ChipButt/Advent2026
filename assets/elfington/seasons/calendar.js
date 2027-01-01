/* Seasonal presentation calendar. Backend authorization and rewards remain
   server-clock/RPC decisions; this file is never an entitlement source. */
(function(root,factory){
 "use strict";
 const calendar=factory();
 if(typeof module==="object"&&module.exports)module.exports=Object.freeze({...calendar,withManifest:factory});
 else root.ElfSeasonCalendar=calendar;
})(typeof window==="undefined"?globalThis:window,function(testManifest){
 "use strict";
 const YEAR=2027;
 const WORKSHOP_ORIGIN="https://elflympics-workshop-2026.pages.dev";
 const WORKSHOP_DATABASE="https://qkxjvcsnqgpgpdwvdron.supabase.co";
 const LIVE_ORIGINS=Object.freeze(["https://advent2026.chipinworks.co.uk","https://chipin-elflympics.pages.dev"]);
 const LIVE_DATABASE="https://jdijlpxqxiuanyyfflkh.supabase.co";
 const TESTER="f19ae133-3e32-4da0-ac5b-78f0bba0ecff";
 const MONTHS=Object.freeze(["January","February","March","April","May","June","July","August","September","October","November","December"]);
 const formatter=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/London",year:"numeric",month:"2-digit"});
 const keyFor=index=>YEAR+"-"+String(index+1).padStart(2,"0");
 function londonMonthKey(timestamp=Date.now()){
  const date=new Date(timestamp);
  if(!Number.isFinite(date.getTime()))return null;
  const parts=formatter.formatToParts(date);
  return parts.find(p=>p.type==="year")?.value+"-"+parts.find(p=>p.type==="month")?.value;
 }
 // The preview entry and live entry are independently approved. January is
 // already built and runs in its existing app/backend. Future entries stay null
 // until the exact, separately tested version is added to this manifest.
 const RELEASES=testManifest||Object.freeze({
  "2027-02":Object.freeze({preview:Object.freeze({version:"feb-heart-v1",kind:"bundle"})}),
  "2027-01":Object.freeze({
   preview:Object.freeze({version:"january-2027-v1",kind:"existing-january"}),
   live:Object.freeze({version:"january-2027-v1",approved:true,kind:"existing-january"})
  })
 });
 function versionOK(version){return typeof version==="string"&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(version);}
 function fixtureEntry(key,record,channel){
  if(!record||!versionOK(record.version))return null;
  if(channel==="live"&&record.approved!==true)return null;
  if(key==="2027-01"&&record.kind==="existing-january")return Object.freeze({version:record.version,kind:record.kind});
  if(record.kind!=="bundle")return null;
  // Never accept paths or URLs from query parameters, account storage, or
  // modules. Paths are derived only from a known month and immutable version.
  const entry="./assets/elfington/seasons/"+key+"/"+record.version+"/"+(channel==="live"?"live.mjs":"preview.html");
  return Object.freeze({version:record.version,kind:"bundle",entry});
 }
 function recordFor(key){
  const index=MONTHS.findIndex((_,n)=>keyFor(n)===key);
  if(index<0)return null;
  const record=RELEASES[key]||{};
  return Object.freeze({key,name:MONTHS[index],preview:fixtureEntry(key,record.preview,"preview"),live:fixtureEntry(key,record.live,"live")});
 }
 const list=()=>Object.freeze(MONTHS.map((_,i)=>recordFor(keyFor(i))));
 // Client clock only determines presentation. No preview parameter, query,
 // storage key, or caller-selected month can affect this resolver.
 function liveAt(timestamp=Date.now()){
  const record=recordFor(londonMonthKey(timestamp));
  return record?.live?record:null;
 }
 function isWorkshopContext(origin,config){
  return origin===WORKSHOP_ORIGIN&&config?.isolated===true&&config?.environment==="staging"&&config?.supabaseUrl===WORKSHOP_DATABASE;
 }
 function canPreview({origin,config,owner,profileId,current}={}){
  return isWorkshopContext(origin,config)&&current===true&&owner===TESTER&&profileId===owner;
 }
 function isLiveContext(origin,config){
  return LIVE_ORIGINS.includes(origin)&&config?.isolated!==true&&config?.supabaseUrl===LIVE_DATABASE;
 }
 // Locate the exact next UK month boundary; London shifts between GMT and
 // BST, so hard-coding UTC midnight would switch early/late in summer.
 function nextBoundary(timestamp=Date.now()){
  const start=Math.floor(new Date(timestamp).getTime()),key=londonMonthKey(start);
  if(!key)return null;
  let lo=start,hi=start+35*86400000;
  if(londonMonthKey(hi)===key)return null;
  while(hi-lo>1){const mid=Math.floor((lo+hi)/2);if(londonMonthKey(mid)===key)lo=mid;else hi=mid;}
  return hi;
 }
 let started=false,generation=0,lastKey=null,stopModule=null,timer=null;
 function startLive(){
  // Browser production only, actual configuration. Never start preview bundles
  // or modify the date, and do not read any preview selection.
  if(started||typeof window==="undefined"||!isLiveContext(location.origin,window.ELFLYMPICS_CONFIG))return false;
  started=true;
  const refresh=async()=>{
   clearTimeout(timer);
   const now=Date.now(),record=liveAt(now),release=record?.live;
   const id=record?record.key+":"+release.version:"unreleased";
   if(id!==lastKey){
    lastKey=id;const run=++generation;
    try{stopModule?.();}catch{}stopModule=null;
    // Existing January functions retain their own approved integration.
    // Future bundles are loaded only once live-approved and in their month.
    if(release?.kind==="bundle"){
     try{
      const bundle=await import(new URL(release.entry,document.baseURI).href);
      if(run===generation&&typeof bundle.activate==="function"){
       const dispose=await bundle.activate(Object.freeze({mode:"live",monthKey:record.key,version:release.version}));
       if(run===generation)stopModule=typeof dispose==="function"?dispose:null;
       else if(typeof dispose==="function")dispose();
      }
     }catch(error){if(run===generation)console.warn("Seasonal feature unavailable",record.key,error);}
    }
   }
   const boundary=nextBoundary(Date.now());
   if(boundary!==null)timer=setTimeout(refresh,Math.min(86400000,Math.max(1000,boundary-Date.now()+20)));
  };
  window.addEventListener("focus",refresh);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)void refresh();});
  void refresh();return true;
 }
 return Object.freeze({londonMonthKey,nextBoundary,list,recordFor,liveAt,isWorkshopContext,canPreview,isLiveContext,startLive});
});
