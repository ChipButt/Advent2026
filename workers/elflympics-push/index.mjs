// Elflympics Web Push. RFC 8291 aes128gcm and RFC 8292 VAPID.
const LIVE="https://advent2026.chipinworks.co.uk",WORKSHOP="https://elflympics-workshop-2026.pages.dev";
const origins=new Set([LIVE,WORKSHOP]);
const enc=new TextEncoder();
const bytes=s=>enc.encode(s);
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),x=>x.charCodeAt(0));
function concat(...a){const b=new Uint8Array(a.reduce((n,x)=>n+x.byteLength,0));let i=0;for(const x of a){const v=new Uint8Array(x);b.set(v,i);i+=v.length}return b}
async function hkdf(ikm,salt,info,len){const k=await crypto.subtle.importKey("raw",ikm,"HKDF",false,["deriveBits"]);return new Uint8Array(await crypto.subtle.deriveBits({name:"HKDF",hash:"SHA-256",salt,info},k,len*8))}
async function encrypt(payload,receiver,auth){
 const pair=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveBits"]);
 const sender=new Uint8Array(await crypto.subtle.exportKey("raw",pair.publicKey));
 const recipient=await crypto.subtle.importKey("raw",receiver,{name:"ECDH",namedCurve:"P-256"},false,[]);
 const secret=new Uint8Array(await crypto.subtle.deriveBits({name:"ECDH",public:recipient},pair.privateKey,256));
 const ikm=await hkdf(secret,auth,concat(bytes("WebPush: info\0"),receiver,sender),32);
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const key=await hkdf(ikm,salt,bytes("Content-Encoding: aes128gcm\0"),16);
 const nonce=await hkdf(ikm,salt,bytes("Content-Encoding: nonce\0"),12);
 const cipher=await crypto.subtle.importKey("raw",key,"AES-GCM",false,["encrypt"]);
 const plain=concat(bytes(JSON.stringify(payload)),new Uint8Array([2]));
 if(plain.length>3993)throw Error("Push message too large");
 const record=await crypto.subtle.encrypt({name:"AES-GCM",iv:nonce,tagLength:128},cipher,plain);
 return concat(salt,new Uint8Array([0,0,16,0,65]),sender,record);
}
async function authHeader(endpoint,env){
 const key=await crypto.subtle.importKey("jwk",JSON.parse(env.VAPID_PRIVATE),{name:"ECDSA",namedCurve:"P-256"},false,["sign"]);
 const data=b64(bytes(JSON.stringify({typ:"JWT",alg:"ES256"})))+"."+b64(bytes(JSON.stringify({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1000)+3600,sub:"https://advent2026.chipinworks.co.uk/"})));
 const sig=await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},key,bytes(data));
 return "vapid t="+data+"."+b64(sig)+", k="+env.VAPID_PUBLIC;
}
function allowedEndpoint(s){
 try{const u=new URL(s),h=u.hostname;return typeof s==="string"&&s.length<4096&&u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&!u.hash&&(h==="fcm.googleapis.com"||h==="android.googleapis.com"||h==="updates.push.services.mozilla.com"||h==="push.services.mozilla.com"||h==="web.push.apple.com"||h.endsWith(".push.apple.com")||h.endsWith(".notify.windows.com"))}catch{return false}
}
async function push(row,env,payload,ttl=3600){
 if(!allowedEndpoint(row.endpoint))return 410;
 const body=await encrypt(payload,un64(row.p256dh),un64(row.auth));
 const response=await fetch(row.endpoint,{method:"POST",redirect:"manual",headers:{"Authorization":await authHeader(row.endpoint,env),"Content-Encoding":"aes128gcm","Content-Type":"application/octet-stream","TTL":String(ttl),"Urgency":"normal","Topic":payload.tag},body});
 return response.status;
}
const json=(value,status=200,origin=null)=>new Response(JSON.stringify(value),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store",...(origin?{"Access-Control-Allow-Origin":origin,"Vary":"Origin"}:{})}});
async function deviceHash(token){return b64(await crypto.subtle.digest("SHA-256",bytes(token)))}
/* Organiser announcements. Authorization is checked against the current
   Supabase administrator allowlist and live session on EVERY API call. */
async function verifiedActor(req,env,rpcName){
 const auth=req.headers.get("Authorization")||"";
 if(!/^Bearer [A-Za-z0-9_.-]{20,8192}$/.test(auth))return null;
 const r=await fetch(env.SUPABASE_URL+"/rest/v1/rpc/"+rpcName,{method:"POST",redirect:"manual",headers:{apikey:env.SUPABASE_KEY,Authorization:auth,"Content-Type":"application/json"},body:"{}"});
 if(!r.ok)return null;
 const id=await r.json();
 return typeof id==="string"&&/^[a-f0-9-]{36}$/i.test(id)?id:null;
}
const deviceKinds=new Set(["iPhone","iPad","Android","Windows","Mac","Linux","Other"]);
const deviceModes=new Set(["Installed app","Browser"]);
async function deviceAccounts(req,env,rows){
 const ids=[...new Set(rows.map(r=>r.linked_player_id).filter(Boolean))];
 if(!ids.length)return [];
 const r=await fetch(env.SUPABASE_URL+"/rest/v1/rpc/elf_admin_push_profiles",{method:"POST",redirect:"manual",headers:{apikey:env.SUPABASE_KEY,Authorization:req.headers.get("Authorization"),"Content-Type":"application/json"},body:JSON.stringify({p_ids:ids})});
 if(!r.ok)throw Error("Account lookup unavailable");
 const profiles=await r.json();if(!Array.isArray(profiles))throw Error("Invalid account list");
 return profiles;
}
async function adminActor(req,env){return verifiedActor(req,env,"elf_admin_push_actor");}
const campaignSummary=`SELECT c.id,c.title,c.body,c.created_at,c.expires_at,
 COUNT(d.token_hash) AS recipients,
 COALESCE(SUM(CASE WHEN d.status='accepted' THEN 1 ELSE 0 END),0) AS accepted,
 COALESCE(SUM(CASE WHEN d.status IN ('pending','sending') THEN 1 ELSE 0 END),0) AS pending,
 COALESCE(SUM(CASE WHEN d.status IN ('failed','expired','unsubscribed','unknown') THEN 1 ELSE 0 END),0) AS unsuccessful
 FROM admin_push_campaigns c LEFT JOIN admin_push_deliveries d ON d.campaign_id=c.id`;

const scheduleStart=Date.parse("2026-12-01T00:00:00Z")/1000,scheduleEnd=Date.parse("2027-01-01T00:00:00Z")/1000;
const validScheduleId=s=>typeof s==="string"&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(s);
function scheduleTime(s){
 if(typeof s!=="string"||!/^2026-12-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]$/.test(s))return null;
 const n=Date.parse(s+":00Z")/1000;return n>=scheduleStart&&n<scheduleEnd?n:null;
}
function messageFields(d){
 const title=typeof d?.title==="string"?d.title.trim():"",body=typeof d?.body==="string"?d.body.trim():"";
 return title&&title.length<=65&&body&&body.length<=240&&!/[\u0000-\u001f\u007f]/.test(title+body)?{title,body}:null;
}
function scheduleDates(d,now){
 const at=scheduleTime(d.at),repeat=d.repeat||"once";if(!at||at<now+60||!["once","daily","weekly"].includes(repeat))return null;
 if(repeat==="once")return [at];
 const end=scheduleTime(d.until+"T23:59");if(!end||end<at)return null;
 const dates=[];for(let t=at;t<=end;t+=(repeat==="daily"?1:7)*86400)dates.push(t);
 return dates.length<=31?dates:null;
}
async function manageSchedule(req,env,actor,origin){
 const raw=await req.text();if(raw.length>4096)return json({error:"Invalid scheduling request"},413,origin);
 let d;try{d=JSON.parse(raw)}catch{return json({error:"Invalid scheduling request"},400,origin)}
 const now=Math.floor(Date.now()/1000);
 if(d?.action==="create"){
  const fields=messageFields(d),dates=scheduleDates(d,now);
  if(!validScheduleId(d.id)||!fields||!dates)return json({error:"Enter a valid title, message and future UK date/time in December 2026 (at least one minute ahead)."},400,origin);
  const existing=await env.DB.prepare("SELECT actor_id,COUNT(*) n FROM push_schedule WHERE series_id=? GROUP BY actor_id").bind(d.id).first();
  if(existing)return existing.actor_id===actor?json({saved:true,count:existing.n,duplicate:true},200,origin):json({error:"Request ID already used"},409,origin);
  const count=await env.DB.prepare("SELECT COUNT(*) n FROM push_schedule WHERE status='scheduled'").first();
  if(count.n+dates.length>300)return json({error:"The schedule can contain up to 300 upcoming notifications."},409,origin);
  const statements=dates.map((at,i)=>env.DB.prepare("INSERT INTO push_schedule(id,actor_id,title,body,scheduled_at,event_day,series_id,ordinal,created_at,updated_at) VALUES(?,?,?,?,?,NULL,?,?,?,?) ON CONFLICT(series_id,ordinal) DO NOTHING").bind(crypto.randomUUID(),actor,fields.title,fields.body,at,d.id,i,now,now));
  await env.DB.batch(statements);return json({saved:true,count:dates.length},200,origin);
 }
 if(!validScheduleId(d?.id)||!Number.isSafeInteger(d.revision)||d.revision<1)return json({error:"Invalid schedule entry"},400,origin);
 const row=await env.DB.prepare("SELECT * FROM push_schedule WHERE id=?").bind(d.id).first();
 if(!row||row.revision!==d.revision||row.scheduled_at<=now||!["scheduled","cancelled"].includes(row.status))return json({error:"This notification has changed or is already due. Refresh and try again."},409,origin);
 let result;
 if(d.action==="edit"){
  const fields=messageFields(d),at=scheduleTime(d.at);
  if(row.status!=="scheduled"||!fields||!at||at<now+60)return json({error:"Enter a valid future December date/time, title and message."},400,origin);
  result=await env.DB.prepare("UPDATE push_schedule SET title=?,body=?,scheduled_at=?,event_day=NULL,revision=revision+1,updated_at=? WHERE id=? AND revision=? AND status='scheduled' AND scheduled_at>?").bind(fields.title,fields.body,at,now,row.id,row.revision,now).run();
 }else if(d.action==="cancel"||d.action==="restore"){
  const from=d.action==="cancel"?"scheduled":"cancelled",to=d.action==="cancel"?"cancelled":"scheduled";
  if(row.status!==from)return json({error:"Notification state has changed"},409,origin);
  result=await env.DB.prepare("UPDATE push_schedule SET status=?,revision=revision+1,updated_at=? WHERE id=? AND revision=? AND status=? AND scheduled_at>?").bind(to,now,row.id,row.revision,from,now).run();
 }else if(d.action==="cancel_series"){
  if(row.status!=="scheduled")return json({error:"Select an upcoming notification"},409,origin);
  result=await env.DB.prepare("UPDATE push_schedule SET status='cancelled',revision=revision+1,updated_at=? WHERE series_id=? AND status='scheduled' AND scheduled_at>? AND EXISTS(SELECT 1 FROM push_schedule WHERE id=? AND revision=? AND status='scheduled' AND scheduled_at>?)").bind(now,row.series_id,now,row.id,row.revision,now).run();
 }else return json({error:"Unknown schedule action"},400,origin);
 if(!result.meta.changes)return json({error:"Notification changed. Refresh and try again."},409,origin);
 return json({saved:true,count:result.meta.changes},200,origin);
}
async function processSchedule(env){
 const now=Math.floor(Date.now()/1000);
 await env.DB.prepare("UPDATE push_schedule SET status='missed',revision=revision+1,updated_at=? WHERE status='scheduled' AND scheduled_at<=?").bind(now,now-3600).run();
 const {results}=await env.DB.prepare("SELECT * FROM push_schedule WHERE status='scheduled' AND scheduled_at<=? AND scheduled_at>? ORDER BY scheduled_at,id LIMIT 5").bind(now,now-3600).all();
 for(const row of results){
  try{
   if(row.event_day){
    const response=await fetch(env.SUPABASE_URL+"/rest/v1/events?select=is_published,opens_on&day=eq."+row.event_day,{headers:{apikey:env.SUPABASE_KEY},redirect:"manual"});if(!response.ok)continue;
    const events=await response.json(),today=new Date(now*1000).toISOString().slice(0,10);
    if(!events[0]?.is_published||events[0].opens_on>today){await env.DB.prepare("UPDATE push_schedule SET status='skipped',revision=revision+1,updated_at=? WHERE id=? AND revision=? AND status='scheduled'").bind(now,row.id,row.revision).run();continue;}
   }
   const expiry=row.scheduled_at+3600;
   await env.DB.batch([
    env.DB.prepare("INSERT INTO admin_push_campaigns(id,actor_id,title,body,created_at,expires_at) SELECT id,actor_id,title,body,?,? FROM push_schedule WHERE id=? AND revision=? AND status='scheduled' AND scheduled_at<=? AND EXISTS(SELECT 1 FROM subscriptions WHERE origin=?) ON CONFLICT(id) DO NOTHING").bind(now,expiry,row.id,row.revision,now,LIVE),
    env.DB.prepare("INSERT OR IGNORE INTO admin_push_deliveries(campaign_id,token_hash,endpoint,changed_at) SELECT c.id,s.token_hash,s.endpoint,? FROM admin_push_campaigns c JOIN push_schedule p ON p.id=c.id JOIN subscriptions s ON s.origin=? WHERE p.id=? AND p.revision=? AND p.status='scheduled' AND p.scheduled_at<=? AND c.actor_id=p.actor_id AND c.title=p.title AND c.body=p.body").bind(now,LIVE,row.id,row.revision,now),
    env.DB.prepare("UPDATE push_schedule SET status=CASE WHEN EXISTS(SELECT 1 FROM admin_push_campaigns c WHERE c.id=push_schedule.id AND c.actor_id=push_schedule.actor_id AND c.title=push_schedule.title AND c.body=push_schedule.body) THEN 'queued' ELSE 'skipped' END,revision=revision+1,updated_at=? WHERE id=? AND revision=? AND status='scheduled' AND scheduled_at<=?").bind(now,row.id,row.revision,now)
   ]);
  }catch(e){console.warn("Scheduled notification queue failed",e?.name||"Error");}
 }
}

async function adminPush(req,env,ctx,origin,path){
 if(origin!==LIVE)return json({error:"Live organisers only"},403,origin);
 const actor=await adminActor(req,env);
 if(!actor)return json({error:"Administrator access required"},403,origin);
 if(path==="/admin/schedule")return manageSchedule(req,env,actor,origin);
 if(path==="/admin/status"){
  const [count,history,devices,schedule]=await Promise.all([
   env.DB.prepare("SELECT COUNT(*) AS count,COUNT(linked_player_id) AS linked_count FROM subscriptions WHERE origin=?").bind(LIVE).first(),
   env.DB.prepare(campaignSummary+" GROUP BY c.id ORDER BY c.created_at DESC,c.id DESC LIMIT 30").all(),
   env.DB.prepare("SELECT linked_player_id,device_kind,device_mode,linked_at,created_at FROM subscriptions WHERE origin=? ORDER BY linked_player_id IS NULL,linked_at DESC,created_at DESC LIMIT 500").bind(LIVE).all(),
   env.DB.prepare("SELECT id,title,body,scheduled_at,status,event_day,series_id,revision FROM push_schedule ORDER BY CASE WHEN status=\'scheduled\' THEN 0 ELSE 1 END,CASE WHEN status=\'scheduled\' THEN scheduled_at ELSE -scheduled_at END LIMIT 500").all()
  ]);
  const profiles=new Map((await deviceAccounts(req,env,devices.results)).map(p=>[p.id,p]));
  const rows=devices.results.map(d=>{const p=profiles.get(d.linked_player_id);return {player_id:p?.id||null,display_name:p?.display_name||null,email:p?.email||null,family:p?.family||false,device_kind:d.device_kind,device_mode:d.device_mode,linked_at:d.linked_at,created_at:d.created_at,link_status:p?"linked":d.linked_player_id?"account_unavailable":"unlinked"}});
  return json({subscribed_devices:count.count,linked_devices:count.linked_count,devices:rows,devices_truncated:count.count>rows.length,campaigns:history.results,schedule:schedule.results},200,origin);
 }
 if(path!=="/admin/send")return json({error:"Not found"},404,origin);
 const raw=await req.text();if(raw.length>4096)return json({error:"Message too large"},413,origin);
 let data;try{data=JSON.parse(raw)}catch{return json({error:"Invalid request"},400,origin)}
 const id=data?.id,title=typeof data?.title==="string"?data.title.trim():"",body=typeof data?.body==="string"?data.body.trim():"";
 if(typeof id!=="string"||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id)||!title||title.length>65||!body||body.length>240||/[\u0000-\u001f\u007f]/.test(title+body))return json({error:"Enter a title (1–65 characters) and message (1–240 characters) on single lines."},400,origin);
 const existing=await env.DB.prepare("SELECT actor_id,title,body FROM admin_push_campaigns WHERE id=?").bind(id).first();
 if(existing){
  if(existing.actor_id!==actor||existing.title!==title||existing.body!==body)return json({error:"Request ID already used"},409,origin);
  return json({id,queued:true,duplicate:true},200,origin);
 }
 const now=Math.floor(Date.now()/1000);
 const batch=await env.DB.batch([
  env.DB.prepare("INSERT INTO admin_push_campaigns(id,actor_id,title,body,created_at,expires_at) SELECT ?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM admin_push_campaigns WHERE created_at>?) AND (SELECT COUNT(*) FROM admin_push_campaigns WHERE created_at>?)<20 AND EXISTS(SELECT 1 FROM subscriptions WHERE origin=?)").bind(id,actor,title,body,now,now+3600,now-60,now-86400,LIVE),
  env.DB.prepare("INSERT INTO admin_push_deliveries(campaign_id,token_hash,endpoint,changed_at) SELECT ?,s.token_hash,s.endpoint,? FROM subscriptions s WHERE s.origin=? AND EXISTS(SELECT 1 FROM admin_push_campaigns WHERE id=? AND actor_id=?)").bind(id,now,LIVE,id,actor)
 ]);
 if(!batch[0].meta.changes)return json({error:"No opted-in devices, or sending limit reached. Wait at least one minute between broadcasts (maximum 20 per 24 hours)."},429,origin);
 ctx.waitUntil(processAdminPush(env).catch(()=>console.warn("Admin push processing failed")));
 return json({id,queued:true,recipients:batch[1].meta.changes},202,origin);
}
async function processAdminPush(env){
 const now=Math.floor(Date.now()/1000);
 // Uncertain sends are never retried automatically: avoid duplicate notifications.
 await env.DB.batch([
  env.DB.prepare("UPDATE admin_push_deliveries SET status='unknown',changed_at=? WHERE status='sending' AND changed_at<?").bind(now,now-300),
  env.DB.prepare("UPDATE admin_push_deliveries SET status='expired',changed_at=? WHERE status='pending' AND campaign_id IN (SELECT id FROM admin_push_campaigns WHERE expires_at<=?)").bind(now,now)
 ]);
 const {results}=await env.DB.prepare("SELECT d.campaign_id,d.token_hash,d.endpoint,c.title,c.body,c.expires_at FROM admin_push_deliveries d JOIN admin_push_campaigns c ON c.id=d.campaign_id WHERE d.status='pending' AND c.expires_at>? ORDER BY c.created_at,d.token_hash LIMIT 6").bind(now).all();
 for(const item of results){
  const stamp=Math.floor(Date.now()/1000);
  const claim=await env.DB.prepare("UPDATE admin_push_deliveries SET status='sending',changed_at=? WHERE campaign_id=? AND token_hash=? AND status='pending'").bind(stamp,item.campaign_id,item.token_hash).run();
  if(!claim.meta.changes)continue;
  let state="failed",provider=null;
  try{
   // Recheck opt-in at send time; never send to a replacement subscription.
   const row=await env.DB.prepare("SELECT * FROM subscriptions WHERE origin=? AND token_hash=? AND endpoint=?").bind(LIVE,item.token_hash,item.endpoint).first();
   if(!row)state="unsubscribed";
   else if(item.expires_at<=stamp)state="expired";
   else{
    provider=await push(row,env,{title:item.title,body:item.body,tag:"elf-a-"+item.campaign_id.replace(/-/g,"").slice(0,24)},Math.min(3600,item.expires_at-stamp));
    state=provider>=200&&provider<300?"accepted":"failed";
    if(provider===404||provider===410)await env.DB.prepare("DELETE FROM subscriptions WHERE origin=? AND token_hash=? AND endpoint=?").bind(LIVE,item.token_hash,item.endpoint).run();
   }
  }catch{state="unknown";}
  await env.DB.prepare("UPDATE admin_push_deliveries SET status=?,provider_status=?,changed_at=? WHERE campaign_id=? AND token_hash=? AND status='sending'").bind(state,provider,Math.floor(Date.now()/1000),item.campaign_id,item.token_hash).run();
 }
}

export default {
 async fetch(req,env,ctx){
  const origin=req.headers.get("Origin"),path=new URL(req.url).pathname;
  if(path==="/health"&&req.method==="GET"){
   const checks={key:!!env.VAPID_PUBLIC,database:false,history:false,auth:false,schedule:false};
   try{await env.DB.prepare("SELECT count(*) FROM push_schedule").first();checks.schedule=true}catch{}
   try{await env.DB.prepare("SELECT COUNT(*) AS count FROM subscriptions WHERE origin=?").bind(LIVE).first();checks.database=true}catch{}
   try{await env.DB.prepare(campaignSummary+" GROUP BY c.id ORDER BY c.created_at DESC,c.id DESC LIMIT 30").all();checks.history=true}catch{}
   try{const r=await fetch(env.SUPABASE_URL+"/rest/v1/rpc/elf_admin_push_actor",{method:"POST",redirect:"manual",headers:{apikey:env.SUPABASE_KEY,"Content-Type":"application/json"},body:"{}"});checks.auth=r.status===401||r.status===403}catch{}
   return json({ok:Object.values(checks).every(Boolean),version:7,checks});
  }
  if(!origins.has(origin))return json({error:"Origin not allowed"},403);
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type, Authorization","Access-Control-Max-Age":"600","Vary":"Origin"}});
  if(path.startsWith("/admin/")){
   if(req.method!=="POST"||!["/admin/status","/admin/send","/admin/schedule"].includes(path))return json({error:"Not found"},404,origin);
   try{return await adminPush(req,env,ctx,origin,path)}catch(e){console.warn("Admin notification request failed",e?.name||"Error");return json({error:"Notification service temporarily unavailable"},503,origin)}
  }
  if(path==="/key"&&req.method==="GET")return json({key:env.VAPID_PUBLIC},200,origin);
  if(req.method!=="POST"||!["/status","/subscribe","/unsubscribe","/test","/link"].includes(path))return json({error:"Not found"},404,origin);
  try{
   const raw=await req.text();if(raw.length>10000)return json({error:"Invalid request"},413,origin);
   const data=JSON.parse(raw),token=data.token;
   if(typeof token!=="string"||!/^[A-Za-z0-9_-]{43}$/.test(token))return json({error:"Invalid device token"},400,origin);
   const hash=await deviceHash(token),now=Math.floor(Date.now()/1000);
   if(path==="/link"){
    if(origin!==LIVE)return json({error:"Live account linking only"},403,origin);
    const actor=await verifiedActor(req,env,"elf_push_competitor");
    if(!actor)return json({error:"Sign in to link notifications"},403,origin);
    const endpoint=data.endpoint,kind=deviceKinds.has(data.device_kind)?data.device_kind:"Other",mode=deviceModes.has(data.device_mode)?data.device_mode:"Browser";
    if(!allowedEndpoint(endpoint))return json({error:"Invalid subscription"},400,origin);
    const linked=await env.DB.prepare("UPDATE subscriptions SET linked_player_id=?,device_kind=?,device_mode=?,linked_at=? WHERE origin=? AND token_hash=? AND endpoint=?").bind(actor,kind,mode,now,origin,hash,endpoint).run();
    return linked.meta.changes?json({linked:true},200,origin):json({error:"Subscription not found"},404,origin);
   }
   if(path==="/subscribe"){
    const s=data.subscription,endpoint=s?.endpoint,p=s?.keys?.p256dh,a=s?.keys?.auth;
    if(!allowedEndpoint(endpoint)||typeof p!=="string"||typeof a!=="string"||!/^[A-Za-z0-9_-]{87}$/.test(p)||!/^[A-Za-z0-9_-]{22}$/.test(a))return json({error:"Unsupported push subscription"},400,origin);
    const publicKey=un64(p);if(publicKey.length!==65||publicKey[0]!==4||un64(a).length!==16)return json({error:"Invalid subscription keys"},400,origin);
    await crypto.subtle.importKey("raw",publicKey,{name:"ECDH",namedCurve:"P-256"},false,[]);
    const existing=await env.DB.prepare("SELECT origin,token_hash,auth,p256dh FROM subscriptions WHERE endpoint=?").bind(endpoint).first();
    if(existing&&(existing.origin!==origin||existing.auth!==a||existing.p256dh!==p))return json({error:"Subscription already registered"},409,origin);
    // Recover a device whose local token was cleared but whose push subscription survived.
    if(existing&&existing.token_hash!==hash)await env.DB.prepare("DELETE FROM subscriptions WHERE origin=? AND token_hash=? AND endpoint=? AND auth=?").bind(origin,existing.token_hash,endpoint,a).run();
    await env.DB.prepare("INSERT INTO subscriptions(origin,token_hash,endpoint,p256dh,auth,created_at,updated_at) VALUES (?,?,?,?,?,?,?) ON CONFLICT(origin,token_hash) DO UPDATE SET linked_player_id=CASE WHEN subscriptions.endpoint=excluded.endpoint THEN subscriptions.linked_player_id ELSE NULL END,device_kind=CASE WHEN subscriptions.endpoint=excluded.endpoint THEN subscriptions.device_kind ELSE NULL END,device_mode=CASE WHEN subscriptions.endpoint=excluded.endpoint THEN subscriptions.device_mode ELSE NULL END,linked_at=CASE WHEN subscriptions.endpoint=excluded.endpoint THEN subscriptions.linked_at ELSE NULL END,endpoint=excluded.endpoint,p256dh=excluded.p256dh,auth=excluded.auth,updated_at=excluded.updated_at").bind(origin,hash,endpoint,p,a,now,now).run();
    return json({enabled:true},200,origin);
   }
   if(path==="/unsubscribe"){await env.DB.prepare("DELETE FROM subscriptions WHERE origin=? AND token_hash=?").bind(origin,hash).run();return json({enabled:false},200,origin)}
   const row=await env.DB.prepare("SELECT * FROM subscriptions WHERE origin=? AND token_hash=?").bind(origin,hash).first();
   if(path==="/status")return json({enabled:!!row,endpointMatches:!!row&&row.endpoint===data.endpoint},200,origin);
   // Test notifications are explicitly user-triggered and restricted to Workshop.
   if(origin!==WORKSHOP)return json({error:"Tests are restricted to Workshop"},403,origin);
   if(!row)return json({error:"Enable notifications first"},409,origin);
   const c=await env.DB.prepare("UPDATE subscriptions SET last_test=? WHERE origin=? AND token_hash=? AND last_test<?").bind(now,origin,hash,now-60).run();
   if(!c.meta.changes)return json({error:"Please wait a minute before another test"},429,origin);
   const status=await push(row,env,{title:"Elflympics notification test",body:"You're ready for daily updates from the North Pole!",tag:"elf-test"},120);
   if(status===404||status===410)await env.DB.prepare("DELETE FROM subscriptions WHERE origin=? AND token_hash=? AND endpoint=?").bind(origin,hash,row.endpoint).run();
   return status>=200&&status<300?json({accepted:true},200,origin):json({error:"Push provider rejected the notification"},502,origin);
  }catch(e){console.warn("Notification request failed",e?.name||"Error");return json({error:"Notification service temporarily unavailable"},503,origin)}
 },
 async scheduled(controller,env,ctx){if(controller.cron==="* * * 12 *")ctx.waitUntil((async()=>{try{await processSchedule(env)}catch(e){console.warn("Schedule processing failed",e?.name||"Error")}await processAdminPush(env)})());}
};
