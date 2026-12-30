-- Add a one-time first clear minimum reward to new Knockdown attempts only.
-- Existing attempt challenges and finished receipts remain unchanged.
begin;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.challenge(text)',1,$o$'rules','round-ledger-v2','seed'$o$,$n$'rules','round-ledger-v2','first_clear_min_raw',3000,'seed'$n$),
 ('public.elf_arcade_commit_knockdown_round(uuid,uuid,uuid,jsonb,int,int,int)',1,$o$totalscore:=(st->>'score')::int+p_score;$o$,$n$totalscore:=(st->>'score')::int+case when idx=0 and term='cleared' and r.challenge->>'first_clear_min_raw'='3000' then greatest(3000,p_score) else p_score end;$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Knockdown prerequisite missing: %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Knockdown first clear migration incompatible % expected % found %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
update elf_arcade_private.ranked_week_challenges set challenge=challenge||'{"first_clear_min_raw":3000}'::jsonb
where game_id='snowball-knockdown' and validator='knockdown-endurance-replay-v2' and week_start>=elf_arcade_private.uk_week(now());
commit;
