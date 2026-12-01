import { createClient } from "npm:@supabase/supabase-js@2.49.4";
const url=Deno.env.get("SUPABASE_URL")!;
const service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const anon=Deno.env.get("SUPABASE_ANON_KEY")!;
const origins=new Set(["https://advent2026.chipinworks.co.uk","https://chipin-elflympics.pages.dev","https://chipbutt.github.io"]);
const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const randomHex=(n:number)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,"0")).join("");
const hash=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,"0")).join("");
const validPin=(p:unknown):p is string=>typeof p==="string"&&/^\d{6}$/.test(p);
const sessionId=(token:string)=>{try{let s=token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");return JSON.parse(atob(s.padEnd(Math.ceil(s.length/4)*4,"="))).session_id;}catch(_){return null;}};
Deno.serve(async(req)=>{
 const origin=req.headers.get("origin")||"";
 const headers={"Content-Type":"application/json","Cache-Control":"no-store","Vary":"Origin","Access-Control-Allow-Origin":origins.has(origin)?origin:"https://advent2026.chipinworks.co.uk","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS"};
 const reply=(status:number,body:unknown)=>new Response(JSON.stringify(body),{status,headers});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply(405,{error:"Method not allowed"});
 if(origin&&!origins.has(origin))return reply(403,{error:"Origin not allowed"});
 try{
  const token=req.headers.get("authorization")?.replace(/^Bearer\s+/i,"")||"";
  if(!token)return reply(401,{error:"Sign in first."});
  const body=await req.json();
  const action=body.action;
  const admin=createClient(url,service,opts);
  const auth=createClient(url,anon,opts);
  let deviceHash:string|null=null;
  let ownerId:string;
  let ownerEmail:string;
  let ownerAuthToken:string|null=null;
  if(/^fc2_[a-f0-9]{64}$/.test(token)){
   deviceHash=await hash(token);
   const {data:d,error}=await admin.from("elf_family_devices").select("parent_id").eq("token_hash",deviceHash).gt("expires_at",new Date().toISOString()).maybeSingle();
   if(error||!d)return reply(401,{error:"Your family sign-in has expired. Sign in again."});
   ownerId=d.parent_id;
   const {data:u,error:ue}=await admin.auth.admin.getUserById(ownerId);
   if(ue||!u.user?.email||u.user.app_metadata?.elf_family_child===true)return reply(401,{error:"Sign in again."});
   ownerEmail=u.user.email;
  }else{
   const {data:{user},error}=await admin.auth.getUser(token);
   if(error||!user||!user.email_confirmed_at||!user.email||user.app_metadata?.elf_family_child===true)return reply(403,{error:"Use your family email and password."});
   ownerId=user.id;ownerEmail=user.email;ownerAuthToken=token;
  }
  const {data:members,error:me}=await admin.from("elf_family_members").select("child_id").eq("parent_id",ownerId).order("created_at");
  if(me)return reply(503,{error:"Family Clubhouse unavailable."});
  const ids=[ownerId,...members.map(m=>m.child_id)];
  const {data:pins,error:pe}=await admin.from("elf_family_pins").select("player_id").in("player_id",ids);
  if(pe)return reply(503,{error:"Family Clubhouse unavailable."});
  const ownerPin=pins.some(p=>p.player_id===ownerId);
  const isFamily=ownerPin||members.length>0;
  const roster=async()=>{
   const {data:p,error}=await admin.from("profiles").select("id,display_name,avatar_config").in("id",ids);
   if(error)throw Error("Roster unavailable");
   return ids.map(id=>({id,name:p.find(x=>x.id===id)?.display_name||"Competitor",owner:id===ownerId,hasPin:pins.some(x=>x.player_id===id),avatar_config:p.find(x=>x.id===id)?.avatar_config??null}));
  };
  const makeDevice=async()=>{
   if(!ownerAuthToken)throw Error("Missing account session");
   const device="fc2_"+randomHex(32);
   const h=await hash(device);
   const {error}=await admin.from("elf_family_devices").insert({token_hash:h,parent_id:ownerId});
   if(error)throw Error("Device setup failed");
   const r=await fetch(url+"/auth/v1/logout?scope=local",{method:"POST",headers:{"apikey":anon,"Authorization":"Bearer "+ownerAuthToken}});
   if(!r.ok){await admin.from("elf_family_devices").delete().eq("token_hash",h);throw Error("Device setup failed");}
   return device;
  };
  if(action==="open"){
   if(!ownerAuthToken)return reply(400,{error:"Sign in again."});
   if(!isFamily)return reply(200,{family:false});
   const profiles=await roster();
   return reply(200,{family:true,device:await makeDevice(),profiles});
  }
  if(action==="roster"){
   if(!deviceHash)return reply(403,{error:"Use your family sign-in."});
   return reply(200,{profiles:await roster()});
  }
  if(action==="lock"||action==="forget"){
   if(!deviceHash)return reply(403,{error:"Use your family sign-in."});
   const table=action==="forget"?"elf_family_devices":"elf_family_play_sessions";
   const column=action==="forget"?"token_hash":"device_hash";
   const {error}=await admin.from(table).delete().eq(column,deviceHash);
   return error?reply(503,{error:"Could not lock your profile."}):reply(200,{ok:true});
  }
  if(action==="unlock"){
   if(!deviceHash||!ids.includes(body.id)||!validPin(body.pin))return reply(400,{error:"Choose a competitor and enter their six-digit PIN."});
   const {data:gate,error:ge}=await admin.rpc("elf_family_check_pin",{p_player:body.id,p_pin:body.pin});
   if(ge)return reply(503,{error:"PIN service unavailable."});
   if(gate!=="ok")return reply(gate==="locked"?429:403,{error:gate==="locked"?"Too many incorrect PINs. Try again in five minutes.":gate==="setup"?"Ask the account owner to set this competitor's PIN.":"Incorrect PIN."});
   const {data:u,error:ue}=await admin.auth.admin.getUserById(body.id);
   if(ue||!u.user?.email)return reply(503,{error:"Competitor unavailable."});
   const {data:link,error:le}=await admin.auth.admin.generateLink({type:"magiclink",email:u.user.email});
   if(le||!link.properties?.hashed_token)return reply(503,{error:"Could not open competitor. Try again."});
   const {data:s,error:se}=await auth.auth.verifyOtp({type:"email",token_hash:link.properties.hashed_token});
   if(se||!s.session||s.user?.id!==body.id)return reply(503,{error:"Could not open competitor. Try again."});
   const sid=sessionId(s.session.access_token);
   const {error:grant}=await admin.rpc("elf_family_grant_play",{p_hash:deviceHash,p_player:body.id,p_session:sid});
   if(grant){await auth.auth.signOut({scope:"local"});return reply(503,{error:"Could not unlock competitor."});}
   return reply(200,{session:s.session});
  }
  // The device token is intentionally not sufficient for changes to family profiles.
  if(typeof body.password!=="string"||!body.password||body.password.length>256)return reply(400,{error:"Enter your family account password."});
  const {data:reauth,error:re}=await auth.auth.signInWithPassword({email:ownerEmail,password:body.password});
  if(re||reauth.user?.id!==ownerId||!reauth.session)return reply(403,{error:"Account password not recognised."});
  await auth.auth.signOut({scope:"local"});
  if(action==="reset"){
   if(!ids.includes(body.id)||!validPin(body.pin))return reply(400,{error:"Choose a competitor and a six-digit PIN."});
   const {error}=await admin.rpc("elf_family_set_pin",{p_player:body.id,p_pin:body.pin});
   return error?reply(503,{error:"PIN could not be updated."}):reply(200,{ok:true});
  }
  if(action==="create"){
   if(!ownerAuthToken)return reply(403,{error:"Unlock the account owner's competitor profile first."});
   if(isFamily&&ownerPin){
    const {data:play,error}=await admin.from("elf_family_play_sessions").select("session_id").eq("session_id",sessionId(ownerAuthToken)).eq("player_id",ownerId).maybeSingle();
    if(error||!play)return reply(403,{error:"Unlock the account owner's competitor profile first."});
   }
   const name=typeof body.name==="string"?body.name.normalize("NFKC").trim():"";
   if(name.length<3||name.length>28||!validPin(body.pin)||(!ownerPin&&!validPin(body.parentPin)))return reply(400,{error:"Enter a competitor name and six-digit PINs."});
   if(members.length>=5)return reply(409,{error:"Your family already has six competitors."});
   const code=randomHex(16);
   const {data:newUser,error:ne}=await admin.auth.admin.createUser({email:code+"@elflympics.invalid",password:randomHex(32),email_confirm:true,user_metadata:{display_name:name},app_metadata:{elf_family_child:true,elf_parent_id:ownerId,elf_login_code:code}});
   if(ne||!newUser.user)return reply(400,{error:"Could not create competitor. Try a different available name."});
   const {error:pinError}=await admin.rpc("elf_family_set_pin",{p_player:newUser.user.id,p_pin:body.pin});
   if(pinError)return reply(503,{error:"Competitor created but PIN setup failed. Use Reset PIN before playing."});
   if(!ownerPin){
    const {error:parentError}=await admin.rpc("elf_family_set_pin",{p_player:ownerId,p_pin:body.parentPin});
    if(parentError)return reply(503,{error:"Family created. Sign in again and set the account owner's PIN."});
    return reply(200,{activated:true,device:await makeDevice()});
   }
   return reply(200,{id:newUser.user.id,name});
  }
  if(action==="status"){
   return reply(200,{profiles:await roster(),ownerPin});
  }
  return reply(400,{error:"Unknown action."});
 }catch(_){return reply(500,{error:"Family Clubhouse temporarily unavailable."});}
});
