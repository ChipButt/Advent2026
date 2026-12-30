-- When both continuous action cabinets are present, preserve both exceptions
-- to the original 110-action cap. The earlier 09205 migration rebuilt this
-- constraint after FourFold 09130 and thus discarded its exception on a
-- sorted fresh install. On a previously migrated DB, the reverse order could
-- discard Block Fit instead. No existing state or receipt is rewritten.
begin;
do $compat$
declare d text; old_expression text;
begin
 select pg_get_constraintdef(c.oid) into d
 from pg_constraint c
 where c.conrelid='elf_arcade_private.action_state'::regclass
 and c.conname='action_state_seq_check' and c.contype='c';
 if d is null or position('letter-endurance-v2' in d)=0 or position('salad_probe_count' in d)=0
    or (position('block-fit-endurance-v2' in d)=0 and position('fourfold-endurance-v2' in d)=0)
    or to_regprocedure('elf_arcade_private.fourfold_is_endurance(elf_arcade_private.attempts)') is null
    or to_regprocedure('elf_arcade_private.blocks_v2_new(text)') is null
    or left(d,7)<>'CHECK (' or right(d,1)<>')'
 then raise exception 'FourFold/Block Fit action sequence compatibility prerequisite missing';end if;
 if position('block-fit-endurance-v2' in d)>0 and position('fourfold-endurance-v2' in d)>0 then return;end if;
 alter table elf_arcade_private.action_state drop constraint action_state_seq_check;
 -- Extend the exact installed predicate instead of replacing it with a
 -- stale list. This retains any additional later-approved continuous
 -- validators present when this migration is eventually applied.
 old_expression:=substring(d from 8 for length(d)-8);
 execute format($sql$alter table elf_arcade_private.action_state add constraint action_state_seq_check
   check(seq>=0 and ((%s) or coalesce(secret->>'rules' in ('block-fit-endurance-v2','fourfold-endurance-v2'),false)))$sql$,old_expression);
end $compat$;
commit;
