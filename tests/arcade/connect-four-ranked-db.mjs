// Disposable DB helper; fixture setup only, never connects to Workshop or Live.
import {db,one,A,B,actor,wallet} from '../../proofs/january-resolutions/browser-db.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const migration='20270101023200_elfington_connect_four_ranked.sql';
for(const f of fs.readdirSync('supabase/migrations').filter(f=>f>'20261231011020_elfington_kitchen_receipts_disabled.sql'&&f<=migration).sort()){
 // The lightweight village fixture has a deliberately small award function;
 // the unrelated real-village personal-awards migration is tested separately.
 if(f.includes('personal_awards'))continue;
 const aclSql="select p.oid::text as oid,p.proacl::text as acl from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','elf_arcade_private') order by p.oid";
 const old=f===migration?(await db.query(aclSql)).rows:null;
 await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));
 if(old){const after=new Map((await db.query(aclSql)).rows.map(r=>[r.oid,r.acl]));for(const row of old)assert.equal(after.get(row.oid),row.acl,'Existing function OID/grants changed: '+row.oid);}

}
await db.exec("update elf_resolution_private.config set enabled=false");
await actor(A);await one('select public.elf_arcade_catalog()');
await db.query("update elf_arcade_private.weekly set game_id='star-battle' where week_start=elf_arcade_private.uk_week(now())");
export async function enable(){await db.exec("update elf_arcade_private.games set active=true,ranked_enabled=true where id='connect-four'");}
export async function start(a,level=2,open=true){
 await actor(a);await db.query("update elf_arcade_private.attempts set started_at=least(started_at,clock_timestamp()-interval '3 hours') where player_id=$1 and status<>'active'",[a]);
 const session=await one('select public.elf_arcade_start_level($1,$2,$3)',['connect-four',randomUUID(),level]);const lease=randomUUID();
 if(open)await one('select public.elf_arcade_run_open($1,$2)',[session.attempt_id,lease]);
 return {a,id:session.attempt_id,lease,session};
}
export async function action(run,column,seq,key=randomUUID(),age=false,lease=run.lease){
 await actor(run.a);
 if(age)await db.query("update elf_arcade_private.action_state set last_action_at=clock_timestamp()-interval '2 seconds' where attempt_id=$1",[run.id]);
 await db.query("update elf_arcade_private.run_segments set touched_at=clock_timestamp() where attempt_id=$1 and ended_at is null",[run.id]);
 return one('select public.elf_arcade_action($1,$2,$3::jsonb)',[run.id,key,JSON.stringify({type:'drop',column,seq,lease})]);
}
export const fixtures=[
 {winner:2,columns:[0,5,4,6,4,3,2,3,1],text:'Computer wins',outcome:'loss',points:10},
 {winner:1,columns:[2,6,2,3,4,3,2,4,3,6,5,5],text:'You win!',outcome:'win',points:30},
 {winner:0,columns:[3,2,2,3,4,2,3,0,0,4,4,6,0,1,1,5,5,5,6,6,6],text:'It’s a draw!',outcome:'draw',points:20}
];
export {db,one,A,B,actor,wallet,randomUUID};
