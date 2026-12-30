-- Versioned challenge rules for Scrap Rescue, keeping the existing durable
-- district ledger, exact game ID, prior challenges and historical receipts.
begin;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.challenge(text)',1,$o$'rules','district-ledger-v2','seed'$o$,$n$'rules','district-ledger-v2','rescue_rules','clear-path-v1','seed'$n$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,$o$(g.id<>'snow-shoveller' or r.validator=g.validator)$o$,$n$(g.id<>'snow-shoveller' or (r.validator=g.validator and r.challenge->>'rescue_rules'='clear-path-v1'))$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',2,$o$(r.game_id<>'snow-shoveller' or t.validator=r.validator)$o$,$n$(r.game_id<>'snow-shoveller' or (t.validator=r.validator and t.challenge->>'rescue_rules' is not distinct from r.challenge->>'rescue_rules'))$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Scrap Rescue prerequisite missing: %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Scrap Rescue migration incompatible % expected % found %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
-- Durable mid-yard input checkpoint carries the same pinned rules marker.
do $checkpoint$
declare p regprocedure:=to_regprocedure('elf_arcade_private.run_monotone(elf_arcade_private.attempts,jsonb,jsonb)');src text;needle text:='if a is null or b is null then return true;end if;';
begin
 if p is not null then
  src:=pg_get_functiondef(p);
  if (length(src)-length(replace(src,needle,'')))/length(needle)<>1 then raise exception 'Scrap checkpoint prerequisite mismatch';end if;
  execute replace(src,needle,'if b is not null and r.game_id=''snow-shoveller'' and b->>''rescue_rules'' is distinct from r.challenge->>''rescue_rules'' then return false;end if; '||needle);
 end if;
end $checkpoint$;
update elf_arcade_private.ranked_week_challenges set challenge=challenge||'{"rescue_rules":"clear-path-v1"}'::jsonb
where game_id='snow-shoveller' and validator='snow-campaign-replay-v2' and week_start>=elf_arcade_private.uk_week(now());
commit;
