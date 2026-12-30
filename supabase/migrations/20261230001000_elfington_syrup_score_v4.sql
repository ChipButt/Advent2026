-- Syrup reward version 4: every verified completed board pays at least ten
-- visible points. Old v2/v3 attempts, trace rules, scores and receipts stay pinned.
begin;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.indexed_game(text)',1,$o$and v not in ('potion-sort-endurance-v2','potion-sort-endurance-v3')$o$,$n$and v not in ('potion-sort-endurance-v2','potion-sort-endurance-v3','potion-sort-endurance-v4')$n$),
 ('elf_arcade_private.score_policy(text,text)',1,$o$('christmas-potion-sort','potion-sort-endurance-v3','native',10,0,0),$o$,$n$('christmas-potion-sort','potion-sort-endurance-v3','native',10,0,0),('christmas-potion-sort','potion-sort-endurance-v4','native',10,0,0),$n$),
 ('elf_arcade_private.challenge(text)',1,$o$when 'potion-sort-endurance-v3' then$o$,$n$when 'potion-sort-endurance-v4' then return jsonb_build_object('version','potion-sort-endurance-v4','rules','board-ledger-reward-v4','seed',floor(random()*4294967296)::bigint,'max_pours',50);when 'potion-sort-endurance-v3' then$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$when p_validator='potion-sort-endurance-v3'$o$,$n$when p_validator='potion-sort-endurance-v4' and p_game='christmas-potion-sort' then jsonb_build_object('rules','board-ledger-reward-v4') when p_validator='potion-sort-endurance-v3'$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$when r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3')$o$,$n$when r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3','potion-sort-endurance-v4')$n$),
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,$o$if r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3')$o$,$n$if r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3','potion-sort-endurance-v4')$n$),
 ('elf_arcade_private.syrup_settle(elf_arcade_private.attempts,timestamptz,boolean)',1,$o$(r.validator='potion-sort-endurance-v3' and r.challenge->>'rules'='board-ledger-undo-v3'),false)$o$,$n$(r.validator='potion-sort-endurance-v3' and r.challenge->>'rules'='board-ledger-undo-v3') or (r.validator='potion-sort-endurance-v4' and r.challenge->>'rules'='board-ledger-reward-v4'),false)$n$),
 ('elf_arcade_private.syrup_prepare(elf_arcade_private.attempts,uuid,timestamptz)',1,$o$(g.validator=r.validator or (g.validator='potion-sort-endurance-v3' and r.validator='potion-sort-endurance-v2'))$o$,$n$(g.validator=r.validator or (g.validator='potion-sort-endurance-v3' and r.validator='potion-sort-endurance-v2') or (g.validator='potion-sort-endurance-v4' and r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3')))$n$),
 ('public.elf_arcade_commit_syrup_board(uuid,uuid,uuid,jsonb,int,int,text)',1,$o$(r.validator='potion-sort-endurance-v3' and r.challenge->>'rules'='board-ledger-undo-v3'),false)$o$,$n$(r.validator='potion-sort-endurance-v3' and r.challenge->>'rules'='board-ledger-undo-v3') or (r.validator='potion-sort-endurance-v4' and r.challenge->>'rules'='board-ledger-reward-v4'),false)$n$),
 ('public.elf_arcade_commit_syrup_board(uuid,uuid,uuid,jsonb,int,int,text)',1,$o$r.validator='potion-sort-endurance-v3' and a='["undo"]'::jsonb$o$,$n$r.validator in ('potion-sort-endurance-v3','potion-sort-endurance-v4') and a='["undo"]'::jsonb$n$),
 ('public.elf_arcade_commit_syrup_board(uuid,uuid,uuid,jsonb,int,int,text)',1,$o$p_points not between 0 and 50$o$,$n$p_points not between 0 and (case when r.validator='potion-sort-endurance-v4' then 63 else 50 end)$n$),
 ('public.elf_arcade_commit_syrup_board(uuid,uuid,uuid,jsonb,int,int,text)',1,$o$p_terminal='cleared' and p_points<1$o$,$n$p_terminal='cleared' and p_points<(case when r.validator='potion-sort-endurance-v4' then 10 else 1 end)$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$o$when r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3')$o$,$n$when r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3','potion-sort-endurance-v4')$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'potion-sort-endurance-v2','potion-sort-endurance-v3','bubble-replay-v1'$o$,$n$'potion-sort-endurance-v2','potion-sort-endurance-v3','potion-sort-endurance-v4','bubble-replay-v1'$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$if r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3') then return elf_arcade_private.syrup_prepare$o$,$n$if r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3','potion-sort-endurance-v4') then return elf_arcade_private.syrup_prepare$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'potion-sort-endurance-v2','potion-sort-endurance-v3','bubble-replay-v1'$o$,$n$'potion-sort-endurance-v2','potion-sort-endurance-v3','potion-sort-endurance-v4','bubble-replay-v1'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3') and r.validator='potion-sort-v1'$o$,$n$validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3','potion-sort-endurance-v4') and r.validator='potion-sort-v1'$n$),
 ('public.elf_arcade_resume(uuid)',1,$o$r.status='active' and r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3')$o$,$n$r.status='active' and r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3','potion-sort-endurance-v4')$n$),
 ('public.elf_arcade_abandon(uuid)',1,$o$r.status='active' and r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3')$o$,$n$r.status='active' and r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3','potion-sort-endurance-v4')$n$),
 ('public.elf_arcade_start_level(text,uuid,bigint)',1,$o$status='active' and validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3')$o$,$n$status='active' and validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3','potion-sort-endurance-v4')$n$)
 ) as x(sig,n,old_text,new_text)
 loop target:=to_regprocedure(p.sig);if target is null then raise exception 'Syrup reward prerequisite missing: %',p.sig;end if;src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);if occ<>p.n then raise exception 'Syrup reward migration incompatible % expected % found %',p.sig,p.n,occ;end if;execute replace(src,p.old_text,p.new_text);end loop;
end $patch$;
insert into elf_arcade_private.ranked_week_challenges(game_id,validator,week_start,challenge,initial_secret)
select game_id,'potion-sort-endurance-v4',week_start,challenge||jsonb_build_object('version','potion-sort-endurance-v4','rules','board-ledger-reward-v4'),initial_secret
from elf_arcade_private.ranked_week_challenges where game_id='christmas-potion-sort' and validator='potion-sort-endurance-v3' and week_start>=elf_arcade_private.uk_week(now())
on conflict(game_id,validator,week_start) do nothing;
update elf_arcade_private.games set validator='potion-sort-endurance-v4' where id='christmas-potion-sort' and validator='potion-sort-endurance-v3';
commit;
