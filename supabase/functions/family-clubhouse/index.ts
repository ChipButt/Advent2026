import { createClient } from "npm:@supabase/supabase-js@2.49.4";
const url=Deno.env.get("SUPABASE_URL")!;
const service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const anon=Deno.env.get("SUPABASE_ANON_KEY")!;
const origins=new Set(["https://advent2026.chipinworks.co.uk","https://chipbutt.github.io"]);
const clientOptions={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const alias=(code:string)=>code+"@elflympics.invalid";
const credential=(code:string,pin:string)=>code+":"+pin;
const randomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("");
const validPin=(p:unknown):p is string=>typeof p==="string"&&/^\d{6}$/.test(p);
Deno.serve(async(req)=>{
 const origin=req.headers.get("origin")||"";
 const headers={"Content-Type":"application/json","Cache-Control":"no-store","Vary":"Origin","Access-Control-Allow-Origin":origins.has(origin)?origin:"https://advent2026.chipinworks.co.uk","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS"};
 const reply=(status:number,body:unknown)=>new Response(JSON.stringify(body),{status,headers});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply(405,{error:"Method not allowed"});
 if(origin&&!origins.has(origin))return reply(403,{error:"Origin not allowed"});
 try{
  const token=req.headers.get("authorization")?.replace(/^Bearer\s+/i,"");
  if(!token)return reply(401,{error:"Sign in first"});
  const admin=createClient(url,service,clientOptions);
  const {data:{user},error:authError}=await admin.auth.getUser(token);
  if(authError||!user||!user.email_confirmed_at||!user.email||user.app_metadata?.elf_family_child===true)return reply(403,{error:"Only a verified family account owner can manage competitors."});
  const body=await req.json();
  if(typeof body.password!=="string"||body.password.length>256)return reply(400,{error:"Enter your account password."});
  const auth=createClient(url,anon,clientOptions);
  const {data:reauth,error:passwordError}=await auth.auth.signInWithPassword({email:user.email,password:body.password});
  if(passwordError||reauth.user?.id!==user.id||!reauth.session)return reply(403,{error:"Account password not recognised."});
  await auth.auth.signOut({scope:"local"});
  const getMembers=()=>admin.from("elf_family_members").select("child_id,login_code").eq("parent_id",user.id).order("created_at");
  const {data:members,error:readError}=await getMembers();
  if(readError)return reply(503,{error:"Family service unavailable."});
  if(body.action==="create"){
   const name=typeof body.name==="string"?body.name.normalize("NFKC").trim():"";
   if(name.length<3||name.length>28||!validPin(body.pin))return reply(400,{error:"Choose a competitor name and a six-digit PIN."});
   if(members.length>=5)return reply(409,{error:"Your family already has six competitors."});
   const code=randomCode();
   const {data,error}=await admin.auth.admin.createUser({email:alias(code),password:credential(code,body.pin),email_confirm:true,user_metadata:{display_name:name},app_metadata:{elf_family_child:true,elf_parent_id:user.id,elf_login_code:code}});
   if(error||!data.user)return reply(400,{error:"Could not create competitor. Try a different available competitor name."});
   return reply(200,{id:data.user.id,name,code});
  }
  if(body.action==="list"){
   const ids=members.map(x=>x.child_id);
   if(!ids.length)return reply(200,{members:[]});
   const {data:profiles,error}=await admin.from("profiles").select("id,display_name").in("id",ids);
   if(error)return reply(503,{error:"Family service unavailable."});
   return reply(200,{members:members.map(m=>({id:m.child_id,code:m.login_code,name:profiles.find(p=>p.id===m.child_id)?.display_name||"Competitor"}))});
  }
  const member=members.find(x=>x.child_id===body.id);
  if(!member)return reply(404,{error:"Competitor not found."});
  if(body.action==="reset"){
   if(!validPin(body.pin))return reply(400,{error:"Choose a six-digit PIN."});
   const {error}=await admin.auth.admin.updateUserById(member.child_id,{password:credential(member.login_code,body.pin)});
   return error?reply(400,{error:"PIN could not be updated."}):reply(200,{ok:true});
  }
  if(body.action==="delete"){
   // Refuse deletion of a competitor with an official attempt to prevent replaying a race.
   const {count,error}=await admin.from("race_attempts").select("id",{head:true,count:"exact"}).eq("player_id",member.child_id);
   if(error||count!==0)return reply(409,{error:"Competitors with official attempts cannot be removed during the championship."});
   const {error:deletionError}=await admin.auth.admin.deleteUser(member.child_id);
   return deletionError?reply(400,{error:"Competitor could not be removed."}):reply(200,{ok:true});
  }
  return reply(400,{error:"Unknown action."});
 }catch(_){return reply(500,{error:"Family service temporarily unavailable."});}
});
