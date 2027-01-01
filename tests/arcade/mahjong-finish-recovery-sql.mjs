import {db,one,A,B,actor} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
for(const f of fs.readdirSync('supabase/migrations').filter(f=>f>'20261231011020_elfington_kitchen_receipts_disabled.sql'&&f<'20270101201300').sort()){
 if(f.includes('personal_awards')||f.includes('admin_january'))continue;
 await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
}
await db.exec("update elf_arcade_private.attempts set status='abandoned' where status='active'");
const migration='supabase/migrations/20270101201300_elfington_preserve_completed_mahjong.sql';
const begin=async (who)=>{
 await actor(who);
 const q=await one('select public.elf_arcade_start($1,$2)',['mahjong',randomUUID()]),id=q.attempt_id,lease=randomUUID();
 const free=(t,a)=>!a.some(q=>q.z>t.z&&Math.abs(q.x-t.x)<1-1e-7&&Math.abs(q.y-t.y)<1-1e-7)&&(!a.some(q=>q.z===t.z&&q.x<t.x&&t.x-q.x<=1+1e-7&&Math.abs(q.y-t.y)<1-1e-7)||!a.some(q=>q.z===t.z&&q.x>t.x&&q.x-t.x<=1+1e-7&&Math.abs(q.y-t.y)<1-1e-7));
 const seen=new Set();function solve(a){if(!a.length)return [];const k=a.map(t=>t.id).sort((x,y)=>x-y).join(',');if(seen.has(k))return null;seen.add(k);const f=a.filter(t=>free(t,a));for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++)if(f[i].face===f[j].face){const result=solve(a.filter(x=>x!==f[i]&&x!==f[j]));if(result)return [[f[i].id,f[j].id],...result];}return null;}
 const trace=solve(q.challenge.tiles);assert.ok(trace,'generated board should have a solution');
 assert.equal(trace.length,18);
 assert.equal(await one('select elf_arcade_private.validate($1,$2::jsonb,$3::jsonb)',['mahjong-v1',JSON.stringify(q.challenge),JSON.stringify(trace)]),true);
 await one('select public.elf_arcade_run_open($1,$2)',[id,lease]);
 await db.query("update elf_arcade_private.run_segments set started_at=clock_timestamp()-interval '45 seconds',touched_at=clock_timestamp() where attempt_id=$1",[id]);
 await db.query("update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '45 seconds' where id=$1",[id]);
 return {id,lease,trace};
};
const save=async (v,trace)=>one('select public.elf_arcade_run_save($1,$2,0,$3,$4::jsonb,true,false)',[v.id,v.lease,randomUUID(),JSON.stringify({version:1,trace,selected:-1,elapsed_ms:42000})]);
const receipts=async id=>one('select count(*)::int from elf_arcade_private.receipts where attempt_id=$1',[id]);
const full=await begin(A);await save(full,full.trace);assert.equal(await receipts(full.id),0);
const partial=await begin(B);await save(partial,partial.trace.slice(0,3));
const before=await one('select count(*)::int from elf_arcade_private.receipts');
await db.exec(fs.readFileSync(migration,'utf8'));assert.equal(await one('select count(*)::int from elf_arcade_private.receipts'),before);
await actor(B);
assert.equal((await one('select public.elf_arcade_abandon($1)',[partial.id])).status,'abandoned');assert.equal(await receipts(partial.id),0);
await actor(A);
const result=await one('select public.elf_arcade_abandon($1)',[full.id]);
assert.equal(result.status,'finished');assert.ok(result.snowballs_awarded>0||result.tickets_awarded>0);assert.equal(await receipts(full.id),1);
const retried=await one('select public.elf_arcade_finish($1,$2::jsonb)',[full.id,JSON.stringify(full.trace)]);
assert.deepEqual(retried,result);assert.equal(await receipts(full.id),1);
await actor(B);await assert.rejects(()=>one('select public.elf_arcade_abandon($1)',[full.id]),/Attempt unavailable/);
console.log('PASS install untouched existing receipts; saved complete proof preserved and settled exactly once; partial abandoned with no reward; other account denied.');
await db.close();
