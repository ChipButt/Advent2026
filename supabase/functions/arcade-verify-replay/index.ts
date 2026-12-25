import {createReplayHandler} from "./handler.mjs";
Deno.serve(createReplayHandler({env:(key:string)=>Deno.env.get(key)}));
