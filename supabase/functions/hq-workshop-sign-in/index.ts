// Exchange a verified Live organiser session for its explicitly linked Workshop organiser.
// No password, refresh token from Live, caller-selected identity, or service key is accepted from the browser.
const LIVE="https://jdijlpxqxiuanyyfflkh.supabase.co";
const WORK="https://qkxjvcsnqgpgpdwvdron.supabase.co";
const LIVE_KEY="sb_publishable_5-yqZzWPHnuoZVPh0IW6LA_Wsa9Fvqv";
const WORK_KEY="sb_publishable_KSD-EH83Y1zdi8jy1aR-iw_z3m8Zz1I";
const LIVE_ADMIN="0bc676da-1194-4ead-96a5-0551de3c8579";
const WORK_ADMIN="f19ae133-3e32-4da0-ac5b-78f0bba0ecff";
const ORIGINS=new Set(["https://advent2026.chipinworks.co.uk","https://chipin-elflympics.pages.dev"]);
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin")||"";
 const headers={"Content-Type":"application/json","Cache-Control":"no-store","Vary":"Origin","Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization,apikey,content-type","Access-Control-Allow-Methods":"POST,OPTIONS"};
 const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
 if(!ORIGINS.has(origin))return new Response(null,{status:403});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 const bearer=req.headers.get("authorization")||"";
 if(!/^Bearer [A-Za-z0-9._-]+$/.test(bearer)||bearer.length>8192)return reply({error:"Live organiser sign-in required"},401);
 const service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!service||Deno.env.get("SUPABASE_URL")?.replace(/\/$/,"")!==WORK)return reply({error:"Workshop authentication unavailable"},503);
 const reqJson=async(url:string,method:string,key:string,auth:string,body?:unknown)=>{
  const res=await fetch(url,{method,headers:{apikey:key,Authorization:auth,"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
  const data=await res.json().catch(()=>null);return {ok:res.ok,data};
 };
 try{
  const lu=await reqJson(LIVE+"/auth/v1/user","GET",LIVE_KEY,bearer);
  if(!lu.ok||lu.data?.id!==LIVE_ADMIN||!lu.data?.email_confirmed_at||!lu.data?.email)return reply({error:"Live organiser sign-in required"},401);
  const access=await reqJson(LIVE+"/rest/v1/rpc/elf_admin_push_actor","POST",LIVE_KEY,bearer,{});
  if(!access.ok||access.data!==LIVE_ADMIN)return reply({error:"Live organiser access required"},403);
  const wu=await reqJson(WORK+"/auth/v1/admin/users/"+WORK_ADMIN,"GET",service,"Bearer "+service);
  const user=wu.data?.user||wu.data;
  if(!wu.ok||user?.id!==WORK_ADMIN||!user?.email_confirmed_at||String(user.email).toLowerCase()!==String(lu.data.email).toLowerCase()||(user.banned_until&&Date.parse(user.banned_until)>Date.now()))return reply({error:"Linked Workshop organiser unavailable"},403);
  const generated=await reqJson(WORK+"/auth/v1/admin/generate_link","POST",service,"Bearer "+service,{type:"magiclink",email:user.email});
  const hash=generated.data?.hashed_token||generated.data?.properties?.hashed_token;
  if(!generated.ok||!hash||typeof hash!=="string")return reply({error:"Could not start Workshop sign-in"},502);
  const verified=await reqJson(WORK+"/auth/v1/verify","POST",WORK_KEY,"Bearer "+WORK_KEY,{type:"magiclink",token_hash:hash});
  const s=verified.data;
  if(!verified.ok||s?.user?.id!==WORK_ADMIN||!s?.access_token||!s?.refresh_token)return reply({error:"Could not verify Workshop sign-in"},502);
  const wb="Bearer "+s.access_token;
  const wa=await reqJson(WORK+"/rest/v1/rpc/elf_admin_push_actor","POST",WORK_KEY,wb,{});
  if(!wa.ok||wa.data!==WORK_ADMIN){await reqJson(WORK+"/auth/v1/logout?scope=local","POST",WORK_KEY,wb,{}).catch(()=>{});return reply({error:"Workshop organiser access required"},403);}
  return reply({access_token:s.access_token,refresh_token:s.refresh_token,expires_at:s.expires_at,expires_in:s.expires_in});
 }catch(_){return reply({error:"Workshop sign-in service unavailable"},502);}
});
