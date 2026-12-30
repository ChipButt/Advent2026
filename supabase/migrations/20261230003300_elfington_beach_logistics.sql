-- Beach Cleaners changes only new snow-campaign challenge rules. Legacy
-- snow/dust attempts keep their own copied challenge and deterministic engine;
-- each rules version has its own comparable current leaderboard.
begin;
do $beach$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.challenge(text)',1,$o$'rules','district-ledger-v2','rescue_rules','clear-path-v1','seed'$o$,$n$'rules','district-ledger-v2','rescue_rules','beach-logistics-v1','seed'$n$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,$o$r.challenge->>'rescue_rules'='clear-path-v1'$o$,$n$r.challenge->>'rescue_rules'='beach-logistics-v1'$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Beach logistics prerequisite missing: %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Beach logistics migration incompatible % expected % found %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $beach$;
update elf_arcade_private.ranked_week_challenges set challenge=challenge||'{"rescue_rules":"beach-logistics-v1"}'::jsonb
where game_id='snow-shoveller' and validator='snow-campaign-replay-v2' and week_start>=elf_arcade_private.uk_week(now());
commit;
