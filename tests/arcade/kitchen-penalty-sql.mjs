import {db,one} from '../../proofs/january-resolutions/browser-db.mjs';
import {catalog,solve} from '../../proofs/kitchen-receipts/reference-replay.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
try{
 await db.exec(fs.readFileSync('supabase/migrations/20261231225500_elfington_kitchen_wrong_catch_penalty.sql','utf8'));
 const g=[390,844,390,520,112,82,59,7],small=[320,425,320,202,94,69,48,6];
 for(const geom of [g,small])for(const v of catalog.variants){
  const old=solve(v.targets,geom,{miss:true}),model=solve(v.targets,geom,{miss:true,penaltyMs:1000});assert.ok(model.result.complete);
  assert.deepEqual(await one('select elf_resolution_private.kitchen_replay($1::text[],$2::int[],$3::jsonb,1000)',[v.targets,geom,JSON.stringify(model.frames)]),model.result);
  assert.deepEqual(await one('select elf_resolution_private.kitchen_replay($1::text[],$2::int[],$3::jsonb,0)',[v.targets,geom,JSON.stringify(old.frames)]),old.result);
 }
 const wrong=catalog.variants[0].targets,legacy=solve(wrong,g,{constant:true}),penalized=solve(wrong,g,{constant:true,penaltyMs:1000});
 assert.ok(penalized.result.elapsed_ms<60000&&penalized.result.wrong>0&&!penalized.result.complete);
 assert.deepEqual(await one('select elf_resolution_private.kitchen_replay($1::text[],$2::int[],$3::jsonb,1000)',[wrong,g,JSON.stringify(penalized.frames)]),penalized.result);
 assert.equal((await one('select elf_resolution_private.kitchen_replay($1::text[],$2::int[],$3::jsonb,1000)',[wrong,g,JSON.stringify(legacy.frames)])).valid,false);
 assert.equal((await one('select elf_resolution_private.kitchen_replay($1::text[],$2::int[],$3::jsonb,0)',[wrong,g,JSON.stringify(legacy.frames)])).valid,true);
 assert.equal(await one("select has_function_privilege('authenticated','elf_resolution_private.kitchen_replay(text[],int[],jsonb,int)','EXECUTE')"),false);
 console.log('PASS v1/v2 all 77 variants both sizes; wrong-catch timeout early, excess trace rejected; legacy equivalent; private replay not exposed');
}finally{await db.close()}
