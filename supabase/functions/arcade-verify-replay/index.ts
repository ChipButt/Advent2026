import {createReplayHandler,arcadeOriginForProject} from "./handler.mjs";
const projectOrigin=arcadeOriginForProject(Deno.env.get("SUPABASE_URL"));
const handler=projectOrigin?createReplayHandler({env:(key:string)=>key==="ARCADE_ALLOWED_ORIGINS"?projectOrigin:Deno.env.get(key)}):null;
Deno.serve((request:Request)=>handler?handler(request):new Response(JSON.stringify({error:"Ranked verifier unavailable"}),{status:503,headers:{"content-type":"application/json","cache-control":"no-store"}}));
