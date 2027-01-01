-- MANUAL RELEASE GATE. Not a migration. Run ONLY in the explicitly approved
-- target environment after its migration, verifier and frontend are present.
-- Do not execute against Live merely because Workshop has been approved.
begin;
do $activate$
declare changed int;
begin
 update elf_arcade_private.games
 set active=true, ranked_enabled=true
 where id='snapmon'
   and validator='snapmon-endurance-replay-v2'
   and active=false and ranked_enabled=false
   and label='SnapMon';
 get diagnostics changed=row_count;
 if changed<>1 then
  raise exception 'SnapMon activation requires exactly one matching disabled ranked registration; changed %',changed;
 end if;
end $activate$;
commit;
